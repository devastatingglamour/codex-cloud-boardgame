// Contract-level proof using a deliberately tiny private-state test fixture.
// Never registered, shipped as a real board game, or reachable through the lobby.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
function fixtureEngine(slug='fixture',max=8){
 let observedBotProjection=0;
 const meta={slug,name:'Fixture',en:'Fixture',version:'0.0.1',minSeats:1,maxSeats:3,defaultSeats:2};
 const engine={
  meta,
  setup:({seats,rng})=>({seats:seats.map(s=>s.id),active:0,steps:0,max,private:Object.fromEntries(seats.map(s=>[s.id,'private:'+s.id+':'+Math.floor(rng()*1e6)])),points:{}}),
  view:(s,id)=>({steps:s.steps,mine:s.private[id],active:s.seats[s.active],points:s.points}),
  choices:(s,id)=>s.steps>=s.max||id!==s.seats[s.active]?[]:[{id:'advance',label:'前进',command:{id:'advance',cost:1}}],
  apply:(s,id,c)=>{assert.equal(s.seats[s.active],id);assert.equal(c.cost,1);s.points[id]=(s.points[id]||0)+1;s.steps++;s.active=(s.active+1)%s.seats.length;return s;},
  outcome:s=>s.steps>=s.max?{summary:'完成',winners:s.seats.filter(id=>s.points[id]===Math.max(...Object.values(s.points))),scores:s.points}:null,
  bot:({view,choices,rng})=>{assert.ok(view.mine.startsWith('private:'));assert.ok(!Object.hasOwn(view,'private'));assert.ok(!JSON.stringify(view).includes('private:s1:'));observedBotProjection++;return choices[Math.floor(rng()*choices.length)].command;},
  lesson:(view,choices)=>({title:'练习前进',text:'走一步',targetId:choices[0]?.id})
 };
 return {engine,botCount:()=>observedBotProjection};
}
function requests(handler){
 return async(path,body,token,extra={})=>{
  const r=await handler(new Request('https://fixture.invalid/api/'+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'content-type':'application/json'}),...(token?{authorization:'Bearer '+token}:{}),...extra},body:body===undefined?undefined:JSON.stringify(body)}));
  assert.equal(r.headers.get('cache-control'),'no-store');return {status:r.status,data:await r.json()};
 };
}
function checked({status,data},expected=200){assert.equal(status,expected,JSON.stringify(data.error));return data;}
const advance=v=>({rev:v.rev,commandId:crypto.randomUUID(),command:v.choices[0].command});
async function scenarios(store,otherStore,knownOtherRoom){
 const {engine,botCount}=fixtureEngine(),call=requests(createRoomApi(engine,store,{seed:()=>1234}));
 const other=fixtureEngine('second').engine,otherCall=requests(createRoomApi(other,otherStore,{seed:()=>1234}));
 assert.equal((await call('rooms',{kind:'invalid',name:'X',capacity:2})).status,400);
 assert.equal((await call('rooms',{kind:'friends',name:'X',capacity:99})).status,400);
 assert.equal((await call('rooms',{kind:'friends',name:'X',capacity:2},null,{origin:'https://else.invalid','sec-fetch-site':'cross-site'})).status,403);
 let a=checked(await call('rooms',{kind:'friends',name:'甲',capacity:2}),201);
 const p='rooms/'+a.view.code;
 assert.equal(a.view.status,'lobby');assert.ok(!JSON.stringify(a.view).includes(a.token));
 assert.equal((await call(p)).status,403);
 let b=checked(await call(p+'/join',{name:'乙'}));
 assert.equal((await call(p+'/join',{name:'丙'})).status,409);
 assert.equal((await call(p+'/start',{rev:b.view.rev,commandId:'nonhost'},b.token)).status,403);
 const body={rev:b.view.rev,commandId:'start'};
 a.view=checked(await call(p+'/start',body,a.token)).view;
 assert.equal(checked(await call(p+'/start',body,a.token)).view.rev,a.view.rev);
 b.view=checked(await call(p+'/state',undefined,b.token)).view;
 assert.equal(a.view.status,'playing');assert.notEqual(a.view.game.mine,b.view.game.mine);
 assert.ok(!JSON.stringify(b.view).includes(a.view.game.mine));
 assert.ok(!JSON.stringify(a.view).includes(b.view.game.mine));
 assert.equal((await call(p+'/action',{rev:b.view.rev,commandId:'wrongturn',command:{id:'advance',cost:1}},b.token)).status,409);
 assert.equal((await call(p+'/action',{rev:a.view.rev,commandId:'tamper',command:{id:'advance',cost:0}},a.token)).status,409);
 const first=advance(a.view);
 // Two simultaneous submissions with the same id must have the same result, not count twice.
 const [r1,r2]=await Promise.all([call(p+'/action',first,a.token),call(p+'/action',first,a.token)]);
 const v1=checked(r1).view,v2=checked(r2).view;
 assert.equal(v1.game.steps,1);assert.equal(v2.game.steps,1);assert.equal(v1.rev,v2.rev);
 assert.equal((await call(p+'/action',{...first,command:{id:'different'}},a.token)).data.error.code,'REQUEST_REUSED');
 assert.equal((await call(p+'/action',{...first,commandId:'new'},a.token)).data.error.code,'STALE');
 b.view=checked(await call(p,undefined,b.token)).view;
 while(b.view.status!=='finished'){
   const current=b.view.game.active==='s1'?a:b;
   current.view=checked(await call(p,undefined,current.token)).view;
   b.view=checked(await call(p+'/action',advance(current.view),current.token)).view;
 }
 assert.equal(b.view.game.steps,8);assert.equal(b.view.outcome.scores.s1,4);assert.equal(b.view.outcome.scores.s2,4);
 assert.equal(botCount(),0);
 const raw=await store.get(a.view.code);assert.ok(!JSON.stringify(raw).includes(a.token));assert.ok(!JSON.stringify(raw).includes(b.token));
 // Plant a fixture room with exactly the same room code in the *other* namespace.
 await knownOtherRoom(raw);
 assert.equal((await otherCall(p,undefined,a.token)).status,403);
 const practice=checked(await call('rooms',{kind:'tutorial',capacity:2,name:'学习'},null),201);
 assert.equal(practice.view.tutorial.title,'练习前进');
 let v=practice.view,pp='rooms/'+v.code,n=0;
 while(v.status!=='finished'&&n++<20)v=checked(await call(pp+'/action',advance(v),practice.token)).view;
 assert.equal(v.status,'finished');assert.equal(v.game.steps,8);assert.equal(botCount(),4);
 const solo=checked(await call('rooms',{kind:'practice',capacity:1,name:'独自练'},null),201);
 assert.equal(solo.view.seats.length,1);assert.equal(solo.view.choices.length,1);
 return {code:a.view.code,token:a.token,game:b.view.game.steps};
}
test('Expansion shared core: SQL namespaces, optimistic concurrency, hashes, resume, views and bots / Node',async t=>{
 const dir=await mkdtemp(join(tmpdir(),'kingdom-expansion-'));
 const file=join(dir,'rooms.sqlite');
 const s=openStore(file,'fixture'),other=openStore(file,'second');
 let closed=false;t.after(async()=>{if(!closed){s.close();other.close();}await rm(dir,{recursive:true,force:true});});
 const run=await scenarios(s,other,async raw=>{const copied={...raw,slug:'second',rev:1,seats:[{id:'s1',name:'别桌',bot:false,secretHash:'not-matching'}]};assert.ok(await other.create(copied));});
 s.close();other.close();closed=true;
 const resumed=openStore(file,'fixture');t.after(resumed.close);
 const {engine}=fixtureEngine(),call=requests(createRoomApi(engine,resumed));
 const v=checked(await call('rooms/'+run.code,undefined,run.token)).view;assert.equal(v.status,'finished');assert.equal(v.game.steps,run.game);
});
test('Expansion core: D1-compatible store matches Node contract without touching legacy tables',async t=>{
 const db=openPreviewDb();t.after(db.close);
 const s=d1Store(db.binding,'fixture'),other=d1Store(db.binding,'second');
 await scenarios(s,other,async raw=>{const copied={...raw,slug:'second',rev:1,seats:[{id:'s1',name:'别桌',bot:false,secretHash:'unrelated'}]};assert.ok(await other.create(copied));});
 for(const name of ['skull_rooms','seven_rooms'])assert.equal(db.db.prepare('SELECT count(*) AS n FROM '+name).get().n,0);
});
