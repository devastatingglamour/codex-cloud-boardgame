// Carcassonne independent graph/placement/scoring oracle over the real APIs.
// Use only source tile facts as definition data; no engine topology helpers.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/carcassonne.mjs';
import {TILE_IDS,tileById,STARTER} from '../games/expansion-rules/carcassonne-tiles.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok} from './expansion-journey.mjs';
const D=[[0,-1],[1,0],[0,1],[-1,0]],key=(x,y)=>x+','+y,node=(t,r)=>t.id+'/'+r.id;
const sorted=a=>[...a].sort(),sum=a=>a.reduce((x,y)=>x+y,0);
const roster=(board,t)=>[
 ...t.roads.map(r=>({...r,type:'road'})),...t.cities.map(r=>({...r,type:'city'})),
 ...t.fields.map(r=>({...r,type:'field'})),...(t.monastery?[{id:'monastery',type:'monastery',ports:[]}]:[])
];
function oracle(board){
 const grid=new Map(board.map(t=>[key(t.x,t.y),t])),vertices=new Map(),regions=new Map();
 const at=(t,i)=>grid.get(key(t.x+D[i][0],t.y+D[i][1]));
 for(const t of board){
  const rs=roster(board,t);regions.set(t.id,rs);
  for(const r of rs)vertices.set(node(t,r),{t,r,links:[],open:0});
 }
 for(const [id,v] of vertices){
  if(v.r.type==='monastery'){
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)if((x||y)&&!grid.has(key(v.t.x+x,v.t.y+y)))v.open++;
   continue;
  }
  for(const port of v.r.ports){
   const isField=v.r.type==='field',side=isField?Math.floor(port/2):port;
   const other=at(v.t,side);
   if(!other){v.open++;continue;}
   // Physical half-edge order is reversed across the board edge.
   const target=isField?((side+2)%4)*2+(1-port%2):(side+2)%4;
   const match=regions.get(other.id).find(r=>r.type===v.r.type&&r.ports.includes(target));
   assert.ok(match,'adjacent terrain has a missing matching feature endpoint');
   v.links.push(node(other,match));
  }
 }
 const unexplored=new Set(vertices.keys()),parts=[],byMember=new Map();
 while(unexplored.size){
  const first=unexplored.values().next().value,q=[first];unexplored.delete(first);
  for(let i=0;i<q.length;i++)for(const other of vertices.get(q[i]).links)if(unexplored.delete(other))q.push(other);
  const members=q.map(k=>vertices.get(k)),type=members[0].r.type,ids=sorted(new Set(members.map(m=>m.t.id)));
  const opens=sum(members.map(m=>m.open)),shields=sum(members.map(m=>m.r.shield||0)),complete=type!=='field'&&opens===0;
  const occupants={};
  for(const {t,r} of members)if(t.meeple?.regionId===r.id)occupants[t.meeple.seatId]=(occupants[t.meeple.seatId]||0)+1;
  const count=Object.entries(occupants).sort((a,b)=>a[0].localeCompare(b[0])).map(([seatId,c])=>({seatId,count:c}));
  const id=sorted(q)[0];
  const points=type==='road'?ids.length:type==='city'?(ids.length+shields)*(complete?2:1):type==='monastery'?9-opens:0;
  const p={id,type,tileIds:ids,regionKeys:sorted(q),openPorts:opens,shieldCount:shields,complete,occupants:count,points,completedCities:[],members};
  parts.push(p);for(const k of q)byMember.set(k,p);
 }
 for(const p of parts)if(p.type==='field'){
  const cities=new Set();
  for(const {t,r} of p.members)for(const local of r.touches){
   const c=byMember.get(t.id+'/'+local);assert.ok(c&&c.type==='city');
   if(c.complete)cities.add(c.id);
  }
  p.completedCities=sorted(cities);p.points=3*cities.size;
 }
 return {parts,byMember};
}
function placements(board,tile){
 const grid=new Map(board.map(t=>[key(t.x,t.y),t])),front=new Map();
 for(const t of board)for(const [dx,dy] of D){const x=t.x+dx,y=t.y+dy;if(!grid.has(key(x,y)))front.set(key(x,y),[x,y]);}
 const possible=[];
 for(const [x,y] of front.values())for(let rot=0;rot<4;rot++){
  if(D.every(([dx,dy],side)=>{const n=grid.get(key(x+dx,y+dy));return !n||n.edges[(side+2)%4]===tile.edges[(side+4-rot)%4];}))possible.push(x+','+y+':'+rot);
 }
 return sorted(possible);
}
function normalized(c){return {id:c.id,type:c.type,tileIds:sorted(c.tileIds),regionKeys:c.regionKeys??sorted(c.regions.map(r=>r.tileId+'/'+r.regionId)),
 openPorts:c.openPorts,shieldCount:c.shieldCount,complete:c.complete,occupants:c.occupants,points:c.points,completedCities:sorted(c.completedCities)};}
