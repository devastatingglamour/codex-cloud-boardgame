/** Offline release check for the compiled Worker and the Node persistence path.
 * Does not open sockets or claim that a browser or hosted D1 was tested. Node 24.
 */
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {DatabaseSync} from 'node:sqlite';
import {mkdtempSync,readFileSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openRooms} from '../ops/node-store.mjs';
const here=fileURLToPath(import.meta.url);
const payload=(path,body,token)=>new Request('http://localhost'+path,{method:body===undefined?'GET':'POST',headers:{...(body===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},body:body===undefined?undefined:JSON.stringify(body)});
if(process.argv[2]==='--node-child'){
  // Child #1 creates a room and exits; child #2 reloads that same persistent room.
  const {handleApi}=await import('../server/api.mjs');const {guardApi}=await import('../ops/web.mjs');
  const opt=JSON.parse(readFileSync(0,'utf8'));const store=openRooms(opt.file);
  try {
    const r=await guardApi(payload(opt.path,opt.body,opt.token),handleApi,store);
    // The parent captures this in-memory output; only its own verification summary is printed.
    process.stdout.write(JSON.stringify({status:r.status,response:await r.json()}));
  }finally{store.close();}
}else{
 const worker=(await import('../dist/server/index.js')).default;
 const db=new DatabaseSync(':memory:');
 db.exec(readFileSync(new URL('../drizzle/0000_rooms.sql',import.meta.url),'utf8'));
 const d1={prepare(sql){return {bind(...args){return {
  first:async()=>db.prepare(sql).get(...args)??null,run:async()=>({meta:{changes:db.prepare(sql).run(...args).changes}})
 };}};},withSession(mode){assert.equal(mode,'first-primary');return this;}};
 const ask=async(path,body,token)=>{const r=await worker.fetch(payload(path,body,token),{DB:d1});const j=await r.json();assert.ok(r.ok,path+' failed: '+r.status+' '+(j.error?.message??''));assert.equal(r.headers.get('Cache-Control'),'no-store');return j;};
 function enabled(v){return v.actions.find(a=>a.enabled!==false);}
 const health=await ask('/api/health');assert.ok(health.ok);
 const page=await worker.fetch(payload('/'),{DB:d1});assert.equal(page.status,200);assert.match(await page.text(),/<html/i);
 const bad=await worker.fetch(payload('/.git/config'),{DB:d1});assert.equal(bad.status,404);
 for(const [mode,capacity] of [['classic',3],['duel',2]]){
   const a=await ask('/api/rooms',{mode,kind:'friends',capacity,name:'测一'});const p='/api/rooms/'+a.view.code;
   const b=await ask(p+'/join',{name:'测二'});assert.notEqual(a.token,b.token);
   await ask(p+'/start',{fillBots:true},a.token);let made=false;
   for(const s of [a,b]){
      const now=await ask(p,undefined,s.token);const move=enabled(now.view);if(!move)continue;
      const next=await ask(p+'/action',{actionId:move.id,version:now.view.version,requestId:crypto.randomUUID()},s.token);
      assert.ok(next.view.version>now.view.version);made=true;break;
   }
   assert.ok(made,mode+' no legal action');
   const snap=await ask(p,undefined,b.token);assert.equal(snap.view.me,b.view.me);assert.equal(snap.view.status,'playing');
   const unauth=await worker.fetch(payload(p),{DB:d1});assert.ok([401,403,404].includes(unauth.status));
   console.log('Worker 模拟绑定: '+mode+' · 独立席位建房/加入/开局/行动/回座通过。');
 }
 db.close();
 const dir=mkdtempSync(join(tmpdir(),'amber-restart-')), file=join(dir,'rooms.sqlite');
 function child(req){
   const r=spawnSync(process.execPath,[here,'--node-child'],{input:JSON.stringify({file,...req}),encoding:'utf8',maxBuffer:1024*1024});
   if(r.status!==0)throw Error('Node persistence subprocess failed: '+(r.stderr||'').split('\n').slice(-4).join(' '));
   const data=JSON.parse(r.stdout);assert.ok(data.status>=200&&data.status<300,'Node restart check HTTP '+data.status);return data.response;
 }
 try{
   for(const [mode,capacity] of [['classic',3],['duel',2]]){
     const a=child({path:'/api/rooms',body:{mode,kind:'practice',capacity,name:'恢复测试'}}), p='/api/rooms/'+a.view.code;
     const b=child({path:p,token:a.token});assert.equal(a.view.me,b.view.me);assert.equal(a.view.version,b.view.version);
     const move=enabled(b.view);assert.ok(move);
     const applied=child({path:p+'/action',body:{actionId:move.id,version:b.view.version,requestId:crypto.randomUUID()},token:a.token});
     const c=child({path:p,token:a.token});assert.equal(c.view.version,applied.view.version);assert.equal(c.view.me,a.view.me);
     console.log('Node SQLite: '+mode+' · 四个独立进程，重开数据库后原席、行动与版本一致。');
   }
 }finally{rmSync(dir,{recursive:true,force:true});}
}
