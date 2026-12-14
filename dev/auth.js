/* Auth UI. Hosted account metadata comes from verified server session on HTML response. */
const snAuthHosted=!!document.querySelector('meta[name=spendnote-auth-host]');
const snAuthId=document.querySelector('meta[name=spendnote-account-id]')?.content||'';
const snAuthEmail=document.querySelector('meta[name=spendnote-account-email]')?.content||'';
const at=(az,en)=>snLanguage==='en'?en:az;
let authMode=snAuthId?'account':'login',authChallenge='',authEmail='',authRemember=false,authBusy=false,authResendAt=0,authEmailAvailable=null,authMessage='',authError=false;
const authTrigger=document.createElement('button');authTrigger.type='button';authTrigger.id='snAccountTrigger';authTrigger.className='sn-account-trigger';
document.querySelector('.top-actions').insertBefore(authTrigger,$('snLanguage'));
const authDialog=document.createElement('dialog');authDialog.id='snAuthDialog';authDialog.className='sn-auth';authDialog.setAttribute('aria-labelledby','snAuthTitle');document.body.append(authDialog);
const authPerson='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><circle cx="12" cy="8" r="3.3"/><path d="M4.5 20c.6-4 3.1-6 7.5-6s6.9 2 7.5 6" stroke-linecap="round"/></svg>';
const authText=(key)=>({INVALID_INPUT:at('E-poçt ünvanını və ən az 8 simvolluq şifrəni yoxla.','Check your email and password (at least 8 characters).'),ACCOUNT_EXISTS:at('Bu ünvanla hesab mövcuddur. Giriş et.','An account already exists for this email. Sign in.'),INVALID_CODE:at('Kod yanlışdır. Yenidən yoxla.','Incorrect code. Check it and try again.'),EXPIRED_CODE:at('Kodun vaxtı bitib və ya cəhd limiti dolub. Qeydiyyatı yenidən başlat.','Code expired or attempt limit reached. Restart registration.'),BAD_LOGIN:at('E-poçt və ya şifrə yanlışdır.','Incorrect email or password.'),TRY_LATER:at('Çox cəhd etdin. Bir qədər sonra yenidən yoxla.','Too many attempts. Try again later.'),EMAIL_UNAVAILABLE:at('E-poçt xidməti hazırda əlçatan deyil. Kod göndərilməyib.','Email delivery is unavailable. No code was sent.'),ORIGIN_REQUIRED:at('Təhlükəsiz server ünvanı tələb olunur.','A secure server origin is required.'),NETWORK:at('Serverə qoşulmaq alınmadı.','Could not connect to the server.')})[key]||at('Əməliyyat alınmadı.','Operation failed.');
function authStatus(msg='',bad=false){authMessage=msg;authError=bad;const node=$('snAuthStatus');if(node){node.textContent=msg;node.dataset.error=String(bad);}}
function authIssue(code){
 return ({
  NAME_TAKEN:at('Bu profil artıq var. Giriş bölməsini seç.','Profile exists. Choose Sign in.'),
  DEVICE_LOGIN:at('Profil adını və şifrəni yoxla. Eyni brauzerdə olmalısan.','Check the name and password. Use the browser where you created this profile.'),
  STORAGE:at('Yaddaş əlçatan deyil. Brauzer ayarlarını yoxla.','Storage is unavailable. Check browser settings.'),
  UNVERIFIED:at('Təsdiq hələ görünmür. Məktubdakı keçidi açıb yenidən yoxla.','Open the link in your email, then try again.'),
  EXPIRED_LINK:at('Yenidən daxil ol və yeni məktub istə.','Sign in again and request another email.'),
  PROVIDER:at('E-poçt xidməti sorğunu qəbul etmədi. Bir qədər sonra yenidən yoxla.','The email service declined this request. Please try again later.')
 })[code]||authText(code);
}
function authLabel(){
 const text=snSigned()?at('Hesabım','Account'):at('Giriş','Sign in');
 authTrigger.innerHTML=authPerson+'<span>'+text+'</span>';
 authTrigger.setAttribute('aria-label',text);
}
let authClock;
function authCountdown(){
 clearTimeout(authClock);
 const b=$('snAuthResend');
 if(!b)return;
 const seconds=Math.max(0,Math.ceil((authResendAt-Date.now())/1000));
 b.disabled=authBusy||seconds>0;
 b.textContent=(authMode==='link'?at('Yeni məktub istə','Resend email'):at('Kodu yenidən göndər','Resend code'))+(seconds?' · '+seconds+' s':'');
 if(seconds)authClock=setTimeout(authCountdown,1000);
}
function authSetBusy(value){
 authBusy=value;
 authDialog.querySelectorAll('button,input').forEach(el=>el.disabled=value);
 authCountdown();
 authUpdateReadiness();
}
function authRender(){
 authLabel();
 const login=authMode==='login',reg=authMode==='register',link=authMode==='link',verify=authMode==='verify',signed=authMode==='account',recover=authMode==='reset',device=snDevice();
 const heading=(title,note)=>`<h3 id="snAuthTitle">${title}</h3><p class="sn-auth-note">${note}</p>`;
 const action=(mode,title)=>`<button type="button" class="sn-text-link" data-auth-mode="${mode}">${title}</button>`;
 const submit=title=>`<button type="submit" class="btn">${title} <span aria-hidden="true">→</span></button>`;
 let main='';
 if(signed){
  main=heading(device?at('Cihaz profili','Device profile'):at('Hesabım','Your account'),device?at('Qeydlər bu brauzerdə şifrələnir.','Records are encrypted in this browser.'):at('E-poçt təsdiqlənib.','Email verified.'))+
  `<div class="sn-auth-account-email"></div><p class="sn-auth-account-scope">${device?snDeviceWarning():snCloudWarning()+' '+at('Yerli yaddaş şifrələnmir.','Local storage is unencrypted.')}</p><button id="snAuthSignOut" class="btn" type="button">${at('Hesabdan çıx','Sign out')}</button>`;
 }else if(link||verify){
  main=heading(at('E-poçtunu təsdiqlə','Verify your email'),link?at('Məktubdakı keçidi aç. Təsdiq mesajını görəndən sonra bu səhifəyə qayıt.','Open the email link. Return here after you see the confirmation message.'):at('6 rəqəmli kod 10 dəqiqə qüvvədədir. Spam qovluğunu da yoxla.','The 6-digit code lasts 10 minutes. Check spam too.'))+
  `<p class="sn-auth-account-email"></p><form id="snAuthForm" class="sn-auth-form">
   ${link?'':'<label class="sn-auth-code">'+at('Təsdiq kodu','Verification code')+'<input name="code" id="snAuthCode" type="text" inputmode="numeric" autocomplete="one-time-code" maxlength="6" pattern="[0-9]{6}" required></label>'}
   ${submit(link?at('Təsdiqi yoxla','Check verification'):at('Təsdiqlə və daxil ol','Verify & sign in'))}</form>
   <div class="sn-auth-secondary"><button id="snAuthResend" type="button" class="btn alt"></button>${action(link?'login':'register',at('Geri','Back'))}</div>`;
 }else{
  const title=recover?at('Şifrəni yenilə','Reset password'):device?(login?at('Profilini aç','Unlock your profile'):at('Cihaz profili yarat','Create a device profile')):login?at('Yenidən xoş gəlmisən','Welcome back'):at('Hesabını yarat','Create your account');
  const hint=recover?at('Şifrəni yeniləmək üçün e-poçt ünvanını yaz.','Enter your email for a reset link.'):device?at('Yalnız bu brauzerdə. E-poçt göndərilmir.','Only in this browser. No email is sent.'):login?at('E-poçtun və şifrənlə daxil ol.','Sign in with your email and password.'):snAuthHosted?at('E-poçtuna 6 rəqəmli kod göndərəcəyik.','We will email a six-digit code.'):at('E-poçtuna təsdiq keçidi göndərəcəyik.','We will email you a verification link.');
  main=heading(title,hint);
  if(!recover)main+=`<div class="sn-auth-tabs" role="group">
   <button data-auth-mode="login" type="button" aria-pressed="${login}">${at('Giriş','Sign in')}</button>
   <button data-auth-mode="register" type="button" aria-pressed="${reg}">${at('Qeydiyyat','Register')}</button></div>`;
  main+=`<form id="snAuthForm" class="sn-auth-form" method="post">
   <label>${device?at('Profil adı','Profile name'):at('E-poçt','Email')}<input name="email" id="snAuthEmail" type="${device?'text':'email'}" autocapitalize="none" spellcheck="false" required maxlength="${device?60:254}" autocomplete="username" placeholder="${device?at('Məsələn, Turqan','e.g. Alex'):'name@gmail.com'}"></label>`;
  if(!recover)main+=`<label>${at('Şifrə','Password')}${reg?at(' · ən az 8 simvol',' · at least 8 characters'):''}
    <span class="sn-auth-password"><input name="password" id="snAuthPassword" type="password" minlength="8" maxlength="200" required autocomplete="${reg?'new-password':'current-password'}"><button type="button" id="snAuthShowPassword">${at('Göstər','Show')}</button></span></label>
    ${reg?'<label>'+at('Şifrəni təkrarla','Confirm password')+'<input name="confirm" type="password" minlength="8" maxlength="200" required autocomplete="new-password"></label>':''}
    ${snAuthHosted?'<label class="sn-auth-check"><input name="remember" type="checkbox">'+at('30 gün daxil olmuş qal','Stay signed in for 30 days')+'</label>':''}
    ${login&&snFirebase&&!device?action('reset',at('Şifrəni unutmusan?','Forgot password?')):''}`;
  main+=submit(recover?at('Bərpa keçidi istə','Request reset link'):login?at('Daxil ol','Sign in'):device?at('Profil yarat','Create profile'):snAuthHosted?at('Təsdiq kodu göndər','Send verification code'):at('Təsdiq məktubu göndər','Send verification email'))+'</form>';
  if(recover)main+=action('login',at('Girişə qayıt','Back to sign in'));
  else if(snFirebase)main+='<button type="button" id="snProvider" class="sn-text-link">'+(device?at('E-poçtla davam et','Use email'):at('Cihaz profilini aç','Use a device profile'))+'</button>';
 }
 authDialog.innerHTML=`<div class="sn-auth-grid"><div class="sn-auth-art">
  <video id="snAuthFilm" muted playsinline loop aria-hidden="true" preload="none"></video>
  <div class="sn-auth-brand">${icon('logo')} SpendNote</div>
  <svg aria-hidden="true" class="sn-auth-wallet" viewBox="0 0 400 272"><use href="#snWalletArt"/></svg>
  <div><h2>${at('Büdcən bir baxışda.','Your budget at a glance.')}</h2><p>${at('Xərclərini qeyd et, ayın sonuna nə qədər qalacağını gör.','Track your spending and see what you may have left at month-end.')}</p></div></div>
  <div class="sn-auth-content"><div class="sn-auth-top"><div class="sn-auth-lang">${['az','en'].map(l=>'<button data-auth-lang="'+l+'" type="button" aria-pressed="'+(snLanguage===l)+'">'+l.toUpperCase()+'</button>').join('')}</div>
  <button type="button" id="snAuthClose" class="icon-btn" aria-label="${at('Bağla','Close')}">✕</button></div>
  ${main}<div id="snAuthStatus" class="sn-auth-status" role="status" aria-live="polite"></div>
  ${signed?'':'<button type="button" class="btn alt sn-auth-guest" id="snAuthGuest">'+at('Qonaq kimi davam et','Continue as guest')+'</button>'}
  ${!signed&&!recover&&!verify&&!link?'<p class="sn-auth-info">'+(device?snDeviceWarning():snCloudWarning())+'</p>':''}</div></div>`;
 const who=authDialog.querySelector('.sn-auth-account-email');
 if(who)who.textContent=signed?(snAuthEmail||snCloudUser||snPrivate?.name):authEmail;
 if($('snAuthEmail'))$('snAuthEmail').value=authEmail;
 if(authDialog.querySelector('[name=remember]'))authDialog.querySelector('[name=remember]').checked=authRemember;
 authStatus();authSetBusy(authBusy);authFilmUpdate();
 authDialog.scrollTop=0;
}
function authUpdateReadiness(){
 if(!snAuthHosted||authMode!=='register'||!$('snAuthForm')||authEmailAvailable!==false)return;
 authDialog.querySelector('[type=submit]').disabled=true;
 authStatus(authText('EMAIL_UNAVAILABLE'),true);
}
function authFilmUpdate(){const video=$('snAuthFilm');if(!video)return;if(!authDialog.open||!auroraAllowed()||document.hidden||navigator.connection?.saveData){video.pause();return;}if(!video.getAttribute('src'))video.src='./assets/nebula.webm';video.play().then(()=>{if(!authDialog.open||!auroraAllowed()||document.hidden)video.pause();}).catch(()=>{});}
async function authRequest(path,data){if(!snAuthHosted)throw Error('NETWORK');let response;try{response=await fetch('/auth/'+path,{method:'POST',headers:{'Content-Type':'application/json'},credentials:'same-origin',body:JSON.stringify(data),cache:'no-store',signal:AbortSignal.timeout(30000)});}catch{throw Error('NETWORK');}const result=await response.json().catch(()=>({}));if(!response.ok)throw Error(typeof result.detail==='string'?result.detail:'NETWORK');return result;}
async function authOpen(){
 if(authDialog.open||document.querySelector('dialog[open]'))return;
 await snConfigReady;
 if(document.querySelector('dialog[open]'))return;
 if(!snSigned())snProvider=snFirebase?'firebase':'device';
 authMode=snSigned()?'account':'login';
 authRender();authDialog.showModal();authFilmUpdate();
 if(snAuthHosted){
  try{
   const r=await fetch('/auth/me',{cache:'no-store',credentials:'same-origin'});
   if(r.ok){
    const v=await r.json();authEmailAvailable=v.email_available;authUpdateReadiness();
    if((v.account?.id||'')!==snAuthId)location.reload();
   }
  }catch{}
 }
}
function authClose(){
 if(authBusy)return;
 authChallenge='';authEmail='';snPendingToken='';authRemember=false;authMessage='';
 clearTimeout(authClock);authDialog.close();$('snAuthFilm')?.pause();authDialog.replaceChildren();
}
authTrigger.onclick=authOpen;
authDialog.addEventListener('cancel',e=>{e.preventDefault();authClose();});
authDialog.addEventListener('click',async e=>{
 const button=e.target.closest('button');if(!button||authBusy)return;
 if(button.id==='snAuthClose'||button.id==='snAuthGuest'){authClose();return;}
 if(button.dataset.authLang){snSetLanguage(button.dataset.authLang);return;}
 if(button.id==='snProvider'||button.dataset.authMode){
  if(button.dataset.authMode===authMode)return;
  authEmail=$('snAuthEmail')?.value??authEmail;
  if(button.id==='snProvider'){snProvider=snDevice()?'firebase':'device';authEmail='';}
  authChallenge='';snPendingToken='';authMode=button.dataset.authMode||'login';authRender();return;
 }
 if(button.id==='snAuthShowPassword'){
  const input=$('snAuthPassword');input.type=input.type==='password'?'text':'password';
  button.textContent=input.type==='password'?at('Göstər','Show'):at('Gizlət','Hide');return;
 }
 if(button.id==='snAuthSignOut'){
  authSetBusy(true);
  try{
   if(snAuthHosted)await authRequest('logout',{});
   if(snPrivate)await snPrivate.queue;
   if(snPrivate?.failed)throw Error('STORAGE');
   if(snCloudUser)snClearTab();
   location.reload();
  }catch(error){authStatus(authIssue(error.message),true);authSetBusy(false);}
  return;
 }
 if(button.id==='snAuthResend'&&Date.now()>=authResendAt){
  authSetBusy(true);authStatus(at('Göndərilir…','Sending…'));
  try{
   if(authMode==='link')await snSendLink();
   else{
    const r=await authRequest('resend',{challenge:authChallenge});
    authResendAt=Date.now()+r.resend_after*1000;authStatus(at('Yeni kod göndərildi.','A new code was sent.'));
   }
  }catch(error){authStatus(authIssue(error.message),true);}finally{authSetBusy(false);}
 }
});
authDialog.addEventListener('submit',async e=>{
 if(e.target.id!=='snAuthForm')return;
 e.preventDefault();if(authBusy)return;
 const form=e.target,data=Object.fromEntries(new FormData(form)),mode=authMode;
 if('email' in data){
  authEmail=data.email.trim();authRemember=!!data.remember;
  if(!authEmail){authStatus(at('Adı daxil et.','Enter a name.'),true);return;}
 }
 if('password' in data&&([...data.password].length<8||[...data.password].length>200)){authStatus(at('Şifrə 8–200 simvol olmalıdır.','Password must be 8–200 characters.'),true);return;}
 if(mode==='register'&&data.password!==data.confirm){authStatus(at('Şifrələr eyni deyil.','Passwords do not match.'),true);return;}
 if(mode==='register'&&authEmailAvailable===false){authStatus(authText('EMAIL_UNAVAILABLE'),true);return;}
 authSetBusy(true);authStatus(at('Bir an…','One moment…'));
 try{
  if(snDevice())return await snDeviceOpen(authEmail,data.password,mode==='register');
  if(!snAuthHosted)return await snFirebaseSubmit(mode,data.password);
  if(mode==='verify'){await authRequest('verify',{challenge:authChallenge,code:data.code,remember:authRemember});location.reload();return;}
  const result=await authRequest(mode,{email:authEmail,password:data.password,remember:authRemember,language:snLanguage});
  if(mode==='login'){form.reset();location.reload();return;}
  if(!result.challenge)throw Error('NETWORK');
  form.reset();authChallenge=result.challenge;authResendAt=Date.now()+result.resend_after*1000;authMode='verify';authRender();
 }catch(error){
  authStatus(authIssue(error.message),true);
  $('snAuthStatus')?.scrollIntoView({block:'nearest'});
 }finally{authSetBusy(false);}
});
const authOldLocale=snSetLanguage;
snSetLanguage=lang=>{
 const form=$('snAuthForm'),values=form?Object.fromEntries(new FormData(form)):{};
 authOldLocale(lang);authLabel();
 if(!authDialog.open)return;
 authRender();
 for(const [name,value] of Object.entries(values)){
  const field=$('snAuthForm')?.elements.namedItem(name);
  if(field){if(field.type==='checkbox')field.checked=true;else field.value=value;}
 }
};
document.addEventListener('visibilitychange',()=>{authFilmUpdate();if(snAuthHosted&&!document.hidden)authCheckSession();});
$('auroraMotionToggle').addEventListener('click',()=>queueMicrotask(authFilmUpdate));
window.matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',authFilmUpdate);
async function authCheckSession(){if(!snAuthHosted||authBusy)return;try{const r=await fetch('/auth/me',{credentials:'same-origin',cache:'no-store'});if(r.ok&&( (await r.json()).account?.id||'')!==snAuthId)location.reload();}catch{}}
window.addEventListener('pageshow',e=>{if(e.persisted)authCheckSession();});
if(snAuthHosted){setInterval(()=>{if(!document.hidden)authCheckSession();},60000);}
authLabel();if(snAuthHosted&&!snAuthId)queueMicrotask(authOpen);
