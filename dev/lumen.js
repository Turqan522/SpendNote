/* Lumen 5.4: presentation-only art, two films, group navigation. */
const lumenNavLabels={dashboard:'İcmal',expenses:'Xərclər',subscriptions:'Abunəliklər',receipts:'Çeklər',action:'Qənaət Lab',planner:'Planlayıcı',life:'Həyat planı',habits:'Vərdişlər',intelligence:'AI Copilot',future:'AI Gələcək',analytics:'Analitika',alerts:'Bildirişlər',connect:'Bağlantılar',settings:'Ayarlar'};
function lumenConstellation(key){
 const n=Object.keys(lumenNavLabels).indexOf(key),points=[[49,198],[127,147],[193,181],[259,93],[328,133],[394,53],[465,88],[536,39],[602,108]];
 const grid=Array.from({length:8},(_,i)=>'<path class="lumen-grid" d="M'+(i*82)+' 0V270"/>').join('')+Array.from({length:5},(_,i)=>'<path class="lumen-grid" d="M0 '+(i*67)+'H640"/>').join('');
 const path=points.map((p,i)=>(i?'L':'M')+p.join(' ')).join(' ');
 const nodes=points.map(([x,y],i)=>'<circle class="lumen-node-halo" cx="'+x+'" cy="'+y+'" r="'+(6+i%3*2)+'"/><circle class="lumen-node" cx="'+x+'" cy="'+y+'" r="'+(2+i%3*.5)+'" style="--lumen-delay:'+i*65+'ms"/>').join('');
 const branch=points.filter((_,i)=>i%2===1).map(([x,y],i)=>'<path class="lumen-wire" d="M'+x+' '+y+'L'+(x+50)+' '+(235-i*31)+'H640"/>').join('');
 const arc='<ellipse class="lumen-arc" cx="520" cy="135" rx="118" ry="79" transform="rotate(-17 520 135)"/><ellipse class="lumen-arc" cx="520" cy="135" rx="155" ry="103"/>';
 const el=document.createElement('div');el.className='lumen-constellation';el.setAttribute('aria-hidden','true');
 el.innerHTML='<svg focusable="false" viewBox="0 0 640 270" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><g transform="'+(n%2?'translate(8 -3)':'translate(0 0)')+'">'+grid+arc+'<path class="lumen-wire" d="'+path+'"/>'+branch+nodes+'<path class="lumen-route" d="'+path+'"/></g></svg>';return el;
}
const lumenRail=document.createElement('nav');lumenRail.className='lumen-routebar';lumenRail.setAttribute('aria-label','Cari qrupun bölmələri');
document.querySelector('.top').insertAdjacentElement('afterend',lumenRail);
for(const g of auroraGroups)for(const key of g.keys){const hero=document.querySelector('#view-'+key+' > .hero');if(hero){hero.prepend(lumenConstellation(key));const caption=document.createElement('div');caption.className='lumen-film-caption';caption.setAttribute('aria-hidden','true');caption.innerHTML='<span></span>LUMEN · MOTION DESIGN';hero.append(caption);}}
function lumenRoute(key){
 const group=auroraGroups.find(g=>g.keys.includes(key));if(!group)return;
 lumenRail.replaceChildren();
 const label=document.createElement('span');label.className='lumen-route-label';label.textContent='İş sahəsi';
 const name=document.createElement('strong');name.textContent=group.name;
 const divider=document.createElement('span');divider.className='lumen-route-divider';divider.setAttribute('aria-hidden','true');
 const links=document.createElement('div');links.className='lumen-route-steps';
 for(const route of group.keys){const b=document.createElement('button');b.type='button';b.className='lumen-route-chip';b.textContent=lumenNavLabels[route];b.dataset.lumenRoute=route;b.setAttribute('aria-current',route===key?'page':'false');b.addEventListener('click',()=>{if(view!==route)go(route);});links.append(b);}
 lumenRail.append(label,name,divider,links);
 const active=links.querySelector('[aria-current=page]');if(active&&links.scrollWidth>links.clientWidth)links.scrollLeft=Math.max(0,active.offsetLeft-links.offsetLeft-links.clientWidth/2+active.offsetWidth/2);
}
const lumenPrevGo=go;go=v=>{lumenPrevGo(v);if(titles[v])lumenRoute(v);};
lumenRoute(view);
