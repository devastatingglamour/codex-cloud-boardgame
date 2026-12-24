// Original six-sided habitat teaching adaptation. All animal patterns and supply
// counts are independently specified; unrevealed reserve order is server-only.
export const meta=Object.freeze({slug:'harmonies',name:'自然和弦',en:'Harmonies',version:'1.0.0',minSeats:1,maxSeats:4,defaultSeats:2});
const COLORS={gray:'山石',blue:'河流',brown:'树干',green:'树冠',yellow:'田野',red:'建筑'};
export const SUPPLY=Object.freeze({gray:23,blue:23,brown:21,green:19,yellow:19,red:15});
const types=[
 ['duck','绿头鸭',[[0,0,'blue',1],[1,0,'yellow',1]],[2,5,9,14]],
 ['kingfisher','翠鸟',[[0,0,'green',1],[1,0,'blue',1]],[3,7,12]],
 ['rabbit','野兔',[[0,0,'yellow',1],[1,0,'yellow',1],[0,1,'green',1]],[3,8,14]],
 ['crane','白鹤',[[0,0,'blue',1],[1,0,'blue',1],[-1,0,'gray',1]],[4,9,15]],
 ['fox','赤狐',[[0,0,'green',1],[1,0,'yellow',1],[1,1,'yellow',1]],[4,9,15]],
 ['deer','梅花鹿',[[0,0,'green',2],[1,0,'yellow',1],[0,1,'green',1]],[5,11,18]],
 ['squirrel','松鼠',[[0,0,'green',2],[1,0,'green',1]],[3,7,12]],
 ['woodpecker','啄木鸟',[[0,0,'green',3],[1,0,'green',2]],[5,11]],
 ['owl','林鸮',[[0,0,'green',3],[1,0,'gray',2]],[5,12]],
 ['goat','山羊',[[0,0,'gray',2],[1,0,'gray',1]],[3,7,12]],
 ['marmot','旱獭',[[0,0,'gray',1],[1,0,'yellow',1],[0,1,'gray',2]],[5,11]],
 ['otter','水獭',[[0,0,'blue',1],[1,0,'blue',1],[0,1,'green',1]],[4,9,15]],
 ['swallow','家燕',[[0,0,'red',2],[1,0,'blue',1]],[4,9,15]],
 ['butterfly','凤蝶',[[0,0,'green',1],[-1,0,'yellow',1],[1,0,'yellow',1]],[3,8,14]],
 ['sparrow','麻雀',[[0,0,'red',2],[1,0,'green',1],[0,1,'green',2]],[5,11]],
 ['turtle','池龟',[[0,0,'blue',1],[1,0,'blue',1],[0,1,'gray',1]],[4,9,15]],
].map(([kind,name,p,scoreTrack])=>({kind,name,pattern:p.map(([q,r,color,height])=>({q,r,color,height})),scoreTrack}));
const cards=types.flatMap(t=>[1,2].map(i=>({...t,id:'animal-'+t.kind+'-'+i})));
const catalog=new Map(cards.map(c=>[c.id,c]));
const steps=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const positions=[];
for(let r=-2;r<=2;r++)for(let q=-2;q<=2;q++)if(Math.abs(q+r)<=2)positions.push({q,r});
positions.push({q:3,r:-1},{q:3,r:-2},{q:-3,r:1},{q:-3,r:2});
const key=(q,r)=>q+','+r;
const at=(board,q,r)=>board.find(c=>c.q===q&&c.r===r);
const nearby=(board,c)=>steps.map(([q,r])=>at(board,c.q+q,c.r+r)).filter(Boolean);
const mapBoard=board=>new Map(board.map(c=>[key(c.q,c.r),c]));
const top=c=>c?.stack?.at(-1);
const copy=x=>structuredClone(x);
const note=(s,line)=>{s.log.push(line);if(s.log.length>40)s.log.shift();};
const shuffle=(items,rng)=>{for(let i=items.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;};
const threshold=[40,70,90,110,130,140,150,160];
const edition='非官方原创适配：保留拿取三枚地形圆片、六角地形叠层、动物栖地图样旋转、安置方块与独立地貌计分的核心机制。本版为23格原创地图、120枚地形、32张原创动物卡及河流式计分；不包含官方完整牌库、B面岛屿、自然之灵扩展或原版数值的完整复刻。';
const select=(id,label,kind,fields={})=>({id,label,kind,...fields});
const publicAnimal=(a)=>{const c=catalog.get(a.id);return {...c,placed:a.placed,max:c.scoreTrack.length,score:a.placed?c.scoreTrack[a.placed-1]:0};};
const player=(s,id)=>s.players.find(p=>p.id===id);
export function rotate(q,r,rotation){
 for(let n=0;n<rotation;n++)[q,r]=[-r,q+r];
 return {q,r};
}
export function canPlace(c,color){
 if(!c||c.animal||!Object.hasOwn(COLORS,color))return false;
 const h=c.stack.length;
 if(!h)return true;
 if(color==='gray')return h<3&&c.stack.every(x=>x==='gray');
 if(color==='brown')return h<2&&c.stack.every(x=>x==='brown');
 if(color==='green')return h<=2&&c.stack.every(x=>x==='brown');
 if(color==='red')return h===1&&['red','brown','gray'].includes(top(c));
 return false;
}
function matchesOn(map,card,q,r,rot){
 const anchor=map.get(key(q,r));if(!anchor||anchor.animal)return false;
 return card.pattern.every(p=>{
  const z=rotate(p.q,p.r,rot),c=map.get(key(q+z.q,r+z.r));
  return c&&c.stack.length===p.height&&top(c)===p.color;
 });
}
export function matchingPatterns(board,card){
 const map=mapBoard(board),out=[];
 for(const c of board){
  if(c.animal||top(c)!==card.pattern[0].color||c.stack.length!==card.pattern[0].height)continue;
  for(let rotation=0;rotation<6;rotation++)if(matchesOn(map,card,c.q,c.r,rotation))out.push({q:c.q,r:c.r,rotation});
 }
 return out;
}
// Grid distances are actual graph shortest paths, not geometric distance or a
// count of every node in a branch. Each connected blue component uses its diameter.
function components(board,predicate){
 const cells=new Map(board.filter(predicate).map(c=>[key(c.q,c.r),c])),seen=new Set(),out=[];
 for(const [id,cell] of cells){if(seen.has(id))continue;seen.add(id);const group=[cell];
  for(let i=0;i<group.length;i++)for(const [dq,dr] of steps){
   const c=group[i],k=key(c.q+dq,c.r+dr);if(cells.has(k)&&!seen.has(k)){seen.add(k);group.push(cells.get(k));}
  }
  out.push(group);
 }return out;
}
function diameter(group){
 const map=mapBoard(group);let longest=1;
 for(const start of group){const queue=[start],distance=new Map([[key(start.q,start.r),1]]);
  for(let i=0;i<queue.length;i++){const c=queue[i],dist=distance.get(key(c.q,c.r));
   for(const [dq,dr] of steps){const id=key(c.q+dq,c.r+dr);if(map.has(id)&&!distance.has(id)){
    distance.set(id,dist+1);longest=Math.max(longest,dist+1);queue.push(map.get(id));
   }}
  }
 }return longest;
}
const heightPoints=[0,1,3,7];
export function scoreBoard(board,animalCards=[]){
 let trees=0,mountains=0,buildings=0,fields=0,river=0,riverLength=0;
 for(const c of board){
  if(top(c)==='green')trees+=heightPoints[c.stack.length];
  if(top(c)==='gray'&&nearby(board,c).some(x=>top(x)==='gray'))mountains+=heightPoints[c.stack.length];
  if(top(c)==='red'&&c.stack.length===2&&new Set(nearby(board,c).map(top).filter(Boolean)).size>=3)buildings+=5;
 }
 fields=5*components(board,c=>top(c)==='yellow').filter(g=>g.length>=2).length;
 for(const g of components(board,c=>top(c)==='blue'))riverLength=Math.max(riverLength,diameter(g));
 river=riverLength<=6?[0,0,2,5,8,11,15][riverLength]:15+4*(riverLength-6);
 const animals=animalCards.reduce((n,a)=>n+(a.placed?catalog.get(a.id).scoreTrack[a.placed-1]:0),0);
 return {trees,mountains,fields,buildings,river,animals,total:trees+mountains+fields+buildings+river+animals,riverLength};
}
function points(p){return scoreBoard(p.board,[...p.cards,...p.completed]);}
const animalCount=p=>p.cards.concat(p.completed).reduce((n,c)=>n+c.placed,0);
const empty=p=>p.board.filter(c=>!c.stack.length).length;
function refillMarket(s){
 while(s.market.length<(s.players.length===1?3:5)&&s.animalDeck.length)s.market.push(s.animalDeck.shift());
}
function fillGroup(s,g){if(s.bag.length<3)return false;g.tokens=s.bag.splice(0,3);return true;}
function markFinal(s,reason){
 if(!s.lastRound){s.lastRound=true;s.finalReason=reason;note(s,reason==='space'?'有玩家只剩不超过2个空格，本轮为最后一轮。':'地形袋不足补给，本轮为最后一轮。');}
}
function endGame(s){
 s.phase='finished';s.turnSeatId=null;s.pickedGroup=null;s.pending=[];
 note(s,'最后一轮全部结束，分别结算地貌与动物得分。');
}
export function setup({seats,options={},rng=Math.random}){
 if(!Array.isArray(seats)||seats.length<1||seats.length>4||new Set(seats.map(p=>p.id)).size!==seats.length||seats.some(x=>!x.id))throw Error('须有1至4位不同玩家');
 const solo=seats.length===1,bag=shuffle(Object.entries(SUPPLY).flatMap(([color,n])=>Array(n).fill(color)),rng),animalDeck=shuffle(cards.map(c=>c.id),rng);
 if(options.kind==='tutorial'){
  for(const color of ['blue','yellow','green'].reverse()){const i=bag.indexOf(color);bag.unshift(bag.splice(i,1)[0]);}
  const i=animalDeck.indexOf('animal-duck-1');animalDeck.unshift(animalDeck.splice(i,1)[0]);
 }
 const s={mode:options.kind||'friends',players:seats.map(x=>({id:x.id,name:x.name,bot:!!x.bot,board:positions.map(c=>({...c,stack:[],animal:null})),
  cards:[],completed:[],turns:0})),bag,animalDeck,groups:Array.from({length:solo?3:5},(_,i)=>({id:'group-'+(i+1),tokens:[]})),
  market:[],discardedTokens:[],discardedAnimals:[],turnSeatId:seats[0].id,round:1,phase:'draft',pickedGroup:null,pending:[],
  takenAnimal:false,swapped:false,lastRound:false,finalReason:null,log:[]};
 for(const g of s.groups)fillGroup(s,g);refillMarket(s);
 note(s,solo?'单人自然景观：每回合选一组，未选两组移出。':'第1轮开始，每位玩家选择一组三枚地形圆片。');
 return s;
}
function playerView(p){return {id:p.id,name:p.name,bot:p.bot,board:p.board,cards:p.cards.map(publicAnimal),completed:p.completed.map(publicAnimal),score:points(p),turns:p.turns,emptyCount:empty(p),animals:animalCount(p)};}
export function view(s,seatId){
 return copy({me:seatId,mode:s.mode,phase:s.phase,round:s.round,currentSeatId:s.turnSeatId,turnSeatId:s.turnSeatId,
  solo:s.players.length===1,lastRound:s.lastRound,finalReason:s.finalReason,pickedGroup:s.pickedGroup,pending:s.pending,
  groups:s.groups,market:s.market.map(id=>publicAnimal({id,placed:0})),players:s.players.map(playerView),
  takenAnimal:s.takenAnimal,swapped:s.swapped,canSwap:s.players.length===1&&s.phase==='finish'&&!s.takenAnimal&&!s.swapped&&s.animalDeck.length>0&&s.market.length>0,
  supplyCount:s.bag.length,animalSupplyCount:s.animalDeck.length,discardedCount:s.discardedTokens.length,discardedAnimalCount:s.discardedAnimals.length,
  colors:COLORS,soloThresholds:threshold,edition,log:s.log});
}
export function choices(s,seatId){
 if(s.phase==='finished'||s.turnSeatId!==seatId)return [];
 const p=player(s,seatId);if(!p)return [];
 const out=[];
 if(!s.pickedGroup)for(const g of s.groups)if(g.tokens.length===3)
  out.push(select('draft:'+g.id,'选取 '+g.tokens.map(c=>COLORS[c]).join('／'),'draft',{groupId:g.id}));
 if(s.pickedGroup&&s.pending.length)for(const color of new Set(s.pending))for(const c of p.board)if(canPlace(c,color))
  out.push(select('place:'+color+':'+key(c.q,c.r),'放置'+COLORS[color]+'（'+c.q+','+c.r+'）','place',{color,q:c.q,r:c.r}));
 if(!s.takenAnimal&&!s.swapped&&p.cards.length<4)for(const id of s.market)
  out.push(select('animal:take:'+id,'拿取动物卡 · '+catalog.get(id).name,'takeAnimal',{cardId:id}));
 for(const a of p.cards){const c=catalog.get(a.id);if(a.placed>=c.scoreTrack.length)continue;
  for(const m of matchingPatterns(p.board,c))out.push(select('animal:place:'+a.id+':'+key(m.q,m.r)+':'+m.rotation,
   '安置'+c.name+'方块（'+m.q+','+m.r+'，旋转'+(m.rotation*60)+'°）','placeAnimal',{cardId:a.id,...m}));
 }
 if(s.pickedGroup&&!s.pending.length){
  if(s.players.length===1&&!s.takenAnimal&&!s.swapped&&s.animalDeck.length)for(const id of s.market)
   out.push(select('animal:swap:'+id,'单人弃换动物 · '+catalog.get(id).name,'swapAnimal',{cardId:id}));
  out.push(select('endTurn','结束回合，结算并补给','endTurn'));
 }
 return out;
}
function advance(s,p){
 p.turns++;
 if(empty(p)<=2)markFinal(s,'space');
 const solo=s.players.length===1;
 if(solo){
  for(const g of s.groups)s.discardedTokens.push(...g.tokens.splice(0));
  if(!s.lastRound&&s.bag.length<9)markFinal(s,'supply');
  if(s.lastRound){endGame(s);return;}
  for(const g of s.groups)fillGroup(s,g);
 }else{
  const g=s.groups.find(g=>g.id===s.pickedGroup);
  if(!fillGroup(s,g))markFinal(s,'supply');
  if(s.lastRound&&s.players.at(-1).id===p.id){endGame(s);return;}
 }
 refillMarket(s);
 const i=s.players.indexOf(p);
 if(i===s.players.length-1)s.round++;
 s.turnSeatId=s.players[(i+1)%s.players.length].id;
 s.phase='draft';s.pickedGroup=null;s.pending=[];s.takenAnimal=false;s.swapped=false;
}
export function apply(state,seatId,command){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
 const a=choices(state,seatId).find(c=>c.id===command.id);
 if(!a)throw Error('当前席位或阶段的非法动作');
 const s=copy(state),p=player(s,seatId);
 switch(a.kind){
  case 'draft':{
   const g=s.groups.find(g=>g.id===a.groupId);s.pickedGroup=g.id;s.pending=g.tokens.splice(0);s.phase='place';
   note(s,p.name+' 选取 '+s.pending.map(c=>COLORS[c]).join('／')+'。');break;
  }
  case 'place':{
   const c=at(p.board,a.q,a.r);c.stack.push(a.color);s.pending.splice(s.pending.indexOf(a.color),1);
   note(s,p.name+' 放置'+COLORS[a.color]+'，地形高度'+c.stack.length+'。');
   if(!s.pending.length)s.phase='finish';break;
  }
  case 'takeAnimal':{
   s.market.splice(s.market.indexOf(a.cardId),1);p.cards.push({id:a.cardId,placed:0});s.takenAnimal=true;
   note(s,p.name+' 拿取动物卡 '+catalog.get(a.cardId).name+'。');break;
  }
  case 'placeAnimal':{
   const item=p.cards.find(c=>c.id===a.cardId),c=catalog.get(item.id);
   at(p.board,a.q,a.r).animal={cardId:c.id,kind:c.kind,name:c.name};item.placed++;
   note(s,p.name+' 安置'+c.name+'，累计'+item.placed+'枚方块、'+c.scoreTrack[item.placed-1]+'分。');
   if(item.placed===c.scoreTrack.length)p.completed.push(p.cards.splice(p.cards.indexOf(item),1)[0]);
   break;
  }
  case 'swapAnimal':{
   const i=s.market.indexOf(a.cardId);s.discardedAnimals.push(s.market[i]);s.market[i]=s.animalDeck.shift();s.swapped=true;
   note(s,p.name+' 弃换公共动物卡（此回合不再拿牌）。');break;
  }
  case 'endTurn':advance(s,p);break;
 }
 return s;
}
function soloRating(total){const soloLevel=threshold.filter(n=>total>=n).length;return {soloLevel,soloThreshold:threshold[soloLevel-1]||0};}
export function outcome(s){
 if(s.phase!=='finished')return null;
 const scores=s.players.map(p=>{const parts=points(p);return {seatId:p.id,name:p.name,score:parts.total,total:parts.total,parts,animals:animalCount(p),turns:p.turns};})
  .sort((a,b)=>b.total-a.total||b.animals-a.animals);
 scores.forEach((p,i)=>{p.rank=i===0||p.total!==scores[i-1].total||p.animals!==scores[i-1].animals?i+1:scores[i-1].rank;});
 const winners=scores.filter(p=>p.rank===1).map(p=>p.seatId),solo=s.players.length===1;
 const rating=solo?soloRating(scores[0].total):{};
 return {summary:solo?'单人景观完成，共'+scores[0].total+'分，太阳评级'+rating.soloLevel+'/8。':
  scores.filter(p=>p.rank===1).map(p=>p.name).join('、')+' 获胜'+(winners.length>1?'（并列）':'')+'，共'+scores[0].total+'分。',winners,scores,rounds:s.round,
  reason:s.finalReason,solo,...rating};
}
// Planning functions only inspect a seat's publicly projected landscape and
// remaining legitimate options. No reserve order, RNG state or other engine state.
function habitatPotential(board,cards){
 // Evaluate each possible rotated habitat against exact known terrain, while
 // acknowledging fillable empty cells. Count only best promise for each anchor.
 const m=mapBoard(board);let value=0;
 for(const a of cards){
  let best=0,complete=0;
  for(const c of board){if(c.animal)continue;
   const first=a.pattern[0],h=c.stack.length;
   if(h&&!(top(c)===first.color&&h===first.height)&&!((top(c)==='brown'&&first.color==='green'&&h<first.height)||(top(c)==='gray'&&first.color==='gray'&&h<first.height)||(first.color==='red'&&canPlace(c,'red')&&first.height===h+1)))continue;
   for(let rot=0;rot<6;rot++){
    let exact=0,possible=true;
    for(const x of a.pattern){
     const d=rotate(x.q,x.r,rot),cell=m.get(key(c.q+d.q,c.r+d.r));
     if(!cell){possible=false;break;}
     if(top(cell)===x.color&&cell.stack.length===x.height){exact++;continue;}
     if(!cell.stack.length)continue;
     if(cell.animal||!(cell.stack.length<x.height&&((top(cell)==='brown'&&x.color==='green')||(top(cell)==='gray'&&x.color==='gray')||(x.color==='red'&&canPlace(cell,'red'))))){possible=false;break;}
    }
    if(possible){best=Math.max(best,exact/a.pattern.length);if(exact===a.pattern.length)complete++;}
   }
  }
  const next=a.placed?a.scoreTrack[a.placed]-a.scoreTrack[a.placed-1]:a.scoreTrack[0];
  value+=next*(best*.85+Math.min(complete,3)*1.1);
 }
 return value;
}
function terrainPreference(board,c,color){
 const n=nearby(board,c),open=n.filter(x=>!x.stack.length).length,adj=n.map(top),h=c.stack.length;
 const support=color==='brown'?(h?1:0)+open*.08:color==='gray'?h*.8+(adj.includes('gray')?1.1:0):color==='blue'?(adj.includes('blue')?1.2:.1)+open*.15:
 color==='yellow'?(adj.includes('yellow')?1.4:.15):color==='red'?(h?1.8:.45)+new Set(adj.filter(Boolean)).size*.35:0;
 return support+(h?.35:0)+(color==='green'&&h?1:0);
}
function chooseMove(v,opts,rng=()=>0){
 const p=v.players.find(p=>p.id===v.me),board=p?.board;if(!board)return opts[0];
 const placeAnimal=opts.filter(a=>a.kind==='placeAnimal');
 if(placeAnimal.length)return placeAnimal.map(a=>{
  const card=p.cards.find(x=>x.id===a.cardId),next=card.scoreTrack[card.placed]-card.score;
  return {a,value:next+(card.placed===card.max-1?1:0)+rng()*.05};
 }).sort((a,b)=>b.value-a.value)[0].a;
 const draft=opts.filter(a=>a.kind==='draft'),place=opts.filter(a=>a.kind==='place'),take=opts.filter(a=>a.kind==='takeAnimal');
 const market=v.market.filter(c=>take.some(a=>a.cardId===c.id));
 if(take.length){
  const match=market.map(c=>({c,m:matchingPatterns(board,c).length})).filter(x=>x.m).sort((a,b)=>b.m*b.c.scoreTrack[0]-a.m*a.c.scoreTrack[0]);
  if(match.length)return take.find(a=>a.cardId===match[0].c.id);
 }
 const base=scoreBoard(board).total;
 function moveValue(color,c,active){
  const physical=terrainPreference(board,c,color);c.stack.push(color);
  const score=(scoreBoard(board).total-base)*1.5+physical+habitatPotential(board,active)*1.15;
  c.stack.pop();return score;
 }
 if(draft.length){
  // Select a useful group through local one-piece potential, useful chains and
  // color variety; each real placement is still re-evaluated at its own step.
  const active=p.cards.length?p.cards:market.slice(0,3),counts={};
  for(const color of new Set(v.groups.flatMap(g=>g.tokens))){
   let best=-Infinity;for(const c of board)if(canPlace(c,color))best=Math.max(best,moveValue(color,c,active));counts[color]=best;
  }
  return draft.map(a=>{
   const g=v.groups.find(x=>x.id===a.groupId);
   const pairs=(g.tokens.includes('brown')&&g.tokens.includes('green')?1.5:0)+(g.tokens.filter(x=>x==='gray').length>=2?1.0:0)+(g.tokens.filter(x=>x==='blue').length>=2?1.0:0);
   return {a,value:g.tokens.reduce((n,c)=>n+counts[c],0)+pairs+rng()*.25};
  }).sort((a,b)=>b.value-a.value)[0].a;
 }
 if(place.length){
  const active=p.cards.length?p.cards:market.slice(0,3);
  // Prefer a base before a possible topper when the same group contains both.
  return place.map(a=>{
   const c=at(board,a.q,a.r),h=c.stack.length;
   const chain=!h&&a.color==='brown'&&v.pending.includes('green')?1.7:!h&&a.color==='gray'&&v.pending.filter(c=>c==='gray').length>1?1.4:0;
   return {a,value:moveValue(a.color,c,active)+chain+rng()*.07};
  }).sort((a,b)=>b.value-a.value)[0].a;
 }
 if(take.length&&p.cards.length<3&&market.length){
  const best=market.map(c=>({c,value:habitatPotential(board,[c])+rng()*.1})).sort((a,b)=>b.value-a.value)[0];
  if(best.value>.9)return take.find(a=>a.cardId===best.c.id);
 }
 const swap=opts.filter(x=>x.kind==='swapAnimal');
 if(swap.length&&p.cards.length<4){
  const worst=swap.map(a=>({a,value:habitatPotential(board,[v.market.find(c=>c.id===a.cardId)])})).sort((a,b)=>a.value-b.value)[0];
  if(worst.value<.75)return worst.a;
 }
 return opts.find(a=>a.kind==='endTurn')||opts[0];
}
export function bot({view:v,choices:opts,rng=Math.random}){
 const a=chooseMove(copy(v),opts,rng);return a?{id:a.id}:null;
}
export function lesson(v,opts){
 if(v.phase==='finished')return {title:'景观终局',text:'依次核对树木、山脉、田野、建筑、最长河流及动物分；同分时以已安置动物数为准。单人按太阳评级。'};
 if(!opts.length)return {title:'观察景观',text:'每回合必须拿满三枚圆片并放完。动物图样必须匹配顶色及整个栈的高度，只能旋转，不可镜像。'};
 const p=v.players.find(p=>p.id===v.me),first=v.round===1&&p.turns===0,a0=opts.find(x=>x.kind==='placeAnimal');
 let a,title,text;
 if(first&&p.board.every(c=>!c.stack.length)&&!v.pickedGroup){
  a=opts.find(x=>x.kind==='draft'&&v.groups.find(g=>g.id===x.groupId)?.tokens.join(',')==='blue,yellow,green');
 }
 if(a){title='选择一整组地形';text='选这一组河流、田野及树冠；三枚都需放完，但顺序任意。';}
 else if(first&&!v.takenAnimal&&v.pickedGroup&&v.pending.includes('blue')&&opts.some(x=>x.kind==='takeAnimal'&&x.cardId==='animal-duck-1')){
  a=opts.find(x=>x.kind==='takeAnimal'&&x.cardId==='animal-duck-1');title='取得绿头鸭动物卡';text='只有河流旁边恰有一枚田野圆片时，才能在河流格安置绿头鸭方块。';
 }else if(a0){a=a0;title='安置动物方块';text='图样已完整匹配；确认可旋转的方向，将动物放在指定起点格。该格从此不可继续叠放，其余匹配格可复用。';}
 else if(first&&v.pending.includes('blue')&&p.board.every(c=>!c.stack.length)){
  a=opts.find(x=>x.kind==='place'&&x.color==='blue'&&x.q===0&&x.r===0);title='放置第一枚河流';text='先把河流放在中央。';
 }else if(first&&v.pending.includes('yellow')&&v.pending.length===2){
  const b=p.board.find(c=>top(c)==='blue');
  if(b)a=opts.find(x=>x.kind==='place'&&x.color==='yellow'&&steps.some(([dq,dr])=>x.q===b.q+dq&&x.r===b.r+dr));
  title='形成绿头鸭栖地';text='把田野放到河流相邻空格。动物图样可六向旋转；两个地形均须一层。';
 }
 if(!a)a=chooseMove(copy(v),opts);
 if(!title){
  if(a?.kind==='draft'){title='选择一组三枚地形';text='选择公开的一整组。你的景观须能放完全部三枚；空格可以放任意颜色。';}
  else if(a?.kind==='place'){title='依次放置地形';text='按地形叠放规则逐枚选择合法格。树干最多两层，树冠可盖在树干上；山石最多三层，建筑只允许特定单层基底。河流与田野不可叠。';}
  else if(a?.kind==='takeAnimal'){title='规划新的动物栖地';text='每回合最多取一张动物卡，未完成牌最多四张；匹配图样后可多次安置该卡方块。';}
  else if(a?.kind==='swapAnimal'){title='单人弃换公共动物';text='本回合没有取动物卡，可弃换一张公开牌，但本回合不能再拿新牌。';}
  else{title='完成本回合';text='三枚都已放完，可在结束之前继续合法安置动物。补给不足或空格不超过2时触发终局，其他席完成同轮。';}
 }
 return {title,text,...(a?{targetId:a.id}:{})};
}

