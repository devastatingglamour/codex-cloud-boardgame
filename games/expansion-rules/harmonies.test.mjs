import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './harmonies.mjs';
const rngSeed=n=>()=>((n=(1664525*n+1013904223)>>>0)/4294967296);
const root=(n=2,kind='friends',seed=11)=>g.setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'Player '+i,bot:i>0})),options:{kind},rng:rngSeed(seed)});
const available=(s,kind,f=()=>true)=>g.choices(s,s.turnSeatId).find(a=>a.kind===kind&&f(a));
const act=(s,kind,f)=>{const a=available(s,kind,f);assert.ok(a,'Missing '+kind);return g.apply(s,s.turnSeatId,{id:a.id});};
const cell=(b,q,r)=>b.find(c=>c.q===q&&c.r===r);
const set=(b,q,r,...colors)=>{const c=cell(b,q,r);assert.ok(c);c.stack=colors;};
function finishTurn(s){
 if(!s.pickedGroup)s=act(s,'draft');
 while(s.pending.length)s=act(s,'place',a=>!cell(s.players.find(p=>p.id===s.turnSeatId).board,a.q,a.r).stack.length);
 return act(s,'endTurn');
}
function conserve(s){
 const tokens=[...s.bag,...s.groups.flatMap(g=>g.tokens),...s.pending,...s.discardedTokens,...s.players.flatMap(p=>p.board.flatMap(c=>c.stack))];
 const counts=Object.fromEntries(Object.keys(g.SUPPLY).map(c=>[c,tokens.filter(t=>t===c).length]));
 assert.equal(tokens.length,120);assert.deepEqual(counts,{...g.SUPPLY});
 const all=[...s.animalDeck,...s.market,...s.discardedAnimals,...s.players.flatMap(p=>p.cards.concat(p.completed).map(c=>c.id))];
 assert.equal(all.length,32);assert.equal(new Set(all).size,32);
 for(const p of s.players){
  assert.equal(p.board.length,23);assert.equal(p.cards.length<=4,true);
  const ids=new Set(p.cards.concat(p.completed).map(c=>c.id));
  for(const c of p.board)if(c.animal)assert.ok(ids.has(c.animal.cardId));
  for(const a of [...p.cards,...p.completed])assert.equal(p.board.filter(c=>c.animal?.cardId===a.id).length,a.placed);
 }
}
test('23 coordinate positions, complete finite pool, actual solo and multiplayer starts, private orders hidden',()=>{
 for(let n=1;n<=4;n++){
  const s=root(n),v=g.view(s,'p0');assert.equal(v.solo,n===1);assert.equal(v.groups.length,n===1?3:5);assert.equal(v.market.length,n===1?3:5);
  assert.equal(new Set(v.players[0].board.map(c=>[c.q,c.r].join(','))).size,23);
  for(const c of v.players[0].board)assert.ok((Math.max(Math.abs(c.q),Math.abs(c.r),Math.abs(c.q+c.r))<=2)||[[3,-1],[3,-2],[-3,1],[-3,2]].some(a=>a[0]===c.q&&a[1]===c.r));
  assert.equal(s.bag.length,n===1?111:105);conserve(s);assert.equal(g.outcome(s),null);
  assert.equal(Object.hasOwn(v,'bag'),false);assert.equal(Object.hasOwn(v,'animalDeck'),false);
  const alt=structuredClone(s);alt.bag.reverse();alt.animalDeck.reverse();
  assert.deepEqual(g.view(alt,'p0'),v);assert.deepEqual(g.choices(alt,'p0'),g.choices(s,'p0'));
  assert.deepEqual(g.choices(s,'absent'),[]);if(n>1)assert.deepEqual(g.choices(s,'p1'),[]);
 }
 assert.throws(()=>root(0));assert.throws(()=>root(5));
});
test('all terrain stacking and locked-anchor boundaries',()=>{
 const allowed=(stack,animal=null)=>Object.keys(g.SUPPLY).filter(color=>g.canPlace({stack,animal},color)).sort();
 assert.deepEqual(allowed([]),Object.keys(g.SUPPLY).sort());assert.deepEqual(allowed(['gray']),['gray','red']);
 assert.deepEqual(allowed(['gray','gray']),['gray']);assert.deepEqual(allowed(['gray','gray','gray']),[]);
 assert.deepEqual(allowed(['brown']),['brown','green','red']);assert.deepEqual(allowed(['brown','brown']),['green']);
 assert.deepEqual(allowed(['brown','green']),[]);assert.deepEqual(allowed(['red']),['red']);assert.deepEqual(allowed(['red','red']),[]);
 for(const col of ['blue','yellow','green'])assert.deepEqual(allowed([col]),[]);
 assert.deepEqual(allowed(['gray'],{cardId:'x'}),[]);assert.equal(g.canPlace({stack:[]},'nope'),false);
});
test('tutorial genuinely acquires full group, takes animal once and places in chosen rotation',()=>{
 let s=root(2,'tutorial'),seen=[];
 const run=()=>{const v=g.view(s,s.turnSeatId),opts=g.choices(s,s.turnSeatId),hint=g.lesson(v,opts);assert.ok(hint.targetId);const a=opts.find(x=>x.id===hint.targetId);assert.ok(a);seen.push(a.kind);s=g.apply(s,s.turnSeatId,{id:a.id});};
 for(let n=0;n<6;n++)run();
 assert.deepEqual(seen.slice(0,5),['draft','takeAnimal','place','place','placeAnimal']);
 assert.ok(s.players[0].board.some(c=>c.animal?.kind==='duck'));assert.equal(s.players[0].cards[0].placed,1);
 assert.equal(s.pending.length,0);assert.equal(available(s,'takeAnimal'),undefined);
 assert.ok(available(s,'endTurn'));conserve(s);
 s=act(s,'endTurn');assert.equal(s.turnSeatId,'p1');assert.equal(s.players[0].turns,1);assert.equal(s.market.length,5);conserve(s);
});
test('one complete group is mandatory; all three colors and legal turn ownership are enforced',()=>{
 let s=root(3,'tutorial'),old=JSON.stringify(s);
 assert.throws(()=>g.apply(s,'p1',{id:g.choices(s,'p0')[0].id}));assert.throws(()=>g.apply(s,'p0',{id:'endTurn'}));
 assert.throws(()=>g.apply(s,'p0',{id:'draft:group-1',score:999}));
 s=act(s,'takeAnimal');assert.equal(available(s,'takeAnimal'),undefined);s=act(s,'draft',a=>a.groupId==='group-1');
 assert.equal(s.pending.length,3);assert.equal(available(s,'draft'),undefined);assert.equal(available(s,'endTurn'),undefined);
 for(const col of ['green','blue','yellow'])s=act(s,'place',a=>a.color===col);
 assert.ok(available(s,'endTurn'));assert.equal(JSON.stringify(root(3,'tutorial')),old);conserve(s);
 s=act(s,'endTurn');assert.equal(s.players[0].turns,1);assert.equal(s.turnSeatId,'p1');
});
test('axial rotation not mirror or wrong height; another occupied support cell is reusable',()=>{
 const b=root(1).players[0].board,m={pattern:[{q:0,r:0,color:'gray',height:1},{q:1,r:0,color:'yellow',height:1},{q:0,r:1,color:'gray',height:2}]};
 let q=1,r=0;for(let i=0;i<6;i++){assert.deepEqual(g.rotate(1,0,i),{q,r});[q,r]=[-r,q+r];}assert.deepEqual({q,r},{q:1,r:0});
 set(b,0,0,'gray');set(b,1,0,'yellow');set(b,0,1,'gray','gray');let placements=g.matchingPatterns(b,m);
 assert.deepEqual(placements,[{q:0,r:0,rotation:0}]);
 cell(b,1,0).animal={cardId:'different'};assert.equal(g.matchingPatterns(b,m).length,1);
 cell(b,0,0).animal={cardId:'occupied'};assert.equal(g.matchingPatterns(b,m).length,0);cell(b,0,0).animal=null;
 cell(b,0,1).stack=['gray'];assert.equal(g.matchingPatterns(b,m).length,0);
 set(b,0,1,'yellow');set(b,1,0,'gray','gray');assert.equal(g.matchingPatterns(b,m).length,0);
});
test('reusable support, completion frees active-card slot and no stacking an animal anchor',()=>{
 let s=root(1,'tutorial');s=act(s,'takeAnimal',a=>a.cardId==='animal-duck-1');
 const p=s.players[0],b=p.board;
 set(b,0,0,'yellow');for(const [q,r] of [[1,0],[0,1],[-1,1],[-1,0]])set(b,q,r,'blue');
 for(let i=0;i<4;i++)s=act(s,'placeAnimal');
 assert.equal(s.players[0].cards.length,0);assert.deepEqual(s.players[0].completed,[{id:'animal-duck-1',placed:4}]);
 assert.equal(s.players[0].board.filter(c=>c.animal).length,4);assert.equal(g.view(s,'p0').players[0].score.animals,14);
 assert.equal(available(s,'placeAnimal'),undefined);
 assert.equal(available(s,'takeAnimal'),undefined);
 const v=g.view(s,'p0');assert.equal(v.players[0].completed[0].max,4);assert.equal(v.players[0].completed[0].score,14);
 // Build another direct fixture with a 2-layer mountain anchor. Its third
 // mountain chip would otherwise be legal, but an animal prohibits it.
 const c=cell(s.players[0].board,2,0);c.stack=['gray','gray'];c.animal={cardId:'test-goat',kind:'goat',name:'山羊'};
 assert.equal(g.canPlace(c,'gray'),false);
});
test('four unfinished card limit and market refresh only after turn',()=>{
 let s=root(2);
 for(const id of s.market.splice(0,4))s.players[0].cards.push({id,placed:0});
 assert.equal(available(s,'takeAnimal'),undefined);assert.equal(s.market.length,1);
 s=finishTurn(s);assert.equal(s.market.length,5);conserve(s);
});
test('score separate formations and shortest-path river diameter rather than branch count',()=>{
 let b=root(1).players[0].board;
 set(b,0,0,'blue');set(b,1,0,'blue');set(b,-1,1,'blue');set(b,0,-1,'blue');
 assert.equal(g.scoreBoard(b).riverLength,3);assert.equal(g.scoreBoard(b).river,5);
 b=root(1).players[0].board;set(b,0,0,'green');set(b,1,0,'brown','green');set(b,-1,0,'brown','brown','green');set(b,0,1,'brown','brown');
 assert.equal(g.scoreBoard(b).trees,11);assert.equal(g.scoreBoard(b).total,11);
 b=root(1).players[0].board;set(b,0,0,'gray','gray','gray');set(b,1,0,'gray','gray');set(b,-2,2,'gray');
 assert.equal(g.scoreBoard(b).mountains,10);
 b=root(1).players[0].board;set(b,-2,0,'yellow');set(b,-1,0,'yellow');set(b,1,0,'yellow');set(b,2,0,'yellow');set(b,0,-2,'yellow');
 assert.equal(g.scoreBoard(b).fields,10);
 b=root(1).players[0].board;set(b,0,0,'brown','red');set(b,1,0,'blue');set(b,0,1,'green');set(b,-1,1,'yellow');set(b,1,-1,'red');
 assert.equal(g.scoreBoard(b).buildings,5);set(b,1,0,'yellow');set(b,1,-1,'yellow');assert.equal(g.scoreBoard(b).buildings,0);
});
test('solo swaps only after three placements, discarded six are never recycled, complete last refill is playable',()=>{
 let s=root(1);assert.equal(available(s,'swapAnimal'),undefined);s=act(s,'draft');assert.equal(available(s,'swapAnimal'),undefined);
 while(s.pending.length)s=act(s,'place');const original=s.market[0],supply=s.animalDeck.length;
 s=act(s,'swapAnimal',a=>a.cardId===original);assert.equal(s.discardedAnimals[0],original);assert.equal(s.animalDeck.length,supply-1);
 assert.equal(available(s,'takeAnimal'),undefined);assert.equal(available(s,'swapAnimal'),undefined);
 s=act(s,'endTurn');assert.equal(s.discardedTokens.length,6);assert.equal(s.round,2);conserve(s);
 s.discardedTokens.push(...s.bag.splice(9));s=finishTurn(s);
 assert.equal(s.bag.length,0);assert.equal(s.lastRound,false);assert.equal(s.groups.every(g=>g.tokens.length===3),true);
 s=finishTurn(s);assert.equal(s.phase,'finished');assert.equal(s.players[0].turns,3);
 assert.equal(s.finalReason,'supply');assert.equal(s.discardedTokens.length,6*3+93);conserve(s);
 assert.equal(g.outcome(s).solo,true);
});
test('all seats complete last round for either shortage or space with true scoring ties',()=>{
 let s=root(4);s.discardedTokens.push(...s.bag.splice(0));
 s=finishTurn(s);assert.equal(s.lastRound,true);assert.equal(s.finalReason,'supply');assert.equal(g.outcome(s),null);
 for(let i=0;i<3;i++)s=finishTurn(s);
 assert.equal(s.phase,'finished');assert.equal(s.players.every(p=>p.turns===1),true);assert.equal(s.round,1);conserve(s);
 s=root(3);for(let i=0;i<20;i++)s.players[0].board[i].stack=['blue'];s=finishTurn(s);
 assert.equal(s.finalReason,'space');assert.equal(s.turnSeatId,'p1');
 s=finishTurn(s);assert.equal(s.turnSeatId,'p2');s=finishTurn(s);
 assert.equal(s.phase,'finished');assert.equal(s.players.every(p=>p.turns===1),true);
 const tie=root(3);tie.phase='finished';tie.turnSeatId=null;tie.lastRound=true;tie.finalReason='space';
 for(const p of tie.players){p.turns=7;set(p.board,0,0,'green');}
 assert.deepEqual(g.outcome(tie).winners,['p0','p1','p2']);
 tie.players[1].cards=[{id:'animal-duck-1',placed:1}];tie.players[0].board[0].stack=['green'];tie.players[0].board[1].stack=['green'];
 // p0 and p1 both have 3 points; p1 has an animal and wins tie-break.
 assert.equal(g.outcome(tie).scores[0].total,3);assert.deepEqual(g.outcome(tie).winners,['p1']);
});
test('48 seeded full bot games, real legal choices, JSON recovery and conserved tiles/cards',()=>{
 const stats={games:0,actions:0,placements:0,animals:0,takes:0,swaps:0,finishedCards:0,restores:0,space:0,supply:0,min:Infinity,max:0};
 for(let n=1;n<=4;n++)for(let i=0;i<12;i++){
  let s=root(n,i%4===0?'tutorial':'practice',n*200+i),rng=rngSeed(1000+i),turns=0;
  while(!g.outcome(s)&&turns<500){
   const id=s.turnSeatId,v=g.view(s,id),opts=g.choices(s,id);assert.ok(opts.length);
   const before=JSON.stringify(s);
   const cmd=g.bot({view:v,choices:opts,rng}),a=opts.find(x=>x.id===cmd?.id);assert.ok(a);
   s=g.apply(s,id,cmd);assert.equal(JSON.stringify(s)===before,false);
   stats.actions++;turns++;if(a.kind==='place')stats.placements++;if(a.kind==='placeAnimal')stats.animals++;if(a.kind==='takeAnimal')stats.takes++;if(a.kind==='swapAnimal')stats.swaps++;
   conserve(s);if(turns%13===0){s=JSON.parse(JSON.stringify(s));stats.restores++;}
  }
  const out=g.outcome(s);assert.ok(out,'natural end required');assert.equal(new Set(out.scores.map(x=>x.turns)).size,1);
  assert.equal(out.scores[0].parts.total,out.scores[0].total);assert.ok(out.winners.length);assert.deepEqual(g.choices(s,'p0'),[]);
  stats.games++;stats[out.reason]++;stats.finishedCards+=s.players.reduce((n,p)=>n+p.completed.length,0);
  stats.min=Math.min(stats.min,out.scores[0].total);stats.max=Math.max(stats.max,out.scores[0].total);
  assert.equal(s.players.reduce((n,p)=>n+p.board.reduce((n,c)=>n+c.stack.length,0),0),out.scores.reduce((n,p)=>n+p.turns*3,0));
 }
 assert.ok(stats.animals>100&&stats.finishedCards>0);
 console.log('Harmonies full-game coverage: '+JSON.stringify(stats));
});

