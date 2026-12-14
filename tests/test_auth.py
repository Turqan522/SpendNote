"""Authentication API tests with captured SMTP output, never real email."""
import os
import sys
import tempfile
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
with tempfile.TemporaryDirectory() as tmp:
    os.environ.update(SPENDNOTE_AUTH_DB=str(Path(tmp)/"accounts.sqlite3"),
                      SPENDNOTE_AUTH_ORIGIN="https://testserver",
                      SPENDNOTE_AUTH_SECRET="test-only-"+("f"*64),
                      SPENDNOTE_SMTP_HOST="test", SPENDNOTE_SMTP_USER="test",
                      SPENDNOTE_SMTP_PASSWORD="test", SPENDNOTE_SMTP_FROM="test@example.com")
    from services import auth_server as a
    from fastapi.testclient import TestClient
    delivered=[]
    a.send_code=lambda email, code, language: delivered.append((email,code,language))
    with TestClient(a.app, base_url="https://testserver") as c:
        headers={"Origin":"https://testserver"}
        def post(path,data):
            return c.post("/auth/"+path,json=data,headers=headers)
        details={"email":"person@example.com","password":"əğıöüşçş","language":"en"}
        assert c.post("/auth/register",json=details,headers={"Origin":"https://evil.example"}).status_code==403
        assert post("register",dict(details,password="short")).status_code==400
        assert a.password_value("abcdefgh")=="abcdefgh"
        assert a.password_value("əğıöüşçş")=="əğıöüşçş"
        assert c.get("/healthz").json()=={"status":"ok","email_configured":True}
        result=post("register",details)
        assert result.status_code==200,result.text
        assert len(delivered)==1 and "code" not in result.json()
        challenge=result.json()["challenge"]
        code=delivered[-1][1]
        assert c.get("/auth/me").json()["account"] is None
        assert post("login",details).status_code==401
        assert post("resend",{"challenge":challenge}).status_code==429
        wrong="000000" if code!="000000" else "111111"
        assert post("verify",{"challenge":challenge,"code":wrong}).status_code==400
        with a.db() as db:
            assert db.execute("SELECT tries FROM pending WHERE id=?",(challenge,)).fetchone()[0]==1
            db.execute("UPDATE pending SET created=created-61 WHERE id=?",(challenge,))
        assert post("resend",{"challenge":challenge}).status_code==200
        code=delivered[-1][1]
        verified=post("verify",{"challenge":challenge,"code":code,"remember":True})
        assert verified.status_code==200,verified.text
        cookie=verified.headers["set-cookie"].lower()
        assert "httponly" in cookie and "secure" in cookie and "samesite=lax" in cookie and "max-age=2592000" in cookie
        account=c.get("/auth/me").json()["account"]
        assert account["email"]==details["email"]
        assert 'spendnote-account-id' in c.get("/").text
        assert c.get("/").headers["cache-control"]=="no-store"
        assert post("verify",{"challenge":challenge,"code":code}).status_code==400
        with a.db() as db:
            salt,digest=db.execute("SELECT salt,digest FROM accounts").fetchone()
            assert len(salt)==16 and len(digest)==32 and digest!=details["password"].encode()
            assert db.execute("SELECT count(*) FROM pending").fetchone()[0]==0
        assert post("logout",{}).status_code==200
        assert c.get("/auth/me").json()["account"] is None
        assert post("login",dict(details,password="incorrectpassword")).status_code==401
        assert post("login",details).status_code==200
        assert "max-age" not in c.cookies.get(a.COOKIE,"")
        assert c.get("/auth/me").json()["account"]["id"]==account["id"]
        assert post("logout",{}).status_code==200
        # A failed SMTP call must not create a usable pending account.
        def broken(*args): raise RuntimeError("mock SMTP failure")
        a.send_code=broken
        assert post("register",dict(details,email="failed@example.com")).status_code==503
        with a.db() as db:
            assert db.execute("SELECT count(*) FROM pending").fetchone()[0]==0
        assert post("register",dict(details,email="person@example.com")).status_code==409
print("PASS: email confirmation, hashed credentials, resend, secure session, logout, SMTP failure and CSRF checks")
