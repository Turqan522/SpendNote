/* Neural: local retrieval, history-fitted weekday model and deterministic scenarios. */
const NeuralCore=(()=>{
 const round=n=>Math.round(n*100)/100;
 const fold=s=>String(s).toLowerCase().replace(/ə/g,'e').replace(/ı/g,'i').normalize('NFD').replace(/\p{M}/gu,'');
 const aliases={xercler:'expense',xerc:'expense',xercleri:'expense',expenses:'expense',spending:'expense',spent:'expense',gelir:'income',maas:'income',salary:'income',qenaet:'saving',savings:'saving',yigim:'saving',hedef:'goal',goals:'goal',borc:'debt',abunelik:'subscription',abunelikler:'subscription',subscriptions:'subscription',qida:'food',neqliyyat:'transport',taksi:'taxi',kofe:'coffee',edv:'vat',kesbek:'cashback',ay:'month',tarix:'date'};
 const stop=new Set('a an the i my is of to for how much what me show and in did bu men ne qeder ucun ve ile haqqinda'.split(' '));
 const tokens=s=>fold(s).match(/[\p{L}\p{N}]+/gu)?.map(t=>aliases[t]||t).filter(t=>!stop.has(t))||[];
 function retrieve(docs,query,limit=6){
  const q=[...new Set(tokens(query))];if(!q.length)return [];
  const rows=docs.map(d=>({d,ts:tokens(d.search+' '+d.title+' '+d.body)})),n=rows.length;
  const df=new Map(q.map(t=>[t,rows.filter(r=>r.ts.includes(t)).length]));
  return rows.map(({d,ts})=>{const score=q.reduce((s,t)=>{const f=ts.filter(x=>x===t).length;return s+(f?Math.log(1+(n-(df.get(t)||0)+.5)/((df.get(t)||0)+.5))*f/(f+1.2*(.4+.6*ts.length/30)):0);},0);return {...d,score};}).filter(d=>d.score>0).sort((a,b)=>b.score-a.score||a.id.localeCompare(b.id)).slice(0,limit);
 }
 const mean=a=>a.reduce((s,x)=>s+x,0)/Math.max(1,a.length);
 function fit(days){
  const avg=mean(days.map(d=>d.amount));
  const weekday=Array.from({length:7},(_,w)=>{const a=days.filter(d=>d.weekday===w).map(d=>d.amount);return (a.reduce((s,x)=>s+x,0)+3*avg)/(a.length+3);});
  return {avg,weekday};
 }
 function learn(days){
  if(days.length<21||days.filter(d=>d.amount>0).length<7)return null;
  const train=days.slice(0,-7),test=days.slice(-7),model=fit(train);
  const mae=pred=>mean(test.map(d=>Math.abs(d.amount-pred(d))));
  const baseline=mae(()=>model.avg),weekday=mae(d=>model.weekday[d.weekday]);
  const selected=weekday<baseline?'weekday':'mean',all=fit(days);
  return {days:days.length,train:train.length,holdout:7,baselineMAE:round(baseline),weekdayMAE:round(weekday),selected,forecast:all.weekday.map(x=>round(selected==='weekday'?x:all.avg)),avg:round(all.avg)};
 }
 function future(p){
  const vals=['opening','income','expense','saving','purchase','inflation'].map(k=>p[k]);
  if(vals.some(x=>typeof x!=='number'||!Number.isFinite(x)||x<0||x>1e8)||p.inflation>100||![12,60].includes(p.months))throw Error('invalid scenario');
  let base=p.opening,withPurchase=p.opening-p.purchase,saved=0,first=withPurchase<0?0:null,firstBase=base<0?0:null;const points=[{month:0,base:round(base),purchase:round(withPurchase),saved:0}];
  for(let i=1;i<=p.months;i++){const expense=p.expense*Math.pow(1+p.inflation/100,(i-1)/12);base+=p.income-expense-p.saving;withPurchase+=p.income-expense-p.saving;saved+=p.saving;if(first===null&&withPurchase<0)first=i;if(firstBase===null&&base<0)firstBase=i;points.push({month:i,base:round(base),purchase:round(withPurchase),saved:round(saved)});}
  return {points,first,firstBase,end:points.at(-1)};
 }
 return {fold,tokens,retrieve,learn,future,round};
})();
if(typeof module!=='undefined'&&module.exports)module.exports=NeuralCore;
