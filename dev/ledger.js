/* History and recurring payments. Read the same records as the budget. */
var snLedger=(()=>{
 const active=()=>document.documentElement.classList.contains('day-simple');
 const many=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const ex=$('view-expenses'), sub=$('view-subscriptions');
 const search=$('searchExpense'), category=$('filterCategory'), period=$('filterMonth');
 let owner=state, scope='all', lastDay=today(), previousMode=active();
 // A coastal railway at sundown. Scenery is decorative and independent of amounts.
 function coast(){
  let seed=738;
  const pick=n=>{seed=Math.imul(1664525,seed)+1013904223>>>0;return seed% n};
  const towers=(x,y,count,fill)=>many(count,i=>{
   const h=6+pick(28),w=6+pick(10);
   return `<g transform="translate(${x+i*11} ${y-h})"><rect width="${w}" height="${h}" fill="${fill}"/><path stroke="#ffdb99" opacity=".8" stroke-dasharray="2 3" d="M2 4h${w-4}M2 9h${w-4}"/></g>`;
  });
  const panes=many(9,i=>`<rect x="${7+i*11}" y="4" width="8" height="6" rx="1" fill="${['#ffc684','#fff3b5','#8d6581','#ffe0a0'][i%4]}"/>`);
  return `<svg class="sl-rail" aria-hidden="true" viewBox="0 0 950 256" preserveAspectRatio="xMaxYMid slice">
   <defs>
    <linearGradient id="sl-sky" x2=".1" y2="1"><stop stop-color="#2c287d"/><stop offset=".33" stop-color="#a45dba"/><stop offset=".62" stop-color="#ff927e"/><stop offset=".76" stop-color="#ffcd89"/><stop offset="1" stop-color="#ff8da1"/></linearGradient>
    <linearGradient id="sl-water" x2="0" y2="1"><stop stop-color="#ffa496"/><stop offset=".46" stop-color="#b65f9c"/><stop offset="1" stop-color="#473a89"/></linearGradient>
    <radialGradient id="sl-sunset"><stop stop-color="#fffac3"/><stop offset=".32" stop-color="#ffb14a" stop-opacity=".86"/><stop offset="1" stop-color="#ff967a" stop-opacity="0"/></radialGradient>
    <linearGradient id="sl-arch" x2="0" y2="1"><stop stop-color="#211c4b"/><stop offset="1" stop-color="#392258"/></linearGradient>
    <g id="sl-car"><rect width="112" height="17" rx="3" fill="#1c1944"/><path d="M0 3Q0 0 3 0H110L112 2H0" fill="#ffc2a1"/><path stroke="#db6566" d="M0 12H112"/>${panes}<path d="M0 15h114" stroke="#1c1944" stroke-width="3"/></g>
    <g id="sl-tree"><path d="M0 0L-5 15L-2 14L-10 26L-6 25L-13 38L-8 37L-17 50H17L8 37L13 38L6 25L10 26L2 14L5 15Z"/><path d="M-1 48h2v9h-2Z"/></g>
   </defs>
   <rect width="950" height="256" fill="url(#sl-sky)"/>
   ${many(58,i=>`<circle cx="${300+pick(650)}" cy="${pick(80)}" r="${i%5?'.68':'1.2'}" fill="#fff1dc" opacity=".${4+pick(5)}"/>`)}
   <circle cx="791" cy="121" r="181" fill="url(#sl-sunset)"/>
   <g fill="none" stroke="#ffe0bf" opacity=".34"><circle cx="791" cy="121" r="70"/><circle cx="791" cy="121" r="94" stroke-dasharray="1 7"/></g>
   <circle cx="791" cy="121" r="52" fill="#fff6c4"/>
   <g class="sl-cloud" fill="#ffc597" opacity=".56">
    <path d="M484 63q56-2 71-13q16-10 43 5q12-3 20 3l76 3Z M580 80l79-4 18-5 20 1 23 5 54 2Z M891 50l36-8 28 5v5Z"/>
    <path d="M777 98l48-1 29-4 8-6 28-6 60 3v16Z M630 114l72-4 22-6 21 6 51 3Z"/>
   </g>
   <g stroke="#5a3662" stroke-width="1.7" fill="none" stroke-linecap="round"><path d="M691 53q6-1 9 4q1-5 7-8M713 44q4 0 6 3q1-4 6-6M720 60q4-1 7 3q0-4 4-5"/></g>
   <path fill="#c36891" d="M0 72L480 92l60 18 52-16 74 27 24-1 52 24 33 7 52-11 37-21 57-6 29-18V224H0Z"/>
   <path fill="#784581" d="M0 80l460 11 70 52 49 2 21-10 77 32 89 18 77-24 56-24 51-9v83H0Z"/>
   ${towers(553,187,19,'#82477d')}${towers(833,190,12,'#693873')}
   <path fill="#56316b" d="M400 92l90 38 56 9 75 39 60 9 34 3-280 20Z"/>
   <rect y="190" width="950" height="66" fill="url(#sl-water)"/>
   ${many(105,i=>`<path d="M${444+pick(506)} ${191+pick(63)}h${4+pick(49)}" stroke="${i%2?'#ffe3ba':'#583684'}" opacity=".38"/>`)}
   <g class="sl-spark" fill="none" stroke="#ffecad" stroke-linecap="round">${many(37,i=>`<path stroke-width="${i%3+1}" d="M${749+pick(52)} ${191+pick(64)}h${4+pick(51)}"/>`)}</g>
   <path d="M310 94L950 141M310 122L950 145" stroke="#362452" stroke-width=".9"/>
   ${many(6,i=>`<path d="M${356+i*123} 167v-61l9 6h-14" fill="none" stroke="#382657" stroke-width="2"/>`)}
   <g class="sl-train"><use href="#sl-car" x="361" y="141"/><use href="#sl-car" x="475" y="141"/><use href="#sl-car" x="589" y="141"/><path d="M702 142q19-1 31 13v3h-31Z" fill="#201b40"/><path d="M710 145l10 1 6 5h-17Z" fill="#ffe7ac"/><path d="M729 153l63-7v15Z" fill="#ffe2a0" opacity=".26"/><circle cx="730" cy="154" r="2.5" fill="#fff9ce"/></g>
   <path d="M0 159H950V174H0Z" fill="#231a46"/><path stroke="#ffbe7e" d="M0 161H950"/>
   ${many(10,i=>`<path fill="url(#sl-arch)" d="M${195+i*78} 172h78v94h-7v-51a32 32 0 0 0-64 0v51h-7Z"/>`)}
   <path d="M0 87L440 116l53 57 110 48 65 35H0ZM950 129l-47 28-32 55-69 44h148Z" fill="#221b4e"/>
   ${many(20,i=>`<use href="#sl-tree" transform="translate(${389+i*12} ${86+i*6-pick(26)}) scale(${1.6-i*.04})" fill="#221b4e"/>`)}
   ${many(12,i=>`<use href="#sl-tree" transform="translate(${863+i*9} ${167-i*7-pick(31)}) scale(${1+i*.12})" fill="#19183f"/>`)}
   <path d="M950 166l-53 33-32 36-39 21h124ZM0 120l415 39 122 67 98 30H0Z" fill="#161635"/>
  </svg>`;
 }
 // A floating paper desk calendar. Its date is the first upcoming payment in the strip.
 function orbit(){
  return `<svg class="sl-orbit" viewBox="0 0 300 220" aria-hidden="true">
   <defs>
    <linearGradient id="sl-sheet" x1="0" y1="0" x2=".7" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#b6d7ff"/></linearGradient>
    <linearGradient id="sl-binding" x2=".95" y2="1"><stop stop-color="#8cffe8"/><stop offset="1" stop-color="#11b8bd"/></linearGradient>
    <linearGradient id="sl-silver" x2="1" y2=".35"><stop stop-color="#96acf8"/><stop offset=".35" stop-color="white"/><stop offset=".75" stop-color="#8095e7"/><stop offset="1" stop-color="#dee9ff"/></linearGradient>
    <linearGradient id="sl-disc" x2=".3" y2="1"><stop stop-color="#c4a5ff"/><stop offset=".6" stop-color="#8059f0"/><stop offset="1" stop-color="#4c38c8"/></linearGradient>
    <radialGradient id="sl-aura"><stop stop-color="#62edff" stop-opacity=".7"/><stop offset="1" stop-color="#73b6ff" stop-opacity="0"/></radialGradient>
    <path id="sl-star" d="M0-7Q1-1 7 0Q1 1 0 7Q-1 1-7 0Q-1-1 0-7Z" fill="#defbff"/>
   </defs>
   <ellipse cx="156" cy="114" rx="144" ry="105" fill="url(#sl-aura)"/>
   <g transform="rotate(-22 150 106)" fill="none" stroke="#b7ecff">
    <ellipse cx="150" cy="110" rx="136" ry="63" opacity=".55"/><ellipse cx="150" cy="110" rx="157" ry="77" opacity=".44" stroke-dasharray="1 6" stroke-width="2.4"/>
    <circle cx="57" cy="64" r="4" fill="#fff"/><circle cx="246" cy="155" r="3" fill="#b0fff5"/>
   </g>
   <g class="sl-spark"><use href="#sl-star" x="217" y="28"/><use href="#sl-star" x="86" y="193"/><use href="#sl-star" x="82" y="49"/><use href="#sl-star" x="251" y="126"/></g>
   <g class="sl-float"><g transform="rotate(11 146 115) skewY(-3) translate(0 6)">
    <rect x="87" y="51" width="132" height="134" rx="24" fill="#565fc7"/>
    <rect x="85" y="49" width="131" height="132" rx="22" fill="#a1bbff" stroke="#dcdfff"/>
    <rect x="82" y="44" width="130" height="132" rx="22" fill="#718cda" stroke="#f5faff"/>
    <rect x="79" y="40" width="130" height="131" rx="21" fill="url(#sl-sheet)" stroke="#fff" stroke-width="1.8"/>
    <path d="M79 80V61Q79 40 100 40H188Q209 40 209 61V80Z" fill="url(#sl-binding)" stroke="#a4ffed"/>
    ${[108,179].map(x=>`<circle cx="${x}" cy="58" r="9" fill="#227997"/><rect x="${x-5}" y="26" width="11" height="36" rx="6" fill="url(#sl-silver)"/>`).join('')}
    <text id="slMonth" x="144" y="70" text-anchor="middle" font-size="16" font-weight="850" fill="#0d415c"></text>
    <text id="slDate" x="144" y="148" text-anchor="middle" font-size="70" letter-spacing="-3" font-weight="800" fill="#252365"></text>
   </g></g>
   <g class="sl-notes"><g transform="translate(42 138) rotate(-13)"><circle r="26" cy="3" fill="#372283"/><circle r="26" fill="url(#sl-disc)" stroke="#d9bcff"/><path fill="white" d="M-6-10L12-13V7A6 5 0 1 1 8 2V-6L-3-4V11A6 5 0 1 1-6 6Z"/></g>
   <g transform="translate(246 73) rotate(14)"><rect x="-24" y="-18" width="48" height="42" rx="14" fill="#ad4070"/><rect x="-24" y="-22" width="48" height="42" rx="14" fill="#ff847e" stroke="#ffdfbd"/><path d="M-5-10L10-1L-5 8Z" fill="#fff"/></g></g>
   <g transform="translate(211 173) rotate(-10)"><circle cy="3" r="23" fill="#19749a"/><circle r="23" fill="url(#sl-binding)" stroke="#9cfff7"/><path d="M-13-5Q0-16 13-5M-8 1Q0-6 8 1M-2 7Q0 5 2 7" stroke="white" fill="none" stroke-linecap="round" stroke-width="4"/></g>
  </svg>`;
 }
 const months=()=>at(['yan','fev','mar','apr','may','iyn','iyl','avq','sen','okt','noy','dek'],['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']);
 const short=iso=>Number(iso.slice(-2))+' '+months()[dateOf(iso).getMonth()]+(iso.slice(0,4)!==today().slice(0,4)?' '+iso.slice(0,4):'');
 const desc=iso=>iso===today()?at('Bu gün','Today'):iso===shiftDay(today(),-1)?at('Dünən','Yesterday'):short(iso);
 const banner=(key,art,extra='')=>`<section id="sl${key}" class="sl-banner"><div class="sl-intro">${art}
  <div class="sl-info"><span id="sl${key}Label"></span><strong id="sl${key}Sum"></strong><span id="sl${key}Meta"></span></div></div>${extra}</section>`;
 ex.prepend(document.createRange().createContextualFragment(banner('History',coast())));
 sub.prepend(document.createRange().createContextualFragment(banner('Bills',orbit(),`<div class="sl-days"><div><strong id="slDates"></strong><span id="slLegend"></span></div><div id="slGrid"></div></div>`)));
 const filter=search.parentElement;
 filter.insertAdjacentHTML('afterend','<div id="slStart"><p></p><button type="button" class="btn"></button></div>');
 $('slStart').querySelector('button').onclick=()=>{go('dashboard');$('quickInput').focus({preventScroll:true});$('dayEntry').scrollIntoView({block:'center'})};
 period.add(new Option('Son 7 gün','week'));period.add(new Option('Keçən ay','previous'));
 filter.insertAdjacentHTML('afterend','<div class="sl-bar" id="slTools"><button id="slSort" type="button"></button><button id="slReset" type="button"></button></div>');
 $('subRows').insertAdjacentHTML('beforebegin','<div id="slTabs"></div><div id="slResult" role="status"></div>');
 $('snSubVisual').parentElement.nextElementSibling?.classList.add('sl-legacy-note');
 $('snSubVisual').parentElement.insertAdjacentHTML('afterend','<p class="note" id="slHelp"></p>');
 $('expenseCount').setAttribute('role','status');
 const subNote=sub.querySelector('.grid2 .page-head p'),exNote=ex.querySelector('.card .page-head p');
 const original=[subNote.textContent,exNote.textContent,search.placeholder];
 let high=false;
 function clearSearch(){
  high=false;period.value='all';category.value='';search.value='';
 }
 function sync(){
  const mode=active();
  if(owner!==state||previousMode!==mode){
   scope='all';owner=state;previousMode=mode;clearSearch();
   ex.classList.remove('sl-new');sub.classList.remove('sl-new');
   for(const id of ['slHistorySum','slHistoryMeta','slBillsSum','slBillsMeta','slDate','slMonth','slResult','slTabs','slGrid'])$(id).replaceChildren();
  }
  if(lastDay!==today()){lastDay=today();scope='all'}
 }
 function labels(){
  const simple=active();
  period.querySelector('[value=week]').textContent=at('Son 7 gün','Last 7 days');
  period.querySelector('[value=previous]').textContent=at('Keçən ay','Last month');
  for(const option of [...period.options].slice(2))option.hidden=!simple;
  subNote.textContent=simple?at('Ödənişi etdikdən sonra qeyd et.','Log a payment after you pay it.'):snTr(original[0]);
  exNote.textContent=simple?at('CSV-yə yalnız görünən qeydlər düşür.','CSV includes only the results shown.'):snTr(original[1]);
  search.placeholder=simple?at('Ad, kateqoriya və ya məbləğ','Name, category or amount'):snTr(original[2]);
  search.setAttribute('aria-label',search.placeholder);
  period.setAttribute('aria-label',simple?at('Dövr','Date range'):at('Ay','Month'));
  $('slHelp').textContent=at('Təqvim hər abunəliyin növbəti tarixini göstərir. Gecikənlər 14 günlük cəmə daxil deyil. “Qeyd et” ödənişi xərc kimi saxlayır. Kartdan pul çıxılmır.','The calendar shows each subscription’s next date. Overdue items are separate from the 14-day total. Log records an expense. No money is taken from your card.');
  $('slReset').textContent=at('Təmizlə','Clear filters');
  $('slBillsLabel').textContent=at('Növbəti 14 gün','Next 14 days');
  $('slLegend').textContent=at('Ödəniş günü','Payment day');
 }
 // Use integer cents for an exact amount. Names can still include digits.
 function results(){
  const raw=search.value.trim(),q=normalize(raw),cat=category.value,t=today(),m=t.slice(0,7);
  const prev=shiftDay(m+'-01',-1).slice(0,7),week=shiftDay(t,-6);
  const amt=raw.match(/^(?:₼\s*)?(\d+(?:[.,]\d{1,2})?)\s*(?:₼|azn|manat)?$/iu);
  const amount=amt?cents(amt[1].replace(',','.')):null;
  const list=sorted(state.expenses).filter(x=>{
   if(cat&&cat!==x.category)return false;
   if(period.value==='week'&&(x.date<week||x.date>t))return false;
   if(period.value==='current'&&x.date.slice(0,7)!==m)return false;
   if(period.value==='previous'&&x.date.slice(0,7)!==prev)return false;
   if(amt)return amount===cents(x.amount);
   const c=CATS[x.category].name;
   return !q||normalize(x.name+' '+c+' '+snTr(c)).includes(q);
  });
  return high?list.sort((a,b)=>cents(b.amount)-cents(a.amount)):list;
 }
 function edits(x,kind){
  const label=kind==='exp'?at('Xərci','expense'):at('Abunəliyi','subscription');
  return ['edit','del'].map((op,i)=>{
   const action=at(label+(i?' sil':' düzəlt'),(i?'Delete ':'Edit ')+label);
   return `<button type="button" class="icon-btn" data-${op}-${kind}="${esc(x.id)}" aria-label="${action} · ${esc(x.name)}">${icon(i?'trash':'edit')}</button>`;
  }).join('');
 }
 function total(id,value){
  const el=$(id);el.textContent=value;
  el.classList.toggle('sl-wide',value.length>9&&value.length<=12);
  el.classList.toggle('sl-huge',value.length>12);
 }
 function expenses(){
  ex.classList.toggle('sl-new',!state.expenses.length);
  $('slStart').querySelector('p').textContent=at('İlk xərcini yaz. Məsələn, “Kofe 4 manat”.','Try a short entry like “Coffee 4 AZN”.');
  $('slStart').querySelector('button').textContent=at('İlk xərci əlavə et','Add first expense');
  const xs=results(), filtered=!!(search.value.trim()||category.value||period.value!=='all');
  const amt=money(sum(xs)), n=xs.length;
  $('slHistoryLabel').textContent=filtered?at('Seçilmiş xərclər','Matching expenses'):at('Ümumi xərc','Total spent');
  total('slHistorySum',amt);
  $('slHistoryMeta').textContent=n+at(' qeyd',' record'+(n===1?'':'s'))+'  ·  '+snTr(period.selectedOptions[0].textContent);
  $('slSort').innerHTML=`<svg width="16" height="16" stroke="currentColor" stroke-linecap="round" fill="none" stroke-width="1.7" viewBox="0 0 18 18" aria-hidden="true"><path d="M2 4h9M2 9h6M2 14h3M14 4v11l-3-3m3 3 3-3"/></svg>${at('Əvvəlcə böyük məbləğlər','Largest first')}`;
  $('slSort').setAttribute('aria-pressed',String(high));$('slReset').hidden=!filtered&&!high;
  $('csvBtn').disabled=!n;$('csvBtn').title=at('Nəticələri CSV kimi yüklə','Download results as CSV');
  const daily=new Map();
  if(!high)for(const x of xs)daily.set(x.date,(daily.get(x.date)||0)+cents(x.amount));
  $('expenseRows').innerHTML=xs.map((x,i)=>{
   const c=CATS[x.category],start=!high&&xs[i-1]?.date!==x.date;
   const head=start?`<div class="sl-group"><span>${desc(x.date)}${[today(),shiftDay(today(),-1)].includes(x.date)?' · '+short(x.date):''}</span><b>${money(daily.get(x.date)/100)}</b></div>`:'';
   return `${head}<div class="row"><div class="row-icon" style="background:${c.color}22">${c.emoji}</div><div class="row-main"><b title="${esc(x.name)}">${esc(x.name)}</b><small>${esc(snTr(c.name))}${high?' · '+short(x.date):''}</small></div><div class="row-amount">−${money(x.amount)}</div><div class="row-actions">${edits(x,'exp')}</div></div>`;
  }).join('')||empty(filtered?at('Uyğun xərc tapılmadı.','No matching expenses.'):at('Hələ xərc qeydi yoxdur.','No expenses yet.'));
  $('expenseCount').textContent=`${n}${at(' qeyd · Cəmi ',' records · Total ')}${amt}`;
 }
 $('slReset').onclick=()=>{clearSearch();expenses();search.focus()};
 $('slSort').onclick=()=>{high=!high;expenses()};
 function bill(x,paid){
  const date=paid?x.date:x.next,days=diff(date,today());
  const status=paid?at('Ödənilib','Paid'):days<0?at('Gecikib','Overdue'):days===0?at('Bu gün','Today'):days===1?at('Sabah','Tomorrow'):at(days+' gün sonra','In '+days+' days');
  const id=esc(x.id),name=esc(x.name);
  const tone=[...x.name].reduce((a,b)=>a+b.codePointAt(0),0)%5;
  const badge=esc(Array.from(x.name.trim())[0].toLocaleUpperCase(at('az','en')));
  return `<div class="row sl-bill" data-status="${paid?'paid':days<0?'late':days===0?'today':'soon'}">
   <div class="sl-mark sl-m${tone}" aria-hidden="true">${paid?icon('check'):badge}</div><div class="row-main"><b title="${name}">${name}</b>
   <small><em>${status}</em> · ${short(date)}</small></div>
   <div class="row-amount">${money(x.amount)}</div>
   ${paid?'':`<div class="row-actions"><button class="sl-pay" data-pay-sub="${id}" aria-label="${at('Ödənişi qeyd et','Log payment')} · ${name}">${at('Qeyd et','Log')}</button>${edits(x,'sub')}</div>`}</div>`;
 }
 function bills(){
  const t=today(),end=shiftDay(t,13),all=dueSubs();
  const upcoming=all.filter(x=>x.next>=t&&x.next<=end),late=all.filter(x=>x.next<t);
  const paid=sorted(state.expenses.filter(x=>x.subId&&x.period&&x.date.slice(0,7)===month()&&x.date<=t));
  sub.classList.toggle('sl-new',!all.length&&!paid.length);
  const byDate=new Map();
  for(const s of upcoming){if(!byDate.has(s.next))byDate.set(s.next,[]);byDate.get(s.next).push(s)}
  const tabs=[['all',at('Hamısı','All'),all],['soon',at('14 gün','14 days'),upcoming],['late',at('Gecikən','Overdue'),late],['paid',at('Ödənilib','Paid'),paid]];
  if(!all.length&&!paid.length)scope='all';
  const selected=byDate.get(scope),chosen=tabs.find(([key])=>key===scope);
  if(!selected&&!chosen)scope='all';
  const list=selected||chosen?.[2]||all;
  const first=selected?.[0]||upcoming[0];
  total('slBillsSum',money(sum(upcoming)));
  $('slBillsMeta').textContent=!all.length&&!paid.length?at('İlk abunəliyini əlavə et','Add your first subscription'):selected?short(scope)+' · '+money(sum(selected)):upcoming.length?at(upcoming.length+' ödəniş',upcoming.length+' payment'+(upcoming.length===1?'':'s'))+' · '+at('ilk ','first ')+short(upcoming[0].next):at('Planlı ödəniş yoxdur','No payments scheduled');
  $('slMonth').textContent=first?months()[dateOf(first.next).getMonth()].toLocaleUpperCase(at('az','en')):'';
  $('slDate').textContent=first?Number(first.next.slice(-2)):!all.length&&!paid.length?'+':'✓';
  $('slDates').textContent=short(t)+' – '+short(end);
  const weeks=at(['B','B.e.','Ç.a.','Ç','C.a.','C','Ş'],['Su','Mo','Tu','We','Th','Fr','Sa']);
  $('slGrid').innerHTML=many(14,i=>{
   const day=shiftDay(t,i),due=byDate.get(day),d=dateOf(day);
   const label=short(day)+' · '+(due?money(sum(due)):at('Ödəniş yoxdur','No payments'));
   return `<button type="button" data-day="${day}" ${!i?'aria-current="date"':''} ${due?'':'disabled'} aria-pressed="${scope===day}" title="${label}" aria-label="${label}"><small>${weeks[d.getDay()]}</small>${d.getDate()}<i></i></button>`;
  });
  $('slTabs').innerHTML=tabs.map(([key,title,xs])=>`<button type="button" data-scope="${key}" aria-pressed="${scope===key}">${title}${key==='late'&&xs.length?' · '+xs.length:''}</button>`).join('');
  const caption=selected?short(scope):scope==='paid'?at('Bu ay ödənilib','Paid this month'):chosen?.[1];
  $('slTabs').classList.toggle('sl-overdue',late.length>0);
  $('slResult').hidden=scope==='all';
  $('slResult').textContent=caption+' · '+money(sum(list));
  $('subRows').innerHTML=list.map(x=>bill(x,scope==='paid')).join('')||empty(scope==='paid'?at('Bu ay ödəniş qeyd edilməyib.','No payments logged this month.'):scope==='late'?at('Gecikən ödəniş yoxdur.','No overdue payments.'):scope==='soon'?at('14 gün ərzində ödəniş yoxdur.','No payments in the next 14 days.'):at('İlk abunəliyini əlavə et.','Add your first subscription.'));
 }
 for(const id of ['slGrid','slTabs'])$(id).onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  const value=b.dataset.day||b.dataset.scope;
  scope=value===scope?'all':value;bills();
  $(id).querySelector(`[${b.dataset.day?'data-day':'data-scope'}="${value}"]`)?.focus({preventScroll:true});
 };
 const language=snSetLanguage;
 snSetLanguage=lang=>{
  language(lang);labels();
  if(active()&&view==='expenses')expenses();
  if(active()&&view==='subscriptions')bills();
 };
 labels();
 return {active,expenses,bills,results,prepare(){
  const changed=previousMode!==active();sync();
  if(changed){labels();$('csvBtn').disabled=false;$('csvBtn').title=''}
 }};
})();
