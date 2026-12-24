import test from 'node:test';
import assert from 'node:assert/strict';
import {meta,missions,setup,view,choices,apply,bot,lesson,outcome} from './bomb-busters.mjs';
import {inferRacks} from './bomb-busters-inference.mjs';

const rngOf=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const seats=n=>Array.from({length:n},(_,i)=>({id:'s'+i,name:'搭档'+i,bot:i>0}));
const start=(n=2,kind='friends')=>setup({seats:seats(n),options:{kind}});
const act=(s,c,rng=()=>.5)=>apply(s,s.turnSeatId,typeof c==='string'?{id:c}:c,rng);
const opt=(s,kind,pred=()=>true)=>choices(s,s.turnSeatId).find(a=>a.kind===kind&&pred(a));
const pick=(s,kind,pred)=>act(s,opt(s,kind,pred).id);
const selected=(n,missionId,seed)=>act(start(n),'mission:'+missionId,rngOf(seed));
const marked=s=>{while(s.phase==='initial-hints')s=pick(s,'initial-hint');return s};
const byId=(s,id)=>s.players.flatMap(p=>p.rack).find(t=>t.id===id);
const current=s=>s.players.find(p=>p.id===s.turnSeatId);
function invariant(s){
 if(s.phase==='mission')return;
 const m=missions.find(m=>m.id===s.missionId),tiles=s.players.flatMap(p=>p.rack);
 assert.equal(tiles.length,m.totalTiles);assert.equal(new Set(tiles.map(t=>t.id)).size,tiles.length);
 for(const c of m.categories)assert.equal(tiles.filter(t=>t.categoryId===c.id).length,c.count);
 assert.equal(tiles.filter(t=>t.matched).length,s.pairs.length*2);assert.ok(tiles.every(t=>!t.matched||t.revealed));
 assert.equal(new Set(s.pairs.flatMap(p=>p.tiles.map(t=>t.tileId))).size,s.pairs.length*2);
 for(const p of s.players){
   assert.ok(p.rack.every((t,i)=>t.index===i+1));
   const ranks=p.rack.map(t=>m.categories.find(c=>c.id===t.categoryId).rank);
   assert.deepEqual(ranks,ranks.slice().sort((a,b)=>a-b));
   const v=view(s,p.id);
   for(const q of v.players.filter(o=>o.id!==p.id))for(const tile of q.rack.filter(t=>!t.revealed&&s.phase!=='finished')){
     assert.equal(tile.visible,false);for(const key of ['categoryId','number','label','shape','color'])assert.equal(key in tile,false);
   }
   if(p.id!==s.turnSeatId)assert.deepEqual(choices(s,p.id),[]);
 }
 assert.ok(s.mistakesLeft>=0&&s.mistakesLeft<=m.mistakes);assert.ok(s.hintsLeft>=0&&s.hintsLeft<=m.hints);
 assert.ok(s.turnNumber<=1+s.players.length+m.targetPairs+m.hints+m.mistakes);
}
test('three original tasks and legal seat bounds, selection plans public counts but no deal',()=>{
 assert.equal(meta.minSeats,2);assert.equal(meta.maxSeats,5);assert.throws(()=>start(1));assert.throws(()=>start(6));
 assert.deepEqual(missions.map(m=>[m.totalTiles,m.targetPairs,m.mistakes,m.hints]),[[16,8,5,5],[24,12,4,4],[32,16,3,4]]);
 const s=start(3);assert.equal(s.phase,'mission');assert.equal(view(s,'s0').mission,null);assert.equal(choices(s,'s0').length,3);
 assert.throws(()=>apply(s,'s1',{id:'mission:advanced'}));assert.throws(()=>act(s,{id:'mission:advanced',mistakes:99}));
 for(const m of missions)for(let n=2;n<=5;n++){
   const s=selected(n,m.id,12);invariant(s);assert.equal(s.phase,'initial-hints');assert.equal(s.mistakesLeft,m.mistakes);assert.equal(s.hintsLeft,m.hints);
   assert.ok(Math.max(...s.players.map(p=>p.rack.length))-Math.min(...s.players.map(p=>p.rack.length))<=1);
   assert.deepEqual(s,selected(n,m.id,12));
   for(let i=0;i<n;i++)assert.deepEqual(s.players[i].rack.map((t,j)=>t.id),Array.from({length:s.players[i].rack.length},(_,j)=>'slot-'+(i+1)+'-'+(j+1)));
 }
});
test('free initial information exactly one per seat then first player; later shared hint consumes resource and actual turn',()=>{
 let s=selected(5,'standard',21),m=missions[1];
 for(let i=0;i<5;i++){assert.equal(s.turnSeatId,'s'+i);assert.ok(choices(s,s.turnSeatId).every(a=>a.kind==='initial-hint'));s=pick(s,'initial-hint');assert.equal(s.players[i].rack.filter(t=>t.revealed).length,1);assert.equal(s.hintsLeft,m.hints);}
 assert.equal(s.phase,'playing');assert.equal(s.turnSeatId,'s0');s=pick(s,'hint');assert.equal(s.hintsLeft,m.hints-1);assert.equal(s.turnSeatId,'s1');assert.equal(s.players[0].rack.filter(t=>t.revealed).length,2);invariant(s);
});
test('unrevealed target legality and seat projection do not depend on hidden opponent category',()=>{
 const s=marked(selected(4,'standard',13)),p=current(s),q=s.players.find(q=>q.id!==p.id),t=q.rack.find(t=>!t.revealed);
 const old=JSON.stringify(s),v=view(s,p.id),opts=choices(s,p.id);const alt=structuredClone(s);
 byId(alt,t.id).categoryId=t.categoryId==='n1'?'n2':'n1';
 assert.deepEqual(view(alt,p.id),v);assert.deepEqual(choices(alt,p.id),opts);
 const choice=opts.find(a=>a.kind==='match'&&a.targetTileId===t.id);
 assert.ok(choice);assert.throws(()=>apply(s,q.id,{id:choice.id}));assert.throws(()=>act(s,{id:choice.id,categoryId:'n6'}));assert.equal(JSON.stringify(s),old);
});
test('correct matching reveals both fixed slots and removes only the pair from available pool',()=>{
 let s=marked(selected(3,'beginner',11));const m=missions[0];
 const a=choices(s,s.turnSeatId).find(a=>a.kind==='match'&&byId(s,a.ownTileId).categoryId===byId(s,a.targetTileId).categoryId)||opt(s,'self-match');
 assert.ok(a);s=act(s,a.id);
 assert.equal(s.pairs.length,1);assert.equal(s.mistakesLeft,m.mistakes);
 assert.ok(byId(s,a.ownTileId).matched&&byId(s,a.targetTileId).matched);
 assert.equal(view(s,a.targetSeatId).players.flatMap(p=>p.rack).find(t=>t.id===a.ownTileId).categoryId,a.categoryId);
 assert.equal(s.lastMove.success,true);assert.equal(s.lastMove.tiles.length,2);invariant(s);
});
test('wrong match reveals only target, records declared category, preserves source slot secrecy and both pieces',()=>{
 let s=marked(selected(4,'standard',35)),seat=s.turnSeatId;
 const a=choices(s,seat).find(a=>a.kind==='match'&&!byId(s,a.ownTileId).revealed&&!byId(s,a.targetTileId).revealed&&byId(s,a.ownTileId).categoryId!==byId(s,a.targetTileId).categoryId);
 assert.ok(a);const old=s.mistakesLeft;s=act(s,a.id);
 assert.equal(s.mistakesLeft,old-1);assert.equal(s.pairs.length,0);
 assert.equal(byId(s,a.targetTileId).revealed,true);assert.equal(byId(s,a.ownTileId).revealed,false);
 assert.equal(byId(s,a.targetTileId).matched,false);assert.equal(byId(s,a.ownTileId).matched,false);
 assert.equal(s.lastMove.success,false);assert.equal(s.lastMove.claimedCategoryId,a.categoryId);assert.equal('ownTileId' in s.lastMove,false);
 assert.equal(JSON.stringify(s.lastMove).includes(a.ownTileId),false);
 const q=view(s,a.targetSeatId);assert.equal(q.players.find(p=>p.id===seat).rack.find(t=>t.id===a.ownTileId).visible,false);
 assert.equal(q.players.find(p=>p.id===a.targetSeatId).rack.find(t=>t.id===a.targetTileId).categoryId,s.lastMove.targetCategoryId);
 while(s.phase==='playing'&&s.turnSeatId!==seat)s=pick(s,'hint');
 assert.ok(!choices(s,seat).some(x=>x.id===a.id));invariant(s);
});
test('self pair requires all remaining category tiles in that seat; skip empty rack and finish with same-seat last tiles',()=>{
 let s=selected(2,'beginner',1);
 // A possible balanced deal where all four copies of each category are in one seat.
 s.players[0].rack.forEach((t,i)=>t.categoryId=i<4?'n1':'n2');s.players[1].rack.forEach((t,i)=>t.categoryId=i<4?'n3':'n4');
 s=marked(s);invariant(s);
 while(!outcome(s)){const a=opt(s,'self-match');assert.ok(a);s=act(s,a.id);invariant(s);}
 assert.equal(outcome(s).reason,'matched-all');assert.equal(s.pairs.length,8);assert.deepEqual(outcome(s).winners,['s0','s1']);
 assert.ok(s.players.every(p=>p.rack.every(t=>t.matched)));
});
test('exact abstract ordered multiset inference matches independent combinatorial probabilities',()=>{
 const categories=[{id:'a',count:2},{id:'b',count:2}];
 const tiny={mission:{categories},players:[{rack:[{id:'x1'},{id:'x2'}]},{rack:[{id:'y1'},{id:'y2'}]}]};
 const q=inferRacks(tiny);assert.equal(q.total,6);assert.ok(Math.abs(q.tiles.x1.weights.a-5/6)<1e-12);
 assert.ok(Math.abs(q.tiles.x2.weights.a-1/6)<1e-12);assert.equal(q.tiles.x1.certain,null);
 for(const m of missions)for(let seed=1;seed<=5;seed++){
   const s=marked(selected(2,m.id,seed)),p=view(s,'s0'),result=inferRacks(p);
   assert.ok(result.total>0);
   for(const tile of s.players[1].rack)assert.equal(result.tiles[tile.id].certain,tile.categoryId);
 }
});
test('deliberate legal wrong attempts reach finite real failure in every task, no fake completion',()=>{
 for(const m of missions){
  let failure=null;
  for(let seed=1;seed<=40&&!failure;seed++){
   let s=marked(selected(5,m.id,seed));
   for(let i=0;i<45&&!outcome(s);i++){
    const opts=choices(s,s.turnSeatId);
    const wrong=opts.find(a=>a.kind==='match'&&byId(s,a.ownTileId).categoryId!==byId(s,a.targetTileId).categoryId);
    const correct=opts.find(a=>a.kind==='self-match'||a.kind==='match'&&byId(s,a.ownTileId).categoryId===byId(s,a.targetTileId).categoryId);
    const a=wrong||correct||opts.find(a=>a.kind==='hint');assert.ok(a);
    s=act(s,a.id);invariant(s);
   }
   if(outcome(s)?.reason==='mistakes-exhausted')failure=s;
  }
  assert.ok(failure,m.id+' never reached legal failure');assert.equal(failure.mistakesLeft,0);assert.ok(failure.pairs.length<m.targetPairs);
  const result=outcome(failure);assert.deepEqual(result.winners,[]);assert.ok(failure.players.every(p=>choices(failure,p.id).length===0));
  assert.ok(view(failure,'s0').players.every(p=>p.rack.every(t=>t.visible)));
 }
});
test('144 complete seeded tables across all modes and 2–5 seats, no hidden probability source, snapshots resume and resources bounded',()=>{
 const stats={wins:0,losses:0,games:0,actions:0,matches:0,errors:0,initialHints:0,extraHints:0,knownMatches:0,maxActions:0};
 for(const m of missions)for(let n=2;n<=5;n++)for(let seed=1;seed<=12;seed++){
  const r=rngOf(seed*719+n*5);let s=start(n,seed%2?'tutorial':'friends');s=act(s,'mission:'+m.id,r);
  for(let i=0;i<44&&!outcome(s);i++){
   const id=s.turnSeatId,v=view(s,id),opts=choices(s,id);assert.ok(opts.length);
   const tutorial=lesson(v,opts);if(tutorial.targetId)assert.ok(opts.some(x=>x.id===tutorial.targetId));
   const command=bot({view:v,choices:opts,rng:r}),a=opts.find(a=>a.id===command.id);assert.ok(a);
   if(a.kind==='initial-hint')stats.initialHints++;if(a.kind==='hint')stats.extraHints++;
   if(a.kind==='match'){
     const inferred=inferRacks(v),target=inferred.tiles[a.targetTileId];assert.ok(inferred.total>0);
     const trueValue=byId(s,a.targetTileId).categoryId;assert.ok(target.weights[trueValue]>0);
     assert.ok(Math.abs(Object.values(target.weights).reduce((a,b)=>a+b,0)-1)<1e-10);
     if(target.certain===a.categoryId){assert.equal(trueValue,a.categoryId);stats.knownMatches++;}
   }
   s=act(s,command,r);invariant(s);stats.actions++;if(i===8||i===16)s=JSON.parse(JSON.stringify(s));
  }
  const result=outcome(s);assert.ok(result);stats.games++;stats.matches+=s.pairs.length;stats.errors+=m.mistakes-s.mistakesLeft;stats.maxActions=Math.max(stats.maxActions,s.turnNumber);
  if(result.reason==='matched-all'){stats.wins++;assert.equal(s.pairs.length,m.targetPairs);assert.equal(result.winners.length,n);}
  else{stats.losses++;assert.equal(s.mistakesLeft,0);assert.deepEqual(result.winners,[]);}
 }
 assert.equal(stats.games,144);assert.ok(stats.wins>=132);assert.ok(stats.knownMatches>0);assert.ok(stats.extraHints>0);
 console.log('Complete abstract cooperation tables:',JSON.stringify(stats));
});
