/* Execute the unmodified browser app's event handlers and the actual Fetch API,
 * scoring engine and bot turns. Minimal DOM adapter, not a visual browser test. */
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {api} from '../src/http.mjs';
import {setTimeout as sleep} from 'node:timers/promises';
const source=readFileSync(new URL('../public/app.js',import.meta.url),'utf8');
function fixture(){
 const rooms=new Map(),saved=new Map(),calls=[],record={view:null};
 const store={get:c=>structuredClone(rooms.get(c)),insert:r=>rooms.has(r.code)?false:!!rooms.set(r.code,structuredClone(r)),replace:(r,v)=>rooms.get(r.code)?.version===v&&!!rooms.set(r.code,structuredClone(r)),sweep:()=>{}};
 const location=new URL('http://table.test/');
 function load(){
   const events={},nodes=new Map();
   const elem=()=>({innerHTML:'',textContent:'',open:false,addEventListener(){},setAttribute(){},showModal(){this.open=true},close(){this.open=false},focus(){},querySelector(){return null}});
   ['#main','#sheet','#brandmark','#nav-home','#notice','#sr-board','#action-error'].forEach(s=>nodes.set(s,elem()));
   const doc={baseURI:location.href,querySelector:s=>nodes.get(s)||null,querySelectorAll:()=>[],addEventListener:(k,f)=>events[k]=f,body:{classList:{toggle(){}}}};
   const send=async(url,options)=>{const req=new Request(url,options),r=await api(req,store),d=await r.clone().json();calls.push([req.method,new URL(url).pathname,r.status]);if(d.view)record.view=d.view;return r};
   const g={window:{SKGfx:{compass:()=>'',emblem:()=>''},history:{replaceState:(x,y,href)=>location.href=href}},document:doc,location,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)},scrollTo(){},setTimeout:()=>0,clearTimeout(){},fetch:send,URL,AbortController,console};
   runInNewContext(source,g);
   const click=d=>events.click({target:{closest:()=>({dataset:typeof d==='string'?{do:d}:d})}});
   const main=()=>nodes.get('#main').innerHTML,sheet=()=>nodes.get('#sheet').innerHTML;
   const wait=async p=>{for(let i=0;i<250;i++){if(p())return;await sleep(2)}assert.fail('UI did not advance; actions: '+JSON.stringify(calls.slice(-3))+'; '+nodes.get('#action-error').innerHTML)};
   return {click,main,sheet,wait,open:()=>nodes.get('#sheet').open};
 }
 return {load,calls,record,rooms};
}
function tutorial(p){
 p.click('tutorial');p.click({tutbid:'0'});assert.match(p.sheet(),/示例按下注 1 墩/);
 p.click({tutbid:'1'});p.click({tutcard:'yellow'});assert.match(p.sheet(),/再选一次/);
 p.click({tutcard:'green'});assert.match(p.sheet(),/基础分 \+20/);
}
test('跳过教学可直接开机器人完整局；学习/关提示不换房，选择保留到刷新',async()=>{
 const f=fixture();let p=f.load();p.click('tutorial');p.click('close');assert.equal(f.rooms.size,0);
 p.click('practice');await p.wait(()=>p.main().includes('data-guide-phase="bidding"'));
 const {me,code,version}=f.record.view;assert.equal(f.record.view.players.filter(x=>x.bot).length,2);
 p.click('guide-off');assert.doesNotMatch(p.main(),/data-guide-phase=/);
 p=f.load();await p.wait(()=>p.main().includes('data-do="guide-on"'));assert.equal(f.record.view.me,me);
 tutorial(p);assert.match(p.sheet(),/data-do="tutorial-return"/);assert.doesNotMatch(p.sheet(),/data-do="tutorial-practice"/);
 const n=f.calls.length;p.click('tutorial-return');assert.equal(p.open(),false);assert.equal(f.calls.length,n);assert.equal(f.rooms.size,1);
 assert.equal(f.record.view.code,code);assert.equal(f.record.view.version,version);assert.match(p.main(),/data-guide-phase="bidding"/);
 p=f.load();await p.wait(()=>p.main().includes('data-guide-phase="bidding"'));assert.equal(f.record.view.me,me);
});
test('互动教学接入真实机器人房：十轮 55 次真人出牌、本轮得分、终局与再来一局',async()=>{
 const f=fixture(),p=f.load();tutorial(p);assert.equal(f.rooms.size,0);assert.match(p.sheet(),/data-do="tutorial-practice"/);
 p.click('tutorial-practice');p.click('tutorial-practice');await p.wait(()=>p.main().includes('data-guide-phase="bidding"'));
 const code=f.record.view.code;let plays=0;
 for(let r=1;r<=10;r++){
  assert.equal(f.record.view.round,r);assert.equal(f.record.view.handSize,r);
  p.click({bid:'0'});p.click('bid');await p.wait(()=>p.main().includes('data-guide-phase="playing"'));
  for(let i=0;i<r;i++){
   const v=f.record.view,c=v.hand.find(c=>c.id===v.legalCardIds[0]);assert.ok(c);
   p.click({card:c.id});if(c.type==='tigress')p.click({tiger:'escape'});
   p.click('play');await p.wait(()=>f.record.view.version>v.version);plays++;
  }
  const end=r===10?'finished':'roundEnd';assert.equal(f.record.view.phase,end);assert.match(p.main(),new RegExp('data-guide-phase="'+end+'"'));
  const summary=f.record.view.history.at(-1).results.find(x=>x.id===f.record.view.me);
  assert.ok(p.main().includes('实际吃 '+summary.won+' 墩'));assert.ok(p.main().includes('累计 '+summary.total+' 分。'));
  if(r<10){p.click('next');await p.wait(()=>p.main().includes('data-guide-phase="bidding"'))}
 }
 assert.equal(plays,55);assert.equal(f.record.view.history.length,10);assert.equal(f.rooms.size,1);
 assert.match(p.main(),/data-do="practice-again"/);p.click('practice-again');p.click('practice-again');
 await p.wait(()=>f.record.view.code!==code&&p.main().includes('data-guide-phase="bidding"'));
 assert.equal(f.rooms.size,2);assert.equal(f.record.view.round,1);assert.equal(f.rooms.get(code).snapshot.phase,'finished');
});
