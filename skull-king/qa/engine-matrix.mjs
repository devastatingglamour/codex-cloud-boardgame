import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const {createRoom,addPlayer,applyAction,project}=await import(pathToFileURL(resolve(process.argv[2]||'.','src/engine.mjs')));
const m={games:0,rounds:0,tricks:0,bySeats:{},counts:{ghostGame:0,ghostWin:0,ties:0,solo:0,mixed:0,allSeats:0,reconnect:0,rejected:0,scorecards:0,kingTakesPirate:0,pirateTakesMermaid:0,mermaidTakesKing:0,guaranteedLossBonus:0,eightLate:0}};
const players=[2,3,4,5,6,7,8];
for(const size of players)for(let j=0;j<12;j++){
 let toGet=(j%3===0?1:j%3===1?Math.min(size-1,2+j%4):size);
 let ids=Array.from({length:toGet},(_,i)=>'s'+i);
 let r=createRoom({code:'QATEST',ownerId:ids[0],name:'验收0'});
 for(let i=1;i<toGet;i++)r=addPlayer(r,{id:ids[i],name:'验收'+i});
 const go=(id,a)=>{const seq=r.version;r=applyAction(r,id,a);assert.equal(r.version,seq+1)};
 const fail=(id,a)=>{const copy=structuredClone(r);assert.throws(()=>applyAction(r,id,a));assert.deepEqual(r,copy);m.counts.rejected++};
 go(ids[0],{type:'start',bots:size-toGet});
 const score={};
 for(let round=1;round<=10;round++){
  const n=Math.min(round,size===8?8:10),all=r.players.length;
  if(size===8&&round>=8){assert.equal(r.handSize,8);m.counts.eightLate++}
  assert.equal(r.round,round);assert.equal(r.phase,'bidding');assert.equal(r.handSize,n);
  assert.equal(r.players.filter(p=>p.ghost).length,size===2?1:0);
  assert.equal(new Set(r.players.flatMap(p=>p.hand.map(c=>c.id))).size,n*all);
  let bookings={};
  for(const [i,id] of ids.entries()){
   const v=project(r,id),p=v.players.find(x=>x.id===id);assert.equal(v.me,id);assert.equal(v.hand.length,n);
   assert(v.players.every(other=>!Object.hasOwn(other,'hand')&&!Object.hasOwn(other,'token')));
   if(round%3===0&&i===0)fail(id,{type:'bid',value:n+1});
   bookings[id]=((j*7+i+round)%4===0)?0:Math.min(n,Math.floor(Math.random()*(n+1)));
   go(id,{type:'bid',value:bookings[id]});
  }
  const wins={},bonus={};let observed=0,held=0;
  for(let guard=0;r.phase==='playing';guard++){
   assert(guard<100);const id=r.turnId,v=project(r,id);assert(ids.includes(id));
   if(!held&&round===6){assert.deepEqual(project(r,id),v);held++;m.counts.reconnect++}
   assert(v.legalCardIds.length);if(!guard&&round===1)fail(id,{type:'play',cardId:'offtable'});
   const choice=v.legalCardIds[Math.floor(Math.random()*v.legalCardIds.length)];const c=v.hand.find(x=>x.id===choice);go(id,{type:'play',cardId:c.id,...(c.type==='tigress'?{mode:Math.random()<.5?'pirate':'escape'}:{})});
   if(r.lastTrick?.number>observed){const t=r.lastTrick;assert.equal(t.number,observed+1);assert.equal(t.plays.length,all);const kind=p=>p.card.type==='tigress'?p.mode:p.card.type;
    const mer=t.plays.filter(p=>kind(p)==='mermaid'),pir=t.plays.filter(p=>kind(p)==='pirate'),king=t.plays.find(p=>kind(p)==='king'),num=t.plays.filter(p=>kind(p)==='number');const best=a=>a.reduce((x,y)=>x.card.rank<y.card.rank?y:x,a[0]);const top=king?(mer[0]||king):pir[0]||mer[0]||best(num.filter(p=>p.card.suit==='black'))||best(num.filter(p=>p.card.suit===num[0]?.card.suit))||t.plays[0];assert.equal(t.winnerId,top.playerId);const ghostWin=r.players.find(p=>p.id===t.winnerId).ghost;
    let gain=t.plays.reduce((q,p)=>q+(p.card.rank===14?(p.card.suit==='black'?20:10):0),0);
    if(kind(top)==='mermaid'&&king){gain+=40;m.counts.mermaidTakesKing++}
    if(kind(top)==='pirate'&&mer.length){gain+=20*mer.length;m.counts.pirateTakesMermaid++}
    if(kind(top)==='king'&&pir.length){gain+=30*pir.length;m.counts.kingTakesPirate++}
    if(ghostWin){gain=0;m.counts.ghostWin++}
    assert.equal(t.bonus,gain);wins[top.playerId]=(wins[top.playerId]??0)+1;bonus[top.playerId]=(bonus[top.playerId]??0)+gain;observed++;
   }
  }
  assert.equal(observed,n);assert.equal(r.history.length,round);assert.equal(r.history.at(-1).results.length,size);
  for(const p of r.players){
   if(p.ghost){assert.equal(p.score,null);continue}
   const delta=p.bid===0?(p.won===0?10*n:-10*n):p.bid===p.won?20*p.won:-10*Math.abs(p.bid-p.won);
   assert.equal(p.won,wins[p.id]??0);
   const b=bonus[p.id]??0, actualBonus=p.bid===p.won?b:0; if(p.bid!==p.won&&b)m.counts.guaranteedLossBonus++;
   const rec=r.history.at(-1).results.find(q=>q.id===p.id);assert.equal(rec.delta,delta+actualBonus);assert.equal(rec.bonus,actualBonus);score[p.id]=(score[p.id]??0)+rec.delta;assert.equal(p.score,score[p.id]);m.counts.scorecards++;
  }
  m.rounds++;m.tricks+=n;if(round<10)go(ids[0],{type:'next'});
 }
 assert.equal(r.phase,'finished');assert.equal(r.winners.length>=1,true);
 const max=Math.max(...Object.values(score));assert.deepEqual(r.winners.sort(),Object.keys(score).filter(i=>score[i]===max).sort());if(r.winners.length>1)m.counts.ties++;
 fail(ids[0],{type:'next'});m.counts[size===toGet?'allSeats':toGet===1?'solo':'mixed']++;if(size===2)m.counts.ghostGame++;m.games++;m.bySeats[size]=(m.bySeats[size]??0)+1;
}console.log(JSON.stringify(m));
