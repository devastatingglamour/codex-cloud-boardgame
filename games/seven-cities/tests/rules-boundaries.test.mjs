import test from 'node:test';
import assert from 'node:assert/strict';
import * as duel from '../game/duel.mjs';
import * as classic from '../game/classic.mjs';
import {cards as dcards,wonders as dw,decks as dd} from '../game/duel-data.mjs';
import {CARDS as cc} from '../game/classic-data.mjs';
const seats=(n=2)=>Array.from({length:n},(_,i)=>({id:'p'+i,name:'城邦'+i,bot:false}));
const dFind=pred=>Object.values(dcards).find(pred)?.id;
const dCard=name=>dFind(c=>c.name===name);
const action=(engine,g,id,kind,pred=()=>true)=>engine.project(g,id).actions.find(a=>a.kind===kind&&a.enabled&&pred(a));
const legal=(engine,g,id,kind,pred)=>{const a=action(engine,g,id,kind,pred);assert.ok(a,'expected '+kind+' action');engine.act(g,id,a.id);return a}
function dReady(){const g=duel.createGame(seats(),{tutorial:true});g.turn='p0';g.seats.forEach(p=>{p.coins=100});return g}
function dBoard(g,...items){g.slots=items.map((card,i)=>({id:'z'+i,row:0,col:i,faceUp:true,gone:false,card}));}
function dReveal(g,card){dBoard(g,card,dCard('杉木场'));return g;}
const cGame=(n=3)=>classic.createGame(seats(n),{tutorial:true});
const cHand=(g,i,keys)=>g.hands[i]=keys.map((key,j)=>({key,uid:'f'+i+'-'+j}));
function cCard(p,key){p.cards.push({key,uid:'b-'+p.cards.length+'-'+p.id})}
test('Duel snake draft, exact three layouts, no face-down identity, no blocked take, every age twenty cards',()=>{
 let g=duel.createGame(seats());let order=[],first=g.turn;
 for(let i=0;i<8;i++){order.push(g.turn);legal(duel,g,g.turn,'draft')}
 assert.deepEqual(order.map(x=>x===first?0:1),[0,1,1,0,1,0,0,1]);assert.equal(g.seats[0].wonders.length,4);assert.equal(g.seats[1].wonders.length,4);
 const layouts=[[2,3,4,5,6],[6,5,4,3,2],[2,3,4,2,4,3,2]];let flips=0;
 for(let age=1;age<=3;age++){
  if(g.phase==='chooseFirst')legal(duel,g,g.turn,'chooseFirst');
  assert.equal(g.age,age);assert.equal(g.slots.length,20);assert.equal(new Set(g.slots.map(s=>s.card)).size,20);
  assert.deepEqual(layouts[age-1],Array.from({length:layouts[age-1].length},(_,n)=>g.slots.filter(s=>s.row===n).length));
  for(let step=0;step<20;step++){
    const v=duel.project(g,g.turn);assert.equal(v.table.length,20-step);
    const hidden=v.table.filter(s=>!s.faceUp);for(const slot of hidden)assert.equal(slot.card,null);
    for(const slot of v.table.filter(s=>s.covered))assert.ok(!v.actions.some(a=>a.slotId===slot.id),'blocked slot exposed as action');
    const a=v.actions.find(a=>a.kind==='sell');assert.ok(a);
    const nxt=g.slots.filter(s=>s.faceUp).length;duel.act(g,g.turn,a.id);
    if(step<19)flips+=g.slots.filter(s=>s.faceUp).length-nxt;
  }
 }
 assert.ok(flips>0);assert.ok(g.result);assert.match(g.result.reason,/文明胜利/);assert.equal(g.result.rows.length,2);
 const old=structuredClone(g);old.result.reason='文明胜利：第三时代结束，比较总分，蓝色市政分也相同，共享胜利';
 const snapshot=JSON.stringify(old),v=duel.project(old,'p0');
 assert.match(v.result.reason,/第 III 时代结束，比较胜利点/);
 assert.match(v.result.reason,/市政建筑胜利点/);assert.deepEqual(v.result.rows,old.result.rows);
 assert.equal(JSON.stringify(old),snapshot);
 assert.deepEqual(dd.map(d=>d.length),[23,23,20,7]);
});
test('Duel military ±9 immediate, both directions',()=>{
 for(const i of [0,1]){const g=dReady(),id='p'+i;g.turn=id;g.conflict=i===0?8:-8;dReveal(g,dCard('山岗瞭望楼'));legal(duel,g,id,'build');assert.equal(g.result.winnerIds[0],id);assert.match(g.result.reason,/军事胜利/);assert.equal(duel.project(g,id).actions.length,0);}
});
test('Duel sixth unique science wins; pair chooses progress and may win through law',()=>{
 const five=[dCard('制图工坊'),dCard('药草工坊'),dCard('抄写室'),dCard('药剂师'),dCard('学园')];
 let g=dReady();g.seats[0].built=five.slice();dReveal(g,dCard('大学院'));legal(duel,g,'p0','build');
 assert.equal(g.result.winnerIds[0],'p0');assert.match(g.result.reason,/科技胜利（科技压制）/);
 g=dReady();g.seats[0].built=five.slice();g.progress=['law','urbanism'];dReveal(g,dCard('实验室'));legal(duel,g,'p0','build');
 assert.equal(g.pending.type,'progress');assert.equal(g.result,null);legal(duel,g,'p0','progress',a=>a.targetId==='law');
 assert.match(g.result.reason,/科技胜利（科技压制）/);assert.equal(g.result.winnerIds[0],'p0');
});
test('Duel pair resolves progress before revealing the next hidden card',()=>{
 const g=dReady();g.seats[0].built=[dCard('制图工坊')];g.progress=['law','urbanism'];
 g.slots=[{id:'z0',row:0,col:0,faceUp:false,gone:false,card:dCard('祭坛')},{id:'z1',row:1,col:.5,faceUp:true,gone:false,card:dCard('实验室')},
 {id:'z2',row:1,col:1.5,faceUp:true,gone:false,card:dCard('杉木场')}];
 legal(duel,g,'p0','build',a=>a.slotId==='z1');assert.ok(g.pending);assert.equal(duel.project(g,'p0').table.find(s=>s.id==='z0').card,null);
 legal(duel,g,'p0','progress');assert.equal(duel.project(g,'p0').table.find(s=>s.id==='z0').card.id,dCard('祭坛'));
});
test('Duel buy-price bank formula, no other-seat income without economy; sale scales with owned yellows',()=>{
 const g=dReady(),[a,b]=g.seats;a.coins=20;b.coins=4;a.built=[dCard('酒馆')];b.built=[dCard('露天石场'),dCard('山麓石坑')];dReveal(g,dCard('浴室'));
 const act=legal(duel,g,'p0','build',a=>a.cardId===dCard('浴室'));assert.equal(act.cost,4);assert.equal(a.coins,16);assert.equal(b.coins,4);
 g.turn='p0';dReveal(g,dCard('浴室'));legal(duel,g,'p0','sell');assert.equal(a.coins,19);
});
test('Duel seventh wonder closes all eighth choices; ordinary blue tie-break and exact shared tie',()=>{
 const g=dReady();g.seats[0].wonders.forEach(w=>w.built=true);g.seats[1].wonders.slice(0,3).forEach(w=>w.built=true);g.turn='p1';
 assert.ok(!duel.project(g,'p1').actions.some(a=>a.kind==='wonder'));
 for(const tiedBlue of [false,true]){const h=dReady();h.age=3;h.seats[0].coins=0;h.seats[1].coins=0;
  if(!tiedBlue){h.seats[0].built=[dCard('祭坛')];h.seats[1].coins=9;}
  dBoard(h,dCard('杉木场'));legal(duel,h,'p0','sell');
  assert.equal(h.result.rows[0].total,h.result.rows[1].total);
  assert.deepEqual(h.result.winnerIds,tiedBlue?['p0','p1']:['p0']);
 }
});
test('Classic tutorial trade to neighbor, lock pre-batch, batch money+passing original hand, no own duplicate',()=>{
 const g=cGame();const own=g.players[0],left=g.players[1];assert.equal(own.coins,left.coins);const old=g.hands.map(h=>h.map(c=>c.uid));const target=classic.project(g,'p0').meta.tutorialHint.targetActionId;
 const a=classic.project(g,'p0').actions.find(a=>a.id===target);assert.equal(a.kind,'build');assert.equal(a.cost,2);
 classic.act(g,'p0',a.id);assert.equal(own.coins,3);assert.equal(left.coins,3);assert.equal(own.cards.length,0);
 assert.equal(classic.project(g,'p1').seats[0].ready,true);assert.ok(!JSON.stringify(classic.project(g,'p1')).includes(a.id));
 const s1=legal(classic,g,'p1','sell'),s2=legal(classic,g,'p2','sell');assert.equal(own.coins,1);assert.equal(left.coins,8);assert.ok(own.cards.some(c=>c.key==='bath'));
 assert.deepEqual(g.hands[1].map(c=>c.uid),old[0].filter(id=>id!==a.cardId));assert.deepEqual(g.hands[0].map(c=>c.uid),old[2].filter(id=>id!==s2.cardId));
 cHand(g,0,['bath','inn']);assert.ok(classic.project(g,'p0').actions.some(a=>a.kind==='build'&&!a.enabled&&/同名/.test(a.reason)));
});
test('Classic cannot borrow resources built this turn even if neighbor locks first; sale3',()=>{
 const g=cGame();cHand(g,0,['temple']);cHand(g,1,['wood']);cHand(g,2,['glass1']);g.players[0].coins=30;
 // First neighbor has stone; right neighbor has papyrus, so wood/glass needed for temple are missing.
 legal(classic,g,'p1','build');legal(classic,g,'p2','build');
 assert.ok(!classic.project(g,'p0').actions.some(a=>a.kind==='build'&&a.enabled));const prev=g.players[0].coins;legal(classic,g,'p0','sell');assert.equal(g.players[0].coins,prev+3);
});
test('Classic scientific scoring by squares and set+7; military adjacent per age; tie coins',()=>{
 const g=cGame();let p=g.players[0];for(const k of ['herb','clinic','scribe','shop'])cCard(p,k);assert.equal(classic.score(g,0).parts.学术,4+1+1+7);
 for(const age of [1,2,3]){const h=cGame();h.age=age;h.round=6;
  cCard(h.players[0],'tower');cCard(h.players[1],'tower');h.players.forEach((p,i)=>cHand(h,i,['wood','stone']));
  const before=h.players.map(p=>p.militaryPoints);for(const p of h.players)legal(classic,h,p.id,'sell');
  assert.deepEqual(h.players.map((p,i)=>p.militaryPoints-before[i]),[[1,3,5][age-1],[1,3,5][age-1],-2]);
 }
 for(const tie of [false,true]){const h=cGame();h.age=3;h.round=6;h.players.forEach((p,i)=>{p.coins=i===0&&!tie?4:3;cHand(h,i,['wood','wood'])});
  for(const p of h.players)legal(classic,h,p.id,'sell');
  assert.deepEqual(h.result.winnerIds,tie?['p0','p1','p2']:['p0']);
  const old=structuredClone(h);old.result.reason=tie?'三时代结算：总分和余币相同，共享胜利。':'三时代结算：总分相同，比较剩余金币。';
  const snapshot=JSON.stringify(old),v=classic.project(old,'p0');
  assert.match(v.result.reason,/三个时代结束：胜利点/);assert.deepEqual(v.result.rows,old.result.rows);assert.equal(JSON.stringify(old),snapshot);
 }
});
