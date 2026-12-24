// Actual economic engine, shared room service, privacy and exact Worker bundle.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/song-market.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok} from './expansion-journey.mjs';
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
function bill(b){
 if(!b)return;
 assert.equal(b.menuIncome,sum(b.draws,c=>c.income));
 assert.equal(b.shopIncome,sum(b.shops,c=>{assert.equal(c.income,c.base+c.link+c.event);return c.income;}));
 assert.equal(b.grossIncome,b.menuIncome+b.shopIncome+b.waitingSilver);
 assert.equal(b.netIncome,b.grossIncome-b.skippedPaid);
 assert.equal(b.silverAfter-b.silverBefore,b.netIncome);
 assert.equal(b.draws.length,b.guest.effectiveMeals);
 assert.ok(b.waitingSilver>=0&&b.skippedPaid>=0);
}
function auditRaw(g){
 const allShop=[...g.shopDeck,...g.shopMarket,...g.players.flatMap(p=>p.plots.filter(x=>x.shopId).map(x=>x.shopId))];
 const allMenu=[...Object.values(g.menuSupply).flat(),...g.players.flatMap(p=>[...p.yage,...p.kitchen])];
 const allGuest=[...g.guestDeck,...g.guestDiscard,...g.guestQueue.map(q=>q.id),...(g.activeEvent?[g.activeEvent]:[])];
 for(const [ids,count] of [[allShop,40],[allMenu,96],[allGuest,56]]){assert.equal(ids.length,count);assert.equal(new Set(ids).size,count);}
 assert.equal(g.economy.initial+g.economy.earned-g.economy.spent,sum(g.players,p=>p.silver)+sum(g.guestQueue,c=>c.waitingSilver));
 assert.ok(g.players.every(p=>p.silver>=0));
 for(const p of g.players){assert.ok(p.yage.length+p.kitchen.length>=6);assert.ok(p.plots.every(x=>!x.built||x.shopId));bill(p.lastService);}
 bill(g.lastService);
}
function inspect(store=null){
 const phases=new Set();let receipts=0;
 function projection(v){
  const g=v.game;phases.add(g.phase);
  for(const key of ['menuSupply','shopDeck','guestDeck','guestDiscard','economy'])assert.ok(!Object.hasOwn(g,key),'server reserve exposed: '+key);
  for(const p of g.players){
   for(const key of ['yage','lastService','deck','menuSupply'])assert.ok(!Object.hasOwn(p,key),'another deck/private field exposed: '+key);
   assert.equal(Object.hasOwn(p,'ownYageComposition'),p.id===v.me);
   if(p.id===v.me)assert.equal(sum(Object.values(p.ownYageComposition),n=>n),p.yageCount);
   assert.equal(p.builtCount,p.plots.filter(x=>x.built).length);
   assert.equal(p.menuCount,p.yageCount+p.kitchen.length);assert.ok(p.silver>=0);
  }
  assert.ok(g.shopMarket.length<=4);assert.ok(g.guestQueue.length<=4);
  assert.deepEqual(g.guestQueue.map(q=>q.index),g.guestQueue.map((_,i)=>i));
  if(g.ownLastService)assert.equal(g.ownLastService.seatId,v.me);
  bill(g.ownLastService);bill(g.lastService);
  if(v.status!=='finished'){
   assert.equal(v.outcome,null);
   assert.ok(!g.players.some(p=>p.builtCount===8&&p.silver>=50),'true win threshold must settle immediately');
   if(g.phase==='purchase'&&v.me===g.turnSeatId){
    if(g.purchased)assert.ok(!v.choices.some(a=>['buy-menu','buy-shop'].includes(a.kind)));
    assert.ok(v.choices.some(a=>a.kind==='end-purchase'));
   }
   if(g.phase==='prepare'&&v.me===g.turnSeatId)assert.ok(v.choices.some(a=>a.kind==='skip-prepare'));
   if(g.phase==='serve'&&v.me===g.turnSeatId){
    const head=v.choices.find(a=>a.kind==='serve'&&a.index===0);
    assert.ok(head);assert.equal(head.cost,0);
    const own=g.players.find(p=>p.id===v.me);
    for(const a of v.choices.filter(a=>a.kind==='serve')){
     const guest=g.guestQueue.find(q=>q.id===a.guestId),visiting=own.plots.filter(p=>p.built&&guest.visits.includes(p.shop.type));
     const actual=sum(visiting,p=>p.shop.visitIncome+(g.event.shopBonus||0)+own.plots.filter(x=>x.built&&x.shop.boostTarget===p.shop.type).length);
     assert.equal(a.shopIncome,actual,'unbuilt shop or incorrect link affected income preview');
    }
   }
  }
 }
 async function move(v,command){
  projection(v);if(command?.id?.startsWith('serve:'))receipts++;
  if(store){const raw=await store.get(v.code);assert.ok(raw?.game);auditRaw(raw.game);}
 }
 function finish(result){
  assert.equal(result.outcome.reason,'eight-and-fifty');assert.equal(result.outcome.winners.length,1);
  const winner=result.outcome.scores.find(s=>s.seatId===result.outcome.winners[0]);
  assert.equal(winner.builtCount,8);assert.ok(winner.silver>=50);
  assert.ok(receipts>0);
  for(const p of ['purchase','prepare','serve','finished'])assert.ok(phases.has(p),p);
 }
 return {move,projection,finish};
}
test('Song Market Node/D1 same seeded 2–4 seat full economy: every move and hidden deck boundary',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const capacity of [2,3,4]){
  const result=[];
  for(const store of [node,d1Store(db.binding,engine.meta.slug)]){
   const audit=inspect(store),call=requestTo(createRoomApi(engine,store,{seed:()=>0x1234ABCD+capacity}));
   const r=await friendJourney(call,engine,capacity,{onMove:audit.move,onView:audit.projection,max:700});
   audit.finish(r);result.push(r);
  }
  assert.deepEqual(result[0],result[1],'same script and seed must have the same genuine full-market terminal outcome');
 }
});
test('Song Market shared room: concurrent purchase charges once, unbuilt deed excluded from free customer income',async t=>{
 const db=openPreviewDb();t.after(db.close);const store=d1Store(db.binding,engine.meta.slug);
 const call=requestTo(createRoomApi(engine,store,{seed:()=>91822}));
 const a=ok(await call('rooms',{name:'甲掌柜',kind:'friends',capacity:2}),201),path='rooms/'+a.view.code;
 const b=ok(await call(path+'/join',{name:'乙掌柜'}));let v=ok(await call(path+'/start',{rev:b.view.rev,commandId:'start'},a.token)).view;
 const me=v.game.players.find(p=>p.id===v.me),purchase=v.choices.find(c=>c.kind==='buy-shop');
 assert.ok(purchase);const payload={rev:v.rev,commandId:'buy-once',command:{id:purchase.id}};
 const [first,second]=await Promise.all([call(path+'/action',payload,a.token),call(path+'/action',payload,a.token)]);
 v=ok(first).view;assert.equal(ok(second).view.rev,v.rev);
 const bought=v.game.players.find(p=>p.id===v.me);
 assert.equal(bought.silver,me.silver-purchase.cost);assert.equal(bought.plots.filter(x=>x.shop).length,1);
 assert.equal(bought.builtCount,0);assert.ok(v.game.purchased);
 assert.ok(!v.choices.some(c=>['buy-shop','buy-menu'].includes(c.kind)));
 auditRaw((await store.get(a.view.code)).game);
 for(const id of ['end-purchase','skip-prepare'])v=ok(await call(path+'/action',{rev:v.rev,commandId:id,command:{id}},a.token)).view;
 const free=v.choices.find(c=>c.kind==='serve'&&c.index===0);assert.ok(free);assert.equal(free.cost,0);assert.equal(free.shopIncome,0);
 const cmd={rev:v.rev,commandId:'serve-once',command:{id:free.id}};
 const [s1,s2]=await Promise.all([call(path+'/action',cmd,a.token),call(path+'/action',cmd,a.token)]);
 v=ok(s1).view;assert.equal(ok(s2).view.rev,v.rev);
 assert.equal(v.game.turnCount,1);assert.equal(v.game.ownLastService.seatId,v.me);assert.equal(v.game.ownLastService.shopIncome,0);
 auditRaw((await store.get(a.view.code)).game);
});
test('Song Market exact Worker: tutorial, practice and private ordered reserves absent from all public assets',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/song-market',call=requestTo(handle,base);
 assert.equal(ok(await call('health')).slug,'song-market');
 const selected=ok(await call('rooms',{name:'隐私掌柜甲',kind:'friends',capacity:2}),201),path='rooms/'+selected.view.code;
 const b=ok(await call(path+'/join',{name:'隐私掌柜乙'}));
 ok(await call(path+'/start',{rev:b.view.rev,commandId:'start'},selected.token));
 const raw=JSON.parse(db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get(engine.meta.slug,selected.view.code).body).game;
 const secrets=[raw.shopDeck,raw.guestDeck,...Object.values(raw.menuSupply),...raw.players.map(p=>p.yage)].map(x=>JSON.stringify(x));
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
 for(const asset of new Set(files)){
  const r=await handle(new Request('https://kingdom-fixture.invalid'+asset));assert.equal(r.status,200,asset);
  if(/text|javascript|json|svg/.test(r.headers.get('content-type')||'')){
   const content=await r.text();
   for(const secret of secrets)assert.ok(!content.includes(secret),'ordered secret reserve exposed: '+asset);
  }
 }
 for(const path of ['/games/expansion-rules/song-market.mjs','/play/song-market/song-market.mjs','/dist/server/index.js','/play/unknown/api/health'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 for(const [kind,capacity] of [['tutorial',2],['practice',4]]){
  const audit=inspect(),result=await practiceJourney(call,engine,capacity,{kind,max:600,onMove:audit.move});audit.finish(result);
 }
});
