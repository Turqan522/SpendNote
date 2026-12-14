/* SpendNote bilingual UI. Translation is presentation-only: never changes financial records, IDs or input values. */
const SN_LANGUAGE_KEY='spendnote.ui.language.v1';
let snLanguage='az';
try{if(localStorage.getItem(SN_LANGUAGE_KEY)==='en')snLanguage='en';}catch{}
const snLanguageBar=document.createElement('div');snLanguageBar.className='sn-language';snLanguageBar.id='snLanguage';snLanguageBar.setAttribute('role','group');snLanguageBar.setAttribute('aria-label','Dil / Language');
snLanguageBar.innerHTML='<button id="snLangAz" type="button" lang="az" aria-label="Azərbaycan dili">AZ</button><button id="snLangEn" type="button" lang="en" aria-label="English">EN</button>';
document.querySelector('.top-actions').insertBefore(snLanguageBar,$('v3Theme'));
const snRegexEscape=s=>s.replace(/[.*+?^$(){}|[\]\\]/g,'\\$&');
const snLongKeys=Object.keys(SN_EN).filter(k=>k.length>=13&&/[əğıöüşçƏĞİÖÜŞÇ]/u.test(k)).sort((a,b)=>b.length-a.length);
const snLongRegex=new RegExp('(?<![\\p{L}\\p{N}])(?:'+snLongKeys.map(snRegexEscape).join('|')+')(?![\\p{L}\\p{N}])','gu');
const snMonthNames=['Yanvar','Fevral','Mart','Aprel','May','İyun','İyul','Avqust','Sentyabr','Oktyabr','Noyabr','Dekabr'];
const snPatterns=[
 [/^(\d+) xərc qeydi$/u,'$1 expense records'],[/^(\d+) aktiv abunəlik$/u,'$1 active subscriptions'],[/^(-?\d+)% istifadə olunub$/u,'$1% used'],[/^(-?\d+)% istifadə edilib\.?$/u,'$1% used'],
 [/^(\d+) xəbərdarlıq$/u,'$1 alerts'],[/^(\d+) nəticə$/u,'$1 results'],[/^(\d+) alət$/u,'$1 tools'],[/^(\d+) planlı qeyd$/u,'$1 planned records'],[/^(\d+) qeyd · Cəmi (.+)$/u,'$1 records · Total $2'],
 [/^(.+ ₼) qalıb\.?$/u,'$1 remaining'],[/^(\d+) gün$/u,'$1 days'],[/^(\d+) \/ (\d+) gün$/u,'$1 / $2 days'],[/^(\d+)% · ayın sonuna (\d+) gün$/u,'$1% · $2 days left in the month'],
 [/^(\d+)% · yalnız bu günədək tarixli xərc qeydləri$/u,'$1% · only expenses dated through today'],
 [/^(\d+)% · (.+ ₼) qalıb$/u,'$1% · $2 remaining'],[/^Məlumat əhatəsi (\d+)%$/u,'Data coverage $1%'],
 [/^Bu ayın son (\d+) təqvim günü · boş gün sıfır qeyd deməkdir\.$/u,'Last $1 calendar days of this month · an empty day means no recorded expense.'],
 [/^Cari temp davam edərsə, ay sonu limit (.+ ₼) aşıla bilər\.$/u,'At the current pace, the month-end budget may be exceeded by $1.'],
 [/^Qarşıdakı planlı ödənişlər daxil proqnoz (.+ ₼)\.$/u,'Forecast including upcoming scheduled payments: $1.'],
 [/^(.+) — gecikmiş ödəniş$/u,'$1 — overdue payment'],[/^(.+) — yaxınlaşan ödəniş$/u,'$1 — upcoming payment'],[/^(.+) — borc ödənişi$/u,'$1 — debt payment'],
 [/^Müraciət üçün (\d+) gün$/u,'$1 days to apply'],[/^Alınıb · (.+)$/u,'Received · $1'],[/^Müraciət edilib · gözləmə (.+)$/u,'Submitted · waiting until $1'],
 [/^(.+) · bu gün$/u,'$1 · today'],[/^(.+) · çek$/u,'$1 · receipt'],[/^Son yığımı geri al \((.+)\)$/u,'Undo last saving ($1)'],
 [/^Bu ay qeyd: (.+) gəlir · (.+) yığım · (\d+) hədəf$/u,'This month: $1 income · $2 savings · $3 goals'],
 [/^(\d+) uyğun qeyd · (\d+) ötürülən sətir$/u,'$1 valid records · $2 skipped rows'],
 [/^(\d+) gün gecikmə$/u,'$1 days overdue'],[/^(\d+) gün qalıb$/u,'$1 days left'],[/^(\d+) sətir$/u,'$1 lines'],
 [/^ALƏT QRUPU (\d+) \/ (\d+)$/u,'TOOL GROUP $1 / $2'],
 [/^· (\d\d\.\d\d\.\d{4})\. Avtomatik müraciət yoxdur\.$/u,'· $1. No automatic application.'],
 [/^\/ ay$/u,'/ month'],[/^(.+) \(gecikmiş ödənişlər daxil\)$/u,'$1 (including overdue payments)'],
 [/^(.+ ₼) potensial kəsir$/u,'$1 potential shortfall'],[/^(.+ ₼) potensial qalıq$/u,'$1 potential surplus'],
 [/^Qəbul edilmiş hipotetik azalma: (.+)\. Yeni proqnoz \(eyni fərziyyələr\): (.+)\.$/u,'Accepted hypothetical reduction: $1. Updated forecast (same assumptions): $2.'],
 [/^Plan gəliri (.+) aşır\.$/u,'Allocation exceeds income by $1.'],
 [/^Hədəf (.+) · qalan (.+)$/u,'Target $1 · remaining $2'],
 [/^Son müşahidə: (.+) · dəyişmə (.+)$/u,'Latest observation: $1 · change $2']
];
function snTranslateCore(value){
 if(value==='Abunəliklər əlavə olunduqda məbləğ bölgüsü görünəcək.')return 'Add subscriptions to see the breakdown.';
 if(value==='Xərc geri alındı.')return 'Expense undone.';
 if(typeof value==='string'&&value.includes(' · ')){
  const parts=value.split(' · ');
  if(parts.length===2 && Object.values(CATS).some(c=>c.name===parts[0])){
   return snTranslateCore(parts[0])+' · '+snTranslateCore(parts[1]);
  }
  const due=parts[1].match(/^(\d+) gün (qalıb|gecikib)$/);
  if(parts.length===2 && (due||parts[1]==='Bu gün')){
   const status=due?due[1]+(due[1]==='1'?' day ':' days ')+(due[2]==='qalıb'?'left':'overdue'):'Today';
   return snTranslateCore(parts[0])+' · '+status;
  }
 }
 const s=String(value);if(Object.hasOwn(SN_EN,s))return SN_EN[s];
 for(const [pat,replacement] of snPatterns)if(pat.test(s))return s.replace(pat,replacement);
 let out=s.replace(snLongRegex,k=>SN_EN[k]);
 // Date labels and chart axes, without altering any date IDs.
 out=out.replace(/\b(\d{1,2}) (Yanvar|Fevral|Mart|Aprel|May|İyun|İyul|Avqust|Sentyabr|Oktyabr|Noyabr|Dekabr)(?=$|[\s:])/gu,(_,n,m)=>n+' '+SN_EN[m]);
 out=out.replace(/^(Yanvar|Fevral|Mart|Aprel|May|İyun|İyul|Avqust|Sentyabr|Oktyabr|Noyabr|Dekabr)( \d{4})$/u,(_,m,y)=>SN_EN[m]+y);
 if(/^[^a-zA-ZəğıöüşçƏĞİÖÜŞÇ]*[^ ]*\s/u.test(s)){for(const k of Object.keys(CATS)){const az=CATS[k].name;if(s.endsWith(' '+az))out=s.slice(0,-az.length)+(SN_EN[az]||az);}}
 return out;
}
function snTr(value){if(snLanguage!=='en'||typeof value!=='string')return value;const trimmed=value.trim();if(!trimmed)return value;const out=snTranslateCore(trimmed);return value.slice(0,value.indexOf(trimmed))+out+value.slice(value.indexOf(trimmed)+trimmed.length);}
function snLocaleSearch(value){return snLanguage==='en'?value+' '+snTr(value):value;}
const snOriginalTexts=new Map(),snOriginalAttrs=new Map();
const snTextSkip='[lang=az]:not(html),[lang=en]:not(html),#dayBalance,.day-row,script,style,textarea,code,pre,.chat-msg.user,.chat-msg.bot,.neural,.sn-auth,.sn-account-trigger';
function snUserStrings(){const out=new Set();function walk(v){if(!v||typeof v!=='object')return;for(const [k,x] of Object.entries(v)){if(typeof x==='string'&&['name','store','product','account','note','memory','evidence','detail','unit','text','description','username'].includes(k)&&x.trim())out.add(x.trim());else if(typeof x==='object')walk(x);}}walk(state);return out;}
function snProtectText(parent,value,users){
 if(!parent)return value;
 const isUserData=parent.closest('.row-main b,.v3line b,.v5row b,.v4table td,option,.row-main small,.v5row .note,.v3line .note');
 if(isUserData&&users.has(value.trim()))return value;
 if(parent.closest('.row-main b'))return value;
 return snTr(value);
}
const snAttrs=['placeholder','aria-label','title','data-example','data-ask'];
let snTranslatePending=false;
const snLocaleObserver=new MutationObserver(()=>{if(snLanguage==='en'&&!snTranslatePending){snTranslatePending=true;queueMicrotask(()=>{snTranslatePending=false;snApplyEnglish();});}});
function snObserveLocale(){snLocaleObserver.observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:snAttrs});}
function snApplyEnglish(){
 if(snLanguage!=='en')return;
 snLocaleObserver.disconnect();
 const users=snUserStrings();
 for(const [node] of snOriginalTexts)if(!node.isConnected)snOriginalTexts.delete(node);
 for(const [node] of snOriginalAttrs)if(!node.isConnected)snOriginalAttrs.delete(node);
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let node;
 while(node=walker.nextNode()){
  const p=node.parentElement;if(!p||p.closest(snTextSkip)||p.closest('#snLanguage'))continue;
  const old=snOriginalTexts.get(node);if(old&&node.nodeValue===old.en)continue;
  if(p.tagName==='OPTION'&&!p.hasAttribute('value'))p.value=p.textContent;
  const before=node.nodeValue,next=snProtectText(p,before,users);
  if(next!==before){snOriginalTexts.set(node,{az:before,en:next});node.nodeValue=next;}else if(old)snOriginalTexts.delete(node);
 }
 for(const el of document.body.querySelectorAll(snAttrs.map(a=>'['+a+']').join(','))){
  if(el.closest('#snLanguage')||el.closest('.chat-msg.user')||el.closest('.neural,.sn-auth,.sn-account-trigger'))continue;
  let records=snOriginalAttrs.get(el)||new Map();
  for(const attr of snAttrs){const val=el.getAttribute(attr);if(val===null)continue;const old=records.get(attr);if(old&&val===old.en)continue;const next=snTr(val);if(next!==val){records.set(attr,{az:val,en:next});el.setAttribute(attr,next);}else records.delete(attr);}
  if(records.size)snOriginalAttrs.set(el,records);else snOriginalAttrs.delete(el);
 }
 snObserveLocale();
}
function snRestoreAzerbaijani(){
 snLocaleObserver.disconnect();
 for(const [node,record] of snOriginalTexts)if(node.isConnected&&node.nodeValue===record.en)node.nodeValue=record.az;
 for(const [el,records] of snOriginalAttrs)if(el.isConnected)for(const [attr,r] of records)if(el.getAttribute(attr)===r.en)el.setAttribute(attr,r.az);
 snOriginalTexts.clear();snOriginalAttrs.clear();
}
function snSetLanguage(lang){
 if(!['az','en'].includes(lang))return;
 if(lang==='az')snRestoreAzerbaijani();
 snLanguage=lang;document.documentElement.lang=lang;
 document.title=lang==='en'?'SpendNote — Take control of your money':'SpendNote — Puluna nəzarət et';
 $('snLangAz').setAttribute('aria-pressed',String(lang==='az'));$('snLangEn').setAttribute('aria-pressed',String(lang==='en'));
 try{localStorage.setItem(SN_LANGUAGE_KEY,lang);}catch{}
 if(lang==='en')snApplyEnglish();
}
$('snLangAz').onclick=()=>snSetLanguage('az');$('snLangEn').onclick=()=>snSetLanguage('en');
// Preserve native dialogs and all submitted values; only translate app-supplied prompt wording.
const snNativeConfirm=window.confirm.bind(window),snNativePrompt=window.prompt.bind(window),snNativeAlert=window.alert.bind(window);
window.confirm=msg=>snNativeConfirm(snTr(String(msg)));window.prompt=(msg,value)=>snNativePrompt(snTr(String(msg)),value);window.alert=msg=>snNativeAlert(snTr(String(msg)));
function snEnglishExpense(value){
 if(snLanguage!=='en')return value;
 return String(value).replace(/\bday before yesterday\b/gi,'srağagün').replace(/\byesterday\b/gi,'dünən').replace(/\btoday\b/gi,'bu gün').replace(/\btomorrow\b/gi,'sabah').replace(/\b(?:i\s+)?(?:spent|paid|bought)\b/gi,' ').replace(/\b(?:on|for)\b(?=\s+[a-z])/gi,' ').replace(/\b(?:a|an|the)\b(?=\s+[a-z])/gi,' ').replace(/\s+/g,' ').trim();
}
const snLocaleOldParse=parse,snLocaleOldParseMany=parseMany;
parse=text=>snLocaleOldParse(snEnglishExpense(text));
parseMany=text=>snLocaleOldParseMany(snEnglishExpense(text));
// The local English Copilot uses the same pre-existing statistics and model results.
const snAzAnswer=answer;
function snEnglishAnswer(q){
 const n=SN.fold(q),f=v3Facts(),{m,p,an,rec}=insights(),d=v5Data(),g=group(m.xs);
 const catName=k=>SN_EN[CATS[k].name]||CATS[k].name;
 if(/\bvat\b|\bedv\b/.test(n)){const pending=d.vat.filter(x=>x.status!=='received'&&(x.status==='submitted'||shiftDay(x.date,90)>=today()));return 'Tracked potential VAT refund: '+money(SN5.total(pending.map(x=>SN5.vat(x.amount,x.method))))+'. Confirm your application separately on the official portal.';}
 if(/cashback|refund|kesbek/.test(n))return 'Expected refunds: '+money(sum(d.refunds.filter(x=>x.status==='pending')))+'. Not automatically included in the balance.';
 if(/inflation|inflyasiya/.test(n)){const x=SN5.inflation(d.prices);return x.index===null?'Not enough comparable price data.':'Recorded personal basket price difference: '+x.index.toFixed(1)+'%. Not official inflation.';}
 if(/salary|payday|next income|novbeti maas/.test(n))return 'In Savings Lab → Payday & risk, enter available cash, your next income date and protected reserve.';
 if(/verified saving|confirmed saving/.test(n))return 'Savings you confirmed this month: '+money(sum(d.savings.filter(x=>x.status==='confirmed'&&x.date.startsWith(month()))))+'. VAT and refunds are tracked separately.';
 if(/health score|saglamliq bal/.test(n)){const x=v4Health();return x.score===null?'Not enough data for the index.':'Internal index: '+x.score+'/100; data coverage '+x.max+'%. Not a credit score.';}
 if(/digital twin|purchase|can i buy|can i afford/.test(n))return 'In AI Future, enter the purchase amount, date, starting cash and income assumption. Scenarios with and without the purchase will be compared.';
 if(/emergency fund|ehtiyat fond/.test(n)){const x=v4Data().emergency;return 'Emergency reserve: '+money(x.reserve)+', target: '+money(x.essential*x.months)+'.';}
 if(/debt|borc/.test(n))return 'Recorded outstanding debt: '+money(v3Sum(v4Data().debts.map(x=>x.balance)))+'. Interest and fees are not included.';
 if(/weekly|heftelik/.test(n)){const w=v4Week();return 'Weekly report · '+w.start+' – '+w.t+'\nExpenses: '+money(w.spent)+' ('+w.xs.length+' records)\nPrevious 7 days: '+(w.prior.length?money(w.before):'No records')+'\nLargest category: '+(w.top?catName(w.top.k)+' · '+money(w.top.amount):'—')+'\nRecording streak: '+v4Streak()+' days. Records may be incomplete.';}
 if(/goal|hedef/.test(n))return f.d.goals.length?f.d.goals.map(x=>{const a=v3GoalStats(x,f.t);return x.name+': '+money(a.saved)+' / '+money(x.target)+'. '+money(a.left)+' remaining.'+(a.weekly!==null?' About '+money(a.weekly)+' per week required.':'');}).join('\n'):'Create your first savings goal in Planner.';
 if(/income|cash flow|gelir/.test(n))return 'Recorded income this month: '+money(f.income)+', expenses through today: '+money(f.spent)+', savings: '+money(f.saved)+'. Net recorded cash flow: '+money(f.balance)+'. This is not a bank balance.';
 if(/last month|previous month|comparison/.test(n))return f.previous.length?'Through the same day of each month: last month '+money(f.prior)+', this month '+money(f.spent)+'. Recorded difference: '+money(f.spent-f.prior)+'.':'No previous-month records for comparison.';
 if(/small expense|micro/.test(n))return f.micro.length?f.micro.length+' non-subscription expenses of 10 AZN or less total '+money(v3Sum(f.micro.map(x=>x.amount)))+' this month.':'No expense records within this threshold this month.';
 if(/category limit/.test(n))return f.limits.length?f.limits.map(x=>catName(x.k)+': '+money(x.used)+' / '+money(x.cap)).join('\n'):'Set category limits in Planner.';
 if(/subscription|netflix|spotify|abune/.test(n))return state.subs.length+' active subscriptions total '+money(sum(state.subs))+' per month ('+money(sum(state.subs)*12)+' per year). Expected payments this month: '+money(m.up)+'. '+dueSubs().slice(0,4).map(x=>x.name+': '+money(x.amount)+' ('+x.next+')').join('; ')+'. '+rec.length+' potential recurring expenses detected.';
 if(/anomal|suspicious|unusual/.test(n))return an.length?an.map(x=>x.name+': '+money(x.amount)+', previous typical amount '+money(x.typical)+'.').join('\n'):'No anomaly signal. With limited data, this does not mean all expenses are normal.';
 if(/risk|forecast|budget|daily limit|proqnoz/.test(n))return 'Recorded expenses this month: '+money(m.used)+'. Month-end forecast: '+money(p.point)+'. '+(p.risk===null?'Insufficient data for a simulation risk estimate.':'Budget exceeded in '+Math.round(p.risk*100)+'% of simulations (not a calibrated probability).')+' Estimated available daily limit: '+money(p.safe)+'. This is a statistical estimate.';
 if(/saving|save|qenaet/.test(n)){const a=g.filter(x=>['food','shopping','entertainment','transport'].includes(x.k)).slice(0,3);return a.length?'Review discretionary expenses:\n'+a.map(x=>catName(x.k)+': '+money(x.amount)+'. A 15% reduction at this level could make a difference of '+money(x.amount*.15)+'.').join('\n')+'\nDo not automatically reduce essential spending; review your own scenario.':'Add more expense records for savings analysis.';}
 if(/most|largest|top|category breakdown|en cox/.test(n))return g.length?'Largest category: '+catName(g[0].k)+' '+money(g[0].amount)+'\n'+g.slice(0,5).map(x=>catName(x.k)+': '+money(x.amount)).join('\n'):'No records this month.';
 const aliases={food:/coffee|food|restaurant|lunch|dinner|cafe/,transport:/transport|taxi|bus|fuel|metro/,shopping:/groceries|grocery|shopping|market|supermarket/,education:/education|course|book/,health:/health|pharmacy|medicine|doctor/,entertainment:/entertainment|cinema|gaming/,home:/rent|housing|utilities|electricity/};
 const cat=Object.entries(aliases).find(([k,rx])=>rx.test(n)&&Object.hasOwn(CATS,k))?.[0];
 if(cat){const xs=m.xs.filter(x=>x.category===cat);return catName(cat)+': '+money(sum(xs))+' across '+xs.length+' recorded expenses this month.';}
 if(/spent|spend|expense|remaining|summary|balance|how much|xercl/.test(n))return 'Recorded monthly expenses: '+money(m.used)+', remaining budget: '+money(m.remaining)+', scheduled payments: '+money(m.up)+'. Estimated month-end expenses: '+money(p.point)+'.';
 return 'Ask about your monthly spending, category totals, budget risk, subscriptions, savings goals, cash flow, debt, VAT, refunds, personal inflation, or weekly report. English Copilot is a local rule-based assistant; it does not provide general-purpose AI chat.';
}
answer=q=>snLanguage==='en'?snEnglishAnswer(q):snAzAnswer(q);
const snLocalizedChat=chatBubble;
chatBubble=(q,role)=>snLocalizedChat(role==='bot'?snTr(q):q,role);
snSetLanguage(snLanguage);
