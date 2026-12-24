/* Production HTTP handler via a temporary SQLite database, no network other than loopback.
 * Node 22.13+ or 24.  node --test qa/rooms.test.mjs */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {spawn} from 'node:child_process';
import {mkdtemp,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os'; import path from 'node:path';
import {setTimeout as pause} from 'node:timers/promises';
import {createServer} from 'node:net';
import {once} from 'node:events';
const root=new URL('../../../',import.meta.url);
async function fixture(t){
 const dir=await mkdtemp(path.join(tmpdir(),'sk-qa-'));
 const pick=createServer().listen(0,'127.0.0.1'); await once(pick,'listening');
 const port=pick.address().port; await new Promise(r=>pick.close(r));
 const url='http://127.0.0.1:'+port+'/play/skull-king';
 let proc,log='';
 async function stop(){if(proc&&proc.exitCode===null&&!proc.signalCode){const end=once(proc,'exit');proc.kill();await end;}}
 async function start(){proc=spawn(process.execPath,['server.mjs'],{cwd:root,stdio:['ignore','pipe','pipe'],env:{...process.env,PORT:String(port),HOST:'127.0.0.1',KINGDOM_DATA:dir}});proc.stdout.on('data',x=>{log=(log+x).slice(-2500)});proc.stderr.on('data',x=>{log=(log+x).slice(-2500)});
 for(let i=0;i<160;i++){try{if((await fetch(url+'/api/health')).ok)return}catch{} if(proc.exitCode!==null)break;await pause(30)}throw Error('test server not healthy: '+log);}
 t.after(async()=>{await stop();await rm(dir,{recursive:true,force:true})});await start();
 async function req(p,method='GET',user,body){const r=await fetch(url+p,{method,headers:{...user&&{authorization:'Bearer '+user.token},...body&&{'content-type':'application/json'}},...body&&{body:JSON.stringify(body)}});const d=await r.json();return{status:r.status,...d};}
 const create=name=>req('/api/rooms','POST',null,{name});
 const join=(code,name)=>req('/api/rooms/'+code+'/join','POST',null,{name});
 const view=user=>req('/api/rooms/'+user.code,'GET',user);
 const act=(user,action,version)=>req('/api/rooms/'+user.code+'/actions','POST',user,{action,...(version!==undefined)&&{version}});
 return{req,create,join,view,act,stop,start};
}
const ok=x=>(assert.ok(x.status>=200&&x.status<=299,JSON.stringify({status:x.status,error:x.error})),x);
const bad=x=>assert.ok([400,401,403,404,409,422].includes(x.status),JSON.stringify({status:x.status,error:x.error}));
function points(round,bid,won,pending){return bid===0?(won===0?10*round+pending:-10*round):bid===won?20*won+pending:-10*Math.abs(bid-won);}
function whoTook(plays){
 const kind=p=>p.card.type==='tigress'?p.mode:p.card.type;
 const a=plays.filter(x=>kind(x)==='mermaid'), b=plays.filter(x=>kind(x)==='pirate'), k=plays.find(x=>kind(x)==='king');
 const numbers=plays.filter(x=>kind(x)==='number'), high=of=>of.reduce((s,x)=>!s||x.card.rank>s.card.rank?x:s,null);
 let win=k?(a[0]||k):b[0]||a[0]||high(numbers.filter(x=>x.card.suit==='black'))||high(numbers.filter(x=>x.card.suit===numbers[0]?.card.suit))||plays[0];
 let bonus=plays.reduce((s,x)=>s+(x.card.rank!==14?0:x.card.suit==='black'?20:10),0);
 bonus+=kind(win)==='pirate'?20*a.length:kind(win)==='king'?30*b.length:kind(win)==='mermaid'&&k?40:0;
 return [win.id,bonus];
}
function assertOthersPrivate(v){
 for(const p of v.players){assert.ok(!('hand'in p)&&!('cards'in p)&&!('token'in p));}
 for(const key of ['deck','hands','tokens','seats'])assert.ok(!(key in v));
}
test('两房和各座隔离、重连及服务重启；并发旧版本不能二次提交',async t=>{
 const f=await fixture(t),u=ok(await f.create('港湾')),v=ok(await f.join(u.code,'桅杆')),w=ok(await f.join(u.code,'海潮')),stranger=ok(await f.create('外房'));
 assert.ok(u.code!==stranger.code);assert.ok(u.token&&u.token!==v.token);
 bad(await f.req('/api/rooms/'+u.code));bad(await f.req('/api/rooms/'+u.code,'GET',stranger));
 bad(await f.act(v,{type:'start',bots:0}));
 ok(await f.act(u,{type:'start',bots:0}));const old=ok(await f.view(u)).view;
 for(const [actor,action] of [[u,{type:'bid',value:-1}],[u,{type:'bid',value:2}],[u,{type:'bid',value:0.5}],[u,{type:'play',cardId:old.hand[0].id}]]){
  bad(await f.act(actor,action));assert.equal(ok(await f.view(u)).view.version,old.version);
 }
 const [one,two]=await Promise.all([f.act(u,{type:'bid',value:1},old.version),f.act(v,{type:'bid',value:0},old.version)]);
 assert.deepEqual([one.status,two.status].sort(),[200,409]);const first=one.status===200?u:v, second=first===u?v:u;
 const cv=ok(await f.view(second)).view, own=ok(await f.view(first)).view;
 assert.equal(cv.players.find(p=>p.id===first.seatId).bid,null);
 assert.equal(cv.players.find(p=>p.id===first.seatId).bidLocked,true);
 assert.ok(own.players.find(p=>p.id===first.seatId).bid!==null);
 assertOthersPrivate(cv);assert.ok(!JSON.stringify(cv).includes(JSON.stringify(own.hand[0].id)));
 bad(await f.act(first,{type:'bid',value:0}));await f.stop();await f.start();
 const after=ok(await f.view(first)).view;assert.deepEqual(after.hand,own.hand);assert.equal(after.me,first.seatId);assert.equal(after.version,own.version);
 ok(await f.act(second,{type:'bid',value:0}));const open=ok(await f.act(w,{type:'bid',value:0})).view;
 assert.equal(open.phase,'playing');assert.ok(open.players.every(p=>Number.isInteger(p.bid)));
 const wrong=[u,v,w].find(x=>x.seatId!==open.turnId);bad(await f.act(wrong,{type:'play',cardId:ok(await f.view(wrong)).view.hand[0].id}));assert.equal(ok(await f.view(w)).view.version,open.version);
});
for(const n of [3,4,5,6,7,8]){
 test(n+'人独立客户端全局：十轮发牌、独立算赢家/计分、回合轮转、终局',async t=>{
 const f=await fixture(t), humans=[ok(await f.create('船长01'))];for(let i=1;i<n;i++)humans.push(ok(await f.join(humans[0].code,'船员'+(i+1))));
 const host=humans[0],ids=humans.map(x=>x.seatId);await Promise.all(humans.map(async x=>assert.equal(ok(await f.view(x)).view.players.length,n)));
 let v=ok(await f.act(host,{type:'start',bots:0})).view,total=Object.fromEntries(ids.map(x=>[x,0])),count=0;
 for(let r=1;r<=10;r++){
  const handsize=n===8?Math.min(r,8):r;
  assert.equal(v.phase,'bidding');assert.equal(v.round,r);
  let ph=await Promise.all(humans.map(async u=>ok(await f.view(u)).view));
  assert.equal(new Set(ph.flatMap(p=>p.hand.map(x=>x.id))).size,n*handsize);assert.ok(ph.every(p=>p.hand.length===handsize));
  const predicted=Object.fromEntries(ids.map((x,i)=>[x,(i+r)%(handsize+1)]));
  const won=Object.fromEntries(ids.map(x=>[x,0])),bonus=Object.fromEntries(ids.map(x=>[x,0]));
  for(const u of humans){v=ok(await f.act(u,{type:'bid',value:predicted[u.seatId]})).view;}
  assert.equal(v.phase,'playing');
  for(let trick=0;trick<handsize;trick++){
    let plays=[];
    for(let i=0;i<n;i++){
      const u=humans.find(x=>x.seatId===v.turnId);assert.ok(u);const one=ok(await f.view(u)).view;
      assert.equal(one.hand.length,handsize-trick);assert.ok(one.legalCardIds.length>0);
      const card=one.hand.find(x=>x.id===one.legalCardIds[(i+r)%one.legalCardIds.length]);
      const mode=card.type==='tigress'?((i+r)%2===0?'escape':'pirate'):undefined;
      if(trick===0&&i===0&&r===1){const prior=one.version;bad(await f.act(u,{type:'play',cardId:'not-a-held-card'}));assert.equal(ok(await f.view(u)).view.version,prior);}
      plays.push({id:u.seatId,card,mode});
      v=ok(await f.act(u,{type:'play',cardId:card.id,...mode&&{mode}})).view;
    }
    const [win,gold]=whoTook(plays);won[win]++;bonus[win]+=gold;count++;
    if(v.phase==='playing')assert.equal(v.turnId,win,'赢家应先出下一墩');
  }
  for(const p of v.players){total[p.id]+=points(handsize,predicted[p.id],won[p.id],bonus[p.id]);assert.equal(p.score,total[p.id],'独立复算每轮累计分');}
  if(r<10){assert.equal(v.phase,'roundEnd');v=ok(await f.act(host,{type:'next'})).view;}
 }
 assert.equal(count,n===8?52:55);assert.equal(v.phase,'finished');assert.equal(v.history.length,10);
 const max=Math.max(...Object.values(total)),wins=ids.filter(i=>total[i]===max).sort();
 assert.deepEqual(v.winners.map(x=>typeof x==='string'?x:x.id).sort(),wins);
 });
}
for(const flavor of ['双人灰胡子','一真人独练']){
 test(flavor+'：同一生产 HTTP 引擎打满十轮，55墩及十张手牌，非预制结算',async t=>{
  const f=await fixture(t),host=ok(await f.create('甲板')),humans=[host];
  if(flavor==='双人灰胡子')humans.push(ok(await f.join(host.code,'二副')));
  let v=ok(await f.act(host,{type:'start',bots:humans.length===2?0:2})).view, count=0;
  const totals=new Map(),pending=new Map(); let rounds=0;
  for(let r=1;r<=10;r++){assert.equal(v.hand.length,r);assert.equal(v.phase,'bidding');
    const ids=new Set();let resolved=0;
    for(const u of humans)v=ok(await f.act(u,{type:'bid',value:0})).view;
    while(v.phase==='playing'){
      const seat=humans.find(x=>x.seatId===v.turnId);assert.ok(seat,'等待真人出牌，机器人应自动完成');
      const one=ok(await f.view(seat)).view,card=one.hand.find(x=>one.legalCardIds.includes(x.id));assert.ok(card);
      v=ok(await f.act(seat,{type:'play',cardId:card.id,...card.type==='tigress'&&{mode:'escape'}})).view;
      if(v.lastTrick&&!ids.has(v.lastTrick.number)){ids.add(v.lastTrick.number);resolved++;
        let [w,g]=whoTook(v.lastTrick.plays.map(x=>({id:x.playerId,card:x.card,mode:x.mode})));
        assert.equal(v.lastTrick.winnerId,w);if(!v.players.find(p=>p.id===w).ghost){assert.equal(v.lastTrick.bonus,g);pending.set(w,(pending.get(w)||0)+g);}
      }
    }
    assert.equal(resolved,r);count+=resolved;rounds++;
    assert.equal(v.history.at(-1).results.length,flavor==='双人灰胡子'?2:3);
    for(const p of v.players){
      if(p.ghost){assert.equal(p.score,null);assert.ok(!v.history.at(-1).results.some(x=>x.id===p.id));continue;}
      totals.set(p.id,(totals.get(p.id)||0)+points(r,p.bid,p.won,pending.get(p.id)||0));assert.equal(p.score,totals.get(p.id));
    }pending.clear();
    if(r<10)v=ok(await f.act(host,{type:'next'})).view;
  }assert.equal(count,55);assert.equal(rounds,10);assert.equal(v.phase,'finished');assert.ok(v.winners.length);
 });
}
test('错误可解释：不存在房间、昵称为空、已开局、满8席，拒绝不改变原房',async t=>{
 const f=await fixture(t);bad(await f.create('   '));
 const host=ok(await f.create('灯塔'));const no=await f.join('ZZZZZZ','船员');bad(no);assert.ok(no.error.message);
 for(let i=1;i<8;i++)ok(await f.join(host.code,'水手'+i));
 const full=ok(await f.view(host)).view;assert.equal(full.players.length,8);
 const nf=await f.join(host.code,'第九名');bad(nf);assert.ok(nf.error.message);assert.equal(ok(await f.view(host)).view.version,full.version);
 ok(await f.act(host,{type:'start',bots:0}));const live=ok(await f.view(host)).view;
 const late=await f.join(host.code,'迟到');bad(late);assert.ok(late.error.message);assert.equal(ok(await f.view(host)).view.version,live.version);
});
