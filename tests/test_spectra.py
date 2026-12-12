"""Spectra: appearance preferences, selectable video and exact calendar data."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    b=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox","--autoplay-policy=no-user-gesture-required"])
    page=b.new_page(viewport={"width":1440,"height":1000},reduced_motion="no-preference")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    assert page.locator(".spectra-glass").count()==14
    before=page.evaluate("JSON.stringify(state)")
    page.locator("#spectraLaunch").click()
    page.locator("[data-spectra-scene=still]").click()
    assert page.evaluate("auroraVideo.paused")
    expect(page.locator("#auroraFilm")).to_be_hidden()
    page.locator("[data-spectra-density=compact]").click()
    assert page.evaluate("document.documentElement.classList.contains('spectra-compact')")
    page.locator("#spectraDone").click()
    page.reload()
    assert page.evaluate("document.documentElement.classList.contains('spectra-static')")
    page.locator("#spectraLaunch").click()
    page.locator("[data-spectra-scene=aurora]").click()
    page.locator("#spectraDone").click()
    page.wait_for_function("auroraVideo.readyState>=2 && auroraVideo.videoWidth===320")
    page.locator('[data-view=analytics]').click()
    page.locator('[data-spectra-chart=calendar]').click()
    expect(page.locator("#spectraCalendar")).to_be_visible()
    assert page.locator(".spectra-day").count()==page.evaluate("metrics().total")
    day=page.locator(".spectra-day").first
    date=day.get_attribute("data-spectra-date")
    day.click()
    assert page.locator("#spectraCalendarDetail strong").first.inner_text()==page.evaluate("(d)=>money(sum(state.expenses.filter(x=>x.date===d)))",date)
    page.locator('[data-spectra-chart=bars]').click()
    expect(page.locator("#dailyChart")).to_be_visible()
    page.set_viewport_size({"width":390,"height":844})
    page.locator('[data-spectra-chart=calendar]').click()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.emulate_media(reduced_motion="reduce")
    assert page.evaluate("auroraVideo.paused")
    assert page.evaluate("JSON.stringify(state)")==before
    assert not errors,errors
    b.close()
print("PASS: Spectra preferences, video, calendar, responsive layout and state isolation")
