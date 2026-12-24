// Verify the real module against both stores and the exact generated Worker.
// All rooms are disposable fixtures, never created on the real website.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../games/expansion-rules/splendor-pokemon.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {games} from '../games/registry.mjs';
function invoke(handler,base=''){
 return async(path,payload,token)=>{
   const r=await handler(new Request('https://fixture.invalid'+base+'/api/'+path,{method:payload===undefined?'GET':'POST',headers:{...(payload===undefined?{}:{'content-type':'application/json'}),...(token?{authorization:'Bearer '+token}:{})},body:payload===undefined?undefined:JSON.stringify(payload)}));
   return {status:r.status,data:await r.json()};
 };
}
function ok({status,data},expected=200){assert.equal(status,expected,JSON.stringify(data.error));return data;}
const action=(v,c,id=crypto.randomUUID())=>({rev:v.rev,commandId:id,command:c.command??{id:c.id}});
test('Real Gemkin projections, hidden blind reservations, duplicate actions and lifecycle agree across both stores',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);
 t.after(()=>{node.close();db.close();});
 const make=store=>invoke(createRoomApi(engine,store,{seed:()=>0x12345678}));
 const calls=[make(node),make(d1Store(db.binding,engine.meta.slug))];
 const actual=[];
 for(const call of calls){
   const a=ok(await call('rooms',{name:'甲',kind:'friends',capacity:2}),201),p='rooms/'+a.view.code;
   const b=ok(await call(p+'/join',{name:'乙'}));
   assert.equal((await call(p+'/start',{rev:b.view.rev,commandId:'bad-host'},b.token)).status,403);
   a.view=ok(await call(p+'/start',{rev:b.view.rev,commandId:'start'},a.token)).view;
   const draw=a.view.choices.find(c=>c.kind==='blind');
   assert.ok(draw);
   const cmd=action(a.view,draw);
   a.view=ok(await call(p+'/action',cmd,a.token)).view;
   const repeated=ok(await call(p+'/action',cmd,a.token)).view;assert.equal(a.view.rev,repeated.rev);
   b.view=ok(await call(p,undefined,b.token)).view;
   assert.equal(a.view.game.players[0].reserved.length,1);
   assert.equal(b.view.game.players[0].reserveCount,1);
   assert.ok(!Object.hasOwn(b.view.game.players[0],'reserved'));
   assert.ok(!Object.hasOwn(b.view.game,'decks'));
   const hidden=a.view.game.players[0].reserved[0];
   assert.ok(!JSON.stringify(b.view.game.log).includes(hidden.name));
   assert.ok(!JSON.stringify(b.view.choices).includes(hidden.id));
   let current=b.view,loops=0;
   while(current.status!=='finished'&&loops++<1000){
     const person=current.game.turnSeatId==='s1'?a:b;
     person.view=ok(await call(p,undefined,person.token)).view;
     assert.ok(person.view.choices.length);
     const chosen=engine.bot({view:person.view.game,choices:person.view.choices,rng:()=>0.17});
     current=ok(await call(p+'/action',{rev:person.view.rev,commandId:'move-'+loops,command:chosen},person.token)).view;
   }
   assert.equal(current.status,'finished');assert.ok(current.outcome.winners.length);
   actual.push({game:current.game,outcome:current.outcome,steps:loops,rev:current.rev});
 }
 assert.equal(actual[0].steps,actual[1].steps);
 assert.deepEqual(actual[0].game,actual[1].game);
 assert.deepEqual(actual[0].outcome,actual[1].outcome);
});
test('Registered Gemkin route on generated Worker plays a real tutorial and forbids access to source',async t=>{
 assert.ok(games.some(g=>g.slug===engine.meta.slug),'Only run once game assets are complete and registered');
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handler=r=>worker.fetch(r,{DB:db.binding}),base='/play/'+engine.meta.slug;
 const call=invoke(handler,base),health=ok(await call('health'));
 assert.equal(health.slug,engine.meta.slug);
 assert.equal((await handler(new Request('https://fixture.invalid'+base+'/'))).status,200);
 for(const p of ['/games/expansion-rules/splendor-pokemon.mjs','/games/expansion-core/http.mjs','/play/not-registered/api/health']){
   assert.equal((await handler(new Request('https://fixture.invalid'+p))).status,404);
 }
 const created=ok(await call('rooms',{name:'新手',kind:'tutorial',capacity:2}),201),p='rooms/'+created.view.code;
 let v=created.view,loops=0;
 assert.ok(v.tutorial);
 while(v.status!=='finished'&&loops++<1000){
  if(v.choices.length){
   const cmd=engine.bot({view:v.game,choices:v.choices,rng:()=>0.31});
   v=ok(await call(p+'/action',{rev:v.rev,commandId:'practice-'+loops,command:cmd},created.token)).view;
  }else if(v.botsPending)v=ok(await call(p+'/tick',{rev:v.rev,commandId:'continue-'+loops},created.token)).view;
  else assert.fail('No legal learner or bot actions');
 }
 assert.equal(v.status,'finished');assert.ok(v.outcome.winners.length);
 assert.ok(v.seats[1].bot);
 assert.equal(ok(await call(p,undefined,created.token)).view.rev,v.rev);
});
