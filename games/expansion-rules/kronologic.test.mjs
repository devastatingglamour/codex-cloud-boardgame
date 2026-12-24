import test from 'node:test';
import assert from 'node:assert/strict';
import {meta,setup,view,choices,apply,bot,lesson,outcome} from './kronologic.mjs';
import {cases} from './kronologic-cases.mjs';
import {hypotheses,analyzeVisible,routesFrom,sameAnswer} from './kronologic-solver.mjs';
const rngOf=seed=>()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
const seats=n=>Array.from({length:n},(_,i)=>({id:'s'+i,name:'调查员'+i,bot:i>0}));
function start(n=1,ci=0,kind='friends',seed=1){let first=true;const r=rngOf(seed);return setup({seats:seats(n),options:{kind},rng:()=>first?(first=false,(ci+.1)/cases.length):r()});}
const act=(s,c)=>apply(s,s.turnSeatId,typeof c==='string'?{id:c}:c);
const opt=(s,kind,pred=()=>true)=>choices(s,s.turnSeatId).find(c=>c.kind===kind&&pred(c));
const pick=(s,kind,pred)=>act(s,opt(s,kind,pred).id);
function actualAnswers(c){
 const byId=new Map(c.schedule.map(r=>[r.personId,r.locations]));const g=c.goal;
 if(g.kind==='meeting'){const a=byId.get(g.personIds[0]),b=byId.get(g.personIds[1]);return a.flatMap((x,i)=>x===b[i]?[{locationId:x,timeId:String(i+1)}]:[]);}
 if(g.kind==='transition')return c.schedule.flatMap(r=>r.locations.flatMap((loc,i)=>i>0&&loc===g.toLocationId&&r.locations[i-1]===g.fromLocationId?[{personId:r.personId,timeId:String(i+1)}]:[]));
 return c.schedule.filter(r=>!r.locations.includes(g.locationId)).map(r=>({personId:r.personId,locationId:r.locations.at(-1)}));
}
function queryExpected(c,a){
 return a.axis==='time'?c.schedule.filter(x=>x.locations[Number(a.timeId)-1]===a.locationId).map(x=>x.personId):
 c.schedule.find(x=>x.personId===a.personId).locations.flatMap((l,i)=>l===a.locationId?[String(i+1)]:[]);
}
function checkProjection(s){
 for(const p of s.players){
  const v=view(s,p.id);assert.equal('schedule' in v,false);assert.equal('answer' in v,false);assert.equal('attempts' in v,false);assert.equal('draft' in v,false);
  assert.equal(v.privateClues.length,p.queries);assert.ok(v.privateClues.every(q=>q.seatId===p.id));
  assert.ok(v.publicClues.every(q=>!('hintTimeId' in q)&&!('hintPersonId' in q)&&!('text' in q)));
  assert.ok(v.players.every(q=>!('privateClues' in q)&&!('asked' in q)));assert.equal(v.queriesLeft,72-p.queries);
  if(s.draft?.seatId!==p.id)assert.equal(v.draftAccusation,null);
  if(p.id!==s.turnSeatId||p.out)assert.deepEqual(choices(s,p.id),[]);
 }
}
test('3 unique original goals, public known starts, ring movement through all six periods',()=>{
 assert.equal(cases.length,3);assert.equal(new Set(cases.map(c=>c.id)).size,3);
 for(let i=0;i<3;i++){
  const c=cases[i];assert.ok(c.premise&&c.question&&c.ending);assert.equal(c.people.length,6);assert.equal(c.locations.length,6);
  for(const l of c.locations){assert.equal(l.adjacent.length,2);assert.ok(l.adjacent.every(id=>c.locations.find(r=>r.id===id).adjacent.includes(l.id)));}
  for(const r of c.schedule){
   assert.equal(r.locations.length,6);assert.equal(r.locations[0],c.people.find(p=>p.id===r.personId).startLocationId);assert.equal(routesFrom(r.locations[0],c.locations).length,32);
   for(let t=1;t<6;t++)assert.ok(c.locations.find(l=>l.id===r.locations[t-1]).adjacent.includes(r.locations[t]));
  }
  assert.deepEqual(actualAnswers(c),[c.answer]);const s=start(1,i);assert.notEqual(analyzeVisible(view(s,'s0')).status,'unique');
  assert.ok(hypotheses(view(s,'s0')).some(a=>sameAnswer(a,c.answer)));
 }
});
test('both query types yield correct public counts and seat-only fixed private hints; same seat duplicate rejected',()=>{
 let s=start(2,0);const c=cases[0],a=opt(s,'query-time',x=>x.locationId==='l2'&&x.timeId==='6');
 const prior=JSON.stringify(s);assert.throws(()=>apply(s,'s1',{id:a.id}));assert.throws(()=>act(s,{id:a.id,count:99}));assert.equal(JSON.stringify(s),prior);
 const exp=queryExpected(c,a);assert.ok(exp.length>1);s=act(s,a.id);
 assert.equal(view(s,'s1').publicClues[0].count,exp.length);assert.equal(view(s,'s1').privateClues.length,0);assert.equal(view(s,'s0').privateClues[0].hintPersonId,exp[0]);
 s=act(s,a.id);assert.equal(s.players[1].privateClues[0].hintPersonId,exp[0]);assert.equal(s.publicClues.length,2);assert.throws(()=>act(s,a.id));
 const per=opt(s,'query-person',x=>x.locationId==='l2'&&x.personId==='p1'),visits=queryExpected(c,per);s=act(s,per.id);
 assert.equal(view(s,'s0').privateClues.at(-1).hintTimeId,visits[0]);assert.equal(view(s,'s1').publicClues.at(-1).count,visits.length);assert.equal(view(s,'s1').privateClues.length,1);checkProjection(s);
});
test('zero clue has no private identity/time, old JSON load unchanged, unauthorized seat no private facts',()=>{
 let s=start(3,2);const c=cases[2],z=opt(s,'query-person',a=>queryExpected(c,a).length===0);
 s=act(s,z.id);const v=view(s,'s0');assert.equal(v.privateClues[0].count,0);assert.equal(v.privateClues[0].hintPersonId,null);assert.equal(v.privateClues[0].hintTimeId,null);
 assert.deepEqual(view(JSON.parse(JSON.stringify(s)),'s0'),v);checkProjection(s);assert.equal(view(s,'unauthenticated').privateClues.length,0);
});
test('private draft, cancel, incorrect complete guess eliminates; other seat then wins and reveals terminal data',()=>{
 let s=start(3,1);const bad=opt(s,'accuse',x=>!sameAnswer(x.answer,cases[1].answer));s=act(s,bad.id);
 assert.equal(s.phase,'accuse');assert.deepEqual(view(s,'s0').draftAccusation,bad.answer);assert.equal(view(s,'s1').draftAccusation,null);assert.equal(outcome(s),null);
 assert.throws(()=>apply(s,'s1',{id:'confirm-accuse'}));s=pick(s,'cancel-accuse');assert.equal(s.turnSeatId,'s0');assert.equal(s.attempts.length,0);
 s=act(s,bad.id);s=pick(s,'confirm-accuse');assert.equal(s.players[0].out,true);assert.equal(s.turnSeatId,'s1');assert.ok(!view(s,'s1').log.at(-1).includes('人物：'));
 assert.ok(!('attempts' in view(s,'s1')));assert.deepEqual(choices(s,'s0'),[]);
 s=pick(s,'query-time');s=pick(s,'query-person');assert.equal(s.turnSeatId,'s1');
 s=pick(s,'accuse',a=>sameAnswer(a.answer,cases[1].answer));s=pick(s,'confirm-accuse');
 assert.deepEqual(outcome(s).winners,['s1']);assert.equal(outcome(s).attempts.length,2);assert.equal(outcome(s).attempts[0].correct,false);
 assert.deepEqual(outcome(s).answer,cases[1].answer);assert.deepEqual(outcome(s).schedule,cases[1].schedule);
});
test('all wrong defeats whole table including solo; no false victory',()=>{
 for(const n of [1,2,3,4]){
  let s=start(n,2);const c=cases[2];for(let i=0;i<n;i++){s=pick(s,'accuse',a=>!sameAnswer(a.answer,c.answer));assert.equal(outcome(s),null);s=pick(s,'confirm-accuse');if(i<n-1)assert.equal(outcome(s),null);}
  const r=outcome(s);assert.equal(r.reason,'all-eliminated');assert.deepEqual(r.winners,[]);assert.ok(r.attempts.every(a=>!a.correct));checkProjection(s);
 }
});
test('all 72 combinations available for single player with no artificial cutoff; exact at exhaust; optional concede',()=>{
 for(let i=0;i<3;i++){
  const c=cases[i];let s=start(1,i);assert.equal(choices(s,'s0').filter(a=>a.kind.startsWith('query-')).length,72);assert.ok(!opt(s,'concede'));
  for(let q=0;q<72;q++){
   const a=choices(s,'s0').find(a=>a.kind.startsWith('query-'));assert.ok(a);const exp=queryExpected(c,a);s=act(s,a.id);
   assert.equal(s.players[0].queries,q+1);assert.equal(s.players[0].privateClues.at(-1).count,exp.length);assert.equal(outcome(s),null);assert.equal(view(s,'s0').queriesLeft,71-q);
  }
  assert.equal(choices(s,'s0').filter(a=>a.kind.startsWith('query-')).length,0);const analysis=analyzeVisible(view(s,'s0'));
  assert.equal(analysis.status,'unique');assert.deepEqual(analysis.answers,[c.answer]);s=pick(s,'concede');assert.equal(outcome(s).reason,'all-eliminated');assert.equal(outcome(s).attempts[0].conceded,true);
 }
});
test('sparse documented inquiries uniquely solve each goal; solver uses only visible facts; budget cap does not claim unique',()=>{
 const subset=[
 [['p1','l4'],['p1','l6'],['p3','l4'],['p3','l5']],
 [['p1','l3'],['p1','l4'],['p2','l3'],['p3','l3'],['p3','l4'],['p4','l4'],['p5','l3'],['p6','l4']],
 [['p1','l4'],['p3','l2'],['p4','l2'],['p5','l2'],['p6','l2']]
 ];
 for(let i=0;i<3;i++){
   let s=start(1,i);assert.notEqual(analyzeVisible(view(s,'s0'),{nodeLimit:0}).status,'unique');
   for(const [person,loc] of subset[i])s=pick(s,'query-person',a=>a.personId===person&&a.locationId===loc);
   const v=view(s,'s0'),r=analyzeVisible(v);assert.equal(r.status,'unique');assert.deepEqual(r.answers,[cases[i].answer]);
   const changed=structuredClone(v);changed.case={id:'unrelated',title:'different public metadata'};assert.deepEqual(analyzeVisible(changed).answers,r.answers);
   const selection=bot({view:changed,choices:choices(s,'s0'),rng:()=>0});assert.ok(selection.id.startsWith('accuse:'));
 }
});
test('tutorial uses real query; 48 complete bot solves across 1–4 seats, 3 cases, restored snapshots',()=>{
 let tutorial=start(1,2,'tutorial');const a=lesson(view(tutorial,'s0'),choices(tutorial,'s0')).targetId;
 assert.equal(choices(tutorial,'s0').find(x=>x.id===a).kind,'query-time');tutorial=act(tutorial,a);assert.equal(view(tutorial,'s0').privateClues.length,1);
 const totals={games:0,actions:0,queries:0,mostQueries:0};
 for(let n=1;n<=4;n++)for(let ci=0;ci<3;ci++)for(let seed=1;seed<=4;seed++){
  let s=start(n,ci,seed%2?'practice':'friends',seed);const c=cases[ci],r=rngOf(seed*101+n+ci*27);
  for(let i=0;i<300&&!outcome(s);i++){
   const id=s.turnSeatId,v=view(s,id),opts=choices(s,id);assert.ok(opts.length);const cmd=bot({view:v,choices:opts,rng:r});
   assert.ok(opts.some(a=>a.id===cmd.id));s=act(s,cmd);checkProjection(s);totals.actions++;if(i%7===4)s=JSON.parse(JSON.stringify(s));
  }
  const result=outcome(s);assert.ok(result);assert.equal(result.reason,'solved');assert.equal(result.winners.length,1);assert.deepEqual(result.answer,c.answer);
  assert.ok(result.attempts.every(a=>a.correct),'bot made an unproved guess');totals.games++;totals.queries+=s.players.reduce((n,p)=>n+p.queries,0);totals.mostQueries=Math.max(totals.mostQueries,...s.players.map(p=>p.queries));
 }
 console.log('Complete Kronologic cases:',JSON.stringify(totals));
});
test('seat bounds and illegal commands, no forged answer, wrong actor refused',()=>{
 assert.equal(meta.minSeats,1);assert.equal(meta.maxSeats,4);assert.throws(()=>start(0));assert.throws(()=>start(5));
 let s=start(2);assert.throws(()=>act(s,'query-time:l9:9'));assert.throws(()=>act(s,{id:'confirm-accuse',answer:cases[0].answer}));
 const stale=opt(s,'query-time');s=act(s,stale.id);assert.throws(()=>apply(s,'s0',{id:stale.id}));checkProjection(s);
});
