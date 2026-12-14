"""Experience regression: read-only charts, existing navigation, dark/mobile/reduced motion."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.on("dialog",lambda d:d.accept())
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    assert page.locator("#view-dashboard .hero > svg.coast").is_visible()
    assert page.locator("#snDashboardTrend svg").is_visible()
    assert page.locator("#snDashboardBudget .sn-measure").count()==3
    assert page.evaluate("getComputedStyle(document.querySelector('.coast .tide')).animationName")== "none"
    before=page.evaluate("JSON.stringify(state)")
    page.evaluate("snVizDraw()")
    assert page.evaluate("JSON.stringify(state)")==before
    views=["dashboard","expenses","subscriptions","receipts","action","planner","life","habits","intelligence","future","analytics","alerts","connect","settings"]
    for width in [1440,768,390]:
        page.set_viewport_size({"width":width,"height":900})
        for view in views:
            page.locator(f'[data-view="{view}"]').click()
            assert page.locator(f"#view-{view}").is_visible(),view
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,view)
    page.locator("#snMobileMenu").click()
    assert page.locator("#snMobileMenu").get_attribute("aria-expanded")=="true"
    page.locator('[data-view="dashboard"]').click()
    assert page.locator("#snMobileMenu").get_attribute("aria-expanded")=="false"
    page.locator("#v3Theme").click()
    assert page.locator("html").get_attribute("data-sn-theme")=="dark"
    page.locator('[data-view="action"]').click()
    page.locator('[data-v5-tab="runway"]').click()
    for field,val in {"v5Cash":"420","v5Mandatory":"150","v5Reserve":"100"}.items():
        page.locator("#"+field).fill(val)
    page.locator("#v5PayDate").fill(page.evaluate("shiftDay(today(),18)"))
    page.locator("#v5RunForm button[type=submit]").click()
    assert page.locator("#v5RunResult .sn-chart-panel").count()==2
    page.locator('[data-view="future"]').click()
    assert page.locator("#snHealthVisual .sn-health-ring").is_visible()
    assert not errors,errors
    browser.close()
print("PASS: experience charts, 14 views at 3 widths, reduced motion, dark theme, existing runway")
