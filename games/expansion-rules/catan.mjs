// CATAN-inspired original digital base-game adaptation: genuine graph placement,
// resource economy, concealed hands and development cards, and atomic trading.
import {RESOURCES,geometry,shuffled,zero,sum,vertexBy,edgeBy,tileBy,distanceClear,canRoad,hasRoad,longestRoad,pieces,harborRate,holder} from './catan-board.mjs';
import {chooseCatanMove,catanLesson} from './catan-bot.mjs';
export const meta=Object.freeze({slug:'catan',name:'卡坦岛',en:'CATAN',version:'1.0.0',minSeats:3,maxSeats:4,defaultSeats:3});
export const RESOURCE_NAMES=Object.freeze({wood:'木材',brick:'砖块',wool:'羊毛',grain:'谷物',ore:'矿石'});
export const DEV_NAMES=Object.freeze({knight:'骑士','road-building':'道路建设','year-of-plenty':'丰收',monopoly:'垄断','victory-point':'胜利点'});
export const COSTS=Object.freeze({road:{wood:1,brick:1},settlement:{wood:1,brick:1,wool:1,grain:1},city:{ore:3,grain:2},development:{ore:1,grain:1,wool:1}});
const devTypes=['knight','road-building','year-of-plenty','monopoly','victory-point'].flatMap((x,i)=>Array([14,2,2,2,5][i]).fill(x));
const edition='非官方原创适配：基础3–4人、19六角地图、定居点/城市与道路、骰子生产、强盗、玩家贸易及海港、发展卡和10胜利点规则。地图和界面为原创，采用种子均衡随机地图（教学使用固定地图），线上交易采用发起-回应-指定成交的有限动作，不含官方扩展。';
const copy=x=>structuredClone(x),pOf=(s,id)=>s.players.find(p=>p.id===id);
const select=(id,label,kind,f={})=>({id,label,kind,...f});
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>48)s.log.shift();};
const afford=(p,v)=>Object.entries(v).every(([r,n])=>p.resources[r]>=n);
function pay(s,p,v){if(!afford(p,v))throw Error('资源不足');for(const [r,n] of Object.entries(v)){p.resources[r]-=n;s.bank[r]+=n;}}
function collect(s,p,r,n){const count=Math.min(n,s.bank[r]);p.resources[r]+=count;s.bank[r]-=count;return count;}
function exchange(a,b,give,want){
 if(!afford(a,give)||!afford(b,want))throw Error('交易资源不足');
 for(const r of RESOURCES){a.resources[r]+=want[r]-give[r];b.resources[r]+=give[r]-want[r];}
}
const numVP=p=>p.development.filter(x=>x.type==='victory-point').length;
function buildings(s,p,type){return s.vertices.filter(v=>v.building?.seatId===p.id&&v.building.type===type).length;}
const publicScore=(s,p)=>buildings(s,p,'settlement')+2*buildings(s,p,'city')+(s.longestRoadHolder===p.id?2:0)+(s.largestArmyHolder===p.id?2:0);
const score=(s,p)=>publicScore(s,p)+numVP(p);
function recalc(s){
 for(const p of s.players)p.roadLength=longestRoad(s,p.id);
 const road=holder(s.longestRoadHolder,s.players.map(p=>({id:p.id,count:p.roadLength})),5),
  army=holder(s.largestArmyHolder,s.players.map(p=>({id:p.id,count:p.knights})),3);
 if(s.longestRoadHolder!==road){s.longestRoadHolder=road;note(s,road?pOf(s,road).name+' 获得最长道路称号（+2分）。':'最长道路称号暂时无人持有。');}
 if(s.largestArmyHolder!==army){s.largestArmyHolder=army;note(s,army?pOf(s,army).name+' 获得最大军队称号（+2分）。':'最大军队称号暂时无人持有。');}
}
function maybeWin(s){
 if(!['roll','action','road-building'].includes(s.phase))return false;
 const p=pOf(s,s.turnSeatId);if(!p||score(s,p)<10)return false;
 s.winnerId=p.id;s.phase='finished';s.turnSeatId=null;s.revealedVictoryPoints=p.development.filter(x=>x.type==='victory-point').map(x=>({...x}));
 s.tradeDraft=null;s.offer=null;s.devPending=null;s.resumePhase=null;s.robberReason=null;
 note(s,p.name+' 在自己的回合达到'+score(s,p)+'胜利点，赢得本局。');return true;
}
export function setup({seats,options={},rng=Math.random}){
 if(!Array.isArray(seats)||seats.length<3||seats.length>4||seats.some(p=>!p.id)||new Set(seats.map(p=>p.id)).size!==seats.length)throw Error('卡坦岛须有3至4位不同玩家');
 const board=geometry({random:options.map==='random'||(options.map!=='fixed'&&options.kind!=='tutorial'),rng});
 const ids=seats.map(s=>s.id),types=shuffled([...devTypes],rng),
 developmentDeck=types.map((type,i)=>({id:'dev-'+(i+1),type}));
 const s={...board,mode:options.kind||'friends',players:seats.map(p=>({id:p.id,name:p.name,bot:!!p.bot,resources:zero(),development:[],knights:0,roadLength:0})),
  bank:Object.fromEntries(RESOURCES.map(r=>[r,19])),developmentDeck,playedDevelopments:[],
  robberTileId:board.tiles.find(t=>t.type==='desert').id,phase:'initial-settlement',turnSeatId:ids[0],initialOrder:ids.concat([...ids].reverse()),
  initialIndex:0,setupVertexId:null,round:0,turn:0,dice:null,lastProduction:null,lastSteal:null,lastTrade:null,
  longestRoadHolder:null,largestArmyHolder:null,playedDevelopment:false,devPending:null,robberReason:null,resumePhase:null,
  discardDrafts:{},discardBank:null,tradeDraft:null,offer:null,offerSeq:0,tradeAttempts:0,winnerId:null,revealedVictoryPoints:[],log:[]};
 note(s,'蛇形初建：依次免费放置一座定居点和一条相邻道路，第二次逆序并领取相邻资源。');
 return s;
}
function cardAllowed(s,p,c){
 if(p.id!==s.turnSeatId||!['roll','action'].includes(s.phase)||s.playedDevelopment||c.type==='victory-point'||c.boughtTurn>=s.turn)return false;
 if(c.type==='road-building')return pieces(s,p.id).roads>0&&s.edges.some(e=>canRoad(s,p.id,e));
 if(c.type==='year-of-plenty')return sum(s.bank)>0;
 return true;
}
function viewP(s,p,id){
 const pc=pieces(s,p.id),publicPoints=publicScore(s,p);
 return {id:p.id,name:p.name,bot:p.bot,resourceCount:sum(p.resources),developmentCount:p.development.length,knights:p.knights,roadLength:p.roadLength,
  roads:15-pc.roads,settlements:5-pc.settlements,cities:4-pc.cities,pieces:pc,publicScore:publicPoints,score:p.id===id||p.id===s.winnerId?score(s,p):publicPoints,
  harborRates:Object.fromEntries(RESOURCES.map(r=>[r,harborRate(s,p.id,r)])),
  ...(p.id===id?{resources:p.resources,development:p.development.map(c=>({...c,playable:cardAllowed(s,p,c)}))}:{}),
  ...(p.id===s.winnerId?{revealedVictoryPoints:numVP(p)}:{})};
}
export function view(s,id){
 const p=pOf(s,id),lastSteal=s.lastSteal?{from:s.lastSteal.from,to:s.lastSteal.to,turn:s.lastSteal.turn,
  ...(id===s.lastSteal.from||id===s.lastSteal.to?{resource:s.lastSteal.resource}:{})}:null;
 const d=s.discardDrafts[id],ownDiscard=d&&!d.confirmed?{target:d.target,counts:d.counts}:null;
 return copy({me:id,mode:s.mode,mapType:s.mapType,phase:s.phase,turnSeatId:s.turnSeatId,currentSeatId:s.turnSeatId,round:s.round,turn:s.turn,
  initialIndex:s.initialIndex,initialOrder:s.initialOrder,setupVertexId:s.setupVertexId,dice:s.dice,lastProduction:s.lastProduction,
  tiles:s.tiles,vertices:s.vertices,edges:s.edges,ports:s.ports,robberTileId:s.robberTileId,robberReason:s.robberReason,
  players:s.players.map(p=>viewP(s,p,id)),bank:s.phase==='discard'?s.discardBank||s.bank:s.bank,
  ownResources:p?.resources||zero(),ownDevelopment:p?.development.map(c=>({...c,playable:cardAllowed(s,p,c)}))||[],
  developmentSupplyCount:s.developmentDeck.length,playedDevelopments:s.playedDevelopments,playedDevelopment:s.playedDevelopment,
  longestRoadHolder:s.longestRoadHolder,largestArmyHolder:s.largestArmyHolder,devPending:s.devPending?{type:s.devPending.type,remaining:s.devPending.remaining}:null,
  discardDraft:ownDiscard,discardPending:Object.entries(s.discardDrafts).map(([seatId,x])=>({seatId,target:x.target,confirmed:x.confirmed})),
  tradeDraft:id===s.turnSeatId?s.tradeDraft:null,offer:s.offer,tradeAttempts:s.tradeAttempts,
  lastSteal,lastTrade:s.lastTrade,revealedVictoryPoints:s.revealedVictoryPoints,winnerId:s.winnerId,
  resourceNames:RESOURCE_NAMES,developmentNames:DEV_NAMES,costs:COSTS,edition,log:s.log});
}
function vectorChoices(kind,pre,vec,plus,fields={}){
 const out=[];
 for(const r of RESOURCES){
  if(plus(r))out.push(select(pre+':'+r+':1','增加 '+RESOURCE_NAMES[r],kind,{...fields,resource:r,delta:1}));
  if(vec[r]>0)out.push(select(pre+':'+r+':-1','减少 '+RESOURCE_NAMES[r],kind,{...fields,resource:r,delta:-1}));
 }
 return out;
}
function moveChoices(s,p){
 const id=p.id,pc=pieces(s,id),out=[];
 if(pc.roads&&afford(p,COSTS.road))for(const e of s.edges)if(canRoad(s,id,e))out.push(select('road:'+e.id,'建造道路','buildRoad',{edgeId:e.id,free:false,cost:COSTS.road}));
 if(pc.settlements&&afford(p,COSTS.settlement))for(const v of s.vertices)
  if(distanceClear(s,v)&&hasRoad(s,id,v))out.push(select('settlement:'+v.id,'建造定居点','buildSettlement',{vertexId:v.id,free:false,cost:COSTS.settlement}));
 if(pc.cities&&afford(p,COSTS.city))for(const v of s.vertices)
  if(v.building?.seatId===id&&v.building.type==='settlement')out.push(select('city:'+v.id,'升级城市','buildCity',{vertexId:v.id,cost:COSTS.city}));
 if(s.developmentDeck.length&&afford(p,COSTS.development))out.push(select('buy-development','购买发展卡','buyDevelopment',{cost:COSTS.development}));
 for(const give of RESOURCES){const rate=harborRate(s,id,give);
  if(p.resources[give]>=rate)for(const want of RESOURCES)if(want!==give&&s.bank[want]>0)
   out.push(select('maritime:'+give+':'+want,'海贸 '+rate+RESOURCE_NAMES[give]+'换1'+RESOURCE_NAMES[want],'maritimeTrade',{give,want,rate}));
 }
 out.push(select('trade:start','新建玩家交易提议','startTrade'));
 out.push(select('end-turn','结束回合','endTurn'));return out;
}
function devChoices(s,p){
 return p.development.filter(c=>cardAllowed(s,p,c)).map(c=>select('play:'+c.id,'使用发展卡 · '+DEV_NAMES[c.type],'playDevelopment',{cardId:c.id,type:c.type}));
}
function victims(s,id){
 const t=tileBy(s,s.robberTileId);return [...new Set(t.vertexIds.map(vid=>vertexBy(s,vid).building?.seatId).filter(other=>other&&other!==id))]
  .filter(other=>sum(pOf(s,other).resources)>0);
}
function validOffer(p,d){
 return sum(d.give)>0&&sum(d.want)>0&&afford(p,d.give)&&RESOURCES.every(r=>!(d.give[r]&&d.want[r])&&d.want[r]<=19&&Number.isInteger(d.give[r])&&Number.isInteger(d.want[r])&&d.give[r]>=0&&d.want[r]>=0);
}
export function choices(s,id){
 const p=pOf(s,id);if(!p||s.phase==='finished')return [];
 if(s.phase==='discard'){
  const d=s.discardDrafts[id];if(!d||d.confirmed)return [];
  const out=vectorChoices('discardAdjust','discard',d.counts,r=>d.counts[r]<p.resources[r]&&sum(d.counts)<d.target);
  if(sum(d.counts)===d.target)out.push(select('discard:confirm','确认弃掉 '+d.target+' 张资源','confirmDiscard'));
  return out;
 }
 if(s.phase==='trade-response'){
  const o=s.offer;if(id===o.from){
   const out=[select('trade:cancel:'+o.id,'取消此交易提议','cancelTrade',{offerId:o.id})];
   for(const r of o.responses)if(r.status==='accepted'&&afford(p,o.give)&&afford(pOf(s,r.seatId),o.want))
    out.push(select('trade:confirm:'+o.id+':'+r.seatId,'确认与 '+pOf(s,r.seatId).name+' 成交','confirmTrade',{offerId:o.id,targetSeatId:r.seatId}));
   return out;
  }
  const response=o.responses.find(r=>r.seatId===id);if(!response||response.status!=='pending')return [];
  const out=[select('trade:reject:'+o.id,'拒绝提议','rejectTrade',{offerId:o.id})];
  if(afford(p,o.want))out.push(select('trade:accept:'+o.id,'接受提议','acceptTrade',{offerId:o.id}));
  return out;
 }
 if(s.turnSeatId!==id)return [];
 switch(s.phase){
  case 'initial-settlement':return s.vertices.filter(v=>distanceClear(s,v)).map(v=>select('initial-settlement:'+v.id,'初始免费定居点','buildSettlement',{vertexId:v.id,free:true}));
  case 'initial-road':return vertexBy(s,s.setupVertexId).edgeIds.map(eid=>edgeBy(s,eid)).filter(e=>!e.road).map(e=>select('initial-road:'+e.id,'初始免费道路','buildRoad',{edgeId:e.id,free:true}));
  case 'roll':return [select('roll','掷两枚骰子','roll'),...devChoices(s,p)];
  case 'robber':return s.tiles.filter(t=>t.id!==s.robberTileId).map(t=>select('robber:'+t.id,'移动强盗 · '+(RESOURCE_NAMES[t.type]||'沙漠')+(t.number?' '+t.number:''),'moveRobber',{tileId:t.id}));
  case 'steal':return victims(s,id).map(other=>select('steal:'+other,'从 '+pOf(s,other).name+' 随机取1张资源','steal',{targetSeatId:other}));
  case 'action':return [...moveChoices(s,p),...devChoices(s,p)];
  case 'trade-draft':{
   const d=s.tradeDraft,out=[
    ...vectorChoices('tradeAdjust','trade:give',d.give,r=>d.give[r]<p.resources[r]&&!d.want[r],{side:'give'}),
    ...vectorChoices('tradeAdjust','trade:want',d.want,r=>d.want[r]<19&&!d.give[r],{side:'want'}),
    select('trade:cancel-draft','取消草拟交易','cancelTrade')];
   if(validOffer(p,d))out.push(select('trade:send','发布公开交易提议','sendTrade'));return out;
  }
  case 'road-building':return s.edges.filter(e=>canRoad(s,id,e)).map(e=>select('free-road:'+e.id,'发展卡免费道路','buildRoad',{edgeId:e.id,free:true}));
  case 'year-of-plenty':return RESOURCES.filter(r=>s.bank[r]>0).map(r=>select('plenty:'+r,'丰收领取1'+RESOURCE_NAMES[r],'selectResource',{resource:r}));
  case 'monopoly':return RESOURCES.map(r=>select('monopoly:'+r,'垄断'+RESOURCE_NAMES[r],'selectResource',{resource:r}));
  default:return [];
 }
}
function beginTurn(s,id){
 s.turnSeatId=id;s.phase='roll';s.turn++;s.dice=null;s.lastProduction=null;s.playedDevelopment=false;s.devPending=null;s.resumePhase=null;
 s.robberReason=null;s.tradeDraft=null;s.offer=null;s.tradeAttempts=0;
 note(s,'轮到 '+pOf(s,id).name+'，掷骰后进入贸易与建造。');maybeWin(s);
}
function setInitial(s,p,v){
 v.building={seatId:p.id,type:'settlement'};s.setupVertexId=v.id;s.phase='initial-road';
 if(s.initialIndex>=s.players.length){const got=zero();
  for(const tid of v.tileIds){const t=tileBy(s,tid);if(t.type!=='desert')got[t.type]+=collect(s,p,t.type,1);}
  note(s,p.name+' 第二次定居，领取相邻生产地资源共'+sum(got)+'张。');
 }
}
function endInitial(s){
 s.initialIndex++;s.setupVertexId=null;
 if(s.initialIndex===s.initialOrder.length){s.round=1;beginTurn(s,s.players[0].id);}
 else{s.turnSeatId=s.initialOrder[s.initialIndex];s.phase='initial-settlement';}
}
function production(s,n){
 const demand=Object.fromEntries(s.players.map(p=>[p.id,zero()]));
 for(const t of s.tiles)if(t.number===n&&t.id!==s.robberTileId)for(const vid of t.vertexIds){
  const b=vertexBy(s,vid).building;if(b)demand[b.seatId][t.type]+=b.type==='city'?2:1;
 }
 const received=Object.fromEntries(s.players.map(p=>[p.id,zero()])),shortages=[];
 for(const r of RESOURCES){
  const request=s.players.filter(p=>demand[p.id][r]>0),total=request.reduce((n,p)=>n+demand[p.id][r],0);
  if(total>s.bank[r]){shortages.push(r);if(request.length>1)continue;}
  for(const p of request)received[p.id][r]=collect(s,p,r,demand[p.id][r]);
 }
 s.lastProduction={roll:n,received,shortages};
 note(s,'掷出'+n+'，发放资源'+Object.values(received).reduce((n,v)=>n+sum(v),0)+'张'+(shortages.length?'，部分资源供应不足。':'。'));
}
function resolveSeven(s){
 s.discardBank={...s.bank};s.discardDrafts={};
 for(const p of s.players)if(sum(p.resources)>7)s.discardDrafts[p.id]={target:Math.floor(sum(p.resources)/2),counts:zero(),confirmed:false};
 s.robberReason='seven';s.resumePhase='action';s.phase=Object.keys(s.discardDrafts).length?'discard':'robber';
 if(s.phase==='robber')s.discardBank=null;
 note(s,'掷出7：手牌超过7张的玩家须弃半（向下取整），之后当前席移动强盗。');
}
function resume(s){
 s.phase=s.resumePhase||'action';s.resumePhase=null;s.robberReason=null;s.devPending=null;maybeWin(s);
}
function playDev(s,p,a){
 const index=p.development.findIndex(c=>c.id===a.cardId),[c]=p.development.splice(index,1);
 s.playedDevelopments.push({...c,seatId:p.id,playedTurn:s.turn});s.playedDevelopment=true;s.resumePhase=s.phase;
 note(s,p.name+' 使用'+DEV_NAMES[c.type]+'发展卡。');
 if(c.type==='knight'){p.knights++;recalc(s);if(maybeWin(s))return;s.robberReason='knight';s.phase='robber';}
 else if(c.type==='road-building'){s.devPending={type:c.type,remaining:2};s.phase='road-building';}
 else if(c.type==='year-of-plenty'){s.devPending={type:c.type,remaining:2};s.phase='year-of-plenty';}
 else if(c.type==='monopoly'){s.devPending={type:c.type,remaining:1};s.phase='monopoly';}
}
export function apply(state,id,command,rng=Math.random){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
 const a=choices(state,id).find(c=>c.id===command.id);if(!a)throw Error('当前席位或阶段不可执行此操作');
 const s=copy(state),p=pOf(s,id);
 switch(a.kind){
  case 'buildSettlement':{
   const v=vertexBy(s,a.vertexId);
   if(s.phase==='initial-settlement')setInitial(s,p,v);
   else{pay(s,p,COSTS.settlement);v.building={seatId:id,type:'settlement'};note(s,p.name+' 建成定居点。');}
   recalc(s);break;
  }
  case 'buildRoad':{
   if(!a.free)pay(s,p,COSTS.road);edgeBy(s,a.edgeId).road=id;recalc(s);note(s,p.name+' 建造'+(a.free?'免费':'')+'道路。');
   if(s.phase==='initial-road')endInitial(s);
   else if(s.phase==='road-building'){
    s.devPending.remaining--;
    if(!s.devPending.remaining||!pieces(s,id).roads||!s.edges.some(e=>canRoad(s,id,e)))resume(s);
   }break;
  }
  case 'buildCity':pay(s,p,COSTS.city);vertexBy(s,a.vertexId).building.type='city';note(s,p.name+' 升级一座城市。');break;
  case 'roll':{
   const d1=1+Math.floor(rng()*6),d2=1+Math.floor(rng()*6);s.dice=[d1,d2];if(d1+d2===7)resolveSeven(s);
   else{s.phase='action';production(s,d1+d2);}break;
  }
  case 'discardAdjust':s.discardDrafts[id].counts[a.resource]+=a.delta;break;
  case 'confirmDiscard':{
   const d=s.discardDrafts[id];pay(s,p,d.counts);d.confirmed=true;d.counts=zero();
   note(s,p.name+' 已确认弃掉'+d.target+'张资源（种类不公开）。');
   if(Object.values(s.discardDrafts).every(x=>x.confirmed)){s.discardBank=null;s.discardDrafts={};s.phase='robber';}break;
  }
  case 'moveRobber':{
   s.robberTileId=a.tileId;const t=tileBy(s,a.tileId);note(s,p.name+' 移动强盗至'+(RESOURCE_NAMES[t.type]||'沙漠')+(t.number?'（'+t.number+'）':'')+'。');
   if(victims(s,id).length)s.phase='steal';else resume(s);break;
  }
  case 'steal':{
   const victim=pOf(s,a.targetSeatId);let k=Math.floor(rng()*sum(victim.resources)),resource=null;
   for(const r of RESOURCES){k-=victim.resources[r];if(k<0){resource=r;break;}}
   if(!resource)throw Error('资源抽取失败');
   victim.resources[resource]--;p.resources[resource]++;s.lastSteal={from:victim.id,to:p.id,resource,turn:s.turn};
   note(s,p.name+' 随机从 '+victim.name+' 取得1张资源（种类只对双方可见）。');resume(s);break;
  }
  case 'maritimeTrade':pay(s,p,{[a.give]:a.rate});collect(s,p,a.want,1);note(s,p.name+' 海贸 '+a.rate+RESOURCE_NAMES[a.give]+'换1'+RESOURCE_NAMES[a.want]+'。');break;
  case 'buyDevelopment':{
   pay(s,p,COSTS.development);p.development.push({...s.developmentDeck.shift(),boughtTurn:s.turn});
   note(s,p.name+' 购买一张隐藏发展卡。');break;
  }
  case 'playDevelopment':playDev(s,p,a);break;
  case 'selectResource':{
   const r=a.resource;
   if(s.phase==='year-of-plenty'){
    collect(s,p,r,1);s.devPending.remaining--;note(s,p.name+' 丰收领取1'+RESOURCE_NAMES[r]+'。');
    if(!s.devPending.remaining||!sum(s.bank))resume(s);
   }else{
    let count=0;for(const other of s.players)if(other.id!==p.id){count+=other.resources[r];other.resources[r]=0;}p.resources[r]+=count;
    note(s,p.name+' 垄断'+RESOURCE_NAMES[r]+'，从其他席共收取'+count+'张。');resume(s);
   }break;
  }
  case 'startTrade':s.phase='trade-draft';s.tradeDraft={give:zero(),want:zero()};s.tradeAttempts++;break;
  case 'tradeAdjust':s.tradeDraft[a.side][a.resource]+=a.delta;break;
  case 'sendTrade':{
   const d=s.tradeDraft;s.offer={id:'offer-'+(++s.offerSeq),from:id,give:d.give,want:d.want,
    responses:s.players.filter(other=>other.id!==id).map(other=>({seatId:other.id,status:'pending'}))};
   s.tradeDraft=null;s.phase='trade-response';note(s,p.name+' 发布玩家交易提议。');break;
  }
  case 'acceptTrade':case 'rejectTrade':{
   s.offer.responses.find(r=>r.seatId===id).status=a.kind==='acceptTrade'?'accepted':'rejected';
   note(s,p.name+(a.kind==='acceptTrade'?' 接受':' 拒绝')+'交易提议。');break;
  }
  case 'confirmTrade':{
   const o=s.offer,partner=pOf(s,a.targetSeatId);exchange(p,partner,o.give,o.want);
   s.lastTrade={id:o.id,from:id,to:partner.id,give:o.give,want:o.want};
   s.offer=null;s.tradeDraft=null;s.phase='action';note(s,p.name+' 与 '+partner.name+' 原子成交。');break;
  }
  case 'cancelTrade':s.offer=null;s.tradeDraft=null;s.phase='action';note(s,p.name+' 取消交易提议。');break;
  case 'endTurn':{
   const i=s.players.indexOf(p);if(i===s.players.length-1)s.round++;beginTurn(s,s.players[(i+1)%s.players.length].id);break;
  }
 }
 maybeWin(s);return s;
}
export function outcome(s){
 if(s.phase!=='finished')return null;
 const winner=pOf(s,s.winnerId);
 const scores=s.players.map(p=>({seatId:p.id,name:p.name,score:p.id===s.winnerId?score(s,p):publicScore(s,p),publicScore:publicScore(s,p),
  hiddenVictoryPoints:p.id===s.winnerId?numVP(p):null,revealed:p.id===s.winnerId,
  settlements:buildings(s,p,'settlement'),cities:buildings(s,p,'city'),longestRoad: s.longestRoadHolder===p.id?2:0,largestArmy:s.largestArmyHolder===p.id?2:0,roadLength:p.roadLength,knights:p.knights}))
  .sort((a,b)=>a.seatId===s.winnerId?-1:b.seatId===s.winnerId?1:b.score-a.score);
 return {summary:winner.name+' 在自己的回合达到'+score(s,winner)+'胜利点，赢得卡坦岛！',winnerId:s.winnerId,winners:[s.winnerId],
  reason:'ten-points',scores,turns:s.turn,rounds:s.round,revealedVictoryPoints:s.revealedVictoryPoints};
}
export function bot({view:v,choices:opts,rng=Math.random}){const a=chooseCatanMove(v,opts,rng);return a?{id:a.id}:null;}
export function lesson(v,opts){return catanLesson(v,opts);}

