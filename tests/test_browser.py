from playwright.sync_api import sync_playwright
from pathlib import Path
with sync_playwright() as p:
 b=p.chromium.launch(executable_path=__import__('os').environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox']); page=b.new_page(viewport={'width':1440,'height':1000}); errors=[];page.on('pageerror',lambda e:errors.append(str(e)));page.on('dialog',lambda d:d.accept());page.set_content(Path(__file__).resolve().parents[1].joinpath('index.html').read_text().replace('<script>', '<script>Object.defineProperty(window,"localStorage",{value:{getItem:k=>window.__saved||null,setItem:(k,v)=>window.__saved=v}});</script><script>',1))
 page.locator("#snTryDemo").click()
 page.locator("#snFull").click()
 assert page.locator('#stats .card').count()==4,errors
 for txt,cat,amt in [('Dünən taksiyə 8 manat','transport',8),('Bu gün kofeyə 4.50 manat','food',4.5),('Marketdə 25 manat','shopping',25),('beş manat əlli qəpik kofe','food',5.5),('25 qəpik metro','transport',.25),('su pulu 18 manat','home',18),('netflx 12 manat','subscriptions',12)]:
  r=page.evaluate('(x)=>parse(x)',txt); assert r['category']==cat and r['amount']==amt,(txt,r)
 for txt in ['Dünən kofeyə 5 manat, taksiyə 8 manat','Kofe 5,50 manat və taksi 8 manat','Kofe 5 manat,8 manat taksi']:
  r=page.evaluate('(x)=>parseMany(x)',txt);assert len(r)==2 and r[0]['category']=='food' and r[1]['category']=='transport',(txt,r)
 page.locator('#clearDemo').click(); page.locator('#quickInput').fill('Dünən kofeyə 5 manat, taksiyə 8 manat'); page.locator('#quickForm button[type=submit]').click(); assert page.locator('#batchRows .batch-row').count()==2; page.locator('#batchForm button[type=submit]').click(); assert page.evaluate('state.expenses.length')==2
 page.locator('[data-view=intelligence]').click(); page.locator('[data-ask="Ay sonu riskim nədir?"]').click(); assert page.locator('#chatLog .chat-msg').count()==3; assert 'məlumat azdır' in page.locator('#chatLog').inner_text().lower(); page.locator('#cutRange').fill('50'); assert page.locator('#cutValue').inner_text()=='50%'
 assert page.evaluate('SN.classify("Bolt",CATS,[{text:"Bolt",category:"shopping"}]).category')=='shopping'
 assert page.evaluate('SN.classify("zzzzzz",CATS,[]).category')=='other'
 assert page.evaluate('''()=>{let t=today(), ex=Array.from({length:6},(_,i)=>({name:'Kofe',category:'food',amount:i===5?100:5,date:shiftDay(t,i-5)})); return SN.anomalies(ex,t).length}''')==1
 assert page.evaluate('''()=>{let t=today(), ex=[0,30,60].map(i=>({name:'Test recurring',category:'other',amount:10,date:shiftDay(t,-i)}));return SN.recurring(ex,[],t,diff,shiftDay).length}''')==1
 assert page.evaluate('''()=>{state=demo();let a=model(),b=model();return a.risk!==null&&a.low<=a.point&&a.point<=a.high&&JSON.stringify(a)===JSON.stringify(b)}''')
 page.evaluate('render()')
 page.set_viewport_size({'width':390,'height':844});assert page.evaluate('document.documentElement.scrollWidth<=innerWidth');assert not errors,errors
 b.close();print('PASS: 7 classifications, 3 batch formats, batch UI, copilot, scenario, feedback, unknown, anomaly, recurrence, deterministic forecast, mobile; no JS errors.')

# Include the default phone experience in the existing browser CI job.
if __name__ == "__main__":
    from test_simple import run
    run()
    from test_baku import run as run_baku
    run_baku()
    from test_visuals import run as run_visuals
    run_visuals()
    from test_ledger import run as run_ledger
    run_ledger()
