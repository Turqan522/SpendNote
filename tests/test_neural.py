"""Neural workspace integration: retrieval, assumptions, graph, story and unchanged data."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
    page=browser.new_page(viewport={"width":1440,"height":1000},reduced_motion="reduce",accept_downloads=True)
    errors=[]
    page.on("pageerror",lambda e:errors.append(str(e)))
    page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
    page.locator("#snTryDemo").click()
    page.locator("#snFull").click()
    before=page.evaluate("JSON.stringify(state)")
    page.locator('[data-view=intelligence]').click()
    expect(page.locator('#neuralWorkspace')).to_be_visible()
    page.locator('#snLangEn').click()
    page.locator('#neuralQuery').fill('budget')
    page.locator('#neuralSearchForm button[type=submit]').click()
    assert page.locator('.neural-source').count()>0
    page.locator('#neuralQuery').fill('zzzzunmatched')
    page.locator('#neuralSearchForm button[type=submit]').click()
    expect(page.locator('#neuralEvidence')).to_contain_text('No matching evidence')
    page.locator('[data-neural-tab=future]').click()
    for name,value in [('opening','1000'),('income','500'),('expense','300'),('saving','50'),('purchase','1500'),('inflation','0')]:
        page.locator(f'#neuralFutureForm [name={name}]').fill(value)
    page.locator('#neuralFutureForm button[type=submit]').click()
    expect(page.locator('#neuralFutureResult')).to_contain_text('Ending cash with purchase')
    assert page.locator('#neuralFutureResult .neural-metrics strong').nth(1).inner_text()==page.evaluate("money(1300)")
    page.locator('[data-neural-tab=graph]').click()
    page.locator('[data-neural-node=subscription]').click()
    expect(page.locator('#neuralGraphDetail')).to_contain_text('Subscriptions')
    page.locator('[data-neural-tab=wrapped]').click()
    expect(page.locator('#neuralSlideCount')).to_have_text('1 / 5')
    page.locator('#neuralNext').click()
    expect(page.locator('#neuralSlideCount')).to_have_text('2 / 5')
    with page.expect_download() as dl:
        page.locator('#neuralExport').click()
    data=Path(dl.value.path()).read_text(encoding='utf-8')
    assert 'Amount hidden' in data
    assert '<svg' in data
    page.set_viewport_size({"width":390,"height":844})
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    page.locator('#snLangAz').click()
    expect(page.locator('#neuralWorkspace')).to_contain_text('Məlumatı tap.')
    assert page.evaluate("JSON.stringify(state)")==before
    assert not errors,errors
    browser.close()
print("PASS: Neural evidence, scenarios, graph, private Wrapped export, language and state isolation")
