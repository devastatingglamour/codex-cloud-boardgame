import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,view,choices,apply,bot,lesson,outcome,meta} from './splendor-pokemon.mjs';
const colors=['ember','tide','leaf','sun','mist','wild'],tiers=['I','II','III','rare','legend'];
const makeRng=seed=>()=>((seed=(Math.imul(1664525,seed)+1013904223)>>>0)/4294967296);
const seatList=n=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'研究员'+(i+1),bot:i!==0}));
const start=(n=2,seed=1,kind='friends')=>setup({seats:seatList(n),options:{kind},rng:makeRng(seed)});
const act=(s,id,seat=s.players[s.turn].id)=>apply(s,seat,{id});
function ownCard(s,id,arr=s.players[0].owned){
  for(const place of [...Object.values(s.market),...Object.values(s.decks),...s.players.flatMap(p=>[p.owned,p.archived,p.reserved])]){
    const idx=place.indexOf(id);if(idx>=0){place.splice(idx,1);arr.push(id);return;}
  } throw Error('missing '+id);
}
function chips(s,p,counts){for(const [c,num] of Object.entries(counts)){assert.ok(s.bank[c]>=num);s.bank[c]-=num;p.tokens[c]+=num;}}
function inventory(s){
  const stack=[...Object.values(s.decks).flat(),...Object.values(s.market).flat(),...s.players.flatMap(p=>[...p.owned,...p.archived,...p.reserved])];
  assert.equal(stack.length,70);assert.equal(new Set(stack).size,70);
  for(const c of colors){
    const total=s.bank[c]+s.players.reduce((n,p)=>n+p.tokens[c],0);
    assert.equal(total,c==='wild'?5:({2:4,3:5,4:7})[s.players.length]);
    assert.ok(s.bank[c]>=0&&s.players.every(p=>p.tokens[c]>=0));
  }
}
test('opening stock, five displays, deck conservation, supported seats, deterministic setup',()=>{
  for(const n of [2,3,4]){
    const s=start(n);inventory(s);assert.deepEqual(s,start(n));
    assert.equal(view(s,'p0').market.length,5);assert.deepEqual(Object.values(s.market).map(row=>row.length),[4,4,4,1,1]);
    assert.deepEqual(Object.values(s.decks).map(row=>row.length),[26,16,6,4,4]);
    assert.equal(s.phase,'main');assert.equal(outcome(s),null);
  }
  for(const n of [0,1,5])assert.throws(()=>start(n));
  assert.throws(()=>setup({seats:[{id:'x'},{id:'x'}]}));
  assert.equal(meta.defaultSeats,2);
});
test('projection hides deck order / other reserves; plain legal data does not echo blind draws',()=>{
  const s=start(3),newId=s.decks.I.at(-1);
  const next=act(s,'blind:I');assert.equal(s.players[0].reserved.length,0);
  assert.deepEqual(next.players[0].reserved,[newId]);assert.equal(next.players[0].tokens.wild,1);
  const priv=view(next,'p0'),other=view(next,'p1');
  assert.equal(priv.players[0].reserved[0].id,newId);assert.equal('reserved' in other.players[0],false);assert.equal(other.players[0].reserveCount,1);
  assert.equal(JSON.stringify(other).includes('"'+newId+'"'),false);
  assert.equal('decks' in other,false);assert.equal('archived' in other.players[0],false);
  assert.deepEqual(choices(next,'p0'),[]);assert.equal(JSON.stringify(choices(next,'p1')).includes('"'+newId+'"'),false);
  other.market[0].cards[0].cost.wild=123;assert.notEqual(view(next,'p1').market[0].cards[0].cost.wild,123);
  inventory(next);
});
test('preconditions and rejection: no forged payment, illegal identifier, hidden target, wrong turn or seat',()=>{
  const s=start();const baseline=JSON.stringify(s);
  for(const cmd of [{id:'buy:'+s.decks.I.at(-1)},{id:'blind:rare'},{id:'double:wild'},{id:'take:ember+ember+ember'},
    {id:choices(s,'p0')[0].id,payment:{}},null,{},[]])assert.throws(()=>apply(s,'p0',cmd));
  for(const bad of ['p1','intruder'])assert.throws(()=>apply(s,bad,{id:'blind:I'}));
  assert.equal(JSON.stringify(s),baseline);
});
test('supply limits for mixed, doubles and forced overflow returns (including wild)',()=>{
  const s=start(2);const p=s.players[0];
  chips(s,p,{ember:2,tide:2,leaf:2,sun:2,mist:1,wild:1});
  assert.equal(choices(s,'p0').some(c=>c.kind==='double'),false);
  let next=act(s,'take:ember+tide+leaf');assert.equal(next.phase,'return');assert.equal(next.turn,0);
  assert.deepEqual([...new Set(choices(next,'p0').map(c=>c.kind))],['return']);
  next=act(next,'return:wild');next=act(next,'return:tide');next=act(next,'return:leaf');
  assert.equal(next.turn,1);assert.equal(Object.values(next.players[0].tokens).reduce((a,b)=>a+b,0),10);inventory(next);
  const small=start(4);for(const k of ['tide','leaf','sun','mist'])small.bank[k]=0;
  assert.deepEqual(choices(small,'p0').filter(o=>o.kind==='take').map(o=>o.colors),[['ember']]);
  assert.ok(choices(small,'p0').find(o=>o.id==='double:ember'));
  small.bank.ember=3;assert.ok(!choices(small,'p0').find(o=>o.id==='double:ember'));
});
test('three-card reserve cap, special tiers excluded, no wild supply does not prevent reserve',()=>{
  const s=start(2);const p=s.players[0];const special=s.market.rare[0];
  assert.ok(!choices(s,'p0').find(a=>a.id==='reserve:'+special));
  for(const id of ['otter-1-1','ibis-1-1','whale-1-1'])ownCard(s,id,p.reserved);
  assert.ok(!choices(s,'p0').some(a=>a.kind==='reserve'||a.kind==='blind'));
  const t=start(2);chips(t,t.players[1],{wild:5});
  const target=t.market.I[0],u=act(t,'reserve:'+target);
  assert.deepEqual(u.players[0].reserved,[target]);assert.equal(u.players[0].tokens.wild,0);assert.equal(u.market.I.length,4);inventory(u);
});
test('payment subtracts permanent colour discounts, fills deficits with wild, never spends bonuses',()=>{
  let s=start(2,3,'tutorial');const p=s.players[0],target=s.market.I.find(id=>id.startsWith('fox-'));
  // Fox costs tide+leaf+mist; one permanent tide, one leaf in hand, one wild for mist.
  ownCard(s,'ray-1-3');chips(s,p,{leaf:1,wild:1});const pay=choices(s,'p0').find(o=>o.id==='buy:'+target).payment;
  assert.equal(pay.tide,0);assert.equal(pay.wild,1);assert.equal(pay.leaf,1);assert.equal(Object.values(pay).reduce((a,b)=>a+b,0),2);
  s=act(s,'buy:'+target);assert.ok(s.players[0].owned.includes('ray-1-3'));assert.equal(s.players[0].tokens.leaf,0);assert.equal(s.players[0].tokens.wild,0);inventory(s);
});
test('rare and legend require their explicit wild even with ample matching discounts; both grant double bonus',()=>{
  for(const tier of ['rare','legend']){
    const s=start(4),p=s.players[0],v=view(s,'p0'),c=v.market.find(r=>r.id===tier).cards[0];
    chips(s,p,Object.fromEntries(colors.filter(k=>k!=='wild').map(k=>[k,c.cost[k]])));assert.equal(c.bonus,2);
    assert.equal(choices(s,'p0').some(o=>o.id==='buy:'+c.id),false);
    chips(s,p,{wild:1});const option=choices(s,'p0').find(o=>o.id==='buy:'+c.id);assert.equal(option.payment.wild,1);const t=act(s,option.id);inventory(t);
    assert.equal(view(t,'p0').players[0].discount[c.color],2);
  }
});
test('evolve with permanent bonuses only; public or private destination; no payment; old scoring/discounts replaced and at most once',()=>{
  for(const source of ['reserve','market']){
    const s=start(2),p=s.players[0];
    ownCard(s,'otter-1-1'); ownCard(s,'fox-1-1');
    const dest='otter-2-1';ownCard(s,dest,source==='reserve'?p.reserved:s.market.II);
    chips(s,p,{ember:1});
    let t=act(s,'take:ember+tide+leaf');
    assert.equal(t.phase,'evolve');const opt=choices(t,'p0').find(o=>o.cardId===dest&&o.fromCardId==='otter-1-1');assert.equal(opt.source,source);
    const pre=view(t,'p0').players[0];t=act(t,opt.id);const post=view(t,'p0').players[0];
    assert.equal(t.turn,1);assert.equal(post.score-pre.score,2);assert.equal(post.discount.ember,pre.discount.ember-1);
    assert.equal(post.discount.tide,pre.discount.tide+1);assert.deepEqual(pre.tokens,post.tokens);assert.equal(post.evolutions,1);
    assert.ok(!post.owned.some(c=>c.id==='otter-1-1'));assert.deepEqual(t.players[0].archived,['otter-1-1']);inventory(t);
  }
  const weak=start();ownCard(weak,'otter-1-1');ownCard(weak,'otter-2-1',weak.players[0].reserved);chips(weak,weak.players[0],{ember:2});
  const weakNext=act(weak,'take:ember+tide+leaf');assert.equal(weakNext.turn,1);
});
test('18 points ends only after last seat; no reserve/archived points; ties compare evolutions, then tableau, then share',()=>{
  let s=start(3);for(const id of ['otter-5-1','lynx-5-1','ibis-5-1'])ownCard(s,id);
  s=act(s,'take:ember+tide+leaf');if(s.phase==='evolve')s=act(s,'skip');
  assert.equal(s.finalRound,true);assert.equal(outcome(s),null);assert.equal(s.turn,1);
  s=act(s,'blind:I');assert.equal(outcome(s),null);s=act(s,'blind:I');
  assert.equal(s.phase,'finished');assert.deepEqual(choices(s,'p0'),[]);assert.deepEqual(outcome(s).winners,['p0']);assert.equal(outcome(s).scores[0].score,18);
  assert.deepEqual(s.players.map(p=>p.turns),[1,1,1]);inventory(s);
  const t=start(3);t.phase='finished';t.endReason='target';for(const p of t.players)p.owned=[];
  t.players[0].owned=['fox-2-1'];t.players[1].owned=['otter-1-1','ibis-1-1'];t.players[2].owned=['deer-2-1'];
  assert.deepEqual(outcome(t).winners,['p1']);t.players[2].archived=['deer-1-1'];assert.deepEqual(outcome(t).winners,['p2']);
  t.players[0].archived=['fox-1-1'];assert.deepEqual(outcome(t).winners,['p0','p2']);
  t.players[1].reserved=['lynx-5-1'];assert.equal(outcome(t).scores.find(p=>p.seatId==='p1').score,2);
});
test('tutorial starts with an attainable first capture; advice is always an actual legal choice, reload preserves it',()=>{
  const s=start(2,52,'tutorial'),v=view(s,'p0'),opts=choices(s,'p0'),hint=lesson(v,opts);
  const a=opts.find(x=>x.id===hint.targetId);assert.equal(a.kind,'take');
  const first=v.market[0].cards[0];assert.ok(a.colors.every(k=>first.cost[k]===1));
  const replay=JSON.parse(JSON.stringify(s));assert.deepEqual(lesson(view(replay,'p0'),choices(replay,'p0')),hint);
  const after=act(s,a.id);assert.equal(after.turn,1);
  const third=act(after,'blind:I');assert.ok(choices(third,'p0').find(x=>x.id==='buy:'+first.id));
});
test('seeded complete matches: 2/3/4 seats, all modes, strictly private bots, conserved materials, actual 18-point endings',()=>{
  const counters={actions:0,evolutions:0,legend:0,rare:0,largest:0,matches:0};
  for(const n of [2,3,4])for(let seed=1;seed<=15;seed++){
    const rng=makeRng(seed*389+n);let s=start(n,seed,['friends','tutorial','practice'][seed%3]);
    for(let i=0;i<500&&!outcome(s);i++){
      const id=s.players[s.turn].id;const v=view(s,id),opts=choices(s,id);assert.ok(opts.length);
      const cmd=bot({view:v,choices:opts,rng});const a=opts.find(o=>o.id===cmd.id);assert.ok(a);
      if(a.kind==='evolve')counters.evolutions++;if(a.kind==='buy'&&['rare','legend'].includes(a.tier))counters[a.tier]++;
      assert.deepEqual(choices(s,'non-seated'),[]);s=apply(s,id,cmd);inventory(s);counters.actions++;
      if(i===70)s=JSON.parse(JSON.stringify(s));
    }
    const result=outcome(s);
    assert.ok(result,'No terminal state: seats='+n+' seed='+seed+' round='+s.round);
    assert.equal(result.reason,'target');assert.ok(result.scores[0].score>=18);assert.ok(s.players.every(p=>p.turns===s.round));
    assert.ok(result.scores.every(p=>p.score===Object.values(p.pointsByTier).reduce((a,b)=>a+b,0)));
    counters.matches++;counters.largest=Math.max(counters.largest,s.round);
  }
  console.log('Complete training tables:',JSON.stringify(counters));
  assert.ok(counters.evolutions>0);assert.ok(counters.rare>0);assert.ok(counters.legend>0);
});
