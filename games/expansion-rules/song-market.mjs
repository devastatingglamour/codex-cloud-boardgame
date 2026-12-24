// Original economic teaching adaptation: all menu cards, shops, guests and event values
// are independently authored. Secret decks remain in server state.
export const meta=Object.freeze({slug:'song-market',name:'大宋百商图',en:'Song Market',version:'1.0.0',minSeats:2,maxSeats:4,defaultSeats:2});
const shopTypes=[
 ['teahouse','茶馆',3,2,'pastry'],['pastry','糕饼铺',4,3,null],
 ['book','书坊',4,2,'painting'],['painting','字画铺',6,4,null],
 ['dye','染坊',4,2,'silk'],['silk','绸缎庄',6,4,null],
 ['spice','香料铺',5,3,'porcelain'],['porcelain','瓷器铺',7,5,null]
].map(([type,name,buildCost,visitIncome,boostTarget])=>({type,name,buildCost,visitIncome,boostTarget}));
const shopCards=shopTypes.flatMap((type,i)=>Array.from({length:5},(_,j)=>({...type,id:'shop-'+(i*5+j+1)})));
const MENU=[
 {id:'four',label:'四品',count:40,buyCost:1,income:1,names:['鲜笋面','芝麻团','豆腐羹','青菜饼','荷叶饭','麦茶','栗子粥','桂花糕']},
 {id:'three',label:'三品',count:24,buyCost:3,income:2,names:['莲子酥','香菇煨饭','松仁糕','豆皮卷','山药羹','梅子汤']},
 {id:'two',label:'二品',count:16,buyCost:5,income:3,names:['清蒸鱼','酱香笋','桂花醪','松茸羹']},
 {id:'one',label:'一品',count:16,buyCost:8,income:5,names:['锦盘时鲜','蜜渍八珍','莲池佳肴','玉盏珍馐']}
];
let menuN=0;
const menuCards=MENU.flatMap(t=>Array.from({length:t.count},(_,i)=>({
 id:'menu-'+(++menuN),tier:t.id,name:t.names[i%t.names.length],buyCost:t.buyCost,income:t.income})));
