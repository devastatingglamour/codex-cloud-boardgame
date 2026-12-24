// Private fictional investigation contents are server-only; never import from browser pages.
import {cases} from './perspectives-cases.mjs';

export const meta=Object.freeze({slug:'perspectives',name:'透视',en:'Perspectives',version:'1.0.0',minSeats:2,maxSeats:6,defaultSeats:4});
const copy=x=>structuredClone(x);
const select=(a,rng)=>a[Math.floor(rng()*a.length)];
const shuffle=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const arranged=(s,q)=>s.optionOrder[q.id].map(id=>q.options.find(o=>o.id===id));
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
const findCase=s=>cases.find(c=>c.id===s.caseId);
const findAct=s=>findCase(s).acts[s.act-1];
const captain=s=>s.players[(s.act-1)%s.players.length].id;
const player=(s,id)=>s.players.find(p=>p.id===id);
const note=(s,text)=>{s.log.push(text);if(s.log.length>24)s.log.shift();};
const edition='非官方原创适配：保留案件、四幕推进、私有线索卡、描述与共同讨论、回答问题和团队得分机制。原版第四幕公开前三幕线索综合推理；本版每幕使用新的原创线索卡，每幕2题、全案8分。队长、建议、就绪、答案确认均为线上流程适配，不是官方完整规则或原卡复刻。';
function current(s){return findAct(s).questions[s.questionIndex];}
function projection(obs){return {id:obs.id,text:obs.text,tag:obs.tag,value:obs.value};}
function distribute(a,players,offset){
  // Four hypotheses per question differ in two equally presented facts. Even a corroboration
  // card cannot give a recipient both independent facts that answer that question.
  const pairs=a.questions.map(q=>[...new Set(q.options.flatMap(o=>o.criteria.map(h=>h.tag)))]);
  const seatOrder=a.cards.map((_,i)=>players[(offset+i)%players.length].id);
  const assigned=Object.fromEntries(players.map(p=>[p.id,new Set()]));
  function allocate(remaining,i,owners){
    if(!remaining.length)return owners;
    const seat=seatOrder[i],known=assigned[seat];
    for(const card of remaining){
      const merged=new Set([...known,...card.observations.map(o=>o.tag)]);
      if(pairs.some(tags=>tags.every(t=>merged.has(t))))continue;
      assigned[seat]=merged;
      const attempt=allocate(remaining.filter(c=>c.id!==card.id),i+1,{...owners,[card.id]:seat});
      assigned[seat]=known;
      if(attempt)return attempt;
    }
    return null;
  }
  const result=allocate(a.cards,0,{});
  if(!result)throw Error('无法均衡分发互补证物');
  return result;
}
function dealing(s,rng){
  const a=findAct(s);
  // Rotate the recipient offset along with the first investigator each act.
  const seatCount=s.players.length,offset=(s.act-1)%seatCount;
  s.owners=distribute(a,s.players,offset);
  s.sharedIds=[];s.phase='share';s.turnSeatId=captain(s);s.questionIndex=0;
  s.optionOrder=Object.fromEntries(a.questions.map(q=>[q.id,shuffle(q.options.map(o=>o.id),rng)]));
  s.answers=a.questions.map(q=>({questionId:q.id,optionId:null,confirmed:false,suggestions:[]}));
  for(const p of s.players){p.ready=false;p.shareTurns=0;}
  note(s,'第'+s.act+'幕：'+a.title+'。线索卡已分发，请依次描述线索，完成后线上就绪。');
}
export function setup({seats,options={},rng=Math.random}){
  if(!Array.isArray(seats)||seats.length<2||seats.length>6||new Set(seats.map(x=>x.id)).size!==seats.length||
     seats.some(x=>typeof x.id!=='string'||!x.id))throw Error('请使用2到6个不同席位');
  const randomized=select(cases,rng);
  const s={version:meta.version,kind:options.kind||'friends',caseId:randomized.id,act:1,phase:'share',turnSeatId:null,
    players:seats.map(({id,name,bot})=>({id,name:String(name||'调查者'),bot:!!bot,ready:false,shareTurns:0})),owners:{},sharedIds:[],
    questionIndex:0,answers:[],completed:[],score:0,log:[]};
  dealing(s,rng);return s;
}
function sharedClues(s,a){
  const observed=new Set(s.sharedIds);
  return a.cards.flatMap(c=>c.observations.filter(o=>observed.has(o.id)).map(o=>({
    seatId:s.owners[c.id],cardId:c.id,observationId:o.id,text:o.text,tag:o.tag,value:o.value
  })));
}
function myCards(s,id,a){
  const published=new Set(s.sharedIds);
  return a.cards.filter(c=>s.owners[c.id]===id).map(c=>({id:c.id,title:c.title,kind:c.kind,scene:c.privateScene,
    ...(c.art?{art:c.art}:{}),observations:c.observations.map(o=>({...projection(o),shared:published.has(o.id)}))}));
}
function publicQuestions(s,a){
  return a.questions.map((q,i)=>{
    const answer=s.answers[i];
    return {id:q.id,prompt:q.prompt,
      options:arranged(s,q).map(o=>({id:o.id,text:o.text,criteria:o.criteria.map(f=>({tag:f.tag,value:f.value}))})),
      selectedOptionId:answer.optionId,confirmed:answer.confirmed,suggestions:answer.suggestions.map(x=>({...x}))};
  });
}
function answered(s){return s.completed.length*2+(s.phase==='review'||s.phase==='finished'?0:s.answers.filter(a=>a.confirmed).length);}
export function view(s,seatId){
  const c=findCase(s),a=findAct(s),shared=sharedClues(s,a),isFinished=s.phase==='finished';
  const own=myCards(s,seatId,a);
  return copy({me:seatId,mode:s.kind,case:{id:c.id,title:c.title,setting:c.premise,summary:c.premise},
    act:s.act,totalActs:4,actTitle:a.title,actIntro:a.intro,phase:s.phase,turnSeatId:s.turnSeatId,captainSeatId:captain(s),
    players:s.players.map(p=>({id:p.id,name:p.name,bot:p.bot,ready:p.ready,
      privateCount:a.cards.filter(c=>s.owners[c.id]===p.id).length,sharedCount:shared.filter(c=>c.seatId===p.id).length})),
    privateCards:own,shared,questions:publicQuestions(s,a),questionIndex:s.questionIndex,
    actResults:s.completed.map(x=>({act:x.act,points:x.points,possible:2})),
    progress:{score:s.score,possible:8,sharedCount:shared.length,answeredCount:answered(s)},
    edition,log:s.log,...(isFinished?{closing:'案件已完成。结案复盘可查看正确答案和相互印证的线索卡。'}:{})});
}
export function choices(s,seatId){
  if(s.phase==='finished'||s.turnSeatId!==seatId)return [];
  const a=findAct(s),p=player(s,seatId);
  if(!p)return [];
  if(s.phase==='share'){
    const out=myCards(s,seatId,a).flatMap(c=>c.observations.filter(o=>!o.shared).map(o=>
      choose('share:'+s.act+':'+o.id,'描述线索：'+o.text,'share',{cardId:c.id,observationId:o.id})));
    // Everyone has at least one chance to describe evidence or pass before they may explicitly ready.
    if(p.shareTurns>=1||!out.length)out.push(choose('ready:'+s.act,'讨论完毕 · 就绪','ready'));
    if(p.shareTurns===0)out.push(choose('pass:'+s.act,'暂不描述，稍后继续','pass'));
    return out;
  }
  if(s.phase==='review')return [choose('next-act:'+s.act,'继续下一幕','next-act')];
  const q=current(s);
  if(s.phase==='suggest'){
    return [...arranged(s,q).map(o=>choose('suggest:'+q.id+':'+o.id,'讨论建议：'+o.text,'suggest',{questionId:q.id,optionId:o.id})),
      choose('suggest-pass:'+q.id,'暂不提出建议','suggestion-pass',{questionId:q.id})];
  }
  if(s.phase==='answer'){
    return arranged(s,q).map(o=>choose('answer:'+q.id+':'+o.id,'回答：'+o.text,'answer',{questionId:q.id,optionId:o.id}));
  }
  if(s.phase==='confirm'){
    return [choose('confirm:'+q.id,'确认回答','confirm',{questionId:q.id,optionId:s.answers[s.questionIndex].optionId}),
      choose('change:'+q.id,'重新选择答案','change',{questionId:q.id})];
  }
  return [];
}
function rotateShare(s){
  const start=s.players.findIndex(p=>p.id===s.turnSeatId);
  for(let n=1;n<=s.players.length;n++){
    const p=s.players[(start+n)%s.players.length];if(!p.ready){s.turnSeatId=p.id;return;}
  }
  note(s,'所有调查者已完成线索讨论，开始回答本幕两个问题。');
  beginSuggestions(s);
}
function beginSuggestions(s){
  const i=s.players.findIndex(p=>p.id===captain(s));
  s.phase='suggest';s.turnSeatId=s.players[(i+1)%s.players.length].id;
}
function completeAnswer(s){
  const ans=s.answers[s.questionIndex];ans.confirmed=true;
  if(s.questionIndex+1<s.answers.length){s.questionIndex++;beginSuggestions(s);return;}
  const a=findAct(s),points=a.questions.filter((q,i)=>s.answers[i].optionId===q.correctOptionId).length;
  s.completed.push({act:s.act,points,answers:s.answers.map(x=>({optionId:x.optionId,suggestions:copy(x.suggestions)}))});
  s.score+=points;note(s,'第'+s.act+'幕两个问题均已确认，团队得分 '+points+'/2；正确答案留待结案复盘。');
  if(s.act===4){s.phase='finished';s.turnSeatId=null;note(s,'四幕案件调查结束。');}
  else{s.phase='review';s.turnSeatId=captain(s);}
}
export function apply(state,seatId,command,rng=Math.random){
  if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
  const selected=choices(state,seatId).find(a=>a.id===command.id);if(!selected)throw Error('时机或席位不允许该操作');
  const s=copy(state),p=player(s,seatId);
  switch(selected.kind){
    case 'share':{
      const c=findAct(s).cards.find(c=>c.id===selected.cardId);
      if(s.owners[c.id]!==p.id)throw Error('不是本席证据');
      s.sharedIds.push(selected.observationId);p.shareTurns++;
      note(s,p.name+' 描述了一条线索。');rotateShare(s);break;
    }
    case 'pass':p.shareTurns++;note(s,p.name+' 暂不描述线索。');rotateShare(s);break;
    case 'ready':p.ready=true;note(s,p.name+' 已完成线索讨论。');rotateShare(s);break;
    case 'suggest':case 'suggestion-pass':{
      const ans=s.answers[s.questionIndex];
      ans.suggestions.push({seatId:p.id,optionId:selected.optionId??null});
      note(s,p.name+' 已提交本题讨论建议。');
      const i=s.players.findIndex(p=>p.id===seatId),next=s.players[(i+1)%s.players.length].id;
      s.turnSeatId=next;if(next===captain(s))s.phase='answer';break;
    }
    case 'answer':
      s.answers[s.questionIndex].optionId=selected.optionId;s.phase='confirm';
      note(s,p.name+' 已选择答案，待确认。');break;
    case 'change':
      s.answers[s.questionIndex].optionId=null;s.phase='answer';break;
    case 'confirm':
      completeAnswer(s);break;
    case 'next-act':
      s.act++;dealing(s,rng);break;
  }
  return s;
}
export function outcome(s){
  if(s.phase!=='finished')return null;
  const c=findCase(s),full=s.score===8;
  const acts=c.acts.map((a,i)=>{
    const completed=s.completed[i];
    const observations=new Map(a.cards.flatMap(x=>x.observations.map(o=>[o.id,{cardId:x.id,title:x.title,text:o.text}])));
    return {act:i+1,title:a.title,points:completed.points,cards:a.cards.map(x=>({id:x.id,title:x.title,kind:x.kind,scene:x.privateScene,...(x.art?{art:x.art}:{}),observations:x.observations.map(o=>projection(o))})),
      questions:a.questions.map((q,j)=>({
        id:q.id,prompt:q.prompt,selectedOptionId:completed.answers[j].optionId,
        correctOptionId:q.correctOptionId,correct:completed.answers[j].optionId===q.correctOptionId,
        options:q.options.map(o=>({id:o.id,text:o.text})),explanation:q.explanation,
        evidence:q.evidenceIds.map(id=>observations.get(id))
      }))};
  });
  return copy({summary:(full?'案件推理全部正确。':'案件结案，部分推理尚有遗漏。')+' 团队得分 '+s.score+'/8。',winners:full?s.players.map(p=>p.id):[],
    score:s.score,possible:8,result:full?'solved':'partial',ending:c.ending,acts,
    scores:s.players.map(p=>({seatId:p.id,name:p.name,score:s.score,rank:1}))});
}
function observedFacts(v){
  // Only the authorized current seat's already-visible cards and publicly published summaries.
  return [...v.privateCards.flatMap(c=>c.observations),...v.shared].filter(o=>typeof o.tag==='string'&&typeof o.value==='string');
}
function bestHypothesis(v,q,rng){
  const facts=observedFacts(v),values=new Map();
  for(const f of facts){if(!values.has(f.tag))values.set(f.tag,new Set());values.get(f.tag).add(f.value);}
  const options=q.options.map(o=>{
    let agree=0,disagree=0;for(const h of o.criteria){
      if(!values.has(h.tag))continue;
      if(values.get(h.tag).has(h.value))agree++;else disagree++;
    }
    const endorsements=q.suggestions.filter(s=>s.optionId===o.id).length;
    return {id:o.id,agree,disagree,score:agree*12-disagree*50+endorsements*.8+(rng?.()||0)*.01};
  }).sort((a,b)=>b.score-a.score);
  return options[0];
}
export function bot({view:v,choices:opts,rng=Math.random}){
  if(!opts.length)return null;
  let a;
  if(v.phase==='share'){
    // Share one factual summary each pass; ready only when no unshared observation is left.
    const share=opts.filter(x=>x.kind==='share');
    a=share.length?select(share,rng):opts.find(x=>x.kind==='ready')||opts[0];
  }else if(v.phase==='suggest'||v.phase==='answer'){
    const q=v.questions[v.questionIndex],best=bestHypothesis(v,q,rng);
    if(v.phase==='suggest'&&(best.agree===0||best.disagree>0))a=opts.find(x=>x.kind==='suggestion-pass');
    else a=opts.find(x=>x.optionId===best.id);
  }else if(v.phase==='confirm')a=opts.find(x=>x.kind==='confirm');
  else a=opts[0];
  return {id:(a||opts[0]).id};
}
export function lesson(v,opts){
  if(v.phase==='finished')return {title:'结案复盘',text:'四幕案件调查结束。根据正确答案与线索卡逐题复盘，找出互证关系。'};
  if(!opts.length)return {title:'等待其他调查者',text:'只有轮到的席位能行动。未描述的私有线索卡不会展示给其他人，请关注讨论记录。'};
  let a,title,text;
  switch(v.phase){
    case 'share':
      a=opts.find(x=>x.kind==='share')||opts.find(x=>x.kind==='ready')||opts[0];
      title='描述一条你亲眼所见的线索';text='完整线索卡仅本人可见。选择一条观察来描述给全队，而不是展示整张线索卡。所有人完成讨论并就绪后开始回答问题。';break;
    case 'suggest':
      title='共同讨论本题';text='将自己的线索与其他调查者描述的事实交叉核对。线上建议供本幕队长参考，不会替队长确认答案。';break;
    case 'answer':
      title='回答本题';text='逐条比对本题选项与各席描述的线索，并参考共同讨论。线上由本幕队长选择答案，确认后才记录。';break;
    case 'confirm':
      title='确认前复核';text='核对答案是否覆盖不同线索卡所提供的事实。可重新选择；确认后本题不可更改。';break;
    default:
      title='一幕完成';text='现在只公布本幕团队得分。第四幕完结后统一进行结案复盘，展示答案、线索卡和推理解释。';a=opts[0];
  }
  // In the actual answer phases the coach gives a method, not the correct choice.
  return {title,text,...(a?{targetId:a.id}:{})};
}
