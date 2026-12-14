// A decorative, deterministic illustration of the Caspian waterfront.
function coastScene(){
 const repeat=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join('');
 const stars=repeat(70,i=>`<circle cx="${(i*157)%850}" cy="${(i*i*23)%132}" r="${i%5===0?1.25:.65}" fill="#fff9e1" opacity="${.28+i%6*.1}"/>`);
 const skyline=(offset,color)=>repeat(48,i=>{
  const h=9+((i*17+offset)%35),x=i*19+offset;
  return `<g transform="translate(${x} ${245-h})"><rect width="18" height="${h}" fill="${color}"/>${repeat(Math.floor(h/6),j=>`<path d="M3 ${4+j*6}h3m4 0h4" stroke="#ffd29f" opacity="${(j+i)%3?.46:.16}" stroke-width="2"/>`)}</g>`;
 });
 return `<svg class="coast" viewBox="0 0 850 320" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">
 <defs>
 <linearGradient id="dusk" x2="0" y2="1"><stop stop-color="#253979"/><stop offset=".35" stop-color="#936fc6"/><stop offset=".62" stop-color="#fd9796"/><stop offset=".78" stop-color="#ffce92"/></linearGradient>
 <linearGradient id="bay" x2="0" y2="1"><stop stop-color="#7465af"/><stop offset="1" stop-color="#19295b"/></linearGradient>
 <linearGradient id="flame"><stop stop-color="#1a2356"/><stop offset=".65" stop-color="#563977"/><stop offset="1" stop-color="#fb968f"/></linearGradient>
 <pattern id="floors" width="7" height="6" patternUnits="userSpaceOnUse"><path d="M0 0H7" stroke="#ffc4a6" stroke-width="1.4"/></pattern>
 <g id="tower"><path id="spire" d="M0 0Q-17-85 48-139Q23-80 58 0Z" fill="url(#flame)"/><use href="#spire" fill="url(#floors)" style="opacity:.5"/><path d="M14 0Q-2-75 48-139Q16-75 43 0" fill="#121e4e" opacity=".75"/><path d="M0 0Q-17-85 48-139" fill="none" stroke="#ffcaac" stroke-width="2"/></g>
 </defs>
 <path fill="url(#dusk)" d="M0 0H850V320H0Z"/>${stars}
 <g fill="#ffe3ae"><circle cx="540" cy="175" r="62" opacity=".12"/><circle cx="540" cy="175" r="51" opacity=".25"/><circle cx="540" cy="175" r="42"/></g>
 <path d="M0 188Q182 132 303 194T612 180T850 172V254H0" fill="#87578c" opacity=".67"/>
 <path d="M0 228Q232 148 430 215T715 192T850 210V250H0" fill="#59457e"/>
 <g fill="none" stroke="#472e64" stroke-width="2"><path d="M484 116q7-2 11 4 3-8 10-8m-48 16q6-1 9 4 2-6 9-7m43-33q5-1 9 4 2-6 8-7"/></g>
 ${skyline(8,'#43356e')}
 <use href="#tower" transform="translate(647 225) scale(.83)"/><use href="#tower" transform="translate(747 229) scale(-1.04 1.07)"/><use href="#tower" transform="translate(805 233) scale(-.86 .74)"/>
 ${skyline(0,'#222951')}
 <path fill="url(#bay)" d="M0 245H850V320H0Z"/><path stroke="#ffca9b" d="M0 245H850"/>
 <g class="tide">${repeat(118,i=>`<path d="M${(i*173)%850} ${248+i*13%70}h${5+i%26}" stroke="${i%3?'#ffc5bb':'#9ce6ff'}" opacity=".34"/>`)}
 ${repeat(16,i=>`<path d="M${504+i*19%42} ${249+i*4}h${61-i*3}" stroke="#ffcc95" stroke-width="2" opacity="${.9-i*.045}"/>`)}</g>
 <g class="sail" transform="translate(612 232)"><path d="M0 35h47l-9 6H8Z" fill="#151d44"/><path d="M22 0v32H3Z" fill="#fff0cf"/><path d="M25 9v23h16Z" fill="#ffc5a5"/></g></svg>`;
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
