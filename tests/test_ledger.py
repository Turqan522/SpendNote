"""Check the two-week timeline, expense filters, actual CSV contents and both languages."""
import csv
import os
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

def run():
    with sync_playwright() as api:
        browser=api.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None,args=['--no-sandbox'])
        p=browser.new_page(viewport={'width':390,'height':844},reduced_motion='reduce',timezone_id='Asia/Baku')
        p.set_default_timeout(6000)
        errors=[]
        p.on("pageerror",lambda e:errors.append(str(e)))
        p.clock.set_fixed_time('2026-12-29T11:10:00Z')
        p.goto(Path(__file__).resolve().parents[1].joinpath('index.html').as_uri())
        loc=p.locator
        p.evaluate("go('subscriptions')")
        expect(loc('#slGrid button')).to_have_count(14)
        expect(loc('#slGrid button:enabled')).to_have_count(0)
        expect(loc('#slTabs')).to_be_hidden()
        expect(loc('#newSub')).to_be_visible()
        p.evaluate("go('expenses')")
        expect(loc('#searchExpense')).to_be_hidden()
        p.click('#slStart button')
        expect(loc('#quickInput')).to_be_focused()
        p.evaluate("""()=>reset({...blank(),expenses:[
         {id:'a',name:'<b>Bolt</b>',amount:8.50,category:'transport',date:today()},
         {id:'b',name:'=SUM(1,2)',amount:3.10,category:'food',date:today()},
         {id:'c',name:'Metro',amount:8.50,category:'transport',date:shiftDay(today(),-6)},
         {id:'d',name:'Coffee',amount:4.10,category:'food',date:shiftDay(today(),-7)},
         {id:'e',name:'Cafe',amount:18.50,category:'food',date:'2026-11-30'},
         {id:'f',name:'Tomorrow',amount:27,category:'other',date:shiftDay(today(),1)},
         {id:'g',name:'Other',amount:5,category:'subscriptions',date:today()},
         {id:'h',name:'Old',amount:17,category:'subscriptions',date:'2026-11-28',subId:'gone',period:'2026-11-27'}
        ],subs:[[-1,16],[0,1.01],[3,8.50],[3,10.25],[13,3.10],[14,25]].map(([n,amount],i)=>{
         const next=shiftDay(today(),n);
         return {id:'s'+i,name:'<b>Plan</b>'+i,amount,next,anchor:dateOf(next).getDate()}
        })})""")
        original=p.evaluate('JSON.stringify(state)')
        p.evaluate("go('subscriptions')")
        expect(loc('#slGrid button:enabled')).to_have_count(3)
        expect(loc('#slBillsSum')).to_have_text('22.86 ₼')
        expect(loc('#slMonth')).to_have_text('DEK')
        expect(loc('#slDate')).to_have_text('29')
        expect(loc('#slGrid button').last).to_have_attribute('data-day','2027-01-11')
        expect(loc('#subRows .row-main b b')).to_have_count(0)
        p.click('[data-day="2027-01-01"]')
        expect(loc('#slMonth')).to_have_text('YAN')
        expect(loc('#slResult')).to_contain_text('18.75 ₼')
        expect(loc('#subRows .row')).to_have_count(2)
        p.click('[data-day="2027-01-01"]')
        expect(loc('#subRows .row')).to_have_count(6)
        p.click('[data-scope=late]')
        expect(loc('#slResult')).to_contain_text('16.00 ₼')
        p.click('[data-scope=paid]')
        expect(loc('#subRows .row')).to_have_count(0)
        p.click('[data-scope=soon]')
        expect(loc('#subRows .row')).to_have_count(4)
        p.click('[data-edit-sub=s2]')
        expect(loc('#subName')).to_have_value('<b>Plan</b>2')
        p.keyboard.press('Escape')
        p.evaluate("go('expenses')")
        p.select_option('#filterMonth','week')
        expect(loc('#slHistorySum')).to_have_text('25.10 ₼')
        expect(loc('.sl-group b').first).to_have_text('16.60 ₼')
        for q in ['8,50','8.50 ₼','8.5 AZN','Nəqliyyat']:
            p.fill('#searchExpense',q)
            expect(loc('#expenseRows .row')).to_have_count(2)
            expect(loc('#slHistorySum')).to_have_text('17.00 ₼')
        expect(loc('#expenseRows .row-main b b')).to_have_count(0)
        p.click('[data-edit-exp=a]')
        expect(loc('#expName')).to_have_value('<b>Bolt</b>')
        p.keyboard.press('Escape')
        p.select_option('#filterCategory','food')
        expect(loc('#csvBtn')).to_be_disabled()
        p.fill('#searchExpense','')
        with p.expect_download() as dl:
            p.click('#csvBtn')
        with dl.value.path().open(encoding='utf-8-sig',newline='') as f:
            data=list(csv.reader(f))
        assert len(data)==2 and data[1][1]=="'=SUM(1,2)" and data[1][-1]=='3.10',data
        p.click('#slReset')
        p.select_option('#filterMonth','previous')
        expect(loc('#slHistorySum')).to_have_text('35.50 ₼')
        p.click('#slSort')
        expect(loc('#expenseRows .row-main b').first).to_have_text('Cafe')
        p.click('#slReset')
        p.evaluate("snSetLanguage('en')")
        p.fill('#searchExpense','transport')
        expect(loc('#expenseRows .row')).to_have_count(2)
        p.click('#slReset')
        assert p.evaluate("JSON.stringify(state)")==original
        p.evaluate("go('subscriptions')")
        p.click('[data-scope=all]')
        p.once('dialog',lambda d:d.dismiss())
        p.click('[data-pay-sub=s2]')
        assert p.evaluate("JSON.stringify(state)")==original
        p.once('dialog',lambda d:d.accept())
        p.click('[data-pay-sub=s2]')
        expect(loc('#slBillsSum')).to_have_text('14.36 ₼')
        assert p.evaluate("state.subs[2].next")=='2027-02-01'
        p.click('[data-scope=paid]')
        expect(loc('#slResult')).to_contain_text('Paid this month')
        expect(loc('#subRows .row')).to_have_count(1)
        expect(loc('#subRows .row-amount')).to_have_text('8.50 ₼')
        expect(loc('#subRows [data-pay-sub]')).to_have_count(0)
        assert p.evaluate("getComputedStyle(document.querySelector('.sl-float')).animationName")=='none'
        p.evaluate("""()=>{document.documentElement.dataset.snTheme='dark';
         state.expenses[0].name=state.subs[1].name='A'.repeat(160);
         state.expenses[0].amount=state.subs[1].amount=99999999.99;render()}""")
        p.click('[data-scope=all]')
        for width in [320,390,760,851,1024,1212,1440]:
            p.set_viewport_size({'width':width,'height':860})
            for view in ['expenses','subscriptions']:
                p.evaluate('go',view)
                assert p.evaluate('document.documentElement.scrollWidth<=innerWidth'),(view,width)
        p.evaluate("go('expenses')")
        p.fill('#searchExpense','Metro')
        p.evaluate("reset(blank());go('expenses')")
        expect(loc('#searchExpense')).to_have_value('')
        expect(loc('#slHistorySum')).to_have_text('0.00 ₼')
        expect(loc('#slBillsSum')).to_be_empty()
        assert not errors,errors
        browser.close()
    print('PASS: two-week calendar, paid records, exact search, date groups, filtered CSV, reset and layout')

if __name__=='__main__':
    run()