function audit(g){
 const all=[...g.board.map(t=>t.id),...g.deck,...g.discarded,...(g.currentTileId?[g.currentTileId]:[])];
 assert.deepEqual(sorted(all),sorted(TILE_IDS),'every physical tile exists exactly once');
 assert.equal(g.board[0].id,STARTER);assert.equal(g.board[0].x,0);assert.equal(g.board[0].y,0);
 const grid=new Map(g.board.map(t=>[key(t.x,t.y),t]));assert.equal(grid.size,g.board.length);
 const seen=new Set([key(0,0)]),q=[g.board[0]];
 for(let i=0;i<q.length;i++)for(const [dx,dy] of D){
  const n=grid.get(key(q[i].x+dx,q[i].y+dy));if(n&&!seen.has(key(n.x,n.y))){seen.add(key(n.x,n.y));q.push(n);}
 }
 assert.equal(seen.size,g.board.length,'only orthogonal connected placements');
 for(const t of g.board){
  const original=tileById(t.id);assert.ok(original&&t.rotation>=0&&t.rotation<4&&Number.isInteger(t.rotation));
  assert.deepEqual(t.edges,D.map((_,i)=>original.edges[(i+4-t.rotation)%4]));
  for(const [kind,offset,m] of [['roads',t.rotation,4],['cities',t.rotation,4],['fields',2*t.rotation,8]]){
   assert.equal(t[kind].length,original[kind].length);
   for(const r of t[kind]){
    const before=original[kind].find(x=>x.id===r.id);assert.ok(before);
    assert.deepEqual(sorted(r.ports),sorted(before.ports.map(x=>(x+offset)%m)));
    if(kind==='cities')assert.equal(r.shield,before.shield);
    if(kind==='fields')assert.deepEqual(r.touches,before.touches);
   }
  }
  for(const [[dx,dy],i] of D.map((x,i)=>[x,i])){
   const n=grid.get(key(t.x+dx,t.y+dy));if(n)assert.equal(t.edges[i],n.edges[(i+2)%4]);
  }
  if(t.meeple)assert.ok(roster(g.board,t).some(r=>r.id===t.meeple.regionId&&r.type===t.meeple.type));
 }
 for(const p of g.players){
  assert.equal(p.meeples+g.board.filter(t=>t.meeple?.seatId===p.id).length,7);
  assert.equal(p.score,sum(g.scoreHistory.filter(e=>e.winners.includes(p.id)).map(e=>e.points)));
 }
 assert.equal(new Set(g.scoreHistory.map(x=>x.componentId)).size,g.scoreHistory.length);
 assert.equal(sum(g.players.map(p=>p.turns)),g.board.length-1-(g.phase==='meeple'?1:0));
 if(g.phase==='finished'){assert.equal(g.deck.length,0);assert.equal(g.currentTileId,null);assert.equal(g.board.length+g.discarded.length,72);}
 return oracle(g.board);
}
const winners=c=>{const high=Math.max(0,...c.occupants.map(m=>m.count));return sorted(c.occupants.filter(m=>m.count===high).map(m=>m.seatId));};
function event(c,stage){return {stage,type:c.type,componentId:c.id,tileIds:sorted(c.tileIds),points:c.points,winners:winners(c),meeples:c.occupants,completedCities:sorted(c.completedCities)};}
function normalizeEvent(e){const {turn,...rest}=e;return {...rest,tileIds:sorted(e.tileIds),winners:sorted(e.winners),completedCities:sorted(e.completedCities)};}
const byComponent=(a,b)=>a.componentId.localeCompare(b.componentId)||a.stage.localeCompare(b.stage);
function transition(before,after,cmd){
 if(!before)return;
 if(before.phase==='place'){
  assert.equal(after.phase,'meeple');assert.equal(after.board.length,before.board.length+1);assert.equal(after.newTileId,before.currentTileId);
  assert.deepEqual(after.scoreHistory,before.scoreHistory);
 }else{
  assert.equal(before.phase,'meeple');const board=structuredClone(before.board),added=board.find(t=>t.id===before.newTileId);
  if(cmd.id.startsWith('meeple:')&&!cmd.id.startsWith('meeple:skip:')){
   const region=cmd.id.split(':').at(-1),type=roster(board,added).find(r=>r.id===region)?.type;
   assert.ok(type);assert.equal(oracle(board).byMember.get(added.id+'/'+region).occupants.length,0);
   added.meeple={seatId:before.turnSeatId,regionId:region,type};
  }
  const complete=oracle(board).parts.filter(c=>c.type!=='field'&&c.complete&&c.occupants.length);
  const expected=complete.map(c=>event(c,'completed'));
  for(const c of complete)for(const {t,r} of c.members)if(t.meeple?.regionId===r.id)t.meeple=null;
  if(after.phase==='finished')for(const c of oracle(board).parts.filter(c=>c.occupants.length))expected.push(event(c,'final'));
  const actual=after.scoreHistory.slice(before.scoreHistory.length);
  assert.deepEqual(actual.map(normalizeEvent).sort(byComponent),expected.sort(byComponent),'exact independent completed/terminal majority award and field city deduplication');
  assert.deepEqual(after.board.map(t=>t.meeple),board.map(t=>t.meeple),'only completed region followers are returned');
  for(const p of after.players)assert.equal(p.score-before.players.find(x=>x.id===p.id).score,sum(expected.filter(e=>e.winners.includes(p.id)).map(e=>e.points)));
 }
 for(const id of after.discarded.filter(x=>!before.discarded.includes(x)))assert.deepEqual(placements(after.board,tileById(id)),[],'discard only when no valid position in every orientation');
}
function privateAndChoices(v,check=false){
 const g=v.game;assert.ok(!Object.hasOwn(g,'deck')&&!Object.hasOwn(g,'scoredFeatures'));
 assert.equal(g.placedCount,g.board.length);assert.equal(g.discardedCount,g.discardedTiles.length);
 assert.equal(g.placedCount+g.discardedCount+g.deckCount+(g.currentTile?1:0),72);
 if(g.turnSeatId!==v.me||g.phase==='finished'){assert.equal(v.choices.length,0);return;}
 if(!check)return;
 if(g.phase==='place')assert.deepEqual(sorted(v.choices.map(a=>a.x+','+a.y+':'+a.rotation)),placements(g.board,g.currentTile));
 else{
  const t=g.newTile,topo=oracle(g.board),p=g.players.find(p=>p.id===v.me);
  assert.deepEqual(sorted(v.choices.filter(a=>a.kind==='placeMeeple').map(a=>a.regionId)),
   sorted(roster(g.board,t).filter(r=>p.meeples>0&&!topo.byMember.get(t.id+'/'+r.id).occupants.length).map(r=>r.id)));
  assert.equal(v.choices.filter(a=>a.kind==='skipMeeple').length,1);
 }
}
function verifyView(v,topo){
 const actual=v.game.components.map(normalized).sort((a,b)=>a.id.localeCompare(b.id)),expected=topo.parts.map(normalized).sort((a,b)=>a.id.localeCompare(b.id));
 assert.deepEqual(actual,expected,'independent connected region projection and farm-city relation');
}
function checkOutcome(o,g){
 assert.equal(o.reason,'deck-exhausted');assert.equal(o.placed+o.discarded,72);assert.equal(o.turns,o.placed-1);
 assert.deepEqual(sorted(o.winners),sorted(o.scores.filter(p=>p.score===o.scores[0].score).map(p=>p.seatId)));
 for(const p of o.scores){
  assert.equal(p.rank,1+o.scores.filter(x=>x.score>p.score).length);
  if(g){const state=g.players.find(x=>x.id===p.seatId);assert.equal(p.score,state.score);assert.equal(p.meeples,state.meeples);}
 }
}
// Human test seats select solely from own authorized choices. Favor compact
// placements and completed claims, without costly full bot search at every step.
function select(_engine,v){
 const g=v.game,options=v.choices;
 if(g.phase==='place'){
  const compact=a=>g.board.filter(t=>Math.abs(t.x-a.x)+Math.abs(t.y-a.y)===1).length;
  const scored=[...options].sort((a,b)=>compact(b)-compact(a)||Math.abs(a.x)+Math.abs(a.y)-Math.abs(b.x)-Math.abs(b.y)||((g.turn*17+a.x*7+a.y*3+a.rotation*11)%23)-((g.turn*17+b.x*7+b.y*3+b.rotation*11)%23));
  return {id:scored[(g.turn+g.players.findIndex(p=>p.id===v.me))%Math.min(4,scored.length)].id};
 }
 const p=g.players.find(p=>p.id===v.me),legal=options.filter(x=>x.kind==='placeMeeple'),c=legal.sort((a,b)=>(+b.complete-+a.complete)*100+b.points-a.points)[0];
 return {id:c&&(c.complete||p.meeples>=3||g.deckCount<8)?c.id:options.find(x=>x.kind==='skipMeeple').id};
}
test('Carcassonne Node/D1 authentic 2–5-player tile exhaustion: independent graph, rotate, legal placements, majority, returns and terminal farm score',async t=>{
 const db=openPreviewDb(),nodeStore=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();nodeStore.close();});
 for(const capacity of [2,3,4,5]){
  const results=[];
  for(const store of [nodeStore,d1Store(db.binding,engine.meta.slug)]){
   let before=null;
   const call=requestTo(createRoomApi(engine,store,{seed:()=>0x54897f00+capacity}));
   const result=await friendJourney(call,engine,capacity,{max:200,select,onView:v=>privateAndChoices(v,true),
    onMove:async(v,cmd)=>{const g=(await store.get(v.code)).game;const topo=audit(g);verifyView(v,topo);transition(before,g,cmd);before=g;}});
   checkOutcome(result.outcome,before);results.push(result);
   console.log('CARCASSONNE '+capacity+' seats '+result.steps+' actions, placed '+result.outcome.placed+', discarded '+result.outcome.discarded+'; scores '+result.outcome.scores.map(p=>p.score));
  }
  assert.deepEqual(results[0],results[1],'same seed, legal game and terminal outcomes from both SQL stores');
 }
});
test('Carcassonne isolated tutorial: concurrent duplicate placement and completion score are idempotent, stale alternate cannot place a second tile',async t=>{
 const db=openPreviewDb();t.after(db.close);
 const call=requestTo(createRoomApi(engine,d1Store(db.binding,engine.meta.slug),{seed:()=>76190}));
 const created=ok(await call('rooms',{kind:'tutorial',name:'教学米宝',capacity:2}),201),path='rooms/'+created.view.code,token=created.token;
 const original=created.view;
 assert.equal(original.game.phase,'place');const c=original.choices.find(a=>a.x===0&&a.y===-1&&a.rotation===2);assert.ok(c);
 const payload={rev:original.rev,commandId:'place-1',command:{id:c.id}};
 const [a,b]=await Promise.all([call(path+'/action',payload,token),call(path+'/action',payload,token)]);
 let v=ok(a).view;assert.equal(ok(b).view.rev,v.rev);assert.equal(v.game.board.length,2);
 const alt={...payload,commandId:'alternate',command:{id:original.choices.find(a=>a.id!==c.id).id}};
 assert.equal((await call(path+'/action',alt,token)).data.error.code,'STALE');
 const city=v.choices.find(a=>a.kind==='placeMeeple'&&a.type==='city'&&a.complete);assert.ok(city);
 const claim={rev:v.rev,commandId:'claim-1',command:{id:city.id}};
 const [x,y]=await Promise.all([call(path+'/action',claim,token),call(path+'/action',claim,token)]);
 v=ok(x).view;assert.equal(ok(y).view.rev,v.rev);
 const own=v.game.players.find(p=>p.id===v.me);
 assert.equal(own.score,4);assert.equal(own.meeples,7);
 assert.equal(v.game.scoreHistory.filter(e=>e.winners.includes(v.me)&&e.type==='city').length,1);
 assert.equal((await call(path,undefined,'not-a-seat')).status,403);
});
test('Carcassonne truly unplaceable tile is removed under actual room actions and the new seat draws again',async t=>{
 const store=openStore(':memory:',engine.meta.slug);t.after(store.close);
 const call=requestTo(createRoomApi(engine,store,{seed:()=>9150}));
 const one=ok(await call('rooms',{kind:'friends',capacity:2,name:'甲'},undefined),201),path='rooms/'+one.view.code;
 const two=ok(await call(path+'/join',{name:'乙'})),seats=[one,two];
 ok(await call(path+'/start',{rev:two.view.rev,commandId:'start'},one.token));
 // Test-only valid deck order: all tile instances and untouched initial state
 // remain identical. Build the actual five-tile all-field boundary exclusively
 // through authenticated legal placements, not direct board/score mutation.
 const kinds=(kind)=>TILE_IDS.filter(id=>tileById(id).kind===kind);
 const ids=[kinds('cityCap')[0],kinds('roadEnd')[0],kinds('roadEnd')[1],kinds('meadow')[0],kinds('cityFull')[0],kinds('meadow')[1]];
 const room=await store.get(one.view.code),rev=room.rev;
 room.game.currentTileId=ids[0];room.game.deck=[...ids.slice(1),...TILE_IDS.filter(id=>id!==STARTER&&!ids.includes(id))];room.rev++;
 assert.ok(await store.cas(room,rev));audit(room.game);
 let step=0;
 for(const [i,[x,y,k]] of [[0,-1,2],[1,0,3],[-1,0,1],[0,1,0]].entries()){
  const p=seats[i%2],v=ok(await call(path,undefined,p.token)).view;
  assert.equal(v.game.currentTile.id,ids[i]);
  const a=v.choices.find(a=>a.x===x&&a.y===y&&a.rotation===k);assert.ok(a,'real boundary placement');
  const placed=ok(await call(path+'/action',{rev:v.rev,commandId:'build-'+(++step),command:{id:a.id}},p.token)).view;
  const skip=placed.choices.find(a=>a.kind==='skipMeeple');assert.ok(skip);
  ok(await call(path+'/action',{rev:placed.rev,commandId:'skip-'+step,command:{id:skip.id}},p.token));
 }
 const final=(await store.get(one.view.code)).game,v=ok(await call(path,undefined,one.token)).view;
 assert.deepEqual(placements(final.board,tileById(ids[4])),[]);
 assert.deepEqual(final.discarded,[ids[4]]);assert.equal(final.currentTileId,ids[5]);assert.equal(v.game.currentTile.id,ids[5]);assert.equal(v.game.turnSeatId,v.me);
 assert.ok(v.choices.every(c=>c.tileId===ids[5]));audit(final);
});

