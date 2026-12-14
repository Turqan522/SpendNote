"""Prism presentation-only regression: search, mobile dock, motion and exact data state."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
url=Path(__file__).resolve().parents[1].joinpath("index.html").as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="no-preference")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url)
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    assert page.locator(".prism-light").count()==14
    assert page.locator("#auroraFilm").count()==1
    assert page.locator("#view-dashboard .sn-dashboard-visuals").evaluate("(el)=>!!(el.compareDocumentPosition(document.querySelector('.aurora-flow')) & Node.DOCUMENT_POSITION_FOLLOWING)")
    before=page.evaluate("JSON.stringify(state)")
    page.keyboard.press("Control+k")
    expect(page.locator("#prismDialog")).to_be_visible()
    expect(page.locator("#prismQuery")).to_be_focused()
    assert page.locator(".prism-search-row").count()==14
    page.locator("#prismQuery").fill("stress test")
    assert page.locator(".prism-search-row").count()==1
    page.locator("#prismQuery").press("Enter")
    expect(page.locator("#view-action")).to_be_visible()
    expect(page.locator("#prismDialog")).to_be_hidden()
    page.locator("#prismFind").click()
    page.locator("#prismQuery").fill("xyznoresult")
    expect(page.locator(".prism-search-empty")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#prismDialog")).to_be_hidden()
    page.set_viewport_size({"width":390,"height":844})
    expect(page.locator(".prism-dock")).to_be_visible()
    page.locator("[data-prism-dock=dashboard]").click()
    expect(page.locator("#view-dashboard")).to_be_visible()
    expect(page.locator("[data-prism-dock=dashboard]")).to_have_attribute("aria-current","page")
    page.locator("[data-prism-dock=add]").click()
    expect(page.locator("#expenseModal")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#expenseModal")).to_be_hidden()
    page.locator("[data-prism-dock=more]").click()
    expect(page.locator("#prismDialog")).to_be_visible()
    page.locator("#prismQuery").fill("Digital Twin")
    expect(page.locator(".prism-search-row[data-prism-route=future]")).to_be_visible()
    page.locator(".prism-search-row[data-prism-route=future]").click()
    expect(page.locator("#view-future")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("JSON.stringify(state)")==before
    page.emulate_media(reduced_motion="reduce")
    assert page.evaluate("getComputedStyle(document.querySelector('#view-future .prism-beam')).animationName")=="none"
    page.wait_for_function("document.querySelector('#auroraFilm').paused")
    assert not errors,errors
    browser.close()
print("PASS: Prism search and keyboard navigation, mobile dock, 14 art layers, reduced motion and financial state isolation")
