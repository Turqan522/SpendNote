/* Everyday budget and purchase preview. No separate data store. */
(()=>{
 const root=document.documentElement,side=document.querySelector('.sidebar');
 const ui=(parent,tag,id,markup='',first=false)=>{
  const el=document.createElement(tag);el.id=id;el.innerHTML=markup;
  if(first)parent.prepend(el);else parent.append(el);
  return el;
 };
 const both=(az,en)=>`<span lang="az">${az}</span><span lang="en">${en}</span>`;
 let simple=true;
 const legacyDock=prismDock.innerHTML;
 const primary=ui(side,'nav','dayNav');
 const routes=[['dashboard','home','İcmal','Home'],['analytics','chart','Hesabat','Report'],['add','plus','Əlavə et','Add'],['intelligence','spark','Köməkçi','Assistant'],['settings','settings','Profil','Profile']];
 const navButton=([id,symbol,az,en],mobile)=>`<button type="button" ${mobile?'data-prism-dock':'data-go'}="${id}" class="${id==='add'?'prism-add':''}">${icon(symbol)}${both(az,en)}</button>`;
 primary.innerHTML=routes.map(r=>navButton(r,false)).join('');
 prismDock.innerHTML=routes.map(r=>navButton(r,true)).join('');
 function focusEntry(){go('dashboard');$('quickInput').focus({preventScroll:true});entry.scrollIntoView({block:'center'});}
 primary.querySelector('[data-go=add]').onclick=e=>{e.stopPropagation();focusEntry();};
 const top=document.querySelector('.top-actions');
 const preferences=ui(top,'button','dayPrefs',icon('settings'));
 preferences.type='button';preferences.setAttribute('aria-expanded','false');
 const prefs=ui(top,'div','dayOptions');prefs.hidden=true;preferences.setAttribute('aria-controls',prefs.id);
 const options=[$('snLanguage'),$('v3Theme'),$('auroraMotionToggle')];
 function closePrefs(){prefs.hidden=true;preferences.setAttribute('aria-expanded','false');}
 preferences.onclick=()=>{prefs.hidden=!prefs.hidden;preferences.setAttribute('aria-expanded',String(!prefs.hidden));};
 document.addEventListener('click',e=>{if(!prefs.contains(e.target)&&!preferences.contains(e.target))closePrefs();});
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!prefs.hidden){closePrefs();preferences.focus();}});
 const hero=coastHome.querySelector('.hero'),copy=hero.querySelector('.sn-hero-copy');
 const summary=ui(hero,'div','daySummary');
 const entry=ui(coastHome,'section','dayEntry',`<div class="day-head"><h2>${both('Xərc əlavə et','Add an expense')}</h2><button id="dayManual">${icon('edit')}${both('Əllə yaz','Enter manually')}</button></div>`);
 hero.after(entry);
 const quick=$('quickForm'),chips=copy.querySelector('.examples'),check=quick.querySelector('[type=submit]');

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
  const m=metrics(),{free,days,pace}=dailyPlan(m),over=free<0;
  const open=$('dayMath')?.open;
  balance.innerHTML=`<div class="day-balance-title">${over?at('Büdcə çatışmazlığı','Budget shortfall'):at('Gündəlik büdcə','Daily budget')}
   <button id="dayEdit">${icon('edit')}${at('Dəyiş','Edit')}</button></div>
   <strong>${money(over?-free/100:pace/100)}</strong>
   <div class="day-track" aria-hidden="true"><i style="width:${Math.min(100,100*(m.used+m.up)/state.budget)}%;background:var(--bk-meter)"></i></div>
   <div class="day-values"><span>${at('Aylıq büdcə','Budget')} <b>${money(state.budget)}</b></span><span>${at('Qeyd edilib','Recorded')} <b>${money(m.used)}</b></span><span>${at('Ödəniləcək','Bills due')} <b>${money(m.up)}</b></span></div>
   <details id="dayMath" ${open?'open':''}><summary>${over?at('Necə hesablanır?','How is this calculated?'):money(free/100)+at(' qalıb · ',' left · ')+days+at(' gün',' days')}</summary>
   <p id="bkNote"></p><p>${at('Büdcədən bu aya yazılan bütün xərclər və ayın sonunadək ödənilməli abunəliklər çıxılır. Müsbət qalıq bu gün daxil qalan günlərə bölünür. Yalnız qeydlərinə əsaslanır.','The budget excludes all entries dated this month and unpaid subscriptions due through month-end. A positive balance is divided over the days left, including today. Based only on your entries.')}</p></details>`;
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
 // All arithmetic is in qəpik. Never round an allowance up.
 function dailyPlan(m,price=0){
  const days=m.total-m.elapsed+1;
  const free=cents(m.remaining)-cents(m.up)-price;
  return {days,free,pace:Math.floor(Math.max(0,free)/days)};
 }
 root.classList.add('day-simple');
 closePrefs();snSetMobileMenu(false);
 const slots=options.map(el=>{const anchor=document.createComment('control');el.before(anchor);return anchor;});
 const examples=chips.innerHTML,originalCheck=check.innerHTML;
 entry.insertBefore(quick,hint);entry.append(chips);options.forEach(el=>prefs.append(el));
 const receipt=ui(entry.querySelector('.day-head'),'button','focusReceipt',icon('list')+both('Çek','Receipt'));
 receipt.dataset.go='receipts';
 const alerts=ui(side,"button","mobileAlerts",icon("bell"));alerts.dataset.go="alerts";
 const tryBuy=ui(summary,'button','tryBuy',icon('spark')+both('Bunu ala bilərəm?','Can I afford it?')+icon('arrow'));
 tryBuy.className='focus-ui';
 tryBuy.onclick=()=>{go('intelligence');$('priceNow').focus({preventScroll:true});};
 const assistant=$('view-intelligence');
 const purchase=ui(assistant,'section','purchase',`
  <h2>${both('Bunu ala bilərəm?','Can I afford it?')}</h2>
  <button class="btn" data-go="dashboard" id="firstBudget">${both('Əvvəlcə büdcəni təyin et','Set a budget first')}</button>
  <div id="pricePanel">
   <label for="priceNow">${both('Alış qiyməti','Purchase price')} (₼)</label>
   <div class="price-line"><input type="text" id="priceNow" inputmode="decimal" maxlength="12" placeholder="0,00" autocomplete="off">
   ${[20,50,100].map(n=>'<button data-price="'+n+'">'+n+' ₼</button>').join('')}</div>
   <div class="focus-output" id="comparison" aria-live="polite"></div>
   <p class="note">${both('Bu hesablamaya yalnız qeyd etdiyin xərclər və abunəliklər daxildir. Sınaq büdcəni dəyişmir.','Only recorded expenses and subscriptions are included. This preview does not change your budget.')}</p>
   <button class="btn" id="recordPrice" hidden>${icon('plus')}${both('Xərc kimi əlavə et','Add as expense')}</button>
  </div>`,true);
 purchase.className='card focus-ui';
 const price=$('priceNow');
 const priceValue=()=>{
  const raw=price.value.trim().replace(',','.');
  return /^\d+(?:\.\d{1,2})?$/.test(raw)&&validAmount(+raw)?cents(+raw):0;
 };
 purchase.querySelectorAll('[data-price]').forEach(b=>b.onclick=()=>{price.value=b.dataset.price;compare();});
 price.oninput=compare;
 $('recordPrice').onclick=()=>{
  const n=priceValue();
  if(!n||state.needsBudget)return;
  openExp();$('expAmount').value=(n/100).toFixed(2);$('expName').focus();
 };
 $('expenseForm').addEventListener('submit',()=>{if(!$('expenseModal').open){price.value='';compare();}});
 function compare(){
  comparePrice();drawBalance();
 }
 function comparePrice(){
  const unset=!!state.needsBudget;
  tryBuy.hidden=unset;$('firstBudget').hidden=!unset;$('pricePanel').hidden=unset;
  if(unset)return;
  const m=metrics(),n=priceValue(),before=dailyPlan(m),after=dailyPlan(m,n);
  const result=$('comparison');
  $('recordPrice').hidden=!n;
  if(!n&&price.value.trim()){result.textContent=at('0,01–100 000 000 ₼ arası qiymət yaz.','Enter a price from 0.01 to 100,000,000 AZN.');return;}
  const row=(label,value)=>'<div><span>'+label+'</span><b>'+value+'</b></div>';
  const short=after.free<0;
  result.innerHTML=row(at('Abunəliklər üçün ayrılıb','Reserved for bills'),money(m.up))+
   row(at('Alışdan əvvəl qalıq','Before purchase'),money(before.free/100))+
   (n?row(at('Alışdan sonra qalıq','After purchase'),money(after.free/100)):'')+
   '<div class="pace"><span>'+at('Gündəlik büdcə','Daily budget')+' · '+after.days+at(' gün',' days')+'</span><b>'+money(before.pace/100)+(n?' → '+money(after.pace/100):'')+'</b></div>'+
   (n||short?'<p class="verdict '+(short?'short':'')+'">'+(short?at('Büdcədə çatışmayan məbləğ','Budget shortfall')+' · '+money(-after.free/100):after.free===0?at('Bu alışdan sonra büdcədə pul qalmır.','This purchase uses your entire remaining budget.'):at('Alış qeyd etdiyin büdcəyə sığır.','This fits your recorded budget.'))+'</p>':'');
 }
 const report=$('view-analytics');
 const trend=ui(report,'div','trend','',true);trend.className='card focus-output';
 function compareMonths(){
  const d=dateOf(today()),y=d.getFullYear(),mo=d.getMonth();
  const last=new Date(y,mo-1,1,12),end=Math.min(d.getDate(),daysIn(last.getFullYear(),last.getMonth()));
  const period=date=>state.expenses.filter(x=>x.date.slice(0,7)===iso(date).slice(0,7)&&+x.date.slice(8)<=end);
  const prev=period(last),now=period(d);
  trend.hidden=!prev.length;
  if(!prev.length)return;
  const diff=cents(sum(now))-cents(sum(prev));
  trend.innerHTML='<h2>'+at('Ayın ilk ','First ')+end+at(' günü',' days')+'</h2><p>'+at('Keçən ay','Last month')+' '+money(sum(prev))+' → '+at('bu ay','this month')+' '+money(sum(now))+'</p><b>'+(diff===0?at('Dəyişiklik yoxdur','No change'):money(Math.abs(diff)/100)+(diff>0?at(' çox',' more'):at(' az',' less')))+'</b>';
 }
 const chat=$('chatLog').closest('.card');
 chat.classList.add('focus-chat');
 const settings=$('view-settings');
 const links=ui(settings,'div','focusLinks',[
  ['expenses','list','Xərclər','Expenses'],['subscriptions','repeat','Abunəliklər','Subscriptions'],['alerts','bell','Bildirişlər','Alerts']
 ].map(r=>navButton(r,false)).join(''),true);links.className='focus-ui';
 const launch=ui(side,'button','snFull',icon('list')+both('Bütün alətlər','All tools'));
 launch.className='focus-ui';
 const back=ui(side,'button','snSimple',both('← İcmala qayıt','← Back to overview'));
 back.className='focus-ui';
 $('snNav').before(back);
 const advanced=ui(settings,'details','otherTools','<summary>'+both('Əlavə alətlər','More tools')+'</summary>');advanced.className='card focus-ui';
 const oldTools=ui(advanced,'div','focusTools');
 for(const el of $('snNav').querySelectorAll('button')){
  const id=el.dataset.view;
  if(['life','planner','action','habits','future','connect','receipts'].includes(id)){
   const b=document.createElement('button');b.dataset.go=id;b.textContent=el.textContent.trim();oldTools.append(b);
  }
 }
 const analysis=ui(assistant,'details','moreAnalysis','<summary>'+both('Ətraflı təhlil','Detailed analysis')+'</summary>');
 analysis.className='focus-ui card';
 for(const el of [...assistant.children]){
  if(el===purchase||el===analysis||el.contains(chat)||el.matches('.hero,.aurora-outline'))continue;
  analysis.append(el);
 }
 analysis.prepend($('scenarioResult').closest('.card'));
 chat.parentElement.classList.add('focus-single');
 const goals=ui(report,'details','focusGoals','<summary>'+both('Yığım hədəfləri','Savings goals')+'</summary>');
 goals.className='card focus-ui';
 const goalCard=$('v3GoalForm').closest('.card');
 const goalHome=document.createComment('goal slot');goalCard.before(goalHome);
 // The separate tools workspace never changes the default landing page or the data.
 // Date filters affect only the summary and its linked category list.
 const vista=ui(report,'section','vpReport',summits()+`
  <div class="vp-info">
   <div class="vp-period">${[['month','Bu ay','This month'],['7','7 gün','7 days'],['30','30 gün','30 days']].map(([key,az,en])=>`<button type="button" data-range="${key}">${both(az,en)}</button>`).join('')}</div>
   <div class="vp-kicker">${both('Ümumi xərc','Total expenses')}</div>
   <strong id="vpSum" aria-live="polite"></strong>
   <div id="vpCurve"></div>
  </div>`,true);
 vista.className='focus-ui vp-panel';
 const categories=$('analyticsCategories'),catCard=categories.closest('.card');
 const categoryList=ui(catCard,'div','vpCategories');
 const catPeriod=ui(catCard.querySelector('.card-title'),'span','vpPeriod');
 const drill=ui(document.body,'dialog','vpRecords','<header><div><h2 id="vpTitle"></h2><div id="vpMeta"></div></div><button type="button" id="vpClose">'+icon('close')+'</button></header><div id="vpItems"></div>');
 drill.setAttribute('aria-labelledby','vpTitle');
 $('vpClose').onclick=()=>drill.close();
 let period='month';
 function periodData(){
  const now=dateOf(today()),start=period==='month'?month()+'-01':shiftDay(today(),1-Number(period));
  const size=period==='month'?daysIn(now.getFullYear(),now.getMonth()):Number(period);
  const end=shiftDay(start,size-1),days=Array(size).fill(0);
  const rows=state.expenses.filter(x=>x.date>=start&&x.date<=end);
  for(const x of rows)days[diff(x.date,start)]+=cents(x.amount);
  return {start,end,rows,days};
 }
 function shortDate(value){
  const d=dateOf(value);
  return d.getDate()+' '+at(['yan','fev','mar','apr','may','iyn','iyl','avq','sen','okt','noy','dek'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'])[d.getMonth()];
 }
 function drawReport(){
  const {start,end,rows,days}=periodData(),total=sum(rows),groups=group(rows);
  const span=shortDate(start)+' – '+shortDate(end);
  for(const b of vista.querySelectorAll('[data-range]'))b.setAttribute('aria-pressed',String(period===b.dataset.range));
  $('vpSum').textContent=money(total);
  const peak=Math.max(1,...days);
  const graph=days.map((amount,i)=>`<i style="--height:${100*amount/peak}%;--delay:${i*13}ms" title="${shortDate(shiftDay(start,i))} · ${money(amount/100)}"></i>`).join('');
  $('vpCurve').innerHTML=`<div class="vp-bars" aria-hidden="true">${graph}</div><div class="vp-dates"><span>${span}</span><span>${at('Qeyd sayı','Entries')} · ${rows.length}</span></div>`;
  catPeriod.textContent=period==='month'?at('Bu ay','This month'):span;
  const shades={shopping:'#df8150',transport:'#4586cc',food:'#269d84',health:'#d75d81',home:'#a57753',education:'#816bd5',subscriptions:'#8761ad',entertainment:'#bc6995',other:'#5688a4'};
  categoryList.innerHTML=groups.map(x=>{
   const fraction=x.amount/total*100;
   return `<button type="button" class="vp-row" data-cat="${x.k}" style="--vp-tint:${shades[x.k]}">
    <span class="vp-line"><span>${x.emoji}  ${snTr(x.name)}</span><strong>${money(x.amount)} <small>· ${Math.round(fraction)}%</small></strong></span>
    <span class="vp-track"><i style="width:${fraction}%"></i></span>
   </button>`;
  }).join('')||`<div class="vp-empty">${icon('chart')}<p>${at('Bu dövr üçün xərc yoxdur.','No expenses in this period.')}</p><button class="btn" type="button" id="vpAdd">${at('Xərc əlavə et','Add expense')}</button></div>`;
  if(!groups.length){$('vpAdd').onclick=focusEntry;}
  if(period!=='month')trend.hidden=true;
 }
 vista.addEventListener('click',e=>{
  const b=e.target.closest('[data-range]');if(!b)return;
  period=b.dataset.range;compareMonths();drawReport();
 });
 categoryList.onclick=e=>{
  const b=e.target.closest('[data-cat]');if(!b)return;
  const {rows,start,end}=periodData();
  const list=sorted(rows.filter(x=>x.category===b.dataset.cat));
  $('vpTitle').textContent=snTr(CATS[b.dataset.cat].name);
  $('vpMeta').textContent=shortDate(start)+' – '+shortDate(end)+'  ·  '+money(sum(list));
  $('vpClose').setAttribute('aria-label',at('Bağla','Close'));
  const items=$('vpItems');items.replaceChildren();
  for(const expense of list){
   const btn=document.createElement('button');btn.type='button';
   btn.innerHTML='<span><b></b><small>'+shortDate(expense.date)+'</small></span><strong>'+money(expense.amount)+'</strong>'+icon('edit');
   btn.querySelector('b').textContent=expense.name;
   btn.onclick=()=>{drill.close();openExp(expense);};
   items.append(btn);
  }
  drill.showModal();items.scrollTop=0;
 };
 // Keep the existing expense form, action buttons and live result region.
 const orbPanel=ui(purchase,'div','vpAssist',`<canvas width="520" height="520" aria-hidden="true" id="vpOrb"></canvas><div id="vpReadout"><span></span><strong></strong></div>`,true);
 const inputPanel=ui(purchase,'div','vpPrice');
 inputPanel.append(purchase.querySelector('h2'),$('firstBudget'),$('pricePanel'));
 const setOrb=makeSphere($('vpOrb'));
 function drawBalance(){
  const greeting=$('chatLog').firstElementChild;
  if(greeting?.classList.contains('bot')&&/^(Salam! |Hello! Ask about)/.test(greeting.textContent)){
   greeting.textContent=at('Salam! Xərclərin, büdcən və qənaət imkanların haqqında sual ver.','Hello! Ask about expenses, your budget and saving opportunities.');
  }
  const first=!!state.needsBudget,raw=price.value.trim(),n=first?0:priceValue();
  const invalid=raw&&!n;
  const m=metrics(),before=dailyPlan(m),after=dailyPlan(m,n);
  const mode=!n?'base':after.free<=0?'low':'good';
  orbPanel.dataset.hue=mode;setOrb(mode);
  orbPanel.querySelector('span').textContent=first?at('Alışı planla','Plan a purchase'):invalid?at('Qiyməti yoxla','Check the price'):after.free<0?at('Büdcə çatışmazlığı','Budget shortfall'):n?at('Alışdan sonra qalıq','Left after purchase'):at('Sərbəst qalıq','Available budget');
  orbPanel.querySelector('strong').textContent=first||invalid?'':money(Math.abs(after.free)/100);
  for(const b of purchase.querySelectorAll('[data-price]'))b.setAttribute('aria-pressed',String(n===100*Number(b.dataset.price)));
  if(first||!n)return;
  const parts=$('comparison').querySelectorAll(':scope>div');
  if(parts.length!==4)return;
  const scale=Math.max(1,Math.abs(before.free),Math.abs(after.free));
  [before.free,after.free].forEach((free,i)=>{
   const bar=parts[i+1];
   bar.classList.add('vp-compare');bar.dataset.sign=free<0?'negative':'positive';
   bar.style.setProperty('--length',Math.abs(free)*100/scale+'%');
  });
 }
 const folio=ui(settings,'section','vpProfile',`<div id="vpProfileInfo"><span id="vpAccount"></span><h2></h2><strong></strong></div>${walletArt()}`,true);
 folio.className='vp-panel focus-ui';
 $('vpProfileInfo').append(links);
 function drawProfile(){
  $('vpAccount').textContent=state.demo?at('Nümunə büdcə','Sample budget'):snSigned()?at('Hesabım','My account'):at('Qonaq profili','Guest profile');
  $('vpProfileInfo').querySelector('h2').textContent=state.needsBudget?at('Aylıq büdcəni təyin et','Set your monthly budget'):at('Aylıq büdcə','Monthly budget');
  $('vpProfileInfo').querySelector('strong').textContent=state.needsBudget?'':money(state.budget);
 }
 const everydayDock=prismDock.innerHTML;
 const assistantParts=[...assistant.children];
 function workspace(expanded){
  trend.hidden=true;
  simple=!expanded;
  root.classList.toggle('day-simple',simple);
  closePrefs();snSetMobileMenu(false);
  prismDock.innerHTML=simple?everydayDock:legacyDock;
  if(expanded){
   copy.append(quick,chips);chips.innerHTML=examples;check.innerHTML=originalCheck;
   options.forEach((el,i)=>slots[i].after(el));
   for(const el of [...analysis.children])if(el.tagName!=='SUMMARY')assistant.append(el);
   chat.parentElement.append($('scenarioResult').closest('.card'));
   chat.parentElement.classList.remove('focus-single');
   if(goalCard.parentNode===goals)goalHome.after(goalCard);
  }else{
   entry.insertBefore(quick,hint);entry.append(chips);options.forEach(el=>prefs.append(el));
   for(const el of [...assistant.children])if(!assistantParts.includes(el))analysis.append(el);
   analysis.prepend($('scenarioResult').closest('.card'));
   chat.parentElement.classList.add('focus-single');
   updateLabels();
  }
  try{history.replaceState(null,'',location.href.split('#')[0]+(expanded?'#tools':''));}catch{}
  go('dashboard');
 }
 launch.onclick=()=>workspace(true);back.onclick=()=>workspace(false);
 const toolsLink=ui(oldTools,'button','openWorkspace',both('Bütün alətlər','All tools'));
 toolsLink.onclick=launch.onclick;
 function refresh(){
  if(!simple){bakuView.update();return;}
  if(view==='analytics'){goals.append(goalCard);compareMonths();drawReport();}
  else if(goalCard.parentNode===goals)goalHome.after(goalCard);
  if(view==='intelligence'||view==='settings'||view==='analytics')$('pageTitle').textContent=view==='intelligence'?at('Köməkçi','Assistant'):view==='settings'?at('Profil','Profile'):at('Hesabat','Report');
  for(const b of primary.querySelectorAll('[data-go]'))b.setAttribute('aria-current',b.dataset.go===view?'page':'false');
  if(view==='settings')drawProfile();
  updateBalance();bakuView.update();recent();preview();compare();
 }
 function updateLabels(){
  alerts.setAttribute("aria-label",at("Bildirişlər","Alerts"));
  preferences.setAttribute('aria-label',at('Dil və görünüş','Language and appearance'));
  primary.setAttribute('aria-label',at('Əsas menyu','Main navigation'));
  prismDock.setAttribute('aria-label',primary.getAttribute('aria-label'));
  if(!simple){bakuView.update();return;}
  check.innerHTML=at('Yoxla','Review')+icon('arrow');
  $('quickInput').placeholder=at('Məsələn, kofe 4,50','e.g. coffee 4.50');
  refresh();
 }
 snSetLanguage=lang=>{oldLanguage(lang);updateLabels();};
 let owner=state;
 render=()=>{
  oldRender();
  if(owner!==state){owner=state;period='month';drill.close();$('vpItems').replaceChildren();$('vpMeta').textContent='';$('vpTitle').textContent='';categoryList.replaceChildren();$('vpSum').textContent='';$('vpCurve').replaceChildren();$('vpProfileInfo').querySelector('strong').textContent='';price.value='';amount.value=String(state.budget);$('dayError').textContent='';}
  refresh();
 };
 updateLabels();
 if(location.hash==='#tools')workspace(true);
})();
