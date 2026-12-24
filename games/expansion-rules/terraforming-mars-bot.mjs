// Strategy is deliberately restricted to the passed seat's authorized cards,
// public trajectories/cash/tiles, and finite server-legal choices.
const near=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const rnames=['money','steel','titanium','plants','energy','heat'];
const pOf=v=>v.players.find(x=>x.id===v.me);
const missing=v=>({temperature:(8-v.globals.temperature)/2,oxygen:14-v.globals.oxygen,oceans:9-v.globals.oceans});
function horizon(v){
 const m=missing(v),total=m.temperature+m.oxygen+m.oceans;
 return v.solo?Math.max(0,14-v.generation):total?Math.min(10,Math.max(1,Math.ceil(total/(2.6*v.players.length)))):0;
}
function weights(v,p){
 const m=missing(v),h=horizon(v),forecastHeat=p.resources.heat+(p.production.heat+p.production.energy)*h,
  forecastPlant=p.resources.plants+p.production.plants*h;
 return {money:1,steel:p.resources.steel>12?.45:1.5,titanium:p.resources.titanium>10?.55:2.2,
  plants:m.oxygen>0?(forecastPlant/8>=m.oxygen*1.3?1.4:2.45):1.1,
  heat:m.temperature>0?(forecastHeat/8>=m.temperature*1.3?.75:1.85):.18,
  energy:m.temperature>0?1.35:.35};
}
function trackValue(v,type){
 const m=missing(v),h=horizon(v),gap=type==='ocean'?m.oceans:type==='greenery'||type==='oxygen'?m.oxygen:m.temperature;
 if(gap<=0)return 0;
 const ocean=type==='ocean';
 const urgency=v.solo?Math.min(18,gap/Math.max(1,h+1)*7):Math.min(6,gap/Math.max(1,h*v.players.length)*5);
 return (ocean?17:12.5)+Math.min(h,5)*1.05+urgency;
}
function effectsValue(v,p,effects,card=null){
 const h=horizon(v),w=weights(v,p),m=missing(v);let value=0;
 for(const e of effects||[]){
  if(e.kind==='production'){
   let years=h; // The final production's plants can still become victory points.
   if(e.resource==='plants')years+=.5;
   if(e.resource==='energy')years=Math.max(0,h-1);
   value+=e.amount*w[e.resource]*years;
  }else if(e.kind==='resource')value+=e.amount*w[e.resource];
  else if(e.kind==='temperature')value+=Math.min(m.temperature,e.steps)*trackValue(v,'temperature');
  else if(e.kind==='oxygen')value+=Math.min(m.oxygen,e.steps)*trackValue(v,'oxygen');
  else if(e.kind==='tile'){
   value+=e.tileType==='ocean'?trackValue(v,'ocean')+2:e.tileType==='greenery'?trackValue(v,'greenery')+4:5+Math.min(h,4)*1.1;
  }else if(e.kind==='draw')value+=p.handCount<7?3.4:1.5;
  else if(e.kind==='counter')value+=card?.counterVp?.divisor===2?2.3:4;
 }
 return value;
}
function fixedCostValue(v,p,cost){const w=weights(v,p);return Object.entries(cost||{}).reduce((n,[r,q])=>n+w[r]*q,0);}
function expectedPayment(v,p,cost,tags=[]){
 const w=weights(v,p);let best=Infinity;
 const maxS=tags.includes('building')?Math.min(p.resources.steel,Math.ceil(cost/2)):0,maxT=tags.includes('space')?Math.min(p.resources.titanium,Math.ceil(cost/3)):0;
 for(let s=0;s<=maxS;s++)for(let t=0;t<=maxT;t++){
  const cash=Math.max(0,cost-2*s-3*t);if(cash>p.resources.money)continue;
  best=Math.min(best,cash+w.steel*s*.82+w.titanium*t*.82);
 }
 return Number.isFinite(best)?best:cost;
}
function requirementFactor(v,p,c){
 const req=c.requirements||{},o=v.globals.oxygen,t=v.globals.temperature;
 if(req.oxygenMax!==undefined&&o>req.oxygenMax)return -1;
 if(req.temperatureMin!==undefined&&t<req.temperatureMin)return Math.max(.35,1-(req.temperatureMin-t)/40);
 if(req.oxygenMin!==undefined&&o<req.oxygenMin)return .65;
 if(req.scienceMin!==undefined&&(p.tags?.science||0)<req.scienceMin)return .62;
 return 1;
}
function projectBenefit(v,p,c){
 const h=horizon(v),factor=requirementFactor(v,p,c);if(factor<0)return -20;
 let value=effectsValue(v,p,c.effects,c)+c.vp*(h?3:5);
 if(c.blueAction){
  const blueNet=effectsValue(v,p,c.blueAction.effects,c)-fixedCostValue(v,p,c.blueAction.cost)*.82;
  value+=Math.max(0,blueNet)*(Math.min(h+1,5)*.78);
  if(c.templateId==='p32'&&v.globals.oceans<9)value+=Math.min(9-v.globals.oceans,h+1)*4;
 }
 if(c.discount)value+=Math.min(h,5)*1.5;
 return value*factor;
}
function placeValue(v,p,a){
 const c=v.map.find(c=>c.id===a.cellId),map=new Map(v.map.map(c=>[c.id,c]));
 const adj=near.map(([q,r])=>map.get((q+c.q)+','+(r+c.r))).filter(Boolean),w=weights(v,p);
 let value=(c.reward?.resource?w[c.reward.resource]*c.reward.amount:c.reward?.draw?2.3:0)+adj.filter(n=>n.tile?.type==='ocean').length*2;
 const ours=adj.filter(n=>n.tile?.seatId===p.id),other=adj.filter(n=>n.tile?.seatId&&n.tile.seatId!==p.id),empty=adj.filter(n=>!n.sea&&!n.tile).length;
 if(a.tileType==='city')value+=adj.filter(n=>n.tile?.type==='greenery').length*4+empty*1.05;
 if(a.tileType==='greenery')value+=ours.filter(n=>n.tile.type==='city').length*3-other.filter(n=>n.tile.type==='city').length*1.7+empty*.17;
 if(a.tileType==='ocean')value+=empty*.16+ours.length*.1;
 return value;
}
export function chooseMarsMove(v,opts,rng=()=>0){
 if(!opts.length)return undefined;const p=pOf(v);if(!p)return opts[0];
 const find=k=>opts.find(a=>a.kind===k),all=k=>opts.filter(a=>a.kind===k),h=horizon(v),m=missing(v);
 const scored=(xs,fn)=>xs.map(a=>({a,value:fn(a)+rng()*.035})).sort((a,b)=>b.value-a.value);
 switch(v.phase){
  case 'company':{
   return scored(opts,a=>{
    const c=v.ownCompanyChoices.find(x=>x.id===a.companyId);
    return c.cash+Object.entries(c.production).reduce((n,[r,x])=>n+x*(r==='plants'?2.5:r==='heat'?2:r==='energy'?1.4:r==='money'?1:1.2)*6,0)+Object.values(c.resources).reduce((n,x)=>n+x,0);
   })[0].a;
  }
  case 'research':{
   const buy=all('buyResearch'),hand=v.ownHand;
   if(!buy.length)return find('finishResearch')||opts[0];
   const cashReserve=v.generation===1?15:8;
   if(p.resources.money-3<cashReserve||hand.length>=(v.generation===1?5:9))return find('finishResearch')||opts[0];
   const candidates=scored(buy,a=>{
    const c=v.ownResearch.find(c=>c.id===a.cardId);
    const payment=expectedPayment(v,p,c.cost,c.tags),value=projectBenefit(v,p,c)-payment*.72-3;
    return value;
   });
   if(candidates[0].value>1.0||hand.length===0&&candidates[0].value>-3)return candidates[0].a;
   return find('finishResearch')||opts[0];
  }
  case 'payment':
   return scored(all('pay'),a=>-a.money*2-a.steel*.45-a.titanium*.65-(a.total-a.cost)*.15)[0]?.a||find('cancelPending');
  case 'placement':case 'bonus-ocean':case 'final-greenery':{
   const tiles=opts.filter(a=>a.kind==='placeTile'||a.kind==='placeFinalGreenery');
   return scored(tiles,a=>placeValue(v,p,a))[0]?.a||find('finishFinalGreenery')||opts[0];
  }
  case 'action':{
   const heat=find('convertHeat'),plants=find('convertPlants');
   if(heat)return heat;
   if(plants&&(m.oxygen>0||h===0||p.resources.plants>=16))return plants;
   const candidates=[];
   for(const a of all('playProject')){
    const c=v.ownHand.find(x=>x.id===a.cardId),cost=expectedPayment(v,p,a.cost,c.tags);
    let value=projectBenefit(v,p,c)-cost*.78;
    // Capital invested early is useful only if it contributes to an unfinished
    // parameter or enduring production; no hidden draws are assumed.
    if(v.solo&&h<=3&&c.effects.some(e=>e.kind==='tile'&&e.tileType==='ocean'))value+=7;
    if(c.templateId==='p32'&&m.oceans>0)value+=8;
    candidates.push({a,value});
   }
   for(const a of all('playBlue')){
    const c=p.tableau.find(x=>x.id===a.cardId),value=effectsValue(v,p,c.blueAction.effects,c)-fixedCostValue(v,p,c.blueAction.cost)*.7;
    candidates.push({a,value:value+1.4});
   }
   for(const a of all('standardProject')){
    const standard=v.standards.find(x=>x.id===a.projectId);
    let value=effectsValue(v,p,standard.effects)-a.cost*.9;
    if(a.projectId==='aquifer'&&m.oceans>0)value+=v.solo?9:4;
    if(a.projectId==='power-plant'&&(m.temperature===0||p.production.energy+p.production.heat>=10))value-=12;
    if(a.projectId==='city'){
     const best=Math.max(0,...v.map.filter(c=>!c.sea&&!c.tile).map(c=>near.filter(([q,r])=>v.map.some(n=>n.q===c.q+q&&n.r===c.r+r&&n.tile?.type==='greenery')).length));
     value+=best*(h===0?4:2);
    }
    candidates.push({a,value});
   }
   for(const a of all('claimMilestone'))candidates.push({a,value:18-(h>6?4:0)});
   for(const a of all('fundAward')){
    const award=v.awards.find(x=>x.id===a.awardId),standing=award.standings.find(x=>x.seatId===p.id);
    const others=award.standings.filter(x=>x.seatId!==p.id),margin=standing.value-Math.max(...others.map(x=>x.value));
    if(standing.points===5&&margin>0&&h<=3)candidates.push({a,value:14+margin*.3-a.cost*.65});
   }
   candidates.sort((a,b)=>b.value-a.value);
   if(candidates[0]?.value>1.2)return candidates[0].a;
   // A feasible standard terraforming action must remain an option even with
   // poor efficiency. Bots cannot agree to pass indefinitely while resources
   // and global progress are available.
   const advance=all('standardProject').filter(a=>a.projectId==='aquifer'&&m.oceans>0||a.projectId==='asteroid'&&m.temperature>0||a.projectId==='greenery'&&m.oxygen>0);
   if(advance.length&&(v.solo?h<=5:p.resources.money>=18||h<=3))
    return scored(advance,a=>a.projectId==='aquifer'?trackValue(v,'ocean')-a.cost*.25:a.projectId==='asteroid'?trackValue(v,'temperature')-a.cost*.25:trackValue(v,'oxygen')-a.cost*.25)[0].a;
   if(plants&&h===0)return plants;
   const sales=all('sellPatent'),bad= sales.map(a=>({a,c:v.ownHand.find(c=>c.id===a.cardId)})).filter(x=>requirementFactor(v,p,x.c)<0||projectBenefit(v,p,x.c)<x.c.cost*.45);
   if(bad.length&&(p.resources.money<18||h===0||p.handCount>7))return bad[0].a;
   if(v.solo&&h<=2&&sales.length&&!(m.oceans===0&&m.temperature===0&&m.oxygen===0)&&p.resources.money<23)return sales[0];
   return find('endTurn')||find('passGeneration')||opts[0];
  }
  default:return opts[0];
 }
}
export function marsLesson(v,opts){
 if(v.phase==='finished')return {title:'火星结算',text:'检查TR、绿地、城市邻绿、卡牌、里程碑及奖项得分；单人必须在第14世代生产后完成三轨。'};
 if(!opts.length)return {title:'观察其他公司行动',text:'每席公司备选、研究手牌和项目抽取顺序保密；全球参数、地图、资源产量和已经打出的项目公开。'};
 let a,title,text;
 if(v.phase==='company'){
  a=opts.find(x=>x.kind==='selectCompany'&&v.ownCompanyChoices.find(c=>c.id===x.companyId)?.kind==='dawn');
  title='选择实际公司';text='两张私有备选择一，公司的初始资金、资源、产量及标签立即真实生效。';
 }else if(v.phase==='research'){
  if(v.generation===1)a=opts.find(x=>x.kind==='buyResearch'&&v.ownResearch.find(c=>c.id===x.cardId)?.templateId==='p01');
  title='研究购牌';text='初代抽10张，之后每代抽4张。每张3M€买入或弃掉，结束研究将其余全部弃牌。';
 }else if(v.phase==='action'){
  if(v.generation===1)a=opts.find(x=>x.kind==='playProject'&&v.ownHand.find(c=>c.id===x.cardId)?.templateId==='p01');
  title='每次轮到做1–2个实动作';text='打出项目、标准项目、转换热/植物、蓝卡行动都真实消耗一个行动。第一行动后可交棒，0行动可结束本世代。';
 }else if(v.phase==='payment'){
  title='确认现金、钢铁与钛支付';text='建筑标签可用钢2M€/枚，太空标签可用钛3M€/枚。支付仅选组合，需放置时在地图确认前仍可撤销。';
 }else if(v.phase==='placement'){
  title='选择合法地图格';text='海洋仅保留海域，城市不能相邻城市，绿地优先邻自有板块；确认后支付并结算印刷奖励与每相邻海2M€。';
 }else if(v.phase==='bonus-ocean'){
  title='0°C递归奖励海洋';text='本次行动已经支付并推进全球温度达到0°C，额外免费海洋必须真实选择海域，完成后继续同一行动。';
 }else if(v.phase==='final-greenery'){
  title='最后一次绿化机会';text='最终生产之后每8植物可放绿地，用于1VP与城市邻绿，不再增加氧气及TR。';
 }
 if(!a)a=chooseMarsMove(v,opts);
 return {title:title||'当前真实行动',text:text||'从服务器合法选项中确认。',...(a?{targetId:a.id}:{})};
}

