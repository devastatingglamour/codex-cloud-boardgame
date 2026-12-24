// Bot and guided teaching receive a public Catan view plus that seat's legal
// commands. Never import private setup data, hidden cards or dealer state.
import {RESOURCES,PIPS,zero,vertexBy,edgeBy,tileBy,distanceClear,canRoad,hasRoad,pieces,harborRate,longestRoad} from './catan-board.mjs';
const costs={road:{wood:1,brick:1},settlement:{wood:1,brick:1,wool:1,grain:1},city:{ore:3,grain:2},development:{ore:1,grain:1,wool:1}};
const own=(v,id=v.me)=>v.players.find(p=>p.id===id),have=(p,r)=>p.resources?.[r]||0;
const missing=(p,c)=>RESOURCES.reduce((n,r)=>n+Math.max(0,(c[r]||0)-have(p,r)),0);
function production(v,id){
 const totals=zero();
 for(const x of v.vertices)if(x.building?.seatId===id)for(const tid of x.tileIds){const t=tileBy(v,tid);if(t.type!=='desert')totals[t.type]+=PIPS(t.number)*(x.building.type==='city'?2:1);}
 return totals;
}
function siteQuality(v,id,x,prod=production(v,id)){
 const terrain=x.tileIds.map(tid=>tileBy(v,tid)).filter(t=>t.type!=='desert'),types=new Set(terrain.map(t=>t.type));
 const resourceNeed=terrain.reduce((n,t)=>n+(prod[t.type]===0?1.9:.7/(prod[t.type]+1))+(t.type==='wood'||t.type==='brick'?.25:0),0);
 const port=v.ports.find(p=>p.vertexIds.includes(x.id));
 return terrain.reduce((n,t)=>n+PIPS(t.number),0)+types.size*1.25+resourceNeed+(port?(port.type==='any'?1.3:1.1):0);
}
function targetSites(v,id){
 return v.vertices.filter(x=>distanceClear(v,x));
}
function roadPlan(v,id,onlyEdges=null){
 const prod=production(v,id),targets=new Map(targetSites(v,id).map(x=>[x.id,siteQuality(v,id,x,prod)]));
 const options=onlyEdges||v.edges.filter(e=>canRoad(v,id,e)).map(e=>e.id),nodes=new Map(v.vertices.map(n=>[n.id,n])),edges=new Map(v.edges.map(e=>[e.id,e]));
 let best=null;
 for(const eid of options){
  const e=edges.get(eid);if(!e||e.road)continue;
  // Paths start immediately after building the candidate open edge. A path may
  // terminate at an opponent but cannot go through them. Own roads are already
  // connected via their legal free boundaries and need not be counted twice.
  const connected=vid=>{
   const x=nodes.get(vid);
   return x.building?x.building.seatId===id:x.edgeIds.some(eid=>edges.get(eid).road===id);
  };
  const seeds=[e.a,e.b].filter(vid=>{
   const x=nodes.get(vid),other=e.a===vid?e.b:e.a;
   return !x.building&&!connected(vid)&&connected(other);
  });
  const queue=seeds.map(vid=>({vid,d:1})),visited=new Set([e.a,e.b]);
  for(let i=0;i<queue.length;i++){
   const {vid,d}=queue[i],x=nodes.get(vid);
   if(targets.has(vid)){
    const value=targets.get(vid)-4.7*(d-1);
    if(!best||value>best.value||(value===best.value&&d<best.distance))best={edgeId:eid,vertexId:vid,distance:d,value};
   }
   if(d>=4||x.building&&x.building.seatId!==id)continue;
   for(const next of x.edgeIds){const edge=edges.get(next);if(edge.road||next===eid)continue;const to=edge.a===vid?edge.b:edge.a;
    if(!visited.has(to)){visited.add(to);queue.push({vid:to,d:d+1});}
   }
  }
 }
 return best;
}
function chooseRoad(v,p,opts,initial=false){
 const prod=production(v,p.id);
 if(initial){
  const source=v.setupVertexId,targets=new Map(targetSites(v,p.id).map(t=>[t.id,siteQuality(v,p.id,t,prod)]));
  let best=null;
  for(const a of opts){
   const edge=edgeBy(v,a.edgeId),end=edge.a===source?edge.b:edge.a;
   const queue=[{id:end,d:1}],visited=new Set([source,end]);
   let value=-15;
   for(let i=0;i<queue.length;i++){
    const {id,d}=queue[i],x=vertexBy(v,id);
    if(targets.has(id))value=Math.max(value,targets.get(id)-5*(d-2));
    if(d>=4||x.building)continue;
    for(const eid of x.edgeIds){const e=edgeBy(v,eid);if(e.road)continue;const next=e.a===id?e.b:e.a;if(!visited.has(next)){visited.add(next);queue.push({id:next,d:d+1});}}
   }
   if(!best||value>best.value)best={a,value};
  }
  return best?.a||opts[0];
 }
 const plan=roadPlan(v,p.id,opts.map(x=>x.edgeId));
 if(plan)return opts.find(a=>a.edgeId===plan.edgeId);
 // If no legal expansion is reachable, pursue the longest trail award if
 // possible, and avoid roads which do not extend the network.
 let best=null;
 for(const a of opts){const e=edgeBy(v,a.edgeId);e.road=p.id;
  const value=longestRoad(v,p.id);e.road=null;if(!best||value>best.value)best={a,value};
 }
 return best?.a||opts[0];
}
function goals(v,p){
 const out=[],pc=p.pieces||pieces(v,p.id),prod=production(v,p.id),avail=targetSites(v,p.id).filter(x=>hasRoad(v,p.id,x));
 if(pc.settlements&&avail.length){
  const q=Math.max(...avail.map(x=>siteQuality(v,p.id,x,prod)));
  out.push({kind:'settlement',cost:costs.settlement,value:12+q*.12-missing(p,costs.settlement)*2.5});
 }
 if(pc.cities&&p.settlements){
  out.push({kind:'city',cost:costs.city,value:(p.settlements<=2?11:13)-missing(p,costs.city)*2.6});
 }
 if(pc.settlements&&pc.roads&&!avail.length){
  const plan=roadPlan(v,p.id);if(plan&&plan.distance<=pc.roads)
   out.push({kind:'road',cost:costs.road,value:9+Math.max(0,plan.value)*.12-2.5*missing(p,costs.road)-plan.distance*.35});
 }
 if(v.developmentSupplyCount>0)out.push({kind:'development',cost:costs.development,value:(p.score>=7?11:6.1)+Math.min(p.knights,3)*.6-missing(p,costs.development)*2.25});
 if(pc.roads&&v.longestRoadHolder!==p.id&&p.roadLength>=3)
  out.push({kind:'road',cost:costs.road,value:(p.score>=8?11:6.5)-missing(p,costs.road)*2});
 return out.sort((a,b)=>b.value-a.value);
}
function chooseResource(v,p,opts,monopoly=false){
 const goal=goals(v,p)[0],prod=production(v,p.id),others=v.players.filter(x=>x.id!==p.id);
 let best=null;for(const a of opts){const r=a.resource,need=Math.max(0,(goal?.cost[r]||0)-have(p,r));let value=need*5-have(p,r)*.4+1/(1+prod[r]);
  if(monopoly){const total=19-v.bank[r]-have(p,r);value=total*(1.2+(need>0?.5:0))+need*2;}
  if(!best||value>best.value)best={a,value};
 }return best?.a;
}
function propose(v,p,goal){
 if(!goal)return null;
 const want=RESOURCES.filter(r=>have(p,r)<(goal.cost[r]||0)).sort((a,b)=>((goal.cost[b]||0)-have(p,b))-((goal.cost[a]||0)-have(p,a)))[0];
 if(!want)return null;
 const give=RESOURCES.filter(r=>r!==want&&have(p,r)>(goal.cost[r]||0)).sort((a,b)=>(have(p,b)-(goal.cost[b]||0))-(have(p,a)-(goal.cost[a]||0)))[0];
 return give?{give,want}:null;
}
export function chooseCatanMove(v,opts,rng=()=>0){
 if(!opts.length)return undefined;const p=own(v);if(!p)return opts[0];
 const find=k=>opts.find(a=>a.kind===k),all=k=>opts.filter(a=>a.kind===k),goal=()=>goals(v,p)[0];
 switch(v.phase){
  case 'initial-settlement':{
   const prod=production(v,p.id);
   return opts.map(a=>({a,value:siteQuality(v,p.id,vertexBy(v,a.vertexId),prod)+rng()*.12})).sort((a,b)=>b.value-a.value)[0].a;
  }
  case 'initial-road':return chooseRoad(v,p,all('buildRoad'),true);
  case 'roll':{
   const knight=all('playDevelopment').find(a=>a.type==='knight');return knight||find('roll');
  }
  case 'discard':{
   const done=find('confirmDiscard');if(done)return done;
   const target=goal()?.cost||{},draft=v.discardDraft.counts;
   return all('discardAdjust').filter(a=>a.delta===1).map(a=>({a,value:have(p,a.resource)-draft[a.resource]-(target[a.resource]||0)*1.8+rng()*.03})).sort((a,b)=>b.value-a.value)[0]?.a||opts[0];
  }
  case 'robber':{
   const players=new Map(v.players.map(x=>[x.id,x]));return opts.map(a=>{
    const t=tileBy(v,a.tileId),value=t.vertexIds.reduce((n,vid)=>{
     const b=vertexBy(v,vid).building;if(!b)return n;const other=players.get(b.seatId),strength=PIPS(t.number)*(b.type==='city'?2:1);
     return n+(b.seatId===p.id?-strength*2.8:strength*(1+other.publicScore*.1)+(other.resourceCount?1.1:0));
    },0);
    return {a,value:value+rng()*.08};
   }).sort((a,b)=>b.value-a.value)[0].a;
  }
  case 'steal':return opts.map(a=>({a,value:own(v,a.targetSeatId).publicScore*1.4+own(v,a.targetSeatId).resourceCount*.4+rng()*.05})).sort((a,b)=>b.value-a.value)[0].a;
  case 'road-building':return chooseRoad(v,p,opts);
  case 'year-of-plenty':return chooseResource(v,p,opts);
  case 'monopoly':return chooseResource(v,p,opts,true);
  case 'trade-draft':{
   const d=v.tradeDraft,target=propose(v,p,goal());
   if(find('sendTrade'))return find('sendTrade');
   if(target){
    const side=lib=>all('tradeAdjust').find(a=>a.side===lib&&a.resource===target[lib]&&a.delta===1);
    if(!Object.values(d.give).some(Boolean)&&side('give'))return side('give');
    if(!Object.values(d.want).some(Boolean)&&side('want'))return side('want');
   }
   return find('cancelTrade')||opts[0];
  }
  case 'trade-response':{
   const confirm=find('confirmTrade');if(confirm)return confirm;
   const accept=find('acceptTrade');
   if(accept){
    const c=goal()?.cost||{},give=v.offer.give,want=v.offer.want;
    const delta=RESOURCES.reduce((n,r)=>n+Math.min(give[r],Math.max(0,(c[r]||0)-have(p,r)))-Math.max(0,want[r]-Math.max(0,have(p,r)-(c[r]||0))),0);
    const profit=Object.values(give).reduce((a,b)=>a+b,0)-Object.values(want).reduce((a,b)=>a+b,0);
    if(delta>0||profit>0&&delta>=0)return accept;
   }
   return find('rejectTrade')||find('cancelTrade')||opts[0];
  }
  case 'action':{
   const dev=all('playDevelopment');
   // Development cards from a prior turn are real legal effects, not a hand rewrite.
   if(dev.length){const a=dev.find(x=>x.type==='knight')||dev.find(x=>x.type==='road-building')||dev.find(x=>x.type==='year-of-plenty')||dev.find(x=>x.type==='monopoly');if(a)return a;}
   const settlement=all('buildSettlement'),city=all('buildCity');
   const bestSite=options=>options.map(a=>({a,value:siteQuality(v,p.id,vertexBy(v,a.vertexId))})).sort((a,b)=>b.value-a.value)[0]?.a;
   if(city.length&&p.settlements<=2)return bestSite(city);
   if(settlement.length)return bestSite(settlement);
   if(city.length)return bestSite(city);
   const roads=all('buildRoad'),plan=roadPlan(v,p.id,roads.map(a=>a.edgeId));
   if(roads.length&&plan&&p.pieces.settlements&&plan.distance<=p.pieces.roads)return roads.find(a=>a.edgeId===plan.edgeId);
   if(roads.length&&p.roadLength>=3&&v.longestRoadHolder!==p.id){
    const a=chooseRoad(v,p,roads),edge=edgeBy(v,a.edgeId);edge.road=p.id;
    const length=longestRoad(v,p.id);edge.road=null;
    if(length>p.roadLength&&(p.score>=7||length>=5))return a;
   }
   const target=goal(),maritime=all('maritimeTrade');
   if(target){
    const c=target.cost;
    const viable=maritime.filter(a=>have(p,a.want)<(c[a.want]||0)&&have(p,a.give)-a.rate>=(c[a.give]||0));
    if(viable.length)return viable.map(a=>({a,value:(c[a.want]||0)-have(p,a.want)+.03*(have(p,a.give)-a.rate)-.2*a.rate})).sort((a,b)=>b.value-a.value)[0].a;
   }
   if(find('buyDevelopment'))return find('buyDevelopment');
   // Bot offers are optional. Only offer if an earlier-index automated seat can
   // actually respond before the deterministic room scheduler revisits us; this
   // avoids a pointless offer/cancel loop. Human offers always remain available.
   const earlier=v.players.slice(0,v.players.indexOf(p)).some(x=>x.bot);
   if(p.bot&&earlier&&v.tradeAttempts===0&&find('startTrade')&&propose(v,p,target))return find('startTrade');
   return find('endTurn')||opts[0];
  }
  default:return opts[0];
 }
}
export function catanLesson(v,opts){
 if(v.phase==='finished')return {title:'卡坦岛结算',text:'只有在自己的回合达到至少10胜利点才获胜。定居点1、城市2、最长道路与最大军队各2，赢家可揭示自己的胜利点发展卡。'};
 if(!opts.length)return {title:'观察其他玩家',text:'海港、建筑、道路与手牌张数公开；他席手牌类型和未使用的发展卡隐藏。'};
 const a=chooseCatanMove(structuredClone(v),opts,()=>0),hints={
 'initial-settlement':['初建定居点','点选合法空顶点，与任意已建定居点/城市保持至少两边距离。第二次逆序安置时，可获得其每个相邻生产地1张资源。'],
 'initial-road':['初建免费道路','选择与刚放定居点直接相邻的空边，规划下一座定居点的方向。'],
 roll:['掷两枚骰子','按两骰总点生产。点数相同的非强盗地块，邻接定居点发1张，城市发2张。掷7不会生产。'],
 discard:['弃掉一半资源','手牌超过7张时，按本席草稿逐项加减资源，恰好弃向下取整的一半；其他席看不到你的选择种类。'],
 robber:['移动强盗','移动到不同地块，阻断其后续生产。若有其他邻接建筑玩家持资源，再选择一位随机掠取。'],
 steal:['随机掠取资源','从目标玩家真实手牌均匀随机取1张，只有双方能看到种类。'],
 action:['贸易与建造','可以支付成本建道路/定居点/城市或买发展卡，也可利用四换一银行及港口优惠，或发布玩家交易提议。'],
 'trade-draft':['草拟真实交易','逐项选择给出的和希望获得的资源，双方至少一张，发布才会公开；资源类型不重合。'],
 'trade-response':['公开提议并回应','其他席可独立接受或拒绝，发起席从接受者中指定一个成交，取消则不转移资源。'],
 'road-building':['道路建设发展卡','依次免费建造至多两条符合实际道路连通规则的道路。'],
 'year-of-plenty':['丰收发展卡','从银行依次选择两张可用资源，可同种；不足则按实际余量领取。'],
 monopoly:['垄断发展卡','选择一种资源，其他席持有该种资源转入本人手牌。']};
 const [title,text]=hints[v.phase]||['当前合法动作','选择一项服务器验证的合法操作。'];
 return {title,text,...(a?{targetId:a.id}:{})};
}

