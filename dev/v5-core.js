
/* SPENDNOTE_V5_CORE — pure functions, cents and explicit assumptions. */
const SN5=(()=>{
 const cent=n=>Math.round(Number(n)*100), money=n=>Math.round(n*100)/100;
 const total=xs=>xs.reduce((a,b)=>a+cent(b),0)/100;
 const clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 function date(s,n){const d=new Date(s+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
 function days(a,b){return Math.round((Date.parse(a+'T12:00:00Z')-Date.parse(b+'T12:00:00Z'))/86400000);}
 function vat(vatAmount,method){return money(vatAmount*(method==='card'?.175:.05));}
 function survival({cash,mandatory,reserve,until,today}){const n=Math.max(0,days(until,today)),free=money(cash-mandatory-reserve);return {days:n,free,limit:n>0?Math.max(0,Math.floor(free*100/n)/100):0,shortfall:Math.max(0,-free)};}
 function rescue(gap,options){let left=cent(Math.max(0,gap));const rows=[];for(const x of options){const max=cent(x.max),used=Math.min(left,max);if(used>0){rows.push({...x,amount:used/100});left-=used;}}return {rows,remaining:left/100,saving:total(rows.map(x=>x.amount))};}
 function installment({cash,down,monthly,months,fees}){const cost=total([down,monthly*months,fees]);return {cost,extra:money(cost-cash),monthly:money(monthly),financed:Math.max(0,money(cash-down))};}
 function impact(cost,monthly){return monthly>0?Math.ceil(cost/monthly*30):null;}
 // Exact enumeration of store subsets. Each product must have a known offer.
 // Offer prices refer to one standardized unit. Store fee is charged once.
 function basket(items,offers,fees,maxStores){const stores=[...new Set(offers.map(x=>x.store))];if(stores.length>10)throw Error('Maksimum 10 market müqayisə edilə bilər.');let best=null,one=null;
 for(let mask=1;mask<(1<<stores.length);mask++){const selected=stores.filter((_,i)=>mask&(1<<i));if(selected.length>maxStores)continue;let lines=[],ok=true;
 for(const item of items){const choices=offers.filter(o=>o.product===item.product&&selected.includes(o.store)).sort((a,b)=>a.price-b.price);if(!choices.length){ok=false;break;}const offer=choices[0];lines.push({product:item.product,qty:item.qty,store:offer.store,price:offer.price,cost:money(offer.price*item.qty)});}
 if(!ok)continue;const used=[...new Set(lines.map(x=>x.store))],travel=total(used.map(x=>fees[x]??0)),cost=total([...lines.map(x=>x.cost),travel]);const result={cost,travel,stores:used,lines};if(!best||cost<best.cost)best=result;if(used.length===1&&(!one||cost<one.cost))one=result;}
 return {best,one};}
 // Matched-item fixed-quantity price index; excluded nonmatching observations.
 function inflation(rows){const groups=new Map();for(const x of rows){const key=x.product+'|'+x.unit;if(!groups.has(key))groups.set(key,[]);groups.get(key).push(x);}const pairs=[];for(const a of groups.values()){a.sort((x,y)=>x.date.localeCompare(y.date));const first=a[0],last=a.at(-1);if(first.date===last.date||first.price<=0)continue;pairs.push({product:first.product,unit:first.unit,from:first.date,to:last.date,base:first.price,latest:last.price,qty:first.qty,old:money(first.price*first.qty),now:money(last.price*first.qty)});}const base=total(pairs.map(x=>x.old)),current=total(pairs.map(x=>x.now));return {pairs,base,current,index:base>0?100*(current/base-1):null,delta:money(current-base)};}
 function reconcile(candidate,existing){return existing.filter(x=>Math.abs(cent(x.amount)-cent(candidate.amount))<=1&&Math.abs(days(x.date,candidate.date))<=2).map(x=>({...x,score:(x.date===candidate.date?50:25)+(x.name.toLowerCase()===candidate.name.toLowerCase()?50:0)})).sort((a,b)=>b.score-a.score).slice(0,10);}
 function feeChanges(xs){const groups=new Map();for(const x of xs){const k=x.key;if(!groups.has(k))groups.set(k,[]);groups.get(k).push(x);}return [...groups.values()].filter(a=>a.length>1).map(a=>{a.sort((x,y)=>x.date.localeCompare(y.date));const last=a.at(-1),prev=a.at(-2);return {name:last.name,prev:prev.amount,next:last.amount,date:last.date,delta:money(last.amount-prev.amount),pct:prev.amount?100*(last.amount/prev.amount-1):null};}).filter(x=>x.delta>0);}
 function accuracy(xs){const done=xs.filter(x=>typeof x.actual==='number');if(!done.length)return {n:0,mae:null,wape:null};const error=done.reduce((a,x)=>a+Math.abs(x.actual-x.prediction),0),den=done.reduce((a,x)=>a+Math.abs(x.actual),0);return {n:done.length,mae:money(error/done.length),wape:den?100*error/den:null};}
 function allocation(income,needs,reserve,goal,flex){const requested=total([needs,reserve,goal,flex]);return {requested,remaining:money(income-requested),shortfall:Math.max(0,money(requested-income))};}
 return {cent,money,total,clamp,date,days,vat,survival,rescue,installment,impact,basket,inflation,reconcile,feeChanges,accuracy,allocation};
})();
if(typeof module!=='undefined')module.exports=SN5;
