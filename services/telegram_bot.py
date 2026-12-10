"""Telegram expense capture companion. Use a private chat and explicit allow-list.
Install no dependencies. Run with TELEGRAM_BOT_TOKEN and TELEGRAM_ALLOWED_USER_IDS.
Expenses are kept in a local SQLite database; /export sends your own CSV.
"""
import csv
import io
import json
import os
import re
import sqlite3
import time
from datetime import datetime, timedelta
from decimal import Decimal, InvalidOperation
from urllib.request import Request, urlopen
from zoneinfo import ZoneInfo

TOKEN = os.environ.get("TELEGRAM_BOT_TOKEN", "")
if not re.fullmatch(r"[0-9]+:[A-Za-z0-9_-]+", TOKEN):
    raise SystemExit("Set TELEGRAM_BOT_TOKEN.")
ALLOWED = {int(x.strip()) for x in os.environ.get("TELEGRAM_ALLOWED_USER_IDS", "").split(",") if x.strip().isdigit()}
if not ALLOWED:
    raise SystemExit("Set TELEGRAM_ALLOWED_USER_IDS.")
DB = os.environ.get("TELEGRAM_DB", "spendnote-telegram.sqlite3")
API = "https://api.telegram.org/bot" + TOKEN + "/"
with sqlite3.connect(DB) as c:
    c.execute("CREATE TABLE IF NOT EXISTS expenses(id INTEGER PRIMARY KEY, user INTEGER, date TEXT, name TEXT, amount TEXT, category TEXT)")
    c.execute("CREATE TABLE IF NOT EXISTS offsets(key TEXT PRIMARY KEY, value INTEGER)")
pending = {}

def call(method, payload, timeout=45):
    req = Request(API + method, data=json.dumps(payload, ensure_ascii=False).encode(), headers={"Content-Type":"application/json"})
    with urlopen(req, timeout=timeout) as response:
        result = json.load(response)
    if not result.get("ok"):
        raise RuntimeError("Telegram API failure")
    return result["result"]

def send(chat, text):
    return call("sendMessage", {"chat_id":chat,"text":text[:4000]})

def local_day():
    return datetime.now(ZoneInfo("Asia/Baku")).date()

def parse(text):
    text=text.strip()[:300]
    match=re.search(r"(?<!\d)(\d+(?:[.,]\d{1,2})?)\s*(?:manat|azn|₼)(?!\w)",text,re.I)
    if not match:
        return None
    try:
        amount=Decimal(match.group(1).replace(",","."))
        if not Decimal("0.01")<=amount<=Decimal("100000000"):
            return None
    except InvalidOperation:
        return None
    date=local_day()-timedelta(days=1 if "dünən" in text.lower() else 0)
    name=re.sub(r"\b(?:bu gün|dünən|verdim|ödədim|xərclədim)\b"," ",text[:match.start()]+" "+text[match.end():],flags=re.I).strip(" ,.;")
    name=" ".join(name.split())[:160]
    if not name:
        return None
    return date.isoformat(),name,format(amount,".2f"),""

def export(chat,user):
    buf=io.StringIO()
    writer=csv.writer(buf)
    writer.writerow(["date","name","amount","category"])
    with sqlite3.connect(DB) as c:
        rows=c.execute("SELECT date,name,amount,category FROM expenses WHERE user=? ORDER BY id",(user,)).fetchall()
    for date,name,amount,category in rows:
        # Avoid spreadsheet formula execution.
        if name.startswith(("=","+","-","@","\t","\r")):
            name="'"+name
        writer.writerow([date,name,amount,category])
    boundary="spendnote-"+os.urandom(12).hex()
    body=(f"--{boundary}\r\nContent-Disposition: form-data; name=\"chat_id\"\r\n\r\n{chat}\r\n"
          f"--{boundary}\r\nContent-Disposition: form-data; name=\"document\"; filename=\"spendnote-telegram.csv\"\r\nContent-Type: text/csv\r\n\r\n").encode()+buf.getvalue().encode("utf-8-sig")+f"\r\n--{boundary}--\r\n".encode()
    req=Request(API+"sendDocument",data=body,headers={"Content-Type":"multipart/form-data; boundary="+boundary})
    with urlopen(req,timeout=45) as response:
        if not json.load(response).get("ok"):
            raise RuntimeError("Export failed")

def process(update):
    msg=update.get("message") or {}
    chat=msg.get("chat") or {}
    user=(msg.get("from") or {}).get("id")
    if chat.get("type")!="private" or user not in ALLOWED:
        return
    chat_id=chat["id"]
    text=msg.get("text","").strip()
    if text in ("/start","/help"):
        send(chat_id,"SpendNote · Məsələn: Dünən taksiyə 8 manat. /yes təsdiq, /cancel ləğv, /export CSV. Bot mətnləri Telegram və bu serverdə emal edir.")
    elif text=="/cancel":
        pending.pop(user,None);send(chat_id,"Ləğv edildi.")
    elif text=="/yes":
        row=pending.pop(user,None)
        if row is None:
            send(chat_id,"Təsdiqlənəcək qeyd yoxdur.");return
        with sqlite3.connect(DB) as c:
            c.execute("INSERT INTO expenses(user,date,name,amount,category) VALUES(?,?,?,?,?)",(user,*row))
        send(chat_id,"Xərc qeyd edildi. /export ilə faylı endir.")
    elif text=="/export":
        export(chat_id,user)
    elif text:
        row=parse(text)
        if row:
            pending[user]=row;send(chat_id,f"{row[0]} · {row[1]} · {row[2]} AZN. /yes ilə təsdiqlə, /cancel ilə ləğv et.")
        else:
            send(chat_id,"Məbləği manatla yaz: Kofe 5 manat.")

def main():
    with sqlite3.connect(DB) as c:
        row=c.execute("SELECT value FROM offsets WHERE key='telegram'").fetchone()
    offset=row[0] if row else 0
    while True:
        try:
            for update in call("getUpdates",{"offset":offset,"timeout":25,"allowed_updates":["message"]}):
                offset=update["update_id"]+1
                # Acknowledge before processing to avoid duplicate financial records after restart.
                with sqlite3.connect(DB) as c:
                    c.execute("INSERT OR REPLACE INTO offsets VALUES('telegram',?)",(offset,))
                process(update)
        except KeyboardInterrupt:
            return
        except Exception:
            # Never log URL or token.
            print("Telegram request failed; retrying.",flush=True)
            time.sleep(5)
if __name__=="__main__":
    main()
