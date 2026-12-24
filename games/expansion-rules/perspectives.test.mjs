import test from 'node:test';
import assert from 'node:assert/strict';
import {meta,setup,view,choices,apply,bot,lesson,outcome} from './perspectives.mjs';
import {cases} from './perspectives-cases.mjs';
const rngOf=seed=>()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);
const start=(n=2,caseIndex=0,kind='friends',seed=1)=>{
  let first=true;const r=rngOf(seed);
  return setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'调查员'+i,bot:i>0})),options:{kind},rng:()=>{if(first){first=false;return (caseIndex+.25)/cases.length;}return r();}});
};
const act=(s,cmd,rng=()=>.4)=>apply(s,s.turnSeatId,typeof cmd==='string'?{id:cmd}:cmd,rng);
const opt=(s,kind,pred=()=>true)=>choices(s,s.turnSeatId).find(c=>c.kind===kind&&pred(c));
const pick=(s,kind,pred)=>act(s,opt(s,kind,pred).id);
const match=(q,facts)=>{
  const byTag=new Map(facts.map(x=>[x.tag,x.value]));
  return q.options.filter(o=>o.criteria.every(h=>!byTag.has(h.tag)||byTag.get(h.tag)===h.value));
};
function verifyDistribution(s){
  const c=cases.find(x=>x.id===s.caseId),a=c.acts[s.act-1];
  const all=s.players.flatMap(p=>view(s,p.id).privateCards.map(c=>c.id));
  assert.equal(all.length,6);assert.equal(new Set(all).size,6);
  for(const p of s.players){
    const v=view(s,p.id),own=v.privateCards.flatMap(c=>c.observations),json=JSON.stringify(v);
    assert.ok(v.privateCards.length>=1);
    for(const q of a.questions){
      const possible=match(q,own);assert.ok(possible.length>=2,'single-seat answer: '+s.caseId+'/'+s.act+'/'+p.id+'/'+q.id);
      assert.ok(possible.some(o=>o.id===q.correctOptionId));
    }
    assert.equal(json.includes('"correctOptionId"'),false);assert.equal(json.includes('"evidenceIds"'),false);
    for(const other of a.cards.filter(c=>s.owners[c.id]!==p.id))assert.equal(json.includes(JSON.stringify(other.privateScene)),false);
    for(const future of c.acts.slice(s.act))for(const card of future.cards)assert.equal(json.includes(JSON.stringify(card.privateScene)),false);
  }
}
test('3 original cases x4 acts x2 questions, 72 original private cards, balanced two-fact unique hypothesis',()=>{
  assert.equal(cases.length,3);assert.equal(new Set(cases.map(c=>c.id)).size,3);
  let art=0;
  for(const c of cases){
    assert.ok(c.title&&c.premise&&c.ending);assert.equal(c.acts.length,4);
    for(const a of c.acts){
      assert.equal(a.cards.length,6);assert.equal(a.questions.length,2);assert.equal(new Set(a.cards.map(c=>c.id)).size,6);
      const facts=a.cards.flatMap(c=>c.observations);assert.equal(new Set(facts.map(o=>o.id)).size,facts.length);
      for(const card of a.cards){assert.ok(card.title&&card.privateScene&&card.kind&&card.observations.length);if(card.art)art++;}
      for(const q of a.questions){
        const tags=q.options[0].criteria.map(f=>f.tag).sort();assert.equal(tags.length,2);assert.equal(new Set(tags).size,2);assert.equal(q.options.length,4);
        for(const o of q.options)assert.deepEqual(o.criteria.map(f=>f.tag).sort(),tags);
        for(const t of tags){
          const values=q.options.flatMap(o=>o.criteria.filter(f=>f.tag===t).map(f=>f.value));
          assert.equal(new Set(values).size,2);for(const value of new Set(values))assert.equal(values.filter(x=>x===value).length,2);
          const actual=facts.filter(f=>f.tag===t);assert.equal(new Set(actual.map(f=>f.value)).size,1);assert.equal(match(q,actual).length,2);
        }
        assert.deepEqual(match(q,facts).map(o=>o.id),[q.correctOptionId]);
        assert.ok(q.explanation);assert.ok(a.cards.filter(c=>c.observations.some(o=>q.evidenceIds.includes(o.id))).length>=2);
      }
    }
  }
  assert.equal(art,9);
});
test('seat limits, seeded arrangement, own view private and no future acts or correct answer fields',()=>{
  assert.equal(meta.slug,'perspectives');assert.throws(()=>start(1));assert.throws(()=>start(7));
  for(let c=0;c<3;c++)for(let n=2;n<=6;n++){
    const s=start(n,c);assert.deepEqual(s,start(n,c));assert.equal(s.phase,'share');assert.equal(outcome(s),null);verifyDistribution(s);
  }
});
test('explicit share, no whole-card leakage, wrong seat and forged answer/score rejected, repeat share rejected',()=>{
  let s=start(3);const v=view(s,'p0'),mine=v.privateCards[0],a=opt(s,'share',c=>c.cardId===mine.id);
  const stranger=view(s,'p1').privateCards[0].observations[0];const before=JSON.stringify(s);
  assert.throws(()=>act(s,'share:1:'+stranger.id));assert.throws(()=>apply(s,'p1',{id:a.id}));
  assert.throws(()=>act(s,{id:a.id,score:8}));assert.equal(JSON.stringify(s),before);assert.ok(!opt(s,'ready'));
  s=act(s,a.id);const other=view(s,'p1');assert.equal(other.shared.length,1);assert.equal(other.shared[0].observationId,a.observationId);
  assert.equal('scene' in other.shared[0],false);assert.equal(other.privateCards.some(c=>c.id===mine.id),false);
  s=pick(s,'pass');s=pick(s,'pass');assert.equal(s.turnSeatId,'p0');assert.throws(()=>act(s,a.id));
  for(let i=0;i<3;i++)s=pick(s,'ready');assert.equal(s.phase,'suggest');assert.equal(s.turnSeatId,'p1');
});
test('suggestions distinct; captain choose/change/confirm; other seat cannot answer; review reveals only aggregate',()=>{
  let s=start(3);while(s.phase==='share')s=pick(s,opt(s,'pass')?'pass':'ready');
  const q=cases[0].acts[0].questions[0],wrong=q.options.find(o=>o.id!==q.correctOptionId).id;
  s=pick(s,'suggest',a=>a.optionId===wrong);s=pick(s,'suggestion-pass');assert.equal(s.phase,'answer');assert.equal(s.turnSeatId,'p0');
  assert.equal(view(s,'p1').questions[0].suggestions.length,2);assert.throws(()=>apply(s,'p1',{id:opt(s,'answer').id}));
  s=pick(s,'answer',a=>a.optionId===wrong);assert.equal(s.phase,'confirm');assert.equal(s.score,0);assert.equal(view(s,'p2').questions[0].confirmed,false);
  s=pick(s,'change');assert.equal(s.answers[0].optionId,null);s=pick(s,'answer',a=>a.optionId===q.correctOptionId);s=pick(s,'confirm');
  assert.equal(s.questionIndex,1);assert.equal(s.score,0);assert.equal(s.answers[0].confirmed,true);
  while(s.phase==='suggest')s=pick(s,'suggestion-pass');
  s=pick(s,'answer',a=>a.optionId!==cases[0].acts[0].questions[1].correctOptionId);s=pick(s,'confirm');
  assert.equal(s.phase,'review');assert.equal(s.score,1);assert.equal(outcome(s),null);assert.ok(!JSON.stringify(view(s,'p1')).includes('"correctOptionId"'));
  s=pick(s,'next-act');assert.equal(s.act,2);assert.equal(s.turnSeatId,'p1');assert.equal(view(s,'p0').progress.answeredCount,2);assert.equal(view(s,'p0').shared.length,0);
});
test('30 complete investigations over 3 cases and 2–6 seats, authorized shared facts, guidance, refresh and perfect answers',()=>{
  const counters={matches:0,actions:0,shares:0,suggestions:0,confirms:0};
  for(let c=0;c<3;c++)for(let n=2;n<=6;n++)for(let seed=1;seed<=2;seed++){
    let s=start(n,c,seed===1?'tutorial':'practice',seed),prev=0;const r=rngOf(c*300+n*13+seed);
    for(let i=0;i<230&&!outcome(s);i++){
      if(s.act!==prev){verifyDistribution(s);prev=s.act;assert.equal(s.turnSeatId,'p'+((s.act-1)%n));}
      const id=s.turnSeatId,opts=choices(s,id),v=view(s,id);assert.ok(opts.length);assert.ok(s.players.filter(p=>p.id!==id).every(p=>choices(s,p.id).length===0));
      const hint=lesson(v,opts);if(hint.targetId)assert.ok(opts.some(o=>o.id===hint.targetId));
      const cmd=bot({view:v,choices:opts,rng:r}),a=opts.find(x=>x.id===cmd.id);assert.ok(a);
      if(a.kind==='share')counters.shares++;if(a.kind==='suggest')counters.suggestions++;if(a.kind==='confirm')counters.confirms++;
      s=act(s,cmd,r);counters.actions++;if(i%9===4)s=JSON.parse(JSON.stringify(s));
    }
    const result=outcome(s);assert.ok(result);assert.equal(result.score,8);assert.equal(result.acts.length,4);assert.equal(result.winners.length,n);
    assert.equal(view(s,'p0').progress.answeredCount,8);assert.ok(result.acts.every(a=>a.points===2&&a.cards.length===6));
    assert.ok(result.acts.flatMap(a=>a.questions).every(q=>q.correct&&q.evidence.length>=2&&q.explanation));assert.deepEqual(choices(s,'p0'),[]);counters.matches++;
  }
  console.log('Complete perspectives investigations:',JSON.stringify(counters));
});
test('all withheld clues and intentionally wrong answers complete honestly with 0/8, no premature answer',()=>{
  let s=start(6,2),i=0;
  while(!outcome(s)&&i++<230){
    const q=cases[2].acts[s.act-1].questions[s.questionIndex];
    switch(s.phase){
      case 'share':s=pick(s,opt(s,'pass')?'pass':'ready');break;
      case 'suggest':s=pick(s,'suggestion-pass');break;
      case 'answer':s=pick(s,'answer',x=>x.optionId!==q.correctOptionId);break;
      case 'confirm':s=pick(s,'confirm');break;
      case 'review':s=pick(s,'next-act');break;
    }
    if(!outcome(s)){assert.equal(JSON.stringify(view(s,s.turnSeatId)).includes('"correctOptionId"'),false);assert.equal(s.score,0);}
  }
  const result=outcome(s);assert.ok(result);assert.equal(result.result,'partial');assert.equal(result.score,0);assert.deepEqual(result.winners,[]);
  assert.equal(result.acts.flatMap(a=>a.questions).filter(q=>!q.correct).length,8);
});
test('bot follows only observed facts: when provided different facts it selects a different hypothesis, not the private solution',()=>{
  const s=start(2),v=view(s,'p0'),q=v.questions[0],alternative=q.options.find(o=>o.id!==cases[0].acts[0].questions[0].correctOptionId);
  v.phase='answer';v.questionIndex=0;v.privateCards=[];v.shared=alternative.criteria.map((h,i)=>({...h,text:'可见观察'+i}));
  const opts=q.options.map(o=>({id:'sample:'+o.id,optionId:o.id,kind:'answer'}));
  assert.equal(bot({view:v,choices:opts,rng:()=>0}).id,'sample:'+alternative.id);
});
