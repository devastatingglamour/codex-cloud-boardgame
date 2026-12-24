/** Two fresh Node processes open the same SQLite file; no listening port or existing service involved. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const program=`import {readFileSync} from 'node:fs'; import {openRooms} from './ops/node-store.mjs';import {handleApi} from './server/api.mjs';
const [path,body,token]=JSON.parse(readFileSync(0,'utf8')),store=openRooms(process.env.QA_DB);try {
const response=await handleApi(new Request('http://localhost'+path,{method:body?'POST':'GET',headers:{'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})},body:body?JSON.stringify(body):undefined}),store);console.log(JSON.stringify({status:response.status,data:await response.json()}));}finally{store.close()}`;
test('Node/SQLite：关进程再启动，原席恢复操作后的同一局',()=>{
 const dir=mkdtempSync(join(tmpdir(),'wonders-restart-'));const db=join(dir,'rooms.sqlite');
 function call(...args){const r=spawnSync(process.execPath,['--input-type=module','-e',program],{cwd:new URL('../',import.meta.url),env:{...process.env,QA_DB:db},input:JSON.stringify(args),encoding:'utf8'});assert.equal(r.status,0,r.stderr);const x=JSON.parse(r.stdout);assert.ok(x.status>=200&&x.status<300,'bad status '+x.status);return x.data;}
 try{
 const {view,token}=call('/api/rooms',{mode:'classic',kind:'practice',capacity:3,name:'阅卷城'});const url='/api/rooms/'+view.code;
 const a=view.actions.find(x=>x.enabled!==false);assert.ok(a);const next=call(url+'/action',{version:view.version,actionId:a.id,requestId:'review-persistence-1'},token).view;
 const revived=call(url,null,token).view;assert.equal(revived.me,view.me);assert.equal(revived.version,next.version);assert.equal(revived.code,next.code);
 assert.deepEqual(revived.hand,next.hand);assert.deepEqual(revived.seats,next.seats);assert.deepEqual(revived.actions,next.actions);
 }finally{rmSync(dir,{recursive:true,force:true})}
});
