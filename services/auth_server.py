"""Same-origin SpendNote authentication host. Requires HTTPS in production.

Run uvicorn services.auth_server:app --host 0.0.0.0 --port 8000.
Secrets are supplied by environment, never by client-side HTML.
"""
import hashlib
import hmac
import html
import os
import re
import secrets
import smtplib
import sqlite3
import ssl
import threading
import time
from contextlib import contextmanager
from email.message import EmailMessage
from pathlib import Path
from urllib.parse import urlsplit

from fastapi import FastAPI, HTTPException, Request, Response
from fastapi.responses import HTMLResponse, FileResponse, JSONResponse

ROOT = Path(__file__).resolve().parents[1]
DB = os.environ.get("SPENDNOTE_AUTH_DB", "spendnote-auth.sqlite3")
ORIGIN = os.environ.get("SPENDNOTE_AUTH_ORIGIN", "http://127.0.0.1:8000").rstrip("/")
DEV = os.environ.get("SPENDNOTE_AUTH_LOCAL_DEV") == "1"
PEPPER = os.environ.get("SPENDNOTE_AUTH_SECRET", "").encode()
COOKIE = "spendnote_session" if DEV else "__Host-spendnote_session"
if not (ORIGIN.startswith("https://") or (DEV and ORIGIN in ("http://127.0.0.1:8000", "http://localhost:8000"))):
    raise RuntimeError("Set an HTTPS SPENDNOTE_AUTH_ORIGIN, or explicit loopback development mode")
parts = urlsplit(ORIGIN)
if not parts.netloc or parts.path or parts.query or parts.fragment or parts.username or parts.password:
    raise RuntimeError("SPENDNOTE_AUTH_ORIGIN must be an exact origin")
if len(PEPPER) < 32:
    raise RuntimeError("SPENDNOTE_AUTH_SECRET must be at least 32 bytes; generate a random secret")
app = FastAPI(title="SpendNote Accounts", docs_url=None, redoc_url=None, openapi_url=None)
hash_slots = threading.BoundedSemaphore(2)

@contextmanager
def db():
    conn = sqlite3.connect(DB, timeout=15)
    try:
        conn.execute("PRAGMA foreign_keys=ON")
        yield conn
        conn.commit()
    except BaseException:
        conn.rollback()
        raise
    finally:
        conn.close()

