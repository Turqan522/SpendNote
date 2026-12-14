"""SpendNote 4 browser smoke tests. Requires playwright + Chromium."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import os

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000})
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:d.accept())
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    page.locator("#clearDemo").click()
    for view in ("future","habits","receipts","life","connect"):
        page.locator(f'[data-view="{view}"]').click()
        assert page.locator(f"#view-{view}").is_visible()
    page.locator('[data-view="future"]').click()
    page.locator("#v4Opening").fill("100")
    page.locator("#v4Daily").fill("2")
    page.locator("#v4Horizon").select_option("30")
    page.locator("#v4Purchase").fill("50")
    page.locator("#v4TwinForm button[type=submit]").click()
    assert page.locator("#v4TwinResult table").is_visible()
    result=page.evaluate("v4Sim({opening:100,income:0,payday:1,daily:2,saving:0,horizon:30,purchase:50,purchaseDate:today()},[],[],[],[],today())")
    assert result["baseline"]["end"]==40 and result["purchase"]["end"]==-10
    page.locator('[data-view="receipts"]').click()
    page.locator("#v4ReceiptText").fill("Market\nSüd 2.50\nÇörək 0.80\nCƏMİ 3.30")
    page.locator("#v4ParseReceipt").click()
    assert page.locator("#v4ReceiptRows .v4item").count()==2
    page.locator("#v4ReceiptForm button[type=submit]").click()
    assert page.evaluate("v4Data().receipts.length")==1
    assert page.evaluate("state.expenses.length")==1
    page.locator('[data-view="life"]').click()
    page.locator("#v4SplitName").fill("Test")
    page.locator("#v4SplitTotal").fill("10")
    page.locator("#v4SplitPeople").fill("Mən,A,B")
    page.locator("#v4SplitForm button[type=submit]").click()
    assert page.evaluate("v4Data().splits[0].people.map(x=>x.amount)")==[3.34,3.33,3.33]
    page.reload()
    assert page.evaluate("v4Data().receipts.length")==1
    assert page.evaluate("v4Data().splits.length")==1
    page.set_viewport_size({"width":390,"height":844})
    for view in ("future","habits","receipts","life","connect"):
        page.locator(f'[data-view="{view}"]').click()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    browser.close()
print("PASS: v4 navigation, twin, receipt parsing/save, split, persistence, responsive layout")
