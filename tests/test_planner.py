"""Browser regression tests for the v3 planner. Run after playwright install chromium."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

with sync_playwright() as p:
    browser = p.chromium.launch(
        executable_path=os.environ.get("CHROMIUM_PATH") or None, args=["--no-sandbox"]
    )
    page = browser.new_page(viewport={"width": 1440, "height": 1000})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("dialog", lambda d: d.accept())
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    page.locator("#clearDemo").click()
    page.locator('[data-view="planner"]').click()
    assert page.locator("#view-planner").is_visible()
    page.locator("#v3IncomeName").fill("Test income")
    page.locator("#v3IncomeAmount").fill("500")
    page.locator("#v3IncomeForm button[type=submit]").click()
    assert page.evaluate("v3Facts().income") == 500
    page.locator("#v3LimitCat").select_option("food")
    page.locator("#v3LimitAmount").fill("100")
    page.locator("#v3LimitForm button[type=submit]").click()
    assert page.evaluate("v3Data().limits.food") == 100
    page.locator("#v3GoalName").fill("Laptop")
    page.locator("#v3GoalAmount").fill("1000")
    page.locator("#v3GoalDate").fill(page.evaluate("shiftDay(today(),70)"))
    page.locator("#v3GoalForm button[type=submit]").click()
    page.locator("#v3GoalRows input[type=number]").fill("100")
    page.locator("#v3GoalRows button[type=submit]").click()
    assert page.evaluate("v3Facts().saved") == 100
    assert page.evaluate("v3Facts().balance") == 400
    assert page.evaluate("v3GoalStats(v3Data().goals[0],today()).pct") == 10
    page.locator("[data-v3-undo]").click()
    assert page.evaluate("v3Facts().saved") == 0
    date = page.evaluate("today()")
    csv = f"date,name,amount,category\n{date},Kofe,5.50,food\n{date},Kofe,5.50,food\n"
    page.locator("#v3Csv").set_input_files({"name":"sample.csv","mimeType":"text/csv","buffer":csv.encode()})
    page.locator("#v3CsvCommit").click()
    assert page.evaluate("state.expenses.length") == 1
    assert page.evaluate("v3Facts().spent") == 5.5
    assert page.evaluate("v3Facts().balance") == 494.5
    page.locator("#v3Theme").click()
    assert page.evaluate("document.documentElement.dataset.snTheme") == "dark"
    page.reload()
    assert page.evaluate("v3Facts().income") == 500
    assert page.evaluate("state.expenses.length") == 1
    assert page.evaluate("document.documentElement.dataset.snTheme") == "dark"
    page.locator('[data-view="planner"]').click()
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    assert not errors, errors
    browser.close()
print("PASS: income, category cap, savings target, undo, CSV deduplication, persistence, theme and mobile.")
