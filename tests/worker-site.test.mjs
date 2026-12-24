import {test} from 'node:test';
import assert from 'node:assert/strict';
import worker from '../dist/server/index.js';
import {games} from '../games/registry.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
const base='https://kingdom.test',skull='/play/skull-king/',seven='/play/seven-cities/';
function fixture(t){
 const db=openPreviewDb();t.after(db.close);
 const send=(path,body,token,extra={})=>worker.fetch(new Request(base+path,{method:body?'POST':'GET',headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{}),...extra},body:body?JSON.stringify(body):undefined}),{DB:db.binding});
 async function call(path,body,token){const r=await send(path,body,token);const result=await r.json();assert.ok(r.ok,path+' '+r.status+' '+(result.error?.code||''));return result;}
 return {...db,send,call};
}
test('Worker one origin, genuine asset bytes, canonical links, no source leakage',async t=>{
 const f=fixture(t);
 for(const path of ['/',skull,seven,skull+'app.js',seven+'app.js',seven+'art/families.svg','/kingdom.css'])assert.equal((await f.send(path)).status,200,path);
 assert.match(await (await f.send('/')).text(),/桌游王国/);
 assert.equal((await f.send(skull.slice(0,-1)+'?room=ABCDEF')).headers.get('location'),skull+'?room=ABCDEF');
 for(const p of ['/sfx/click_001.wav','/sfx/click_003.wav']){const r=await f.send(p);assert.equal(r.headers.get('content-type'),'audio/wav');assert.equal(Buffer.from(await r.arrayBuffer()).subarray(0,4).toString(),'RIFF')}
 for(const p of ['/public/lobby.mjs','/worker/index.mjs','/data/rooms.sqlite','/sfx/LICENSE.txt'])assert.equal((await f.send(p)).status,404);
 assert.equal((await f.call('/health')).games,games.length);
});
test('Worker D1 tables isolate duplicate room codes, seat credentials and friend sessions',async t=>{
 const f=fixture(t);const a=await f.call(skull+'api/rooms',{name:'测试船长'}),b=await f.call(seven+'api/rooms',{name:'测试城主',mode:'duel',kind:'friends',capacity:2});
 const ap=skull+'api/rooms/'+a.code,bp=seven+'api/rooms/'+b.view.code;
 const a2=await f.call(ap+'/join',{name:'测试船员'}),b2=await f.call(bp+'/join',{name:'测试城员'});
 const openS=await f.call(ap+'/actions',{action:{type:'start',bots:1}},a.token),openV=await f.call(bp+'/start',{fillBots:true},b.token);
 assert.notEqual((await f.call(ap,undefined,a2.token)).view.me,openS.view.me);
 assert.notEqual((await f.call(bp,undefined,b2.token)).view.me,openV.view.me);
 assert.equal((await f.send(ap,undefined,b.token)).status,401);assert.equal((await f.send(bp,undefined,a.token)).status,403);
 let row=f.db.prepare('SELECT version,body FROM seven_rooms WHERE code=?').get(b.view.code);if(a.code!==b.view.code)f.db.prepare('INSERT INTO seven_rooms(code,version,body) VALUES(?,?,?)').run(a.code,row.version,JSON.stringify({...JSON.parse(row.body),code:a.code}));
 assert.equal((await f.call(seven+'api/rooms/'+a.code,undefined,b.token)).view.code,a.code);
 assert.equal((await f.send(seven+'api/rooms/'+a.code,undefined,a.token)).status,403);
 assert.equal((await f.call(ap,undefined,a.token)).view.code,a.code);
 for(const prefix of [skull,seven]) assert.equal((await f.send(prefix+'api/rooms',{name:'other',mode:'duel'},null,{Origin:'https://other.invalid','Sec-Fetch-Site':'cross-site'})).status,403);
 assert.deepEqual(f.db.prepare("SELECT name FROM sqlite_master WHERE type='table' ORDER BY name").all().map(x=>x.name),['expansion_rooms','seven_rooms','skull_rooms']);
});
test('Worker Skull King bot practice completes 55 plays, ten rounds and restores the same seat',async t=>{
 const f=fixture(t),u=await f.call(skull+'api/rooms',{name:'测试船长'}),path=skull+'api/rooms/'+u.code;
 let plays=0;const act=async a=>(await f.call(path+'/actions',{action:a},u.token)).view;
 let v=await act({type:'start',bots:2});
 for(let r=1;r<=10;r++){
  assert.equal(v.round,r);v=await act({type:'bid',value:0});
  for(let i=0;i<r;i++){
   const restored=(await f.call(path,undefined,u.token)).view;
   assert.equal(restored.me,u.seatId);const card=restored.hand.find(x=>restored.legalCardIds.includes(x.id));assert.ok(card);
   v=await act({type:'play',cardId:card.id,...(card.type==='tigress'?{mode:'escape'}:{})});plays++;
  }
  assert.equal(v.phase,r===10?'finished':'roundEnd');if(r<10)v=await act({type:'next'});
 }
 assert.equal(plays,55);assert.equal(v.history.length,10);assert.equal((await f.call(path,undefined,u.token)).view.phase,'finished');
});
for(const mode of ['duel','classic'])test('Worker Seven Cities '+mode+' completes friend, tutorial and practice games',async t=>{
 const f=fixture(t),rooms=seven+'api/rooms',capacity=mode==='duel'?2:3;
 for(const kind of ['friends','tutorial','practice']){
  const host=await f.call(rooms,{name:'测试城主甲',mode,kind,capacity}),path=rooms+'/'+host.view.code,people=[host];
  if(kind==='friends'){people.push(await f.call(path+'/join',{name:'测试城主乙'}));await f.call(path+'/start',{fillBots:true},host.token);}
  let final;
  for(let n=0;n<240&&!final;n++){
   let moved=false;
   for(const seat of people){
    const {view:v}=await f.call(path,undefined,seat.token);
    if(v.status==='finished'){final=v;break;}
    const choices=v.actions.filter(a=>a.enabled!==false),a=choices.find(a=>a.id===v.tutorial?.targetActionId)||choices.find(a=>a.kind==='sell')||choices[0];
    if(a){await f.call(path+'/action',{version:v.version,requestId:crypto.randomUUID(),actionId:a.id},seat.token);moved=true;}
   }
   assert.ok(final||moved,'deadlock '+mode+' '+kind);
  }
  assert.ok(final?.result?.winnerIds?.length);
  for(const p of people)assert.deepEqual((await f.call(path,undefined,p.token)).view.result,final.result);
 }
});
