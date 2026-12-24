// Shared test-only driver for independent, versioned expansion engines.
// Game-specific assertions remain in each module's own test and QA.
import assert from 'node:assert/strict';
export function requestTo(handler,base=''){
 return async(path,payload,token)=>{
  const r=await handler(new Request('https://kingdom-fixture.invalid'+base+'/api/'+path,{method:payload===undefined?'GET':'POST',headers:{...(payload===undefined?{}:{'content-type':'application/json'}),...(token?{authorization:'Bearer '+token}:{})},body:payload===undefined?undefined:JSON.stringify(payload)}));
  assert.equal(r.headers.get('cache-control'),'no-store');
  return {status:r.status,data:await r.json()};
 };
}
export function ok({status,data},expected=200){assert.equal(status,expected,JSON.stringify(data.error));return data;}
export function legalCommand(engine,v){
 assert.ok(v.choices.length,'active seat needs at least one legitimate command');
 const proposed=engine.bot?.({view:v.game,choices:v.choices,rng:()=>0.37});
 const options=v.choices.map(c=>c.command??{id:c.id});
 return proposalsMatch(proposed,options)?proposed:options[0];
}
function proposalsMatch(x,list){
 if(!x||typeof x!=='object')return false;
 const normalized=c=>c===null||typeof c!=='object'?JSON.stringify(c):Array.isArray(c)?'['+c.map(normalized).join(',')+']':'{'+Object.keys(c).sort().map(k=>JSON.stringify(k)+':'+normalized(c[k])).join(',')+'}';
 return list.some(c=>normalized(c)===normalized(x));
}
function privateSafe(v,tokens){
 const encoded=JSON.stringify(v);
 for(const token of tokens)assert.ok(!encoded.includes(token),'seat credential must never enter public view');
 assert.ok(!Object.hasOwn(v,'random'));assert.ok(!Object.hasOwn(v,'receipts'));assert.ok(!Object.hasOwn(v,'secretHash'));
}
export async function friendJourney(call,engine,capacity=engine.meta.minSeats,{max=5000,onMove=()=>{},onView=null,select=legalCommand}={}){
 const players=[],created=ok(await call('rooms',{kind:'friends',capacity,name:'测试座位1'}),201),p='rooms/'+created.view.code;
 players.push(created);
 for(let i=1;i<capacity;i++)players.push(ok(await call(p+'/join',{name:'测试座位'+(i+1)})));
 const tokens=players.map(x=>x.token),started=ok(await call(p+'/start',{rev:players.at(-1).view.rev,commandId:'start-full'},created.token)).view;
 assert.equal(started.status,'playing');
 let v=started,steps=0;
 while(v.status!=='finished'&&steps++<max){
  let actor=null;
  for(const seat of players){
   const candidate=ok(await call(p,undefined,seat.token)).view;
   assert.equal(candidate.rev,v.rev);
   if(onView)onView(candidate);
   if(candidate.choices.length&&!actor){actor={seat,candidate};if(!onView)break;}
  }
  assert.ok(actor,'no legal actions in a nonterminal game');
  const command=select(engine,actor.candidate),payload={rev:actor.candidate.rev,commandId:'move-'+steps,command};
  v=ok(await call(p+'/action',payload,actor.seat.token)).view;
  privateSafe(v,tokens);
  if(steps===1){
   const repeat=ok(await call(p+'/action',payload,actor.seat.token)).view;
   assert.equal(repeat.rev,v.rev);
   assert.equal((await call(p+'/action',{...payload,commandId:'stale'},actor.seat.token)).data.error.code,'STALE');
  }
  await onMove(v,command);
 }
 assert.equal(v.status,'finished','real friend game must reach the intended end');assert.ok(v.outcome);
 const finalViews=[];
 for(const seat of players){
   const final=ok(await call(p,undefined,seat.token)).view;
   assert.equal(final.rev,v.rev);assert.equal(final.status,'finished');
   assert.deepEqual(final.outcome,v.outcome);
   assert.equal(final.me,seat.view.me);privateSafe(final,tokens);finalViews.push(final.game);
 }
 assert.equal((await call(p,undefined,'not-a-seat')).status,403);
 return {steps,outcome:v.outcome,rev:v.rev,gameViews:finalViews};
}
export async function practiceJourney(call,engine,capacity=engine.meta.minSeats,{max=5000,onMove=()=>{},kind='tutorial',select=legalCommand}={}){
 const created=ok(await call('rooms',{kind,capacity,name:'教程测试'},undefined),201),p='rooms/'+created.view.code;
 let v=created.view,steps=0;
 if(kind==='tutorial')assert.ok(v.tutorial);
 assert.equal(v.seats.filter(s=>!s.bot).length,1);
 while(v.status!=='finished'&&steps++<max){
  const active=v.choices.length>0;
  assert.ok(active||v.botsPending,'nonterminal game must not leave the learner stranded');
  const command=active?select(engine,v):undefined;
  v=ok(await call(p+(active?'/action':'/tick'),{rev:v.rev,commandId:'lesson-'+steps,...(active?{command}:{})},created.token)).view;
  privateSafe(v,[created.token]);
  await onMove(v,command);
 }
 assert.equal(v.status,'finished');assert.ok(v.outcome);
 const resumed=ok(await call(p+'/state',undefined,created.token)).view;
 assert.equal(resumed.me,v.me);assert.equal(resumed.rev,v.rev);assert.deepEqual(v.outcome,resumed.outcome);
 return {steps,outcome:v.outcome};
}
