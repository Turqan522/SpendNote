// A self-contained, layered Baku illustration. The city is drawn once.
// The scene uses design coordinates with the waterline at y=326.
function coastScene(){
 const repeat=(count,draw)=>Array.from({length:count},(_,i)=>draw(i)).join('');
 let seed=1829;
 const rnd=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return Math.floor(seed/4294967296*n);};
 const gradient=(id,colors,vertical=true)=>'<linearGradient id="bk-'+id+'" x2="'+(vertical?0:1)+'" y2="'+(vertical?1:0)+'">'+colors.map((c,i)=>'<stop offset="'+(i/(colors.length-1))+'" stop-color="'+c+'"/>').join('')+'</linearGradient>';
 const shine=(id,c)=>`<radialGradient id="bk-${id}"><stop stop-color="${c}"/><stop offset=".25" stop-color="${c}" stop-opacity=".48"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`;
 const stars=repeat(2,group=>`<g class="${group?'bk-spark':''}" fill="#fff9db">${repeat(102,i=>{
  const x=rnd(1700),y=rnd(435)-185;
  return i%19?`<circle cx="${x}" cy="${y}" r="${.5+rnd(13)/10}" opacity=".${4+rnd(6)}"/>`:`<path transform="translate(${x} ${y})" d="M0-5L.9-.9 5 0 .9 .9 0 5-.9 .9-5 0-.9-.9Z"/>`;
 })}</g>`);
 // Broken rows of lit windows, generated in a handful of path elements.
 function district(y,near){
  const paths=['','',''],lit=['',''],roofs=[];
  let x=-10;
  while(x<1700){
   const w=near?16+rnd(33):10+rnd(24);
   const h=(near?17:24)+rnd(near?34:60)+Math.round(Math.sin(x*.014)*8);
   const top=y-h,shade=rnd(3);
   paths[shade]+=`M${x} ${y}v-${h}h${w}v${h}Z`;
   if(rnd(4)===0)paths[shade]+=`M${x+4} ${top}v-5h${w-8}v5ZM${x+6} ${top}v-13h1v13Z`;
   if(near)roofs.push(`M${x} ${top}h${w}`);
   for(let a=x+3;a<x+w-3;a+=near?6:5)for(let b=top+6;b<y-3;b+=near?6:8){
    if(rnd(5)<2)lit[rnd(2)]+=`M${a} ${b}h${near?3:2}`;
   }
   x+=w-1;
  }
  return paths.map((d,i)=>`<path d="${d}" fill="var(--${near?'front':'far'}${i})"/>`).join('')+
   `<path d="${roofs.join('')}" stroke="var(--rim)" opacity=".65"/>`+
   lit.map((d,i)=>`<path d="${d}" stroke="${i?'#ffe9ad':'#acdeff'}" stroke-width="${near?2.7:1.5}" opacity="var(--lit)"/>`).join('');
 }
 const distant=district(319,false),near=district(321,true);
 const street=repeat(56,i=>`<use href="#bk-lamp" x="${i*31}" y="322"/>`);
 const palms=repeat(30,i=>`<use href="#bk-palm" transform="translate(${i*58+rnd(15)} 322) scale(.${5+rnd(5)})"/>`);
 function reflection(x,width,length,color){
  const lines=repeat(38,i=>{
   const a=i/38,w=Math.round(width*(.25+rnd(85)/100)*(1-a*.35));
   return `M${x+rnd(width)-Math.floor((width+w)/2)} ${329+Math.round(length*a)}h${w}`;
  });
  return `<path stroke="${color}" stroke-width="2.1" stroke-linecap="round" d="${lines}"/>`;
 }
 const glitter=repeat(3,k=>`<path opacity=".${k+1}" stroke="${['#1a1b55','#fff7d9','#85e0fa'][k]}" stroke-width="${k?1.3:2.4}" d="${repeat(175,()=>`M${rnd(1730)-45} ${328+rnd(225)}h${4+rnd(46)}`)}"/>`);
 const mirror=repeat(36,i=>reflection(i*48,5+rnd(13),18+rnd(67),['#ffe199','#9cecff','#ffaf71'][i%3]));
 const rain=repeat(2,k=>`<g class="bk-drops bk-drops${k}"><path stroke="#e1faff" stroke-width="${k?1.4:1}" opacity="${k ? .52 : .34}" d="${repeat(245,()=>`M${rnd(1780)} ${rnd(960)-350}l-3 ${9+rnd(17)}`)}"/></g>`);
 const ribs=repeat(15,i=>`M${7+i*5.4} 0 Q${-2+i*4.8} -119 75 -224`);
 return `<svg class="coast" viewBox="0 0 1680 480" preserveAspectRatio="xMaxYMid slice" aria-hidden="true" focusable="false" xmlns="http://www.w3.org/2000/svg">
 <defs>
 ${gradient('sky',['var(--zenith)','var(--sky)','var(--haze)','var(--horizon)'])}
 ${gradient('water',['var(--foam)','var(--sea)','var(--deep)'])}
 ${gradient('tower',['var(--rim)','var(--glassA)','var(--glassB)','var(--glassC)','var(--glassB)'],false)}
 ${gradient('tint',['var(--glassD)','var(--glassB)','var(--rim)'],false)}
 ${gradient('cloudPaint',['var(--cloudTop)','var(--cloudBottom)'])}
 ${gradient('walls',['#fbd18c','#ab7163','#5b456a'],false)}
 ${gradient('sail',['#fff7cd','#fffdf1','#b8cedd'],false)}
 ${shine('aura','var(--glow)')}${shine('lampLight','#ffd77f')}${shine('moonlight','#b3ecff')}
 <linearGradient id="bk-veil" x2="0" y2="1"><stop stop-color="#171c3a" stop-opacity=".82"/><stop offset=".84" stop-color="#3b426b" stop-opacity=".08"/></linearGradient>
 <linearGradient id="bk-mist"><stop stop-color="#fff" stop-opacity="0"/><stop offset=".42" stop-color="#fff" stop-opacity=".65"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
 <pattern id="bk-slat" patternUnits="userSpaceOnUse" width="10" height="4.5"><path d="M0 0H10" stroke="#081b3b" stroke-width="1.5" opacity=".68"/><path d="M0 1H10" stroke="#fff" stroke-width=".65" opacity=".48"/></pattern>
 <pattern id="bk-rooms" patternUnits="userSpaceOnUse" width="37" height="27"><path d="M2 3h9m4 0h3m11 0h3M0 8h5m10 0h13M6 13h9m11 0h6M1 18h3m4 0h6m3 0h5M20 23h15" stroke="#ffe2ab" stroke-width="1.8"/></pattern>
 <pattern id="bk-stone" width="12" height="8" patternUnits="userSpaceOnUse"><path d="M0 0H12M0 4H12M7 0v4M1 4v4" stroke="#3f2344" stroke-width=".7" opacity=".42"/></pattern>
 <g id="bk-cloud"><path fill="url(#bk-cloudPaint)" d="M-90 0Q-40-6 2-8Q37-27 79-20Q103-52 145-41Q200-91 269-49Q301-47 315-28Q362-37 391-16Q428-18 462-6L558 0Q211 14-90 0Z"/><path fill="var(--cloudBottom)" opacity=".6" d="M-47 3L415 1 530 7 153 9ZM102 16H398L285 20Z"/></g>
 <g id="bk-flame">
  <defs><path id="bk-facade" d="M3 0C-11-91 8-164 75-224C51-137 111-78 84 0Z"/></defs>
  <use href="#bk-facade" fill="url(#bk-tower)"/>
  <path d="M26 0C8-91 29-167 75-224C51-137 111-78 84 0Z" fill="url(#bk-tint)"/>
  <path d="M45 0Q13-139 75-224Q28-109 78 0Z" fill="var(--glassD)" opacity=".58"/>
  <use href="#bk-facade" fill="url(#bk-slat)"/>
  <path d="${ribs}" stroke="var(--rim)" opacity=".23" stroke-width=".7" fill="none"/>
  <use href="#bk-facade" fill="url(#bk-rooms)" opacity="var(--towerLights)"/>
  <path d="M2 0C-11-91 8-164 75-224C51-137 111-78 84 0" fill="none" stroke="var(--edge)" stroke-width="2.2"/>
  <path d="M26 0C8-91 29-167 75-224" fill="none" stroke="var(--rim)" stroke-width="2"/>
  <path d="M6-104Q18-170 66-215" fill="none" stroke="#fff9d0" stroke-width="2.4"/>
  <circle cx="75" cy="-224" r="2" fill="#ffc990"/>
 </g>
 <g id="bk-lamp"><path d="M0 0v-14h4" stroke="var(--pier)" stroke-width="1.8" fill="none"/><circle cx="4" cy="-14" r="10" fill="url(#bk-lampLight)" opacity="var(--lamp)"/><circle cx="4" cy="-14" r="1.9" fill="#fff1b3"/></g>
 <g id="bk-palm" fill="var(--pier)"><path d="M-2 0Q2-18-2-33Q4-24 2 0M-1-31Q-16-30-13-22Q-9-28-1-31Q-10-31-20-29Q-14-38-1-31Q-12-39-15-39Q-5-41-1-31Q0-42 8-45L1-33Q10-42 17-37L1-31Q14-34 18-26Q10-30 1-31Q10-28 9-20Z"/></g>
 <g id="bk-gull" fill="var(--front0)"><path d="M-19-6Q-8-9 0 0Q8-11 20-8Q8-6 0 4Q-7-4-19-6"/></g>
 <g id="bk-boat">
  <path d="M-57 0L55-4 36 7H-38Z" fill="#13274c"/><path d="M-57-1L56-5 48-1-49 2Z" fill="#f9d598"/>
  <path d="M0-2V-104" stroke="#343455" stroke-width="2"/>
  <path fill="url(#bk-sail)" d="M-3-99Q-52-38-46-9L-3-6ZM3-91Q9-47 45-9L3-7Z"/>
  <path d="M-3-96Q-27-50-15-8L-4-7ZM4-81L5-9 22-9Z" fill="#93b9dc" opacity=".53"/>
  <path d="M1-105l16 4-16 4" fill="#ff8157"/>
 </g>
 </defs>
 <rect id="bkSky" width="1680" y="0" height="327" fill="url(#bk-sky)"/>
 <g class="bk-night">${stars}<path class="bk-streak" d="M950 24l110-44" stroke="url(#bk-mist)" stroke-width="2" stroke-linecap="round"/></g>
 <g class="bk-daylight"><g class="bk-sun">
  <ellipse rx="420" ry="290" fill="url(#bk-aura)"/><circle r="91" opacity=".12" fill="#fffad8"/><circle r="72" opacity=".19" fill="#fff7cc"/><circle r="55" fill="#fffbdc"/>
  <path d="M-190 15h385M-91-24H110" stroke="url(#bk-mist)" stroke-width="3"/>
 </g></g>
 <g class="bk-night" transform="translate(1062 126)"><circle r="183" fill="url(#bk-moonlight)" opacity=".58"/><circle r="59" fill="#f1ffff" opacity=".08"/><path d="M-4-44A45 45 0 1 0 44 7A39 39 0 0 1-4-44" fill="#fffee3"/></g>
 <g class="bk-wisp" fill="url(#bk-mist)"><path d="M658 116L924 92 791 113ZM1209 164L1532 140 1611 145 1305 157ZM792 185L1235 167 1150 179ZM1042 62L1330 31 1476 28Z"/></g>
 <g class="bk-breeze">
  <use href="#bk-cloud" transform="translate(632 172) scale(.57 .42)"/>
  <use href="#bk-cloud" transform="translate(1170 203) scale(.82 .5)"/>
  <use href="#bk-cloud" transform="translate(1384 99) scale(.74 .53)"/>
  <use href="#bk-cloud" transform="translate(314 114) scale(.85 .52)"/>
 </g>
 <rect class="bk-veil" y="-350" width="1680" height="680" fill="url(#bk-veil)"/>
 <g class="bk-clouds">
  <use href="#bk-cloud" transform="translate(618 105) scale(.78 .82)"/>
  <use href="#bk-cloud" transform="translate(949 168) scale(.64 .62)"/>
  <use href="#bk-cloud" transform="translate(1310 130) scale(1.15 .95)"/>
  <use href="#bk-cloud" transform="translate(365 180)"/>
 </g>
 <g class="bk-storm">
  <use href="#bk-cloud" transform="translate(694 128) scale(1.72 2.75)"/>
  <use href="#bk-cloud" transform="translate(1100 70) scale(1.75 2.6)"/>
  <use href="#bk-cloud" transform="translate(774 204) scale(.88 1.15)"/>
  <use href="#bk-cloud" transform="translate(1410 210) scale(.91 .76)"/>
 </g>
 <g class="bk-flock"><use href="#bk-gull" transform="translate(940 132) scale(.64) rotate(-15)"/><use href="#bk-gull" transform="translate(906 113) scale(.45)"/><use href="#bk-gull" transform="translate(960 99) scale(.53) rotate(9)"/><use href="#bk-gull" transform="translate(1168 131) scale(.56) rotate(-13)"/><use href="#bk-gull" transform="translate(1196 113) scale(.42) rotate(8)"/></g>
 <path d="M0 236L91 190 455 245 586 204 678 168 791 210 846 202 927 221 961 217 1063 249 1170 209 1219 215 1290 198 1380 226 1503 195 1578 210 1680 196V331H0" fill="var(--ridge)" opacity=".47"/>
 <path d="M0 240Q390 182 578 241T786 218Q875 196 956 241T1190 247Q1330 217 1444 246T1680 234V327H0" fill="var(--ridge)" opacity=".72"/>
 <g transform="translate(833 233)" fill="var(--far2)">
  <path d="M-17 29L-5-78H5L17 29H7L0-53-7 29ZM-11-78H11L6-64H-6ZM-5-83H5L3-109H-3ZM-2-109H2L0-148Z"/>
  <path d="M-12-76H12M-5-90H5M-3-108H3" stroke="var(--rim)" stroke-width="2"/>
  <circle cy="-148" r="2.1" fill="#ff925d"/>
 </g>
 <g opacity=".79">${distant}</g>
 <g transform="translate(1246 287) scale(.88 .84)"><use href="#bk-flame"/></g>
 <g transform="translate(1341 284) scale(1.04 1.06)"><use href="#bk-flame"/></g>
 <g transform="translate(1521 290) scale(-.84 .74)"><use href="#bk-flame"/></g>
 <path d="M1130 302Q1330 212 1570 286L1660 315V326H1120" fill="var(--front1)"/>
 <path d="M1200 281Q1370 225 1550 283" stroke="var(--rim)" fill="none" stroke-width="1.7" stroke-dasharray="2 4"/>
 <path d="M1180 297v-10h13v-6h39v-10h61v-4h50v-6h68v7h62v4h25v10h31v15Z" fill="var(--front2)"/>
 <path d="M1180 297v-10h13v-6h39v-10h61v-4h50v-6h68v7h62v4h25v10h31v15Z" fill="url(#bk-rooms)" opacity="var(--lit)"/>
 <g>${near}</g>
 <g transform="translate(1158 317)">
  <path d="M-32 0V-73L6-66 38 0Z" fill="var(--front0)"/>
  <path d="M-4-75L33-58 44 0H-8Z" fill="url(#bk-walls)"/>
  <path d="M-32 0V-83Q-10-89 10-83L17 0Z" fill="url(#bk-walls)"/>
  <path d="M-32-83H10L17 0H-32Z" fill="url(#bk-stone)"/>
  <path d="M-34-80Q-12-86 11-80M-33-38Q-9-42 14-37" fill="none" stroke="var(--rim)" stroke-width="2.6"/>
  <path d="M-4-67v7m1 6v7m0 6v5m1 8v7M-18-13v13" stroke="#392e45" stroke-width="4"/>
 </g>
 <g transform="translate(1600 264)" stroke="var(--edge)" fill="none">
  <path d="M-24 58L0 0 24 58" stroke-width="4"/>
  <g class="bk-wheel">
   <circle r="50" stroke-width="2.5"/><circle r="45"/>
   ${repeat(20,i=>`<g transform="rotate(${i*18})"><path d="M0 0L-7-49 7-49Z" stroke-width=".72"/><rect x="-4" y="-55" rx="2.5" width="8" height="6" fill="var(--rim)"/></g>`)}
   <circle r="6" fill="var(--rim)"/>
  </g>
 </g>
 <path d="M0 318H1680V327H0" fill="var(--pier)"/>${palms}${street}
 <rect id="bkSea" y="326" width="1680" height="160" fill="url(#bk-water)"/>
 <path d="M0 326H1680" stroke="var(--rim)" stroke-width="2.7"/>
 <g opacity=".28" fill="var(--glassB)"><path d="M1244 328H1322L1300 389 1278 419ZM1340 328H1437L1402 449 1377 379ZM1448 328H1526L1500 397Z"/></g>
 <g class="bk-glints" opacity="var(--lamp)">${mirror}</g>
 <g class="tide">${glitter}</g>
 <g class="bk-shine" opacity=".72">${reflection(1060,70,169,'var(--glow)')}${reflection(1395,29,105,'var(--rim)')}${reflection(1474,18,69,'var(--edge)')}${reflection(1280,24,73,'var(--edge)')}</g>
 <g class="bk-cruise"><g transform="translate(1186 416) scale(.65)">
  <path d="M-115 3H-21L-92 7 32 8-87 10-148 5" fill="#fff3db" opacity=".63"/>
  <path d="M-37 11H45L-26 15H32L5 19H38M-28 23H29M-14 30H17M-23 36H16M-11 42H10" stroke="#f9e7ce" stroke-width="3" opacity=".48"/>
  <g class="bk-bob"><use href="#bk-boat"/></g>
 </g></g>
 <g transform="translate(939 361) scale(-.24 .24)"><use href="#bk-boat"/></g>
 <g class="bk-rain">${rain}</g></svg>`;
}
const coastHome=$('view-dashboard');
coastHome.querySelector('.hero').insertAdjacentHTML('afterbegin',coastScene());
const coastRecent=coastHome.querySelectorAll(':scope>.grid2')[1];
$('stats').after(coastRecent);
const extra=document.createElement('details');
extra.className='coast-more';
extra.innerHTML='<summary><span lang="az">Əlavə alətlər və planlar</span><span lang="en">More tools and plans</span></summary>';
coastHome.append(extra);
for(const block of coastHome.querySelectorAll(':scope>.sn-kpi-section:not(:has(#snBudgetEdit)),:scope>.sn-shortcuts,:scope>#v3QuickSummary'))extra.append(block);
const editBudget=document.createElement('dialog');
editBudget.className='coast-editor';
document.body.append(editBudget);
$('snBudgetEdit').onclick=()=>{
 editBudget.innerHTML=`<form><h2>${at('Aylıq büdcə','Monthly budget')}</h2><label>${at('Məbləğ','Amount')} (₼)<input required type="number" inputmode="decimal" min="1" max="100000000" step=".01" value="${state.budget}"></label><div><button type="button" class="btn alt">${at('Bağla','Close')}</button><button class="btn" type="submit">${at('Saxla','Save')}</button></div></form>`;
 editBudget.querySelector('button').onclick=()=>editBudget.close();
 editBudget.querySelector('form').onsubmit=e=>{e.preventDefault();delete state.needsBudget;state.budget=editBudget.querySelector('input').valueAsNumber;save();render();editBudget.close();};
 editBudget.showModal();editBudget.querySelector('input').select();
};
const coastRender=render;
render=()=>{
 coastRender();
 const m=metrics();
 const rates=[m.used,m.remaining,sum(state.subs),m.forecast];
 [...$('stats').children].forEach((card,i)=>{
  const bar=document.createElement('div');bar.className='coast-bar';bar.setAttribute('aria-hidden','true');
  bar.innerHTML='<i style="width:'+Math.max(0,Math.min(100,rates[i]*100/state.budget))+'%"></i>';
  card.append(bar);
 });
};
// Baku civil time drives the illustration. All money calculations keep their
// original date boundary and the original budget, spending and subscription data.
const bakuView=(()=>{
 const root=document.documentElement;
 const hero=coastHome.querySelector('.hero'),scene=hero.querySelector('.coast');
 const clock=document.createElement('div');
 clock.className='bk-time';
 clock.innerHTML='<svg viewBox="0 0 24 24" width="16" height="16" stroke="currentColor" stroke-width="1.9" fill="none" aria-hidden="true"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.8"/></svg><span></span><time></time>';
 hero.append(clock);
 const time=clock.querySelector('time');
 const city=clock.querySelector('span');
 const local=new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Baku',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const phase=h=>h<6||h>=20?'night':h<12?'morning':h<17?'day':'sunset';
 let timer,previousDay=today(),inView=true;
 function tick(){
  clearTimeout(timer);
  if(document.hidden)return;
  const now=new Date(),value=local.format(now);
  const part=phase(Number(value.split(':')[0]));
  if(root.dataset.baku!==part)root.dataset.baku=part;
  if(time.textContent!==value){time.dateTime=value;time.textContent=value;}
  if(previousDay!==today()){
   if(!document.querySelector('dialog[open]')&&view==='dashboard'){previousDay=today();render();}
  }
  timer=setTimeout(tick,60040-now.getSeconds()*1000-now.getMilliseconds());
 }
 function condition(m){
  if(state.needsBudget&&!state.demo)return 'unset';
  const committed=cents(m.used)+cents(m.up),budget=cents(state.budget);
  if(committed>budget)return 'rain';
  const percent=committed*100/budget;
  if(percent>=state.threshold)return 'overcast';
  if(percent>=state.threshold*.875)return 'clouds';
  return percent>=state.threshold*.5?'calm':'clear';
 }
 const weatherGlyph={
  clear:'<circle cx="12" cy="12" r="4.8"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.4 1.4m11.2 11.2L19 19M5 19l1.4-1.4M17.6 6.4 19 5"/>',
  calm:'<path d="M2 7q2.5 2 5 0t5 0 5 0 5 0M2 12q2.5 2 5 0t5 0 5 0 5 0M2 17q2.5 2 5 0t5 0 5 0 5 0"/>',
  clouds:'<path d="M8 5V2M3 10H1M3 4l2 2M12 6l2-2M5 13a4.5 4.5 0 0 1 7-5M8 20a3.5 3.5 0 0 1 .4-7A6 6 0 0 1 20 14a3 3 0 0 1-1 6Z"/>',
  overcast:'<path d="M6 18a4 4 0 0 1-1-8 6.5 6.5 0 0 1 12.9.1A4 4 0 0 1 18 18Z"/>',
  rain:'<path d="M5 15a3.5 3.5 0 0 1 0-7 6.5 6.5 0 0 1 13 0 3.5 3.5 0 0 1 1 7M9 14l-1 4m5-3-1 6m5-5-1 3"/>'
 };
 const signs={
  clear:['Açıq səma','Clear sky'],calm:['Sakit dəniz','Calm waters'],
  clouds:['Yüngül buludlar','Light clouds'],overcast:['Buludlu səma','Overcast sky'],rain:['Yağış','Rain']
 };
 function update(){
  const name=at('Bakı','Baku');
  if(city.textContent!==name)city.textContent=name;
  const m=metrics(),sky=condition(m);
  if(root.dataset.sky!==sky)root.dataset.sky=sky;
  if(sky==='unset')return;
  const note=$('bkNote');
  if(!note)return;
  const info=$('dayMath').querySelector('summary');
  if(!info.querySelector('svg'))info.insertAdjacentHTML('afterbegin',`<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${weatherGlyph[sky]}</svg>`);
  const amount=money((cents(m.used)+cents(m.up))/100);
  const desc=sky==='rain'?at('Bu məbləğ büdcəni aşır.','This exceeds the budget.'):
   sky==='overcast'?at('Xəbərdarlıq həddinə çatmısan.','You reached your alert threshold.'):
   sky==='clouds'?at('Xəbərdarlıq həddinə yaxınlaşırsan.','You are approaching your alert threshold.'):
   at('Hələ xəbərdarlıq həddindən aşağısan.','You are below your alert threshold.');
  note.textContent=at(...signs[sky])+' · '+at('Xərclər və ödəniləcək abunəliklər','Expenses and bills due')+' — '+amount+'. '+desc+' '+at('Mənzərə büdcənə görə dəyişir.','The scenery reflects your budget.');
 }
 // Keep the horizon aligned with the waterfront and reserve the right-hand
 // portion of a desktop scene for the landmarks, without distorting them.
 function resize(){
  const width=scene.clientWidth,height=scene.clientHeight;
  if(!width||!height)return;
  const narrow=getComputedStyle(scene).getPropertyValue('--bk-narrow').trim()==='1';
  const span=narrow?940:1680;
  const extent=span*height/width;
  const top=326-extent*(narrow ? .655 : .67);
  scene.setAttribute('viewBox',[1680-span,top,span,extent].join(' '));
  $('bkSky').setAttribute('y',top-1);
  $('bkSky').setAttribute('height',328-top);
  $('bkSea').setAttribute('height',Math.max(1,extent+top-325));
 }
 const ambient=document.createElement('div');
 ambient.className='bk-ambient';ambient.setAttribute('aria-hidden','true');
 document.body.prepend(ambient);
 const filaments=document.createElementNS('http://www.w3.org/2000/svg','svg');
 filaments.setAttribute('viewBox','0 0 280 300');filaments.classList.add('bk-waves');
 filaments.setAttribute('aria-hidden','true');
 filaments.innerHTML=Array.from({length:23},(_,i)=>`<path d="M-20 ${6+i*8} C80 ${120+i*3} 128 ${210-i*7} 312 ${92+i*7}" stroke="${i<11?'#829cff':'#6af5d5'}" stroke-width=".85" fill="none"/>`).join('');
 document.querySelector('.sidebar').prepend(filaments);
 function motion(){
  hero.classList.toggle('bk-rest',!inView||document.hidden||!!navigator.connection?.saveData);
  ambient.classList.toggle('bk-rest',document.hidden||!!navigator.connection?.saveData);
 }
 if('IntersectionObserver' in window)new IntersectionObserver(([entry])=>{inView=entry.isIntersecting;motion();}).observe(hero);
 if('ResizeObserver' in window)new ResizeObserver(resize).observe(scene);
 else window.addEventListener('resize',resize);
 document.addEventListener('visibilitychange',()=>{tick();motion();});
 window.addEventListener('pageshow',tick);
 navigator.connection?.addEventListener?.('change',motion);
 tick();motion();update();resize();
 return {update};
})();
