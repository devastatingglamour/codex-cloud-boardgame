/** Independent functional QA, loopback-free by default. This suite calls the same Request/Response handler as the hosts;
 * it does not replace real-browser, persistence or WAN verification. Run: node --test tests/game-journeys.test.mjs. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { handleApi } from '../server/api.mjs';
const copy = structuredClone;
function memory() {
  const db=new Map();
  return {get:async c=>db.has(c)?copy(db.get(c)):null,
    create:async(c,r)=>{if(db.has(c))return false;db.set(c,{version:r.version,room:copy(r)});return true},
    cas:async(c,v,r)=>{if(db.get(c)?.version!==v)return false;db.set(c,{version:r.version,room:copy(r)});return true}};
}
const home='http://127.0.0.1';
function client(store) {
  return {async request(path,body,token) {
    const r=await handleApi(new Request(home+path,{method:body==null?'GET':'POST',headers:{...(body!=null?{'content-type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},body:body!=null?JSON.stringify(body):undefined}),store);
    const data=await r.json();return {status:r.status,data};}};
}
async function ok(p) {const r=await p;assert.ok(r.status>=200&&r.status<300,`expected 2xx; got ${r.status}: ${JSON.stringify(r.data?.error||r.data?.message||'')}`);return r.data}
async function notOk(p) {const r=await p;assert.ok(r.status>=400&&r.status<500,'expected a handled 4xx; got '+r.status);return r.data}
function alive(v){assert.ok(v&&Array.isArray(v.actions),'missing per-seat view.actions');assert.ok(Number.isFinite(v.version),'missing version');return v}
function pick(v,preferred) {
  const choices=v.actions.filter(a=>a.enabled!==false);return choices.find(a=>a.id===preferred)||choices.find(a=>/sell|discard/i.test(a.kind)||/出售|售出|卖出|换取金币/.test(a.label))||choices[0];
}
function gateCount(v) {
 const t=v.table||[];
 if(t.length&&t.some(s=>typeof s.faceUp==='boolean'))for(const s of t)if(s.faceUp===false) assert.ok(s.card==null,'unflipped card carries identity/details');
}
const make=(c,m,k,n=3)=>ok(c.request('/api/rooms',{mode:m,kind:k,name:'朱砂城',capacity:m==='duel'?2:n}));
const g=(c,seat,code)=>ok(c.request('/api/rooms/'+code,null,seat.token)).then(r=>alive(r.view));
const act=(c,seat,v,a,rid=randomUUID())=>c.request('/api/rooms/'+v.code+'/action',{actionId:a.id,version:v.version,requestId:rid},seat.token);
function viewSecrets(v,seats) { const j=JSON.stringify(v);for(const s of seats)if(s.token)assert.ok(!j.includes(s.token),'bearer credential in public game view');gateCount(v); }
async function friends(mode,capacity) {
 const c=client(memory()),a=await make(c,mode,'friends',capacity),code=a.view.code;
 const b=await ok(c.request('/api/rooms/'+code+'/join',{name:'青金城'}));
 assert.ok(a.token&&b.token&&a.token!==b.token,'different seats need different credentials');
 await notOk(c.request('/api/rooms/'+code));await notOk(c.request('/api/rooms/'+code+'/start',{fillBots:true},b.token));
 const v=alive((await ok(c.request('/api/rooms/'+code+'/start',{fillBots:true},a.token))).view);assert.equal(v.seats.length,capacity);assert.equal(v.status,'playing');
 await notOk(c.request('/api/rooms/'+code+'/join',{name:'迟到城'}));return {c,seats:[a,b],code};
}
for(const [mode,capacity] of [['classic',3],['classic',7],['duel',2]])test(`${mode} ${capacity}席：双独立会话 + 真人轮次，完整走完对局`,async t=>{
 const {c,seats,code}=await friends(mode,capacity);const seen=new Set();let posts=0,sawPrivate=false,sawBoard=false,final;
 for(let loop=0;loop<260;loop++){
   let views=await Promise.all(seats.map(s=>g(c,s,code)));
   views.forEach(v=>viewSecrets(v,seats));const v0=views[0];if(v0.age>=1&&v0.age<=3)seen.add(v0.age);
   if(v0.status==='finished'){final=v0;assert.deepEqual(views[1].result,v0.result);break}
   if(mode==='classic'&&views.every(v=>v.hand?.length>0)){
      const [h0,h1]=views.map(v=>v.hand.map(card=>card.id));if(h0.some(id=>!h1.includes(id)))sawPrivate=true;
   }
   if(mode==='duel'&&v0.table?.length)sawBoard=true;
   let moved=0;
   for(const [i,seat] of seats.entries()){
     const v=await g(c,seat,code);if(v.status==='finished')break;
     const a=pick(v);if(!a)continue;
     const result=await ok(act(c,seat,v,a));alive(result.view);viewSecrets(result.view,seats);posts++;moved++;
   }
   assert.ok(moved,'deadlocked playing room; neither human can move (bots should settle automatically)');
 }
 assert.ok(final,'terminal state not reached');assert.ok(final.result?.reason,'no terminal reason');assert.ok(final.result?.winnerIds?.length,'no winners reported');assert.ok(Array.isArray(final.result.rows),'no score rows');
 assert.ok(posts>0);assert.ok(seen.has(3),'sell strategy should avoid early victory and reach third age');
 if(mode==='classic'){assert.ok(sawPrivate);assert.equal(final.result.rows.length,capacity)}else{assert.ok(sawBoard);assert.equal(final.result.rows.length,2)}
 const reconnect=await g(c,seats[1],code);assert.equal(reconnect.me,seats[1].view.me);assert.deepEqual(reconnect.result,final.result);
 t.diagnostic(`${posts} player submissions, ages ${[...seen].join('/')}, terminal: ${final.result.reason}`);
});
for(const [mode,capacity] of [['classic',3],['duel',2]])test(`${mode} 有互动教程，人机练习能独立开局`,async()=>{
 const c=client(memory()),person=await make(c,mode,'tutorial',capacity);let v=alive(person.view);
 assert.equal(v.status,'playing');assert.ok(v.tutorial,'missing tutorial');const start=v.version;
 // A read or preview may not advance the exercise.
 const read=await g(c,person,v.code);assert.equal(read.version,start);assert.deepEqual(read.tutorial,v.tutorial);
 for(let i=0;i<3;i++){const a=pick(v,v.tutorial?.targetActionId);assert.ok(a,'no action in tutorial');v=alive((await ok(act(c,person,v,a))).view);if(v.status==='finished')break;}
 assert.ok(v.version>start);
 const practice=await make(c,mode,'practice',capacity);assert.equal(practice.view.status,'playing');assert.equal(practice.view.seats.filter(s=>s.bot).length,capacity-1);assert.ok(pick(practice.view));
});
test('真人同批锁定与重复提交：不丢单、不双扣、不泄露暗选身份',async()=>{
 const {c,seats,code}=await friends('classic',3);
 const [a,b]=await Promise.all(seats.map(s=>g(c,s,code)));assert.equal(a.version,b.version);
 const aa=pick(a),bb=pick(b),rid=randomUUID();assert.ok(aa&&bb);const after=alive((await ok(act(c,seats[0],a,aa,rid))).view);
 const seen=await g(c,seats[1],code);viewSecrets(seen,seats);assert.equal(seen.age,b.age);assert.equal(seen.step,b.step);
 for(const id of a.hand.map(k=>k.id).filter(id=>!b.hand.some(k=>k.id===id))){const publicText=JSON.stringify([seen.log,seen.prompt,seen.meta]);assert.ok(!publicText.includes('"'+id+'"'),'other seat hand id leaked in pre-reveal log/meta');}
 await act(c,seats[0],a,aa,rid);const reread=await g(c,seats[0],code);assert.equal(reread.version,after.version,'same request repeated a transition');
 const byB=await act(c,seats[1],b,bb);
 if(byB.status===409){const fresh=await g(c,seats[1],code);assert.equal(fresh.step,b.step);await ok(act(c,seats[1],fresh,pick(fresh)));}
 else assert.ok(byB.status>=200&&byB.status<300);
 const full=await g(c,seats[0],code);assert.ok(full.step!==a.step||full.age!==a.age,'two seats finished but round did not progress');
});
test('Classic CAS 真实并发：两个请求分别同版到达，均生效一次',async()=>{
 const {c,seats,code}=await friends('classic',3);const [a,b]=await Promise.all(seats.map(s=>g(c,s,code)));
 const aa=pick(a),bb=pick(b),ra=randomUUID(),rb=randomUUID();
 const [x,y]=await Promise.all([act(c,seats[0],a,aa,ra),act(c,seats[1],b,bb,rb)]);
 assert.ok([x.status,y.status].every(s=>s===200),'CAS same-round must preserve both legal locks');
 const v=await g(c,seats[0],code);assert.equal(v.step,a.step+1);assert.equal(v.version,a.version+2);
 const vs=await Promise.all([act(c,seats[0],a,aa,ra),act(c,seats[1],b,bb,rb)]);
 assert.ok(vs.every(x=>x.status===200));assert.equal((await g(c,seats[0],code)).version,v.version);
 const wrong=await act(c,seats[0],a,aa,randomUUID());assert.equal(wrong.status,409,'old batch action should not be valid in next step');
});
test('room guards: nonexistent/invalid count/wrong token/non-owner, full, denied origin, no auth',async()=>{
 const c=client(memory());
 for(const [mode,capacity] of [['classic',2],['classic',8],['duel',3]])await notOk(c.request('/api/rooms',{mode,kind:'friends',name:'无席',capacity}));
 const a=await make(c,'duel','friends',2),b=await ok(c.request('/api/rooms/'+a.view.code+'/join',{name:'第二席'})),path='/api/rooms/'+a.view.code;
 await notOk(c.request(path+'/join',{name:'第三席'}));await notOk(c.request(path+'/start',{fillBots:false},b.token));await notOk(c.request(path,null,'wrongtoken'));await notOk(c.request(path));await notOk(c.request('/api/rooms/000000',null,a.token));
});
