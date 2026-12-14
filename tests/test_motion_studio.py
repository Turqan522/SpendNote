"""Motion Studio: contextual artwork, keyboard and pointer chart access, safe replay."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

url=Path(__file__).resolve().parents[1].joinpath("index.html").as_uri()
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="no-preference")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(url)
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    assert page.locator(".view .sn-studio-scene").count()==13
    assert page.locator(".view [data-sn-replay]").count()==14
    assert page.locator("#view-dashboard").evaluate("(el)=>el.classList.contains('sn-motion-active')")
    before=page.evaluate("JSON.stringify(state)")
    point=page.locator("#snDashboardTrend .sn-point").first
    point.focus()
    expect(page.locator("#snChartTip")).to_be_visible()
    assert page.locator("#snChartTip").inner_text()==point.get_attribute("aria-label")
    point.press("ArrowRight")
    expect(page.locator("#snDashboardTrend .sn-point").nth(1)).to_be_focused()
    page.keyboard.press("Escape")
    expect(page.locator("#snChartTip")).to_be_hidden()
    point.hover()
    expect(page.locator("#snChartTip")).to_be_visible()
    page.locator("#view-dashboard [data-sn-replay]").click()
    assert page.locator("#view-dashboard .sn-motion").evaluate("(el)=>el.classList.contains('sn-replaying')")
    assert page.evaluate("JSON.stringify(state)")==before
    page.locator('[data-view="receipts"]').click()
    expect(page.locator("#view-receipts .sn-studio-scene")).to_be_visible()
    assert page.locator("#view-receipts .sn-art-scan").evaluate("(el)=>getComputedStyle(el).animationName")=="snStudioScan"
    page.locator('[data-view="action"]').click()
    page.locator('[data-v5-tab="runway"]').click()
    assert page.locator("#v5page-runway").evaluate("(el)=>el.classList.contains('sn-studio-tab')")
    page.emulate_media(reduced_motion="reduce")
    assert page.locator("#view-action .sn-art-float").first.evaluate("(el)=>getComputedStyle(el).animationName")=="none"
    expect(page.locator("#view-action [data-sn-replay]")).to_be_hidden()
    page.set_viewport_size({"width":390,"height":844})
    page.locator('[data-view="dashboard"]').click()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator("#v3Theme").click()
    assert page.locator("html").get_attribute("data-sn-theme")=="dark"
    assert not errors,errors
    browser.close()
print("PASS: 14 motion scenes, replay, chart tooltips, keyboard navigation, reduced motion, mobile and dark theme")
