"""Everyday use on a phone and desktop, with no network or real account."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect


def run():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(
            executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"]
        )
        page = browser.new_page(viewport={"width": 390, "height": 844}, reduced_motion="reduce")
        page.set_default_timeout(8000)
        errors = []
        page.on("pageerror", lambda error: errors.append(str(error)))
        page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
        loc = page.locator
        assert page.evaluate("!state.demo && !state.expenses.length && !state.subs.length")
        expect(loc("#snTryDemo")).to_be_visible()
        loc("#dayLimit").fill("-5")
        loc("#daySetup [type=submit]").click()
        expect(loc("#dayError")).not_to_be_empty()
        loc("[data-limit='300']").click()
        expect(loc("#dayLimit")).to_have_value("300")
        loc("#dayLimit").fill("300,25")
        loc("#daySetup [type=submit]").click()
        expect(loc("#dayBalance strong")).to_contain_text("300.25")
        expect(loc("#snTryDemo")).to_be_hidden()
        loc("#quickInput").fill("Kofe 4,50")
        expect(loc("#dayHint")).to_contain_text("4.50")
        loc("#quickForm [type=submit]").click()
        expect(loc("#expCategory")).to_have_value("food")
        save = loc("#expenseForm [type=submit]")
        save.click()
        assert page.evaluate("metrics().remaining") == 295.75
        loc("#toast button").click()
        assert page.evaluate("metrics().remaining") == 300.25
        assert page.evaluate("!state.expenses.length && !state.learned.length")
        loc("#dayEntry .examples button").first.click()
        save.click()
        loc("#dayEntry .examples button").first.click()
        save.click()
        assert page.evaluate("metrics().remaining") == 292.25
        loc("#recentRows .day-row").first.click()
        loc("#expAmount").fill("7")
        save.click()
        assert page.evaluate("metrics().remaining") == 289.25
        loc("#upcomingRows .day-empty").click()
        loc("#subName").fill("Internet")
        loc("#subAmount").fill("24")
        loc("#subForm [type=submit]").click()
        loc("#upcomingRows .day-row").click()
        expect(loc("#subName")).to_have_value("Internet")
        page.keyboard.press("Escape")
        loc("#dayPrefs").click()
        loc("#snLangEn").click()
        loc("#v3Theme").click()
        loc("#dayPrefs").click()
        expect(loc("#recentRows .day-row")).to_have_count(2)
        expect(loc("#dayBalance")).to_contain_text("Left this month")
        expect(loc("#recentRows")).to_contain_text("Food & drink")
        loc("[data-prism-dock=action]").click()
        expect(loc("#view-subscriptions")).to_be_visible()
        loc("[data-prism-dock=dashboard]").click()
        loc("#dayEdit").click()
        loc(".coast-editor input").fill("9")
        loc(".coast-editor button[type=submit]").click()
        expect(loc("#dayBalance")).to_contain_text("Over budget")
        remaining = page.evaluate("JSON.stringify(state)")
        loc("#snFull").click()
        page.reload()
        expect(loc("#snFull")).to_have_attribute("aria-pressed", "true")
        loc("#snSimple").click()
        page.reload()
        expect(loc("#snSimple")).to_have_attribute("aria-pressed", "true")
        expect(loc("#dayBalance")).to_contain_text("Over budget")
        for width in [320, 390, 768, 851, 1440]:
            page.set_viewport_size({"width": width, "height": 850})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
            expect(loc("#dayNav" if width > 850 else ".prism-dock")).to_be_visible()
        for view in ["expenses", "subscriptions", "analytics", "settings", "dashboard"]:
            loc(f"#dayNav [data-go={view}]").click()
            expect(loc("#view-" + view)).to_be_visible()
        loc("#dayMore").click()
        loc("[data-prism-route=planner]").click()
        expect(loc("#view-planner")).to_be_visible()
        assert page.evaluate("JSON.stringify(state)") == remaining
        assert not errors, errors
        browser.close()
    print("PASS: budget setup, review, undo, repeat, edit, subscriptions, language and saved views")


if __name__ == "__main__":
    run()
