"""Dashboard art, date filters, category drill-down and purchase visuals."""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=['--no-sandbox'])
        p=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',timezone_id="Asia/Baku")
        p.set_default_timeout(6500)
        errors=[]
        p.on('pageerror',lambda e:errors.append(str(e)))
        p.clock.set_fixed_time("2028-03-04T10:00:00Z")
        p.goto(Path(__file__).resolve().parents[1].joinpath('index.html').as_uri())
        loc=p.locator
        p.click('[data-prism-dock=analytics]')
        expect(loc('#vpAdd')).to_be_visible()
        p.click('#vpAdd')
        expect(loc('#quickInput')).to_be_focused()
        p.evaluate("""()=>reset({...blank(),budget:200,expenses:[0,-6,-7,-29,-30,1].map((day,i)=>({
           id:String(i),date:shiftDay(today(),day),category:i%2?'transport':'food',amount:i+1,
           name:'<b>Trip</b>'+i
        }))})""")
        state=p.evaluate("JSON.stringify(state)")
        p.click('[data-prism-dock=analytics]')
        expect(loc('#vpSum')).to_have_text("7.00 ₼")
        expect(loc('.vp-bars i')).to_have_count(31)
        p.click('[data-range="7"]')
        expect(loc('#vpSum')).to_have_text("3.00 ₼")
        expect(loc('.vp-bars i')).to_have_count(7)
        p.click('[data-range="30"]')
        expect(loc('#vpSum')).to_have_text("10.00 ₼")
        expect(loc('.vp-bars i')).to_have_count(30)
        p.click('[data-cat=transport].vp-row')
        expect(loc('#vpRecords')).to_be_visible()
        expect(loc('#vpItems button')).to_have_count(2)
        expect(loc('#vpItems b').first).to_have_text('<b>Trip</b>1')
        expect(loc('#vpItems b b')).to_have_count(0)
        loc('#vpItems button').first.click()
        expect(loc('#expAmount')).to_have_value('2')
        p.keyboard.press('Escape')
        p.evaluate("snSetLanguage('en')")
        expect(loc('#vpSum')).to_have_text("10.00 ₼")
        expect(loc('.vp-period [aria-pressed=true]')).to_have_text("30 days",use_inner_text=True)
        p.click('[data-prism-dock=intelligence]')
        expect(loc('#vpOrb')).to_be_visible()
        expect(loc('#vpAssist')).to_have_attribute("data-hue","base")
        for price,mode,amount in [('50,25','good','142.75'),('193','low','0.00'),('200','low','7.00')]:
            p.fill('#priceNow',price)
            expect(loc('#vpAssist')).to_have_attribute("data-hue",mode)
            expect(loc('#vpReadout strong')).to_contain_text(amount)
        expect(loc('[data-sign=negative]')).to_have_count(1)
        p.fill('#priceNow','-1')
        expect(loc('#vpReadout strong')).to_be_empty()
        expect(loc('#vpReadout span')).to_contain_text('Check the price')
        p.fill('#priceNow','20')
        p.click('[data-prism-dock=settings]')
        expect(loc('#vpProfileInfo strong')).to_contain_text("200.00")
        assert p.evaluate("JSON.stringify(state)")==state
        p.evaluate("document.documentElement.dataset.snTheme='dark'")
        for width in [320,390,760,851,1024,1440]:
            p.set_viewport_size({'width':width,'height':900})
            for view in ['analytics','intelligence','settings']:
                p.evaluate("go",view)
                assert p.evaluate("document.documentElement.scrollWidth<=innerWidth"),(width,view)
        p.evaluate("go('analytics')")
        assert p.evaluate("getComputedStyle(document.querySelector('.vp-float')).animationName")=='none'
        p.emulate_media(reduced_motion='no-preference')
        p.evaluate("go('intelligence')")
        p.wait_for_function("document.querySelector('#vpOrb').getContext('2d').getImageData(260,260,1,1).data[3]>0")
        p.evaluate("$('auroraMotionToggle').click()")
        paused=p.evaluate("$('vpOrb').toDataURL()")
        p.wait_for_timeout(220)
        assert p.evaluate("$('vpOrb').toDataURL()")==paused
        p.evaluate("go('settings')")
        p.click('#snFull')
        p.click('[data-view=analytics]')
        expect(loc('#vpReport')).to_be_hidden()
        expect(loc('#analyticsCategories')).to_be_visible()
        assert p.evaluate("JSON.stringify(state)")==state
        assert not errors,errors
        browser.close()
    print('PASS: date boundaries, chart totals, drill-down, AZ/EN, motion, amount states, layout and data isolation')

if __name__=='__main__':
    run()
