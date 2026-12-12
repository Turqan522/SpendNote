"""Optional self-hosted backend role/isolation test with fake encrypted bytes."""
import base64
import os
import tempfile
import sys
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]))
with tempfile.TemporaryDirectory() as tmp:
    os.environ["SPENDNOTE_SYNC_DB"]=str(Path(tmp)/"test.sqlite3")
    os.environ["SPENDNOTE_OPEN_REGISTRATION"]="1"
    from services.sync_server import app,attempts
    from fastapi.testclient import TestClient
    c=TestClient(app)
    def account(username):
        attempts.clear()
        r=c.post("/api/register",json={"username":username,"password":"long-test-passphrase"})
        assert r.status_code==200,r.text
        return {"Authorization":"Bearer "+r.json()["token"]}
    a,b,z=map(account,["owner1","viewer1","other1"])
    g=c.post("/api/family",json={"name":"Test family"},headers=a)
    assert g.status_code==200,g.text
    url="/api/family/"+g.json()["id"]
    assert c.get(url,headers=z).status_code==404
    assert c.post(url+"/member",json={"username":"viewer1","role":"viewer"},headers=a).status_code==200
    encode=lambda x:base64.b64encode(x).decode()
    data={"revision":0,"snapshot":{"format":"spendnote-encrypted-v1","salt":encode(bytes(16)),"iv":encode(bytes(12)),"cipher":encode(bytes(17))}}
    assert c.put(url,json=data,headers=b).status_code==403
    assert c.put(url,json=data,headers=a).status_code==200
    assert c.get(url,headers=b).json()["revision"]==1
    assert c.put(url,json=data,headers=a).status_code==409
    assert c.post(url+"/member",json={"username":"viewer1","role":"editor"},headers=a).status_code==200
    data["revision"]=1
    assert c.put(url,json=data,headers=b).status_code==200
    assert c.post(url+"/member",json={"username":"viewer1","role":"remove"},headers=a).status_code==200
    assert c.get(url,headers=b).status_code==404
print("PASS: family server roles, outsider isolation, revision conflict and revocation")
