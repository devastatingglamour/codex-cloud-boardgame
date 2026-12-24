// Private-route proof using real original cases and exact Node/D1/Worker adapters.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/kronologic.mjs';
import {cases} from '../games/expansion-rules/kronologic-cases.mjs';
import {sameAnswer} from '../games/expansion-rules/kronologic-solver.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok} from './expansion-journey.mjs';
const byCase=id=>cases.find(c=>c.id===id);
// A practice room starts during the create response. In a short case the
// first actual learner query can let the robot chain solve the case before
// the next response, so the real initial view must be audited as well.
function observeCreation(call,audit){
 return async(path,payload,token)=>{
  const result=await call(path,payload,token);
  if(path==='rooms'&&payload!==undefined)audit.observe(ok(result,201).view);
  return result;
 };
}
function inspect(){
 let last=null,caseId=null;const phases=new Set(),queryAxes=new Set();
 function observe(v){
  const g=v.game,c=byCase(g.case.id);caseId=c.id;last=c;phases.add(g.phase);
  assert.equal(g.people.length,6);assert.equal(g.locations.length,6);assert.equal(g.times.length,6);
  assert.deepEqual(g.people,c.people);assert.deepEqual(g.locations,c.locations);
  for(const p of g.players){
   for(const k of ['asked','privateClues','draft','answer','schedule','attempts'])assert.ok(!Object.hasOwn(p,k),'player leaks '+k);
  }
  if(v.status!=='finished')assert.equal(v.outcome,null);
  for(const k of ['schedule','answer','ending','attempts'])assert.ok(!Object.hasOwn(g,k),'premature '+k);
  const privateFacts=g.privateClues;
  assert.equal(privateFacts.length,g.players.find(p=>p.id===v.me).queries);
  assert.equal(g.queriesLeft,72-privateFacts.length);
  assert.equal(new Set(privateFacts.map(x=>x.queryId)).size,privateFacts.length);
  if(g.turnSeatId!==v.me)assert.equal(g.draftAccusation,null);
  for(const q of g.publicClues){
   for(const k of ['hintPersonId','hintTimeId','text','answer','schedule'])assert.ok(!Object.hasOwn(q,k),'public query leaks '+k);
   const matches=q.axis==='time'?c.schedule.filter(x=>x.locations[Number(q.timeId)-1]===q.locationId).map(x=>x.personId):
     c.schedule.find(x=>x.personId===q.personId).locations.flatMap((loc,i)=>loc===q.locationId?[String(i+1)]:[]);
   assert.equal(q.count,matches.length);queryAxes.add(q.axis);
  }
  for(const q of privateFacts){
   assert.equal(q.seatId,v.me,'other seat private hint exposed');
   const shared=g.publicClues.find(s=>s.turnNumber===q.turnNumber);
   assert.ok(shared);assert.equal(q.count,shared.count);
   const row=q.axis==='time'?c.schedule.filter(x=>x.locations[Number(q.timeId)-1]===q.locationId).map(x=>x.personId):
     c.schedule.find(x=>x.personId===q.personId).locations.flatMap((loc,i)=>loc===q.locationId?[String(i+1)]:[]);
   assert.equal(q.hintPersonId,q.axis==='time'?(row[0]??null):null);
   assert.equal(q.hintTimeId,q.axis==='person'?(row[0]??null):null);
  }
  assert.ok(!v.choices.some(a=>a.hintTimeId||a.hintPersonId||Object.hasOwn(a,'schedule')),'legal choices reveal a secret hint');
 }
 function finish(result){
  const c=last;assert.ok(c&&caseId);const end=result.outcome;
  assert.equal(end.reason,'solved');assert.equal(end.winners.length,1);
  assert.deepEqual(end.answer,c.answer);assert.deepEqual(end.schedule,c.schedule);assert.equal(end.ending,c.ending);
  assert.ok(end.attempts.some(a=>a.correct&&sameAnswer(a.answer,c.answer)));
  assert.ok(phases.has('investigate')&&phases.has('finished'));
  assert.ok(queryAxes.size,'real deductions must involve actual queries');
 }
 return {observe,finish};
}
test('Kronologic Node and D1: same three cases, actual solo/2/4 seat investigations reach the same unique answers',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const [seed,capacity] of [[1,1],[0x80000000,2],[0xc0000000,4]]){
  const results=[];
  for(const s of [node,d1Store(db.binding,engine.meta.slug)]){
   const audit=inspect(),call=requestTo(createRoomApi(engine,s,{seed:()=>seed}));
   const result=await friendJourney(call,engine,capacity,{onMove:audit.observe,onView:audit.observe,max:600});
   audit.finish(result);results.push(result);
  }
  assert.deepEqual(results[0],results[1],'same seed and commands must produce the same logical end and per-seat views');
 }
});
test('Kronologic: private drafts, incorrect guess elimination, last seat ends all-failed, solo exhaustion',async t=>{
 const db=openPreviewDb();t.after(db.close);const call=requestTo(createRoomApi(engine,d1Store(db.binding,engine.meta.slug),{seed:()=>1}));
 const a=ok(await call('rooms',{name:'甲',kind:'friends',capacity:2}),201),path='rooms/'+a.view.code;
 const b=ok(await call(path+'/join',{name:'乙'}));let v=ok(await call(path+'/start',{rev:b.view.rev,commandId:'start'},a.token)).view;
 const query=v.choices.find(a=>a.kind==='query-time'&&a.locationId==='l1'&&a.timeId==='1');
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'ask-1',command:{id:query.id}},a.token)).view;
 assert.equal(v.game.privateClues.length,1);assert.equal(v.game.privateClues[0].hintPersonId,'p1');
 let vb=ok(await call(path,undefined,b.token)).view;
 assert.equal(vb.game.privateClues.length,0);assert.equal(vb.game.publicClues.length,1);
 assert.ok(!Object.hasOwn(vb.game.publicClues[0],'hintPersonId'));
 const wrong=v=>v.choices.find(q=>q.kind==='accuse'&&!sameAnswer(q.answer,byCase(v.game.case.id).answer));
 // The second seat can query the same pair independently and receives the same hint.
 const same=vb.choices.find(q=>q.queryId===query.queryId);
 vb=ok(await call(path+'/action',{rev:vb.rev,commandId:'same-query',command:{id:same.id}},b.token)).view;
 assert.equal(vb.game.privateClues[0].hintPersonId,v.game.privateClues[0].hintPersonId);
 v=ok(await call(path,undefined,a.token)).view;
 const selected=wrong(v);
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'draft-a',command:{id:selected.id}},a.token)).view;
 assert.deepEqual(v.game.draftAccusation,selected.answer);assert.equal(v.game.phase,'accuse');
 vb=ok(await call(path,undefined,b.token)).view;assert.equal(vb.game.draftAccusation,null);
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'bad-a',command:{id:'confirm-accuse'}},a.token)).view;
 assert.equal(v.outcome,null);assert.equal(v.game.players.find(x=>x.id===v.me).out,true);assert.equal(v.choices.length,0);
 vb=ok(await call(path,undefined,b.token)).view;assert.ok(!Object.hasOwn(vb.game,'attempts'));assert.equal(vb.game.turnSeatId,vb.me);
 const bad=wrong(vb);
 vb=ok(await call(path+'/action',{rev:vb.rev,commandId:'draft-b',command:{id:bad.id}},b.token)).view;
 vb=ok(await call(path+'/action',{rev:vb.rev,commandId:'bad-b',command:{id:'confirm-accuse'}},b.token)).view;
 assert.equal(vb.status,'finished');assert.equal(vb.outcome.reason,'all-eliminated');assert.deepEqual(vb.outcome.winners,[]);
 assert.equal(vb.outcome.attempts.length,2);assert.ok(vb.outcome.attempts.every(x=>!x.correct));
 // Sole investigator can exhaust all 72 unique queries, then explicitly concede.
 const solo=ok(await call('rooms',{name:'独自调查',kind:'practice',capacity:1}),201),p='rooms/'+solo.view.code;
 v=solo.view;
 for(let i=0;i<72;i++){
  const q=v.choices.find(x=>x.kind.startsWith('query-'));assert.ok(q);
  v=ok(await call(p+'/action',{rev:v.rev,commandId:'exhaust-'+i,command:{id:q.id}},solo.token)).view;
 }
 assert.equal(v.game.queriesLeft,0);assert.equal(v.game.privateClues.length,72);
 assert.ok(!v.choices.some(a=>a.kind.startsWith('query-')));assert.ok(v.choices.some(a=>a.kind==='concede'));
 assert.equal(v.outcome,null);
 v=ok(await call(p+'/action',{rev:v.rev,commandId:'concede',command:{id:'concede'}},solo.token)).view;
 assert.equal(v.outcome.reason,'all-eliminated');assert.equal(v.outcome.attempts[0].conceded,true);
});
test('Kronologic exact built Worker: real tutorial and practice, no private routes or endings in every public asset',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/kronologic',call=requestTo(handle,base);
 assert.equal(ok(await call('health')).slug,'kronologic');
 const files=[];
 async function collect(source,url){
  for(const e of await readdir(source,{withFileTypes:true})){
   if(e.name.startsWith('.'))continue;
   if(e.isDirectory())await collect(join(source,e.name),url+e.name+'/');
   else if(e.isFile())files.push(url+e.name);
  }
 }
 for(const g of games)await collect(Object.hasOwn(engines,g.slug)?'games/expansion-ui/'+g.slug:'games/'+g.slug+'/public',g.mount);
 await collect('games/expansion-ui/shared','/expansion-ui/');
 files.push('/','/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art));
 // Public case names and map coordinates may be used legitimately. Real routes and
 // solutions, however, must never be hardcoded in browser resources.
 const secrets=cases.flatMap(c=>[c.ending,JSON.stringify(c.answer),JSON.stringify(c.schedule),...c.schedule.flatMap(row=>[JSON.stringify(row.locations),JSON.stringify(row.locations.map(id=>Number(id.slice(1))))])]);
 for(const path of new Set(files)){
  const r=await handle(new Request('https://kingdom-fixture.invalid'+path));assert.equal(r.status,200,path);
  const type=r.headers.get('content-type')||'';
  if(/text|javascript|json|svg/.test(type)){
   const content=await r.text();
   for(const secret of secrets)assert.ok(!content.includes(secret),'public route has private case schedule/answer: '+path);
  }
 }
 for(const path of ['/games/expansion-rules/kronologic.mjs','/games/expansion-rules/kronologic-cases.mjs','/games/expansion-rules/kronologic-solver.mjs','/play/kronologic/kronologic-cases.mjs','/expansion-ui/kronologic-cases.mjs','/dist/server/index.js','/play/unregistered/api/health'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 for(const [kind,capacity] of [['tutorial',1],['practice',4]]){
  const audit=inspect(),result=await practiceJourney(observeCreation(call,audit),engine,capacity,{kind,onMove:audit.observe,max:600});audit.finish(result);
 }
});

// Deterministic real D1-backed short case: one human query followed by a legal
// robot deduction. The initial phase comes from the actual create response,
// never an invented intermediate state or weakened terminal assertion.
test('Kronologic: audit initial investigate view when the first legal query allows the robot chain to solve',async t=>{
 const db=openPreviewDb();t.after(db.close);
 const call=requestTo(createRoomApi(engine,d1Store(db.binding,engine.meta.slug),{seed:()=>0xc0000000}));
 const audit=inspect();
 const result=await practiceJourney(observeCreation(call,audit),engine,4,{kind:'practice',max:10,
  select:(_game,v)=>{
   assert.equal(v.game.case.id,'invitation');assert.equal(v.game.phase,'investigate');
   assert.equal(v.game.publicClues.length,0);assert.ok(v.choices.some(c=>c.id==='query-person:l2:p1'));
   return {id:'query-person:l2:p1'};
  },
  onMove:v=>{
   audit.observe(v);
   assert.equal(v.status,'finished');assert.equal(v.outcome.reason,'solved');
   assert.deepEqual(v.game.publicClues.map(q=>[q.seatId,q.axis,q.locationId,q.personId??q.timeId,q.count]),
    [['s1','person','l2','p1',0],['s2','person','l2','p3',1],['s3','time','l4','6',0]]);
   assert.deepEqual(v.outcome.winners,['s4']);
  }
 });
 assert.equal(result.steps,1);audit.finish(result);
});
