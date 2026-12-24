// Shared-room integration for the actual Cuzhi engine: no mock rules, user data,
// network deployment or changes to previously accepted tables.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as engine from '../games/expansion-rules/cuzhi.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok} from './expansion-journey.mjs';
function inspect(){
 const phases=new Set(),rounds=new Set();
 return {
  observe(v){
   const g=v.game;phases.add(g.phase);rounds.add(g.round);
   assert.ok(!Object.hasOwn(g,'decks'),'do not expose shuffled decks');
   assert.ok(g.round>=1&&g.round<=5);assert.equal(g.totalRounds,5);
   for(const player of g.players){
    assert.equal(Object.hasOwn(player,'pendingTribute'),player.id===v.me,'贡赛选择仅该席自己可见');
    assert.ok(player.crickets.length<=player.jars);assert.ok(player.de>=1&&player.wang>=1);
   }
   for(const [key,initial] of [['coins',80],['grass',80],['sound',40]])assert.equal(g.players.reduce((sum,p)=>sum+p[key],g.board.bank[key]),initial,key+' mixed with bank must be conserved');
  },
  final(outcome){
   assert.equal(outcome.rounds,5);
   assert.equal(outcome.reason,'five-rounds');
   assert.ok(phases.has('placement')&&phases.has('resolution')&&phases.has('finished'),'full worker placement and resolution');
   assert.deepEqual([...rounds].sort(),[1,2,3,4,5]);
   for(const p of outcome.scores)assert.equal(p.score,p.de*p.wang);
   assert.deepEqual(outcome.winners.slice().sort(),outcome.scores.filter(p=>p.score===Math.max(...outcome.scores.map(q=>q.score))).map(p=>p.seatId).sort());
  }
 };
}
test('Cuzhi: seeded 2/4 seat friend games produce identical 5-round Node SQLite and D1 results',async t=>{
 const db=openPreviewDb(),ns=openStore(':memory:',engine.meta.slug);
 t.after(()=>{ns.close();db.close();});
 for(const capacity of [2,4]){
  const results=[];
  for(const s of [ns,d1Store(db.binding,engine.meta.slug)]){
   const contract=inspect(),call=requestTo(createRoomApi(engine,s,{seed:()=>0x2468ACE}));
   const result=await friendJourney(call,engine,capacity,{onMove:contract.observe});
   contract.final(result.outcome);results.push(result);
  }
  assert.deepEqual(results[0],results[1],'both SQL adapters must produce the same authoritative five-round outcome');
 }
});
test('Cuzhi generated Worker: real tutorial/practice reaches five-round scoring, static assets and API isolation',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/cuzhi',call=requestTo(handle,base);
 const health=ok(await call('health'));assert.equal(health.slug,'cuzhi');
 for(const path of [base+'/',base+'/table.css',base+'/table.mjs',base+'/art.mjs','/cuzhi.svg','/expansion-ui/seat-client.mjs']){
  assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,200,path);
 }
 for(const path of ['/games/expansion-rules/cuzhi.mjs','/play/cuzhi/src/engine.mjs','/play/unregistered/api/health']){
  assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 }
 for(const [kind,capacity] of [['tutorial',2],['practice',4]]){
  const contract=inspect(),result=await practiceJourney(call,engine,capacity,{kind,onMove:contract.observe});
  contract.final(result.outcome);
 }
 const newRoom=ok(await call('rooms',{name:'新桌',kind:'friends',capacity:2}),201);
 const old=await handle(new Request('https://kingdom-fixture.invalid/play/splendor-pokemon/api/rooms/'+newRoom.view.code,{headers:{authorization:'Bearer '+newRoom.token}}));
 assert.equal(old.status,404,'Cuzhi data must not be accessible via first table route');
});
