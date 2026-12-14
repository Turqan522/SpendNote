$('snBudgetEdit').addEventListener('click',()=>{
 go('settings');
 $('budgetInput').focus();$('budgetInput').select();
});
// Only a short-lived, verified Firebase ID token stays in this tab.
// Never cache passwords or refresh tokens. Recheck status on every reload.
async function snRestoreTab(){
 if(snAuthHosted)return;
 const redirect=new URLSearchParams(location.search).get('signin')==='1';
 if(redirect)history.replaceState(null,'',location.pathname);
 let session;
 try{session=JSON.parse(sessionStorage.getItem(snTabKey));}catch{}
 if(!session?.token){if(redirect)authOpen();return;}
 const shell=document.querySelector('.shell');
 shell.inert=true;
 try{
  await snConfigReady;
  if(snFirebase?.projectId!==session.project||!snFirebase)return;
  snProvider='firebase';authEmail=session.email;snPendingToken=session.token;
  if(await snCheckLink())return;
 }catch{}finally{
  shell.inert=false;
  if(!snCloudUser){
   snClearTab();snPendingToken='';authEmail='';
   toast(at('Profilinə yenidən daxil ol.','Sign in again to open your profile.'));
   if(redirect)authOpen();
  }
 }
}
queueMicrotask(snRestoreTab);
// Returning to the original tab triggers the same provider check as the button.
// A focus event alone is never proof that the mailbox was verified.
let snLastLinkCheck=0;
function snReturnFromMail(){
 if(document.hidden||!authDialog.open||authMode!=='link'||authBusy||!snPendingToken)return;
 if(Date.now()-snLastLinkCheck<1600)return;
 snLastLinkCheck=Date.now();
 $('snAuthForm')?.requestSubmit();
}
window.addEventListener('focus',snReturnFromMail);
document.addEventListener('visibilitychange',snReturnFromMail);
