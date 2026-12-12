/* Prism 5.5: UI-only refinements. No financial state writes. */
const prismInfo={
 dashboard:['home','İcmal','Büdcə, son əməliyyatlar, xərc ritmi'],
 expenses:['list','Xərclər','Əməliyyatlar, axtarış, CSV'],
 subscriptions:['repeat','Abunəliklər','Təkrarlanan ödənişlər'],
 receipts:['list','Çeklər','OCR, fiskal ID, məhsul tarixçəsi'],
 action:['wallet','Qənaət Lab','ƏDV, keşbek, inflyasiya, maaş, stress test, səbət, taksit'],
 planner:['chart','Planlayıcı','Gəlir, büdcə, yığım hədəfləri'],
 life:['wallet','Həyat planı','Borc, ehtiyat, ailə, bölüşdürmə'],
 habits:['spark','Vərdişlər','Spending DNA, anomaliya, qənaət'],
 intelligence:['spark','AI Copilot','Sual-cavab, maliyyə analizi'],
 future:['chart','AI Gələcək','Digital Twin, proqnoz, simulyasiya'],
 analytics:['chart','Analitika','Kateqoriyalar, qrafiklər, statistika'],
 alerts:['bell','Bildirişlər','Xəbərdarlıqlar, xatırlatmalar'],
 connect:['repeat','Bağlantılar','Backup, sinxronizasiya, Telegram'],
 settings:['settings','Ayarlar','Büdcə limiti, məxfilik, seçimlər']
};
const prismIcon=name=>'<svg class="icon" aria-hidden="true"><use href="#i-'+name+'"/></svg>';
const prismSearchIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/></svg>';
const prismFind=document.createElement('button');prismFind.type='button';prismFind.className='prism-find';prismFind.id='prismFind';prismFind.setAttribute('aria-label','Maliyyə alətlərini axtar');prismFind.innerHTML=prismSearchIcon+'<span>Alət tap</span><kbd>Ctrl K</kbd>';document.querySelector('.top-actions').insertBefore(prismFind,$('auroraMotionToggle'));
const prismDialog=document.createElement('dialog');prismDialog.id='prismDialog';prismDialog.className='prism-search';prismDialog.setAttribute('aria-labelledby','prismTitle');
prismDialog.innerHTML='<div class="prism-search-header"><h2 id="prismTitle">Maliyyə alətlərini tap</h2><button class="icon-btn" type="button" id="prismClose" aria-label="Bağla">'+prismIcon('close')+'</button></div><label class="prism-search-field">'+prismSearchIcon+'<span class="sr-only">Alət adı</span><input id="prismQuery" type="search" autocomplete="off" placeholder="Məsələn, ƏDV, taksit, proqnoz"></label><div id="prismList" class="prism-search-list"></div><div class="prism-search-footer">↑ ↓ Seç · Enter Aç · Esc Bağla</div>';document.body.append(prismDialog);
const prismFold=s=>String(s).toLocaleLowerCase('az').normalize('NFD').replace(/\p{M}/gu,'').replace(/ı/g,'i').replace(/ə/g,'e');
let prismRows=[],prismIndex=0,prismReturn=null;
function prismSearch(){
 const q=prismFold($('prismQuery').value.trim()),words=q.split(/\s+/).filter(Boolean);prismRows=[];prismIndex=0;
 const list=$('prismList');list.replaceChildren();
 for(const group of auroraGroups){const keys=group.keys.filter(key=>words.every(word=>prismFold(prismInfo[key].join(' ')+' '+group.name).includes(word)));if(!keys.length)continue;const label=document.createElement('div');label.className='prism-search-group';label.textContent=group.name;list.append(label);
 for(const key of keys){const [icon,name,desc]=prismInfo[key],b=document.createElement('button');b.type='button';b.className='prism-search-row';b.dataset.prismRoute=key;b.innerHTML='<span class="prism-search-icon">'+prismIcon(icon)+'</span><span><b>'+esc(name)+'</b><small>'+esc(desc)+'</small></span><span class="prism-search-arrow" aria-hidden="true">→</span>';b.onclick=()=>prismOpenRoute(key);prismRows.push(b);list.append(b);}}
 if(!prismRows.length){const p=document.createElement('p');p.className='prism-search-empty';p.textContent='Uyğun alət tapılmadı. Başqa ifadə yaz.';list.append(p);}else prismRows[0].classList.add('prism-current');
}
function prismOpenRoute(key){prismDialog.close();go(key);const heading=$('pageTitle');heading.tabIndex=-1;heading.focus({preventScroll:true});}
function prismOpenSearch(){if(prismDialog.open||document.querySelector('dialog[open]'))return;prismReturn=document.activeElement;$('prismQuery').value='';prismSearch();prismDialog.showModal();$('prismQuery').focus();}
prismFind.onclick=prismOpenSearch;$('prismClose').onclick=()=>prismDialog.close();$('prismQuery').oninput=prismSearch;
prismDialog.addEventListener('close',()=>{if(prismReturn?.isConnected&&document.activeElement===document.body)prismReturn.focus({preventScroll:true});});
prismDialog.addEventListener('keydown',e=>{if(!prismRows.length)return;if(e.target===$('prismQuery')&&['ArrowDown','ArrowUp','Enter'].includes(e.key)){e.preventDefault();if(e.key==='Enter'){prismRows[prismIndex]?.click();return;}prismIndex=(prismIndex+(e.key==='ArrowDown'?1:-1)+prismRows.length)%prismRows.length;prismRows.forEach((b,i)=>b.classList.toggle('prism-current',i===prismIndex));prismRows[prismIndex].scrollIntoView({block:'nearest'});}});
document.addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'&&!e.altKey&&!document.querySelector('dialog[open]')){e.preventDefault();prismOpenSearch();}});
const prismDock=document.createElement('nav');prismDock.className='prism-dock';prismDock.setAttribute('aria-label','Mobil sürətli naviqasiya');prismDock.innerHTML=[['dashboard','home','İcmal'],['expenses','list','Xərclər'],['add','plus','Yeni xərc'],['action','wallet','Qənaət'],['more','spark','Alətlər']].map(([key,icon,label])=>'<button type="button" data-prism-dock="'+key+'" '+(key==='add'?'class="prism-add"':'')+'>'+prismIcon(icon)+'<span>'+label+'</span></button>').join('');document.body.append(prismDock);
prismDock.addEventListener('click',e=>{const b=e.target.closest('[data-prism-dock]');if(!b)return;const key=b.dataset.prismDock;if(key==='add')$('newExpense').click();else if(key==='more')prismOpenSearch();else if(view!==key)go(key);});
function prismDockState(key){prismDock.querySelectorAll('button').forEach(b=>b.setAttribute('aria-current',b.dataset.prismDock===key?'page':'false'));}
for(const hero of document.querySelectorAll('.aurora-hero')){const light=document.createElement('div');light.className='prism-light';light.setAttribute('aria-hidden','true');const paths=Array.from({length:5},(_,i)=>'<path class="prism-ribbon" style="--prism-delay:'+(i*110)+'ms" d="M0 '+(210+i*16)+' C300 '+(220-i*11)+' 410 '+(30+i*20)+' 665 '+(110+i*18)+' S900 '+(12+i*13)+' 1200 '+(76+i*13)+'"/>').join('');light.innerHTML='<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" focusable="false">'+paths+'<path class="prism-beam" d="M0 242 C300 210 410 70 665 146 S900 38 1200 102"/></svg>';hero.prepend(light);}
const prismDashboard=$('view-dashboard');const prismCharts=prismDashboard.querySelector('.sn-dashboard-visuals');if(prismCharts)prismCharts.insertAdjacentElement('afterend',auroraFlow);
const prismProgress=document.createElement('div');prismProgress.className='prism-progress';prismProgress.setAttribute('aria-hidden','true');document.body.append(prismProgress);
let prismScrollPending=false;function prismProgressUpdate(){if(prismScrollPending)return;prismScrollPending=true;requestAnimationFrame(()=>{prismScrollPending=false;const max=document.documentElement.scrollHeight-window.innerHeight;prismProgress.style.transform='scaleX('+(max>0?Math.max(0,Math.min(1,window.scrollY/max)):0)+')';});}
window.addEventListener('scroll',prismProgressUpdate,{passive:true});window.addEventListener('resize',prismProgressUpdate,{passive:true});
const prismKpis=new Map();function prismKpiFeedback(){for(const id of ['stats','v3Overview','v5Overview']){const el=$(id);if(!el)continue;const cards=[...el.querySelectorAll(':scope > .card')];const visible=!!el.getClientRects().length;cards.forEach((card,i)=>{const key=id+':'+i,val=card.textContent.trim();if(visible&&prismKpis.has(key)&&prismKpis.get(key)!==val&&auroraAllowed())snStudioRestart(card,'prism-kpi-update');prismKpis.set(key,val);});}}
const prismPrevRender=render;render=()=>{prismPrevRender();prismKpiFeedback();prismProgressUpdate();};
const prismPrevGo=go;go=v=>{prismPrevGo(v);if(!titles[v])return;prismDockState(v);prismProgressUpdate();const el=$('view-'+v);if(auroraAllowed())snStudioRestart(el,'prism-enter');};
prismDockState(view);prismProgressUpdate();
