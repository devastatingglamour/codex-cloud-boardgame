// Public interface acceptance: one real Node process, an ephemeral loopback port, fresh game stores.
// No production databases, passwords or external services are used.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {once} from 'node:events';
import {mkdtemp, readdir, rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {DatabaseSync} from 'node:sqlite';
import {join} from 'node:path';
import {createInterface} from 'node:readline';
import {games} from '../games/registry.mjs';

const skull='/play/skull-king/',seven='/play/seven-cities/';
async function fixture(t) {
  const dir=await mkdtemp(join(tmpdir(),'kingdom-http-'));
  let child,base,used;
  async function start() {
    assert.ok(!child,'stale process');const proc=spawn(process.execPath,['server.mjs'],{cwd:new URL('../',import.meta.url),env:{...process.env,KINGDOM_DATA:dir,HOST:'127.0.0.1',PORT:'0'},stdio:['ignore','pipe','pipe']});
    child=proc;used=once(proc,'exit');const lines=createInterface({input:proc.stdout});
    let err='';proc.stderr.on('data',s=>{err=(err+s).slice(-1000);});
    for await(const line of lines) {const url=line.match(/http:\/\/127\.0\.0\.1:\d+/);if(url){base=url[0];break;}}
    if(!base||proc.exitCode!==null) throw Error('Server did not start: '+err);
    assert.equal((await fetch(base+'/health')).status,200);
  }
  async function stop(){if(child && child.exitCode===null && child.signalCode===null){child.kill('SIGTERM');await used;}child=null;base=null;}
  t.after(async()=>{await stop();await rm(dir,{recursive:true,force:true});});
  await start();
  return {dir,start,stop,url:(p)=>base+p, async request(path,payload,token,extra={}) {
    const res=await fetch(base+path,{method:payload===undefined?'GET':'POST',headers:{...(payload===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{}),...extra},body:payload===undefined?undefined:JSON.stringify(payload)});
    return {status:res.status,data:await res.json()};
  }};
}
async function ok(p){const {status,data}=await p;assert.ok(status>=200&&status<300,'unexpected '+status+' '+(data.error?.code||''));return data;}
test('平台目录、带房号的规范链接、浏览器资源与独立牌桌',async t=>{
 const f=await fixture(t),catalog=await ok(f.request('/api/games')),home=await (await fetch(f.url('/'))).text();
 assert.match(home,/桌游王国/);assert.equal(catalog.version,'1.0.0');assert.deepEqual(catalog.games,games);assert.equal((await ok(f.request('/api/health'))).games,2);
 for(const game of games){
   assert.ok(home.includes(game.mount),game.slug+' link missing');
   const canonical=await fetch(f.url(game.mount.slice(0,-1)+'?room=ABC234'),{redirect:'manual'});
   assert.equal(canonical.status,308);assert.equal(canonical.headers.get('location'),game.mount+'?room=ABC234');
   const doc=await fetch(f.url(game.mount+'?room=ABC234'));assert.equal(doc.status,200);assert.equal(doc.headers.get('referrer-policy'),'no-referrer');
   const text=await doc.text();for(const match of text.matchAll(/(?:src|href)=["']([^"'#]+)["']/g)){
     const link=new URL(match[1],doc.url);if(link.origin!==new URL(doc.url).origin||link.pathname==='/')continue;
     const res=await fetch(link);assert.equal(res.status,200,link.pathname);}
   assert.equal((await fetch(f.url(game.mount+'api/health'))).status,200);
   const art=await fetch(f.url(game.art));assert.equal(art.status,200);assert.match(art.headers.get('content-type'),/svg/);
   const etag=art.headers.get('etag');assert.ok(etag);assert.equal((await fetch(f.url(game.art),{headers:{'If-None-Match':etag}})).status,304);
 }
 for(const clip of ['click_001.wav','click_003.wav']) {
   const effect=await fetch(f.url('/sfx/'+clip));
   assert.equal(effect.status,200);assert.equal(effect.headers.get('content-type'),'audio/wav');
   const bytes=Buffer.from(await effect.arrayBuffer());
   assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WAVE');
 }
 for(const path of ['/kingdom.css','/crest.svg']) assert.equal((await fetch(f.url(path),{method:'HEAD'})).status,200);
 for(const path of ['/games/registry.mjs','/server.mjs','/public/lobby.mjs','/data/skull-king.sqlite','/play/missing/','/play/skull-king/src/engine.mjs'])assert.equal((await fetch(f.url(path))).status,404,path);
});
test('真 HTTP：原席位与房号在重启后保留，不可跨游戏或跨席取得房间权限',async t=>{
 const f=await fixture(t);
 const s=await ok(f.request(skull+'api/rooms',{name:'船长'}));
 const v=await ok(f.request(seven+'api/rooms',{mode:'classic',kind:'friends',name:'城主',capacity:3}));
 const sp=skull+'api/rooms/'+s.code,vp=seven+'api/rooms/'+v.view.code;
 const sm=await ok(f.request(sp+'/join',{name:'船员'})),vm=await ok(f.request(vp+'/join',{name:'议员'}));
 assert.equal(new Set([s.token,sm.token,v.token,vm.token]).size,4);
 const expectedS=await ok(f.request(sp+'/actions',{action:{type:'start',bots:1}},s.token));
 const expectedV=await ok(f.request(vp+'/start',{fillBots:true},v.token));
 const states=()=>{
   return Promise.all([[sp,s.token],[sp,sm.token],[vp,v.token],[vp,vm.token]].map(([p,key])=>ok(f.request(p,undefined,key)).then(x=>x.view)));};
 const before=await states();assert.deepEqual(expectedS.view,before[0]);assert.deepEqual(expectedV.view,before[2]);
 assert.notEqual(before[0].me,before[1].me);assert.notEqual(before[2].me,before[3].me);
 for(const [p,key] of [[sp,v.token],[vp,s.token],[sp],[vp]])assert.ok([401,403].includes((await f.request(p,undefined,key)).status));
 for(const view of before)for(const key of [s.token,sm.token,v.token,vm.token])assert.ok(!JSON.stringify(view).includes(key));
 for(const pref of [skull,seven])assert.equal((await f.request(pref+'api/rooms',{name:'q',mode:'duel'},null,{Origin:'https://foreign.invalid','Sec-Fetch-Site':'cross-site'})).status,403);
 await f.stop();assert.deepEqual((await readdir(f.dir)).sort(),['seven-cities.sqlite','skull-king.sqlite']);
 // Give two fixture-only rooms the identical six-letter code, just as can occur in independent games.
 if (v.view.code!==s.code) {
   const db=new DatabaseSync(join(f.dir,'seven-cities.sqlite'));
   try {const row=db.prepare('SELECT version,body FROM rooms WHERE code=?').get(v.view.code);
     const duplicate={...JSON.parse(row.body),code:s.code};
     db.prepare('INSERT INTO rooms(code,version,body) VALUES(?,?,?)').run(s.code,row.version,JSON.stringify(duplicate));
   } finally {db.close();}
 }
 await f.start();assert.deepEqual(await states(),before);
 const both=seven+'api/rooms/'+s.code,cross=await ok(f.request(both,undefined,v.token));
 assert.equal(cross.view.code,s.code);assert.equal(cross.view.mode,'classic');assert.ok(!cross.view.players);
 assert.equal((await f.request(both,undefined,s.token)).status,403);
 assert.equal((await f.request(sp,undefined,v.token)).status,401);
});
for(const mode of ['duel','classic']) test('真 HTTP 七城'+mode+'：两席好友完整对局，教学、人机同服',async t=>{
 const f=await fixture(t),rooms=seven+'api/rooms',capacity=mode==='duel'?2:3;
 for(const kind of ['friends','tutorial','practice']){
   const host=await ok(f.request(rooms,{name:'城主甲',mode,kind,capacity})),path=rooms+'/'+host.view.code;
   const people=[host];
   if(kind==='friends'){
     const second=await ok(f.request(path+'/join',{name:'城主乙'}));people.push(second);
     assert.equal((await f.request(path+'/start',{fillBots:true},second.token)).status,403);
     await ok(f.request(path+'/start',{fillBots:true},host.token));
   }
   let steps=0,final,completedLesson=false;
   for(let n=0;n<240&&!final;n++){
     let moved=false;
     for(const seat of people) {
       const {view:v}=await ok(f.request(path,undefined,seat.token));if(v.tutorial?.status==='complete')completedLesson=true;
       if(v.status==='finished'){final=v;break;}
       const choices=v.actions.filter(a=>a.enabled!==false);
       const action=choices.find(a=>a.id===v.tutorial?.targetActionId)||choices.find(a=>a.kind==='sell')||choices[0];
       if(action){await ok(f.request(path+'/action',{version:v.version,requestId:crypto.randomUUID(),actionId:action.id},seat.token));steps++;moved=true;}
     }
     assert.ok(final||moved,'deadlocked '+mode+' '+kind);
   }
   assert.ok(final?.result?.winnerIds?.length,'must finish '+kind);
   assert.equal(final.result.rows.length,capacity);assert.ok(steps>0);
   if(kind==='tutorial') assert.ok(completedLesson);
   for(const actor of people) assert.deepEqual((await ok(f.request(path,undefined,actor.token))).view.result,final.result);
   t.diagnostic(mode+' '+kind+': '+steps+' accepted player actions');
 }
});


test('开发预览 CLI 固定监听参数优先，两个内存房间可在禁止文件写入时运行',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'kingdom-dev-qa-'));
  const env={...process.env,HOST:'invalid-for-this-test.invalid',PORT:'not-an-integer',TMPDIR:dir,TEMP:dir,TMP:dir};
  delete env.KINGDOM_DATA;
  const child=spawn(process.execPath,['--permission','--allow-fs-read=*','server.mjs','--dev','--host','127.0.0.1','--port','0','--strictPort'],{
    cwd:new URL('../',import.meta.url),env,stdio:['ignore','pipe','pipe']
  });
  const exited=once(child,'exit');
  let logs='';
  child.stderr.on('data',s=>{logs=(logs+s).slice(-1000)});
  const lines=createInterface({input:child.stdout});
  let url;
  t.after(async()=>{if(child.exitCode===null&&child.signalCode===null){child.kill('SIGTERM');await exited;}await rm(dir,{recursive:true,force:true});});
  for await(const line of lines){const m=line.match(/http:\/\/127\.0\.0\.1:\d+/);if(m){url=m[0];break;}}
  assert.ok(url,'development server failed: '+logs);
  assert.equal((await fetch(url+'/health')).status,200);
  async function call(path,body,token){
    const res=await fetch(url+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
    return {status:res.status,data:await res.json()};
  }
  const a=await ok(call(skull+'api/rooms',{name:'预览船长'}));
  const b=await ok(call(seven+'api/rooms',{mode:'duel',kind:'practice',name:'预览城主',capacity:2}));
  const sa=await ok(call(skull+'api/rooms/'+a.code,undefined,a.token));
  const sb=await ok(call(seven+'api/rooms/'+b.view.code,undefined,b.token));
  assert.equal(sa.view.code,a.code); assert.equal(sb.view.code,b.view.code);
  assert.ok([401,403].includes((await call(skull+'api/rooms/'+a.code,undefined,b.token)).status));
  assert.ok([401,403].includes((await call(seven+'api/rooms/'+b.view.code,undefined,a.token)).status));
  assert.deepEqual(await readdir(dir),[]);
  child.kill('SIGTERM');await exited;
  assert.deepEqual(await readdir(dir),[]);
});