test('Carcassonne exact Worker static paths and future deck secrecy, full guided/robot play through real tile exhaustion',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),call=requestTo(handle,'/play/carcassonne');
 assert.equal(ok(await call('health')).slug,'carcassonne');
 const cover=await handle(new Request('https://kingdom-fixture.invalid/carcassonne.svg'));
 assert.equal(cover.status,200);assert.match(cover.headers.get('content-type'),/image\/svg\+xml/);
 const svg=await cover.text(),image=svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);
 assert.ok(image,'real embedded generated landscape cover, not an unavailable remote image');
 const jpg=Buffer.from(image[1],'base64');assert.ok(jpg.length>50000&&jpg.length<300000);
 assert.deepEqual([...jpg.subarray(0,2)],[255,216]);assert.deepEqual([...jpg.subarray(-2)],[255,217]);
 assert.match(svg,/viewBox="0 0 720 300"/);
 const lobby=await (await handle(new Request('https://kingdom-fixture.invalid/'))).text();
 assert.match(lobby,/src="\/carcassonne.svg"/);

 const created=ok(await call('rooms',{kind:'tutorial',capacity:2,name:'隔离验证'},undefined),201);
 const row=db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get('carcassonne',created.view.code);
 const raw=JSON.parse(row.body).game,secret=JSON.stringify(raw.deck);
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
 for(const path of new Set(files)){
  const out=await handle(new Request('https://kingdom-fixture.invalid'+path));assert.equal(out.status,200,path);
  if(/text|javascript|json|svg/.test(out.headers.get('content-type')||''))assert.ok(!(await out.text()).includes(secret),'Unpublished future sequence in '+path);
 }
 for(const name of ['carcassonne','carcassonne-tiles','carcassonne-topology','carcassonne-bot'])for(const path of ['/games/expansion-rules/'+name+'.mjs','/play/carcassonne/'+name+'.mjs'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 assert.equal((await handle(new Request('https://kingdom-fixture.invalid/dist/server/index.js'))).status,404);
 const o=await practiceJourney(call,engine,2,{kind:'tutorial',select,max:200,onMove:v=>privateAndChoices(v)});
 checkOutcome(o.outcome);
});
