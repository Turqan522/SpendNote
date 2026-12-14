let snLastRecipient='';
// Static hosting. Only the project owner controls the Firebase configuration.
// Credentials are never routed to a configurable endpoint.
let snFirebase=null, snProvider='device', snPrivate=null, snCloudUser='', snPendingToken='';
const snConfigReady=(async()=>{
 if(snAuthHosted||!(location.protocol==='https:'||['localhost','127.0.0.1'].includes(location.hostname)))return;
 try{
  const r=await fetch('./auth-config.json',{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(3500)});
  if(!r.ok)return;
  const cfg=await r.json();
  if(/^AIza[\w-]{35}$/.test(cfg.apiKey)&&/^[a-z][a-z0-9-]{4,29}$/.test(cfg.projectId))snFirebase=cfg;
 }catch{/* Device profiles remain usable offline. */}
})();
const snDevice=()=>!snAuthHosted&&snProvider==='device';
const snSigned=()=>Boolean(snAuthId||snPrivate||snCloudUser);
const snID=async value=>v4B64(new Uint8Array(await crypto.subtle.digest('SHA-256',v4Encoder.encode(value))));
const snDeviceWarning=()=>at('Bu profil yalnız bu brauzerdə işləyir. E-poçt göndərilmir. Şifrəni unutsan və ya brauzer məlumatlarını silsən, profil bərpa olunmayacaq.','This profile works only in this browser. No email is sent. Losing your password or clearing browser data makes the profile unrecoverable.');
const snCloudWarning=()=>at('Büdcə yalnız bu brauzerdə saxlanılır və cihazlar arasında ötürülmür.','Your budget stays in this browser and does not sync across devices.');
function snSwitchBudget(data){
 v4Session=null;
 $('quickInput').value='';
 reset(data);
 authBusy=false;
 authClose();
 authLabel();
 toast(at('Profil açıldı.','Profile opened.'));
}
async function snSeal(profile,plain){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const box=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:v4Encoder.encode(profile.slot)},profile.key,v4Encoder.encode(plain));
 const raw=JSON.stringify({salt:profile.salt,iv:v4B64(iv),data:v4B64(new Uint8Array(box))});
 if(localStorage.getItem(profile.slot)!==profile.raw)throw Error('CONFLICT');
 localStorage.setItem(profile.slot,raw);
 profile.raw=raw;
}
function snPrivateSave(profile){
 const plain=JSON.stringify(state);
 profile.pending++;
 profile.queue=profile.queue.then(()=>snSeal(profile,plain)).then(()=>{
  storageOK=true;profile.failed=false;
 }).catch(()=>{
  storageOK=false;profile.failed=true;
  toast(at('Yadda saxlanmadı. Ehtiyat nüsxə çıxar və digər açıq pəncərəni yoxla.','Save failed. Export a backup and check other open tabs.'),true);
 }).finally(()=>profile.pending--);
}
window.addEventListener('beforeunload',e=>{
 if(snPrivate?.pending||snPrivate?.failed){e.preventDefault();e.returnValue=true;}
});
async function snDeviceOpen(name,password,register){
 if(!crypto.subtle)throw Error('ORIGIN_REQUIRED');
 const slot='spendnote.vault.v1.'+await snID(name.normalize('NFC').toLowerCase());
 const raw=localStorage.getItem(slot);
 if(register&&raw!==null)throw Error('NAME_TAKEN');
 if(!register&&!raw)throw Error('DEVICE_LOGIN');
 const doc=register?null:JSON.parse(raw);
 const salt=register?crypto.getRandomValues(new Uint8Array(16)):v4Bytes(doc.salt);
 const key=await snDeriveKey(password,salt);
 const profile={name,slot,raw,key,salt:v4B64(salt),queue:Promise.resolve(),pending:0};
 let data=freshBudget();
 if(register){
  await snSeal(profile,JSON.stringify(data));
 }else{
  try{
   const bytes=await crypto.subtle.decrypt({name:'AES-GCM',iv:v4Bytes(doc.iv),additionalData:v4Encoder.encode(slot)},key,v4Bytes(doc.data));
   data=JSON.parse(v4Decoder.decode(bytes));
  }catch{throw Error('DEVICE_LOGIN');}
  if(!validate(data))throw Error('STORAGE');
 }
 snPrivate=profile;
 snSwitchBudget(data);
}
async function snFirebaseRequest(action,data){
 if(!snFirebase)throw Error('EMAIL_UNAVAILABLE');
 let response,result;
 try{
  response=await fetch('https://identitytoolkit.googleapis.com/v1/accounts:'+action+'?key='+snFirebase.apiKey,{
   method:'POST',cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(20000),
   headers:{'Content-Type':'application/json','X-Firebase-Locale':snLanguage},body:JSON.stringify(data)
  });
  result=await response.json();
 }catch{throw Error('NETWORK');}
 if(!response.ok){
  const code=String(result?.error?.message||'').split(/[ :]/)[0];
  const messages={EMAIL_EXISTS:'ACCOUNT_EXISTS',INVALID_PASSWORD:'BAD_LOGIN',EMAIL_NOT_FOUND:'BAD_LOGIN',INVALID_LOGIN_CREDENTIALS:'BAD_LOGIN',INVALID_EMAIL:'INVALID_INPUT',TOO_MANY_ATTEMPTS_TRY_LATER:'TRY_LATER',QUOTA_EXCEEDED:'TRY_LATER',WEAK_PASSWORD:'INVALID_INPUT',INVALID_ID_TOKEN:'EXPIRED_LINK',TOKEN_EXPIRED:'EXPIRED_LINK'};
  throw Error(messages[code]||'PROVIDER');
 }
 if(!result||result.error)throw Error('PROVIDER');
 return result;
}
const snTabKey='spendnote.firebase.tab.v1';
function snClearTab(){try{sessionStorage.removeItem(snTabKey);}catch{}}
async function snCheckLink(){
 const {users}=await snFirebaseRequest('lookup',{idToken:snPendingToken});
 const u=users?.[0];
 if(!u?.localId||u.email?.toLowerCase()!==authEmail.toLowerCase())throw Error('EXPIRED_LINK');
 if(u.emailVerified!==true)return false;
 const slot='spendnote.firebase.'+await snID(snFirebase.projectId+'/'+u.localId);
 const raw=localStorage.getItem(slot),data=raw===null?freshBudget():JSON.parse(raw);
 if(!validate(data))throw Error('STORAGE');
 STORE=slot;
 snCloudUser=u.email;
 try{sessionStorage.setItem(snTabKey,JSON.stringify({project:snFirebase.projectId,token:snPendingToken,email:u.email}));}catch{}
 snSwitchBudget(data);
 return true;
}
async function snSendLink(){
 const sent=await snFirebaseRequest('sendOobCode',{requestType:'VERIFY_EMAIL',idToken:snPendingToken});
 if(sent.email?.toLowerCase()!==authEmail.toLowerCase())throw Error('PROVIDER');
 snLastRecipient=authEmail.toLowerCase();
 authResendAt=Date.now()+60000;
 authStatus(at('Təsdiq məktubu istənildi. Spam qovluğunu yoxla və Gmail-də in:anywhere from:noreply@spendnote-f2999.firebaseapp.com axtar.','Verification email sent. Check spam too.'));
}
async function snFirebaseSubmit(mode,password){
 if(mode==='link'){
  if(!await snCheckLink())throw Error('UNVERIFIED');
  return;
 }
 if(mode==='reset'){
  try{await snFirebaseRequest('sendOobCode',{requestType:'PASSWORD_RESET',email:authEmail,continueUrl:'https://turqan522.github.io/SpendNote/?signin=1'});}
  catch(error){if(error.message!=='BAD_LOGIN')throw error;}
  authMode='login';authRender();
  authStatus(at('Hesab varsa, şifrəni yeniləmək üçün e-poçtunu yoxla.','If the account exists, check your email to reset the password.'));
  return;
 }
 let result;
 try{result=await snFirebaseRequest(mode==='register'?'signUp':'signInWithPassword',{email:authEmail,password,returnSecureToken:true});}
 catch(e){
  if(mode!=='register'||e.message!=='ACCOUNT_EXISTS')throw e;
  authMode='login';authRender();
  authStatus(at('Bu ünvan artıq qeydiyyatdadır. Şifrəni yazıb daxil ol. Ünvan təsdiqlənməyibsə, yeni məktub göndəriləcək.','Already registered. Sign in to receive a new email if verification is pending.'));
  return;
 }
 if(!result.idToken)throw Error('PROVIDER');
 snPendingToken=result.idToken;
 if(mode==='login'&&await snCheckLink())return;
 if(snLastRecipient!==authEmail.toLowerCase())authResendAt=0;
 authMode='link';authRender();
 if(mode==='register'||Date.now()>=authResendAt)await snSendLink();
 else authStatus(at('Son məktubdakı keçidi aç. Spam qovluğunu da yoxla.','Open the latest email link. Check spam too.'));
}
