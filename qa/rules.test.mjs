/* Independently specified examples from the publisher's classic rulebook, pp. 4–17.
 * Run: node --test qa/rules.test.mjs. No production policy function used as an oracle. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildDeck,leadSuit,legalCards,resolveTrick,scoreRound} from '../src/engine.mjs';
const num=(suit,rank)=>({id:suit+rank,type:'number',suit,rank});
const c=(type,n=1)=>({id:type+n,type,suit:null,rank:null});
const p=(...cs)=>cs.map(([card,mode],i)=>({playerId:'s'+i,card,...mode&&{mode}}));
const a=(...cs)=>p(...cs.map(x=>Array.isArray(x)?x:[x]));
const check=(cs,win,bonus=0)=>{const result=resolveTrick(a(...cs));assert.equal(result.winnerId,'s'+win);assert.equal(result.bonus,bonus);};
const hand=[num('green',2),num('yellow',3),num('black',9),c('mermaid'),c('escape')];
const legal=(h,plays)=>legalCards(h,plays).map(x=>x.id??x).sort();
const ids=(...x)=>x.map(i=>hand[i].id).sort();
test('独立牌谱：70张基础牌、四花 1..14、特殊牌数量和唯一标识',()=>{
 const deck=buildDeck(),count=k=>deck.filter(x=>x.type===k).length;
 assert.equal(deck.length,70);assert.equal(new Set(deck.map(x=>x.id)).size,70);
 for(const s of ['yellow','purple','green','black']) assert.deepEqual(deck.filter(x=>x.suit===s).map(x=>x.rank).sort((x,y)=>x-y),Array.from({length:14},(_,i)=>i+1));
 assert.deepEqual(['number','pirate','king','mermaid','tigress','escape'].map(count),[56,5,1,2,1,5]);
});
test('数字领牌必须跟色，角色可自由出，无同色可垫任意牌，无需强制出黑牌',()=>{
 assert.deepEqual(legal(hand,a(num('green',10))),ids(0,3,4));
 assert.deepEqual(legal(hand,a(num('purple',10))),ids(0,1,2,3,4));
 assert.deepEqual(legal(hand,a(num('black',1))),ids(2,3,4));
 check([num('green',5),num('yellow',13),num('green',8)],2);
 check([num('green',13),num('black',1),num('green',9)],1);
});
test('逃脱领牌后顺延；角色领牌本墩无花色（包括逃脱后首张非逃脱为角色）',()=>{
 let ps=a(c('escape'),[c('tigress'),'escape'],num('yellow',7));
 assert.equal(leadSuit(ps),'yellow');assert.deepEqual(legal(hand,ps),ids(1,3,4));
 for(const ch of [c('pirate'),c('mermaid'),c('king'),[c('tigress'),'pirate']]){
  ps=a(c('escape'),ch,num('yellow',7));assert.equal(leadSuit(ps),null);assert.deepEqual(legal(hand,ps),ids(0,1,2,3,4));
 }
});
test('三角克制六种顺序；只兑现赢家的俘虏奖金，同时叠加数字14奖金',()=>{
 const s=[c('mermaid'),c('king'),c('pirate')];
 for(const order of [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]]){
   const x=order.map(i=>s[i]);check([num('yellow',14),...x,num('black',14)],1+order.indexOf(0),70);
 }
});
test('同类最早出牌、虎妞按宣告身份、全逃脱的第一张取胜',()=>{
 check([c('escape'),[c('tigress'),'escape'],c('escape',2)],0);
 check([c('pirate'),[c('tigress'),'pirate'],c('mermaid'),c('mermaid',2)],0,40);
 check([c('escape'),[c('tigress'),'pirate'],c('pirate'),c('king')],3,60);
 check([c('king'),[c('tigress'),'escape']],0);
 check([c('mermaid'),c('mermaid',2),num('black',1)],0);
 check([c('escape'),num('yellow',2),num('green',11),num('green',12)],1);
});
test('报零、中过、低估或高估及奖励门槛；可累计负总分',()=>{
 for(const [round,bid,won,b,base,bonus] of [
 [7,0,0,0,70,0],[7,0,2,50,-70,0],[8,3,3,60,60,60],
 [8,4,2,40,-20,0],[8,2,5,40,-30,0],[10,10,10,30,200,30],
 ]) {const r=scoreRound(round,bid,won,b);
 assert.deepEqual([r.base,r.bonus,r.delta],[base,bonus,base+bonus]);}
});
test('服务器动作层拒绝违例跟色、未宣告虎妞，且原手牌未动',async()=>{
 const {addPlayer,createRoom,applyAction}=await import('../src/engine.mjs');
 let r=addPlayer(addPlayer(createRoom({code:'QA1234',ownerId:'a',name:'甲'}),{id:'b',name:'乙'}),{id:'c',name:'丙'});
 r=applyAction(r,'a',{type:'start',bots:0});
 for(const id of ['a','b','c'])r=applyAction(r,id,{type:'bid',value:0});
 const first=r.turnId, second=r.players[(r.players.findIndex(x=>x.id===first)+1)%3].id;
 const h1=num('green',6),h2=num('green',1),h3=num('yellow',12),t=c('tigress');
 r.players.find(x=>x.id===first).hand=[h1];r.players.find(x=>x.id===second).hand=[h2,h3,t];
 r=applyAction(r,first,{type:'play',cardId:h1.id});
 for(const [id,mode] of [[h3.id,undefined],[t.id,undefined],[t.id,'bogus'],[h2.id,'escape']]){
   let before=JSON.stringify(r);assert.throws(()=>applyAction(r,second,{type:'play',cardId:id,mode}));assert.equal(JSON.stringify(r),before);
 }
 const s=applyAction(r,second,{type:'play',cardId:t.id,mode:'escape'});
 assert.equal(s.trick.at(-1).mode,'escape');assert.equal(r.players.find(x=>x.id===second).hand.length,3);
});
test('灰胡子顺序反例：前一墩领牌人不等于本轮开局人；盲翻不跟花、虎妞永远逃脱、灰胡子无分',async()=>{
 const {addPlayer,createRoom,applyAction}=await import('../src/engine.mjs');
 let r=addPlayer(createRoom({code:'QA0123',ownerId:'a',name:'甲'}),{id:'b',name:'乙'});r=applyAction(r,'a',{type:'start',bots:0});
 const ghost=r.players.find(p=>p.ghost);assert.ok(ghost);
 r.round=3;r.handSize=3;r.dealerId='a';
 const sets={a:[c('pirate'),num('yellow',5),num('black',2)],b:[num('green',9),c('escape'),num('yellow',1)],[ghost.id]:[num('purple',5),c('king'),c('tigress')]};
 for(const x of r.players)x.hand=sets[x.id];
 const play=(id,card)=>{r=applyAction(r,id,{type:'play',cardId:card.id})};
 for(const x of ['a','b'])r=applyAction(r,x,{type:'bid',value:1});
 assert.equal(r.turnId,'b');play('b',sets.b[0]);assert.equal(r.trick[1].playerId,ghost.id);assert.equal(r.trick[1].card.suit,'purple');
 play('a',sets.a[0]);assert.equal(r.turnId,'a');play('a',sets.a[1]);assert.equal(r.turnId,'b');play('b',sets.b[1]);
 assert.equal(r.lastTrick.winnerId,ghost.id);assert.equal(r.trick[0].playerId,ghost.id);assert.equal(r.trick[0].card.type,'tigress');assert.equal(r.trick[0].mode,'escape');
 assert.equal(r.turnId,'b','幽灵领牌后，轮初最先领牌的乙应第二，而非上一墩领牌的甲');
 play('b',sets.b[2]);assert.equal(r.turnId,'a');play('a',sets.a[2]);assert.equal(r.history.at(-1).results.length,2);
 assert.equal(r.players.find(p=>p.ghost).score,null);
});
test('灰胡子即便有同花也按顶牌盲翻，不会选择后面的同花',async()=>{
 const {addPlayer,createRoom,applyAction}=await import('../src/engine.mjs');
 let r=addPlayer(createRoom({code:'QA2789',ownerId:'a',name:'甲'}),{id:'b',name:'乙'});r=applyAction(r,'a',{type:'start',bots:0});
 r.round=2;r.handSize=2;r.players.find(x=>x.ghost).hand=[num('purple',4),num('green',2)];r.players.find(x=>x.id==='b').hand=[num('green',3),c('escape')];
 for(const id of ['a','b'])r=applyAction(r,id,{type:'bid',value:0});r=applyAction(r,'b',{type:'play',cardId:'green3'});assert.equal(r.trick[1].card.suit,'purple');
});
