"""Baku scenes, finance boundaries, accessibility and mobile cropping. No network."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

def run():
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=["--no-sandbox"])
        page=browser.new_page(viewport={"width":1360,"height":940},timezone_id="UTC")
        page.set_default_timeout(6000)
        errors=[]
        page.on("pageerror",lambda e:errors.append(str(e)))
        page.clock.install(time="2026-12-15T01:59:30Z")
        page.goto(Path(__file__).resolve().parents[1].joinpath("index.html").as_uri())
        root=page.locator("html")
        expect(root).to_have_attribute("data-sky","unset")
        expect(root).to_have_attribute("data-baku","night")
        expect(page.locator('.bk-time time')).to_have_text('05:59')
        before=page.evaluate("JSON.stringify(state)")
        for seconds,scene in [(32,"morning"),(21600,"day"),(18000,"sunset"),(10800,"night")]:
            page.clock.fast_forward(seconds*1000)
            expect(root).to_have_attribute("data-baku",scene)
        assert page.evaluate("JSON.stringify(state)")==before
        assert page.evaluate('auroraVideo.paused')
        page.evaluate("""() => reset({...blank(),budget:100,
           expenses:[{id:'x',name:'Tea',category:'food',amount:5,date:today()}],
           subs:[{id:'s',name:'WiFi',amount:10,next:today(),anchor:15}]})""")
        for spent,condition in [(29.99,'clear'),(30,'calm'),(60,'clouds'),(70,'overcast'),(90,'overcast'),(90.01,'rain')]:
            page.evaluate("n=>{state.expenses[0].amount=n;render()}",spent)
            expect(root).to_have_attribute("data-sky",condition)
        page.locator("#dayMath summary").click()
        expect(page.locator("#bkNote")).to_contain_text("Yağış")
        before=page.evaluate("JSON.stringify(state)")
        page.evaluate("snSetLanguage('en')")
        expect(page.locator("#bkNote")).to_contain_text("Rain")
        expect(page.locator(".bk-time span")).to_have_text("Baku")
        assert page.evaluate("getComputedStyle(document.querySelector('.bk-drops0')).animationName")=="bkFall"
        page.evaluate("$('auroraMotionToggle').click()")
        assert page.evaluate("getComputedStyle(document.querySelector('.bk-cruise')).animationName")=="none"
        page.evaluate("$('auroraMotionToggle').click()")
        page.emulate_media(reduced_motion="reduce")
        assert page.evaluate("getComputedStyle(document.querySelector('.bk-drops0')).animationName")=="none"
        page.locator("#dayMath summary").click()
        for width in (320,390,660,688,703,768,851,950,1024,1440):
            page.set_viewport_size({"width":width,"height":900})
            page.wait_for_function("""() => {
             const s=document.querySelector('.coast'),v=s.viewBox.baseVal;
             return s.clientHeight>0 && Math.abs(v.width/v.height-s.clientWidth/s.clientHeight)<.02 &&
               (getComputedStyle(s).getPropertyValue('--bk-narrow')==='1')===(v.width===940)
            }""")
            assert page.evaluate("document.documentElement.scrollWidth<=innerWidth"),width
            assert page.evaluate("""()=>{
             let box=s=>document.querySelector(s).getBoundingClientRect();
             return box('.bk-time').bottom<box('#daySummary').top || box('.bk-time').left>box('#daySummary').right
            }"""),width
        assert page.evaluate("JSON.stringify(state)")==before
        page.evaluate("state.threshold=65;state.expenses[0].amount=55;render()")
        expect(root).to_have_attribute('data-sky','overcast')
        assert not errors,errors
        browser.close()
    print("PASS: Baku time, subscription-aware sky, motion controls, ten widths, AZ/EN, read-only visuals")

if __name__=="__main__":
    run()
