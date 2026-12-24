import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './carcassonne.mjs';
import {TEMPLATES,TILE_IDS,STARTER,tileById,rotateTile,localRegions,DIRECTIONS} from './carcassonne-tiles.mjs';
import {legalPlacements,analyzeBoard,regionKey,majority} from './carcassonne-topology.mjs';
const rngSeed=n=>()=>((n=(1664525*n+1013904223)>>>0)/4294967296);
const root=(n=2,kind='friends',seed=3)=>g.setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'Player '+i,bot:true})),options:{kind},rng:rngSeed(seed)});
const ids=kind=>TILE_IDS.filter(id=>tileById(id).kind===kind),tile=(kind,i=0)=>ids(kind)[i];
const placed=(kind,i,x,y,r=0,meeple=null)=>({...rotateTile(tileById(tile(kind,i)),r),x,y,meeple});
const m=(seatId,regionId,type)=>({seatId,regionId,type}),p=(s,id='p0')=>s.players.find(x=>x.id===id);
const av=(s,kind,f=()=>true)=>g.choices(s,s.turnSeatId).find(a=>a.kind===kind&&f(a));
const act=(s,kind,f)=>{const a=av(s,kind,f);assert.ok(a,'Missing '+kind);return g.apply(s,s.turnSeatId,{id:a.id});};
function fixture(board,current,phase='place',deck=[]){
 const s=root(3);s.board=board;s.currentTileId=phase==='place'?current:null;s.newTileId=phase==='meeple'?current:null;
 s.phase=phase;s.deck=deck;s.discarded=TILE_IDS.filter(id=>!board.some(t=>t.id===id)&&id!==s.currentTileId&&!deck.includes(id));
 for(const p of s.players)p.meeples=7-board.filter(t=>t.meeple?.seatId===p.id).length;
 return s;
}
function preserve(s){
 const all=[...s.deck,...s.discarded,...s.board.map(t=>t.id),...(s.currentTileId?[s.currentTileId]:[])];
 assert.equal(all.length,72);assert.equal(new Set(all).size,72);assert.deepEqual([...all].sort(),[...TILE_IDS].sort());
 const loc=new Map(s.board.map(t=>[t.x+','+t.y,t]));assert.equal(loc.size,s.board.length);
 for(const t of s.board){
  if(t.meeple)assert.ok(localRegions(t).some(r=>r.id===t.meeple.regionId&&r.type===t.meeple.type));
  for(let i=0;i<4;i++){const [dx,dy]=DIRECTIONS[i],n=loc.get((t.x+dx)+','+(t.y+dy));if(n)assert.equal(t.edges[i],n.edges[(i+2)%4]);}
 }
 for(const p of s.players){
  assert.equal(p.meeples+s.board.filter(t=>t.meeple?.seatId===p.id).length,7);
  assert.equal(p.score,s.scoreHistory.filter(e=>e.winners.includes(p.id)).reduce((n,e)=>n+e.points,0));
 }
 assert.equal(new Set(s.scoreHistory.map(e=>e.componentId)).size,s.scoreHistory.length);
 for(const e of s.scoreHistory){
  const high=Math.max(...e.meeples.map(m=>m.count));
  assert.deepEqual([...e.winners].sort(),e.meeples.filter(m=>m.count===high).map(m=>m.seatId).sort());
  assert.equal(new Set(e.tileIds).size,e.tileIds.length);
  if(e.type==='field'){assert.equal(e.stage,'final');assert.equal(e.points,e.completedCities.length*3);assert.equal(new Set(e.completedCities).size,e.completedCities.length);}
  if(e.type==='road')assert.equal(e.points,e.tileIds.length);
 }
}
test('72 genuine unique tile instances; all 24 shapes by four rotations retain exact independent ports',()=>{
 assert.equal(TEMPLATES.length,24);assert.equal(TILE_IDS.length,72);assert.equal(new Set(TILE_IDS).size,72);assert.equal(tileById(STARTER).kind,'start');
 for(const t of TEMPLATES)for(let k=0;k<4;k++){
  const r=rotateTile(t,k);
  assert.equal(r.edges.length,4);
  for(let side=0;side<4;side++){
   assert.equal(r.edges[(side+k)%4],t.edges[side]);
   assert.equal(r.roads.filter(a=>a.ports.includes(side)).length,r.edges[side]==='R'?1:0);
   assert.equal(r.cities.filter(a=>a.ports.includes(side)).length,r.edges[side]==='C'?1:0);
   for(const h of [0,1])assert.equal(r.fields.filter(a=>a.ports.includes(side*2+h)).length,r.edges[side]==='C'?0:1);
   if(r.edges[side]==='F')assert.ok(r.fields.some(f=>f.ports.includes(side*2)&&f.ports.includes(side*2+1)));
  }
  for(const f of r.fields)assert.ok(f.touches.every(id=>r.cities.some(c=>c.id===id)));
  assert.deepEqual(localRegions(r).map(r=>r.id),localRegions(t).map(r=>r.id));
 }
 assert.throws(()=>rotateTile(TEMPLATES[0],4));
});
test('real tutorial first city closes and awards 4; tile placement phase and occupied gap validation',()=>{
 let s=root(2,'tutorial');assert.equal(s.phase,'place');assert.equal(s.board.length,1);assert.equal(s.deck.length,70);assert.equal(s.players[0].meeples,7);
 assert.equal(g.choices(s,'p1').length,0);assert.throws(()=>g.apply(s,'p0',{id:'tile:place:bad:0,0:0'}));
 const before=JSON.stringify(s),opts=g.choices(s,'p0'),l=g.lesson(g.view(s,'p0'),opts),a=opts.find(x=>x.id===l.targetId);
 assert.deepEqual([a.x,a.y,a.rotation],[0,-1,2]);assert.throws(()=>g.apply(s,'p0',{id:a.id,score:100}));
 s=g.apply(s,'p0',{id:a.id});assert.equal(s.phase,'meeple');assert.equal(p(s).score,0);
 assert.equal(g.choices(s,'p0').some(a=>a.kind==='placeTile'),false);
 const city=av(s,'placeMeeple',a=>a.type==='city');assert.equal(city.complete,true);assert.equal(city.points,4);
 s=act(s,'placeMeeple',a=>a.type==='city');assert.equal(p(s).score,4);assert.equal(p(s).meeples,7);assert.equal(s.turnSeatId,'p1');assert.equal(s.scoreHistory[0].stage,'completed');
 assert.equal(s.board.filter(t=>t.meeple).length,0);preserve(s);assert.equal(JSON.stringify(root(2,'tutorial')),before);
});
test('legal placements require an orthogonal neighbor and match every adjacent boundary in all four rotations',()=>{
 const board=[placed('start',0,0,0),placed('cityCap',0,0,-1,2),placed('roadEnd',0,1,0,3)];
 const at=new Map(board.map(t=>[t.x+','+t.y,t]));const t=tileById(tile('roadCurve'));
 const got=legalPlacements(board,t),expected=[];
 for(let y=-3;y<=2;y++)for(let x=-2;x<=3;x++)if(!at.has(x+','+y)){
  const around=DIRECTIONS.map(([dx,dy])=>at.get((x+dx)+','+(y+dy)));
  if(!around.some(Boolean))continue;
  for(let k=0;k<4;k++)if(around.every((n,i)=>!n||n.edges[(i+2)%4]===t.edges[(i-k+4)%4]))expected.push([x,y,k].join(':'));
 }
 assert.deepEqual(got.map(a=>[a.x,a.y,a.rotation].join(':')).sort(),expected.sort());
});
test('distinct junction ports and grassy opposite-half reversal; farms do not connect diagonally',()=>{
 const north=placed('roadCross',0,0,0),south=placed('roadStraight',0,0,1);
 const top=analyzeBoard([north,south]);
 assert.notEqual(top.byRegion.get(regionKey(north.id,'road-0')).id,top.byRegion.get(regionKey(north.id,'road-1')).id);
 assert.equal(top.byRegion.get(regionKey(north.id,'road-2')).id,top.byRegion.get(regionKey(south.id,'road-0')).id);
 // North tile south half 4 connects south tile north half 1 (right),
 // not half 0. The other half connects the other field.
 const n4=north.fields.find(f=>f.ports.includes(4)),s1=south.fields.find(f=>f.ports.includes(1)),s0=south.fields.find(f=>f.ports.includes(0));
 assert.equal(top.byRegion.get(regionKey(north.id,n4.id)).id,top.byRegion.get(regionKey(south.id,s1.id)).id);
 assert.notEqual(top.byRegion.get(regionKey(north.id,n4.id)).id,top.byRegion.get(regionKey(south.id,s0.id)).id);
 const a=placed('meadow',0,0,0),b=placed('meadow',1,1,1),diag=analyzeBoard([a,b]);assert.equal(diag.components.filter(c=>c.type==='field').length,2);
});
test('actual merge of separately occupied roads, tie pays both full points and returns everyone',()=>{
 const board=[placed('roadEnd',0,0,-1,2,m('p0','road-0','road')),placed('roadEnd',1,0,1,0,m('p1','road-0','road')),
  placed('meadow',0,-1,-1),placed('meadow',1,-1,0),placed('meadow',2,-1,1)];
 let s=fixture(board,tile('roadStraight'), 'place', [tile('roadCurve')]);
 s=act(s,'placeTile',a=>a.x===0&&a.y===0&&a.rotation===0);
 assert.equal(av(s,'placeMeeple',a=>a.type==='road'),undefined,'occupied whole connected road cannot be claimed');
 const c=analyzeBoard(s.board).components.find(c=>c.type==='road'&&c.tileCount===3);
 assert.ok(c.complete);assert.equal(c.points,3);assert.equal(c.occupants.length,2);assert.deepEqual(majority(c),['p0','p1']);
 s=act(s,'skipMeeple');assert.equal(p(s).score,3);assert.equal(p(s,'p1').score,3);assert.equal(p(s).meeples,7);assert.equal(p(s,'p1').meeples,7);
 assert.deepEqual(s.lastScoring[0].winners,['p0','p1']);preserve(s);
});
test('shield city counted once per segment, and two farms can each touch same city without double-counting when merged',()=>{
 const a=placed('cityCap',0,0,0,0,m('p0','field-0','field')),b=placed('cityCapShield',0,0,-1,2,m('p1','field-0','field'));
 let top=analyzeBoard([a,b]),city=top.components.find(c=>c.type==='city');
 assert.equal(city.complete,true);assert.equal(city.points,6);assert.equal(city.shieldCount,1);
 let farms=top.components.filter(c=>c.type==='field');assert.equal(farms.length,2);assert.ok(farms.every(c=>c.completedCityCount===1&&c.points===3));
 const side=[placed('meadow',0,1,0),placed('meadow',1,1,-1)];top=analyzeBoard([a,b,...side]);farms=top.components.filter(c=>c.type==='field');assert.equal(farms.length,1);
 assert.deepEqual(farms[0].completedCities,[city.id]);assert.equal(farms[0].points,3);assert.deepEqual(majority(farms[0]),['p0','p1']);
 // Full end-game scoring uses the real merged field, not a per-tile city sum.
 let s=fixture([a,b,side[0]],side[1].id,'place');s.discarded=s.discarded.filter(id=>id!==side[1].id);
 s=act(s,'placeTile',a=>a.x===1&&a.y===-1);s=act(s,'skipMeeple');
 assert.equal(s.phase,'finished');assert.equal(p(s).score,3);assert.equal(p(s,'p1').score,3);assert.equal(s.board.filter(t=>t.meeple).length,2);
 assert.deepEqual(g.outcome(s).winners,['p0','p1']);preserve(s);
});
test('all eight monastery neighbors counted, incomplete city uses x1, incomplete road uses tile count',()=>{
 const monk=placed('monastery',0,0,0,0,m('p0','monastery','monastery'));
 const surrounding=[placed('meadow',0,-1,-1),placed('meadow',1,0,-1),placed('meadow',2,1,-1),placed('meadow',3,1,0),
  placed('monastery',1,1,1),placed('monastery',2,0,1),placed('monastery',3,-1,1),placed('cityCap',0,-1,0,3)];
 let c=analyzeBoard([monk,...surrounding.slice(0,4)]).components.find(c=>c.type==='monastery'&&c.tileIds.includes(monk.id));
 assert.equal(c.complete,false);assert.equal(c.points,5);
 c=analyzeBoard([monk,...surrounding]).components.find(c=>c.type==='monastery'&&c.tileIds.includes(monk.id));assert.equal(c.points,9);assert.equal(c.complete,true);
 c=analyzeBoard([placed('cityCornerShield',0,0,0)]).components.find(c=>c.type==='city');assert.equal(c.complete,false);assert.equal(c.points,2);
 c=analyzeBoard([placed('roadStraight',0,0,0)]).components.find(c=>c.type==='road');assert.equal(c.complete,false);assert.equal(c.points,1);
});
test('no spending a meeple that will only be returned after this turn; last available piece order enforced',()=>{
 const board=[placed('roadEnd',0,0,-1,2,m('p0','road-0','road')),placed('roadEnd',1,0,1,0),placed('meadow',0,-1,0)];
 let s=fixture(board,tile('roadStraight'),'place',[tile('roadCurve')]);p(s).meeples=0; // focused zero-supply fixture
 s=act(s,'placeTile',a=>a.x===0&&a.y===0&&a.rotation===0);
 assert.equal(g.choices(s,'p0').length,1);assert.equal(g.choices(s,'p0')[0].kind,'skipMeeple');
 s=act(s,'skipMeeple');assert.equal(p(s).score,3);assert.equal(p(s).meeples,1);assert.equal(s.board[0].meeple,null);
});
test('all exposed edges field; an impossible all-city tile is truly discarded and same seat draws next',()=>{
 const b=[placed('start',0,0,0),placed('cityCap',0,0,-1,2),placed('roadEnd',0,1,0,3),placed('roadEnd',1,-1,0,1),placed('meadow',0,0,1)];
 const bad=tile('cityFull'),good=tile('meadow',1);assert.equal(legalPlacements(b,tileById(bad)).length,0);
 let s=fixture(b,b.at(-1).id,'meeple',[bad,good]);
 s=act(s,'skipMeeple');assert.equal(s.turnSeatId,'p1');assert.equal(s.currentTileId,good);assert.ok(s.discarded.includes(bad));assert.ok(g.choices(s,'p1').length);preserve(s);
 s=fixture(b,b.at(-1).id,'meeple',[bad]);s=act(s,'skipMeeple');assert.equal(s.phase,'finished');assert.ok(s.discarded.includes(bad));preserve(s);
});
test('final incomplete features paid only once with all farmers and other remaining physical meeples, no secret draw order',()=>{
 const s=root(3),alt=structuredClone(s);alt.deck.reverse();
 assert.deepEqual(g.view(alt,'p0'),g.view(s,'p0'));assert.deepEqual(g.choices(alt,'p0'),g.choices(s,'p0'));
 const v=g.view(s,'p0');assert.equal(Object.hasOwn(v,'deck'),false);assert.equal(v.deckCount,70);
 assert.deepEqual(g.bot({view:v,choices:g.choices(s,'p0'),rng:rngSeed(7)}),g.bot({view:g.view(alt,'p0'),choices:g.choices(alt,'p0'),rng:rngSeed(7)}));
 const b=[placed('roadStraight',0,0,0,0,m('p0','road-0','road')),placed('roadStraight',1,0,1,0,m('p1','road-0','road'))];
 let end=fixture(b,b.at(-1).id,'meeple');end=act(end,'skipMeeple');assert.equal(end.phase,'finished');
 assert.equal(p(end).score,2);assert.equal(p(end,'p1').score,2);assert.equal(end.scoreHistory.length,1);assert.equal(end.scoreHistory[0].stage,'final');
 assert.ok(end.board.every(t=>t.meeple));assert.equal(p(end).meeples,6);
 assert.equal(g.choices(end,'p0').length,0);assert.throws(()=>g.apply(end,'p0',{id:'meeple:skip:'+b.at(-1).id}));preserve(end);
});
test('32 seeded complete 2–5 seat games, all 72 tiles and seven meeples per seat conserved',()=>{
 const stats={games:0,actions:0,placed:0,discarded:0,restores:0,road:0,city:0,monastery:0,field:0,shared:0,merged:0,immediate:0,final:0,min:Infinity,max:0};
 for(let n=2;n<=5;n++)for(let i=0;i<8;i++){
  let s=root(n,i%4===0?'tutorial':'practice',n*100+i),rng=rngSeed(444+n*10+i),steps=0;
  while(!g.outcome(s)&&steps<150){
   const id=s.turnSeatId,v=g.view(s,id),opts=g.choices(s,id);assert.ok(opts.length&&opts.length<=3000);
   const cmd=g.bot({view:v,choices:opts,rng}),a=opts.find(x=>x.id===cmd?.id);assert.ok(a);
   s=g.apply(s,id,cmd);steps++;stats.actions++;preserve(s);
   if(steps%17===0){s=JSON.parse(JSON.stringify(s));stats.restores++;}
  }
  const out=g.outcome(s);assert.ok(out,'real exhaustion required');assert.equal(s.deck.length,0);assert.equal(s.board.length+s.discarded.length,72);
  assert.deepEqual(g.choices(s,'p0'),[]);assert.equal(out.turns,s.board.length-1);assert.ok(out.winners.length);
  stats.games++;stats.placed+=s.board.length-1;stats.discarded+=s.discarded.length;
  for(const e of s.scoreHistory){stats[e.type]++;stats[e.stage==='completed'?'immediate':'final']++;if(e.winners.length>1)stats.shared++;if(e.meeples.length>1)stats.merged++;}
  stats.min=Math.min(stats.min,out.scores[0].score);stats.max=Math.max(stats.max,out.scores[0].score);
 }
 assert.ok(stats.road&&stats.city&&stats.monastery&&stats.field&&stats.shared);console.log('Carcassonne complete-game coverage: '+JSON.stringify(stats));
});

