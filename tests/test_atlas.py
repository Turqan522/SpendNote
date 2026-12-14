"""Atlas presentation regression."""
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
    assert page.locator(".atlas-depth").count()==14
    expect(page.locator("#atlasOverview .atlas-meter")).to_have_count(2)
    expected=page.evaluate("money(v3Facts().spent)+' / '+money(state.budget)")
    expect(page.locator("#atlasOverview .atlas-meter").first.locator("h3")).to_have_text(expected)
    before=page.evaluate("JSON.stringify(state)")
    data=page.locator("#snDashboardTrend .atlas-data")
    data.locator("summary").click()
    expect(data).to_have_attribute("open","")
    assert data.locator("tbody tr").count()==page.evaluate("Math.min(7,metrics().elapsed)")
    page.evaluate("render()")
    expect(data).to_have_attribute("open","")
    page.locator("#prismFind").click()
    page.locator("#prismQuery").fill("stress test")
    expect(page.locator("[data-prism-tab=runway]")).to_be_visible()
    page.locator("#prismQuery").press("Enter")
    expect(page.locator("#v5page-runway")).to_be_visible()
    expect(page.locator(".atlas-action-steps")).to_contain_text("2 / 6")
    page.locator("#prismFind").click()
    page.locator("#prismQuery").fill("taksit")
    page.locator("[data-prism-tab=plan]").click()
    expect(page.locator("#v5page-plan")).to_be_visible()
    page.locator("#prismFind").click()
    page.locator("#prismQuery").fill("zzzznotfound")
    page.keyboard.press("Escape")
    expect(page.locator("#prismDialog")).to_be_hidden()
    page.set_viewport_size({"width":390,"height":844})
    page.locator("[data-prism-dock=dashboard]").click()
    expect(page.locator("#atlasOverview")).to_be_visible()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("JSON.stringify(state)")==before
    page.emulate_media(reduced_motion="reduce")
    assert page.evaluate("getComputedStyle(document.querySelector('#view-dashboard .atlas-travel')).animationName")=="none"
    assert not errors,errors
    browser.close()
print("PASS: Atlas visual and navigation regression")
