/* Atlas 5.6 — read-only visual context and existing-tool shortcuts. */
const atlasLab=[
 ['recover','wallet','ƏDV və geri ödənişlər','ƏDV, VAT, fiskal ID, cashback, keşbek, refund, verified savings, qənaət'],
 ['runway','chart','Maaş və risk','Salary Survival, maaş, stress test, büdcə kəsiri, payday allocation, goal impact'],
 ['shop','list','Ağıllı alış','Smart Basket, səbət, market, inflyasiya, inflation, qiymət, komissiya'],
 ['inbox','list','Maliyyə inbox','SMS, receipt, əməliyyat uyğunlaşdırma, reconciliation, financial graph'],
 ['plan','wallet','Həyat və hədəflər','Taksit, installment, freelancer, zəmanət, sərvət, ailə, life events'],
 ['trust','spark','AI və məxfilik','MAE, WAPE, forecast accuracy, explainable AI, privacy, ixrac, məxfilik']
];
const atlasOrigSearch=prismSearch;
prismSearch=()=>{
 const q=prismFold($('prismQuery').value.trim()),words=q.split(/\s+/).filter(Boolean);
 if(!words.length){atlasOrigSearch();atlasCount();return;}
 const matches=atlasLab.filter(x=>words.every(w=>prismFold(x.slice(2).join(' ')).includes(w)));
 if(!matches.length){atlasOrigSearch();atlasCount();return;}
 const list=$('prismList');list.replaceChildren();prismRows=[];prismIndex=0;
 const header=document.createElement('div');header.className='prism-search-group';header.textContent='Qənaət Lab · Birbaşa alətə keç';list.append(header);
 for(const [tab,icon,name,description] of matches){const b=document.createElement('button');b.type='button';b.className='prism-search-row';b.dataset.prismRoute='action';b.dataset.prismTab=tab;b.innerHTML='<span class="prism-search-icon">'+prismIcon(icon)+'</span><span><b>'+esc(name)+'</b><small>'+esc(description)+'</small></span><span class="prism-search-arrow" aria-hidden="true">↗</span>';b.onclick=()=>{prismOpenRoute('action');document.querySelector('[data-v5-tab="'+tab+'"]').click();const el=$('v5page-'+tab);el.querySelector('.sn-tab-intro h3')?.setAttribute('tabindex','-1');el.querySelector('.sn-tab-intro h3')?.focus({preventScroll:true});};prismRows.push(b);list.append(b);}
 prismRows[0].classList.add('prism-current');atlasCount();
};
const atlasSearchCount=document.createElement('span');atlasSearchCount.className='atlas-search-count';atlasSearchCount.setAttribute('aria-live','polite');$('prismTitle').insertAdjacentElement('afterend',atlasSearchCount);
function atlasCount(){atlasSearchCount.textContent=prismRows.length+' nəticə';}
$('prismQuery').oninput=prismSearch;
// Original dialog handler also closes Escape before Chromium's search-field clear action.
const atlasOverview=document.createElement('div');atlasOverview.className='atlas-overview';atlasOverview.id='atlasOverview';$('stats').insertAdjacentElement('afterend',atlasOverview);
function atlasMeter(kind,pct,label,value,note){
 const exact=Math.round(pct),arc=Math.max(0,Math.min(100,pct));
 return '<div class="atlas-meter '+kind+'"><div class="atlas-gauge" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="atlas-gauge-track" cx="50" cy="50" r="40"/><circle class="atlas-gauge-value" cx="50" cy="50" r="40" pathLength="100" style="--atlas-arc:'+arc.toFixed(2)+'"/></svg><strong>'+esc(String(exact))+'%</strong></div><div class="atlas-copy"><div class="atlas-eyebrow">'+esc(label)+'</div><h3>'+esc(value)+'</h3><p>'+esc(note)+'</p></div></div>';
}
let atlasLast='';
function atlasDraw(){
 const f=v3Facts(),m=metrics(),pct=state.budget>0?f.spent/state.budget*100:0,elapsed=m.elapsed/m.total*100;
 const markup=atlasMeter(pct>100?'over':'budget',pct,'Büdcənin istifadə hissəsi',money(f.spent)+' / '+money(state.budget),Math.round(pct)+'% · yalnız bu günədək tarixli xərc qeydləri')+atlasMeter('calendar',elapsed,'Təqvim ayı',m.elapsed+' / '+m.total+' gün',Math.round(elapsed)+'% · ayın sonuna '+(m.total-m.elapsed)+' gün');
 if(atlasLast!==markup){atlasLast=markup;atlasOverview.innerHTML=markup;if(auroraAllowed()&&view==='dashboard')atlasOverview.querySelectorAll('.atlas-meter').forEach(el=>snStudioRestart(el,'atlas-pulse'));}
}
for(const hero of document.querySelectorAll('.aurora-hero')){
 const node=document.createElement('div');node.className='atlas-depth';node.setAttribute('aria-hidden','true');
 const arcs=Array.from({length:4},(_,i)=>'<ellipse class="atlas-arc" cx="1050" cy="150" rx="'+(210+i*45)+'" ry="'+(105+i*23)+'" transform="rotate(-16 1050 150)"/>').join('');
 const points=[[710,215],[793,112],[883,241],[976,60],[1100,105],[1164,218]].map(([x,y],i)=>'<circle class="atlas-star" cx="'+x+'" cy="'+y+'" r="'+(2+i%2)+'" style="--atlas-delay:'+i*100+'ms"/>').join('');
 node.innerHTML='<svg viewBox="0 0 1200 300" preserveAspectRatio="xMidYMid slice" focusable="false">'+arcs+points+'<path class="atlas-travel" d="M600 270C800 320 1120 40 1240 35"/></svg>';hero.prepend(node);
}
const atlasSteps=document.createElement('div');atlasSteps.className='atlas-action-steps';atlasSteps.setAttribute('aria-live','polite');document.querySelector('.v5tabs').insertAdjacentElement('afterend',atlasSteps);
function atlasTabLabel(){const i=v5Tabs.findIndex(x=>x[0]===v5Tab);if(i>=0)atlasSteps.innerHTML='<b>ALƏT QRUPU '+(i+1)+' / '+v5Tabs.length+'</b><span aria-hidden="true">·</span><strong>'+esc(v5Tabs[i][1])+'</strong>';}
document.querySelectorAll('[data-v5-tab]').forEach(b=>b.addEventListener('click',atlasTabLabel));atlasTabLabel();
const atlasPreviousRender=render;render=()=>{atlasPreviousRender();atlasDraw();};
