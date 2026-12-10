"""Opt-in encrypted snapshot sync; deploy only behind HTTPS with restricted CORS.
Run: SPENDNOTE_ALLOWED_ORIGINS=https://turqan522.github.io uvicorn services.sync_server:app --host 127.0.0.1 --port 8787
The browser encrypts snapshots. This server does not receive the backup passphrase.
"""
import base64
import hashlib
import hmac
import json
import os
import re
import secrets
import sqlite3
import threading
import time
from contextlib import contextmanager
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

DB = os.environ.get("SPENDNOTE_SYNC_DB", "spendnote-sync.sqlite3")
ORIGINS = [s.strip() for s in os.environ.get("SPENDNOTE_ALLOWED_ORIGINS", "http://127.0.0.1:8765").split(",") if s.strip()]
if "*" in ORIGINS:
    raise RuntimeError("Explicit allowed origins are required")
app = FastAPI(title="SpendNote encrypted snapshot sync", docs_url=None, redoc_url=None, openapi_url=None)
app.add_middleware(CORSMiddleware, allow_origins=ORIGINS, allow_credentials=False,
                   allow_methods=["GET", "POST", "PUT"], allow_headers=["Authorization", "Content-Type"])
@contextmanager
def db():
    c = sqlite3.connect(DB, timeout=10)
    try:
        c.execute("PRAGMA foreign_keys=ON")
        yield c
        c.commit()
    except BaseException:
        c.rollback()
        raise
    finally:
        c.close()

with db() as c:
    c.executescript("""
    CREATE TABLE IF NOT EXISTS users(username TEXT PRIMARY KEY, salt BLOB NOT NULL, digest BLOB NOT NULL);
    CREATE TABLE IF NOT EXISTS sessions(token_hash BLOB PRIMARY KEY, username TEXT NOT NULL REFERENCES users(username), expiry INTEGER NOT NULL);
    CREATE TABLE IF NOT EXISTS snapshots(username TEXT PRIMARY KEY REFERENCES users(username), document TEXT NOT NULL, updated INTEGER NOT NULL);
    """)

def digest(password, salt):
    return hashlib.scrypt(password.encode("utf-8"), salt=salt, n=2**15, r=8, p=1, maxmem=64*1024*1024, dklen=32)

def token_digest(token):
    return hashlib.sha256(token.encode("ascii")).digest()

def session(c, username):
    token = secrets.token_urlsafe(32)
    c.execute("DELETE FROM sessions WHERE expiry < ?", (int(time.time()),))
    c.execute("INSERT INTO sessions VALUES(?,?,?)", (token_digest(token), username, int(time.time())+3600))
    return {"token": token, "expires_in": 3600}

def authenticated(request):
    value = request.headers.get("authorization", "")
    if not re.fullmatch(r"Bearer [A-Za-z0-9_-]{43}", value):
        raise HTTPException(401, "Authentication required")
    hashed = token_digest(value[7:])
    with db() as c:
        row = c.execute("SELECT username FROM sessions WHERE token_hash=? AND expiry>=?", (hashed,int(time.time()))).fetchone()
    if row is None:
        raise HTTPException(401, "Session expired")
    return row[0], hashed

async def read_json(request, maximum):
    if request.headers.get("content-type","").split(";")[0] != "application/json":
        raise HTTPException(415, "JSON required")
    data = bytearray()
    async for chunk in request.stream():
        data.extend(chunk)
        if len(data)>maximum:
            raise HTTPException(413,"Request too large")
    try:
        result=json.loads(data)
        if not isinstance(result,dict):
            raise ValueError()
        return result
    except (ValueError, UnicodeError):
        raise HTTPException(400,"Invalid JSON")

attempts={}
lock=threading.Lock()
def throttle(request):
    ip=request.client.host if request.client else "unknown"
    now=time.monotonic()
    with lock:
        for key in list(attempts):
            if now-attempts[key][0]>60:
                del attempts[key]
        if len(attempts)>=10000 and ip not in attempts:
            raise HTTPException(429,"Try later")
        start,n=attempts.get(ip,(now,0))
        if n>=8:
            raise HTTPException(429,"Try later")
        attempts[ip]=(start,n+1)

def credentials(data):
    u,p=data.get("username"),data.get("password")
    if not isinstance(u,str) or not re.fullmatch(r"[A-Za-z0-9_.-]{3,64}",u) or not isinstance(p,str) or not 12<=len(p)<=200:
        raise HTTPException(400,"Invalid credentials")
    return u.lower(),p

@app.middleware("http")
async def no_store(request, call_next):
    response=await call_next(request)
    response.headers["Cache-Control"]="no-store"
    response.headers["X-Content-Type-Options"]="nosniff"
    return response

@app.post("/api/register")
async def register(request:Request):
    throttle(request)
    if os.environ.get("SPENDNOTE_OPEN_REGISTRATION")!="1":
        raise HTTPException(403,"Registration disabled; administrator must enable it")
    u,p=credentials(await read_json(request,4096))
    salt=secrets.token_bytes(16)
    hashed=digest(p,salt)
    try:
        with db() as c:
            c.execute("INSERT INTO users VALUES(?,?,?)",(u,salt,hashed))
            return session(c,u)
    except sqlite3.IntegrityError:
        raise HTTPException(409,"Account unavailable")

@app.post("/api/login")
async def login(request:Request):
    throttle(request)
    u,p=credentials(await read_json(request,4096))
    with db() as c:
        row=c.execute("SELECT salt,digest FROM users WHERE username=?",(u,)).fetchone()
        computed=digest(p,row[0] if row else bytes(16))
        if row is None or not hmac.compare_digest(computed,row[1]):
            raise HTTPException(401,"Invalid credentials")
        return session(c,u)

@app.post("/api/logout")
def logout(request:Request):
    _,hashed=authenticated(request)
    with db() as c:
        c.execute("DELETE FROM sessions WHERE token_hash=?",(hashed,))
    return {"ok":True}

@app.get("/api/snapshot")
def pull(request:Request):
    user,_=authenticated(request)
    with db() as c:
        row=c.execute("SELECT document,updated FROM snapshots WHERE username=?",(user,)).fetchone()
    if row is None:
        raise HTTPException(404,"No snapshot")
    return {"snapshot":json.loads(row[0]),"updated":row[1]}

@app.put("/api/snapshot")
async def push(request:Request):
    user,_=authenticated(request)
    data=await read_json(request,7_000_000)
    try:
        if set(data)!={"format","salt","iv","cipher"} or data["format"]!="spendnote-encrypted-v1":
            raise ValueError()
        salt=base64.b64decode(data["salt"],validate=True)
        iv=base64.b64decode(data["iv"],validate=True)
        cipher=base64.b64decode(data["cipher"],validate=True)
        if len(salt)!=16 or len(iv)!=12 or not 17<=len(cipher)<=5_000_016:
            raise ValueError()
    except (ValueError,TypeError,KeyError):
        raise HTTPException(400,"Invalid encrypted envelope")
    with db() as c:
        c.execute("INSERT INTO snapshots VALUES(?,?,?) ON CONFLICT(username) DO UPDATE SET document=excluded.document,updated=excluded.updated",
                  (user,json.dumps(data,separators=(",",":")),int(time.time())))
    return {"ok":True}
