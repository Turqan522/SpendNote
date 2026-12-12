/* INFINITY — nonblocking cinematic scene composition and truthful Copilot status. */
const infinityScenes={dashboard:'Maliyyə icmalı',expenses:'Əməliyyatlar',subscriptions:'Müntəzəm ödənişlər',receipts:'Çeklər',action:'Qənaət və optimallaşdırma',planner:'Maliyyə planı',life:'Həyat planı',habits:'Xərc vərdişləri',intelligence:'AI Copilot',future:'Gələcək ssenariləri',analytics:'Maliyyə analitikası',alerts:'Bildirişlər',connect:'Bağlantılar',settings:'Ayarlar'};
const infinityKeys=auroraGroups.flatMap(g=>g.keys);
const infinityFine=window.matchMedia('(hover:hover) and (pointer:fine)');
for(const key of infinityKeys){
 const hero=document.querySelector('#view-'+key+' > .hero');if(!hero)continue;
 const chapter=document.createElement('div');chapter.className='infinity-chapter';chapter.innerHTML='<small>'+String(infinityKeys.indexOf(key)+1).padStart(2,'0')+' / 14</small><span>'+esc(infinityScenes[key])+'</span>';
 const copy=hero.querySelector('.sn-hero-copy,.sn-studio-copy');if(copy)copy.prepend(chapter);
 const art=document.createElement('div');art.className='infinity-depth';art.setAttribute('aria-hidden','true');
 const rings=Array.from({length:5},(_,i)=>'<ellipse class="infinity-orbit" cx="980" cy="145" rx="'+(125+i*49)+'" ry="'+(62+i*20)+'" transform="rotate(-25 980 145)"/>').join('');
 const coords=[[705,207],[770,80],[838,191],[908,56],[1004,223],[1091,94],[1160,183]];
 const lights=coords.map(([x,y],i)=>'<circle class="infinity-node" cx="'+x+'" cy="'+y+'" r="'+(2+i%3*.5)+'" style="--inf-delay:'+i*95+'ms"/><circle class="infinity-orbit" cx="'+x+'" cy="'+y+'" r="'+(7+i%3*2)+'"/>').join('');
 const dust=Array.from({length:18},(_,i)=>'<circle class="infinity-dust" cx="'+(640+(i*83)%550)+'" cy="'+(23+(i*59)%255)+'" r="'+(1+i%2*.5)+'"/>').join('');
 art.innerHTML='<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" focusable="false">'+rings+dust+lights+'<path class="infinity-sweep" d="M560 268C780 307 780 8 1010 74S1195 210 1250 20"/></svg>';hero.prepend(art);
 let frame=0,x=0,y=0;
 hero.addEventListener('pointermove',e=>{if(!infinityFine.matches||!auroraAllowed()||e.pointerType!=='mouse')return;const box=hero.getBoundingClientRect();if(!box.width||!box.height)return;x=(e.clientX-box.left-box.width/2)/box.width*11;y=(e.clientY-box.top-box.height/2)/box.height*7;if(!frame)frame=requestAnimationFrame(()=>{frame=0;if(auroraAllowed()){hero.style.setProperty('--inf-x',x.toFixed(2)+'px');hero.style.setProperty('--inf-y',y.toFixed(2)+'px');}});},{passive:true});
 hero.addEventListener('pointerleave',()=>{if(frame)cancelAnimationFrame(frame);frame=0;hero.style.setProperty('--inf-x','0px');hero.style.setProperty('--inf-y','0px');});
}
const infinityBrand=document.createElement('div');infinityBrand.className='infinity-brandline';infinityBrand.innerHTML='<span style="--inf-delay:0ms">Predict</span><i aria-hidden="true"></i><span style="--inf-delay:110ms">Optimize</span><i aria-hidden="true"></i><span style="--inf-delay:220ms">Recover</span>';
document.querySelector('#view-dashboard .sn-hero-copy').append(infinityBrand);
if(auroraAllowed()){const intro=$('view-dashboard');intro.classList.add('infinity-intro');setTimeout(()=>intro.classList.remove('infinity-intro'),1200);}
const infinityDash=$('view-dashboard');
for(const [selector,title,sub] of [['.sn-dashboard-visuals','Xərc və büdcə mənzərəsi','Mövcud qeydlər və proqnoz'],['.aurora-flow','Maliyyə iş axını','Mövcud alətlərə keçid']]){
 const target=infinityDash.querySelector(selector);if(!target)continue;
 // The flow has its own existing title, so do not duplicate it.
 if(selector==='.aurora-flow')continue;
 const heading=document.createElement('div');heading.className='infinity-section';heading.innerHTML='<h2>'+esc(title)+'</h2><small>'+esc(sub)+'</small>';target.before(heading);
}
function infinityFilmReady(){auroraVideo.classList.toggle('infinity-film-ready',auroraVideo.readyState>=2);}
auroraVideo.addEventListener('loadstart',()=>auroraVideo.classList.remove('infinity-film-ready'));auroraVideo.addEventListener('loadeddata',infinityFilmReady);auroraVideo.addEventListener('error',()=>auroraVideo.classList.remove('infinity-film-ready'));infinityFilmReady();
function infinityCaption(key){const hero=document.querySelector('#view-'+key+' > .hero'),caption=hero?.querySelector('.lumen-film-caption');if(!caption)return;const clip=auroraSource.split('/').pop().replace('.webm','').toUpperCase();caption.innerHTML='<span></span>'+esc(clip)+' · İLLÜSTRATİV FON';}
const infinityAi=document.createElement('div');infinityAi.className='infinity-ai';infinityAi.id='infinityAi';infinityAi.dataset.phase='ready';
infinityAi.innerHTML='<div class="infinity-orb" aria-hidden="true"><svg viewBox="0 0 100 100"><defs><radialGradient id="infOrbGrad" cx=".38" cy=".34" r=".72"><stop stop-color="#d8ffe9"/><stop offset=".42" stop-color="#75e8b7"/><stop offset="1" stop-color="#195d60"/></radialGradient></defs><circle cx="50" cy="50" r="45" fill="none" stroke="#7bdab5" stroke-opacity=".16"/><ellipse cx="50" cy="50" rx="42" ry="25" transform="rotate(-32 50 50)" fill="none" stroke="#9debc9" stroke-opacity=".3"/><circle class="inf-orb-ring" cx="50" cy="50" r="38" fill="none" stroke="#8eeac3" stroke-width="2" stroke-dasharray="31 21 65 122"/><circle class="inf-orb-core" cx="50" cy="50" r="25" fill="url(#infOrbGrad)"/><path d="M50 36l4 10 10 4-10 4-4 10-4-10-10-4 10-4Z" fill="#effff5" opacity=".8"/></svg></div><div><div class="inf-ai-label">SPENDNOTE · COPILOT</div><h3>Maliyyə köməkçin</h3><div class="inf-ai-status" role="status"><span class="inf-status-dot" aria-hidden="true"></span><span id="infinityAiStatus">Sualını yaz</span></div><p>Mövcud maliyyə məlumatlarından hesablanmış izahlar. Lokal LLM yalnız aktivləşdirildikdə istifadə olunur.</p></div>';
$('chatLog').before(infinityAi);
let infinityPending=0;
const infinityOldAsk=ask;
ask=async function(q){
 const origin=state;infinityPending++;infinityAi.dataset.phase='working';$('infinityAiStatus').textContent='Sorğu işlənir…';
 try{return await infinityOldAsk(q);}finally{infinityPending=Math.max(0,infinityPending-1);if(!infinityPending){const valid=origin===state;infinityAi.dataset.phase=valid?'complete':'ready';$('infinityAiStatus').textContent=valid?'Cavab söhbətdədir':'Sualını yaz';}}
};
const infinityPreviousReset=reset;
reset=function(s){infinityAi.dataset.phase='ready';$('infinityAiStatus').textContent='Sualını yaz';return infinityPreviousReset(s);};
const infinityPreviousGo=go;
go=v=>{infinityPreviousGo(v);if(!titles[v])return;infinityCaption(v);const el=$('view-'+v);if(auroraAllowed())snStudioRestart(el,'infinity-enter');};
infinityCaption(view);
