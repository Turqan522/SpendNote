"""Aurora regression: native WebM, motion preferences, grouping, navigation and unchanged financial state."""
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
    page.wait_for_function("document.querySelector('#auroraFilm').readyState>=2",timeout=10000)
    assert page.evaluate("document.querySelector('#auroraFilm').videoWidth")==240
    assert page.evaluate("document.querySelector('#auroraFilm').duration")==6
    assert page.locator(".aurora-hero").count()==14
    assert page.locator(".lumen-constellation").count()==14
    assert page.locator(".lumen-route-chip[aria-current=page]").inner_text()=="İcmal"
    assert page.locator("#auroraFilm").count()==1
    assert page.locator("#view-dashboard #auroraFilm").count()==1
    assert page.locator("#view-dashboard .aurora-step").count()==3
    before=page.evaluate("JSON.stringify(state)")
    page.locator("#auroraMotionToggle").click()
    expect(page.locator("#auroraMotionToggle")).to_have_attribute("aria-pressed","false")
    assert page.evaluate("document.querySelector('#auroraFilm').paused")
    assert page.locator("html").evaluate("(el)=>el.classList.contains('aurora-still')")
    page.reload()
    expect(page.locator("#auroraMotionToggle")).to_have_attribute("aria-pressed","false")
    assert page.evaluate("!document.querySelector('#auroraFilm').hasAttribute('src')")
    page.locator("#auroraMotionToggle").click()
    page.wait_for_function("document.querySelector('#auroraFilm').readyState>=2",timeout=10000)
    page.locator(".aurora-step[data-go='planner']").click()
    expect(page.locator("#view-planner")).to_be_visible()
    assert page.locator("#view-planner #auroraFilm").count()==1
    page.wait_for_function("document.querySelector('#auroraFilm').readyState>=2 && document.querySelector('#auroraFilm').videoWidth===320",timeout=10000)
    assert page.locator(".lumen-route-chip[aria-current=page]").inner_text()=="Planlayıcı"
    page.locator(".lumen-route-chip[data-lumen-route=life]").click()
    expect(page.locator("#view-life")).to_be_visible()
    page.locator(".lumen-route-chip[data-lumen-route=planner]").click()
    expect(page.locator("#view-planner")).to_be_visible()
    assert "Plan və qənaət" in page.locator(".aurora-trail").inner_text()
    outline=page.locator("#view-planner .aurora-outline")
    expect(outline).to_be_visible()
    outline.locator("summary").click()
    jump=outline.locator(".aurora-jump").first
    target=jump.get_attribute("data-aurora-jump")
    jump.click()
    assert page.locator("#"+target).evaluate("(el)=>el.contains(document.activeElement)")
    page.locator('[data-view="action"]').click()
    page.locator('[data-v5-tab="runway"]').click()
    assert page.locator("#v5page-runway .aurora-outline").count()==1
    assert page.evaluate("JSON.stringify(state)")==before
    page.emulate_media(reduced_motion="reduce")
    expect(page.locator("#auroraMotionToggle")).to_be_disabled()
    assert page.evaluate("document.querySelector('#auroraFilm').paused")
    for width in [1440,768,390]:
        page.set_viewport_size({"width":width,"height":900})
        for v in ["dashboard","expenses","subscriptions","receipts","action","planner","life","habits","intelligence","future","analytics","alerts","connect","settings"]:
            page.locator(f'[data-view="{v}"]').click()
            expect(page.locator(f"#view-{v}")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,v)
    assert not errors,errors
    browser.close()
print("PASS: native WebM, global motion preference, workflow navigation, section outline, state isolation, 14 responsive views")
