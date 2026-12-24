// CATAN authoritative protocol, independent board/economy oracle and built Worker.
// All storage and rooms here are disposable, locally created test fixtures.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/catan.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok,legalCommand} from './expansion-journey.mjs';
const R=['wood','brick','wool','grain','ore'];
const sum=x=>Object.values(x).reduce((t,n)=>t+n,0),zero=()=>Object.fromEntries(R.map(r=>[r,0]));
const own=(g,id)=>g.players.find(p=>p.id===id);
const houses=(g,id,type)=>g.vertices.filter(v=>v.building?.seatId===id&&v.building.type===type).length;
const pts=(g,id)=>houses(g,id,'settlement')+houses(g,id,'city')*2+(g.longestRoadHolder===id?2:0)+(g.largestArmyHolder===id?2:0);
const devVP=p=>p.development.filter(x=>x.type==='victory-point').length;
const balances=g=>g.players.map(p=>({...p.resources}));
function independentLength(g,id){
 const roads=g.edges.filter(e=>e.road===id),at=new Map(g.vertices.map(v=>[v.id,v.building]));
 function walk(node,visited){
  if(visited.size&&at.get(node)&&at.get(node).seatId!==id)return visited.size;
  let result=visited.size;
  for(const edge of roads){
   if(visited.has(edge.id)||(edge.a!==node&&edge.b!==node))continue;
   result=Math.max(result,walk(edge.a===node?edge.b:edge.a,new Set([...visited,edge.id])));
  }
  return result;
 }
 return Math.max(0,...new Set(roads.flatMap(e=>[e.a,e.b])).values().map(node=>walk(node,new Set())));
}
function independentHolder(previous,rows,min){
 const max=Math.max(...rows.map(x=>x[1])),leaders=rows.filter(x=>x[1]===max).map(x=>x[0]);
 return max<min?null:leaders.length===1?leaders[0]:leaders.includes(previous)?previous:null;
}
function audit(g,previous=null,command=null){
 assert.equal(g.tiles.length,19); assert.equal(g.vertices.length,54);assert.equal(g.edges.length,72);assert.equal(g.ports.length,9);
 assert.equal(new Set(g.vertices.map(c=>c.id)).size,54);assert.equal(new Set(g.edges.map(c=>c.id)).size,72);
 assert.equal(g.edges.filter(e=>e.tileIds.length===1).length,30);
 const byVertex=new Map(g.vertices.map(v=>[v.id,v]));
 for(const e of g.edges){
  const a=byVertex.get(e.a),b=byVertex.get(e.b);assert.ok(a&&b);
  assert.ok(a.neighbors.includes(b.id)&&b.neighbors.includes(a.id));
  if(a.building&&b.building)assert.fail('adjacent buildings violate the distance rule');
 }
 for(const r of R){
  const pile=[g.bank[r],...g.players.map(p=>p.resources[r])];
  assert.ok(pile.every(n=>Number.isInteger(n)&&n>=0));assert.equal(sum(pile),19);
 }
 const devs=[...g.developmentDeck,...g.players.flatMap(p=>p.development),...g.playedDevelopments];
 assert.equal(devs.length,25);assert.equal(new Set(devs.map(d=>d.id)).size,25);
 const counts={'knight':14,'road-building':2,'year-of-plenty':2,'monopoly':2,'victory-point':5};
 for(const [type,n] of Object.entries(counts))assert.equal(devs.filter(d=>d.type===type).length,n);
 for(const p of g.players){
  assert.ok(houses(g,p.id,'settlement')<=5&&houses(g,p.id,'city')<=4&&g.edges.filter(e=>e.road===p.id).length<=15);
  assert.equal(p.roadLength,independentLength(g,p.id),'independently enumerated nonrepeating road trail');
  assert.equal(p.knights,g.playedDevelopments.filter(d=>d.type==='knight'&&d.seatId===p.id).length);
 }
 for(const [key,field,min] of [['longestRoadHolder','roadLength',5],['largestArmyHolder','knights',3]]){
  const rows=g.players.map(p=>[p.id,p[field]]);
  if(previous)assert.equal(g[key],independentHolder(previous[key],rows,min),'award holder after action');
  else if(g[key])assert.equal(own(g,g[key])[field],Math.max(...rows.map(p=>p[1])));
 }
 if(previous&&command?.id==='roll'&&g.dice?.reduce((a,b)=>a+b,0)!==7){
  const dice=sum(g.dice); assert.ok(dice>=2&&dice<=12);
  const demand=Object.fromEntries(g.players.map(p=>[p.id,zero()]));
  for(const t of previous.tiles.filter(t=>t.number===dice&&t.id!==previous.robberTileId))for(const id of t.vertexIds){
   const b=byVertex.get(id).building;if(b)demand[b.seatId][t.type]+=b.type==='city'?2:1;
  }
  for(const r of R){
   const request=g.players.filter(p=>demand[p.id][r]>0),need=sum(request.map(p=>demand[p.id][r]));
   for(const p of g.players){
    const got=need>previous.bank[r]&&request.length>1?0:Math.min(demand[p.id][r],previous.bank[r]);
    assert.equal(p.resources[r]-own(previous,p.id).resources[r],got,'independent production delta');
    assert.equal(g.lastProduction.received[p.id][r],got);
   }
  }
 }
 if(previous?.phase==='initial-settlement'){
  const p=own(g,previous.turnSeatId),expected=previous.initialIndex>=g.players.length?1:0;
  const tileIds=g.vertices.find(v=>v.id===g.setupVertexId).tileIds;
  const balance=g.tiles.filter(t=>tileIds.includes(t.id)&&t.type!=='desert').length;
  assert.equal(sum(p.resources)-sum(own(previous,p.id).resources),expected*balance);
 }
 if(g.phase==='finished'){
  const winner=own(g,g.winnerId);
  assert.ok(pts(g,winner.id)+devVP(winner)>=10);
  if(previous&&previous.turnSeatId!==winner.id){
   assert.equal(command.id,'end-turn');
   assert.equal(winner.id,previous.players[(previous.players.findIndex(p=>p.id===previous.turnSeatId)+1)%previous.players.length].id);
  }
 }else if(['roll','action','road-building'].includes(g.phase)){
  assert.ok(pts(g,g.turnSeatId)+devVP(own(g,g.turnSeatId))<10,'own 10 points must end the game immediately');
 }
}
function privacy(v){
 const g=v.game;
 assert.ok(!Object.hasOwn(g,'developmentDeck')&&!Object.hasOwn(g,'discardDrafts'));
 if(g.turnSeatId!==v.me)assert.equal(g.tradeDraft,null);
 for(const p of g.players){
  assert.equal(Object.hasOwn(p,'resources'),p.id===v.me);
  assert.equal(Object.hasOwn(p,'development'),p.id===v.me);
  if(p.id!==v.me&&p.id!==g.winnerId)assert.equal(p.score,p.publicScore);
  if(p.id===v.me){assert.equal(sum(p.resources),p.resourceCount);assert.equal(p.development.length,p.developmentCount);}
 }
 if(g.lastSteal&&![g.lastSteal.from,g.lastSteal.to].includes(v.me))assert.ok(!Object.hasOwn(g.lastSteal,'resource'));
}
function final(o,g){
 assert.equal(o.reason,'ten-points');assert.equal(o.winners.length,1);
 const w=o.scores.find(p=>p.seatId===o.winners[0]);
 assert.ok(w.score>=10);assert.equal(w.score,w.publicScore+w.hiddenVictoryPoints);
 for(const p of o.scores){
  assert.equal(p.publicScore,p.settlements+2*p.cities+p.longestRoad+p.largestArmy);
  if(p!==w){assert.equal(p.hiddenVictoryPoints,null);assert.equal(p.score,p.publicScore);}
  if(g)assert.equal(p.publicScore,pts(g,p.seatId));
 }
}
test('CATAN 3/4 seats actual full Node/D1 seeded tables: graph, independent production, road trails, awards, private cards and true scoring',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const capacity of [3,4]){
  const outputs=[];
  for(const store of [node,d1Store(db.binding,engine.meta.slug)]){
   let previous=null;const phases=new Set(),order=[];
   const call=requestTo(createRoomApi(engine,store,{seed:()=>0x1234abcd+capacity}));
   const result=await friendJourney(call,engine,capacity,{max:12000,onView:v=>{
    privacy(v);if(!previous)return;assert.ok(v.choices.length<=3000);
   },onMove:async(v,cmd)=>{
    const g=(await store.get(v.code)).game; privacy(v); phases.add(g.phase);
    if(previous?.phase==='initial-settlement')order.push(previous.turnSeatId);
    audit(g,previous,cmd);previous=g;
   }});
   const ids=Array.from({length:capacity},(_,i)=>'s'+(i+1));
   // first settlement was the first actual action; it is not present in the
   // previous-state accumulator until this callback starts.
   assert.deepEqual(['s1',...order],[...ids,...ids.reverse()]);
   assert.ok(phases.has('initial-road')&&phases.has('roll')&&phases.has('robber')&&phases.has('action')&&phases.has('finished'));
   for(const g of result.gameViews)privacy({me:g.me,game:g});
   final(result.outcome,previous);outputs.push(result);
   console.log('CATAN same-seed '+capacity+' seats '+result.steps+' actions, '+result.outcome.turns+' turns, '+result.outcome.scores[0].score+' points');
  }
  assert.deepEqual(outputs[0],outputs[1],'Node and D1 same seed, actions, public and seat-private final projection');
 }
});
async function newTable(call,capacity=4){
 let serial=0;
 const first=ok(await call('rooms',{kind:'friends',capacity,name:'玩家1'}),201),path='rooms/'+first.view.code;
 const seats=[first];for(let i=1;i<capacity;i++)seats.push(ok(await call(path+'/join',{name:'玩家'+(i+1)})));
 const read=async i=>ok(await call(path,undefined,seats[i].token)).view;
 async function send(i,id,v=undefined,key=undefined){
  v??=await read(i);const payload={rev:v.rev,commandId:key??'move-'+(++serial),command:{id}};
  return {payload,result:await call(path+'/action',payload,seats[i].token)};
 }
 async function act(i,kind,predicate=()=>true){
  const v=await read(i),choice=v.choices.find(a=>a.kind===kind&&predicate(a));assert.ok(choice,'Missing '+kind+' for s'+(i+1)+' phase '+v.game.phase);
  return ok((await send(i,choice.id,v)).result).view;
 }
 let v=ok(await call(path+'/start',{rev:seats.at(-1).view.rev,commandId:'start'},first.token)).view;
 while(v.game.phase.startsWith('initial')){
  const i=Number(v.game.turnSeatId.slice(1))-1,a=await read(i);
  v=ok((await send(i,legalCommand(engine,a).id,a)).result).view;
 }
 assert.equal(v.game.phase,'roll');return {seats,path,read,send,act,v};
}
function sevenSeed(){
 function next(x){x^=x<<13;x^=x>>>17;x^=x<<5;return (x>>>0)||1;}
 for(let s=1;s<10000;s++){const a=next(s),b=next(a);if(2+Math.floor(a/4294967296*6)+Math.floor(b/4294967296*6)===7)return s;}
 throw Error('No deterministic seven seed');
}
async function seededTradeFixture(store,code){
 // Deliberate, documented isolated fixture: preserve every initial placement
 // and private dev order, but deal eight resources per seat and seed next roll 7.
 // Full journeys separately progress without any database intervention.
 const room=await store.get(code),rev=room.rev;
 for(const r of R){room.game.bank[r]=19;for(const p of room.game.players)p.resources[r]=0;}
 for(const [i,p] of room.game.players.entries()){
  const counts=i===0?{wood:5,grain:3}:i===1?{brick:4,wool:4}:i===2?{brick:4,ore:4}:{grain:4,ore:4};
  for(const [r,n] of Object.entries(counts)){p.resources[r]=n;room.game.bank[r]-=n;}
 }
 room.random=sevenSeed();room.rev++;assert.ok(await store.cas(room,rev));audit(room.game);
}
async function race(call,table,pending){
 const before=await Promise.all(pending.map(x=>table.read(x.i)));
 assert.equal(before[0].rev,before[1].rev);
 const payloads=pending.map((x,j)=>({rev:before[j].rev,commandId:x.key,command:{id:x.id}}));
 const rs=await Promise.all(pending.map((x,j)=>call(table.path+'/action',payloads[j],table.seats[x.i].token)));
 assert.deepEqual(rs.map(r=>r.status).sort((a,b)=>a-b),[200,409]);
 const win=rs.findIndex(r=>r.status===200),lose=1-win;
 assert.equal(rs[lose].data.error.code,'STALE');
 const repeated=ok(await call(table.path+'/action',payloads[win],table.seats[pending[win].i].token)).view;
 assert.equal(repeated.rev,rs[win].data.view.rev);
 const next=await table.read(pending[lose].i);
 ok(await call(table.path+'/action',{...payloads[lose],rev:next.rev},table.seats[pending[lose].i].token));
 return pending.map(x=>x.i);
}
test('CATAN two independent CAS adapters: concurrent mandatory discard, private drafts, real accept/reject/confirm and replay',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{node.close();db.close();});
 for(const store of [node,d1Store(db.binding,engine.meta.slug)]){
  const call=requestTo(createRoomApi(engine,store,{seed:()=>8172})),table=await newTable(call);
  const {read,act,send,path,seats}=table,code=table.v.code;
  await seededTradeFixture(store,code);
  let v=await act(0,'roll');assert.equal(sum(v.game.dice),7);assert.equal(v.game.phase,'discard');
  const bank0=v.game.bank;
  await race(call,table,[{i:1,key:'discard-b1',id:'discard:wool:1'},{i:2,key:'discard-c1',id:'discard:ore:1'}]);
  assert.equal((await read(1)).game.discardDraft.counts.wool,1);
  assert.equal((await read(2)).game.discardDraft.counts.ore,1);
  assert.deepEqual((await read(0)).game.discardDraft.counts,zero());
  for(const [i,r] of [[0,'wood'],[1,'wool'],[2,'ore'],[3,'ore']]){
   let x=await read(i);while(sum(x.game.discardDraft.counts)<4){
    // Owner may choose any available resource; protect a wood and brick for trade.
    const resource=(i===0&&x.game.discardDraft.counts.wood===3)?'grain':r;
    x=await act(i,'discardAdjust',a=>a.resource===resource&&a.delta===1);
   }
   x=await act(i,'confirmDiscard');
   if(i<3){
    assert.equal(x.game.phase,'discard');assert.deepEqual((await read(3)).game.bank,bank0);
    assert.equal(x.choices.length,0);
   }
  }
  v=await read(0);assert.equal(v.game.phase,'robber');assert.equal(v.game.discardPending.length,0);
  // Move to a tile with a nonacting occupied neighbor when possible and then
  // select a genuine victim; verify the exact resource type only for both seats.
  const target=v.game.tiles.find(t=>t.id!==v.game.robberTileId&&t.vertexIds.some(id=>{
   const b=v.game.vertices.find(x=>x.id===id).building;return b?.seatId==='s4';
  }));
  assert.ok(target);v=await act(0,'moveRobber',a=>a.tileId===target.id);
  if(v.game.phase==='steal'){
   v=await act(0,'steal',a=>a.targetSeatId==='s4');
   assert.ok(v.game.lastSteal.resource);assert.equal((await read(3)).game.lastSteal.resource,v.game.lastSteal.resource);
   assert.ok(!Object.hasOwn((await read(1)).game.lastSteal,'resource'));
  }
  assert.equal(v.game.phase,'action');
  const before=balances((await store.get(code)).game);
  async function offer(){
   await act(0,'startTrade');await act(0,'tradeAdjust',a=>a.side==='give'&&a.resource==='wood'&&a.delta===1);
   assert.equal((await read(1)).game.tradeDraft,null);assert.equal((await read(1)).game.offer,null);
   await act(0,'tradeAdjust',a=>a.side==='want'&&a.resource==='brick'&&a.delta===1);
   const x=await act(0,'sendTrade');return x.game.offer.id;
  }
  const offer1=await offer();
  await race(call,table,[{i:1,key:'accept-b',id:'trade:accept:'+offer1},{i:2,key:'accept-c',id:'trade:accept:'+offer1}]);
  await act(3,'rejectTrade');
  assert.deepEqual(balances((await store.get(code)).game),before,'responses reserve nothing and transfer nothing');
  const confirmId='trade:confirm:'+offer1+':s3',host=await read(0),payload={rev:host.rev,commandId:'one-confirm',command:{id:confirmId}};
  assert.equal(host.choices.filter(a=>a.kind==='confirmTrade').length,2);
  const pair=await Promise.all([call(path+'/action',payload,seats[0].token),call(path+'/action',payload,seats[0].token)]);
  const after=ok(pair[0]).view;assert.equal(ok(pair[1]).view.rev,after.rev);assert.equal(after.game.offer,null);
  const balancesAfter=structuredClone(before);balancesAfter[0].wood--;balancesAfter[0].brick++;balancesAfter[2].wood++;balancesAfter[2].brick--;
  assert.deepEqual(balances((await store.get(code)).game),balancesAfter);
  assert.equal((await send(0,confirmId)).result.data.error.code,'ILLEGAL');
  const offer2=await offer();assert.notEqual(offer2,offer1);
  assert.equal((await send(1,'trade:accept:'+offer1)).result.data.error.code,'ILLEGAL');
  await act(1,'acceptTrade');await act(0,'cancelTrade');
  assert.deepEqual(balances((await store.get(code)).game),balancesAfter);
  audit((await store.get(code)).game);
 }
});
test('CATAN exact generated Worker: complete 3-player guided/4-player practice, public static sources cannot reveal hidden development order',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),call=requestTo(handle,'/play/catan');
 assert.equal(ok(await call('health')).slug,'catan');
 const created=ok(await call('rooms',{kind:'tutorial',capacity:3,name:'隔离测试者'}),201);
 const r=db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get('catan',created.view.code);
 const raw=JSON.parse(r.body).game,secret=JSON.stringify(raw.developmentDeck);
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
  if(/text|javascript|json|svg/.test(out.headers.get('content-type')||''))assert.ok(!(await out.text()).includes(secret),'Public asset reveals a private future deck '+asset);
 }
 for(const s of ['catan','catan-board','catan-bot'])for(const path of ['/games/expansion-rules/'+s+'.mjs','/play/catan/'+s+'.mjs'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 assert.equal((await handle(new Request('https://kingdom-fixture.invalid/dist/server/index.js'))).status,404);
 for(const [kind,capacity] of [['tutorial',3],['practice',4]]){
  const result=await practiceJourney(call,engine,capacity,{kind,max:10000,onMove:v=>privacy(v)});
  final(result.outcome);
 }
});
