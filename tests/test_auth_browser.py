"""Hosted registration UI with captured email; no real email is sent."""
import os, sys, tempfile, threading, time
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from playwright.sync_api import sync_playwright, expect
import uvicorn
with tempfile.TemporaryDirectory() as tmp:
    os.environ.update(SPENDNOTE_AUTH_DB=str(Path(tmp)/"accounts.sqlite3"),
        SPENDNOTE_AUTH_ORIGIN="http://127.0.0.1:8000", SPENDNOTE_AUTH_LOCAL_DEV="1",
        SPENDNOTE_AUTH_SECRET="local-test-"+("a"*64), SPENDNOTE_SMTP_HOST="fake",
        SPENDNOTE_SMTP_USER="fake", SPENDNOTE_SMTP_PASSWORD="fake", SPENDNOTE_SMTP_FROM="fake@example.com")
    from services import auth_server as a
    delivered=[]
    a.send_code=lambda email,code,language: delivered.append((email,code,language))
    server=uvicorn.Server(uvicorn.Config(a.app,host="127.0.0.1",port=8000,log_level="error"))
    thread=threading.Thread(target=server.run,daemon=True)
    thread.start()
    try:
        for _ in range(100):
            if server.started: break
            time.sleep(.05)
        assert server.started
        with sync_playwright() as p:
            browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
            page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="reduce")
            errors=[]
            page.on("pageerror",lambda e:errors.append(str(e)))
            page.goto("http://127.0.0.1:8000/")
            expect(page.locator("#snAuthDialog")).to_be_visible()
            page.locator('[data-auth-lang=en]').click()
            page.locator('[data-auth-mode=register]').click()
            expect(page.locator("#snAuthTitle")).to_have_text("Create your account")
            guest=page.evaluate("JSON.stringify(state)")
            page.locator("#snAuthEmail").fill("browser@example.com")
            page.locator("#snAuthPassword").fill("abcdefğş")
            page.locator('#snAuthForm [name=confirm]').fill("abcdefğş")
            page.locator("#snAuthForm button[type=submit]").click()
            expect(page.locator("#snAuthCode")).to_be_visible(timeout=20000)
            assert delivered and delivered[-1][0]=="browser@example.com"
            page.locator("#snAuthCode").fill(delivered[-1][1])
            page.locator("#snAuthForm button[type=submit]").click()
            page.wait_for_function("!!document.querySelector('meta[name=spendnote-account-id]')")
            expect(page.locator("#snAccountTrigger")).to_contain_text("Account")
            assert page.evaluate("state.expenses.length")==0
            assert page.evaluate("STORE.startsWith('spendnote.account.')")
            assert page.evaluate("localStorage.getItem('spendnote.v1')")==guest
            page.evaluate("state.budget=777;save()")
            page.locator("#snAccountTrigger").click()
            page.locator("#snAuthSignOut").click()
            page.wait_for_function("!document.querySelector('meta[name=spendnote-account-id]')")
            expect(page.locator("#snAuthDialog")).to_be_visible()
            assert page.evaluate("JSON.stringify(state)")==guest
            page.locator("#snAuthEmail").fill("browser@example.com")
            page.locator("#snAuthPassword").fill("abcdefğş")
            page.locator("#snAuthForm button[type=submit]").click()
            page.wait_for_function("!!document.querySelector('meta[name=spendnote-account-id]')")
            assert page.evaluate("state.budget")==777
            assert not page.evaluate("Object.values(localStorage).some(v=>v.includes('abcdefğş'))")
            assert not errors,errors
            page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
            page.locator("#snTryDemo").click()
            page.locator("#snAccountTrigger").click()
            page.locator('[data-auth-lang=en]').click()
            page.locator('[data-auth-mode=register]').click()
            expect(page.locator("#snAuthEmail")).to_be_enabled()
            page.locator("#snAuthEmail").fill("preview@example.invalid")
            page.locator("#snAuthPassword").fill("test1234")
            page.locator('#snAuthForm [name=confirm]').fill("test1234")
            page.locator("#snAuthForm button[type=submit]").click()
            expect(page.locator("#snAuthDialog")).to_be_hidden()
            page.evaluate("state.budget=942.37; save(); snPrivate.queue")
            assert len(delivered)==1
            assert not page.evaluate("Object.values(localStorage).some(v=>v.includes('test1234')||v.includes('942.37'))")
            page.locator("#snAccountTrigger").click()
            page.locator("#snAuthSignOut").click()
            page.wait_for_function("!snPrivate")
            assert page.evaluate("state.demo")
            page.locator("#snAccountTrigger").click()
            page.locator("#snAuthEmail").fill("preview@example.invalid")
            page.locator("#snAuthPassword").fill("test-fail")
            page.locator("#snAuthForm button[type=submit]").click()
            expect(page.locator("#snAuthStatus")).to_have_attribute("data-error","true")
            page.locator("#snAuthPassword").fill("test1234")
            page.locator("#snAuthForm button[type=submit]").click()
            expect(page.locator("#snAuthDialog")).to_be_hidden()
            assert page.evaluate("state.budget")==942.37
            assert not errors,errors
            browser.close()
    finally:
        server.should_exit=True
        thread.join(5)
print("PASS: registration, OTP, login, logout, account isolation and encrypted device profile")
