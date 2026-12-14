"""Infinity: cinematic structure and real Copilot lifecycle, no finance state changes."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="no-preference")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    assert page.locator(".infinity-depth").count()==14
    assert page.locator(".infinity-chapter").count()==14
    assert page.locator("#spectraLaunch,#spectraDialog").count()==0
    expect(page.locator(".infinity-brandline")).to_be_visible()
    page.wait_for_function("auroraVideo.readyState>=2 && auroraVideo.classList.contains('infinity-film-ready')")
    expect(page.locator("#view-dashboard .lumen-film-caption")).to_contain_text("NEBULA")
    before=page.evaluate("JSON.stringify(state)")
    page.locator('[data-view=intelligence]').click()
    expect(page.locator("#infinityAi")).to_have_attribute("data-phase","ready")
    page.locator("#copilotInput").fill("Bu ay nə qədər xərcləmişəm?")
    page.locator("#copilotForm button[type=submit]").click()
    expect(page.locator("#infinityAi")).to_have_attribute("data-phase","complete")
    expect(page.locator("#chatLog .chat-msg.bot").last).to_be_visible()
    expect(page.locator("#view-intelligence .lumen-film-caption")).to_contain_text("LUMEN")
    assert page.evaluate("JSON.stringify(state)")==before
    page.emulate_media(reduced_motion="reduce")
    page.wait_for_function("auroraVideo.paused")
    assert page.evaluate("getComputedStyle(document.querySelector('#view-intelligence .infinity-sweep')).animationName")=="none"
    for width in [1440,768,390]:
        page.set_viewport_size({"width":width,"height":900})
        for route in ["dashboard","intelligence","future","analytics","action"]:
            page.locator(f'[data-view="{route}"]').click()
            expect(page.locator(f"#view-{route}")).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,route)
    assert not errors,errors
    browser.close()
print("PASS: Infinity 14 scenes, native film, actual Copilot completion, responsive layout and reduced motion")
