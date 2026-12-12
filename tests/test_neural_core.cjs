const assert=require('node:assert/strict');const N=require('../dev/neural-core.js');
const docs=[{id:'1',title:'Taxi',body:'8 AZN',search:'transport expense'},{id:'2',title:'Coffee',body:'4 AZN',search:'food expense'}];
assert.equal(N.retrieve(docs,'taksi')[0].id,'1');assert.equal(N.retrieve(docs,'unknown').length,0);
const days=Array.from({length:42},(_,i)=>({weekday:i%7,amount:i%7===0?100:5}));const m=N.learn(days);assert.equal(m.holdout,7);assert.equal(m.selected,'weekday');assert(m.weekdayMAE<m.baselineMAE);assert.equal(N.learn(days.slice(0,10)),null);
const f=N.future({opening:1000,income:500,expense:300,saving:50,purchase:1500,inflation:0,months:12});assert.equal(f.first,0);assert.equal(f.end.base,2800);assert.equal(f.end.purchase,1300);assert.equal(f.end.saved,600);
assert.throws(()=>N.future({opening:0,income:0,expense:0,saving:0,purchase:0,inflation:101,months:12}));console.log('PASS Neural retrieval, temporal model and scenario invariants');
