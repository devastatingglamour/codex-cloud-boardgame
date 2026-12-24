// True private-information and build-output verification for the original cases.
// Never run on production rooms. All case data stays in the server test process.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/perspectives.mjs';
import {cases} from '../games/expansion-rules/perspectives-cases.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {requestTo,friendJourney,practiceJourney,ok} from './expansion-journey.mjs';
const privateKeys=['correctOptionId','evidenceIds','correct','explanation','ending','owners','sharedIds'];
function inspect(){
 const phases=new Set(),acts=new Set();
 function observe(v){
  const g=v.game,c=cases.find(x=>x.id===g.case.id),a=c.acts[g.act-1];
  assert.ok(c);assert.ok(a);acts.add(g.act);phases.add(g.phase);
  assert.equal(g.totalActs,4);
  const owned=new Set(g.privateCards.map(c=>c.id)),published=new Set(g.shared.map(o=>o.observationId));
  assert.ok(owned.size>=1);assert.equal(owned.size,g.privateCards.length);
  assert.ok(g.privateCards.every(card=>a.cards.some(x=>x.id===card.id)));
  for(const card of g.privateCards){
   const original=a.cards.find(x=>x.id===card.id);
   assert.equal(card.scene,original.privateScene);
   assert.deepEqual(card.art,original.art,'art parameters belong to this seat');
  }
  for(const summary of g.shared){
   const card=a.cards.find(x=>x.id===summary.cardId),fact=card?.observations.find(o=>o.id===summary.observationId);
   assert.ok(fact);assert.equal(summary.text,fact.text);
   assert.ok(!Object.hasOwn(summary,'art')&&!Object.hasOwn(summary,'scene')&&!Object.hasOwn(summary,'observations'),'summary cannot publish the entire private card');
  }
  if(v.status==='finished')return;
  assert.equal(v.outcome,null);
  const encoded=JSON.stringify(v);
  for(const key of privateKeys)assert.ok(!encoded.includes('"'+key+'":'),'no premature '+key);
  for(const stage of c.acts){
   if(stage!==a){for(const card of stage.cards)assert.ok(!encoded.includes(card.privateScene),'inactive act scene was disclosed');}
   else for(const card of stage.cards){
     if(!owned.has(card.id))assert.ok(!encoded.includes(card.privateScene),'another seat scene was disclosed');
     for(const o of card.observations)if(!owned.has(card.id)&&!published.has(o.id))assert.ok(!encoded.includes(o.text),'unpublished observation text was disclosed');
   }
   for(const question of stage.questions)assert.ok(!encoded.includes(question.explanation),'premature solution explanation');
  }
  assert.ok(!encoded.includes(c.ending),'premature case ending');
 }
 function final(result){
  const {outcome}=result;
  assert.equal(outcome.acts.length,4);assert.equal(outcome.possible,8);
  assert.equal(outcome.acts.flatMap(x=>x.questions).length,8);
  assert.equal(outcome.acts.flatMap(x=>x.cards).length,24);
  assert.equal(outcome.score,outcome.acts.reduce((sum,a)=>sum+a.questions.filter(q=>q.correct).length,0));
  assert.ok(outcome.acts.every(a=>a.questions.every(q=>q.explanation&&q.evidence.length&&q.correctOptionId)));
  assert.ok(outcome.ending);
  assert.deepEqual([...acts].sort(),[1,2,3,4]);
  assert.ok(['share','suggest','answer','confirm','review','finished'].every(phase=>phases.has(phase)));
 }
 return {observe,final};
}
test('Perspectives: same-seed actual 2/6-seat four-act friend games and disclosure boundaries on Node + D1',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);
 t.after(()=>{node.close();db.close();});
 for(const capacity of [2,6]){
  const results=[];
  for(const s of [node,d1Store(db.binding,engine.meta.slug)]){
   const audit=inspect(),call=requestTo(createRoomApi(engine,s,{seed:()=>0x2468ace1}));
   const result=await friendJourney(call,engine,capacity,{onMove:audit.observe,onView:audit.observe});
   audit.final(result);assert.equal(result.outcome.score,8);
   results.push(result);
  }
  assert.deepEqual(results[0],results[1],'all public outcomes, actions and per-seat terminal snapshots agree');
 }
});
test('Perspectives generated Worker: full tutorial and practice, genuine authorized asset graph, no static spoiler payload',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/perspectives',call=requestTo(handle,base);
 assert.equal(ok(await call('health')).slug,'perspectives');
 // Enumerate all assets the exact build can expose (rather than inspecting the server bundle,
 // which is necessarily allowed to hold private server-side case contents).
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
 const artStrings=x=>typeof x==='string'?[x]:x&&typeof x==='object'?Object.values(x).flatMap(artStrings):[];
 const secretStrings=cases.flatMap(c=>[c.ending,...c.acts.flatMap(a=>[...a.cards.flatMap(card=>[card.id,card.privateScene,...artStrings(card.art),...card.observations.flatMap(o=>[o.id,o.text])]),...a.questions.flatMap(q=>[q.id,q.explanation])])]).filter(x=>typeof x==='string'&&x.length>8);
 for(const path of new Set(files)){
  const r=await handle(new Request('https://kingdom-fixture.invalid'+path));
  assert.equal(r.status,200,path);
  const type=r.headers.get('content-type')||'';
  if(/text|javascript|json|svg/.test(type)){
   const source=await r.text();
   for(const secret of secretStrings)assert.ok(!source.includes(secret),'static asset includes a private case fact: '+path);
  }
 }
 for(const path of ['/games/expansion-rules/perspectives.mjs','/games/expansion-rules/perspectives-cases.mjs','/play/perspectives/perspectives-cases.mjs','/expansion-ui/perspectives-cases.mjs','/dist/server/index.js','/play/unregistered/api/health']){
  assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 }
 for(const [kind,capacity] of [['tutorial',2],['practice',6]]){
  const audit=inspect(),result=await practiceJourney(call,engine,capacity,{kind,onMove:audit.observe});
  // A bot may complete some phases entirely between human actions; terminal review is still authoritative.
  assert.equal(result.outcome.acts.length,4);assert.equal(result.outcome.score,8);
  assert.ok(result.outcome.ending);
 }
 const newRoom=ok(await call('rooms',{name:'测试调查者',kind:'friends',capacity:2}),201);
 for(const other of ['cuzhi','splendor-pokemon']){
  const r=await handle(new Request('https://kingdom-fixture.invalid/play/'+other+'/api/rooms/'+newRoom.view.code,{headers:{authorization:'Bearer '+newRoom.token}}));
  assert.equal(r.status,404,'private cases must not be accessible by another game slug');
 }
});
