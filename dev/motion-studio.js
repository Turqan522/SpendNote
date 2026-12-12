/* SpendNote Motion Studio — authored SVG illustrations and UI-only interactions. */
const snStudioMeta={
 dashboard:['İcmal','Maliyyə ritminə nəzarət','wallet'],
 expenses:['XƏRC TARİXÇƏSİ','Hər əməliyyatın öz yeri var.','Xərclərini nəzərdən keçir, axtar və düzəlt.'],
 subscriptions:['ABUNƏLİK NƏZARƏTİ','Müntəzəm ödənişlər, aydın görünüş.','Abunəlik tarixləri və aylıq öhdəliklər.'],
 analytics:['FINANCIAL ANALYTICS','Rəqəmlərin arxasındakı mənzərə.','Qeyd olunan xərc bölgüsü və statistik proqnoz.'],
 alerts:['PAYMENT RADAR','Vacib siqnalları nəzərdən keçir.','Limit, ödəniş və büdcə xəbərdarlıqları.'],
 settings:['PREFERENCES','SpendNote-u özünə uyğunlaşdır.','Büdcə, məlumat və bildiriş seçimləri.']
};
function snStudioArt(key){
 const line=(d,cls='sn-art-line',delay=0)=>'<path class="'+cls+' sn-art-draw" style="--sn-delay:'+delay+'ms" d="'+d+'"/>';
 const rect=(x,y,w,h,rx=7,cls='sn-art-panel')=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" class="'+cls+'"/>';
 const circle=(x,y,r,cls='sn-art-line')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+cls+'"/>';
 const label=(x,y,s,cls='sn-art-small')=>'<text x="'+x+'" y="'+y+'" class="'+cls+'">'+esc(s)+'</text>';
 const bars=(xs,y=118)=>xs.map(([x,w,h,cls],i)=>'<rect class="sn-art-bar '+(cls||'sn-art-mint-fill')+'" style="--sn-delay:'+(180+i*65)+'ms" x="'+x+'" y="'+(y-h)+'" width="'+w+'" height="'+h+'" rx="3"/>').join('');
 const float=(s,d=0)=>'<g class="sn-art-float" style="--sn-delay:'+d+'ms">'+s+'</g>';
 const orbit='<g class="sn-art-orbit"><ellipse cx="140" cy="80" rx="115" ry="55" transform="rotate(-19 140 80)" class="sn-art-grid"/><ellipse cx="140" cy="80" rx="111" ry="65" transform="rotate(24 140 80)" class="sn-art-grid"/><circle cx="37" cy="107" r="3" class="sn-art-mint-fill sn-art-glow"/><circle cx="244" cy="43" r="3" class="sn-art-blue-fill"/></g>';
 const shell=rect(61,27,158,111,15,'sn-art-shell');
 const header=label(76,44,'SPENDNOTE')+line('M76 51H204','sn-art-muted');
 let scene='';
 switch(key){
 case 'expenses':
  scene=float(shell+header+[[67,'#a7f4c9'],[88,'#a3bef4'],[109,'#f1ce9d']].map(([y,c],i)=>'<g class="sn-art-float" style="--sn-delay:'+(120+i*90)+'ms"><rect x="76" y="'+(y-7)+'" width="13" height="13" rx="4" fill="'+c+'"/>'+line('M97 '+(y-2)+'H147 M97 '+(y+3)+'H128','sn-art-muted')+line('M171 '+y+'H203','sn-art-line')+'</g>').join(''))+float(rect(29,95,45,32,9,'sn-art-shell')+line('M41 111h20m-10-10v20'),180);break;
 case 'subscriptions':
  scene=float(shell+header+circle(140,91,30,'sn-art-muted')+line('M140 61A30 30 0 1 1 111 98l-5-12m5 12 12-3','sn-art-line',150)+line('M140 91V74m0 17 12 8','sn-art-blue',300))+float(rect(181,101,65,33,9,'sn-art-shell')+label(191,115,'AYLIQ')+line('M192 123h42','sn-art-gold'),220);break;
 case 'analytics':
  scene=float(shell+header+line('M76 118H205M76 61V118','sn-art-muted')+bars([[84,12,24],[104,12,44,'sn-art-blue-fill'],[124,12,33],[144,12,58],[164,12,49,'sn-art-blue-fill'],[184,12,68]])+line('M90 86L110 70L130 79L150 49L170 61L190 44','sn-art-gold',350));break;
 case 'intelligence':
  scene=float(shell+header+rect(79,59,122,61,11,'sn-art-panel')+circle(140,89,17,'sn-art-line')+circle(140,89,5,'sn-art-blue-fill')+line('M140 72V60M140 106V118M123 89H98M157 89H182M128 77L113 66M152 101L167 112','sn-art-blue',120)+circle(98,89,3,'sn-art-mint-fill')+circle(182,89,3,'sn-art-mint-fill'))+float(rect(24,55,56,30,9,'sn-art-shell')+label(37,73,'NLP'),220)+float(rect(197,98,58,30,9,'sn-art-shell')+label(208,116,'AI'),330);break;
 case 'planner':
  scene=float(shell+header+rect(78,60,76,64,9,'sn-art-panel')+line('M78 76h76M94 56v12M137 56v12','sn-art-blue')+Array.from({length:12},(_,i)=>'<rect x="'+(88+i%4*15)+'" y="'+(83+Math.floor(i/4)*12)+'" width="8" height="7" rx="2" class="'+(i===6?'sn-art-mint-fill':'sn-art-ghost')+'"/>').join('')+circle(182,90,24,'sn-art-muted')+line('M182 66A24 24 0 1 1 159 96','sn-art-line',270)+line('M174 90l6 6 11-13','sn-art-gold',400));break;
 case 'future':
  scene=float(shell+header+line('M77 121H204M77 65V121','sn-art-muted')+line('M77 103L97 83L118 91L140 69L161 77L183 52L204 60','sn-art-line',180)+line('M77 103L97 91L118 105L140 87L161 105L183 82L204 93','sn-art-gold',380)+line('M140 60V123','sn-art-muted')+circle(204,60,3,'sn-art-mint-fill')+circle(204,93,3,'sn-art-gold-fill'))+float(rect(24,91,58,31,8,'sn-art-shell')+label(36,110,'90 GÜN'),220);break;
 case 'habits':
  scene=float(shell+header+line('M86 64C125 64 105 114 140 114S157 64 194 64','sn-art-line',100)+line('M86 114C125 114 105 64 140 64S157 114 194 114','sn-art-blue',260)+[96,111,126,154,169,184].map((x,i)=>line('M'+x+' '+(i<3?70+i*7:84-(i-3)*7)+'V'+(i<3?108-i*7:94+(i-3)*7),'sn-art-muted',i*80)).join(''))+float(rect(188,101,56,30,8,'sn-art-shell')+label(202,119,'DNA'),260);break;
 case 'receipts':
  scene=float(rect(74,23,132,118,13,'sn-art-shell')+'<path d="M99 34H181V128l-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5-8-5-8 5Z" fill="#d9f6e9" fill-opacity=".93"/>'+[52,65,79,92,106].map((y,i)=>'<path d="M110 '+y+'H'+(i%2?153:164)+' M169 '+y+'H174" stroke="#347365" stroke-width="3" stroke-linecap="round"/>').join('')+'<g class="sn-art-scan"><rect x="88" y="72" width="104" height="14" rx="4" fill="#90f1c6" opacity=".23"/><path d="M88 79H192" stroke="#b9ffda" stroke-width="2.5"/></g>'+line('M88 49V39H99M181 39H192V49M88 113V123H99M181 123H192V113','sn-art-line',100))+float(rect(193,95,52,33,8,'sn-art-shell')+label(209,115,'OCR'),200);break;
 case 'life':
  scene=float(shell+header+line('M85 84L114 62 143 84V119H85Z M108 119V97H123V119','sn-art-line',120)+circle(173,92,23,'sn-art-muted')+line('M173 69A23 23 0 1 1 150 92','sn-art-gold',280)+line('M166 92l5 5 10-12','sn-art-line',400));break;
 case 'connect':
  scene=float(shell+header+rect(99,59,36,63,8,'sn-art-panel')+line('M108 65H126M112 115H123','sn-art-muted')+rect(153,72,40,38,9,'sn-art-panel')+line('M162 72V66A11 11 0 0 1 184 66V72','sn-art-line')+circle(173,89,4,'sn-art-mint-fill')+line('M173 93v8','sn-art-line')+line('M136 90H150','sn-art-blue',300));break;
 case 'action':
  scene=float(shell+header+circle(113,91,27,'sn-art-muted')+line('M113 64A27 27 0 1 1 88 103','sn-art-line',180)+line('M103 92l7 7 15-18','sn-art-line',310)+bars([[159,9,19,'sn-art-blue-fill'],[174,9,34],[189,9,48,'sn-art-gold-fill']],118))+float(rect(25,88,53,34,9,'sn-art-shell')+label(37,109,'ƏDV'),200)+float(rect(204,56,48,33,9,'sn-art-shell')+label(217,76,'₼','sn-art-label'),340);break;
 case 'alerts':
  scene=float(shell+header+line('M122 103h36l-5-9V79a13 13 0 0 0-26 0v15l-5 9m12 5q6 8 12 0','sn-art-line',140)+circle(164,72,5,'sn-art-gold-fill')+line('M108 73l-8-6M172 73l8-6','sn-art-blue',300))+float(rect(188,96,57,30,8,'sn-art-shell')+label(202,114,'RADAR'),260);break;
 case 'settings':
  scene=float(shell+header+line('M81 68H200M81 91H200M81 114H200','sn-art-muted')+circle(109,68,7,'sn-art-mint-fill')+circle(171,91,7,'sn-art-blue-fill')+circle(135,114,7,'sn-art-gold-fill')+line('M81 68H109M81 91H171M81 114H135','sn-art-line',150));break;
 default:scene=float(shell+header+bars([[87,15,23],[112,15,43],[137,15,30],[162,15,56],[187,15,68]],120));
 }
 return '<figure class="sn-studio-scene"><svg aria-hidden="true" focusable="false" viewBox="0 0 280 160" xmlns="http://www.w3.org/2000/svg">'+orbit+scene+'</svg><figcaption aria-hidden="true">İllüstrativ vizual</figcaption><button class="sn-motion-replay" type="button" data-sn-replay aria-label="İllüstrasiya animasiyasını təkrarla" title="Animasiyanı təkrarla"><svg class="icon" aria-hidden="true"><use href="#i-repeat"/></svg></button></figure>';
}
const snStudioTabMeta={recover:['wallet','Geri ödənişlər və qənaət','Alınan, gözlənilən və potensial məbləğləri ayrı nəzərdən keçir.'],runway:['chart','Maaş və maliyyə riski','Növbəti gəlirədək büdcəni və alternativ ssenariləri müqayisə et.'],shop:['list','Alış-veriş və qiymətlər','Səbətin dəyərini, qiymət dəyişmələrini və komissiyaları nəzərdən keçir.'],inbox:['list','Maliyyə qeydləri','Namizədləri yoxla, əlaqələndir və yalnız təsdiqdən sonra saxla.'],plan:['wallet','Həyat planları','Taksitlər, ailə planları, aktivlər və qarşıdakı tarixlər.'],trust:['spark','AI nəticələri və məxfilik','Proqnozların dəqiqliyini, fərziyyələri və məlumat idarəetməsini yoxla.']};
function snStudioPrepare(){
 for(const viewEl of document.querySelectorAll('.view')){
  const key=viewEl.id.slice(5);
  if(key==='dashboard'){
   const scene=viewEl.querySelector('.sn-motion');
   if(scene){scene.removeAttribute('aria-hidden');scene.querySelector('svg')?.setAttribute('aria-hidden','true');scene.insertAdjacentHTML('beforeend','<button class="sn-motion-replay" type="button" data-sn-replay aria-label="Ana illüstrasiyanın animasiyasını təkrarla" title="Animasiyanı təkrarla"><svg class="icon" aria-hidden="true"><use href="#i-repeat"/></svg></button>');}
   continue;
  }
  let hero=viewEl.querySelector(':scope > .hero');
  if(!hero){
   const info=snStudioMeta[key];if(!info)continue;
   hero=document.createElement('div');hero.className='hero sn-compact';
   hero.innerHTML='<div class="eyebrow">✦ '+esc(info[0])+'</div><h2>'+esc(info[1])+'</h2><p>'+esc(info[2])+'</p>';
   viewEl.insertBefore(hero,viewEl.firstChild);
  }
  hero.classList.add('sn-studio-hero');const copy=document.createElement('div');copy.className='sn-studio-copy';
  while(hero.firstChild)copy.appendChild(hero.firstChild);hero.appendChild(copy);hero.insertAdjacentHTML('beforeend',snStudioArt(key));
 }
 for(const [key,[iconName,title,desc]] of Object.entries(snStudioTabMeta)){const panel=document.getElementById('v5page-'+key);if(panel)panel.insertAdjacentHTML('afterbegin','<div class="sn-tab-intro"><span class="sn-tab-icon" aria-hidden="true"><svg class="icon"><use href="#i-'+iconName+'"/></svg></span><div><h3>'+esc(title)+'</h3><p>'+esc(desc)+'</p></div></div>');}
 const icons=['wallet','chart','spark'];document.querySelectorAll('.sn-shortcuts .ai-banner').forEach((x,i)=>{const first=x.firstElementChild;if(first)first.insertAdjacentHTML('afterbegin','<span class="sn-shortcut-art" aria-hidden="true"><svg class="icon"><use href="#i-'+icons[i]+'"/></svg></span>');});
}
const snStudioReduced=()=>typeof window.matchMedia==='function'&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
function snStudioRestart(el,cls){if(!el||snStudioReduced())return;el.classList.remove(cls);void el.offsetWidth;el.classList.add(cls);}
let snStudioObserver=null;
function snStudioActivate(el){
 if(!el||el.hidden||snStudioReduced())return;
 if(snStudioObserver)snStudioObserver.disconnect();
 snStudioRestart(el,'sn-motion-active');
 const cards=[...el.querySelectorAll(':scope > .card, :scope > .grid2 > .card, :scope > .stats > .card, :scope > .v3kpis > .card, :scope > .sn-dashboard-visuals > .card, :scope > .sn-shortcuts > .card')];
 if(typeof IntersectionObserver==='function'){
  snStudioObserver=new IntersectionObserver(entries=>{let delay=0;for(const entry of entries){if(!entry.isIntersecting)continue;const node=entry.target;node.style.setProperty('--sn-delay',Math.min(delay,180)+'ms');snStudioRestart(node,'sn-studio-reveal');snStudioObserver.unobserve(node);delay+=45;}},{threshold:.09});
  for(const card of cards){card.classList.remove('sn-studio-reveal');snStudioObserver.observe(card);}
 }else cards.slice(0,6).forEach((node,i)=>{node.style.setProperty('--sn-delay',i*35+'ms');snStudioRestart(node,'sn-studio-reveal');});
}
function snStudioReplay(button){
 const el=button.closest('.view');if(!el||snStudioReduced())return;
 if(el.id==='view-dashboard'){const scene=el.querySelector('.sn-motion');if(!scene)return;snStudioRestart(scene,'sn-replaying');}
 else snStudioRestart(el,'sn-motion-active');
}
function snStudioWatch(){
 if(typeof MutationObserver!=='function')return;
 const ids=['v5RunResult','v5AllocResult','v5RescueResult','v5StressResult','v5ImpactResult','v5BasketResult','v5InstallResult','v4TwinResult','scenarioResult','v4ReceiptPreview','v5GroupPreview'];
 for(const id of ids){const el=document.getElementById(id);if(!el)continue;const observer=new MutationObserver(()=>{if(el.getClientRects().length&&el.textContent.trim())snStudioRestart(el,'sn-studio-result');});observer.observe(el,{childList:true,subtree:false});}
 const chat=$('chatLog');new MutationObserver(records=>{if(!chat.getClientRects().length)return;for(const r of records)for(const node of r.addedNodes)if(node.nodeType===1&&node.classList.contains('chat-msg'))snStudioRestart(node,'sn-studio-chat');}).observe(chat,{childList:true});
 const toastEl=$('toast');if(toastEl)new MutationObserver(()=>{if(toastEl.classList.contains('show'))snStudioRestart(toastEl,'sn-studio-success');}).observe(toastEl,{childList:true});
}
const snStudioTip=document.createElement('div');snStudioTip.className='sn-chart-tip';snStudioTip.id='snChartTip';snStudioTip.hidden=true;snStudioTip.setAttribute('aria-hidden','true');document.body.appendChild(snStudioTip);
let snStudioPoint=null;
function snStudioHideTip(){if(snStudioPoint){snStudioPoint.classList.remove('sn-chart-selected');snStudioPoint.closest('svg')?.classList.remove('sn-chart-inspecting');}snStudioPoint=null;snStudioTip.hidden=true;}
function snStudioShowTip(point,event){
 const content=point.getAttribute('aria-label')||point.querySelector('title')?.textContent;if(!content)return;
 if(snStudioPoint!==point)snStudioHideTip();snStudioPoint=point;point.classList.add('sn-chart-selected');point.closest('svg')?.classList.add('sn-chart-inspecting');
 snStudioTip.textContent=content;snStudioTip.hidden=false;
 const box=point.getBoundingClientRect(),x=event&&typeof event.clientX==='number'?event.clientX:box.left+box.width/2,y=event&&typeof event.clientY==='number'?event.clientY:box.top;
 const w=snStudioTip.offsetWidth,h=snStudioTip.offsetHeight;
 snStudioTip.style.left=Math.max(8,Math.min(window.innerWidth-w-8,x+12))+'px';
 snStudioTip.style.top=Math.max(8,Math.min(window.innerHeight-h-8,y-h-12>=8?y-h-12:y+15))+'px';
}
function snStudioFindPoint(e){return e.target?.closest?.('.sn-chart-svg .sn-point')||null;}
document.addEventListener('pointerover',e=>{const point=snStudioFindPoint(e);if(point&&e.pointerType!=='touch')snStudioShowTip(point,e);});
document.addEventListener('pointerout',e=>{const point=snStudioFindPoint(e);if(point&&point===snStudioPoint&&!point.contains(e.relatedTarget)&&document.activeElement!==point)snStudioHideTip();});
document.addEventListener('focusin',e=>{const p=snStudioFindPoint(e);if(p)snStudioShowTip(p);else if(snStudioPoint)snStudioHideTip();});
document.addEventListener('focusout',e=>{const p=snStudioFindPoint(e);if(p&&p===snStudioPoint)snStudioHideTip();});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){snStudioHideTip();return;}const p=snStudioFindPoint(e);if(!p||!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;const points=[...p.closest('svg').querySelectorAll('.sn-point')],i=points.indexOf(p),next=e.key==='Home'?0:e.key==='End'?points.length-1:Math.max(0,Math.min(points.length-1,i+(e.key==='ArrowRight'?1:-1)));e.preventDefault();points[next]?.focus();});
document.addEventListener('click',e=>{
 const point=snStudioFindPoint(e);if(point){snStudioShowTip(point,e);return;}snStudioHideTip();
 const replay=e.target?.closest?.('[data-sn-replay]');if(replay){snStudioReplay(replay);return;}
 const tab=e.target?.closest?.('[data-v5-tab]');if(tab){const panel=document.getElementById('v5page-'+tab.dataset.v5Tab);snStudioRestart(panel,'sn-studio-tab');}
 const btn=e.target?.closest?.('.btn');if(btn&&!btn.disabled&&!btn.closest('.v5tabs'))snStudioRestart(btn,'sn-studio-press');
});
window.addEventListener('scroll',()=>{if(snStudioPoint&&snStudioPoint.isConnected&&(document.activeElement===snStudioPoint||snStudioPoint.matches(':hover')))snStudioShowTip(snStudioPoint);else snStudioHideTip();},{passive:true});window.addEventListener('resize',snStudioHideTip,{passive:true});
document.addEventListener('pointermove',e=>{const p=snStudioFindPoint(e);if(p&&e.pointerType!=='touch')snStudioShowTip(p,e);},{passive:true});
const snStudioPrevGo=go;go=v=>{snStudioHideTip();snStudioPrevGo(v);snStudioActivate(document.getElementById('view-'+v));};
const snStudioPrevRender=render;render=()=>{snStudioHideTip();snStudioPrevRender();};
snStudioPrepare();snStudioWatch();
