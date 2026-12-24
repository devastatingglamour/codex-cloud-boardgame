import test from 'node:test';
import assert from 'node:assert/strict';
import {setup,view,choices,apply,bot,lesson,outcome,meta} from './cuzhi.mjs';

const rngOf=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const start=(n=2,seed=1,kind='friends')=>setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'里正'+i,bot:i>0})),options:{kind},rng:rngOf(seed)});
const perform=(s,id,rng=()=>.5)=>apply(s,s.turnSeatId,{id},rng);
const opt=(s,kind,check=()=>true)=>choices(s,s.turnSeatId).find(x=>x.kind===kind&&check(x));
const place=(s,z,idx=0)=>perform(s,opt(s,'place',a=>a.zoneId===z&&(!idx||a.slotId===z+'-'+idx)).id);
const slots=s=>s.zones.flatMap(z=>z.slots);
function specimens(s){
  return [...s.decks.ordinary,...s.decks.fine,...s.wild.ordinary,...s.wild.fine,...s.sold,...s.offered,...s.players.flatMap(p=>p.crickets)];
}
function check(s){
  const cards=specimens(s);
  assert.equal(cards.length,48);assert.equal(new Set(cards.map(c=>c.id)).size,48);
  for(const [k,total] of Object.entries({coins:80,grass:80,sound:40})){
    assert.equal(s.bank[k]+s.players.reduce((n,p)=>n+p[k],0),total);
    assert.ok(s.bank[k]>=0&&s.players.every(p=>Number.isInteger(p[k])&&p[k]>=0));
  }
  assert.ok(s.players.every(p=>p.workers>=2&&p.workers<=3&&p.jars>=2&&p.jars<=4&&p.crickets.length<=p.jars&&p.de>=1&&p.wang>=1));
  assert.ok(cards.every(c=>c.growth>=0&&c.growth<=3));
  for(const p of s.players){
    assert.equal(p.availableWorkers+slots(s).filter(w=>w.seatId===p.id).length,p.workers);
    for(const z of s.zones.filter(z=>z.id!=='rest'))assert.ok(z.slots.filter(x=>x.seatId===p.id).length<=1);
    for(const w of s.zones.find(z=>z.id==='rest').slots.filter(w=>w.seatId))assert.equal(w.ownerId,w.seatId);
  }
}
function addCricket(s,index,kind,base,growth=0,technique=0){
  const deck=s.decks[kind],i=deck.findIndex(c=>c.kind===kind&&c.base===base&&c.technique===technique);
  assert.ok(i>=0);const c=deck.splice(i,1)[0];c.growth=growth;s.players[index].crickets.push(c);return c;
}
function grant(s,i,k,amount){s.players[i][k]+=amount;s.bank[k]-=amount;}
function resolveRest(s){return perform(s,opt(s,'rest').id);}
function forceResolution(s,z,index=1,seat='p0'){
  const occupied=s.zones.find(x=>x.id===z).slots[index-1];
  occupied.seatId=seat;s.players.find(p=>p.id===seat).availableWorkers--;
  s.phase='resolution';s.turnSeatId=seat;s.cursor=slots(s).findIndex(x=>x.id===occupied.id);
  s.current={zoneId:z,slotId:occupied.id,seatId:seat,remaining:1};
  return s;
}
test('deterministic setup, 2–4 seats, opening wild inventory, resources, and independent setup',()=>{
  for(const n of [2,3,4]){
    const s=start(n);check(s);assert.deepEqual(s,start(n));assert.equal(s.wild.ordinary.length,n+1);assert.equal(s.wild.fine.length,Math.max(2,n-1));
    assert.deepEqual(s.players[0].coins,4);assert.deepEqual(s.players[0].grass,3);assert.equal(s.players[0].de*s.players[0].wang,1);
    assert.deepEqual(s.zones.map(z=>z.id),['wild','market','train','tribute','bazaar','rest']);
    assert.ok(s.zones.filter(z=>!['tribute','rest'].includes(z.id)).every(z=>z.slots.length===Math.ceil(n/2)));
    assert.equal(s.startSeatId,'p0');assert.equal(s.turnSeatId,'p0');assert.equal(s.phase,'placement');assert.equal(outcome(s),null);
  }
  assert.equal(meta.slug,'cuzhi');assert.throws(()=>start(1));assert.throws(()=>start(5));
  const legacy=start(2);legacy.zones[0].description='辨声寻虫；花费粮草，可捕捉普通虫或用线索捕佳虫。';
  const persisted=JSON.stringify(legacy);const projected=view(legacy,'p0');
  assert.ok(projected.zones[0].description.includes('高品级促织'));
  assert.ok(projected.zones[0].description.includes('辨声标记'));
  assert.equal(JSON.stringify(legacy),persisted);
});
test('alternating placements, no immediate action, own zone limit, another seat may take later slot, private rest only',()=>{
  let s=start(4);const original=view(s,'p0');s=place(s,'wild',1);
  assert.equal(s.turnSeatId,'p1');assert.equal(s.phase,'placement');assert.equal(s.players[0].grass,original.players[0].grass);assert.equal(s.players[0].crickets.length,0);
  s=place(s,'wild',2);s=place(s,'market',1);s=place(s,'train',2);
  assert.equal(s.turnSeatId,'p0');assert.equal(choices(s,'p0').some(c=>c.zoneId==='wild'),false);
  assert.ok(choices(s,'p0').filter(c=>c.zoneId==='rest').every(c=>s.zones.find(z=>z.id==='rest').slots.find(w=>w.id===c.slotId).ownerId==='p0'));
  s=place(s,'train',1);s=place(s,'market',2);s=place(s,'tribute',4);s=place(s,'tribute',1);
  assert.equal(s.phase,'resolution');assert.equal(s.turnSeatId,'p0');assert.equal(s.current.slotId,'wild-1');check(s);
  s=perform(s,opt(s,'listen').id);assert.equal(s.players[0].sound,1);assert.equal(s.current.slotId,'wild-2');
  s=perform(s,opt(s,'listen').id);assert.equal(s.players[1].sound,2);assert.equal(s.current.slotId,'market-1');
});
test('same-seat same zone rejected even if there is an open slot; cannot forge resources, target or seat',()=>{
  let s=start(4);s=place(s,'wild',1);s=place(s,'market',1);s=place(s,'train',1);s=place(s,'tribute',1);
  const before=JSON.stringify(s);
  assert.throws(()=>perform(s,'place:wild-2'));
  assert.throws(()=>perform(s,'place:rest-3'));
  assert.throws(()=>apply(s,'p1',{id:'place:wild-2'}));
  assert.throws(()=>apply(s,'p0',{id:'place:market-2',coins:1000}));
  assert.throws(()=>perform(s,'catch:'+s.decks.ordinary[0].id));assert.equal(JSON.stringify(s),before);
});
test('wild capture consumes exact costs, enforces jar capacity, market stock remains distinct, hidden deck never sent',()=>{
  let s=forceResolution(start(),'wild');const p=s.players[0];
  assert.ok(!choices(s,'p0').some(c=>c.kind==='catch'&&c.kindOfCricket==='fine'));
  const hidden=s.decks.ordinary[0].id;assert.equal(JSON.stringify(view(s,'p0')).includes('"'+hidden+'"'),false);
  grant(s,0,'sound',2);const a=opt(s,'catch',x=>x.kindOfCricket==='fine');assert.ok(a);s=perform(s,a.id);
  // This fixture reaches next round after capture. Accounting: fine catch consumes 1 grass & 2 sound; new round grants 1 grass and 2 coins.
  assert.ok(s.players[0].crickets.find(c=>c.id===a.cricketId));assert.equal(s.players[0].sound,0);assert.equal(s.players[0].grass,p.grass);
  assert.equal(s.round,2);assert.ok(!s.wild.fine.some(c=>c.id===a.cricketId));check(s);
  let full=forceResolution(start(),'wild');addCricket(full,0,'ordinary',1);addCricket(full,0,'ordinary',2);
  assert.ok(!choices(full,'p0').some(c=>c.kind==='catch'));assert.ok(opt(full,'listen'));
});
test('market hire waits for next round; second round resources and rotated starter; cap and final-round ban',()=>{
  let s=start();
  s=place(s,'market');s=place(s,'rest');s=place(s,'rest');s=place(s,'rest');
  assert.equal(s.current.zoneId,'market');s=perform(s,'hire');assert.equal(s.players[0].workers,2);assert.equal(s.players[0].pendingHire,1);
  while(s.round===1)s=resolveRest(s);
  assert.equal(s.startSeatId,'p1');assert.equal(s.players[0].workers,3);assert.equal(s.players[0].pendingHire,0);assert.equal(s.players[0].availableWorkers,3);assert.equal(s.players[0].coins,3);
  assert.equal(s.players[0].grass,5);check(s);
  let last=forceResolution(start(),'market');last.round=5;assert.ok(!opt(last,'hire'));
  last.players[0].jars=4;assert.ok(!opt(last,'buy-jar'));
  let stock=forceResolution(start(4),'market',2);stock.bank.grass=2;assert.ok(!opt(stock,'buy-grass'));
});
test('training happens after earlier capture on the same round; later slot can use 2 food, growth capped',()=>{
  let s=start();s=place(s,'wild');s=place(s,'market');s=place(s,'train');s=place(s,'rest');
  const a=opt(s,'catch');s=perform(s,a.id);s=perform(s,'skip');
  const trained=opt(s,'train',x=>x.cricketId===a.cricketId);assert.ok(trained);s=perform(s,trained.id);
  assert.equal(s.players[0].crickets[0].growth,1);assert.equal(s.players[0].de,2);assert.equal(s.players[0].grass,1);check(s);
  let t=forceResolution(start(4),'train',2);const c=addCricket(t,0,'ordinary',1,2);
  assert.ok(opt(t,'train',x=>x.amount===1));assert.ok(!opt(t,'train',x=>x.amount===2));
  c.growth=1;const option=opt(t,'train',x=>x.amount===2);assert.ok(option);
  t=perform(t,option.id);assert.equal(t.players[0].crickets[0].growth,3);assert.equal(t.players[0].de,3);
});
function clash(base1=1,base2=2,rolls=[.9,.1],samePower=false){
  let s=start();const c0=addCricket(s,0,'ordinary',base1,samePower?2:1),c1=addCricket(s,1,'ordinary',base2,1);
  s=place(s,'tribute',1);s=place(s,'tribute',2);s=place(s,'rest');s=place(s,'rest');
  const a=opt(s,'tribute',x=>x.orderId==='virtue'&&x.cricketId===c0.id);assert.ok(a);
  s=perform(s,a.id);
  assert.equal(s.players[0].pendingTribute.orderId,'virtue');
  assert.equal('pendingTribute' in view(s,'p1').players[0],false);
  assert.equal(view(s,'p0').players[0].pendingTribute.cricketId,c0.id);assert.equal(view(s,'p1').board.lastTribute,null);
  assert.ok(view(s,'p1').log.at(-1).includes('统一揭晓'));assert.ok(!view(s,'p1').log.at(-1).includes(c0.name));
  assert.equal(s.players[0].de,1);assert.equal(s.players[0].crickets.length,1);
  let i=0;s=perform(s,opt(s,'tribute',x=>x.orderId==='virtue'&&x.cricketId===c1.id).id,()=>rolls[i++]);
  assert.equal(s.lastTribute.round,1);assert.equal(s.lastTribute.contests[0].candidates.length,2);assert.equal(s.players[0].pendingTribute,null);
  assert.equal(s.offered.length,1);assert.equal(s.current.zoneId,'rest');check(s);
  return s;
}
test('contested tribute submissions private until reveal; stronger cricket beats higher die, winner/loser effects',()=>{
  const s=clash();assert.equal(s.lastTribute.contests[0].winnerSeatId,'p1');
  assert.equal(s.players[1].de,3);assert.equal(s.players[1].wang,2);assert.equal(s.players[1].crickets.length,0);
  assert.equal(s.players[0].de,2);assert.equal(s.players[0].wang,1);assert.equal(s.players[0].crickets.length,1);
});
test('equal combat power compares dice, then earlier slot, not seat identity; no duplicate offering',()=>{
  assert.equal(clash(1,2,[0,.9],true).lastTribute.contests[0].winnerSeatId,'p1');
  assert.equal(clash(1,2,[.5,.5],true).lastTribute.contests[0].winnerSeatId,'p0');
});
test('market sale releases capacity and conserves materials; exhausted bank prohibits unmatched trades',()=>{
  let s=forceResolution(start(),'bazaar');const c=addCricket(s,0,'ordinary',2,2);const a=opt(s,'sell-cricket');
  assert.equal(a.amount,4);s=perform(s,a.id);assert.equal(s.sold[0].id,c.id);assert.equal(s.players[0].crickets.length,0);
  assert.equal(s.players[0].coins,10);check(s);
  let t=forceResolution(start(),'bazaar');addCricket(t,0,'ordinary',2,2);t.bank.coins=0;
  assert.ok(!choices(t,'p0').some(x=>x.kind.startsWith('sell')));
});
test('tutorial guidance is legal and allows first capture then same-round cultivation against robots',()=>{
  let s=start(2,5,'tutorial'),r=rngOf(100),placed=[],resolved=[];
  for(let i=0;i<80&&s.round===1;i++){
    const id=s.turnSeatId,opts=choices(s,id),v=view(s,id);
    const hint=lesson(v,opts);assert.ok(opts.some(a=>a.id===hint.targetId));
    let cmd=id==='p0'?{id:hint.targetId}:bot({view:v,choices:opts,rng:r});
    const a=opts.find(o=>o.id===cmd.id);
    if(id==='p0'){if(a.kind==='place')placed.push(a.zoneId);else resolved.push(a.kind);}
    s=apply(s,id,cmd,r);check(s);
  }
  assert.deepEqual(placed,['wild','train']);assert.ok(resolved.includes('catch'));assert.ok(resolved.includes('train'));assert.equal(s.players[0].de,2);
});
test('complete games with all player counts, modes, varied play, hidden submissions, serialized restoration and exact end score',()=>{
  let total=0,actions=0,contests=0,fineCaught=0;const kinds=new Map();
  for(let n=2;n<=4;n++)for(let seed=1;seed<=20;seed++){
    let s=start(n,seed,['friends','practice','tutorial'][seed%3]);const r=rngOf(seed+n*101),logSize={};
    let lastRound=1,lastStart=s.startSeatId;
    for(let i=0;i<130&&!outcome(s);i++){
      const id=s.turnSeatId,opts=choices(s,id),v=view(s,id);assert.ok(opts.length);
      assert.ok(s.players.filter(p=>p.id!==id).every(p=>choices(s,p.id).length===0));
      let cmd=bot({view:v,choices:opts,rng:r});
      if(seed%4===0&&r()<.2)cmd={id:opts[Math.floor(r()*opts.length)].id};
      const a=opts.find(x=>x.id===cmd.id);assert.ok(a);kinds.set(a.kind,(kinds.get(a.kind)||0)+1);if(a.kind==='catch'&&a.kindOfCricket==='fine')fineCaught++;
      s=apply(s,id,cmd,r);actions++;check(s);
      if(s.round!==lastRound){
        assert.equal(s.round,lastRound+1);const prev=s.players.findIndex(p=>p.id===lastStart);
        assert.equal(s.startSeatId,s.players[(prev+1)%n].id);lastStart=s.startSeatId;lastRound=s.round;
      }
      for(const t of s.lastTribute?.contests||[]){
        const key=s.lastTribute.round+t.orderId;if(logSize[key])continue;logSize[key]=true;
        if(t.candidates.length>1)contests++;
      }
      if(i===18)s=JSON.parse(JSON.stringify(s));
    }
    assert.ok(outcome(s),'nonterminal '+n+' '+seed);assert.equal(s.settledRounds,5);assert.equal(s.round,5);
    assert.ok(outcome(s).scores.every(x=>x.score===x.de*x.wang));assert.deepEqual(choices(s,'p0'),[]);total++;
  }
  assert.ok(contests>0);assert.ok(fineCaught>0);assert.ok(kinds.has('hire')&&kinds.has('train')&&kinds.has('tribute')&&kinds.has('listen'));
  console.log('Complete Cuzhi matches',JSON.stringify({total,actions,contests,fineCaught,kinds:Object.fromEntries(kinds)}));
});