with db() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS accounts (
        id TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL,
        salt BLOB NOT NULL, digest BLOB NOT NULL, created INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS pending (
        id TEXT PRIMARY KEY, email TEXT NOT NULL,
        salt BLOB NOT NULL, digest BLOB NOT NULL,
        code_hash BLOB NOT NULL, expiry INTEGER NOT NULL, tries INTEGER NOT NULL DEFAULT 0,
        created INTEGER NOT NULL, language TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS sessions (
        token_hash BLOB PRIMARY KEY, account_id TEXT NOT NULL REFERENCES accounts(id),
        expiry INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS rate_limits (
        key TEXT PRIMARY KEY, start INTEGER NOT NULL, count INTEGER NOT NULL
    );
    """)

def now():
    return int(time.time())

def hash_password(password, salt):
    # 32 MiB per call; bounded parallelism. Passwords are never recoverable.
    with hash_slots:
        return hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**15,
                              r=8, p=3, maxmem=64*1024*1024, dklen=32)

def secret_hash(namespace, value):
    return hmac.new(PEPPER, (namespace + ":" + value).encode(), hashlib.sha256).digest()

def code_hash(challenge, code):
    return secret_hash("verification", challenge + ":" + code)

def normalize_email(value):
    if not isinstance(value, str):
        raise HTTPException(400, "INVALID_INPUT")
    email = value.strip().lower()
    if len(email) > 254 or not re.fullmatch(r"[a-z0-9.!#$%&'*+/=?^_\x60{|}~-]{1,64}@[a-z0-9](?:[a-z0-9-]*[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]*[a-z0-9])?)+", email):
        raise HTTPException(400, "INVALID_INPUT")
    if ".." in email or email.startswith(".") or email.split("@")[0].endswith("."):
        raise HTTPException(400, "INVALID_INPUT")
    return email

def password_value(value):
    if not isinstance(value, str) or not 8 <= len(value) <= 200 or len(value.encode()) > 800:
        raise HTTPException(400, "INVALID_INPUT")
    return value

async def payload(request):
    if request.headers.get("origin") != ORIGIN:
        raise HTTPException(403, "ORIGIN_REQUIRED")
    if request.headers.get("content-type", "").split(";")[0] != "application/json":
        raise HTTPException(415, "INVALID_INPUT")
    import json
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data) > 8192:
            raise HTTPException(413, "INVALID_INPUT")
    try:
        obj = json.loads(data)
        if not isinstance(obj, dict):
            raise ValueError()
        return obj
    except (ValueError, UnicodeError):
        raise HTTPException(400, "INVALID_INPUT")

def limit(request, action, identity, cap, window):
    # Persist counters across restarts; never trust arbitrary forwarded IP headers.
    ip = request.client.host if request.client else "unknown"
    keys = [("ip", ip, max(cap * 3, 15)), ("identity", identity, cap)]
    current = now()
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        c.execute("DELETE FROM rate_limits WHERE start < ?", (current-86400,))
        blocked = False
        for kind, value, maximum in keys:
            k = secret_hash("rate", action + ":" + kind + ":" + value).hex()
            row = c.execute("SELECT start,count FROM rate_limits WHERE key=?", (k,)).fetchone()
            start, count = row if row and current-row[0] < window else (current, 0)
            if count >= maximum:
                blocked = True
            else:
                c.execute("INSERT INTO rate_limits VALUES(?,?,?) ON CONFLICT(key) DO UPDATE SET start=excluded.start,count=excluded.count",
                          (k, start, count+1))
    if blocked:
        raise HTTPException(429, "TRY_LATER")

def smtp_ready():
    if not all(os.environ.get(k) for k in ("SPENDNOTE_SMTP_HOST", "SPENDNOTE_SMTP_USER",
                                           "SPENDNOTE_SMTP_PASSWORD", "SPENDNOTE_SMTP_FROM")):
        return False
    try:
        return 1 <= int(os.environ.get("SPENDNOTE_SMTP_PORT", "465")) <= 65535 and os.environ.get("SPENDNOTE_SMTP_TLS", "implicit") in ("implicit", "starttls")
    except ValueError:
        return False

def send_code(email, code, language):
    if not smtp_ready():
        raise RuntimeError("SMTP not configured")
    message = EmailMessage()
    message["From"] = os.environ["SPENDNOTE_SMTP_FROM"]
    message["To"] = email
    if language == "en":
        message["Subject"] = "SpendNote — Verify your email"
        message.set_content("Your SpendNote verification code is: " + code +
                            "\n\nValid for 10 minutes. Do not share this code. If you did not request it, ignore this email.")
    else:
        message["Subject"] = "SpendNote — E-poçt təsdiqi"
        message.set_content("SpendNote təsdiq kodun: " + code +
                            "\n\nKod 10 dəqiqə etibarlıdır. Kodu heç kimlə paylaşma. Sorğunu sən etməmisənsə, məktubu nəzərə alma.")
    host = os.environ["SPENDNOTE_SMTP_HOST"]
    port = int(os.environ.get("SPENDNOTE_SMTP_PORT", "465"))
    context = ssl.create_default_context()
    if os.environ.get("SPENDNOTE_SMTP_TLS", "implicit") == "starttls":
        with smtplib.SMTP(host, port, timeout=15) as smtp:
            smtp.ehlo()
            smtp.starttls(context=context)
            smtp.ehlo()
            smtp.login(os.environ["SPENDNOTE_SMTP_USER"], os.environ["SPENDNOTE_SMTP_PASSWORD"])
            smtp.send_message(message)
    else:
        with smtplib.SMTP_SSL(host, port, timeout=15, context=context) as smtp:
            smtp.login(os.environ["SPENDNOTE_SMTP_USER"], os.environ["SPENDNOTE_SMTP_PASSWORD"])
            smtp.send_message(message)

def session_token(request):
    token = request.cookies.get(COOKIE, "")
    if not re.fullmatch(r"[A-Za-z0-9_-]{43}", token):
        return None
    return secret_hash("session", token)

def account(request):
    hashed = session_token(request)
    if hashed is None:
        return None
    with db() as c:
        row = c.execute("SELECT a.id,a.email FROM sessions s JOIN accounts a ON a.id=s.account_id WHERE s.token_hash=? AND s.expiry>?",
                        (hashed, now())).fetchone()
    return {"id": row[0], "email": row[1]} if row else None

def issue_session(c, request, response, account_id, remember):
    old = session_token(request)
    if old:
        c.execute("DELETE FROM sessions WHERE token_hash=?", (old,))
    c.execute("DELETE FROM sessions WHERE expiry<=?", (now(),))
    token = secrets.token_urlsafe(32)
    lifetime = 30*86400 if remember else 12*3600
    c.execute("INSERT INTO sessions VALUES(?,?,?)", (secret_hash("session", token), account_id, now()+lifetime))
    response.set_cookie(COOKIE, token, max_age=lifetime if remember else None, path="/",
                        secure=not DEV, httponly=True, samesite="lax")

@app.middleware("http")
async def security_headers(request, call_next):
    response = await call_next(request)
    response.headers["Cache-Control"] = "no-store"
    response.headers["X-Content-Type-Options"] = "nosniff"
    response.headers["X-Frame-Options"] = "DENY"
    response.headers["Referrer-Policy"] = "no-referrer"
    if not DEV:
        response.headers["Strict-Transport-Security"] = "max-age=31536000"
    return response

# Dynamic HTML must never be stored by a service worker or shared CDN.
@app.get("/", response_class=HTMLResponse)
@app.get("/index.html", response_class=HTMLResponse)
def home(request: Request):
    a = account(request)
    marker = '<meta name="spendnote-auth-host" content="yes">'
    if a:
        marker += '<meta name="spendnote-account-id" content="' + html.escape(a["id"], quote=True) + '">'
        marker += '<meta name="spendnote-account-email" content="' + html.escape(a["email"], quote=True) + '">'
    response = HTMLResponse((ROOT / "index.html").read_text(encoding="utf-8").replace("</head>", marker+"</head>", 1))
    response.headers["X-SpendNote-Auth-Host"] = "1"
    return response

@app.get("/assets/{name}")
def asset(name: str):
    if name not in ("aurora.webm", "lumen.webm", "nebula.webm"):
        raise HTTPException(404)
    return FileResponse(ROOT / "assets" / name, media_type="video/webm")

@app.get("/icon.svg")
@app.get("/icon-maskable.svg")
@app.get("/manifest.webmanifest")
def static_asset(request: Request):
    return FileResponse(ROOT / request.url.path.lstrip("/"))

@app.get("/sw.js")
def retired_worker():
    # A hosted account page is network-only, including for installations from older builds.
    return Response("self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('spendnote-shell-')).map(x=>caches.delete(x)))).then(()=>self.registration.unregister())));",
                    media_type="application/javascript")

@app.get("/healthz")
def health():
    return {"status": "ok", "email_configured": smtp_ready()}

@app.get("/auth/me")
def me(request: Request):
    return {"account": account(request), "email_available": smtp_ready()}

def start_pending(request, data):
    email = normalize_email(data.get("email"))
    password = password_value(data.get("password"))
    lang = "en" if data.get("language") == "en" else "az"
    limit(request, "register", email, 4, 3600)
    if not smtp_ready():
        raise HTTPException(503, "EMAIL_UNAVAILABLE")
    with db() as c:
        if c.execute("SELECT 1 FROM accounts WHERE email=?", (email,)).fetchone():
            raise HTTPException(409, "ACCOUNT_EXISTS")
    challenge = secrets.token_urlsafe(32)
    code = f"{secrets.randbelow(1000000):06d}"
    salt = secrets.token_bytes(16)
    digest = hash_password(password, salt)
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        c.execute("DELETE FROM pending WHERE expiry<=?", (now(),))
        # Concurrent registrations cannot replace another account; each challenge is independent.
        if c.execute("SELECT count(*) FROM pending WHERE email=?", (email,)).fetchone()[0] >= 4:
            raise HTTPException(429, "TRY_LATER")
        c.execute("INSERT INTO pending VALUES(?,?,?,?,?,?,?,?,?)",
                  (challenge, email, salt, digest, code_hash(challenge, code), now()+600, 0, now(), lang))
    try:
        send_code(email, code, lang)
    except Exception:
        with db() as c:
            c.execute("DELETE FROM pending WHERE id=?", (challenge,))
        raise HTTPException(503, "EMAIL_UNAVAILABLE")
    return {"challenge": challenge, "expires_in": 600, "resend_after": 60}

from starlette.concurrency import run_in_threadpool

@app.post("/auth/register")
async def register(request: Request):
    data = await payload(request)
    return await run_in_threadpool(start_pending, request, data)

def resend_pending(request, data):
    challenge = data.get("challenge")
    if not isinstance(challenge, str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}", challenge):
        raise HTTPException(400, "INVALID_CODE")
    with db() as c:
        row = c.execute("SELECT email,created,language,expiry,tries FROM pending WHERE id=?", (challenge,)).fetchone()
    if not row or row[3] <= now() or row[4] >= 5:
        raise HTTPException(400, "EXPIRED_CODE")
    email, created, lang, _, _ = row
    if now()-created < 60:
        raise HTTPException(429, "TRY_LATER")
    limit(request, "register", email, 4, 3600)
    code = f"{secrets.randbelow(1000000):06d}"
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        result = c.execute("UPDATE pending SET code_hash=?,expiry=?,created=? WHERE id=? AND created=? AND tries<5 AND expiry>?",
                           (code_hash(challenge, code), now()+600, now(), challenge, created, now()))
        if result.rowcount != 1:
            raise HTTPException(429, "TRY_LATER")
    try:
        send_code(email, code, lang)
    except Exception:
        with db() as c:
            c.execute("DELETE FROM pending WHERE id=?", (challenge,))
        raise HTTPException(503, "EMAIL_UNAVAILABLE")
    return {"expires_in": 600, "resend_after": 60}

@app.post("/auth/resend")
async def resend(request: Request):
    return await run_in_threadpool(resend_pending, request, await payload(request))

def verify_pending(request, data):
    challenge, code = data.get("challenge"), data.get("code")
    if not isinstance(challenge, str) or not re.fullmatch(r"[A-Za-z0-9_-]{43}", challenge) or not isinstance(code, str) or not re.fullmatch(r"[0-9]{6}", code):
        raise HTTPException(400, "INVALID_CODE")
    limit(request, "verify", challenge, 10, 600)
    response = JSONResponse({"ok": True})
    failure = None
    with db() as c:
        c.execute("BEGIN IMMEDIATE")
        row = c.execute("SELECT email,salt,digest,code_hash,expiry,tries FROM pending WHERE id=?", (challenge,)).fetchone()
        if not row or row[4] <= now() or row[5] >= 5:
            failure = "EXPIRED_CODE"
        elif not hmac.compare_digest(row[3], code_hash(challenge, code)):
            c.execute("UPDATE pending SET tries=tries+1 WHERE id=?", (challenge,))
            failure = "INVALID_CODE"
        elif c.execute("SELECT 1 FROM accounts WHERE email=?", (row[0],)).fetchone():
            c.execute("DELETE FROM pending WHERE id=?", (challenge,))
            failure = "ACCOUNT_EXISTS"
        else:
            aid = secrets.token_hex(16)
            c.execute("INSERT INTO accounts VALUES(?,?,?,?,?)", (aid, row[0], row[1], row[2], now()))
            c.execute("DELETE FROM pending WHERE email=?", (row[0],))
            issue_session(c, request, response, aid, data.get("remember") is True)
    # Commit failed attempts before responding.
    if failure:
        raise HTTPException(400, failure)
    return response

@app.post("/auth/verify")
async def verify(request: Request):
    return await run_in_threadpool(verify_pending, request, await payload(request))

def login_account(request, data):
    email = normalize_email(data.get("email"))
    password = password_value(data.get("password"))
    limit(request, "login", email, 8, 600)
    with db() as c:
        row = c.execute("SELECT id,salt,digest FROM accounts WHERE email=?", (email,)).fetchone()
    computed = hash_password(password, row[1] if row else bytes(16))
    if not row or not hmac.compare_digest(row[2], computed):
        raise HTTPException(401, "BAD_LOGIN")
    response = JSONResponse({"ok": True})
    with db() as c:
        issue_session(c, request, response, row[0], data.get("remember") is True)
    return response

@app.post("/auth/login")
async def login(request: Request):
    return await run_in_threadpool(login_account, request, await payload(request))

@app.post("/auth/logout")
async def logout(request: Request):
    await payload(request)
    hashed = session_token(request)
    if hashed:
        with db() as c:
            c.execute("DELETE FROM sessions WHERE token_hash=?", (hashed,))
    response = JSONResponse({"ok": True})
    response.delete_cookie(COOKIE, path="/", secure=not DEV, httponly=True, samesite="lax")
    return response
