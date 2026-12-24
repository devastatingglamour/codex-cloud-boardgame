import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './catan.mjs';
import {geometry,RESOURCES,zero,sum,vertexBy,edgeBy,tileBy,distanceClear,canRoad,hasRoad,longestRoad,pieces,harborRate,holder} from './catan-board.mjs';
const rngSeed=n=>()=>((n=(1664525*n+1013904223)>>>0)/4294967296);
const root=(n=3,random=false,seed=11)=>g.setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'Player '+i,bot:true})),options:{kind:random?'practice':'tutorial',map:random?'random':'fixed'},rng:rngSeed(seed)});
const p=(s,id='p0')=>s.players.find(p=>p.id===id),av=(s,id,kind,f=()=>true)=>g.choices(s,id).find(a=>a.kind===kind&&(!f||f(a)));
const act=(s,id,kind,f,rng)=>{const a=av(s,id,kind,f);assert.ok(a,'Missing '+kind+' phase '+s.phase+' for '+id);return g.apply(s,id,{id:a.id},rng);};
function fixture(n=3){const s=root(n);s.phase='action';s.turn=1;s.round=1;return s;}
function deal(s,id,vec){for(const [r,n] of Object.entries(vec)){assert.ok(s.bank[r]>=n);s.bank[r]-=n;p(s,id).resources[r]+=n;}}
function dev(s,id,type,boughtTurn=0){const i=s.developmentDeck.findIndex(c=>c.type===type);assert.ok(i>=0);const [c]=s.developmentDeck.splice(i,1);p(s,id).development.push({...c,boughtTurn});return c;}
function completeInitial(s,rng=rngSeed(1)){
 while(s.phase.startsWith('initial')){const id=s.turnSeatId,opts=g.choices(s,id),a=g.bot({view:g.view(s,id),choices:opts,rng});s=g.apply(s,id,a,rng);}
 return s;
}
function preserve(s){
 for(const r of RESOURCES){
  assert.ok(Number.isInteger(s.bank[r])&&s.bank[r]>=0);assert.equal(s.bank[r]+s.players.reduce((n,p)=>n+p.resources[r],0),19);
  for(const p of s.players)assert.ok(Number.isInteger(p.resources[r])&&p.resources[r]>=0);
 }
 const all=[...s.developmentDeck,...s.playedDevelopments,...s.players.flatMap(p=>p.development)];
 assert.equal(all.length,25);assert.equal(new Set(all.map(c=>c.id)).size,25);
 assert.deepEqual(Object.fromEntries(['knight','road-building','year-of-plenty','monopoly','victory-point'].map(type=>[type,all.filter(c=>c.type===type).length])),{knight:14,'road-building':2,'year-of-plenty':2,monopoly:2,'victory-point':5});
 for(const p of s.players){
  assert.ok(Object.values(pieces(s,p.id)).every(n=>n>=0));assert.equal(p.roadLength,longestRoad(s,p.id));
  assert.equal(p.knights,s.playedDevelopments.filter(a=>a.seatId===p.id&&a.type==='knight').length);
 }
 for(const v of s.vertices)if(v.building)assert.ok(v.neighbors.every(n=>!vertexBy(s,n).building),'distance rule');
}
test('19 hex tiles, 54 vertices, 72 edges, 30 coast, 9 independent harbors; balanced varied maps',()=>{
 const maps=[];
 for(let i=0;i<25;i++){
  const s=root(3,i!==0,i+1);
  assert.equal(s.tiles.length,19);assert.equal(s.vertices.length,54);assert.equal(s.edges.length,72);assert.equal(s.edges.filter(e=>e.tileIds.length===1).length,30);
  assert.equal(s.ports.length,9);assert.equal(new Set(s.ports.flatMap(p=>p.vertexIds)).size,18);
  assert.equal(s.tiles.filter(t=>t.type==='desert'&&t.number===null).length,1);assert.equal(tileBy(s,s.robberTileId).type,'desert');
  assert.deepEqual(Object.fromEntries(RESOURCES.map(r=>[r,s.tiles.filter(t=>t.type===r).length])),{wood:4,brick:3,wool:4,grain:4,ore:3});
  assert.deepEqual(s.tiles.flatMap(t=>t.number===null?[]:[t.number]).sort((a,b)=>a-b),[2,3,3,4,4,5,5,6,6,8,8,9,9,10,10,11,11,12]);
  for(const e of s.edges){
   assert.ok(vertexBy(s,e.a).neighbors.includes(e.b));assert.ok(vertexBy(s,e.b).neighbors.includes(e.a));assert.ok(e.tileIds.length>=1&&e.tileIds.length<=2);
   if(e.tileIds.length===2)assert.equal(e.tileIds.every(tid=>[6,8].includes(tileBy(s,tid).number)),false);
  }
  assert.ok(s.ports.every(p=>edgeBy(s,p.edgeId).tileIds.length===1));
  if(i>0)maps.push(s.tiles.map(t=>t.type+t.number).join(','));
  preserve(s);
 }
 assert.ok(new Set(maps).size>16);assert.throws(()=>root(2));assert.throws(()=>root(5));
});
test('snake setup, adjacent free roads, initial reverse yields, next initial unresolved and out-of-turn rejection',()=>{
 for(const n of [3,4]){
  let s=root(n),seen=[];
  while(s.phase.startsWith('initial')){
   const id=s.turnSeatId,opts=g.choices(s,id);assert.ok(opts.length);assert.deepEqual(g.choices(s,s.players.find(p=>p.id!==id).id),[]);
   const a=opts[0];
   if(s.phase==='initial-settlement'){
    seen.push(id);const before={...p(s,id).resources},v=vertexBy(s,a.vertexId);const predicted=zero();
    if(s.initialIndex>=n)for(const tid of v.tileIds){const t=tileBy(s,tid);if(t.type!=='desert')predicted[t.type]++;}
    s=g.apply(s,id,{id:a.id});
    for(const r of RESOURCES)assert.equal(p(s,id).resources[r]-before[r],predicted[r]);
    assert.ok(g.choices(s,id).every(x=>x.free&&vertexBy(s,s.setupVertexId).edgeIds.includes(x.edgeId)));
   }else{s=g.apply(s,id,{id:a.id});}
   preserve(s);
  }
  const ids=s.players.map(p=>p.id);assert.deepEqual(seen,ids.concat([...ids].reverse()));assert.equal(s.phase,'roll');assert.equal(s.turnSeatId,'p0');assert.equal(s.turn,1);
  for(const p of s.players){assert.equal(pieces(s,p.id).roads,13);assert.equal(pieces(s,p.id).settlements,3);}
  assert.throws(()=>g.apply(s,'p1',{id:'roll'}));assert.throws(()=>g.apply(s,'p0',{id:'roll',dice:[6,6]}));
 }
});
test('production uses actual two dice, city x2, strong-robber tile suppression and per-resource bank shortages',()=>{
 let s=fixture();s.phase='roll';
 const wood=s.tiles.find(t=>t.type==='wood'&&t.number===10),wool=s.tiles.find(t=>t.type==='wool'&&t.number===10);
 vertexBy(s,wood.vertexIds[0]).building={seatId:'p0',type:'settlement'};
 vertexBy(s,wood.vertexIds[3]).building={seatId:'p1',type:'city'};
 const wv=wool.vertexIds.find(vid=>distanceClear(s,vertexBy(s,vid)));vertexBy(s,wv).building={seatId:'p2',type:'city'};
 deal(s,'p2',{wood:18});
 s=act(s,'p0','roll',null,()=>.7); // five + five
 assert.deepEqual(s.dice,[5,5]);assert.equal(s.lastProduction.received.p0.wood,0);assert.equal(s.lastProduction.received.p1.wood,0);
 assert.ok(s.lastProduction.shortages.includes('wood'));assert.equal(s.lastProduction.received.p2.wool,2);preserve(s);
 s.phase='roll';vertexBy(s,wood.vertexIds[0]).building=null;s.robberTileId=wool.id;
 s=act(s,'p0','roll',null,()=>.7);assert.equal(s.lastProduction.received.p1.wood,1);assert.equal(s.lastProduction.received.p2.wool,0);assert.equal(s.bank.wood,0);preserve(s);
});
test('7 makes private independent floor-half discards mandatory; no movement before all confirm',()=>{
 let s=fixture(4);s.phase='roll';deal(s,'p0',{wood:5,brick:4});deal(s,'p1',{grain:4,ore:4});deal(s,'p2',{wool:7});
 let j=0;s=act(s,'p0','roll',null,()=>j++%2?0.99:0);
 assert.equal(s.phase,'discard');assert.deepEqual(s.dice,[1,6]);assert.equal(s.discardDrafts.p0.target,4);assert.equal(s.discardDrafts.p1.target,4);
 assert.equal(g.choices(s,'p2').length,0);assert.equal(av(s,'p0','moveRobber'),undefined);const publicBank={...g.view(s,'p0').bank};
 s=act(s,'p1','discardAdjust',a=>a.resource==='grain'&&a.delta===1);
 assert.equal(g.view(s,'p0').discardDraft.counts.grain,0);assert.equal(g.view(s,'p2').discardDraft,null);
 assert.throws(()=>g.apply(s,'p1',{id:'discard:confirm'}));
 for(let i=0;i<3;i++)s=act(s,'p1','discardAdjust',a=>a.resource==='grain'&&a.delta===1);
 s=act(s,'p1','confirmDiscard');assert.equal(p(s,'p1').resources.grain,0);assert.equal(s.phase,'discard');assert.deepEqual(g.view(s,'p2').bank,publicBank);
 assert.deepEqual(g.choices(s,'p1'),[]);
 for(let i=0;i<4;i++)s=act(s,'p0','discardAdjust',a=>a.resource==='wood'&&a.delta===1);
 s=act(s,'p0','confirmDiscard');assert.equal(s.phase,'robber');assert.equal(sum(p(s).resources),5);assert.equal(sum(p(s,'p1').resources),4);
 assert.equal(g.view(s,'p2').bank.wood,publicBank.wood+4);assert.equal(g.view(s,'p2').bank.grain,publicBank.grain+4);preserve(s);
});
test('robber legal different tile, must steal if eligible, exact random material and only both parties see kind',()=>{
 let s=fixture(4);s.phase='robber';s.resumePhase='action';s.robberReason='seven';const t=s.tiles.find(t=>t.id!==s.robberTileId&&t.type==='wood');
 vertexBy(s,t.vertexIds[0]).building={seatId:'p1',type:'settlement'};deal(s,'p1',{wood:2,ore:1});assert.equal(av(s,'p0','moveRobber',a=>a.tileId===s.robberTileId),undefined);
 s=act(s,'p0','moveRobber',a=>a.tileId===t.id);assert.equal(s.phase,'steal');assert.deepEqual(g.choices(s,'p0').map(a=>a.targetSeatId),['p1']);
 s=act(s,'p0','steal',null,()=>.99);assert.equal(s.phase,'action');assert.equal(p(s).resources.ore,1);
 assert.equal(g.view(s,'p0').lastSteal.resource,'ore');assert.equal(g.view(s,'p1').lastSteal.resource,'ore');assert.equal(Object.hasOwn(g.view(s,'p2').lastSteal,'resource'),false);
 assert.equal(g.view(s,'p2').log.at(-1).includes('矿石'),false);preserve(s);
});
test('new settlement immediately uses both-port node, exact pay/blocked distance/city returning settlement piece',()=>{
 let s=fixture();const port=s.ports.find(p=>p.type==='wood'),v=vertexBy(s,port.vertexIds[0]);
 edgeBy(s,v.edgeIds[0]).road='p0';p(s).roadLength=1;
 deal(s,'p0',{wood:5,brick:2,wool:2,grain:3,ore:3});
 assert.equal(harborRate(s,'p0','wood'),4);assert.ok(av(s,'p0','buildSettlement',a=>a.vertexId===v.id));
 s=act(s,'p0','buildSettlement',a=>a.vertexId===v.id);
 assert.equal(g.view(s,'p0').players[0].harborRates.wood,2);
 assert.equal(s.bank.wood,15);assert.ok(v.neighbors.every(id=>!av(s,'p0','buildSettlement',a=>a.vertexId===id)));
 const before={...p(s).resources};s=act(s,'p0','maritimeTrade',a=>a.give==='wood'&&a.want==='wool');
 assert.equal(p(s).resources.wood,before.wood-2);assert.equal(p(s).resources.wool,before.wool+1);
 assert.equal(av(s,'p0','maritimeTrade',a=>a.give===a.want),undefined);
 s=act(s,'p0','buildCity',a=>a.vertexId===v.id);assert.equal(pieces(s,'p0').settlements,5);assert.equal(pieces(s,'p0').cities,3);
 assert.equal(vertexBy(s,v.id).building.type,'city');preserve(s);
});
test('longest road uses single nonrepeating trail, loop, opponent blocking, title ties and minimum',()=>{
 const s=root(),tile=s.tiles[0],cycle=tile.vertexIds.map((v,i)=>[v,tile.vertexIds[(i+1)%6]].sort().join('|'));
 for(const id of cycle)edgeBy(s,id).road='p0';assert.equal(longestRoad(s,'p0'),6);
 for(const e of s.edges)e.road=null;
 // Find a simple path of length 6 through the real graph.
 function walk(ids){if(ids.length===7)return ids;for(const v of vertexBy(s,ids.at(-1)).neighbors)if(!ids.includes(v)){const p=walk([...ids,v]);if(p)return p;}return null;}
 const path=walk([s.vertices[0].id]);for(let i=1;i<path.length;i++)edgeBy(s,[path[i-1],path[i]].sort().join('|')).road='p0';
 assert.equal(longestRoad(s,'p0'),6);vertexBy(s,path[3]).building={seatId:'p1',type:'settlement'};assert.equal(longestRoad(s,'p0'),3);
 const blocked=vertexBy(s,path[3]);for(const eid of blocked.edgeIds){const e=edgeBy(s,eid);if(!e.road){const other=vertexBy(s,e.a===blocked.id?e.b:e.a);if(!other.edgeIds.some(id=>edgeBy(s,id).road==='p0'))assert.equal(canRoad(s,'p0',e),false);}}
 assert.equal(holder(null,[{id:'a',count:5},{id:'b',count:5}],5),null);
 assert.equal(holder('a',[{id:'a',count:5},{id:'b',count:5}],5),'a');assert.equal(holder('a',[{id:'a',count:4},{id:'b',count:5}],5),'b');
 assert.equal(holder('a',[{id:'a',count:2},{id:'b',count:2}],3),null);
});
test('private draft, parallel replies, multi-accept selects just one, atomic transfer, stale offer IDs and cancellation',()=>{
 let s=fixture(4);deal(s,'p0',{wood:4});deal(s,'p1',{brick:3});deal(s,'p2',{brick:3});deal(s,'p3',{ore:1});
 s=act(s,'p0','startTrade');s=act(s,'p0','tradeAdjust',a=>a.side==='give'&&a.resource==='wood'&&a.delta===1);
 assert.equal(g.view(s,'p1').tradeDraft,null);assert.equal(g.view(s,'p1').offer,null);assert.equal(av(s,'p0','sendTrade'),undefined);
 assert.equal(av(s,'p0','tradeAdjust',a=>a.side==='want'&&a.resource==='wood'&&a.delta===1),undefined);
 s=act(s,'p0','tradeAdjust',a=>a.side==='give'&&a.resource==='wood'&&a.delta===1);
 s=act(s,'p0','tradeAdjust',a=>a.side==='want'&&a.resource==='brick'&&a.delta===1);
 s=act(s,'p0','sendTrade');const oldOffer=s.offer.id;assert.equal(g.view(s,'p1').offer.give.wood,2);
 assert.ok(av(s,'p1','acceptTrade'));assert.ok(av(s,'p2','acceptTrade'));assert.equal(av(s,'p3','acceptTrade'),undefined);
 s=act(s,'p2','acceptTrade');s=act(s,'p1','acceptTrade');s=act(s,'p3','rejectTrade');
 assert.equal( av(s,'p1','acceptTrade'),undefined);assert.equal(av(s,'p1','confirmTrade'),undefined);
 const before1={...p(s,'p1').resources},before2={...p(s,'p2').resources};s=act(s,'p0','confirmTrade',a=>a.targetSeatId==='p2');
 assert.deepEqual(p(s,'p1').resources,before1);assert.equal(p(s,'p2').resources.wood,before2.wood+2);assert.equal(p(s,'p2').resources.brick,before2.brick-1);
 assert.equal(p(s).resources.wood,2);assert.equal(p(s).resources.brick,1);assert.equal(s.offer,null);assert.equal(s.phase,'action');
 assert.throws(()=>g.apply(s,'p0',{id:'trade:confirm:'+oldOffer+':p2'}));preserve(s);
 s=act(s,'p0','startTrade');s=act(s,'p0','tradeAdjust',a=>a.side==='give'&&a.resource==='wood'&&a.delta===1);
 s=act(s,'p0','tradeAdjust',a=>a.side==='want'&&a.resource==='ore'&&a.delta===1);s=act(s,'p0','sendTrade');
 const unchanged=structuredClone(s.players.map(p=>p.resources));assert.notEqual(s.offer.id,oldOffer);assert.throws(()=>g.apply(s,'p1',{id:'trade:reject:'+oldOffer}));
 s=act(s,'p0','cancelTrade');assert.deepEqual(s.players.map(p=>p.resources),unchanged);
});
test('development purchase privacy + same-turn lock, only one prior card, two free roads',()=>{
 let s=fixture();const x=s.vertices[0];x.building={seatId:'p0',type:'settlement'};deal(s,'p0',{grain:1,wool:1,ore:1});
 const i=s.developmentDeck.findIndex(c=>c.type==='road-building');s.developmentDeck.unshift(s.developmentDeck.splice(i,1)[0]);
 s=act(s,'p0','buyDevelopment');const bought=p(s).development[0];
 assert.equal(bought.type,'road-building');assert.equal(bought.boughtTurn,1);assert.equal(av(s,'p0','playDevelopment'),undefined);
 assert.equal(g.view(s,'p1').players[0].developmentCount,1);assert.equal(Object.hasOwn(g.view(s,'p1').players[0],'development'),false);
 assert.equal(g.view(s,'p0').ownDevelopment[0].playable,false);
 dev(s,'p0','monopoly',0);s.turn=4;s.phase='roll';
 s=act(s,'p0','playDevelopment',a=>a.cardId===bought.id);assert.equal(s.phase,'road-building');
 for(let i=0;i<2;i++)s=act(s,'p0','buildRoad');
 assert.equal(s.phase,'roll');assert.equal(pieces(s,'p0').roads,13);assert.equal(av(s,'p0','playDevelopment'),undefined);preserve(s);
});
test('knight can precede dice, no discard; year of plenty and monopoly are actual conserved resources',()=>{
 let s=fixture();s.phase='roll';dev(s,'p0','knight');deal(s,'p1',{wood:8});
 s=act(s,'p0','playDevelopment');assert.equal(s.phase,'robber');assert.equal(s.robberReason,'knight');assert.equal(Object.keys(s.discardDrafts).length,0);
 s=act(s,'p0','moveRobber');assert.equal(s.phase,'roll');assert.equal(p(s).knights,1);preserve(s);
 s=fixture();dev(s,'p0','year-of-plenty');s=act(s,'p0','playDevelopment');assert.equal(s.phase,'year-of-plenty');
 s=act(s,'p0','selectResource',a=>a.resource==='grain');s=act(s,'p0','selectResource',a=>a.resource==='grain');
 assert.equal(p(s).resources.grain,2);assert.equal(s.phase,'action');preserve(s);
 s=fixture();dev(s,'p0','monopoly');deal(s,'p1',{ore:3});deal(s,'p2',{ore:4,brick:1});
 s=act(s,'p0','playDevelopment');s=act(s,'p0','selectResource',a=>a.resource==='ore');
 assert.equal(p(s).resources.ore,7);assert.equal(p(s,'p1').resources.ore,0);assert.equal(p(s,'p2').resources.brick,1);preserve(s);
});
test('private orders and hand composition unavailable even in choice list, bot never reads hidden state',()=>{
 const s=fixture();deal(s,'p1',{wood:2});deal(s,'p2',{brick:2});dev(s,'p1','victory-point');dev(s,'p2','knight');
 const a=g.view(s,'p0'),opts=g.choices(s,'p0'),alt=structuredClone(s);
 [p(alt,'p1').resources,p(alt,'p2').resources]=[p(alt,'p2').resources,p(alt,'p1').resources];
 [p(alt,'p1').development,p(alt,'p2').development]=[p(alt,'p2').development,p(alt,'p1').development];alt.developmentDeck.reverse();
 assert.deepEqual(g.view(alt,'p0'),a);assert.deepEqual(g.choices(alt,'p0'),opts);
 assert.deepEqual(g.bot({view:a,choices:opts,rng:rngSeed(2)}),g.bot({view:g.view(alt,'p0'),choices:g.choices(alt,'p0'),rng:rngSeed(2)}));
 assert.equal(g.view(s,'p1').players[1].score,1);assert.equal(g.view(s,'p2').players[1].score,0);
 assert.equal(Object.hasOwn(a,'developmentDeck'),false);assert.equal(Object.hasOwn(a.players[1],'resources'),false);assert.deepEqual(g.outcome(s),null);
});
test('10 points immediate on own turn, winner only reveals hidden VP, never gives other seat early win',()=>{
 let s=fixture();
 // Four distance-valid cities on empty graph; eight public points.
 for(let i=0;i<4;i++)s.vertices.find(v=>distanceClear(s,v)).building={seatId:'p0',type:'city'};
 dev(s,'p0','victory-point');dev(s,'p1','victory-point');
 deal(s,'p0',{ore:1,grain:1,wool:1});
 const i=s.developmentDeck.findIndex(c=>c.type==='victory-point');s.developmentDeck.unshift(s.developmentDeck.splice(i,1)[0]);
 s=act(s,'p0','buyDevelopment');assert.equal(s.phase,'finished');const out=g.outcome(s);
 assert.deepEqual(out.winners,['p0']);assert.equal(out.scores[0].score,10);assert.equal(out.revealedVictoryPoints.length,2);
 assert.equal(out.scores.find(x=>x.seatId==='p1').hiddenVictoryPoints,null);assert.equal(g.view(s,'p2').players[0].score,10);
 assert.equal(g.view(s,'p2').players[1].score,0);assert.equal(g.choices(s,'p0').length,0);preserve(s);
 s=fixture();for(let i=0;i<4;i++)s.vertices.find(v=>distanceClear(s,v)).building={seatId:'p1',type:'city'};
 dev(s,'p1','victory-point');dev(s,'p1','victory-point');assert.equal(g.outcome(s),null);
 s=act(s,'p0','endTurn');assert.equal(s.phase,'finished');assert.equal(g.outcome(s).winnerId,'p1');preserve(s);
});
test('third knight grants maximum army and immediate own 10 points before any more actions',()=>{
 let s=fixture();for(let i=0;i<4;i++)s.vertices.find(v=>distanceClear(s,v)).building={seatId:'p0',type:'city'};
 for(let i=0;i<2;i++){const ix=s.developmentDeck.findIndex(c=>c.type==='knight');s.playedDevelopments.push({...s.developmentDeck.splice(ix,1)[0],boughtTurn:0,playedTurn:0,seatId:'p0'});}
 p(s).knights=2;dev(s,'p0','knight',0);
 s=act(s,'p0','playDevelopment');assert.equal(s.phase,'finished');assert.equal(s.largestArmyHolder,'p0');
 assert.equal(g.outcome(s).scores[0].score,10);assert.equal(g.choices(s,'p0').length,0);preserve(s);
});
test('development shortage ends automatically after last available free road or resource',()=>{
 let s=fixture();s.vertices[0].building={seatId:'p0',type:'settlement'};
 for(const e of s.edges.slice(0,14))e.road='p0';p(s).roadLength=longestRoad(s,'p0');dev(s,'p0','road-building');
 s=act(s,'p0','playDevelopment');assert.equal(s.phase,'road-building');s=act(s,'p0','buildRoad');assert.equal(s.phase,'action');assert.equal(pieces(s,'p0').roads,0);preserve(s);
 s=fixture();dev(s,'p0','year-of-plenty');for(const r of RESOURCES)deal(s,'p1',{[r]:r==='grain'?18:19});
 s=act(s,'p0','playDevelopment');assert.deepEqual(g.choices(s,'p0').map(a=>a.resource),['grain']);s=act(s,'p0','selectResource');
 assert.equal(s.phase,'action');assert.equal(p(s).resources.grain,1);assert.equal(sum(s.bank),0);preserve(s);
});
test('48 complete seeded 3/4-seat games end only at actual victory; resources, private deck, and JSON recovery',()=>{
 const counters={},stats={games:0,actions:0,turns:0,minTurns:Infinity,maxTurns:0,restores:0,acceptedGames:0};
 for(let n=3;n<=4;n++)for(let i=0;i<24;i++){
  let s=root(n,i%4!==0,123*n+i),rng=rngSeed(456+n*100+i),actions=0,trade=false;
  while(!g.outcome(s)&&actions<12000){
   const p=s.players.find(p=>g.choices(s,p.id).length);assert.ok(p,'no pending legal seat '+s.phase);
   const opts=g.choices(s,p.id),v=g.view(s,p.id);assert.ok(opts.length<=3000);
   const v0=JSON.stringify(v),cmd=g.bot({view:v,choices:opts,rng}),a=opts.find(x=>x.id===cmd?.id);assert.ok(a,'invalid bot action');assert.equal(JSON.stringify(v),v0);
   s=g.apply(s,p.id,cmd,rng);actions++;stats.actions++;counters[a.kind]=(counters[a.kind]||0)+1;if(a.kind==='confirmTrade')trade=true;
   preserve(s);if(actions%83===0){s=JSON.parse(JSON.stringify(s));stats.restores++;}
  }
  const out=g.outcome(s);assert.ok(out,'no fabricated turn limit; seeded example must truly finish');assert.ok(out.scores[0].score>=10);
  assert.equal(s.winnerId,out.winnerId);assert.deepEqual(g.choices(s,'p0'),[]);assert.equal(out.winners.length,1);
  stats.games++;stats.turns+=s.turn;stats.minTurns=Math.min(stats.minTurns,s.turn);stats.maxTurns=Math.max(stats.maxTurns,s.turn);if(trade)stats.acceptedGames++;
 }
 assert.ok(counters.confirmTrade>0&&counters.moveRobber>0&&counters.playDevelopment>0&&counters.buildCity>0&&counters.confirmDiscard>0);
 console.log('CATAN full-game coverage: '+JSON.stringify({stats,counters}));
});

