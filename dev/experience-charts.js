/* SPENDNOTE EXPERIENCE — charts are read-only views of existing records. */
function snVizEsc(s){return esc(String(s));}
function snVizNum(n){return Number.isFinite(n)?n:0;}
function snVizMoney(n){return money(snVizNum(n));}
function snVizScale(n){if(Math.abs(n)>=1000000)return (n/1000000).toLocaleString('az-AZ',{maximumFractionDigits:1})+'m';if(Math.abs(n)>=1000)return (n/1000).toLocaleString('az-AZ',{maximumFractionDigits:1})+'k';return n.toLocaleString('az-AZ',{maximumFractionDigits:1});}
function snVizMeasures(items){const max=Math.max(1,...items.map(x=>Math.abs(snVizNum(x.value))));return '<div class="sn-amount-list">'+items.map(x=>'<div class="sn-measure"><div class="sn-measure-head"><span>'+snVizEsc(x.label)+'</span><strong>'+snVizEsc(snVizMoney(x.value))+'</strong></div><div class="sn-measure-track"><span class="'+(x.tone||'')+'" style="width:'+Math.max(0,Math.min(100,Math.abs(snVizNum(x.value))/max*100)).toFixed(3)+'%"></span></div></div>').join('')+'</div>';}
function snVizChart(id,items,series,label,opts={}){
 if(!items.length)return empty('Qrafik üçün hələ məlumat yoxdur.');
 const W=640,H=220,L=48,R=14,T=18,B=36,plotW=W-L-R,plotH=H-T-B,n=items.length;
 const vals=items.flatMap(x=>series.map(s=>snVizNum(x[s.key]))),lo=Math.min(0,...vals),hi=Math.max(1,...vals),range=hi-lo;
 const y=v=>T+plotH-(v-lo)/range*plotH,zero=y(0),step=plotW/n;
 let out='<svg class="sn-chart-svg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="'+snVizEsc(label)+'"><title>'+snVizEsc(label)+'</title>';
 for(let j=0;j<=4;j++){const v=lo+range*j/4,py=y(v);out+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+py+'" y2="'+py+'"/><text x="'+(L-7)+'" y="'+(py+3)+'" text-anchor="end">'+snVizEsc(snVizScale(v))+'</text>';}
 out+='<line class="axis" x1="'+L+'" x2="'+(W-R)+'" y1="'+zero+'" y2="'+zero+'"/>';
 if(opts.line){
  const pts=items.map((x,i)=>[L+step*(i+.5),y(snVizNum(x[series[0].key]))]);
  if(pts.length>1){const trace=pts.map(p=>p.map(q=>q.toFixed(2)).join(',')).join(' ');out+='<polygon fill="var(--sn-accent)" opacity=".08" points="'+pts[0][0]+','+zero+' '+trace+' '+pts.at(-1)[0]+','+zero+'"/><polyline class="trace" points="'+trace+'"/>';}
  items.forEach((x,i)=>{const p=pts[i],v=x[series[0].key];out+='<circle class="sn-point" tabindex="0" cx="'+p[0]+'" cy="'+p[1]+'" r="3.5" fill="var(--sn-accent)" aria-label="'+snVizEsc(x.label+': '+snVizMoney(v))+'"><title>'+snVizEsc(x.label+': '+snVizMoney(v))+'</title></circle>';});
 }else{
  const w=Math.min(34,step*.72/series.length);
  items.forEach((x,i)=>series.forEach((s,j)=>{const v=snVizNum(x[s.key]),cx=L+step*(i+.5)+(j-(series.length-1)/2)*w,py=y(v),h=Math.abs(py-zero),barClass=typeof s.tone==='function'?s.tone(x):s.tone;out+='<rect class="sn-point '+barClass+'" tabindex="0" x="'+(cx-w*.46).toFixed(2)+'" y="'+(v===0?zero-1:Math.min(py,zero)).toFixed(2)+'" width="'+(w*.91).toFixed(2)+'" height="'+Math.max(1,h).toFixed(2)+'" rx="2" aria-label="'+snVizEsc(x.label+' · '+s.label+': '+snVizMoney(v))+'"><title>'+snVizEsc(x.label+' · '+s.label+': '+snVizMoney(v))+'</title></rect>'; }));
 }
 const every=opts.every||Math.max(1,Math.ceil(n/8));items.forEach((x,i)=>{if(i%every===0||i===n-1){if(i===n-1&&i>0&&(i-1)%every===0&&every>1)return;out+='<text x="'+(L+step*(i+.5))+'" y="'+(H-13)+'" text-anchor="middle">'+snVizEsc(x.short??x.label)+'</text>';}});
 return out+'</svg>';
}
function snVizPanel(title,html,note=''){return '<div class="sn-chart-panel"><h3>'+snVizEsc(title)+'</h3>'+html+(note?'<p class="note">'+snVizEsc(note)+'</p>':'')+'</div>';}
function snVizSet(id,html){const el=$(id);if(el&&el.innerHTML!==html)el.innerHTML=html;}
function snVizMonthData(f,m){return Array.from({length:m.total},(_,i)=>{const date=f.m+'-'+String(i+1).padStart(2,'0');return {label:date,short:String(i+1),actual:sum(f.actual.filter(x=>x.date===date)),amount:sum(m.xs.filter(x=>x.date===date)),future:date>f.t};});}
function snVizDraw(){
 const m=metrics(),f=v3Facts(),p=m.ai||model(),days=snVizMonthData(f,m),actualDays=days.filter(x=>!x.future),last7=actualDays.slice(-7),todayMonth=dateOf(f.t);
 snVizSet('snDashboardTrend',snVizChart('snDashboardTrend',last7,[{key:'actual',label:'Qeyd olunan xərc',tone:'bar-actual'}],'Son 7 təqvim günü üzrə bu ay qeyd edilən xərclər',{every:1})+'<p class="note">Bu ayın son '+last7.length+' təqvim günü · boş gün sıfır qeyd deməkdir.</p>');
 snVizSet('snDashboardBudget',snVizMeasures([{label:'Bu günədək qeyd olunan xərc',value:f.spent},{label:'Aylıq büdcə',value:state.budget,tone:'blue'},{label:'Ay sonu proqnozu',value:p.point,tone:'warm'}])+'<div class="sn-chart-legend"><span><i></i> Qeyd</span><span><i class="secondary"></i> Limit</span><span><i class="warm"></i> Proqnoz</span></div><p class="note">Proqnoz zəmanət deyil; planlı ödənişləri nəzərə alır.</p>');
 snVizSet('dailyChart',snVizChart('dailyChart',days,[{key:'amount',label:'Xərc',tone:x=>x.future?'bar-planned':'bar-actual'}],'Ayın günləri üzrə qeyd edilmiş və gələcək tarixli xərc qeydləri',{every:5})+'<div class="sn-chart-legend"><span><i></i> Bu günədək qeyd</span><span><i class="secondary"></i> Gələcək tarixli qeyd</span></div>');
 const months=Array.from({length:6},(_,i)=>{const monthKey=v3MonthOffset(f.m,i-5);return {label:monthKey,short:labels[Number(monthKey.slice(5))-1].slice(0,3),income:sum(f.d.income.filter(x=>x.date<=f.t&&x.date.slice(0,7)===monthKey)),expense:sum(state.expenses.filter(x=>x.date<=f.t&&x.date.slice(0,7)===monthKey))};});
 snVizSet('v3Trend',snVizChart('v3Trend',months,[{key:'income',label:'Gəlir',tone:'bar-income'},{key:'expense',label:'Xərc',tone:'bar-expense'}],'Altı ay üzrə qeyd edilən gəlir və xərclər',{every:1})+'<div class="sn-chart-legend"><span><i></i> Gəlir</span><span><i class="warm"></i> Xərc</span></div>'+v5Table(['Ay','Gəlir','Xərc'],months.map(x=>[x.label,money(x.income),money(x.expense)])));
 const health=v4Health(),hEl=$('snHealthVisual');if(hEl){const score=health.score===null?0:health.score;snVizSet('snHealthVisual','<div class="sn-health-layout"><div class="sn-health-ring" style="--sn-score:'+score+'"><div><b>'+(health.score===null?'—':score)+'</b><small>100 üzərindən</small></div></div><div><span class="sn-chart-label">Məlumat əhatəsi</span><p><b>'+health.max+'%</b> · daxili qayda əsaslı indeks. Kredit balı deyil.</p></div></div>');}
 const d=v5Data(),t=f.t,receivedVat=SN5.total(d.vat.filter(x=>x.status==='received'&&x.received?.startsWith(f.m)).map(x=>x.actual)),pendingVat=SN5.total(d.vat.filter(x=>x.status==='submitted'||x.status==='new'&&shiftDay(x.date,90)>=t).map(x=>SN5.vat(x.amount,x.method))),receivedOther=SN5.total(d.refunds.filter(x=>x.status==='received'&&x.received?.startsWith(f.m)).map(x=>x.actual)),pendingOther=sum(d.refunds.filter(x=>x.status==='pending')),confirmed=sum(d.savings.filter(x=>x.status==='confirmed'&&x.date.startsWith(f.m))),potential=sum(d.savings.filter(x=>x.status==='potential'));
 snVizSet('snRecoveryVisual',snVizMeasures([{label:'Bu ay alınan ƏDV',value:receivedVat},{label:'Potensial / gözlənilən ƏDV',value:pendingVat,tone:'blue'},{label:'Bu ay alınan digər geri ödəniş',value:receivedOther},{label:'Gözlənilən digər geri ödəniş',value:pendingOther,tone:'blue'}]));
 snVizSet('snSavingsVisual',snVizMeasures([{label:'Bu ay özün təsdiqlədiyin qənaət',value:confirmed},{label:'Potensial qənaət qeydləri',value:potential,tone:'warm'}])+'<p class="note">Geri ödənişlər ayrı izlənir. Potensial məbləğ faktiki qənaət deyil.</p>');
 const inf=SN5.inflation(d.prices);snVizSet('snInflationVisual',inf.index===null?empty('Müqayisəli məhsul qiymətləri daxil edildikdə qrafik görünəcək.'):snVizMeasures([{label:'Baza səbəti',value:inf.base,tone:'blue'},{label:'Son müşahidə ilə eyni səbət',value:inf.current,tone:inf.delta>0?'warm':''}]));
 const hist=d.forecasts.filter(x=>typeof x.actual==='number').slice().sort((a,b)=>a.date.localeCompare(b.date)).slice(-6).map(x=>({label:x.date+' → '+x.target,short:x.date.slice(5),prediction:x.prediction,actual:x.actual}));snVizSet('snAccuracyVisual',hist.length?snVizChart('snAccuracyVisual',hist,[{key:'prediction',label:'Proqnoz',tone:'bar-planned'},{key:'actual',label:'Təsdiqli fakt',tone:'bar-actual'}],'Təsdiqlənmiş proqnozların faktiki qeydlərlə müqayisəsi',{every:1})+'<div class="sn-chart-legend"><span><i class="secondary"></i> Proqnoz</span><span><i></i> Faktiki</span></div>':empty('Bağlanmış dövrün faktiki cəmini təsdiqlədikdə müqayisə görünəcək.'));
 const subs=state.subs.slice().sort((a,b)=>b.amount-a.amount).slice(0,6);snVizSet('snSubVisual',subs.length?snVizMeasures(subs.map(x=>({label:x.name,value:x.amount}))):empty('Abunəliklər əlavə olunduqda məbləğ bölgüsü görünəcək.'));
 // Chart labels for simulation use the existing model output; no new forecast.
 snVizSet('snRiskVisual',snVizMeasures([{label:'Ay sonu proqnozu',value:p.point,tone:p.point>state.budget?'warm':''},{label:'Aylıq büdcə',value:state.budget,tone:'blue'},...(p.enough?[{label:'80% intervalının aşağı həddi',value:p.low,tone:'neutral'},{label:'80% intervalının yuxarı həddi',value:p.high,tone:'neutral'}]:[])])+'<p class="note">'+(p.risk===null?'Simulyasiya ehtimalı üçün məlumat kifayət deyil.':'Limit aşımı simulyasiya tezliyi: '+Math.round(p.risk*100)+'%. Kalibrasiya olunmuş ehtimal deyil.')+'</p>');
}
const snVizPreviousRender=render;
render=()=>{snVizPreviousRender();snVizDraw();};
const snVizPreviousGo=go;
function snSetMobileMenu(open){const b=$('snMobileMenu');b.setAttribute('aria-expanded',String(open));document.querySelector('.sidebar').classList.toggle('sn-menu-open',open);}
$('snMobileMenu').onclick=()=>snSetMobileMenu($('snMobileMenu').getAttribute('aria-expanded')!=='true');
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('snMobileMenu').getAttribute('aria-expanded')==='true'){snSetMobileMenu(false);$('snMobileMenu').focus();}});
go=v=>{snSetMobileMenu(false);snVizPreviousGo(v);const el=$('view-'+v);if(el&&!el.hidden){el.classList.remove('sn-enter');void el.offsetWidth;el.classList.add('sn-enter');}if(typeof window.matchMedia==='function'&&window.matchMedia('(max-width: 850px)').matches){const active=document.querySelector('.nav button.active');if(active&&typeof active.scrollIntoView==='function')active.scrollIntoView({block:'nearest',inline:'nearest',behavior:'auto'});}};
/* Preserve existing numerical results; richer SVG for the existing paired Digital Twin. */
v4TwinChart=curves=>{
 if(!curves.length)return empty('Qrafik üçün ssenari yoxdur.');
 const W=640,H=220,L=53,R=17,T=19,B=36,vals=curves.flatMap(x=>[x.a,x.b]),min=Math.min(0,...vals),max=Math.max(1,...vals),range=max-min||1,x=i=>L+i/Math.max(1,curves.length-1)*(W-L-R),y=v=>T+(max-v)/range*(H-T-B);
 let svg='<svg class="sn-chart-svg" viewBox="0 0 640 220" role="img" aria-label="Nümunə ssenarisində alışla və alışsız pul axını"><title>Alışla və alışsız nümunə pul axını</title>';
 for(let i=0;i<=4;i++){const v=min+range*i/4,py=y(v);svg+='<line class="grid" x1="'+L+'" x2="'+(W-R)+'" y1="'+py+'" y2="'+py+'"/><text x="'+(L-6)+'" y="'+(py+3)+'" text-anchor="end">'+snVizEsc(snVizScale(v))+'</text>';}
 svg+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+y(0)+'" y2="'+y(0)+'" stroke="var(--muted)" stroke-dasharray="4 4"/>';
 for(const [key,cls] of [['a','trace'],['b','trace sn-line-b']]){const pts=curves.map((p,i)=>x(i).toFixed(2)+','+y(p[key]).toFixed(2)).join(' ');svg+='<polyline class="'+cls+'" points="'+pts+'"/>';}
 const stride=Math.max(1,Math.floor((curves.length-1)/5));curves.forEach((p,i)=>{if(i%stride===0||i===curves.length-1){if(i===curves.length-1&&i%stride!==0&&i%stride<stride/2)return;svg+='<text x="'+x(i)+'" y="'+(H-13)+'" text-anchor="'+(i===0?'start':i===curves.length-1?'end':'middle')+'">'+snVizEsc(p.date.slice(5))+'</text>';for(const key of ['a','b'])svg+='<circle class="sn-point" tabindex="0" cx="'+x(i)+'" cy="'+y(p[key])+'" r="3.5" fill="'+(key==='a'?'var(--sn-accent)':'#d6a061')+'"><title>'+snVizEsc(p.date+' · '+(key==='a'?'Alışsız':'Alışla')+' '+money(p[key]))+'</title></circle>';}});
 return '<div class="sn-chart-panel"><h3>Nümunə pul axını trayektoriyası · AZN</h3>'+svg+'</svg><div class="sn-chart-legend"><span><i></i> Alışsız</span><span><i class="warm"></i> Alışla</span><span>– – Sıfır xətti</span></div><p class="note">Qrafik bir nümunə trayektoriyasını göstərir; cədvəldə median və risk var.</p></div>';
};
