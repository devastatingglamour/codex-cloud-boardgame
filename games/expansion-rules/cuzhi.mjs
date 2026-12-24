// Digital teaching adaptation of the Cuzhi worker-placement mechanism.
// All specimens, values, board slots, and patron offers are original abstractions.
export const meta = Object.freeze({
  slug:'cuzhi',name:'促织',en:'Cricket Keepers',version:'1.0.0',
  minSeats:2,maxSeats:4,defaultSeats:2
});
const clone = o=>structuredClone(o);
const randomize=(arr,rng)=>{for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;};
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>28)s.log.shift();};
const die=(sides,rng)=>1+Math.floor(rng()*sides);
const totalRounds=5;
const player=(s,id)=>s.players.find(p=>p.id===id);
const site=(s,id)=>s.zones.flatMap(z=>z.slots).find(x=>x.id===id);
const zoneOf=(s,id)=>s.zones.find(z=>z.slots.some(x=>x.id===id));
const flatten=s=>s.zones.flatMap(z=>z.slots);
const active=(s,id)=>s.phase!=='finished'&&s.turnSeatId===id;
function ensureSeats(seats){
  if(!Array.isArray(seats)||seats.length<meta.minSeats||seats.length>meta.maxSeats||
    new Set(seats.map(x=>x.id)).size!==seats.length||seats.some(x=>typeof x.id!=='string'||!x.id)){
    throw Error('请使用2至4个不同席位');
  }
}
function placementChoices(s){
  return s.zones.flatMap(z=>z.slots.filter(x=>!x.seatId&&!x.locked).map(x=>choose(
    'place:'+x.id,'差遣里长 · '+z.name+' · '+x.label,'place',{zoneId:z.id,slotId:x.id,uses:x.uses})));
}
function place(s,p,action,rng){
  const w=site(s,action.slotId);
  w.seatId=p.id;p.availableWorkers--;note(s,p.name+' 差遣里长前往'+zoneOf(s,w.id).name+' · '+w.label+'（待结算）');
  if(!s.players.some(p=>p.availableWorkers>0)){
    s.phase='resolution';s.cursor=-1;s.current=null;advance(s,rng);return;
  }
  const i=s.players.indexOf(p);
  for(let j=1;j<=s.players.length;j++){
    const next=s.players[(i+j)%s.players.length];if(next.availableWorkers>0){s.turnSeatId=next.id;return;}
  }
}
const edition='非官方原创教学改编：采用里长、草料、虫罐、辨声标记、进贡需求及德望等原版常用术语，借鉴五轮时序、差遣里长、交易培养与斗场竞逐。促织卡图、普通与高品级的分级和数值、资源池、两贡府、雇佣里长持续生效、保底休整及简化斗场都是原创适配；非官方完整数表、卡池或实体规则复刻。总战力为基础战力＋成长＋斗技，不等同品级。';
const ZONES=[
  ['wild','野外','野外寻促织；使用草料，可捕捉普通促织，也可用辨声标记捕捉高品级促织。'],
  ['market','市场','银两购买草料、扩大虫罐容量，或增雇一名下轮里长。'],
  ['train','培养','花费草料培养促织，提高成长与德。'],
  ['tribute','进贡','选择符合进贡需求的促织及贡府；全部提交后公开同府斗场竞逐。'],
  ['bazaar','繁华市集','出售促织、辨声标记或多余草料换取银两。'],
  ['rest','休整','个人保底工位，差遣里长休整可获取一份草料。']
];
const SPECIMENS=['秋纹','斑月','霜影','竹铃','铜星','墨羽','石溪','金桥','兰窗','青瓦','晨露','灯影'];
function makeDeck(kind,rng){
  return randomize(Array.from({length:24},(_,i)=>{
    const grade=kind==='ordinary'?1:2;
    return {id:kind+'-'+(i+1),name:(grade===1?'':'珍·')+SPECIMENS[i%12]+(i<12?'':'·秋'),
      kind,grade,base:(i%2)+(grade===1?1:3),technique:Math.floor(i/2)%2,
      growth:0,artVariant:i%5+1};
  }),rng);
}
const power=c=>c.base+c.growth+c.technique;
const publicCricket=c=>({...c,power:power(c)});
function freshZones(players){
  const n=players.length,restOwners=players.flatMap(p=>Array(p.workers).fill(p.id));
  return ZONES.map(([id,name,description])=>({
    id,name,description,
    slots:Array.from({length:id==='rest'?restOwners.length:id==='tribute'?n:Math.ceil(n/2)},(_,i)=>{
      const later=i>0;
      const label=id==='rest'?'个人休整 · '+players.find(p=>p.id===restOwners[i]).name:
        id==='tribute'?'第'+(i+1)+'贡席':later?'后位 '+(i+1):'先位';
      return {id:id+'-'+(i+1),index:i+1,label,uses:1,seatId:null,done:false,locked:false,
        ...(id==='rest'?{ownerId:restOwners[i]}:{})};
    })
  }));
}
const orders=r=>[
  {id:'virtue',name:'德府',minPower:2+Math.floor((r-1)/2),reward:{de:2,wang:1}},
  {id:'reputation',name:'名府',minPower:3+Math.floor((r-1)/2),reward:{de:1,wang:2}}
];
function refill(s){
  // Remaining wild specimens return to the bottom, then new ones drawn from top.
  for(const kind of ['ordinary','fine']){
    s.decks[kind].unshift(...s.wild[kind]);
    s.wild[kind]=[];
    const wanted=kind==='ordinary'?s.players.length+1:Math.max(2,s.players.length-1);
    while(s.decks[kind].length&&s.wild[kind].length<wanted)s.wild[kind].push(s.decks[kind].pop());
  }
}
function transfer(s,p,key,count){
  if(!Number.isInteger(count))throw Error('非法资源转移');
  if(count<0&&p[key]<-count)throw Error('资源不足');
  const delta=count>0?Math.min(count,s.bank[key]):count;
  p[key]+=delta;s.bank[key]-=delta;return delta;
}
export function setup({seats,options={},rng=Math.random}){
  ensureSeats(seats);
  const players=seats.map(({id,name,bot})=>({id,name:String(name||'里正'),bot:!!bot,
    workers:2,availableWorkers:2,pendingHire:0,coins:4,grass:3,jars:2,sound:0,de:1,wang:1,crickets:[],tributes:[],pendingTribute:null}));
  const s={version:meta.version,kind:options.kind||'friends',round:1,phase:'placement',turnSeatId:players[0].id,startSeatId:players[0].id,
    players,zones:freshZones(players),cursor:-1,current:null,bank:{coins:80-4*players.length,grass:80-3*players.length,sound:40},
    decks:{ordinary:makeDeck('ordinary',rng),fine:makeDeck('fine',rng)},wild:{ordinary:[],fine:[]},sold:[],offered:[],
    orders:orders(1),lastTribute:null,settledRounds:0,
    log:['第一轮准备：野外促织已出现，依次差遣里长；全员差遣完毕后才按区位结算。']};
  refill(s);return s;
}
export function view(s,seatId){
  // Older saved games retain their original descriptive strings. Canonicalize only the view;
  // do not migrate, reset or mutate the authoritative game state.
  const zones=s.zones.map(z=>{
    const def=ZONES.find(d=>d[0]===z.id);
    return {...z,name:def[1],description:def[2]};
  });
  return clone({me:seatId,mode:s.kind,round:s.round,totalRounds,phase:s.phase,turnSeatId:s.turnSeatId,startSeatId:s.startSeatId,zones,
    current:s.current,players:s.players.map(p=>({id:p.id,name:p.name,bot:p.bot,workers:p.workers,availableWorkers:p.availableWorkers,
      pendingHire:p.pendingHire,coins:p.coins,grass:p.grass,jars:p.jars,sound:p.sound,de:p.de,wang:p.wang,
      crickets:p.crickets.map(publicCricket),tributes:p.tributes,...(seatId===p.id?{pendingTribute:p.pendingTribute}:{})})),
    board:{bank:s.bank,wild:{ordinary:s.wild.ordinary.map(publicCricket),fine:s.wild.fine.map(publicCricket)},
      remaining:{ordinary:s.decks.ordinary.length,fine:s.decks.fine.length},orders:s.orders,lastTribute:s.lastTribute,settledRounds:s.settledRounds},
    edition,log:s.log});
}
function legalPlacement(s,p){
  return placementChoices(s).filter(a=>{
    const w=site(s,a.slotId),z=zoneOf(s,a.slotId);
    return (!w.ownerId||w.ownerId===p.id)&&(z.id==='rest'||!z.slots.some(x=>x.seatId===p.id))&&p.availableWorkers>0;
  });
}
function resolutionChoices(s,p){
  const w=site(s,s.current.slotId),later=w.index>1,z=s.current.zoneId;
  const opts=[],push=(id,label,kind,more)=>opts.push(choose(id,label,kind,{zoneId:z,slotId:w.id,...more}));
  if(z==='wild'){
    if(p.crickets.length<p.jars&&p.grass>=1){
      for(const kind of ['ordinary','fine']){
        if(kind==='fine'&&p.sound<2)continue;
        for(const c of s.wild[kind])push('catch:'+c.id,(kind==='fine'?'捕捉高品级促织 ':'捕捉普通促织 ')+c.name+' · 1草料'+(kind==='fine'?' + 2辨声标记':''),'catch',{cricketId:c.id,kindOfCricket:kind,power:power(c)});
      }
    }
    if(s.bank.sound>0){const amount=Math.min(s.bank.sound,later?2:1);push('listen','辨声 · +'+amount+'辨声标记','listen',{amount});}
  }else if(z==='market'){
    const food=later?3:2;
    if(p.coins>=1&&s.bank.grass>=food)push('buy-grass','购买草料 · 1银两换'+food+'草料','buy-grass',{amount:food});
    if(p.coins>=2&&p.jars<4)push('buy-jar','购买虫罐 · 2银两，容量+1','buy-jar',{amount:1});
    if(s.round<totalRounds&&p.coins>=3&&p.workers+p.pendingHire<3)push('hire','雇佣里长 · 3银两，下轮起+1里长','hire',{amount:1});
  }else if(z==='train'){
    for(const c of p.crickets)for(const amount of later?[1,2]:[1]){
      if(p.grass>=amount&&c.growth+amount<=3)push('train:'+c.id+':'+amount,'培养 '+c.name+' · '+amount+'草料换'+amount+'成长及'+amount+'德','train',{cricketId:c.id,amount});
    }
  }else if(z==='tribute'){
    for(const o of s.orders)for(const c of p.crickets){
      if(power(c)>=o.minPower)push('tribute:'+o.id+':'+c.id,'进贡 '+o.name+' · '+c.name+'（总战力'+power(c)+'）','tribute',{cricketId:c.id,orderId:o.id,power:power(c)});
    }
  }else if(z==='bazaar'){
    for(const c of p.crickets){const amount=2+c.growth;if(s.bank.coins>=amount)push('sell-cricket:'+c.id,'出售促织 '+c.name+' · +'+amount+'银两','sell-cricket',{cricketId:c.id,amount});}
    for(const amount of later?[1,2]:[1])if(p.sound>=amount&&s.bank.coins>=amount)push('sell-sound:'+amount,'出售'+amount+'辨声标记 · +'+amount+'银两','sell-sound',{amount});
    if(p.grass>=2&&s.bank.coins>=1)push('sell-grass','2草料兑1银两','sell-grass',{amount:1});
  }else if(z==='rest'){
    const amount=Math.min(1,s.bank.grass);push('rest','休整 · +'+amount+'草料','rest',{amount});
  }
  push('skip','本工位不执行行动','skip');
  return opts;
}
export function choices(s,seatId){
  if(!active(s,seatId))return [];
  const p=player(s,seatId);
  return s.phase==='placement'?legalPlacement(s,p):resolutionChoices(s,p);
}
function settleTributes(s,rng){
  const selected=s.players.filter(p=>p.pendingTribute);
  const contests=[];
  for(const o of s.orders){
    const candidates=selected.filter(p=>p.pendingTribute.orderId===o.id).map(p=>{
      const c=p.crickets.find(c=>c.id===p.pendingTribute.cricketId);
      return {seatId:p.id,cricket:publicCricket(c),power:power(c),roll:die(6,rng),order:site(s,p.pendingTribute.slotId).index,won:false};
    }).sort((a,b)=>b.power-a.power||b.roll-a.roll||a.order-b.order);
    if(!candidates.length)continue;
    const first=candidates[0];first.won=true;const victor=player(s,first.seatId);
    const index=victor.crickets.findIndex(c=>c.id===first.cricket.id);
    s.offered.push(victor.crickets.splice(index,1)[0]);victor.de+=o.reward.de;victor.wang+=o.reward.wang;
    victor.tributes.push({round:s.round,orderId:o.id,cricket:clone(first.cricket),de:o.reward.de,wang:o.reward.wang});
    note(s,victor.name+' 向'+o.name+'成功进贡：德+'+o.reward.de+'、望+'+o.reward.wang+'。');
    for(const failed of candidates.slice(1)){
      const p=player(s,failed.seatId);p.de++;note(s,p.name+' 本次斗场竞逐未获贡位，保留促织、德+1。');
    }
    contests.push({orderId:o.id,name:o.name,candidates,winnerSeatId:first.seatId});
  }
  s.lastTribute={round:s.round,contests};for(const p of s.players)p.pendingTribute=null;
}
function finishRound(s){
  s.settledRounds=s.round;s.current=null;
  if(s.round===totalRounds){
    s.phase='finished';s.turnSeatId=null;note(s,'五轮结束：德 × 望，得分最高的里正胜出。');return;
  }
  s.round++;const newIndex=(s.players.findIndex(p=>p.id===s.startSeatId)+1)%s.players.length;
  s.startSeatId=s.players[newIndex].id;s.turnSeatId=s.startSeatId;s.phase='placement';
  for(let i=0;i<s.players.length;i++){
    const p=s.players[(newIndex+i)%s.players.length];
    p.workers+=p.pendingHire;p.pendingHire=0;p.availableWorkers=p.workers;
    transfer(s,p,'coins',2);transfer(s,p,'grass',1);
  }
  s.cursor=-1;s.zones=freshZones(s.players);s.orders=orders(s.round);refill(s);
  note(s,'第'+s.round+'轮开始：按新先手顺序补充银两与草料，收回里长，刷新野外促织与进贡需求。');
}
function advance(s,rng){
  const queue=flatten(s);
  while(++s.cursor<queue.length){
    const w=queue[s.cursor],z=zoneOf(s,w.id);
    if(['bazaar','rest'].includes(z.id)&&s.lastTribute?.round!==s.round)settleTributes(s,rng);
    if(!w.seatId){w.done=true;continue;}
    s.current={zoneId:z.id,slotId:w.id,seatId:w.seatId,remaining:1};s.turnSeatId=w.seatId;return;
  }
  if(s.lastTribute?.round!==s.round)settleTributes(s,rng);
  finishRound(s);
}
function resolve(s,p,a,rng){
  switch(a.kind){
    case 'catch':{
      const group=s.wild[a.kindOfCricket],i=group.findIndex(c=>c.id===a.cricketId);
      transfer(s,p,'grass',-1);if(a.kindOfCricket==='fine')transfer(s,p,'sound',-2);
      p.crickets.push(group.splice(i,1)[0]);break;
    }
    case 'listen':transfer(s,p,'sound',a.amount);break;
    case 'buy-grass':transfer(s,p,'coins',-1);transfer(s,p,'grass',a.amount);break;
    case 'buy-jar':transfer(s,p,'coins',-2);p.jars++;break;
    case 'hire':transfer(s,p,'coins',-3);p.pendingHire++;break;
    case 'train':{
      transfer(s,p,'grass',-a.amount);p.crickets.find(c=>c.id===a.cricketId).growth+=a.amount;p.de+=a.amount;break;
    }
    case 'tribute':
      p.pendingTribute={orderId:a.orderId,cricketId:a.cricketId,slotId:a.slotId};break;
    case 'sell-cricket':{
      s.sold.push(p.crickets.splice(p.crickets.findIndex(c=>c.id===a.cricketId),1)[0]);transfer(s,p,'coins',a.amount);break;
    }
    case 'sell-sound':transfer(s,p,'sound',-a.amount);transfer(s,p,'coins',a.amount);break;
    case 'sell-grass':transfer(s,p,'grass',-2);transfer(s,p,'coins',1);break;
    case 'rest':transfer(s,p,'grass',a.amount);break;
    case 'skip':break;
  }
  note(s,p.name+' '+(a.zoneId==='tribute'?'已完成进贡选择（统一揭晓）。':a.label+'。'));
  site(s,a.slotId).done=true;advance(s,rng);
}
export function apply(state,seatId,command,rng=Math.random){
  if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令');
  const action=choices(state,seatId).find(c=>c.id===command.id);if(!action)throw Error('不能执行当前行动');
  const s=clone(state),p=player(s,seatId);
  if(action.kind==='place')place(s,p,action,rng);else resolve(s,p,action,rng);
  return s;
}
export function outcome(s){
  if(s.phase!=='finished')return null;
  const scores=s.players.map(p=>({seatId:p.id,name:p.name,de:p.de,wang:p.wang,score:p.de*p.wang})).sort((a,b)=>b.score-a.score);
  scores.forEach((x,i)=>{x.rank=i&&x.score===scores[i-1].score?scores[i-1].rank:i+1;});
  const leaders=scores.filter(x=>x.rank===1);
  return {reason:'five-rounds',rounds:totalRounds,scores,winners:leaders.map(x=>x.seatId),
    summary:leaders.map(x=>x.name).join('、')+(leaders.length>1?' 并列第一':' 获胜')+' · '+leaders[0].score+'分。'};
}
function preferred(v,opts,rng=()=>0){
  const p=v.players.find(x=>x.id===v.me),selfSlots=v.zones.flatMap(z=>z.slots.filter(x=>x.seatId===p.id).map(x=>({...x,zoneId:z.id})));
  const assigned=id=>selfSlots.some(x=>x.zoneId===id);
  const other=v.players.filter(x=>x.id!==p.id);
  const availableOrdinary=v.board.wild.ordinary;
  const availableFine=v.board.wild.fine;
  const hasCatch=p.crickets.length<p.jars&&p.grass>0&&(availableOrdinary.length||p.sound>=2&&availableFine.length);
  const maxPower=Math.max(0,...p.crickets.map(c=>c.power));
  const soonPower=assigned('wild')&&hasCatch?Math.max(0,...availableOrdinary.map(c=>c.power),...(p.sound>=2?availableFine.map(c=>c.power):[])):0;
  const projectedStrength=Math.max(maxPower,soonPower)+(assigned('train')&&p.grass>0?1:0);
  const needHonor=p.wang<=p.de;
  const collector=v.players.findIndex(x=>x.id===v.me)%2===1;
  const wildSlot=v.current?.zoneId==='wild'?v.zones.find(z=>z.id==='wild').slots.find(w=>w.id===v.current.slotId):null;
  const planFine=collector&&v.round<=3&&p.crickets.length<p.jars&&p.sound<2&&availableFine.length>0;
  
  const anyTrainable=p.crickets.some(c=>c.growth<3);
  return opts.map(a=>{
    let val=0;
    if(a.kind==='place'){
      const slot=v.zones.find(z=>z.id===a.zoneId).slots.find(w=>w.id===a.slotId),later=slot.index>1;
      switch(a.zoneId){
        case 'wild': val=(hasCatch?(p.crickets.length===0?30:18):p.crickets.length>=p.jars&&p.sound<2?11:4)+(later?2:0)+(planFine?(later?17:11):0);break;
        case 'market': val=(p.coins>=3&&p.workers+p.pendingHire<3&&v.round<=3?35:p.grass<=2?24:p.crickets.length>=p.jars&&p.coins>=2?17:8)+(later?4:0);break;
        case 'train':val=(p.grass>0&&(anyTrainable||soonPower?true:assigned('wild')&&hasCatch)?(needHonor?20:26):5)+(later?6:0);if(p.grass<2&&assigned('wild'))val-=9;break;
        case 'tribute': val=(projectedStrength>=v.board.orders[0].minPower?34:assigned('wild')&&hasCatch&&p.grass>=1?25:5)+(v.round===5?5:0)+(needHonor?7:0)-slot.index*.1;break;
        case 'bazaar':val=p.sound>=1&&p.coins<=2?23:p.crickets.length>=2&&p.coins<=2?18:p.grass>=3?9:3;break;
        case 'rest':val=p.grass<=1?20:p.grass<=2?13:1;break;
      }
      // In the first teaching round leave a legal wild→train sequence available to the learner.
      if(v.phase==='placement'&&p.bot&&v.round===1&&v.mode==='tutorial'&&['wild','train'].includes(a.zoneId))val-=90;
    }else{
      switch(a.kind){
        case 'catch':val=28+a.power*2+(p.crickets.length===0?8:0)+(a.kindOfCricket==='fine'&&collector?6:0);break;
        case 'listen':
          val=(p.crickets.length===0?12:p.sound<2?19:10)+a.amount;
          if(planFine&&((wildSlot?.index>1)||p.sound+a.amount>=2||v.round===1))val+=39;
          break;
        case 'buy-grass':val=(p.grass<=2?27:12)+a.amount;break;
        case 'buy-jar':val=p.crickets.length>=p.jars?22:7;break;
        case 'hire':val=v.round<=3?44:14;break;
        case 'train':{const c=p.crickets.find(c=>c.id===a.cricketId);val=26+a.amount*6+c.power*.8;break;}
        case 'tribute':{
          const o=v.board.orders.find(o=>o.id===a.orderId);
          const scoreGain=(p.de+o.reward.de)*(p.wang+o.reward.wang)-p.de*p.wang;
          const competition=other.filter(q=>v.zones.find(z=>z.id==='tribute').slots.some(slot=>slot.seatId===q.id))
            .filter(q=>q.crickets.some(c=>c.power>a.power)).length;
          val=36+scoreGain*.8+a.power*2-competition*3;break;
        }
        case 'sell-cricket':{const c=p.crickets.find(c=>c.id===a.cricketId);val=(p.coins<3?14:4)+a.amount-(c.power*2)-(p.crickets.length===1&&v.round<5?25:0);break;}
        case 'sell-sound':val=p.sound>=3?22:p.coins<3?16:8;break;
        case 'sell-grass':val=p.grass>=3?14:0;break;
        case 'rest':val=20+a.amount;break;
        case 'skip':val=a.zoneId==='rest'?-9:2;break;
      }
    }
    return {a,val:val+rng()*.04};
  }).sort((a,b)=>b.val-a.val)[0]?.a;
}
export function bot({view,choices,rng=Math.random}){
  const a=preferred(view,choices,rng);return a?{id:a.id}:null;
}
export function lesson(v,opts){
  if(v.phase==='finished')return {title:'五轮结算',text:'德值乘以望值就是总分，尽量兼顾两条轨道。同分并列。'};
  if(!opts.length)return {title:'观察时序',text:'里长先占位、不即时结算。留意先位与后位的数量差和其他人选位。'};
  const p=v.players.find(p=>p.id===v.me),occupied=v.zones.flatMap(z=>z.slots.filter(x=>x.seatId===p.id).map(x=>z.id));
  let a=preferred(v,opts),title='时序 · 差遣里长',text='差遣一名里长占据空工位。所有里长差遣完毕后才按野外、市场、培养、进贡、繁华市集、休整依次行动。';
  if(v.phase==='placement'&&v.round===1){
    const desired=!occupied.includes('wild')?'wild':'train';
    const option=opts.find(x=>x.kind==='place'&&x.zoneId===desired);
    if(option){a=option;title=desired==='wild'?'先差遣里长到野外':'再差遣里长到培养区';text=desired==='wild'?'手中有草料但尚无促织。先差遣里长到野外，占位后不会立刻捕捉。':'野外比培养区先结算。先差遣的里长可以为本轮培养准备促织。';}
  }else if(v.phase==='resolution'){
    switch(v.current.zoneId){
      case 'wild':title='野外捕捉促织';text='花1草料捕捉普通促织，高品级促织另需2辨声标记；虫罐已满或资源不足时，可辨声获得标记或跳过。';break;
      case 'market':title='准备长期资源';text='这里可购买草料、增加虫罐容量、雇佣里长。新里长从下一轮起才可差遣。';break;
      case 'train':title='培养促织与德';text='每支付1草料增加1成长和1德，后位可一次支付2份。成长上限3；成长与斗技、品级并非同一数值。';break;
      case 'tribute':title='满足一项进贡需求';text='使用总战力满足进贡需求的促织。各贡席选择在统一揭晓前保密；同府在简化斗场中按总战力、骰值和工位先后排名。成功得到德、望；落败得到1德并保留促织。';break;
      case 'bazaar':title='出售资源';text='这里可出售促织、辨声标记或草料换取银两。也应留意后续轮次的进贡需求，合理保留促织。';break;
      case 'rest':title='个人休整';text='没有目标工位时可差遣里长前往休整点，若公共供应还有草料就取1份。';break;
    }
  }
  return {title,text,...(a?{targetId:a.id}:{})};
}
