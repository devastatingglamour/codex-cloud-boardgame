import test from 'node:test';
import assert from 'node:assert/strict';
import {meta,setup,view,choices,apply,bot,lesson,outcome} from './song-market.mjs';

const rngOf=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const start=(n=2,seed=1,kind='friends')=>setup({seats:Array.from({length:n},(_,i)=>({id:'s'+i,name:'掌柜'+i,bot:i>0})),options:{kind},rng:rngOf(seed)});
const act=(s,id,rng=()=>.99)=>apply(s,s.turnSeatId,typeof id==='string'?{id}:id,rng);
const opt=(s,kind,pred=()=>true)=>choices(s,s.turnSeatId).find(a=>a.kind===kind&&pred(a));
const pick=(s,kind,pred)=>act(s,opt(s,kind,pred).id);
const soldTier=(id)=>{const i=+id.split('-').at(-1);return i<=40?'four':i<=64?'three':i<=80?'two':'one';};
function check(s){
 const menus=[...Object.values(s.menuSupply).flat(),...s.players.flatMap(p=>[...p.yage,...p.kitchen])];
 assert.equal(menus.length,96);assert.equal(new Set(menus).size,96);
 const count={four:40,three:24,two:16,one:16};for(const [t,n] of Object.entries(count))assert.equal(menus.filter(id=>soldTier(id)===t).length,n);
 const shops=[...s.shopDeck,...s.shopMarket,...s.players.flatMap(p=>p.plots.filter(x=>x.shopId).map(x=>x.shopId))];
 assert.equal(shops.length,40);assert.equal(new Set(shops).size,40);
 const customers=[...s.guestDeck,...s.guestDiscard,...s.guestQueue.map(x=>x.id),...(s.activeEvent?[s.activeEvent]:[])];
 assert.equal(customers.length,56);assert.equal(new Set(customers).size,56);
 assert.equal(customers.filter(id=>id.startsWith('guest-')).length,48);assert.equal(customers.filter(id=>id.startsWith('event-')).length,8);
 const bank=s.economy,actual=s.players.reduce((n,p)=>n+p.silver,0)+s.guestQueue.reduce((n,g)=>n+g.waitingSilver,0);
 assert.equal(actual,bank.initial+bank.earned-bank.spent);
 assert.ok(s.players.every(p=>Number.isInteger(p.silver)&&p.silver>=0&&p.kitchen.length+p.yage.length>=6));
 assert.ok(s.guestQueue.every(g=>g.waitingSilver>=0&&Number.isInteger(g.waitingSilver)));
 assert.ok(s.players.every(p=>p.plots.every((x,i)=>x.index===i+1&&(!x.built||x.shopId)&&(!x.shopId||!i||p.plots[i-1].shopId))));
 for(const p of s.players){
  const v=view(s,p.id);assert.equal('menuSupply' in v,false);assert.equal('guestDeck' in v,false);assert.equal('shopDeck' in v,false);
  assert.ok(v.players.every(q=>!('yage' in q)));assert.ok(v.players.filter(q=>q.id!==p.id).every(q=>!('ownYageComposition' in q)));
  assert.equal(Object.values(v.players.find(q=>q.id===p.id).ownYageComposition).reduce((a,b)=>a+b,0),p.yage.length);
  if(p.id!==s.turnSeatId)assert.deepEqual(choices(s,p.id),[]);
 }
}
function funds(s,p,target){s.economy.earned+=target-p.silver;p.silver=target;}
function fromShop(s,id,p,i,built=false){for(const d of [s.shopDeck,s.shopMarket]){const j=d.indexOf(id);if(j>=0){d.splice(j,1);p.plots[i].shopId=id;p.plots[i].built=built;return;}}throw Error('fixture missing shop');}
function setNotice(s,id){if(s.activeEvent===id)return;if(s.activeEvent)s.guestDiscard.push(s.activeEvent);for(const d of [s.guestDeck,s.guestDiscard]){const i=d.indexOf(id);if(i>=0){d.splice(i,1);s.activeEvent=id;return;}}throw Error('fixture missing event');}
function goServe(s){if(s.phase==='purchase')s=pick(s,'end-purchase');if(s.phase==='prepare')s=pick(s,'skip-prepare');return s;}
test('deterministic legal seat bounds, opening cards and separate reserve conservation; unauthorized future order absent',()=>{
 assert.equal(meta.minSeats,2);assert.equal(meta.maxSeats,4);assert.throws(()=>start(1));assert.throws(()=>start(5));
 for(let n=2;n<=4;n++){
   const s=start(n);assert.deepEqual(s,start(n));check(s);assert.equal(s.shopMarket.length,4);assert.equal(s.guestQueue.length,4);
   for(let i=0;i<n;i++){const p=s.players[i];assert.equal(p.silver,5+i);assert.equal(p.yage.length,8);assert.equal(p.yage.filter(id=>soldTier(id)==='four').length,6);assert.deepEqual(p.kitchen,[]);}
   const v=view(s,'s0'),json=JSON.stringify(v);for(const p of s.players)for(const id of p.yage)assert.equal(json.includes('"'+id+'"'),false);
   assert.equal(outcome(s),null);
 }
});
test('tutorial opens tea shop and queue-front traveler; actual clearance, construction, preparation and serving; own last receipt survives another seat',()=>{
 let s=start(2,3,'tutorial');assert.equal(view(s,'s0').shopMarket[0].type,'teahouse');assert.equal(view(s,'s0').guestQueue[0].type,'traveler');
 function hint(s){const v=view(s,s.turnSeatId),opts=choices(s,s.turnSeatId);return opts.find(a=>a.id===lesson(v,opts).targetId)}
 let a=hint(s);assert.equal(a.kind,'buy-shop');assert.equal(a.cost,2);s=act(s,a.id);assert.equal(s.players[0].silver,3);assert.equal(s.players[0].plots[0].built,false);
 assert.ok(!choices(s,'s0').some(a=>a.kind.startsWith('buy-')));
 a=hint(s);assert.equal(a.kind,'build');assert.equal(a.cost,3);s=act(s,a.id);assert.equal(s.players[0].silver,0);
 s=act(s,hint(s).id);assert.equal(s.phase,'prepare');s=act(s,hint(s).id);assert.equal(s.phase,'serve');
 a=hint(s);assert.equal(a.kind,'serve');assert.equal(a.cost,0);s=act(s,a.id);assert.equal(s.lastService.seatId,'s0');assert.equal(s.lastService.shopIncome,2);
 assert.equal(s.lastService.draws.length,2);assert.equal(s.players[0].silver,s.lastService.grossIncome);const receipt=view(s,'s0').ownLastService;check(s);
 s=goServe(s);s=pick(s,'serve',a=>a.index===0);
 assert.equal(view(s,'s0').lastService.seatId,'s1');assert.deepEqual(view(s,'s0').ownLastService,receipt);check(s);
});
test('one purchase per turn, multiple prior deeds may be built, next clearance follows printed sequence',()=>{
 let s=start();const p=s.players[0];funds(s,p,30);fromShop(s,'shop-1',p,0);fromShop(s,'shop-6',p,1);
 let a=opt(s,'buy-shop');assert.equal(a.cost,3);assert.equal(a.plotId,'plot-3');
 s=pick(s,'build',a=>a.plotId==='plot-1');s=pick(s,'build',a=>a.plotId==='plot-2');assert.equal(s.players[0].plots.filter(x=>x.built).length,2);
 s=act(s,a.id);assert.ok(!choices(s,'s0').some(a=>a.kind.startsWith('buy-')));assert.throws(()=>act(s,a.id));assert.throws(()=>apply(s,'s1',{id:'end-purchase'}));
 check(s);
});
test('buy menu enters public kitchen; pay three to retire at most one; six-card minimum and phase boundaries',()=>{
 let s=start();const a=opt(s,'buy-menu',x=>x.tier==='four');s=act(s,a.id);
 assert.equal(s.players[0].kitchen.length,1);const id=s.players[0].kitchen[0];assert.equal(view(s,'s1').players[0].kitchen[0].id,id);
 assert.equal(s.players[0].silver,4);s=pick(s,'end-purchase');s=pick(s,'remove-menu',x=>x.cardId===id);
 assert.equal(s.players[0].silver,1);assert.equal(s.phase,'serve');assert.equal(s.players[0].kitchen.length,0);assert.ok(s.menuSupply.four.includes(id));
 assert.throws(()=>act(s,'remove-menu:'+id));check(s);
 const t=start(),p=t.players[0];for(let i=0;i<2;i++){const c=p.yage.pop();t.menuSupply[soldTier(c)].push(c);}p.kitchen.push(p.yage.pop());
 let u=pick(t,'end-purchase');assert.equal(u.players[0].yage.length+u.players[0].kitchen.length,6);
 assert.ok(!opt(u,'remove-menu'));check(u);
});
test('queue index0 free, each skipped guest receives one silver, selected waiting money transferred exactly once',()=>{
 let s=start(2,5,'tutorial');const old=s.guestQueue.map(x=>x.id);s.players[1].silver-=3;s.guestQueue[2].waitingSilver=3;
 s=goServe(s);const before=s.players[0].silver;s=pick(s,'serve',a=>a.index===2);
 const receipt=s.lastService;
 assert.equal(receipt.guest.id,old[2]);assert.equal(receipt.skippedPaid,2);assert.equal(receipt.waitingSilver,3);
 assert.equal(receipt.silverAfter-before,receipt.menuIncome+receipt.shopIncome+3-2);
 assert.equal(s.guestQueue[0].id,old[0]);assert.equal(s.guestQueue[0].waitingSilver,1);assert.equal(s.guestQueue[1].waitingSilver,1);assert.ok(s.guestDiscard.includes(old[2]));
 s=goServe(s);s=pick(s,'serve',a=>a.index===0);assert.equal(s.lastService.skippedPaid,0);assert.equal(s.lastService.waitingSilver,1);check(s);
});
test('when yage empties only then kitchen is washed, a card may be legitimately consumed again without duplicate inventory',()=>{
 let s=start(2,2,'tutorial'),p=s.players[0];
 p.kitchen.push(...p.yage.splice(0,p.yage.length-1));const id=p.yage[0];
 s=goServe(s);s=pick(s,'serve',a=>a.index===0);const r=s.lastService;
 assert.equal(r.draws.length,2);assert.equal(r.draws[0].id,id);assert.equal(r.draws[1].id,id);
 assert.ok(r.menuIncome>=2);assert.equal(s.players[0].yage.length+s.players[0].kitchen.length,8);check(s);
});
test('only built visited shops; two boosters stack on target; event adds one per visited built shop; real receipt totals',()=>{
 let s=start(2,2,'tutorial'),p=s.players[0];
 fromShop(s,'shop-1',p,0,true);fromShop(s,'shop-2',p,1,true);fromShop(s,'shop-6',p,2,true);fromShop(s,'shop-7',p,3,false);
 setNotice(s,'event-5');s=goServe(s);const a=opt(s,'serve',a=>a.index===0);assert.equal(a.shopIncome,12);
 s=act(s,a.id);const r=s.lastService;assert.equal(r.shops.length,3);assert.equal(r.shopIncome,12);
 assert.deepEqual(r.shops.filter(c=>c.type==='pastry').map(c=>[c.base,c.link,c.event,c.income]),[[3,2,1,6]]);
 assert.equal(r.grossIncome,r.menuIncome+r.shopIncome+r.waitingSilver);assert.equal(r.silverAfter-r.silverBefore,r.netIncome);check(s);
});
test('current notice applies to service before refilling; old events/guests recycle without duplicate cards',()=>{
 let s=start(2,5,'tutorial');setNotice(s,'event-3');
 const event='event-5';for(const d of [s.guestDeck,s.guestDiscard]){const i=d.indexOf(event);if(i>=0){d.splice(i,1);s.guestDeck.push(event);break;}}
 s=goServe(s);const a=opt(s,'serve',a=>a.index===0);assert.equal(a.mealCount,1);
 s=act(s,a.id);assert.equal(s.lastService.event.type,'rain');assert.equal(s.lastService.draws.length,1);
 assert.ok(s.guestDiscard.includes('event-3'));assert.equal(s.activeEvent,event);check(s);
 s.guestDiscard.push(...s.guestDeck.splice(0));s=goServe(s);s=pick(s,'serve',a=>a.index===0);
 assert.equal(s.guestQueue.length,4);check(s);
});
test('immediate eight constructed AND at least 50 silver, no end-of-round delay or victory by unbuilt deeds',()=>{
 function fixture(amount){
  const s=start(3),p=s.players[0];for(let i=0;i<8;i++)fromShop(s,'shop-'+(i+1),p,i,i<7);
  const cost=opt(s,'build',a=>a.plotId==='plot-8')?.cost??4;
  funds(s,p,cost+amount);return s;
 }
 let rich=fixture(50);assert.equal(outcome(rich),null);const beforeQueue=JSON.stringify(rich.guestQueue),round=rich.round;
 rich=pick(rich,'build',a=>a.plotId==='plot-8');assert.equal(rich.players[0].silver,50);assert.equal(rich.phase,'finished');
 assert.deepEqual(outcome(rich).winners,['s0']);assert.equal(rich.round,round);assert.equal(JSON.stringify(rich.guestQueue),beforeQueue);
 assert.ok(rich.players.every(p=>choices(rich,p.id).length===0));check(rich);
 let poor=fixture(49);poor=pick(poor,'build',a=>a.plotId==='plot-8');assert.equal(poor.players[0].silver,49);assert.equal(outcome(poor),null);
 let deeds=fixture(70);deeds=goServe(deeds);deeds=pick(deeds,'serve',a=>a.index===0);assert.equal(outcome(deeds),null);check(deeds);
});
test('unseen deck permutations have identical public and authorized private-composition projections and legal choices; invalid command never mutates',()=>{
 const s=start(4,55),v=view(s,'s0'),opts=choices(s,'s0'),hidden=structuredClone(s);
 for(const p of hidden.players)p.yage.reverse();hidden.shopDeck.reverse();hidden.guestDeck.reverse();
 for(const pile of Object.values(hidden.menuSupply))pile.reverse();
 assert.deepEqual(view(hidden,'s0'),v);assert.deepEqual(choices(hidden,'s0'),opts);
 assert.deepEqual(bot({view:view(hidden,'s0'),choices:choices(hidden,'s0'),rng:()=>0}),bot({view:v,choices:opts,rng:()=>0}));
 const old=JSON.stringify(s);
 assert.throws(()=>apply(s,'s1',{id:opts[0].id}));assert.throws(()=>act(s,{id:opts[0].id,silver:9999}));assert.throws(()=>act(s,'buy-shop:not-exist'));assert.equal(JSON.stringify(s),old);
});
test('90 complete seeded 2–4 seat economic tables; actual per-action silver and card conservation and independently recomputed guest bills',()=>{
 const counters={games:0,actions:0,serves:0,maxTurns:0,menus:0,retired:0,waiting:0,visitedShops:0,link:0,events:{},restores:0};
 for(let n=2;n<=4;n++)for(let seed=1;seed<=30;seed++){
  const r=rngOf(seed*911+n),s0=start(n,seed,['friends','practice','tutorial'][seed%3]);let s=s0;
  for(let i=0;i<650&&!outcome(s);i++){
   const id=s.turnSeatId,v=view(s,id),opts=choices(s,id),p=v.players.find(p=>p.id===id);assert.ok(opts.length);
   let cmd=bot({view:v,choices:opts,rng:r});
   if(seed%7===0&&r()<.12)cmd={id:opts[Math.floor(r()*opts.length)].id};
   const a=opts.find(x=>x.id===cmd.id);assert.ok(a);counters.actions++;
   if(a.kind==='buy-menu')counters.menus++;if(a.kind==='remove-menu')counters.retired++;
   const before=s;s=apply(s,id,cmd,r);check(s);
   if(a.kind==='serve'){
     const receipt=s.lastService,g=v.guestQueue[a.index],own=p.plots.filter(x=>x.built).map(x=>x.shop);
     assert.equal(receipt.draws.length,g.effectiveMeals);assert.equal(receipt.menuIncome,receipt.draws.reduce((n,c)=>n+c.income,0));
     assert.equal(receipt.shopIncome,own.filter(c=>g.visits.includes(c.type)).reduce((n,c)=>n+c.visitIncome+own.filter(t=>t.boostTarget===c.type).length+v.event.shopBonus,0));
     assert.equal(receipt.waitingSilver,g.waitingSilver);assert.equal(receipt.skippedPaid,a.index);
     assert.equal(receipt.silverBefore,p.silver);assert.equal(receipt.silverAfter,p.silver-a.index+g.waitingSilver+receipt.menuIncome+receipt.shopIncome);
     assert.equal(receipt.netIncome,receipt.silverAfter-receipt.silverBefore);
     assert.equal(s.turnCount,before.turnCount+1);assert.equal(view(s,id).ownLastService.guest.id,g.id);
     counters.serves++;counters.waiting+=receipt.waitingSilver;counters.visitedShops+=receipt.shops.length;counters.link+=receipt.shops.reduce((n,c)=>n+c.link,0);
     counters.events[receipt.event.type]=(counters.events[receipt.event.type]||0)+1;
   }
   if(i%19===7){s=JSON.parse(JSON.stringify(s));counters.restores++;}
  }
  const result=outcome(s);assert.ok(result,'game not terminal '+n+'/'+seed);
  assert.equal(result.winners.length,1);const winner=s.players.find(p=>p.id===result.winners[0]);
  assert.equal(winner.plots.filter(x=>x.built).length,8);assert.ok(winner.silver>=50);
  counters.games++;counters.maxTurns=Math.max(counters.maxTurns,s.turnCount);
 }
 assert.equal(counters.games,90);assert.ok(counters.menus&&counters.retired&&counters.waiting&&counters.link);assert.equal(Object.keys(counters.events).length,4);
 console.log('Complete Song Market tables:',JSON.stringify(counters));
});
