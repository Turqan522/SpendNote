/* Aurora 5.3 — presentation-only navigation and one reusable local background video. */
const auroraGroups=[
 {name:'Gündəlik idarəetmə',keys:['dashboard','expenses','subscriptions','receipts'],tone:'mint'},
 {name:'Plan və qənaət',keys:['action','planner','life','habits'],tone:'gold'},
 {name:'Ağıllı analitika',keys:['intelligence','future','analytics'],tone:'blue'},
 {name:'Tənzimləmə',keys:['alerts','connect','settings'],tone:'violet'}
];
const auroraKey='spendnote.aurora.motion.v1';
let auroraMotion=true;
try{auroraMotion=localStorage.getItem(auroraKey)!=='off';}catch{}
const auroraMedia=window.matchMedia('(prefers-reduced-motion: reduce)');
const auroraAllowed=()=>auroraMotion&&!auroraMedia.matches;
const auroraVideo=document.createElement('video');
auroraVideo.id='auroraFilm';auroraVideo.className='aurora-film';auroraVideo.muted=true;auroraVideo.defaultMuted=true;auroraVideo.playsInline=true;auroraVideo.loop=true;auroraVideo.preload='none';auroraVideo.tabIndex=-1;auroraVideo.setAttribute('aria-hidden','true');auroraVideo.setAttribute('disablepictureinpicture','');auroraVideo.setAttribute('disableremoteplayback','');
const auroraScrim=document.createElement('div');auroraScrim.className='aurora-scrim';auroraScrim.setAttribute('aria-hidden','true');
let auroraHero=null,auroraInView=true,auroraFailed=false,auroraObserver=null,auroraLoaded=false;
function auroraVideoUpdate(){
 const allowed=auroraAllowed()&&!navigator.connection?.saveData&&!document.hidden&&auroraInView&&auroraHero&&!auroraHero.closest('.view')?.hidden&&!auroraFailed;
 if(!allowed){auroraVideo.pause();return;}
 if(!auroraLoaded){auroraVideo.src='./assets/aurora.webm';auroraLoaded=true;}
 auroraVideo.play().catch(()=>{/* Browser autoplay policy may leave a static background. */});
}
auroraVideo.addEventListener('error',()=>{auroraFailed=true;auroraVideo.hidden=true;auroraVideo.pause();});
const auroraToggle=document.createElement('button');auroraToggle.id='auroraMotionToggle';auroraToggle.type='button';auroraToggle.className='aurora-motion-toggle';
auroraToggle.innerHTML='<span class="aurora-motion-symbol" aria-hidden="true">Ⅱ</span><span class="aurora-motion-text">Animasiya</span>';
document.querySelector('.top-actions').insertBefore(auroraToggle,$('v3Theme'));
function auroraApplyMotion(){
 const enabled=auroraAllowed();document.documentElement.classList.toggle('aurora-still',!enabled);
 auroraToggle.setAttribute('aria-pressed',String(enabled));auroraToggle.setAttribute('aria-label',enabled?'Animasiyaları və fon videosunu dayandır':'Animasiyaları və fon videosunu aktiv et');
 auroraToggle.querySelector('.aurora-motion-symbol').textContent=enabled?'Ⅱ':'▶';
 auroraToggle.querySelector('.aurora-motion-text').textContent=enabled?'Animasiya':'Sakit rejim';
 auroraToggle.disabled=auroraMedia.matches;auroraToggle.title=auroraMedia.matches?'Cihazda azaldılmış hərəkət rejimi aktivdir.':enabled?'Animasiyaları dayandır':'Animasiyaları aktiv et';
 auroraVideoUpdate();
}
auroraToggle.addEventListener('click',()=>{if(auroraMedia.matches)return;auroraMotion=!auroraMotion;try{localStorage.setItem(auroraKey,auroraMotion?'on':'off');}catch{}auroraApplyMotion();});
if(auroraMedia.addEventListener)auroraMedia.addEventListener('change',auroraApplyMotion);else auroraMedia.addListener?.(auroraApplyMotion);
navigator.connection?.addEventListener?.('change',auroraVideoUpdate);
document.addEventListener('visibilitychange',auroraVideoUpdate);
const auroraTrail=document.createElement('div');auroraTrail.className='aurora-trail';auroraTrail.setAttribute('aria-label','Cari bölmə');$('pageTitle').insertAdjacentElement('afterend',auroraTrail);
document.querySelectorAll('.sn-nav-group-label').forEach((label,i)=>{const n=document.createElement('span');n.className='aurora-group-number';n.textContent=String(i+1).padStart(2,'0');label.prepend(n);});
for(const g of auroraGroups)for(const key of g.keys){const el=document.getElementById('view-'+key),hero=el?.querySelector(':scope > .hero');if(hero){hero.classList.add('aurora-hero');hero.dataset.auroraTone=g.tone;}}
const auroraFlow=document.createElement('div');auroraFlow.className='aurora-flow';auroraFlow.innerHTML='<div class="aurora-flow-head"><h2>Maliyyə iş axını</h2><small>3 mərhələ · mövcud alətlər</small></div><div class="aurora-flow-grid">'+[
 ['01','Qeyd et','Xərclər və əməliyyatlar','expenses'],['02','Planlaşdır','Gəlir, büdcə və hədəflər','planner'],['03','Optimallaşdır','Qənaət və geri ödənişlər','action']
].map(([n,title,description,go])=>'<button class="aurora-step" type="button" data-go="'+go+'"><span class="aurora-step-num">'+n+'</span><span><b>'+title+'</b><small>'+description+'</small></span><span class="aurora-step-arrow" aria-hidden="true">→</span></button>').join('')+'</div>';
document.querySelector('#view-dashboard > .hero').insertAdjacentElement('afterend',auroraFlow);
function auroraOutline(panel,key){
 const cards=[...panel.querySelectorAll(':scope > .card, :scope > .grid2 > .card, :scope > .sn-savings-viz > .card, :scope > .sn-dashboard-visuals > .card')].filter(el=>!el.hidden);
 const rows=cards.map(card=>({card,heading:card.querySelector(':scope > .card-title h2, :scope > .page-head h2, :scope > h2, :scope > h3')})).filter(x=>x.heading&&x.heading.textContent.trim());
 if(rows.length<3)return;
 const details=document.createElement('details');details.className='aurora-outline';
 const summary=document.createElement('summary');summary.textContent='Bu bölmədəki alətlər';const count=document.createElement('small');count.textContent=rows.length+' alət';summary.append(count);details.append(summary);
 const links=document.createElement('div');links.className='aurora-outline-links';
 rows.forEach(({card,heading},i)=>{
  if(!card.id)card.id='aurora-jump-'+key+'-'+(i+1);
  card.classList.add('aurora-jump-target');heading.tabIndex=-1;
  const btn=document.createElement('button');btn.type='button';btn.className='aurora-jump';btn.dataset.auroraJump=card.id;const n=document.createElement('span');n.textContent=String(i+1).padStart(2,'0');btn.append(n,document.createTextNode(heading.textContent.trim()));links.append(btn);
 });
 details.append(links);
 const anchor=panel.querySelector(':scope > .hero, :scope > .sn-tab-intro');
 if(anchor)anchor.insertAdjacentElement('afterend',details);else panel.prepend(details);
}
for(const g of auroraGroups)for(const key of g.keys)if(key!=='dashboard'&&key!=='action')auroraOutline(document.getElementById('view-'+key),key);
for(const [key] of v5Tabs){auroraOutline(document.getElementById('v5page-'+key),'lab-'+key);}
document.querySelectorAll('[data-v5-tab]').forEach((btn,i)=>{const n=document.createElement('span');n.className='aurora-tab-num';n.setAttribute('aria-hidden','true');n.textContent=String(i+1).padStart(2,'0');btn.prepend(n);});
document.addEventListener('click',e=>{
 const button=e.target.closest?.('[data-aurora-jump]');if(!button)return;
 const target=document.getElementById(button.dataset.auroraJump);if(!target||target.closest('[hidden]'))return;
 const heading=target.querySelector(':scope > .card-title h2, :scope > .page-head h2, :scope > h2, :scope > h3');
 heading?.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:auroraAllowed()?'smooth':'auto'});target.classList.remove('aurora-target-focus');if(auroraAllowed()){void target.offsetWidth;target.classList.add('aurora-target-focus');target.addEventListener('animationend',()=>target.classList.remove('aurora-target-focus'),{once:true});}
});
function auroraActivate(key){
 const el=document.getElementById('view-'+key);if(!el||el.hidden)return;
 const group=auroraGroups.find(g=>g.keys.includes(key)),nav=document.querySelector('[data-view="'+key+'"]');
 auroraTrail.replaceChildren();const category=document.createElement('span');category.textContent=group?.name||'SpendNote';const separator=document.createElement('span');separator.className='aurora-chevron';separator.textContent='›';separator.setAttribute('aria-hidden','true');const current=document.createElement('span');current.textContent=nav?.textContent.trim()||titles[key];auroraTrail.append(category,separator,current);
 if(auroraObserver)auroraObserver.disconnect();
 auroraVideo.pause();auroraHero=el.querySelector(':scope > .hero');auroraInView=true;
 if(auroraHero){auroraHero.prepend(auroraVideo,auroraScrim);if(typeof IntersectionObserver==='function'){auroraObserver=new IntersectionObserver(entries=>{for(const entry of entries){if(entry.target!==auroraHero)continue;auroraInView=entry.isIntersecting;auroraVideoUpdate();}},{threshold:.03});auroraObserver.observe(auroraHero);}}
 auroraVideoUpdate();
 if(auroraAllowed()){el.classList.remove('aurora-view-enter');void el.offsetWidth;el.classList.add('aurora-view-enter');if(key==='dashboard'){auroraFlow.classList.remove('aurora-view-reveal');void auroraFlow.offsetWidth;auroraFlow.classList.add('aurora-view-reveal');}}
}
const auroraPreviousGo=go;go=v=>{auroraPreviousGo(v);if(titles[v])auroraActivate(v);};
auroraApplyMotion();auroraActivate(view);
