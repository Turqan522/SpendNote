"""Bilingual interface: live locale, data preservation, English entry and Copilot."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="reduce")
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    expect(page.locator("html")).to_have_attribute("lang","az")
    before=page.evaluate("JSON.stringify(state)")
    page.locator("#quickInput").fill("Test draft")
    page.locator("#snLangEn").click()
    expect(page.locator("html")).to_have_attribute("lang","en")
    expect(page.locator("#newExpense")).to_contain_text("New expense")
    expect(page.locator("#view-dashboard h2").first).to_have_text("What did you spend money on?")
    expect(page.locator("#quickInput")).to_have_value("Test draft")
    for route,label in [("expenses","Expenses"),("subscriptions","Subscriptions"),("receipts","Receipts"),("action","Savings Lab"),("planner","Planner"),("life","Life plan"),("habits","Habits"),("intelligence","AI Copilot"),("future","AI Future"),("analytics","Analytics"),("alerts","Alerts"),("connect","Connections"),("settings","Settings")]:
        expect(page.locator(f'[data-view="{route}"]')).to_contain_text(label)
        page.locator(f'[data-view="{route}"]').click()
        expect(page.locator(f"#view-{route}")).to_be_visible()
    page.locator('[data-view=action]').click()
    page.locator('[data-v5-tab=runway]').click()
    expect(page.locator('label[for=v5Cash]')).to_contain_text("Available cash today")
    page.locator('[data-view=intelligence]').click()
    page.locator("#copilotInput").fill("How much did I spend this month?")
    page.locator("#copilotForm button[type=submit]").click()
    expect(page.locator("#chatLog .chat-msg.bot").last).to_contain_text("Recorded monthly expenses")
    assert page.evaluate("parse('Yesterday I spent 8 AZN on taxi').date===shiftDay(today(),-1)")
    assert page.evaluate("parse('Yesterday I spent 8 AZN on taxi').amount===8")
    assert page.evaluate("parse('Yesterday I spent 8 AZN on taxi').category==='transport'")
    assert page.evaluate("JSON.stringify(state)")==before
    page.reload()
    expect(page.locator("html")).to_have_attribute("lang","en")
    expect(page.locator("#newExpense")).to_contain_text("New expense")
    page.locator("#snLangAz").click()
    expect(page.locator("html")).to_have_attribute("lang","az")
    expect(page.locator("#newExpense")).to_contain_text("Yeni xərc")
    page.set_viewport_size({"width":390,"height":844})
    page.locator("#snLangEn").click()
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert page.evaluate("JSON.stringify(state)")==before
    assert not errors,errors
    browser.close()
print("PASS: AZ/EN switching, input and data preservation, English forms, local Copilot and mobile")
