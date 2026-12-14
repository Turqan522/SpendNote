"""Full browser regression for the v5 local workflow."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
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
    page.locator('[data-view="action"]').click()
    assert page.locator("#view-action").is_visible()
    page.locator("#v5Fiscal").fill("DEMO12345678")
    page.locator("#v5VatAmount").fill("18")
    page.locator("#v5VatForm button[type=submit]").click()
    assert page.evaluate("v5Data().vat.length")==1
    assert page.evaluate("SN5.vat(v5Data().vat[0].amount,v5Data().vat[0].method)")==3.15
    page.locator('[data-v5-tab="runway"]').click()
    for field,val in {"v5Cash":"420","v5Mandatory":"150","v5Reserve":"100"}.items():
        page.locator("#"+field).fill(val)
    page.locator("#v5PayDate").fill(page.evaluate("shiftDay(today(),18)"))
    page.locator("#v5RunForm button[type=submit]").click()
    assert page.locator("#v5RunResult .mini").count()==4
    page.locator('[data-v5-tab="inbox"]').click()
    page.locator("#v5InboxText").fill("Metro 1 manat")
    page.locator("#v5InboxForm button[type=submit]").click()
    page.locator('[data-v5-act="inboxSave"]').click()
    assert page.evaluate("state.expenses.length")==1
    page.locator("#v5InboxText").fill("Metro 1 manat")
    page.locator("#v5InboxForm button[type=submit]").click()
    page.locator('[data-v5-act="inboxLink"]').click()
    assert page.evaluate("state.expenses.length")==1
    page.locator('[data-v5-tab="trust"]').click()
    page.locator("#v5Snapshot").click()
    assert page.evaluate("v5Data().forecasts.length")==1
    page.reload()
    assert page.evaluate("v5Data().vat.length")==1
    assert page.evaluate("v5Data().inbox.length")==2
    page.locator('[data-view="action"]').click()
    page.set_viewport_size({"width":390,"height":844})
    for tab in ["recover","runway","shop","inbox","plan","trust"]:
        page.locator(f'[data-v5-tab="{tab}"]').click()
        assert page.locator(f"#v5page-{tab}").is_visible()
        assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors,errors
    browser.close()
print("PASS: v5 browser workflow, duplicate linking, persistence, mobile tabs")
