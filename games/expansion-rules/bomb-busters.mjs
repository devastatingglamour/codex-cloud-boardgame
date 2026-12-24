// Original family-friendly abstract tabletop category matching. No real-world equipment.
import {inferRacks} from './bomb-busters-inference.mjs';

export const meta=Object.freeze({slug:'bomb-busters',name:'炸弹克星',en:'Bomb Busters',version:'1.0.0',minSeats:2,maxSeats:5,defaultSeats:2});
const numeric=Array.from({length:6},(_,i)=>({id:'n'+(i+1),label:String(i+1),rank:i+1,number:i+1,shape:'number',
  color:['#435d80','#398780','#9c596e','#a17b36','#675da1','#548456'][i],count:4}));
const geometric=[{id:'amber',label:'琥珀◇',rank:7,shape:'diamond',color:'#b48232',count:4},{id:'violet',label:'紫○',rank:8,shape:'circle',color:'#845d9c',count:4}];
const task=(id,name,categories,mistakes,hints)=>({id,name,categories,totalTiles:categories.length*4,targetPairs:categories.length*2,mistakes,hints});
export const missions=Object.freeze([
 task('beginner','入门',numeric.slice(0,4),5,5),
 task('standard','标准',numeric,4,4),
 task('advanced','进阶',[...numeric,...geometric],3,4)
]);
const edition='非官方原创适配：借鉴排序板块、信息标记、合作同类配对与有限错误机会。三个原创抽象任务（并非官方66任务），仅使用数字和彩色图形，无现实装置、技术或操作指导。';
const copy=x=>structuredClone(x),mission=s=>missions.find(m=>m.id===s.missionId)||null;
const category=(m,id)=>m.categories.find(c=>c.id===id);
const player=(s,id)=>s.players.find(p=>p.id===id);
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>26)s.log.shift();};
const rand=(list,rng)=>{for(let i=list.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[list[i],list[j]]=[list[j],list[i]];}return list;};
export function setup({seats,options={},rng:_rng}){
  if(!Array.isArray(seats)||seats.length<2||seats.length>5||new Set(seats.map(p=>p.id)).size!==seats.length||seats.some(p=>typeof p.id!=='string'||!p.id))throw Error('需有2至5个独立席位');
  return {version:meta.version,kind:options.kind||'friends',phase:'mission',missionId:null,turnSeatId:seats[0].id,turnNumber:0,
    players:seats.map(({id,name,bot})=>({id,name:String(name||'搭档'),bot:!!bot,rack:[],initialDone:false})),
    pairs:[],mistakesLeft:0,hintsLeft:0,lastMove:null,endReason:null,log:['合作任务开始，请首席选择难度。']};
}
function deal(s,id,rng){
  const m=missions.find(m=>m.id===id);
  s.missionId=m.id;s.mistakesLeft=m.mistakes;s.hintsLeft=m.hints;
  const pile=rand(m.categories.flatMap(c=>Array(c.count).fill(c.id)),rng),n=s.players.length;
  for(let i=0;i<n;i++){
    const values=pile.filter((_,k)=>k%n===i).sort((a,b)=>category(m,a).rank-category(m,b).rank);
    s.players[i].rack=values.map((categoryId,j)=>({id:'slot-'+(i+1)+'-'+(j+1),index:j+1,categoryId,matched:false,revealed:false,marker:null}));
  }
  s.phase='initial-hints';s.turnSeatId=s.players[0].id;
  note(s,'已选择'+m.name+'任务：所有板块按公开类别顺序排列。每席先放置一个初始信息标记。');
}
function publicTile(s,p,t,viewer,m){
  const visible=p.id===viewer||t.revealed||t.matched||s.phase==='finished';
  const c=visible?category(m,t.categoryId):null;
  return {id:t.id,index:t.index,matched:t.matched,revealed:t.revealed,marker:t.marker,visible,
    ...(c?{categoryId:c.id,label:c.label,shape:c.shape,color:c.color,...(c.number!==undefined?{number:c.number}:{})}:{})};
}
export function view(s,seatId){
  const m=mission(s);
  return copy({me:seatId,mode:s.kind,phase:s.phase,turnSeatId:s.turnSeatId,turnNumber:s.turnNumber,missions,mission:m,
    players:s.players.map(p=>({id:p.id,name:p.name,bot:p.bot,initialDone:p.initialDone,remaining:p.rack.filter(t=>!t.matched).length,
      rack:p.rack.map(t=>publicTile(s,p,t,seatId,m))})),
    pairs:s.pairs,matches:s.pairs.length,targetPairs:m?.targetPairs||0,mistakesLeft:s.mistakesLeft,mistakesMax:m?.mistakes||0,
    hintsLeft:s.hintsLeft,hintsMax:m?.hints||0,lastMove:s.lastMove,log:s.log,edition});
}
function selfPairs(s,p,m){
  const result=[];
  for(const c of m.categories){
    const own=p.rack.filter(t=>!t.matched&&t.categoryId===c.id);
    const left=c.count-2*s.pairs.filter(p=>p.categoryId===c.id).length;
    if(own.length<2||own.length!==left)continue;
    for(let i=0;i<own.length;i++)for(let j=i+1;j<own.length;j++){
      const a=own[i],b=own[j];
      result.push(choose('self:'+a.id+':'+b.id,'本席配对 '+c.label+' · 第'+a.index+'槽与第'+b.index+'槽','self-match',
        {ownTileId:a.id,targetTileId:b.id,targetSeatId:p.id,categoryId:c.id}));
    }
  }
  return result;
}
export function choices(s,seatId){
  if(s.phase==='finished'||s.turnSeatId!==seatId)return [];
  const p=player(s,seatId);if(!p)return [];
  if(s.phase==='mission')return missions.map(m=>choose('mission:'+m.id,m.name+' · '+m.targetPairs+'组配对','choose-mission',{missionId:m.id}));
  const m=mission(s),own=p.rack.filter(t=>!t.matched),opts=[];
  if(s.phase==='initial-hints')return own.filter(t=>!t.revealed).map(t=>choose('initial:'+t.id,'初始信息标记 · '+category(m,t.categoryId).label+'（第'+t.index+'槽）','initial-hint',{tileId:t.id}));
  opts.push(...selfPairs(s,p,m));
  for(const t of own)for(const other of s.players.filter(q=>q.id!==p.id))for(const target of other.rack.filter(q=>!q.matched)){
    // A hidden target must stay legal regardless of its actual category.
    if(target.revealed&&target.categoryId!==t.categoryId)continue;
    const c=category(m,t.categoryId);
    opts.push(choose('match:'+t.id+':'+target.id,'尝试 '+c.label+' · '+other.name+' 第'+target.index+'槽','match',
      {ownTileId:t.id,targetSeatId:other.id,targetTileId:target.id,categoryId:c.id}));
  }
  if(s.hintsLeft>0)for(const t of own.filter(t=>!t.revealed)){
    opts.push(choose('hint:'+t.id,'信息标记 · '+category(m,t.categoryId).label+'（第'+t.index+'槽）','hint',{tileId:t.id}));
  }
  return opts;
}
function finish(s,reason){
  s.phase='finished';s.endReason=reason;s.turnSeatId=null;
  note(s,reason==='matched-all'?'全部板块配对成功，团队获胜。':'错误机会已耗尽，任务未完成。');
}
function advance(s){
  if(s.pairs.length===mission(s).targetPairs){finish(s,'matched-all');return;}
  if(s.mistakesLeft===0){finish(s,'mistakes-exhausted');return;}
  const old=s.players.findIndex(p=>p.id===s.turnSeatId);
  for(let i=1;i<=s.players.length;i++){
    const p=s.players[(old+i)%s.players.length];if(p.rack.some(t=>!t.matched)){s.turnSeatId=p.id;return;}
  }
  throw Error('抽象配对状态失衡');
}
export function apply(state,seatId,command,rng=Math.random){
  if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
  const a=choices(state,seatId).find(c=>c.id===command.id);if(!a)throw Error('该席位、板块或时机不可执行');
  const s=copy(state),p=player(s,seatId);s.turnNumber++;
  if(a.kind==='choose-mission'){deal(s,a.missionId,rng);return s;}
  const m=mission(s);
  if(a.kind==='initial-hint'||a.kind==='hint'){
    const t=p.rack.find(t=>t.id===a.tileId);t.revealed=true;t.marker=a.kind==='initial-hint'?'initial':'hint';
    if(a.kind==='initial-hint')p.initialDone=true;else s.hintsLeft--;
    s.lastMove={kind:a.kind,seatId:p.id,tileId:t.id,categoryId:t.categoryId};
    note(s,p.name+' 公开第'+t.index+'槽的'+category(m,t.categoryId).label+'信息标记。');
    if(a.kind==='initial-hint'){
      if(s.players.every(p=>p.initialDone)){s.phase='playing';s.turnSeatId=s.players[0].id;note(s,'初始信息标记已全部放好，开始合作配对。');}
      else{s.turnSeatId=s.players[(s.players.indexOf(p)+1)%s.players.length].id;}
    }else advance(s);
    return s;
  }
  const own=p.rack.find(t=>t.id===a.ownTileId),q=player(s,a.targetSeatId),target=q.rack.find(t=>t.id===a.targetTileId);
  if(own.categoryId===target.categoryId){
    for(const t of [own,target]){t.matched=true;t.revealed=true;t.marker='match';}
    const pair={categoryId:own.categoryId,tiles:[{seatId:p.id,tileId:own.id},{seatId:q.id,tileId:target.id}]};
    s.pairs.push(pair);s.lastMove={kind:a.kind,success:true,...pair};
    note(s,p.name+' 完成一组'+category(m,own.categoryId).label+'配对（两块公开）。');
  }else{
    // Failure reveals the chosen target and declared category only; the source position stays private.
    s.mistakesLeft--;target.revealed=true;target.marker='error';
    s.lastMove={kind:'match',success:false,actorSeatId:p.id,targetSeatId:q.id,targetTileId:target.id,
      claimedCategoryId:own.categoryId,targetCategoryId:target.categoryId,mistakesLeft:s.mistakesLeft};
    note(s,p.name+' 尝试'+category(m,own.categoryId).label+'配对未成功；'+q.name+'第'+target.index+'槽公开为'+category(m,target.categoryId).label+'。');
  }
  advance(s);return s;
}
export function outcome(s){
  if(s.phase!=='finished')return null;
  const m=mission(s),won=s.endReason==='matched-all';
  return {summary:won?'全部配对完成，团队获胜。':'错误机会耗尽，未完成全部配对。',winners:won?s.players.map(p=>p.id):[],reason:s.endReason,
    matches:s.pairs.length,targetPairs:m.targetPairs,mistakesLeft:s.mistakesLeft,hintsLeft:s.hintsLeft,
    players:s.players.map(p=>({seatId:p.id,name:p.name,remaining:p.rack.filter(t=>!t.matched).length}))};
}
function bestHint(v,opts){
  const p=v.players.find(p=>p.id===v.me),r=p.rack,mid=(r.length+1)/2,catmid=(v.mission.categories.length+1)/2;
  const ranks=new Map(v.mission.categories.map(c=>[c.id,c.rank]));
  return opts.filter(a=>['hint','initial-hint'].includes(a.kind)).map(a=>{
    const t=r.find(t=>t.id===a.tileId),visible=r.filter(t=>t.revealed||t.matched).map(t=>t.index);
    const distance=visible.length?Math.min(...visible.map(i=>Math.abs(i-t.index))):r.length/2-Math.abs(t.index-mid);
    return {a,weight:distance*1.7-Math.abs(ranks.get(t.categoryId)-catmid)*.25};
  }).sort((a,b)=>b.weight-a.weight)[0]?.a;
}
export function bot({view:v,choices:opts,rng=Math.random}){
  if(!opts.length)return null;
  if(v.phase==='mission')return {id:(opts.find(a=>a.missionId===(v.mode==='tutorial'?'beginner':'standard'))||opts[0]).id};
  if(v.phase==='initial-hints')return {id:(bestHint(v,opts)||opts[0]).id};
  const solo=opts.find(a=>a.kind==='self-match');if(solo)return {id:solo.id};
  const inference=inferRacks(v);
  const matches=opts.filter(a=>a.kind==='match').map(a=>({
    a,certainty:inference.tiles[a.targetTileId]?.certain===a.categoryId,
    weight:inference.tiles[a.targetTileId]?.weights?.[a.categoryId]||0
  }));
  const certain=matches.filter(x=>x.certainty);if(certain.length)return {id:certain[Math.floor(rng()*certain.length)].a.id};
  const hint=bestHint(v,opts);if(hint)return {id:hint.id};
  const ranked=matches.map(x=>({...x,weight:x.weight+rng()*.0001})).sort((a,b)=>b.weight-a.weight);
  return {id:(ranked[0]?.a||opts[0]).id};
}
export function lesson(v,opts){
  if(v.phase==='finished')return {title:'合作任务结算',text:'复盘公开的配对、信息标记与错误机会，看看哪些排序和类别计数可以帮助下一次判断。'};
  if(!opts.length)return {title:'观察公开信息',text:'每组板块保持固定排序位置。只有本人或已公开的板块可见类别；留意搭档提供的信息标记。'};
  if(v.phase==='mission'){const a=opts.find(x=>x.missionId==='beginner');return {title:'选择入门合作任务',text:'选择原创入门组。每类四块，使用抽象数字板块完成所有同类配对。',...(a?{targetId:a.id}:{})};}
  if(v.phase==='initial-hints'){const a=bestHint(v,opts);return {title:'放置初始信息标记',text:'从自己的排序架选择一块公开类别。这一初始标记不消耗共享的额外信息标记。',...(a?{targetId:a.id}:{})};}
  const solo=opts.find(a=>a.kind==='self-match');
  if(solo)return {title:'本席配对',text:'这类尚未配对的所有板块都在你手中，因此可以在自己架上选择两块同类板块配对。',targetId:solo.id};
  const other=v.players.flatMap(p=>p.id===v.me?[]:p.rack.filter(t=>t.revealed&&!t.matched));
  const certain=opts.find(a=>a.kind==='match'&&other.some(t=>t.id===a.targetTileId&&t.categoryId===a.categoryId));
  if(certain)return {title:'运用公开信息标记',text:'搭档已经公开了与你手中相同类别的板块。选择两块同类板块进行配对。',targetId:certain.id};
  if(v.hintsLeft>0)return {title:'共享额外信息',text:'结合固定排序、已经配走的数量与公开标记推断。若仍不确定，可以消耗一个额外信息标记来公开自己的某个槽位。'};
  return {title:'根据排序与总数推理',text:'每类总数为四块，已公开的匹配槽仍保持排序位置。排除不可能的类别后再尝试配对，错误会减少团队机会。'};
}
