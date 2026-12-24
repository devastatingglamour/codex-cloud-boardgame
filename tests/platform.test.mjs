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
import {engines} from '../games/expansion-core/engines.mjs';
import pkg from '../package.json' with {type:'json'};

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
 assert.match(home,/桌游王国/);assert.equal(catalog.version,pkg.version);assert.deepEqual(catalog.games,games);assert.equal((await ok(f.request('/api/health'))).games,games.length);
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
 await f.stop();assert.deepEqual((await readdir(f.dir)).sort(),[...(Object.keys(engines).length?['expansion.sqlite']:[]),'seven-cities.sqlite','skull-king.sqlite']);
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
for(const mode of ['duel','classic']) test('真 HTTP 七大奇迹'+mode+'：两席好友完整对局，教学、人机同服',async t=>{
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
test('真 HTTP 新桌晶兽：好友房、独立私手、持久化复连与完整机器人教学',async t=>{
 const f=await fixture(t),prefix='/play/splendor-pokemon/',rooms=prefix+'api/rooms';
 const engine=await import('../games/expansion-rules/splendor-pokemon.mjs');
 const a=await ok(f.request(rooms,{kind:'friends',name:'晶石甲',capacity:2}));
 const path=rooms+'/'+a.view.code;
 const b=await ok(f.request(path+'/join',{name:'晶石乙'}));
 let v=(await ok(f.request(path+'/start',{rev:b.view.rev,commandId:'start'},a.token))).view;
 const blind=v.choices.find(c=>c.kind==='blind');
 assert.ok(blind);
 const payload={rev:v.rev,commandId:'blind',command:{id:blind.id}};
 v=(await ok(f.request(path+'/action',payload,a.token))).view;
 assert.equal(v.game.players[0].reserved.length,1);
 const hidden=v.game.players[0].reserved[0].id;
 const vb=(await ok(f.request(path,undefined,b.token))).view;
 assert.ok(!Object.hasOwn(vb.game.players[0],'reserved'));assert.ok(!JSON.stringify(vb.choices).includes(hidden));
 assert.equal((await f.request(path,undefined,'invalid')).status,403);
 assert.equal((await ok(f.request(path+'/action',payload,a.token))).view.rev,v.rev);
 const rev=v.rev;await f.stop();await f.start();
 v=(await ok(f.request(path,undefined,a.token))).view;assert.equal(v.rev,rev);assert.equal(v.game.players[0].reserved[0].id,hidden);
 const created=await ok(f.request(rooms,{kind:'tutorial',name:'晶石新人',capacity:2}));const pp=rooms+'/'+created.view.code;
 v=created.view;let n=0;
 while(v.status!=='finished'&&n++<1000){
  if(v.choices.length){
   const selected=engine.bot({view:v.game,choices:v.choices,rng:()=>0.2});
   v=(await ok(f.request(pp+'/action',{rev:v.rev,commandId:'move-'+n,command:selected},created.token))).view;
  }else if(v.botsPending)v=(await ok(f.request(pp+'/tick',{rev:v.rev,commandId:'tick-'+n},created.token))).view;
  else assert.fail('No current learner or bot choices');
 }
 assert.equal(v.status,'finished');assert.ok(v.outcome.winners.length);
});
test('真 HTTP 促织：真实建房、2席完整五轮、4席教学及独立注册',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/cuzhi.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const call=(path,payload,token)=>f.request('/play/cuzhi/api/'+path,payload,token);
 const a=await friendJourney(call,engine,2),b=await practiceJourney(call,engine,4);
 for(const result of [a,b]){
  assert.equal(result.outcome.reason,'five-rounds');assert.equal(result.outcome.rounds,5);
  for(const p of result.outcome.scores)assert.equal(p.score,p.de*p.wang);
 }
});
test('真 HTTP 透视：双席私有证物、六席机器人完整四幕、终局复盘一致',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/perspectives.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const call=(path,payload,token)=>f.request('/play/perspectives/api/'+path,payload,token);
 const a=await friendJourney(call,engine,2),b=await practiceJourney(call,engine,6);
 for(const result of [a,b]){
  assert.equal(result.outcome.score,8);assert.equal(result.outcome.acts.length,4);
  assert.equal(result.outcome.acts.flatMap(act=>act.questions).length,8);
  assert.equal(result.outcome.acts.flatMap(act=>act.cards).length,24);
 }
});
test('大厅名称与平台非官方声明，以及首款原有入口保持一致',async t=>{
 const f=await fixture(t),catalog=await ok(f.request('/api/games')),entry=catalog.games.find(x=>x.slug==='splendor-pokemon');
 assert.equal(entry.name,'璀璨宝石宝可梦版');
 assert.equal(entry.mount,'/play/splendor-pokemon/');
 const home=await (await fetch(f.url('/'))).text();
 assert.match(home,/<footer[^>]*>[\s\S]*本平台为非官方桌游改编；游戏内原创卡组、美术与原版差异见各桌规则介绍，未获官方授权。/);
 const info=await ok(f.request(entry.mount+'api/info'));
 assert.equal(info.game.name,entry.name);assert.equal(info.game.en,entry.en);
 assert.equal(info.game.version,entry.version);
 const doc=await (await fetch(f.url(entry.mount))).text();
 assert.match(doc,/<title>璀璨宝石宝可梦版\s*·\s*桌游王国<\/title>/);
});
test('真 HTTP 促织术语：统一大厅、原名、原入口与教学中的草料、辨声标记',async t=>{
 const f=await fixture(t),catalog=await ok(f.request('/api/games')),g=catalog.games.find(x=>x.slug==='cuzhi');
 assert.equal(g.name,'促织');assert.equal(g.mount,'/play/cuzhi/');
 const info=(await ok(f.request(g.mount+'api/info'))).game;
 assert.equal(info.name,g.name);assert.equal(info.version,g.version);
 assert.match(g.pitch,/差遣里长/);assert.match(g.pitch,/草料/);
 const r=await ok(f.request(g.mount+'api/rooms',{name:'教学里正',kind:'tutorial',capacity:2}));
 assert.match(r.view.game.edition,/辨声标记/);assert.match(r.view.game.edition,/虫罐/);
 assert.ok(r.view.choices.every(c=>c.kind!=='place'||c.label.includes('差遣里长')));
 const board=r.view.game.zones.map(z=>z.description).join(' ');
 for(const word of ['草料','虫罐','辨声标记','高品级促织'])assert.ok(board.includes(word),word);
});
test('真 HTTP 骷髅王术语与原始房间协议：十轮下注、55吃墩机会、重启恢复原座位',async t=>{
 const f=await fixture(t),home=await (await fetch(f.url('/'))).text();
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='skull-king');
 assert.equal(entry.name,'骷髅王');assert.equal(entry.en,'Skull King');assert.equal(entry.mount,skull);
 assert.match(entry.tag,/下注/);assert.match(entry.pitch,/引牌花色/);assert.ok(home.includes('未获官方授权'));
 const page=await (await fetch(f.url(skull))).text(),script=await (await fetch(f.url(skull+'app.js'))).text();
 assert.match(page,/<title>骷髅王\s*·\s*桌游王国<\/title>/);
 for(const word of ['秘密下注','白旗','美人鱼','母老虎','黑色海盗旗','跟花色'])assert.ok(script.includes(word),word);
 const u=await ok(f.request(skull+'api/rooms',{name:'船长术语测试'}));
 const p=skull+'api/rooms/'+u.code,act=(action,version)=>ok(f.request(p+'/actions',{action,version},u.token));
 let v=(await act({type:'start',bots:2},u.view.version)).view,plays=0;
 const invalid=await f.request(p+'/actions',{action:{type:'bid',value:-1},version:v.version},u.token);
 assert.equal(invalid.data.error.code,'INVALID_BID');assert.match(invalid.data.error.message,/下注/);
 for(let r=1;r<=10;r++){
   assert.equal(v.round,r);v=(await act({type:'bid',value:0},v.version)).view;
   for(let i=0;i<r;i++){
    const own=(await ok(f.request(p,undefined,u.token))).view;
    assert.equal(own.me,u.seatId);
    assert.ok(own.players.every(s=>!Object.hasOwn(s,'hand')));
    const card=own.hand.find(c=>own.legalCardIds.includes(c.id));assert.ok(card);
    v=(await act({type:'play',cardId:card.id,...(card.type==='tigress'?{mode:'escape'}:{})},own.version)).view;plays++;
   }
   assert.equal(v.phase,r===10?'finished':'roundEnd');
   if(r===1){const version=v.version,bill=v.history;await f.stop();await f.start();v=(await ok(f.request(p,undefined,u.token))).view;assert.equal(v.me,u.seatId);assert.equal(v.version,version);assert.deepEqual(v.history,bill);}
   if(r<10)v=(await act({type:'next'},v.version)).view;
 }
 assert.equal(plays,55);assert.equal(v.history.length,10);assert.ok(v.winners.length);
 for(const p of v.players.filter(p=>!p.ghost))assert.equal(p.score,v.history.reduce((sum,r)=>sum+r.results.find(x=>x.id===p.id).delta,0));
});
test('真 HTTP 七大奇迹术语：正式原名、两玩法、旧链接及模式入口保持一致',async t=>{
 const f=await fixture(t),catalog=await ok(f.request('/api/games')),g=catalog.games.find(x=>x.slug==='seven-cities');
 assert.equal(g.name,'七大奇迹');assert.equal(g.en,'Seven Wonders');assert.equal(g.mount,seven);assert.equal(g.version,'0.1.0');
 const home=await (await fetch(f.url('/'))).text();
 assert.match(home,/七大奇迹/);assert.match(home,/未获官方授权/);
 assert.doesNotMatch(home,/七城纪元/);
 const baseUrl=seven.slice(0,-1),redirect=await fetch(f.url(baseUrl+'?room=ABC234'),{redirect:'manual'});
 assert.equal(redirect.status,308);assert.equal(redirect.headers.get('location'),seven+'?room=ABC234');
 const page=await (await fetch(f.url(seven))).text();
 assert.match(page,/<title>七大奇迹\s*·\s*桌游王国<\/title>/);
 const app=await (await fetch(f.url(seven+'app.js'))).text(),rules=await (await fetch(f.url(seven+'rules.js'))).text();
 assert.match(app,/七大奇迹[：:]?对决/);assert.match(app,/七大奇迹[（(]多人版[）)]/);
 for(const s of ['发展标记','军事冲突轨道','冲突指示物','建造奇迹'])assert.ok((app+rules).includes(s),s);
 for(const [mode,capacity] of [['duel',2],['classic',3]]){
  const created=await ok(f.request(seven+'api/rooms',{name:'术语城主',kind:'tutorial',mode,capacity}));
  const p=seven+'api/rooms/'+created.view.code,v=(await ok(f.request(p,undefined,created.token))).view;
  assert.equal(v.mode,mode);assert.equal(v.me,created.view.me);
  assert.equal(v.status,'playing');assert.ok(v.actions.some(a=>a.enabled));
  assert.ok(v.tutorial);
  assert.equal(v.seats.length,capacity);
 }
});
test('真 HTTP 时空神探：单人教学、四人竞争与完整结案，候选原牌桌入口不变',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/kronologic.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const call=(path,payload,token)=>f.request('/play/kronologic/api/'+path,payload,token);
 const resultA=await practiceJourney(call,engine,1),resultB=await friendJourney(call,engine,4);
 for(const result of [resultA,resultB]){
  assert.equal(result.outcome.reason,'solved');assert.equal(result.outcome.winners.length,1);
  assert.equal(result.outcome.schedule.length,6);assert.ok(result.outcome.schedule.every(s=>s.locations.length===6));
 }
});
test('真 HTTP 炸弹克星：两席教学、五席标准任务、全组合作胜败与隐藏板块',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/bomb-busters.mjs');
 const {friendJourney,practiceJourney,legalCommand}=await import('./expansion-journey.mjs');
 const call=(path,payload,token)=>f.request('/play/bomb-busters/api/'+path,payload,token);
 const select=mission=>(e,v)=>v.game.phase==='mission'?{id:v.choices.find(a=>a.missionId===mission).id}:legalCommand(e,v);
 const a=await practiceJourney(call,engine,2,{select:select('beginner'),max:160});
 const b=await friendJourney(call,engine,5,{select:select('standard'),max:160});
 for(const [result,pairs] of [[a,8],[b,12]]){
  assert.equal(result.outcome.targetPairs,pairs);assert.ok(['matched-all','mistakes-exhausted'].includes(result.outcome.reason));
  if(result.outcome.reason==='matched-all')assert.equal(result.outcome.matches,pairs);
  else assert.equal(result.outcome.mistakesLeft,0);
 }
});
test('真 HTTP 大宋百商图：两席教学、四席经营与真终局，首页原名及牌桌入口正确',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/song-market.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='song-market');
 assert.equal(entry.name,'大宋百商图');assert.equal(entry.mount,'/play/song-market/');
 const doc=await (await fetch(f.url(entry.mount))).text();assert.match(doc,/<title>大宋百商图/);
 const call=(path,payload,token)=>f.request(entry.mount+'api/'+path,payload,token);
 const a=await practiceJourney(call,engine,2,{max:700}),b=await friendJourney(call,engine,4,{max:700});
 for(const r of [a,b]){
  const winner=r.outcome.scores.find(s=>s.seatId===r.outcome.winners[0]);
  assert.equal(r.outcome.reason,'eight-and-fifty');assert.equal(winner.builtCount,8);assert.ok(winner.silver>=50);
 }
});
test('真 HTTP 自然和弦：真正单人教学、四席好友末轮同次数与分项评分，首页原名正确',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/harmonies.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='harmonies');
 assert.equal(entry.name,'自然和弦');assert.equal(entry.mount,'/play/harmonies/');
 const doc=await (await fetch(f.url(entry.mount))).text();assert.match(doc,/<title>自然和弦/);
 const call=(path,payload,token)=>f.request(entry.mount+'api/'+path,payload,token);
 const s=await practiceJourney(call,engine,1,{max:400}),m=await friendJourney(call,engine,4,{max:400});
 assert.equal(s.outcome.solo,true);assert.ok(s.outcome.soloLevel>=0&&s.outcome.soloLevel<=8);
 assert.equal(m.outcome.solo,false);assert.equal(m.outcome.scores.length,4);
 assert.ok(m.outcome.scores.every(x=>x.turns===m.outcome.scores[0].turns));
 for(const result of [s,m])for(const row of result.outcome.scores)assert.equal(row.total,row.parts.total);
});
test('真 HTTP 卡坦岛：三席教学、四席好友蛇形初建至10胜利点，原名和私有发展牌边界',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/catan.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='catan');
 assert.equal(entry.name,'卡坦岛');assert.equal(entry.mount,'/play/catan/');assert.equal(entry.en,'CATAN');
 const doc=await (await fetch(f.url(entry.mount))).text();assert.match(doc,/<title>卡坦岛/);
 const call=(path,payload,token)=>f.request(entry.mount+'api/'+path,payload,token);
 const validate=v=>{
  assert.equal(v.game.tiles.length,19);assert.equal(v.game.vertices.length,54);assert.equal(v.game.edges.length,72);
  assert.ok(v.game.players.filter(p=>p.id!==v.me).every(p=>!Object.hasOwn(p,'resources')&&!Object.hasOwn(p,'development')));
  assert.ok(!Object.hasOwn(v.game,'developmentDeck'));
 };
 const a=await practiceJourney(call,engine,3,{max:10000,onMove:validate});
 const b=await friendJourney(call,engine,4,{max:12000,onView:validate});
 for(const r of [a,b]){
  assert.equal(r.outcome.reason,'ten-points');assert.equal(r.outcome.winners.length,1);
  const w=r.outcome.scores[0];assert.equal(w.seatId,r.outcome.winners[0]);assert.ok(w.score>=10);
  assert.equal(w.score,w.settlements+2*w.cities+w.longestRoad+w.largestArmy+w.hiddenVictoryPoints);
 }
});
test('真 HTTP 卡卡颂：2席教学、5席好友真实72板块耗尽/计分及同源原创生成封面',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/carcassonne.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='carcassonne');
 assert.equal(entry.name,'卡卡颂');assert.equal(entry.en,'Carcassonne');assert.equal(entry.mount,'/play/carcassonne/');
 const doc=await (await fetch(f.url(entry.mount))).text();assert.match(doc,/<title>卡卡颂/);
 const cover=await fetch(f.url(entry.art));assert.equal(cover.status,200);assert.match(await cover.text(),/data:image\/jpeg;base64,/);
 const call=(path,payload,token)=>f.request(entry.mount+'api/'+path,payload,token);
 // Real human choices are selected from the authorized per-seat list; unlike
 // the engine's exhaustive bot planner, this fixture needs no speculative move search.
 const select=(_e,v)=>{
  const g=v.game,choices=v.choices;
  if(g.phase==='place')return {id:choices[(g.turn*17)%choices.length].id};
  const a=choices.find(a=>a.kind==='placeMeeple'&&(a.complete||g.players.find(p=>p.id===v.me).meeples>3));
  return {id:(a||choices.find(a=>a.kind==='skipMeeple')).id};
 };
 const validate=v=>{
  const g=v.game;assert.ok(!Object.hasOwn(g,'deck'));
  assert.equal(g.placedCount+g.discardedCount+g.deckCount+(g.currentTile?1:0),72);
  for(const p of g.players)assert.equal(p.meeples+g.board.filter(t=>t.meeple?.seatId===p.id).length,7);
 };
 const a=await practiceJourney(call,engine,2,{select,max:200,onMove:validate});
 const b=await friendJourney(call,engine,5,{select,max:200,onView:validate});
 for(const {outcome:o} of [a,b]){
  assert.equal(o.reason,'deck-exhausted');assert.equal(o.placed+o.discarded,72);
  assert.equal(o.turns,o.placed-1);
  assert.deepEqual(o.winners.sort(),o.scores.filter(p=>p.score===o.scores[0].score).map(p=>p.seatId).sort());
 }
});
test('真 HTTP 重塑火星：真正单人14代、五席好友三轨满终局、同源原生封面和手牌边界',async t=>{
 const f=await fixture(t),engine=await import('../games/expansion-rules/terraforming-mars.mjs');
 const {friendJourney,practiceJourney}=await import('./expansion-journey.mjs');
 const catalog=await ok(f.request('/api/games')),entry=catalog.games.find(g=>g.slug==='terraforming-mars');
 assert.equal(entry.name,'重塑火星');assert.equal(entry.en,'Terraforming Mars');assert.equal(entry.mount,'/play/terraforming-mars/');
 const doc=await (await fetch(f.url(entry.mount))).text();assert.match(doc,/<title>重塑火星/);
 const cover=await fetch(f.url(entry.art));assert.equal(cover.status,200);assert.match(await cover.text(),/data:image\/jpeg;base64,/);
 const call=(path,payload,token)=>f.request(entry.mount+'api/'+path,payload,token);
 const validate=v=>{
  const g=v.game;assert.equal(g.map.length,61);assert.ok(!Object.hasOwn(g,'deck'));
  for(const p of g.players)for(const key of ['hand','research','companyOffers'])assert.ok(!Object.hasOwn(p,key));
  if(g.turnSeatId!==v.me)assert.equal(g.pending,null);
  const base=g.solo?14:20,total=g.players.reduce((n,p)=>n+p.tr-base,0);
  assert.equal(total,(g.globals.temperature+30)/2+g.globals.oxygen+g.globals.oceans);
 };
 const a=await practiceJourney(call,engine,1,{max:3000,onMove:validate});
 const b=await friendJourney(call,engine,5,{max:3000,onView:validate});
 assert.equal(a.outcome.reason,'fourteen-generations');assert.equal(a.outcome.generation,14);assert.equal(a.outcome.solo,true);
 assert.equal(a.outcome.winners.length,a.outcome.soloSuccess?1:0);
 assert.equal(b.outcome.reason,'global-parameters');assert.deepEqual(b.outcome.globals,{temperature:8,oxygen:14,oceans:9});
 for(const r of [a,b])for(const row of r.outcome.scores)assert.equal(row.total,row.parts.tr+row.parts.greenery+row.parts.cities+row.parts.cards+row.parts.milestones+row.parts.awards);
});