const guestTypes=[
 ['traveler','旅人',2,['teahouse','pastry']],['scholar','学士',2,['book','painting']],
 ['cloth','布商',3,['dye','silk']],['pilgrim','香客',2,['spice','porcelain']],
 ['artist','画客',3,['painting','spice']],['merchant','行商',3,['silk','porcelain']],
 ['visitor','游人',2,['pastry','painting']],['diner','食客',2,['teahouse','book']]
].map(([type,name,meals,visits])=>({type,name,meals,visits}));
const guests=guestTypes.flatMap((type,i)=>Array.from({length:6},(_,j)=>({...type,id:'guest-'+(i*6+j+1)})));
const eventTypes=[
 ['prosperity','市集兴旺',1,0],['rain','骤雨客少',-1,0],['gathering','雅集开席',0,1],['ordinary','街市如常',0,0]
].map(([type,name,mealDelta,shopBonus])=>({type,name,mealDelta,shopBonus}));
const events=eventTypes.flatMap((c,i)=>Array.from({length:2},(_,j)=>({...c,id:'event-'+(i*2+j+1)})));
const by=(items)=>new Map(items.map(c=>[c.id,c]));
const shops=by(shopCards),menus=by(menuCards),customerCards=by(guests),notices=by(events);
const baseNotice={id:null,...eventTypes[3]};
const clearing=[2,2,3,3,4,4,5,5];
const copy=x=>structuredClone(x);
const shuffle=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const moveToTop=(deck,id)=>{const i=deck.indexOf(id);if(i>=0)deck.push(deck.splice(i,1)[0]);};
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
const player=(s,id)=>s.players.find(p=>p.id===id);
const built=p=>p.plots.filter(x=>x.built);
const activeNotice=s=>notices.get(s.activeEvent)||baseNotice;
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>30)s.log.shift();};
const edition='非官方原创适配：借鉴清理地块、购买店铺及菜单、建造、备菜、雅阁洗牌与后厨、招待、八店和50银同时达成胜利的机制。本版店铺价格、联动、菜单牌值和客人/告示均为原创教学参数；一品使用固定收入，不含原版可能的随机收入或扩展竞拍，不是完整官方牌组。';
function pay(s,p,n){if(!Number.isInteger(n)||n<0||p.silver<n)throw Error('银两不足');p.silver-=n;s.economy.spent+=n;}
function gain(s,p,n){if(!Number.isInteger(n)||n<0)throw Error('收入无效');p.silver+=n;s.economy.earned+=n;}
function refillShops(s){
 while(s.shopMarket.length<4&&s.shopDeck.length)s.shopMarket.push(s.shopDeck.pop());
}
function refillGuests(s,rng){
 while(s.guestQueue.length<4){
  if(!s.guestDeck.length){s.guestDeck=shuffle(s.guestDiscard.splice(0),rng);if(!s.guestDeck.length)throw Error('客牌供应失衡');}
  const id=s.guestDeck.pop();
  if(notices.has(id)){
   if(s.activeEvent)s.guestDiscard.push(s.activeEvent);
   s.activeEvent=id;note(s,'告示更新：'+notices.get(id).name+'。');
  }else s.guestQueue.push({id,waitingSilver:0});
 }
}
function composition(ids){
 const out=Object.fromEntries(MENU.map(t=>[t.id,0]));for(const id of ids)out[menus.get(id).tier]++;return out;
}
export function setup({seats,options={},rng=Math.random}){
 if(!Array.isArray(seats)||seats.length<2||seats.length>4||new Set(seats.map(p=>p.id)).size!==seats.length||seats.some(p=>typeof p.id!=='string'||!p.id))throw Error('请使用2至4个独立席位');
 const menuSupply=Object.fromEntries(MENU.map(t=>[t.id,shuffle(menuCards.filter(c=>c.tier===t.id).map(c=>c.id),rng)]));
 const players=seats.map(({id,name,bot},i)=>({id,name:String(name||'掌柜'),bot:!!bot,silver:5+i,turns:0,lastService:null,
  plots:clearing.map((clearFee,k)=>({id:'plot-'+(k+1),index:k+1,clearFee,shopId:null,built:false})),
  yage:shuffle([...Array.from({length:6},()=>menuSupply.four.pop()),...Array.from({length:2},()=>menuSupply.three.pop())],rng),kitchen:[]}));
 const s={version:meta.version,kind:options.kind||'friends',phase:'purchase',round:1,turnCount:0,turnSeatId:players[0].id,purchased:false,players,
  menuSupply,shopDeck:shuffle(shopCards.map(c=>c.id),rng),shopMarket:[],guestDeck:shuffle([...guests,...events].map(c=>c.id),rng),
  guestDiscard:[],guestQueue:[],activeEvent:null,lastService:null,winnerId:null,
  economy:{initial:players.reduce((n,p)=>n+p.silver,0),spent:0,earned:0},
  log:['街市开张：先清理地块或购菜单，建造商铺，再备菜、招待客人。']};
 if(s.kind==='tutorial'){
  moveToTop(s.shopDeck,s.shopDeck.find(id=>shops.get(id).type==='teahouse'));
  const first=s.guestDeck.find(id=>customerCards.get(id)?.type==='traveler');
  const rest=s.guestDeck.filter(id=>id!==first&&customerCards.has(id)).slice(0,3);
  for(const id of [...rest,first])moveToTop(s.guestDeck,id);
 }
 refillShops(s);refillGuests(s,rng);return s;
}
const meals=(s,g)=>Math.max(1,Math.min(4,g.meals+activeNotice(s).mealDelta));
function shopBreakdown(s,p,guest){
 const own=built(p).map(plot=>({plot,c:shops.get(plot.shopId)}));
 return own.filter(x=>guest.visits.includes(x.c.type)).map(({plot,c})=>{
  const link=own.filter(x=>x.c.boostTarget===c.type).length,base=c.visitIncome,event=activeNotice(s).shopBonus;
  return {plotId:plot.id,shopId:c.id,name:c.name,type:c.type,base,link,event,income:base+link+event};
 });
}
function publicPlayer(p,seatId){
 return {id:p.id,name:p.name,bot:p.bot,silver:p.silver,turns:p.turns,builtCount:built(p).length,
  plots:p.plots.map(x=>({id:x.id,index:x.index,clearFee:x.clearFee,shop:x.shopId?shops.get(x.shopId):null,built:x.built})),
  yageCount:p.yage.length,kitchen:p.kitchen.map(id=>menus.get(id)),menuCount:p.yage.length+p.kitchen.length,
  ...(p.id===seatId?{ownYageComposition:composition(p.yage)}:{})};
}
export function view(s,seatId){
 return copy({me:seatId,mode:s.kind,phase:s.phase,round:s.round,turnCount:s.turnCount,turnSeatId:s.turnSeatId,purchased:s.purchased,
  players:s.players.map(p=>publicPlayer(p,seatId)),shopTypes,shopMarket:s.shopMarket.map(id=>shops.get(id)),shopReserveCount:s.shopDeck.length,
  menuTiers:MENU.map(({id,label,buyCost,income})=>({id,label,buyCost,income,remaining:s.menuSupply[id].length})),
  guestQueue:s.guestQueue.map((row,index)=>{const g=customerCards.get(row.id);return {...g,...row,index,effectiveMeals:meals(s,g)};}),
  event:activeNotice(s),lastService:s.lastService,ownLastService:player(s,seatId)?.lastService||null,target:{shops:8,silver:50},log:s.log,edition});
}
function purchaseChoices(s,p){
 const out=[];
 if(!s.purchased){
  const next=p.plots.find(x=>!x.shopId);
  if(next&&p.silver>=next.clearFee)for(const id of s.shopMarket){
   const c=shops.get(id);out.push(choose('buy-shop:'+id,'清地与买店铺 · '+c.name+' '+next.clearFee+'银','buy-shop',
     {shopId:id,plotId:next.id,cost:next.clearFee,buildCost:c.buildCost,type:c.type,visitIncome:c.visitIncome,boostTarget:c.boostTarget}));
  }
  for(const t of MENU)if(s.menuSupply[t.id].length&&p.silver>=t.buyCost)out.push(choose('buy-menu:'+t.id,'购买'+t.label+'菜单 · '+t.buyCost+'银','buy-menu',{tier:t.id,cost:t.buyCost,income:t.income}));
 }
 for(const x of p.plots.filter(x=>x.shopId&&!x.built)){
  const c=shops.get(x.shopId);if(p.silver>=c.buildCost)out.push(choose('build:'+x.id,'建造'+c.name+' · '+c.buildCost+'银','build',{plotId:x.id,shopId:c.id,cost:c.buildCost,type:c.type,visitIncome:c.visitIncome}));
 }
 out.push(choose('end-purchase','结束购买与建造','end-purchase'));return out;
}
export function choices(s,seatId){
 if(s.phase==='finished'||s.turnSeatId!==seatId)return [];
 const p=player(s,seatId);if(!p)return [];
 if(s.phase==='purchase')return purchaseChoices(s,p);
 if(s.phase==='prepare'){
  const out=[];
  if(p.silver>=3&&p.yage.length+p.kitchen.length>6)for(const id of p.kitchen){
   const c=menus.get(id);out.push(choose('remove-menu:'+id,'淘汰后厨 '+c.name+'（3银）','remove-menu',{cardId:id,tier:c.tier,cost:3}));}
  out.push(choose('skip-prepare','跳过备菜，开始招待','skip-prepare'));return out;
 }
 return s.guestQueue.flatMap((x,i)=>{
  if(p.silver<i)return [];
  const g=customerCards.get(x.id),shopIncome=shopBreakdown(s,p,g).reduce((n,x)=>n+x.income,0),mealCount=meals(s,g);
  return [choose('serve:'+x.id,'招待'+g.name+(i?' · 越过 '+i+'客（'+i+'银）':' · 队首免费'),'serve',
    {guestId:x.id,index:i,cost:i,mealCount,shopIncome,waitingSilver:x.waitingSilver,visits:g.visits})];
 });
}
function checkWin(s,p){
 if(built(p).length!==8||p.silver<50)return false;
 s.winnerId=p.id;s.phase='finished';s.turnSeatId=null;
 note(s,p.name+' 已建满八家商铺且至少有50银，立即胜出！');return true;
}
function serve(s,p,a,rng){
 const g=s.guestQueue[a.index],c=customerCards.get(g.id),event=activeNotice(s),before=p.silver;
 for(let i=0;i<a.index;i++)s.guestQueue[i].waitingSilver++;
 p.silver-=a.index;
 const waitingSilver=g.waitingSilver;p.silver+=waitingSilver;
 const draws=[],count=meals(s,c);
 for(let i=0;i<count;i++){
  if(!p.yage.length){p.yage=shuffle(p.kitchen.splice(0),rng);if(!p.yage.length)throw Error('菜单库存失衡');}
  const id=p.yage.pop(),card=menus.get(id);
  p.kitchen.push(id);draws.push({...card});
 }
 const visits=shopBreakdown(s,p,c),menuIncome=draws.reduce((n,x)=>n+x.income,0),shopIncome=visits.reduce((n,x)=>n+x.income,0);
 gain(s,p,menuIncome+shopIncome);
 s.lastService={seatId:p.id,guest:{...c,waitingSilver,effectiveMeals:count},event:{...event},skippedPaid:a.index,waitingSilver,
  draws,shops:visits,menuIncome,shopIncome,grossIncome:menuIncome+shopIncome+waitingSilver,netIncome:p.silver-before,silverBefore:before,silverAfter:p.silver};
 p.lastService=s.lastService;
 s.guestQueue.splice(a.index,1);s.guestDiscard.push(g.id);
 p.turns++;s.turnCount++;
 note(s,p.name+' 招待'+c.name+'：菜单收入'+menuIncome+'、商铺收入'+shopIncome+'、等待银'+waitingSilver+'，越客付'+a.index+'，现有'+p.silver+'银。');
 if(checkWin(s,p))return;
 refillGuests(s,rng);
 const i=s.players.indexOf(p);if(i===s.players.length-1)s.round++;
 s.turnSeatId=s.players[(i+1)%s.players.length].id;s.phase='purchase';s.purchased=false;
}
export function apply(state,seatId,command,rng=Math.random){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
 const a=choices(state,seatId).find(c=>c.id===command.id);if(!a)throw Error('该席位或当前阶段不可执行');
 const s=copy(state),p=player(s,seatId);
 switch(a.kind){
  case 'buy-shop':{
   const x=p.plots.find(x=>x.id===a.plotId),index=s.shopMarket.indexOf(a.shopId);
   pay(s,p,a.cost);x.shopId=s.shopMarket.splice(index,1)[0];s.purchased=true;refillShops(s);
   note(s,p.name+' 清理第'+x.index+'块地，获得'+shops.get(x.shopId).name+'的地契（尚未建造）。');break;
  }
  case 'buy-menu':{
   pay(s,p,a.cost);const id=s.menuSupply[a.tier].pop();p.kitchen.push(id);s.purchased=true;
   note(s,p.name+' 买入'+menus.get(id).name+'菜单，放进公开后厨。');break;
  }
  case 'build':{
   pay(s,p,a.cost);const x=p.plots.find(x=>x.id===a.plotId);x.built=true;
   note(s,p.name+' 建成'+shops.get(x.shopId).name+'（第'+built(p).length+'家商铺）。');break;
  }
  case 'end-purchase':s.phase='prepare';note(s,p.name+' 完成购买与建造。');break;
  case 'remove-menu':{
   pay(s,p,3);const i=p.kitchen.indexOf(a.cardId),[id]=p.kitchen.splice(i,1);s.menuSupply[menus.get(id).tier].unshift(id);
   s.phase='serve';note(s,p.name+' 备菜淘汰'+menus.get(id).name+'，归回相应品级供应。');break;
  }
  case 'skip-prepare':s.phase='serve';note(s,p.name+' 跳过备菜。');break;
  case 'serve':serve(s,p,a,rng);return s;
 }
 checkWin(s,p);return s;
}
export function outcome(s){
 if(s.phase!=='finished')return null;
 const winner=player(s,s.winnerId);
 const scores=s.players.map(p=>({seatId:p.id,name:p.name,silver:p.silver,builtCount:built(p).length,turns:p.turns}))
  .sort((a,b)=>(a.seatId===s.winnerId?-1:b.seatId===s.winnerId?1:b.builtCount-a.builtCount||b.silver-a.silver));
 scores.forEach((p,i)=>p.rank=i+1);
 return {summary:winner.name+' 最先建满八家商铺并持有'+winner.silver+'银，获胜。',winners:[winner.id],reason:'eight-and-fifty',
  scores,rounds:s.round,turns:s.turnCount};
}
function expectedMenu(v,p,count){
 const rates=Object.fromEntries(v.menuTiers.map(t=>[t.id,t.income]));
 const comp=p.ownYageComposition||{},ownTotal=Object.values(comp).reduce((n,x)=>n+x,0);
 const ownValue=Object.entries(comp).reduce((n,[k,x])=>n+x*rates[k],0);
 const kitchenValue=p.kitchen.reduce((n,c)=>n+c.income,0);
 const fromYage=Math.min(count,ownTotal),fromNext=count-fromYage;
 // The actual order is hidden. Use expected value over the known composition only.
 return (ownTotal?fromYage*ownValue/ownTotal:0)+(p.menuCount?fromNext*(ownValue+kitchenValue)/p.menuCount:0);
}
function preferred(v,opts,rng=()=>0){
 const p=v.players.find(p=>p.id===v.me);const built=p.plots.filter(x=>x.built).map(x=>x.shop);
 if(v.phase==='purchase'){
  const build=opts.filter(x=>x.kind==='build');
  if(build.length)return build.map(a=>({a,value:a.visitIncome*1.3-a.cost*.28+v.guestQueue.filter(g=>g.visits.includes(a.type)).length+rng()*.02}))
    .sort((a,b)=>b.value-a.value)[0].a;
  const shops=opts.filter(x=>x.kind==='buy-shop');
  const potentialMenu=opts.filter(x=>x.kind==='buy-menu'&&x.tier!=='four');
  // Invest in deck quality occasionally if sufficient capital remains to clear and build.
  if(!v.purchased&&p.builtCount>=1&&p.builtCount<=5&&p.menuCount<10&&v.players.indexOf(p)%2===1&&v.round<=6){
   const upgrade=potentialMenu.filter(a=>p.silver-a.cost>=4)
    .sort((a,b)=>(b.income-b.cost*.17)-(a.income-a.cost*.17))[0];
   if(upgrade)return upgrade;
  }
  if(shops.length){
   return shops.map(a=>{
     const visits=v.guestQueue.filter(g=>g.visits.includes(a.type)).length,link=built.filter(c=>c.boostTarget===a.type).length,
       outgoing=a.boostTarget?built.filter(c=>c.type===a.boostTarget).length:0;
     const affordable=p.silver>=a.cost+a.buildCost;
     return {a,value:(affordable?4:0)+(a.visitIncome+link+outgoing)*1.7+visits*1.15-a.buildCost*.62+rng()*.25};
   }).sort((a,b)=>b.value-a.value)[0].a;
  }
  return opts.find(x=>x.kind==='end-purchase');
 }
 if(v.phase==='prepare'){
  const upgrades=p.kitchen.filter(c=>c.tier!=='four').length+Object.entries(p.ownYageComposition||{}).reduce((n,[k,x])=>n+(k==='four'?0:x),0);
  if(p.builtCount>=2&&p.builtCount<8&&p.menuCount>=8&&upgrades>=3&&p.silver>=8&&v.round%2===0){
   const remove=opts.find(x=>x.kind==='remove-menu'&&x.tier==='four');if(remove)return remove;
  }
  return opts.find(x=>x.kind==='skip-prepare');
 }
 if(v.phase==='serve')return opts.map(a=>({a,value:a.shopIncome+a.waitingSilver+expectedMenu(v,p,a.mealCount)-a.cost+rng()*.035}))
   .sort((a,b)=>b.value-a.value)[0]?.a;
 return opts[0];
}
export function bot({view:v,choices:opts,rng=Math.random}){
 const a=preferred(v,opts,rng)||opts[0];return a?{id:a.id}:null;
}
export function lesson(v,opts){
 if(v.phase==='finished')return {title:'经营结算',text:'最先拥有八家已建成商铺且银两不少于50的掌柜获胜。回看最后一张客人账单，确认等待银、菜品和商铺联动的收益。'};
 if(!opts.length)return {title:'观察其他掌柜经营',text:'店铺地契不等于已建成的商铺。看一看客人排队、告示与公开后厨；雅阁顺序始终保密。'};
 const p=v.players.find(p=>p.id===v.me);
 let a=preferred(v,opts),title,text;
 if(v.phase==='purchase'){
  let tutorial;
  if(v.round===1&&p.builtCount===0){
   tutorial=opts.find(a=>a.kind==='build'&&p.plots.find(x=>x.id===a.plotId)?.shop?.type==='teahouse')||
    opts.find(a=>a.kind==='buy-shop'&&a.type==='teahouse');
  }
  if(tutorial)a=tutorial;
  if(a?.kind==='buy-shop'){
   title='清地并取得店铺地契';text='付下一块地基的清理费，取得公开店铺牌。此时还只是地契，必须另付建造费才能营业；每回合至多购买一张菜单或店铺。';
  }else if(a?.kind==='build'){
   title='把地契建成营业的商铺';text='按店铺建造费支付银两。购买与建造是不同动作；已有地契可以不限次数依次建造，只有建成的店铺才产生拜访收入。';
  }else if(a?.kind==='buy-menu'){
   title='改善菜单';text='菜单购入直接进入公开后厨。雅阁用完后才将后厨洗回雅阁。注意现金与之后的建店预算。';
  }else{title='结束购买与建造';text='可以不买或暂缓建造；确认结束后进入备菜阶段。';}
 }else if(v.phase==='prepare'){
  if(v.round===1)a=opts.find(x=>x.kind==='skip-prepare');
  title='备菜与精简菜单';text='本阶段最多一次付3银，淘汰公开后厨里一张菜单并归回其原品级，操作后菜牌总数至少6张；也可直接跳过。';
 }else{
  if(v.round===1)a=opts.find(x=>x.kind==='serve'&&x.index===0&&v.guestQueue[0]?.type==='traveler')||a;
  title='招待客人并查看实际账单';text='右首客免费；跨过每一位客人付1银累在其牌上，所选客的等待银归你。翻出实际菜单后依次放进后厨，再结算已建受访商铺及联动、告示收入。';
 }
 return {title,text,...(a?{targetId:a.id}:{})};
}
