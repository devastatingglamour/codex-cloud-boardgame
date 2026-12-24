// Original Terraforming Mars digital teaching game with real generations,
// projects, resource accounting, hex placement and recursive global bonuses.
import {RESOURCES,RESOURCE_NAMES,TAG_NAMES,blank,PROJECTS,CARD_IDS,COMPANIES,cardById,companyById,STANDARDS,MILESTONES,AWARDS} from './terraforming-mars-data.mjs';
import {createMap,cellBy,neighbors,owns,full,legalCells,tagCounts,projectCost,payOptions,canPay,feasibleEffects,requirementsMet,milestoneEligible,awardStandings,scoreParts} from './terraforming-mars-board.mjs';
import {chooseMarsMove,marsLesson} from './terraforming-mars-bot.mjs';
export const meta=Object.freeze({slug:'terraforming-mars',name:'重塑火星',en:'Terraforming Mars',version:'1.0.0',minSeats:1,maxSeats:5,defaultSeats:2});
const edition='非官方原创教学适配：保留世代研究、1–2行动、同时生产、标准项目、钢钛支付、城市绿地海洋及3全球轨、里程碑和奖项；40类160张原创项目与5类公司、61格原创地图，不是完整实体官方牌组。单人14代，固定中立地图，不含序曲与扩展。';
const copy=x=>structuredClone(x),pOf=(s,id)=>s.players.find(p=>p.id===id);
const choose=(id,label,kind,fields={})=>({id,label,kind,...fields});
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>60)s.log.shift();};
const shuffle=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const order=s=>{const i=s.players.findIndex(p=>p.id===s.firstSeatId);return s.players.slice(i).concat(s.players.slice(0,i));};
const boardTypeNames={ocean:'海洋',greenery:'绿地',city:'城市'};
function drawOne(s,rng){
 if(!s.deck.length&&s.discard.length)s.deck=shuffle(s.discard.splice(0),rng);
 return s.deck.shift()||null;
}
function drawCards(s,n,target,rng){
 let count=0;for(let i=0;i<n;i++){const id=drawOne(s,rng);if(!id)break;target.push(id);count++;}return count;
}
function beginResearch(s,n,rng){
 s.phase='research';s.pending=null;s.actionsThisTurn=0;
 for(const p of order(s)){p.research=[];drawCards(s,n,p.research,rng);p.researchDone=!p.research.length;p.passed=false;}
 note(s,'第'+s.generation+'世代研究：每席独立选择每张3M€购买或弃牌。');
 researchNext(s);
}
function researchNext(s){
 const next=order(s).find(p=>!p.researchDone);
 if(next){s.turnSeatId=next.id;return;}
 s.phase='action';s.turnSeatId=s.firstSeatId;s.actionsThisTurn=0;
 note(s,'研究完成，进入第'+s.generation+'世代行动；每次轮到可做1–2个行动，0动作可结束该世代。');
}
export function setup({seats,options={},rng=Math.random}){
 if(!Array.isArray(seats)||seats.length<1||seats.length>5||seats.some(p=>!p.id)||new Set(seats.map(p=>p.id)).size!==seats.length)throw Error('需1至5位不同玩家');
 const solo=seats.length===1,companies=shuffle(COMPANIES.map(c=>c.id),rng),deck=shuffle([...CARD_IDS],rng);
 if(options.kind==='tutorial'){
  const ci=companies.indexOf('dawn-1');companies.unshift(companies.splice(ci,1)[0]);
  for(const id of ['p06-1','p01-1']){const i=deck.indexOf(id);deck.unshift(deck.splice(i,1)[0]);}
 }
 const s={mode:options.kind||'friends',solo,generation:1,firstSeatId:seats[0].id,turnSeatId:seats[0].id,phase:'company',
  players:seats.map(p=>({id:p.id,name:p.name,bot:!!p.bot,tr:solo?14:20,resources:blank(),production:Object.fromEntries(RESOURCES.map(r=>[r,solo?0:1])),
   companyId:null,companyOffers:companies.splice(0,2),research:[],hand:[],tableau:[],passed:false,researchDone:false})),
  companyUnused:companies,deck,discard:[],map:createMap(solo),globals:{temperature:-30,oxygen:0,oceans:0},
  milestones:MILESTONES.map(x=>({id:x.id,seatId:null})),awards:AWARDS.map(x=>({id:x.id,sponsorId:null})),
  pending:null,actionsThisTurn:0,actionCount:0,productionHistory:[],actionHistory:[],lastAction:null,
  finalIndex:0,soloSuccess:null,log:[]};
 note(s,solo?'单人挑战：14世代后必须同时完成温度、氧气、海洋三轨。':'每席获得两张私有原创公司，选择一张开局。');
 return s;
}
function companyChoice(s,p,id,rng){
 p.companyId=id;
 const c=companyById(id);p.resources.money=c.cash;
 for(const [r,n] of Object.entries(c.resources))p.resources[r]+=n;
 for(const [r,n] of Object.entries(c.production))p.production[r]+=n;
 s.companyUnused.push(...p.companyOffers.filter(x=>x!==id));p.companyOffers=[];
 note(s,p.name+' 选择公司 '+c.name+'。');
 const next=s.players.find(p=>!p.companyId);
 if(next)s.turnSeatId=next.id;else beginResearch(s,10,rng);
}
function publicCard(a){return {...cardById(a.id),counters:a.counters,usedGeneration:a.usedGeneration};}
function displayPlayer(s,p){
 return {id:p.id,name:p.name,bot:p.bot,tr:p.tr,resources:p.resources,production:p.production,company:p.companyId?companyById(p.companyId):null,
  handCount:p.hand.length,researchCount:p.research.length,tableau:p.tableau.map(publicCard),passed:p.passed,researchDone:p.researchDone,
  tags:tagCounts(p),score:scoreParts(s,p).total,parts:scoreParts(s,p),ownedCities:owns(s,p,'city').length,ownedGreenery:owns(s,p,'greenery').length};
}
function pendingView(s,id){
 if(!s.pending||s.turnSeatId!==id)return null;const p=s.pending;
 return {kind:p.kind,label:p.label,cardId:p.cardId,projectId:p.projectId,cost:p.cost??p.fixedCost?.money??0,fixedCost:p.fixedCost||null,
  payment:p.payment||null,tileType:s.phase==='bonus-ocean'?'ocean':p.tileType||null,committed:!!p.committed};
}
function awardCost(s){return [8,14,20][s.awards.filter(a=>a.sponsorId).length]??null;}
export function view(s,id){
 const p=pOf(s,id);
 return copy({me:id,mode:s.mode,solo:s.solo,soloSuccess:s.soloSuccess,generation:s.generation,firstSeatId:s.firstSeatId,turnSeatId:s.turnSeatId,currentSeatId:s.turnSeatId,
  phase:s.phase,actionsThisTurn:s.actionsThisTurn,actionCount:s.actionCount,players:s.players.map(p=>displayPlayer(s,p)),
  ownCompanyChoices:(p?.companyOffers||[]).map(companyById),ownResearch:(p?.research||[]).map(cardById),ownHand:(p?.hand||[]).map(cardById),
  map:s.map,board:s.map,globals:s.globals,milestones:s.milestones.map(m=>({...MILESTONES.find(x=>x.id===m.id),...m,eligible:!!p&&!s.solo&&!m.seatId&&milestoneEligible(s,p,m.id)})),
  awards:s.awards.map(a=>({...AWARDS.find(x=>x.id===a.id),...a,cost:a.sponsorId?null:awardCost(s),standings:awardStandings(s,a.id)})),
  deckCount:s.deck.length,discardCount:s.discard.length,standards:STANDARDS,pending:pendingView(s,id),lastAction:s.lastAction,
  actionHistory:s.actionHistory.slice(-24),productionHistory:s.productionHistory,resourceNames:RESOURCE_NAMES,tagNames:TAG_NAMES,edition,log:s.log});
}
function allowedStandard(s,p,standard){
 if(p.resources.money<standard.cost||!feasibleEffects(s,p,standard.effects))return false;
 return standard.id!=='asteroid'||s.globals.temperature<8;
}
function projectPlayable(s,p,id){
 const c=cardById(id);
 return requirementsMet(s,p,c)&&feasibleEffects(s,p,c.effects)&&payOptions(p,projectCost(p,c),c.tags).length>0;
}
function bluePlayable(s,p,a){
 const c=cardById(a.id),blue=c.blueAction;
 if(!blue||a.usedGeneration===s.generation||!canPay(p,blue.cost)||!feasibleEffects(s,p,blue.effects))return false;
 if(blue.effects.every(e=>e.kind==='draw')&&!s.deck.length&&!s.discard.length)return false;
 if(blue.effects.every(e=>e.kind==='temperature')&&s.globals.temperature>=8)return false;
 return true;
}
function cellChoices(s,p,type,kind='placeTile'){
 return legalCells(s,p,type).map(c=>choose((kind==='placeFinalGreenery'?'final':'place')+':'+type+':'+c.id,
  '放置'+boardTypeNames[type]+'（'+c.id+'）',kind,{cellId:c.id,tileType:type}));
}
export function choices(s,id){
 if(s.phase==='finished'||s.turnSeatId!==id)return [];
 const p=pOf(s,id);if(!p)return [];
 switch(s.phase){
  case 'company':return p.companyOffers.map(id=>choose('company:'+id,'选择'+companyById(id).name,'selectCompany',{companyId:id}));
  case 'research':{
   const out=[];
   for(const id of p.research){
    const c=cardById(id);
    if(p.resources.money>=3)out.push(choose('research:buy:'+id,'3M€购买 '+c.name,'buyResearch',{cardId:id,cost:3}));
    out.push(choose('research:discard:'+id,'放弃 '+c.name,'discardResearch',{cardId:id}));
   }
   out.push(choose('research:finish','结束研究，弃剩余未购牌','finishResearch'));return out;
  }
  case 'payment':{
   const a=s.pending;return [...payOptions(p,a.cost,a.tags).map(pay=>choose('pay:'+pay.money+':'+pay.steel+':'+pay.titanium,
    '支付 '+pay.money+'M€ / '+pay.steel+'钢 / '+pay.titanium+'钛','pay',pay)),choose('pending:cancel','取消，尚未支付','cancelPending')];
  }
  case 'placement':return [...cellChoices(s,p,s.pending.tileType),choose('pending:cancel','取消，尚未支付','cancelPending')];
  case 'bonus-ocean':return cellChoices(s,p,'ocean');
  case 'final-greenery':return [...(p.resources.plants>=8?cellChoices(s,p,'greenery','placeFinalGreenery'):[]),choose('final:done','完成自己的终局绿化','finishFinalGreenery')];
  case 'action':{
   const out=[];
   for(const id of p.hand)if(projectPlayable(s,p,id)){
    const c=cardById(id);out.push(choose('project:'+id,'打出 '+c.name,'playProject',{cardId:id,cost:projectCost(p,c)}));
   }
   for(const standard of STANDARDS)if(allowedStandard(s,p,standard))out.push(choose('standard:'+standard.id,'标准项目 · '+standard.name+' '+standard.cost+'M€','standardProject',{projectId:standard.id,cost:standard.cost}));
   for(const id of p.hand)out.push(choose('patent:'+id,'出售专利（+1M€）','sellPatent',{cardId:id}));
   for(const a of p.tableau)if(bluePlayable(s,p,a)){
    const c=cardById(a.id);out.push(choose('blue:'+a.id,'蓝卡行动 · '+c.name,'playBlue',{cardId:a.id,cost:c.blueAction.cost}));
   }
   if(p.resources.heat>=8&&s.globals.temperature<8)out.push(choose('heat','8热量提升温度','convertHeat',{cost:{heat:8}}));
   if(p.resources.plants>=8&&legalCells(s,p,'greenery').length)out.push(choose('plants','8植物铺设绿地','convertPlants',{cost:{plants:8}}));
   if(!s.solo){
    if(p.resources.money>=8&&s.milestones.filter(m=>m.seatId).length<3)for(const m of s.milestones)
     if(!m.seatId&&milestoneEligible(s,p,m.id))out.push(choose('milestone:'+m.id,'8M€认领 '+MILESTONES.find(x=>x.id===m.id).name,'claimMilestone',{milestoneId:m.id,cost:8}));
    const cost=awardCost(s);
    if(cost!==null&&p.resources.money>=cost)for(const a of s.awards)if(!a.sponsorId)
     out.push(choose('award:'+a.id,'赞助 '+AWARDS.find(x=>x.id===a.id).name+' · '+cost+'M€','fundAward',{awardId:a.id,cost}));
   }
   if(s.actionsThisTurn===0)out.push(choose('pass-generation','结束本世代（永久pass）','passGeneration'));
   else out.push(choose('end-turn','交棒（仍可本代继续行动）','endTurn'));
   return out;
  }
  default:return [];
 }
}
function snapshot(s,p){return {resources:{...p.resources},production:{...p.production},tr:p.tr,globals:{...s.globals}};}
function beginPlan(s,p,plan,rng){
 const effects=copy(plan.effects||[]),tileType=effects.find(e=>e.kind==='tile')?.tileType||null;
 s.pending={...plan,effects,tileType,payment:null,cellId:null,committed:false,events:[],before:snapshot(s,p)};
 if(plan.cost!==undefined){s.phase='payment';return;}
 if(tileType){s.phase='placement';return;}
 commit(s,p,rng);
}
function spend(p,cost){if(!canPay(p,cost))throw Error('资源不足');for(const [r,n] of Object.entries(cost))p.resources[r]-=n;}
function addEvent(s,event){s.pending?.events.push(event);}
function place(s,p,type,id,rng,final=false){
 const c=cellBy(s,id);if(!c||!legalCells(s,p,type).some(x=>x.id===id))throw Error('地图位置不合法');
 const oceanNeighbors=neighbors(s,c).filter(x=>x.tile?.type==='ocean').length;
 c.tile={type,seatId:type==='ocean'?null:p.id};
 p.resources.money+=2*oceanNeighbors;
 let drawn=0;
 if(c.reward?.resource)p.resources[c.reward.resource]+=c.reward.amount;
 if(c.reward?.draw)drawn=drawCards(s,c.reward.draw,p.hand,rng);
 addEvent(s,{kind:'tile',tileType:type,cellId:id,oceanNeighbors,money:2*oceanNeighbors,reward:c.reward,drawn,final});
 note(s,p.name+' 放置'+boardTypeNames[type]+'于（'+id+'），邻海奖励'+2*oceanNeighbors+'M€。');
 if(type==='ocean'){s.globals.oceans++;p.tr++;addEvent(s,{kind:'ocean',value:s.globals.oceans,tr:1});}
 if(type==='greenery'&&!final)s.pending.queue.unshift({kind:'oxygen',steps:1});
}
function recordAction(s,p,record){
 const entry={generation:s.generation,seatId:p.id,...record,after:snapshot(s,p)};
 s.actionHistory.push(entry);if(s.actionHistory.length>160)s.actionHistory.shift();s.lastAction=entry;
}
function completeAction(s,p,rng){
 if(s.pending){
  const a=s.pending;recordAction(s,p,{kind:a.kind,label:a.label,...(a.cardId?{cardId:a.cardId}:{}),...(a.projectId?{projectId:a.projectId}:{}),
   payment:a.payment||a.fixedCost||{},before:a.before,events:a.events});
 }
 s.pending=null;s.phase='action';s.actionCount++;s.actionsThisTurn++;
 if(s.actionsThisTurn>=2)nextActionSeat(s,rng);
}
function commit(s,p,rng){
 const a=s.pending;
 if(a.committed)throw Error('已确认操作不能重复扣费');
 if(a.cost!==undefined){
  const pay=a.payment;if(!pay||!payOptions(p,a.cost,a.tags).some(x=>x.money===pay.money&&x.steel===pay.steel&&x.titanium===pay.titanium))throw Error('支付组合已失效');
  spend(p,{money:pay.money,steel:pay.steel,titanium:pay.titanium});
 }else if(a.fixedCost)spend(p,a.fixedCost);
 if(a.kind==='project'){
  const i=p.hand.indexOf(a.cardId);if(i<0)throw Error('项目已不在手牌');
  p.hand.splice(i,1);p.tableau.push({id:a.cardId,counters:{},usedGeneration:0});
 }else if(a.kind==='blue'){
  const card=p.tableau.find(c=>c.id===a.cardId);if(!card||card.usedGeneration===s.generation)throw Error('蓝卡本代已用');
  card.usedGeneration=s.generation;
 }
 a.committed=true;
 a.queue=a.effects.flatMap(e=>['temperature','oxygen'].includes(e.kind)?Array.from({length:e.steps||1},()=>({...e,steps:1})): [e]);
 note(s,p.name+' 确认 '+a.label+'。');runEffects(s,p,rng);
}
function runEffects(s,p,rng){
 const a=s.pending;
 while(a.queue.length){
  const e=a.queue.shift();
  switch(e.kind){
   case 'resource':p.resources[e.resource]+=e.amount;addEvent(s,{...e});break;
   case 'production':{
    const n=p.production[e.resource]+e.amount;if(n<(e.resource==='money'?-5:0))throw Error('产量不可低于下限');
    p.production[e.resource]=n;addEvent(s,{...e});break;
   }
   case 'draw':addEvent(s,{kind:'draw',count:drawCards(s,e.amount,p.hand,rng)});break;
   case 'counter':{
    const c=p.tableau.find(c=>c.id===a.cardId);c.counters[e.counter]=(c.counters[e.counter]||0)+e.amount;addEvent(s,{...e});break;
   }
   case 'tile':place(s,p,e.tileType,a.cellId,rng);break;
   case 'temperature':{
    if(s.globals.temperature>=8)break;
    s.globals.temperature+=2;p.tr++;addEvent(s,{kind:'temperature',value:s.globals.temperature,tr:1});
    if([-24,-20].includes(s.globals.temperature)){p.production.heat++;addEvent(s,{kind:'production',resource:'heat',amount:1,bonus:'temperature'});}
    if(s.globals.temperature===0&&legalCells(s,p,'ocean').length){s.phase='bonus-ocean';note(s,p.name+' 达到0°C，必须选择免费的全球奖励海洋位置。');return;}
    break;
   }
   case 'oxygen':{
    if(s.globals.oxygen>=14)break;
    s.globals.oxygen++;p.tr++;addEvent(s,{kind:'oxygen',value:s.globals.oxygen,tr:1});
    if(s.globals.oxygen===8&&s.globals.temperature<8)a.queue.unshift({kind:'temperature',steps:1,bonus:'oxygen'});
    break;
   }
  }
 }
 completeAction(s,p,rng);
}
function production(s,rng){
 const rows=[];
 for(const p of s.players){
  const before={...p.resources},production={...p.production},tr=p.tr;
  p.resources.heat+=p.resources.energy;p.resources.energy=0;
  for(const r of RESOURCES)p.resources[r]+=p.production[r]+(r==='money'?p.tr:0);
  rows.push({seatId:p.id,before,production,tr,after:{...p.resources}});
 }
 s.productionHistory.push({generation:s.generation,rows,globals:{...s.globals}});if(s.productionHistory.length>30)s.productionHistory.shift();
 note(s,'第'+s.generation+'世代全员pass：旧能源转热后同时生产，现金收入=TR+现金产量。');
 if((s.solo&&s.generation===14)||(!s.solo&&full(s))){beginFinal(s);return;}
 s.generation++;const first=s.players.findIndex(p=>p.id===s.firstSeatId);s.firstSeatId=s.players[(first+1)%s.players.length].id;
 beginResearch(s,4,rng);
}
function nextActionSeat(s,rng){
 if(s.players.every(p=>p.passed)){production(s,rng);return;}
 const first=s.players.findIndex(p=>p.id===s.turnSeatId);
 for(let i=1;i<=s.players.length;i++){
  const p=s.players[(first+i)%s.players.length];if(!p.passed){s.turnSeatId=p.id;s.actionsThisTurn=0;s.phase='action';return;}
 }
}
function directAction(s,p,record,rng){recordAction(s,p,record);completeAction(s,p,rng);}
function beginFinal(s){
 s.soloSuccess=s.solo?s.generation===14&&full(s):null;s.phase='final-greenery';s.pending=null;s.finalIndex=0;s.actionsThisTurn=0;
 note(s,'最终生产结束，依本代首家顺序最后转换植物；不升氧也不增TR。');nextFinal(s);
}
function nextFinal(s){
 const seats=order(s);
 while(s.finalIndex<seats.length){
  const p=seats[s.finalIndex];
  if(p.resources.plants>=8&&legalCells(s,p,'greenery').length){s.turnSeatId=p.id;return;}
  s.finalIndex++;
 }
 s.phase='finished';s.turnSeatId=null;s.pending=null;note(s,'最终绿化结束，按TR、城市/绿地、卡牌、里程碑与奖项完成结算。');
}
export function apply(state,id,command,rng=Math.random){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
 const a=choices(state,id).find(c=>c.id===command.id);if(!a)throw Error('当前席位或阶段不允许此操作');
 const s=copy(state),p=pOf(s,id);
 switch(a.kind){
  case 'selectCompany':companyChoice(s,p,a.companyId,rng);break;
  case 'buyResearch':case 'discardResearch':case 'finishResearch':{
   if(a.kind==='finishResearch')s.discard.push(...p.research.splice(0));
   else{
    const [card]=p.research.splice(p.research.indexOf(a.cardId),1);
    if(a.kind==='buyResearch'){spend(p,{money:3});p.hand.push(card);}else s.discard.push(card);
   }
   if(!p.research.length){p.researchDone=true;note(s,p.name+' 完成私有研究。');researchNext(s);}break;
  }
  case 'playProject':{
   const c=cardById(a.cardId);beginPlan(s,p,{kind:'project',cardId:a.cardId,label:c.name,cost:a.cost,tags:c.tags,effects:c.effects},rng);break;
  }
  case 'standardProject':{
   const q=STANDARDS.find(c=>c.id===a.projectId);beginPlan(s,p,{kind:'standard',projectId:q.id,label:q.name,cost:q.cost,tags:[],effects:q.effects},rng);break;
  }
  case 'playBlue':{
   const c=cardById(a.cardId);beginPlan(s,p,{kind:'blue',cardId:a.cardId,label:c.name+' · 蓝行动',fixedCost:c.blueAction.cost,effects:c.blueAction.effects},rng);break;
  }
  case 'convertHeat':beginPlan(s,p,{kind:'heat',label:'热量升温',fixedCost:{heat:8},effects:[{kind:'temperature',steps:1}]},rng);break;
  case 'convertPlants':beginPlan(s,p,{kind:'plants',label:'植物绿化',fixedCost:{plants:8},effects:[{kind:'tile',tileType:'greenery'}]},rng);break;
  case 'pay':{
   s.pending.payment={money:a.money,steel:a.steel,titanium:a.titanium,total:a.total,cost:a.cost};
   if(s.pending.tileType)s.phase='placement';else commit(s,p,rng);break;
  }
  case 'placeTile':{
   if(s.phase==='bonus-ocean'){place(s,p,'ocean',a.cellId,rng);runEffects(s,p,rng);}
   else{s.pending.cellId=a.cellId;commit(s,p,rng);}break;
  }
  case 'cancelPending':s.pending=null;s.phase='action';break;
  case 'sellPatent':{
   const before=snapshot(s,p);s.discard.push(...p.hand.splice(p.hand.indexOf(a.cardId),1));p.resources.money++;
   directAction(s,p,{kind:'patent',label:'出售一张专利',before,events:[{kind:'resource',resource:'money',amount:1}]},rng);break;
  }
  case 'claimMilestone':{
   const before=snapshot(s,p);spend(p,{money:8});s.milestones.find(m=>m.id===a.milestoneId).seatId=id;
   directAction(s,p,{kind:'milestone',label:MILESTONES.find(m=>m.id===a.milestoneId).name,before,payment:{money:8},events:[{kind:'milestone',id:a.milestoneId}]},rng);break;
  }
  case 'fundAward':{
   const before=snapshot(s,p);spend(p,{money:a.cost});s.awards.find(m=>m.id===a.awardId).sponsorId=id;
   directAction(s,p,{kind:'award',label:AWARDS.find(m=>m.id===a.awardId).name,before,payment:{money:a.cost},events:[{kind:'award',id:a.awardId}]},rng);break;
  }
  case 'endTurn':nextActionSeat(s,rng);break;
  case 'passGeneration':p.passed=true;note(s,p.name+' 结束本世代剩余行动。');nextActionSeat(s,rng);break;
  case 'placeFinalGreenery':{
   const before=snapshot(s,p);
   spend(p,{plants:8});s.pending={events:[]};place(s,p,'greenery',a.cellId,rng,true);
   recordAction(s,p,{kind:'final-greenery',label:'最终绿化',before,payment:{plants:8},events:s.pending.events});s.pending=null;
   nextFinal(s);break;
  }
  case 'finishFinalGreenery':s.finalIndex++;nextFinal(s);break;
 }
 return s;
}
export function outcome(s){
 if(s.phase!=='finished')return null;
 const scores=s.players.map(p=>({seatId:p.id,name:p.name,score:scoreParts(s,p).total,total:scoreParts(s,p).total,parts:scoreParts(s,p),money:p.resources.money}))
  .sort((a,b)=>b.score-a.score||b.money-a.money);
 scores.forEach((p,i)=>{p.rank=i&&p.score===scores[i-1].score&&p.money===scores[i-1].money?scores[i-1].rank:i+1;});
 const winners=s.solo?(s.soloSuccess?[scores[0].seatId]:[]):scores.filter(p=>p.rank===1).map(p=>p.seatId);
 return {summary:s.solo?'单人14世代挑战'+(s.soloSuccess?'成功':'失败')+'，最终'+scores[0].score+'分。':
  scores.filter(p=>p.rank===1).map(p=>p.name).join('、')+' 获胜'+(winners.length>1?'（并列）':'')+'，'+scores[0].score+'分。',
  winners,scores,solo:s.solo,soloSuccess:s.soloSuccess,reason:s.solo?'fourteen-generations':'global-parameters',generation:s.generation,globals:s.globals,actions:s.actionCount};
}
export function bot({view:v,choices:opts,rng=Math.random}){const a=chooseMarsMove(v,opts,rng);return a?{id:a.id}:null;}
export function lesson(v,opts){return marsLesson(v,opts);}

