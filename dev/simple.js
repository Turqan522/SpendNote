/* The everyday view reuses the same state, account, forms and history as Full. */
(()=>{
 const root=document.documentElement,side=document.querySelector('.sidebar');
 const ui=(parent,tag,id,markup='',first=false)=>{
  const el=document.createElement(tag);el.id=id;el.innerHTML=markup;
  if(first)parent.prepend(el);else parent.append(el);
  return el;
 };
 const both=(az,en)=>`<span lang="az">${az}</span><span lang="en">${en}</span>`;
 const key='spendnote.display.v1';
 let simple=true;
 try{simple=localStorage.getItem(key)!=='full';}catch{}
 const mode=ui(side,'div','dayMode',`<button id="snSimple" type="button">${both('Sadə','Simple')}</button><button id="snFull" type="button">${both('Tam','Full')}</button>`);
 $('snNav').before(mode);
 const primary=ui(side,'nav','dayNav');
 const routes=[['dashboard','home','İcmal','Overview'],['expenses','list','Xərclər','Expenses'],['subscriptions','repeat','Abunəliklər','Subscriptions'],['analytics','chart','Hesabat','Reports'],['settings','settings','Ayarlar','Settings']];
 primary.innerHTML=routes.map(([id,symbol,az,en])=>`<button data-go="${id}">${icon(symbol)}${both(az,en)}</button>`).join('')+
 `<button id="dayMore">${icon('spark')}${both('Bütün alətlər','All tools')}</button>`;
 $('dayMore').onclick=prismOpenSearch;
 const top=document.querySelector('.top-actions');
 const preferences=ui(top,'button','dayPrefs',icon('settings'));
 preferences.type='button';preferences.setAttribute('aria-expanded','false');
 const prefs=ui(top,'div','dayOptions');prefs.hidden=true;preferences.setAttribute('aria-controls',prefs.id);
 const options=[$('snLanguage'),$('v3Theme'),$('auroraMotionToggle')];
 const slots=options.map(el=>{const anchor=document.createComment('original location');el.before(anchor);return anchor;});
 function closePrefs(){prefs.hidden=true;preferences.setAttribute('aria-expanded','false');}
 preferences.onclick=()=>{prefs.hidden=!prefs.hidden;preferences.setAttribute('aria-expanded',String(!prefs.hidden));};
 document.addEventListener('click',e=>{if(!prefs.contains(e.target)&&!preferences.contains(e.target))closePrefs();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!prefs.hidden){closePrefs();preferences.focus();}});
 const subDock=prismDock.querySelector('[data-prism-dock=action]');
 const dockMarkup=subDock.innerHTML;
 subDock.addEventListener('click',e=>{if(simple){e.stopPropagation();go('subscriptions');}});
 // Keep the original illustration and expense form. Move only their visible positions.
 const hero=coastHome.querySelector('.hero'),copy=hero.querySelector('.sn-hero-copy');
 const summary=ui(hero,'div','daySummary');
 const entry=ui(coastHome,'section','dayEntry',`<div class="day-head"><h2>${both('Xərc əlavə et','Add an expense')}</h2><button id="dayManual">${icon('edit')}${both('Əllə yaz','Enter manually')}</button></div>`);
 hero.after(entry);
 const quick=$('quickForm'),chips=copy.querySelector('.examples'),check=quick.querySelector('[type=submit]');
 const oldCheck=check.innerHTML,defaults=chips.innerHTML;
 const startFromReport=ui($('forecast').parentElement,'button','dayFromReport',both('Büdcəni təyin et','Set your budget'));
 startFromReport.className='btn';startFromReport.onclick=()=>{go('dashboard');amount.focus();};
 const hint=ui(entry,'div','dayHint');hint.setAttribute('aria-live','polite');
 const rows=coastRecent;
 rows.classList.add('dayLists');
 const setup=ui(summary,'form','daySetup',`<h2>${both('Bu ay üçün büdcən nə qədərdir?','What’s your budget this month?')}</h2>
 <div class="day-limit"><label for="dayLimit">${both('Aylıq büdcə','Monthly budget')}</label><input id="dayLimit" inputmode="decimal" maxlength="12" required autocomplete="off" value="600"><b>₼</b>
 <button type="submit">${both('Başla','Start')} ${icon('arrow')}</button></div>
 <div class="day-presets">${[300,600,1000].map(n=>'<button type="button" data-limit="'+n+'">'+n+' ₼</button>').join('')}
 <button type="button" id="snTryDemo">${both('Nümunəyə bax','Try a demo')}</button></div><div id="daySpent"></div><div id="dayError" role="alert"></div>`);
 const balance=ui(summary,'div','dayBalance');
 const amount=$('dayLimit');
 amount.addEventListener('focus',()=>amount.select());
 const firstData=()=>JSON.stringify({...freshBudget(),v4:v4Blank(),v5:v5Blank(),v3:{income:[],goals:[],limits:{}}});
 const pristine=()=>state.needsBudget&&!snSigned()&&JSON.stringify(state)===firstData();
 function updateBalance(){
  const first=!!state.needsBudget&&!state.demo;
  root.classList.toggle('day-unset',first);
  setup.hidden=!first;balance.hidden=first;
  $('snTryDemo').hidden=!pristine();
  if(first){
   const used=metrics().used;
   $('daySpent').textContent=used?at('Bu ay xərcləmisən','Spent this month')+' · '+money(used):'';
   return;
  }
  const m=metrics(),used=m.used,left=m.remaining,over=left<0;
  const pct=Math.min(100,Math.round(100*used/state.budget));
  const planned=sum(m.xs.filter(x=>x.date>today()));
  balance.innerHTML=`<div class="day-balance-title">${over?at('Büdcədən artıq','Over budget'):at('Bu ay qalıb','Left this month')}
   <button id="dayEdit">${icon('edit')}${at('Dəyiş','Edit')}</button></div>
   <strong>${money(Math.abs(left))}</strong>
   <div class="day-track" aria-hidden="true"><i style="width:${pct}%;background:${over?'#ff9878':'#90eccf'}"></i></div>
   <div class="day-values"><span>${at('Xərclər','Expenses')} <b>${money(used)}</b></span><span>${at('Büdcə','Budget')} <b>${money(state.budget)}</b></span></div>
   ${planned?'<small>'+at('Gələcək tarixli xərclər də daxildir','Includes future expenses')+' · '+money(planned)+'</small>':''}`;
  $('dayEdit').onclick=()=>$('snBudgetEdit').click();
 }
 setup.addEventListener('click',e=>{
  if(e.target.dataset.limit){amount.value=e.target.dataset.limit;$('dayError').textContent='';amount.focus();}
 });
 setup.onsubmit=e=>{
  e.preventDefault();
  const txt=amount.value.trim().replace(',','.'),n=Number(txt);
  if(!/^\d+(?:\.\d{1,2})?$/.test(txt)||!validAmount(n)||n<1){
   $('dayError').textContent=at('1–100 000 000 ₼ arası məbləğ yaz.','Enter an amount from 1 to 100,000,000 AZN.');amount.focus();return;
  }
  state.budget=n;delete state.needsBudget;amount.value='600';$('dayError').textContent='';
  save();render();$('quickInput').focus({preventScroll:true});
 };
 $('snTryDemo').onclick=()=>{if(pristine()){amount.value='600';reset(demo());}};
 $('dayManual').onclick=()=>openExp();
 function emptyAction(target,title,action,fn){
  const button=document.createElement('button');button.type='button';button.className='day-empty';
  button.innerHTML=`<span>${title}</span><b>${icon('plus')}${action}</b>`;
  button.onclick=fn;target.replaceChildren(button);
 }
 function recent(){
  if(!simple)return;
  const xs=sorted(state.expenses).slice(0,5),ss=dueSubs().slice(0,5);
  for(const [list,items,edit] of [[$('recentRows'),xs,openExp],[$('upcomingRows'),ss,openSub]]){
   list.querySelectorAll('.row').forEach((row,i)=>{
    row.querySelector('.day-row')?.remove();
    const b=document.createElement('button');b.type='button';b.className='day-row';
    b.setAttribute('aria-label',at('Düzəlt','Edit')+' '+items[i].name+' '+money(items[i].amount));
    b.onclick=()=>edit(items[i]);row.append(b);
   });
  }
  if(!xs.length)emptyAction($('recentRows'),at('Hələ xərcin yoxdur.','No expenses yet.'),at('İlk xərci yaz','Add your first expense'),()=>openExp());
  if(!ss.length)emptyAction($('upcomingRows'),at('İnternet, telefon, musiqi…','Internet, phone, music…'),at('Abunəlik əlavə et','Add a subscription'),()=>openSub());
  const seen=new Set();
  const repeat=xs.filter(x=>{if(x.subId||x.date>today()||seen.has(x.name))return false;seen.add(x.name);return true;}).slice(0,3);
  chips.replaceChildren();
  const label=document.createElement('span');
  label.textContent=repeat.length&&!state.demo?at('Təkrarla','Repeat'):at('Məsələn','Try');
  chips.append(label);
  const picks=repeat.length&&!state.demo?repeat:[
   {name:at('Kofe','Coffee'),amount:4,category:'food'},
   {name:at('Taksi','Taxi'),amount:8,category:'transport'},
   {name:at('Market','Groceries'),amount:25,category:'shopping'}];
  for(const x of picks){
   const b=document.createElement('button');b.type='button';
   b.textContent=x.name+' · '+Number(x.amount)+' ₼';
   b.onclick=()=>openExp(null,{name:x.name,amount:x.amount,category:x.category,date:today(),known:true});
   chips.append(b);
  }
 }
 function preview(){
  const raw=$('quickInput').value.trim();hint.textContent='';
  if(!simple||!raw)return;
  const items=parseMany(raw),x=items[0];
  if(!x)return;
  if(items.length>1)hint.textContent=at('Yoxlanacaq xərclərin sayı','Expenses to review')+' · '+items.length;
  else if(!x.amount)hint.textContent=at('Məbləği də yaz, məsələn, 4,50 ₼','Add an amount, e.g. 4.50 AZN');
  else hint.textContent=[money(x.amount),snTr(CATS[x.category].name),x.date===today()?at('Bu gün','Today'):snTr(fmtDate(x.date))].join('  ·  ');
 }
 $('quickInput').addEventListener('input',preview);
 const baseOpen=openExp;
 let editedCategory=false;
 openExp=(x=null,p=null)=>{
  baseOpen(x,p);editedCategory=false;
  if(!simple)return;
  const info=$('aiInfo');info.hidden=!p;
  if(p)info.textContent=p.multiple?at('Bir neçə məbləğ var. İlk məbləği yoxla.','Multiple amounts found. Check the first amount.'):at('Saxlamazdan əvvəl məbləği və kateqoriyanı yoxla.','Check the amount and category before saving.');
  $('expenseModalTitle').textContent=x?at('Xərci düzəlt','Edit expense'):at('Yeni xərc','New expense');
  (p?(p.amount?$('expenseForm').querySelector('[type=submit]'):$('expAmount')):$('expName')).focus();
 };
 $('expAmount').inputMode='decimal';$('subAmount').inputMode='decimal';
 $('expCategory').addEventListener('change',()=>editedCategory=true);
 $('expName').addEventListener('input',()=>{
  if(!simple||editingExp||editedCategory)return;
  const guess=classify($('expName').value);
  $('expCategory').value=guess.known?guess.category:'other';
 });
 // Undo only the last new entry, while its exact state still matches.
 $('expenseForm').addEventListener('submit',()=>{
  if(!simple||editingExp)return;
  const owner=state,count=owner.expenses.length,previous=owner.learned.slice();
  $('expenseForm').addEventListener('submit',()=>{
   if(owner!==state||owner.expenses.length!==count+1||!storageOK)return;
   const el=$('toast'),snapshot=JSON.stringify(owner),item=owner.expenses[count];
   el.textContent=money(item.amount)+' · '+at('Saxlanıldı','Saved');
   const undo=document.createElement('button');undo.type='button';undo.textContent=at('Geri al','Undo');
   undo.onclick=()=>{
    if(owner!==state||JSON.stringify(owner)!==snapshot)return;
    owner.expenses.pop();owner.learned=previous;save();render();toast(at('Xərc geri alındı.','Expense undone.'));
   };
   el.append(undo);clearTimeout(toastTimer);toastTimer=setTimeout(()=>{el.className='toast';el.replaceChildren();},7000);
  },{once:true});
 },true);
 const oldLanguage=snSetLanguage,oldRender=render;
 function updateLabels(){
  preferences.setAttribute('aria-label',at('Dil və görünüş','Language and appearance'));
  primary.setAttribute('aria-label',at('Əsas menyu','Main navigation'));
  if(simple){
   check.innerHTML=at('Yoxla','Review')+icon('arrow');
   $('quickInput').placeholder=at('Məsələn, kofe 4,50','e.g. coffee 4.50');
   subDock.innerHTML=icon('repeat')+'<span>'+at('Abunələr','Bills')+'</span>';
  }
  if(simple){updateBalance();recent();preview();}
 }
 function showMode(){
  root.classList.toggle('day-simple',simple);
  $('snFull').setAttribute('aria-pressed',String(!simple));$('snSimple').setAttribute('aria-pressed',String(simple));
  closePrefs();snSetMobileMenu(false);
  if(simple){
   entry.insertBefore(quick,hint);entry.append(chips);options.forEach(el=>prefs.append(el));
  }else{
   copy.append(quick,chips);chips.innerHTML=defaults;check.innerHTML=oldCheck;subDock.innerHTML=dockMarkup;
   options.forEach((el,i)=>slots[i].after(el));
   $('quickInput').placeholder=at('Məsələn, kofe 4 ₼','e.g. coffee 4 AZN');
  }
  updateLabels();
 }
 function choose(value){
  if(simple===value)return;
  simple=value;try{localStorage.setItem(key,simple?'simple':'full');}catch{}
  showMode();render();
  if(simple&&!routes.some(r=>r[0]===view))go('dashboard');
 }
 $('snSimple').onclick=()=>choose(true);$('snFull').onclick=()=>choose(false);
 snSetLanguage=lang=>{oldLanguage(lang);updateLabels();};
 let owner=state;
 render=()=>{
  oldRender();
  if(owner!==state){owner=state;amount.value=String(state.budget);$('dayError').textContent='';}
  for(const b of primary.querySelectorAll('[data-go]'))b.setAttribute('aria-current',b.dataset.go===view?'page':'false');
  if(simple){
   subDock.setAttribute('aria-current',view==='subscriptions'?'page':'false');
   updateBalance();recent();preview();
  }
 };
 const dockState=prismDockState;
 prismDockState=v=>{dockState(v);if(simple)subDock.setAttribute('aria-current',v==='subscriptions'?'page':'false');};
 showMode();
})();
