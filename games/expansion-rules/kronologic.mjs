// Independent, original digital adaptation. Hidden schedules are never projected before resolution.
import {cases} from './kronologic-cases.mjs';
import {hypotheses,sameAnswer,analyzeVisible,rankQueries} from './kronologic-solver.mjs';
export const meta=Object.freeze({slug:'kronologic',name:'时空神探',en:'Kronologic',version:'1.0.0',minSeats:1,maxSeats:4,defaultSeats:1});
const copy=x=>structuredClone(x);
const times=Array.from({length:6},(_,i)=>({id:String(i+1),label:'时段 '+(i+1)}));
const edition='非官方原创适配：借鉴六个时段的移动调查、地点与人物/时段打孔线索及先解者获胜机制。地图、人物、三个案件、公开前提、每席72组查询及终局复盘均为原创数字规则，不包含官方剧本、卡图或完整规则复刻。';
const publicRules=[
 '每名人物在时段1的地点已公开；随后每个时段必须移动至两个相邻地点中的一个，不可原地停留。',
 '地点+时段：公开该地该时人数，私下获得其中一位人物（0人则无私有身份）。',
 '地点+人物：公开六个时段到访次数，私下获得其中一个到访时段（0次则无私有时段）。',
 '每位调查员可以各查询一次同一组合；他人查过的组合仍可自己调查。同组合线索固定。',
 '轮到自己可以提交完整推理；只有两项都正确才获胜，错误即退场。完整72组用尽后可提交推理或放弃。'
];
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
const get=s=>cases.find(c=>c.id===s.caseId);
const turn=s=>s.players.find(p=>p.id===s.turnSeatId);
const isActive=(s,id)=>s.phase!=='finished'&&s.turnSeatId===id&&!turn(s)?.out;
const note=(s,text)=>{s.log.push(text);if(s.log.length>26)s.log.shift();};
const nameFor=(c,key,id)=>c[key].find(x=>x.id===id)?.name||id;
const keyOfHypothesis=a=>Object.keys(a).sort().map(k=>k+'='+a[k]).join(':');
function answerText(c,a){
  return [a.personId?'人物：'+nameFor(c,'people',a.personId):'',a.locationId?'地点：'+nameFor(c,'locations',a.locationId):'',
    a.timeId?'时段：'+a.timeId:''].filter(Boolean).join('；');
}
export function setup({seats,options={},rng=Math.random}){
  if(!Array.isArray(seats)||seats.length<1||seats.length>4||new Set(seats.map(x=>x.id)).size!==seats.length||
     seats.some(x=>typeof x.id!=='string'||!x.id))throw Error('请使用1至4个不同调查席位');
  const c=options.kind==='tutorial'?cases[0]:cases[Math.floor(rng()*cases.length)];
  return {version:meta.version,kind:options.kind||'friends',caseId:c.id,round:1,turnNumber:1,phase:'investigate',
    turnSeatId:seats[0].id,players:seats.map(({id,name,bot})=>({id,name:String(name||'调查员'),bot:!!bot,out:false,queries:0,asked:[],privateClues:[]})),
    publicClues:[],draft:null,attempts:[],winnerId:null,endReason:null,log:['调查开始。人物的时段1起点已经公开。']};
}
export function view(s,seatId){
  const c=get(s),p=s.players.find(p=>p.id===seatId);
  return copy({me:seatId,mode:s.kind,case:{id:c.id,title:c.title,premise:c.premise,question:c.question},goal:c.goal,
    round:s.round,turnNumber:s.turnNumber,turnSeatId:s.turnSeatId,phase:s.phase,people:c.people,locations:c.locations,times,
    publicRules,players:s.players.map(({id,name,bot,out,queries})=>({id,name,bot,out,queries})),
    publicClues:s.publicClues,privateClues:p?.privateClues||[],queriesLeft:p?72-p.queries:0,
    draftAccusation:s.draft?.seatId===seatId?s.draft.answer:null,log:s.log,edition});
}
function queryChoices(c,p){
  const out=[],seen=new Set(p.asked);
  for(const l of c.locations){
    for(const t of times){
      const queryId='time:'+l.id+':'+t.id;if(seen.has(queryId))continue;
      out.push(choose('query-'+queryId,l.name+' · '+t.label+'人数调查','query-time',{queryId,axis:'time',locationId:l.id,timeId:t.id}));
    }
    for(const person of c.people){
      const queryId='person:'+l.id+':'+person.id;if(seen.has(queryId))continue;
      out.push(choose('query-'+queryId,l.name+' · '+person.name+'到访调查','query-person',{queryId,axis:'person',locationId:l.id,personId:person.id}));
    }
  }
  return out;
}
export function choices(s,seatId){
  if(!isActive(s,seatId))return [];
  const c=get(s),p=turn(s);
  if(s.phase==='accuse')return [choose('confirm-accuse','确认推理（错误即退场）','confirm-accuse'),choose('cancel-accuse','取消推理，继续调查','cancel-accuse')];
  const out=queryChoices(c,p);
  for(const h of hypotheses({goal:c.goal,people:c.people,locations:c.locations,times}))out.push(
    choose('accuse:'+keyOfHypothesis(h),'提交推理：'+answerText(c,h),'accuse',{...h,answer:h}));
  if(!out.some(a=>a.kind.startsWith('query-')))out.push(choose('concede','放弃本案调查','concede'));
  return out;
}
function end(s,winnerId){
  s.winnerId=winnerId;s.endReason=winnerId?'solved':'all-eliminated';s.phase='finished';s.turnSeatId=null;s.draft=null;
  note(s,winnerId?'案件已解开，进入结案复盘。':'全体调查员退出调查，进入结案复盘。');
}
function advance(s){
  const old=s.players.findIndex(p=>p.id===s.turnSeatId);
  if(s.players.every(p=>p.out)){end(s,null);return;}
  for(let i=1;i<=s.players.length;i++){
    const next=(old+i)%s.players.length;
    if(!s.players[next].out){
      if(next<=old)s.round++;
      s.turnSeatId=s.players[next].id;s.turnNumber++;s.phase='investigate';s.draft=null;return;
    }
  }
}
function query(s,p,a){
  const c=get(s),common={queryId:a.queryId,axis:a.axis,seatId:p.id,round:s.round,turnNumber:s.turnNumber,locationId:a.locationId};
  const row=a.axis==='time'?c.schedule.filter(x=>x.locations[Number(a.timeId)-1]===a.locationId).map(x=>x.personId):
    c.schedule.find(x=>x.personId===a.personId).locations.flatMap((loc,i)=>loc===a.locationId?[String(i+1)]:[]);
  const datum=a.axis==='time'?{...common,timeId:a.timeId,count:row.length}:{...common,personId:a.personId,count:row.length};
  const hintPersonId=a.axis==='time'?(row[0]??null):null,hintTimeId=a.axis==='person'?(row[0]??null):null;
  const text=row.length===0?'没有额外的秘密线索。':a.axis==='time'?'其中一位人物：'+nameFor(c,'people',hintPersonId)+'。':'其中一个到访时段：'+hintTimeId+'。';
  s.publicClues.push(datum);p.privateClues.push({...datum,hintPersonId,hintTimeId,text});p.asked.push(a.queryId);p.queries++;
  const label=a.axis==='time'?'第'+a.timeId+'时段有 '+row.length+' 位人物':nameFor(c,'people',a.personId)+'共到访 '+row.length+' 次';
  note(s,p.name+' 调查'+nameFor(c,'locations',a.locationId)+'：'+label+'（公开线索）。');advance(s);
}
export function apply(state,seatId,command,_rng){
  if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
  const a=choices(state,seatId).find(x=>x.id===command.id);if(!a)throw Error('该席位、时机或组合不可执行');
  const s=copy(state),p=turn(s);
  if(a.kind==='query-time'||a.kind==='query-person')query(s,p,a);
  else if(a.kind==='accuse'){s.draft={seatId,answer:a.answer};s.phase='accuse';}
  else if(a.kind==='cancel-accuse'){s.draft=null;s.phase='investigate';}
  else if(a.kind==='concede'){
    p.out=true;s.attempts.push({seatId,answer:null,correct:false,conceded:true});
    note(s,p.name+' 已退出调查。');advance(s);
  }else if(a.kind==='confirm-accuse'){
    const h=s.draft.answer,correct=sameAnswer(h,get(s).answer);
    s.attempts.push({seatId,answer:h,correct});s.draft=null;
    if(correct){note(s,p.name+' 的完整推理正确。');end(s,seatId);}
    else{p.out=true;note(s,p.name+' 的推理未通过，退出调查；具体错误不公开。');advance(s);}
  }
  return s;
}
export function outcome(s){
  if(s.phase!=='finished')return null;
  const c=get(s),winner=s.players.find(p=>p.id===s.winnerId);
  const rating=winner?(winner.queries<=12?'精确调查':winner.queries<=24?'稳健调查':'完成调查'):null;
  return copy({summary:winner?winner.name+' 解开案件（查询 '+winner.queries+' 次）。':'本案未被解开。',winners:winner?[winner.id]:[],
    reason:s.endReason,answer:c.answer,schedule:c.schedule,ending:c.ending,attempts:s.attempts,rating,
    scores:s.players.map(p=>({seatId:p.id,name:p.name,queries:p.queries,out:p.out,rank:winner?(p.id===winner.id?1:2):null}))});
}
export function bot({view:v,choices:opts,rng=Math.random}){
  if(!opts.length)return null;
  if(v.phase==='accuse')return {id:opts.find(a=>a.kind==='confirm-accuse').id};
  const analysis=analyzeVisible(v);
  if(analysis.status==='unique'){
    const a=opts.find(a=>a.kind==='accuse'&&sameAnswer(a.answer,analysis.answers[0]));if(a)return {id:a.id};
  }
  const preferred=rankQueries(v,opts,analysis.domains,rng)[0]?.choice;
  if(preferred)return {id:preferred.id};
  const fallback=opts.find(a=>a.kind==='concede');
  return {id:(fallback||opts[0]).id};
}
export function lesson(v,opts){
  if(v.phase==='finished')return {title:'结案复盘',text:'根据完整行踪表、正确答案与已获得的线索复核推理，查询次数可作为再次挑战的参考。'};
  if(!opts.length)return {title:'观察公共线索',text:'其他调查员的统计对全员可见，但秘密身份或时段仅自己可见。'};
  if(v.phase==='accuse')return {title:'确认完整推理',text:'两个分量必须同时正确。错误将立即退场，确认前请回看自己的笔记。'};
  if(v.players.find(p=>p.id===v.me)?.queries===0){
    const first=v.locations.find(l=>v.people.some(p=>p.startLocationId===l.id));
    const a=opts.find(x=>x.kind==='query-time'&&x.locationId===first?.adjacent[0]&&x.timeId==='2')||opts.find(x=>x.kind==='query-time');
    return {title:'第一次时段调查',text:'选一个地点和第2时段，实际获得一条公共人数统计，以及仅自己可见的一位到访人物；与你已知的起点和相邻移动规则一起推理。',...(a?{targetId:a.id}:{})};
  }
  return {title:'拼接行踪线索',text:'将地点与人物/时段的统计结合起来，排除不可能的移动。你也可再次查询别人问过的组合，得到自己的秘密线索。确信两个答案后再提交推理。'};
}
