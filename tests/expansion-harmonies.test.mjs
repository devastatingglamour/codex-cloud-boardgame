// Real Harmonies engine through both stores, full board geometry/scoring, and
// public assets of the built Worker. All tables are disposable QA fixtures.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/harmonies.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok} from './expansion-journey.mjs';
const colorCounts={gray:23,blue:23,brown:21,green:19,yellow:19,red:15};
const total=a=>a.reduce((x,y)=>x+y,0);
const top=c=>c?.stack.at(-1);
const k=c=>c.q+','+c.r;
const adjacent=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r))===1;
function canStack(c,cl){
 if(c.animal)return false;
 const a=c.stack,h=a.length;if(h===0)return Object.hasOwn(colorCounts,cl);
 if(cl==='gray')return h<3&&a.every(x=>x==='gray');
 if(cl==='brown')return h<2&&a.every(x=>x==='brown');
 if(cl==='green')return h<=2&&a.every(x=>x==='brown');
 if(cl==='red')return h===1&&['red','brown','gray'].includes(a[0]);
 return false;
}
function rotate(q,r,n){for(let i=0;i<n;i++){const x=q;q=-r;r=x+r;}return [q,r];}
function shapePossible(board,card,anchor,rot){
 if(anchor.animal)return false;
 return card.pattern.every(piece=>{
  const [q,r]=rotate(piece.q,piece.r,rot);
  const p=board.find(c=>c.q===anchor.q+q&&c.r===anchor.r+r);
  return !!p&&p.stack.length===piece.height&&top(p)===piece.color;
 });
}
function independentScore(p){
 const b=p.board,n=c=>b.filter(x=>adjacent(c,x)),hp=[0,1,3,7];
 const trees=total(b.filter(c=>top(c)==='green').map(c=>hp[c.stack.length]));
 const mountains=total(b.filter(c=>top(c)==='gray'&&n(c).some(x=>top(x)==='gray')).map(c=>hp[c.stack.length]));
 const buildings=5*b.filter(c=>c.stack.length===2&&top(c)==='red'&&new Set(n(c).map(top).filter(Boolean)).size>=3).length;
 const remaining=new Set(b.filter(c=>top(c)==='yellow'));let fields=0;
 while(remaining.size){const first=remaining.values().next().value,group=[first];remaining.delete(first);
  for(let i=0;i<group.length;i++)for(const next of n(group[i]))if(remaining.has(next)){remaining.delete(next);group.push(next);}
  if(group.length>=2)fields+=5;
 }
 const blue=b.filter(c=>top(c)==='blue');let riverLength=0;
 for(const first of blue){
  const distances=new Map([[k(first),1]]),q=[first];
  for(let i=0;i<q.length;i++)for(const next of n(q[i]).filter(x=>top(x)==='blue'))if(!distances.has(k(next))){distances.set(k(next),distances.get(k(q[i]))+1);q.push(next);}
  riverLength=Math.max(riverLength,...distances.values());
 }
 const river=riverLength<=6?[0,0,2,5,8,11,15][riverLength]:15+4*(riverLength-6);
 const animals=total([...p.cards,...p.completed].map(c=>c.placed?c.scoreTrack[c.placed-1]:0));
 return {trees,mountains,fields,buildings,river,animals,total:trees+mountains+fields+buildings+river+animals,riverLength};
}
function auditRaw(g){
 const tokens=[...g.bag,...g.groups.flatMap(x=>x.tokens),...g.pending,...g.discardedTokens,...g.players.flatMap(p=>p.board.flatMap(b=>b.stack))];
 assert.equal(tokens.length,120);
 for(const [c,n] of Object.entries(colorCounts))assert.equal(tokens.filter(x=>x===c).length,n);
 const cards=[...g.animalDeck,...g.market,...g.discardedAnimals,...g.players.flatMap(p=>[...p.cards,...p.completed].map(c=>c.id))];
 assert.equal(cards.length,32);assert.equal(new Set(cards).size,32);
 for(const p of g.players){
  const actual=total(p.board.map(x=>x.stack.length));
  const extra=g.pickedGroup&&g.turnSeatId===p.id?3-g.pending.length:0;
  assert.equal(actual,p.turns*3+extra,'exactly three placed terrain pieces per actual completed turn');
  for(const a of [...p.cards,...p.completed])assert.equal(p.board.filter(c=>c.animal?.cardId===a.id).length,a.placed);
 }
}
function inspect(store=null){
 const phases=new Set(),seenActions=new Set();let last=null;
 function observe(v){
  const g=v.game;last=g;phases.add(g.phase);
  for(const key of ['bag','animalDeck','discardedTokens','discardedAnimals'])assert.ok(!Object.hasOwn(g,key),'unrevealed reserve exposed');
  assert.ok(g.pending.length<=3);
  assert.equal(g.solo,v.seats.length===1);
  for(const p of g.players){
   assert.equal(p.board.length,23);assert.equal(new Set(p.board.map(k)).size,23);
   assert.equal(p.emptyCount,p.board.filter(c=>!c.stack.length).length);
   assert.ok(p.cards.length<=4);
   const animals=[...p.cards,...p.completed];
   assert.equal(animals.length,new Set(animals.map(a=>a.id)).size);
   for(const cell of p.board){
    let partial={...cell,stack:[],animal:null};
    for(const color of cell.stack){assert.ok(canStack(partial,color),'impossible terrain stack');partial.stack.push(color);}
    if(cell.animal){assert.ok(cell.stack.length);assert.ok(animals.some(c=>c.id===cell.animal.cardId));}
   }
   for(const c of animals)assert.equal(p.board.filter(x=>x.animal?.cardId===c.id).length,c.placed);
   assert.deepEqual(p.score,independentScore(p),'independent terrain and habitat scoring');
  }
  if(v.status==='finished'){
   assert.deepEqual(g.players.map(p=>p.turns),g.players.map(()=>g.players[0].turns),'equal completed turns at finish');
   assert.equal(g.pending.length,0);return;
  }
  assert.equal(v.outcome,null);
  const p=g.players.find(p=>p.id===v.me);
  for(const a of v.choices){
   if(a.kind==='place'){
    const c=p.board.find(x=>x.q===a.q&&x.r===a.r);
    assert.ok(c&&canStack(c,a.color));assert.ok(g.pending.includes(a.color));
   }
   if(a.kind==='placeAnimal'){
    const anchor=p.board.find(x=>x.q===a.q&&x.r===a.r),card=p.cards.find(c=>c.id===a.cardId);
    assert.ok(anchor&&card&&shapePossible(p.board,card,anchor,a.rotation),'legal animal option must match actual rotated axial geometry');
   }
   if(a.kind==='endTurn')assert.ok(g.pickedGroup&&g.pending.length===0);
  }
 }
 async function move(v,command){observe(v);seenActions.add(command?.id?.split(':')[0]);if(store){const raw=await store.get(v.code);assert.ok(raw);auditRaw(raw.game);}}
 function finish(result,capacity){
  const o=result.outcome;assert.ok(['space','supply'].includes(o.reason));assert.equal(o.solo,capacity===1);
  assert.equal(o.scores.length,capacity);assert.ok(o.scores.every(x=>x.turns===o.scores[0].turns));
  for(const row of o.scores){assert.deepEqual(row.parts,last.players.find(p=>p.id===row.seatId).score);assert.equal(row.total,row.parts.total);}
  assert.ok(phases.has('draft')&&phases.has('place')&&phases.has('finish')&&phases.has('finished'));
  assert.ok(seenActions.has('draft')&&seenActions.has('place')&&seenActions.has('endTurn'));
  if(capacity===1){const thresholds=[40,70,90,110,130,140,150,160];assert.equal(o.soloLevel,thresholds.filter(n=>o.scores[0].total>=n).length);}
 }
 return {observe,move,finish};
}
test('Harmonies actual Node/D1 solo and 2–4 seats: identical seeded full geometry and scoring, finite resources at every move',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const capacity of [1,2,3,4]){
  const results=[];
  for(const store of [node,d1Store(db.binding,engine.meta.slug)]){
   const audit=inspect(store),call=requestTo(createRoomApi(engine,store,{seed:()=>0x1234abcd+capacity}));
   const result=await friendJourney(call,engine,capacity,{onMove:audit.move,onView:audit.observe,max:400});
   audit.finish(result,capacity);results.push(result);
  }
  assert.deepEqual(results[0],results[1],'same seed and legal commands across SQL adapters');
 }
});
test('Harmonies: single-seat tutorial actual 3-terrain turn is not skippable; duplicate place consumes exactly one piece',async t=>{
 const db=openPreviewDb();t.after(db.close);const store=d1Store(db.binding,engine.meta.slug);
 const call=requestTo(createRoomApi(engine,store,{seed:()=>91822}));
 const created=ok(await call('rooms',{name:'单人景观',kind:'tutorial',capacity:1}),201),path='rooms/'+created.view.code;
 let v=created.view;
 const draft=v.choices.find(a=>a.kind==='draft');assert.ok(draft);
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'draft',command:{id:draft.id}},created.token)).view;
 assert.equal(v.game.pending.length,3);assert.ok(!v.choices.some(a=>a.kind==='endTurn'));
 const first=v.choices.find(a=>a.kind==='place');const payload={rev:v.rev,commandId:'place-1',command:{id:first.id}};
 const [a,b]=await Promise.all([call(path+'/action',payload,created.token),call(path+'/action',payload,created.token)]);
 v=ok(a).view;assert.equal(ok(b).view.rev,v.rev);assert.equal(v.game.pending.length,2);
 for(let n=2;n<=3;n++){const c=v.choices.find(a=>a.kind==='place');v=ok(await call(path+'/action',{rev:v.rev,commandId:'place-'+n,command:{id:c.id}},created.token)).view;}
 assert.equal(v.game.pending.length,0);
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'end',command:{id:'endTurn'}},created.token)).view;
 assert.equal(v.game.players[0].turns,1);assert.equal(v.game.discardedCount,6);
 const raw=await store.get(created.view.code);auditRaw(raw.game);
});
test('Harmonies generated Worker: real solo tutorial and four-seat practice, no future reserve or hidden engine public route',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/harmonies',call=requestTo(handle,base);
 assert.equal(ok(await call('health')).slug,'harmonies');
 const selected=ok(await call('rooms',{kind:'practice',capacity:1,name:'匿名测试'},undefined),201);
 const r=db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get(engine.meta.slug,selected.view.code);
 const raw=JSON.parse(r.body).game,secret=[JSON.stringify(raw.bag),JSON.stringify(raw.animalDeck)];
 const files=[];
 async function collect(dir,url){
  for(const e of await readdir(dir,{withFileTypes:true})){
   if(e.name.startsWith('.'))continue;
   if(e.isDirectory())await collect(join(dir,e.name),url+e.name+'/');else if(e.isFile())files.push(url+e.name);
  }
 }
 for(const g of games)await collect(Object.hasOwn(engines,g.slug)?'games/expansion-ui/'+g.slug:'games/'+g.slug+'/public',g.mount);
 await collect('games/expansion-ui/shared','/expansion-ui/');
 files.push('/','/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art));
 for(const asset of new Set(files)){
  const out=await handle(new Request('https://kingdom-fixture.invalid'+asset));assert.equal(out.status,200,asset);
  if(/text|javascript|json|svg/.test(out.headers.get('content-type')||'')){
   const content=await out.text();for(const deck of secret)assert.ok(!content.includes(deck),'statics include private reserve order '+asset);
  }
 }
 for(const path of ['/games/expansion-rules/harmonies.mjs','/play/harmonies/harmonies.mjs','/dist/server/index.js','/play/unknown/api/health'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 for(const [kind,capacity] of [['tutorial',1],['practice',4]]){
  const audit=inspect(),result=await practiceJourney(call,engine,capacity,{kind,onMove:audit.move,max:400});audit.finish(result,capacity);
 }
});
