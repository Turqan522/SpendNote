"""GitHub Pages account flow using a synthetic provider. No real credentials or emails."""
import os, json
from pathlib import Path
from playwright.sync_api import sync_playwright, expect

root=Path(__file__).resolve().parents[1]
base='https://spendnote.example/'
address='sample@example.com'
password='a new test pass'
verified=False
sent=[]
errors=[]
def stub(route):
    req=route.request
    if req.url.startswith(base):
        file=root/(req.url[len(base):].split('?')[0] or 'index.html')
        if file.is_file():
            route.fulfill(path=file)
        else:
            route.abort()
        return
    if not req.url.startswith('https://identitytoolkit.googleapis.com/v1/accounts:'):
        route.abort()
        return
    headers={'Access-Control-Allow-Origin':'*','Access-Control-Allow-Headers':'*','Access-Control-Allow-Methods':'POST, OPTIONS'}
    if req.method=='OPTIONS':
        route.fulfill(status=204,headers=headers)
        return
    action=req.url.split('accounts:')[1].split('?')[0]
    body=req.post_data_json
    sent.append(action)
    status=200
    if action in ['signUp','signInWithPassword']:
        assert body==dict(email=address,password=password,returnSecureToken=True)
        result=dict(idToken='synthetic-id-token',email=address,refreshToken='must-never-persist')
    elif action=='lookup':
        assert body['idToken']=='synthetic-id-token'
        result=dict(users=[dict(localId='cloud1',email=address,emailVerified=verified)])
    else:
        assert action=='sendOobCode'
        if body['requestType']=='VERIFY_EMAIL':
            assert "continueUrl" not in body
            assert body['idToken']=='synthetic-id-token'
            if sent.count(action)==1:
                status=400
        else:
            assert body['requestType']=='PASSWORD_RESET' and body['email']==address
        result=dict(email=address) if status==200 else dict(error=dict(message='TOO_MANY_ATTEMPTS_TRY_LATER'))
    route.fulfill(json=result,headers=headers,status=status)

with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=os.environ.get('CHROMIUM_PATH') or None,args=['--no-sandbox'])
    page=browser.new_page(viewport=dict(width=390,height=844),service_workers='block',reduced_motion='reduce')
    page.set_default_timeout(6500)
    page.route('**/*',stub)
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.goto(base)
    page.locator("#snTryDemo").click()
    guest=page.evaluate("localStorage.getItem(STORE)")
    def click(id): page.locator(id).click()
    submit='#snAuthForm button[type=submit]'
    click('#snAccountTrigger')
    click('[data-auth-mode=register]')
    page.fill('#snAuthEmail',address)
    page.fill('#snAuthPassword',password)
    page.fill('[name=confirm]',password)
    click('[data-auth-lang=en]')
    expect(page.locator('#snAuthPassword')).to_have_value(password)
    click(submit)
    expect(page.locator('#snAuthStatus')).to_contain_text('Too many attempts')
    assert sent==['signUp','sendOobCode']
    click('#snAuthResend')
    expect(page.locator('#snAuthStatus')).to_contain_text('Verification email sent')
    expect(page.locator('#snAuthResend')).to_be_disabled()
    click(submit)
    expect(page.locator('#snAuthStatus')).to_contain_text('Open the link')
    assert page.evaluate('state.demo && !snSigned()')
    verified=True
    page.evaluate("window.dispatchEvent(new Event('focus'))")
    expect(page.locator('#snAccountTrigger')).to_contain_text('Account')
    assert page.evaluate("!state.demo && STORE.startsWith('spendnote.firebase.')")
    expect(page.locator("#daySetup")).to_be_visible()
    page.fill("#dayLimit","829")
    click("#daySetup [type=submit]")
    page.reload()
    expect(page.locator('#snAccountTrigger')).to_contain_text('Account')
    assert page.evaluate('state.budget')==829
    assert page.evaluate("localStorage.getItem('spendnote.v1')")==guest
    click('#snAccountTrigger')
    click('#snAuthSignOut')
    page.wait_for_function('!snSigned()')
    assert page.evaluate('state.demo')
    click('#snAccountTrigger')
    click('[data-auth-mode=reset]')
    page.fill('#snAuthEmail',address)
    click(submit)
    expect(page.locator('#snAuthStatus')).to_contain_text('reset the password')
    page.fill('#snAuthPassword',password)
    click(submit)
    expect(page.locator('#snAccountTrigger')).to_contain_text('Account')
    assert page.evaluate('state.budget')==829
    click('#snAccountTrigger')
    click('#snAuthSignOut')
    page.wait_for_function('!snSigned()')
    verified=False
    click('#snAccountTrigger')
    page.fill('#snAuthEmail',address)
    page.fill('#snAuthPassword',password)
    click(submit)
    expect(page.locator('#snAuthStatus')).to_contain_text('Verification email sent')
    assert sent[-3:]==['signInWithPassword','lookup','sendOobCode']
    assert not page.evaluate('snSigned()')
    data=page.evaluate('JSON.stringify([localStorage,sessionStorage])')
    assert password not in data and 'must-never-persist' not in data
    assert not errors,errors
    browser.close()
print('PASS: Firebase verification gate, delivery errors, resend, reset, login, session and isolation')
