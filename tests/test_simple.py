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
        expect(loc("#dayBalance .day-values")).to_contain_text("300.25")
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
        expect(loc("#dayBalance")).to_contain_text("Daily budget")
        expect(loc("#recentRows")).to_contain_text("Food & drink")
        expect(loc(".prism-dock button")).to_have_count(5)
        loc("#tryBuy").click()
        before = page.evaluate("JSON.stringify(state)")
        loc("#priceNow").fill("50,25")
        expect(loc("#comparison")).to_contain_text("215.00")
        loc("#priceNow").fill("300")
        expect(loc("#comparison")).to_contain_text("34.75")
        expect(loc("#comparison .short")).to_be_visible()
        loc("#priceNow").fill("-4")
        expect(loc("#recordPrice")).to_be_hidden()
        assert page.evaluate("JSON.stringify(state)") == before
        loc("[data-prism-dock=settings]").click()
        expect(loc("#otherTools")).to_be_visible()
        loc("#focusLinks [data-go=subscriptions]").click()
        expect(loc("#view-subscriptions")).to_be_visible()
        loc("[data-prism-dock=dashboard]").click()
        loc("#dayEdit").click()
        loc(".coast-editor input").fill("9")
        loc(".coast-editor button[type=submit]").click()
        expect(loc("#dayBalance")).to_contain_text("Budget shortfall")
        remaining = page.evaluate("JSON.stringify(state)")
        page.reload()
        expect(loc("#dayBalance")).to_contain_text("Budget shortfall")
        loc("[data-prism-dock=add]").click()
        expect(loc("#quickInput")).to_be_focused()
        for width in [320, 390, 768, 851, 1440]:
            page.set_viewport_size({"width": width, "height": 850})
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"), width
            expect(loc("#dayNav" if width > 850 else ".prism-dock")).to_be_visible()
        for view in ["intelligence", "analytics", "settings", "dashboard"]:
            loc(f"#dayNav [data-go={view}]").click()
            expect(loc("#view-" + view)).to_be_visible()
        loc("#snFull").click()
        loc("#prismFind").click()
        loc("[data-prism-route=planner]").click()
        expect(loc("#view-planner")).to_be_visible()
        assert page.evaluate("JSON.stringify(state)") == remaining
        # Daily arithmetic across the leap day, paid bills and profile reloads.
        loc("#snSimple").click()
        page.clock.install(time="2028-02-28T12:00:00Z")
        page.evaluate("""() => {
          reset({...blank(),budget:100,
            expenses:[{id:'x',name:'Train',amount:10,date:'2028-02-29',category:'transport'},
                      {id:'y',name:'Tea',amount:3,date:'2028-01-15',category:'food'}],
            subs:[{id:'wifi',name:'WiFi',amount:20,next:today(),anchor:28},
                  {id:'later',name:'Next',amount:40,next:'2028-03-10',anchor:10}]});
        }""")
        expect(loc("#dayBalance strong")).to_contain_text("35.00")
        page.once("dialog",lambda d:d.accept())
        page.evaluate("pay('wifi')")
        expect(loc("#dayBalance strong")).to_contain_text("35.00")
        loc("#tryBuy").click()
        loc("#priceNow").fill("10,01")
        expect(loc("#comparison .pace")).to_contain_text("29.99")
        loc("#recordPrice").click()
        expect(loc("#expAmount")).to_have_value("10.01")
        loc("#expName").fill("Bus")
        save.click()
        expect(loc("#priceNow")).to_have_value("")
        page.clock.fast_forward(86400000)
        page.evaluate("go('dashboard')")
        expect(loc("#dayBalance strong")).to_contain_text("59.99")
        loc("#dayNav [data-go=analytics]").click()
        expect(loc("#trend")).to_contain_text("40.01")
        for width in (320,390,768,851,1440):
            page.set_viewport_size({"width": width, "height": 850})
            for section in ("dashboard","analytics","intelligence","settings","receipts"):
                page.evaluate("go", section)
                assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,section)
        assert not errors, errors
        browser.close()
    print("PASS: budget setup, review, undo, repeat, edit, subscriptions, language and saved views")


if __name__ == "__main__":
    run()
