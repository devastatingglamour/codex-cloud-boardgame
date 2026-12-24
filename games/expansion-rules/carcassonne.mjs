// Original Carcassonne teaching adaptation: legal tile placement, genuine
// feature connectivity, majority scoring, and completed-city farmer scoring.
import {TEMPLATES,TILE_IDS,STARTER,tileById,rotateTile,localRegions} from './carcassonne-tiles.mjs';
import {legalPlacements,analyzeBoard,regionKey,majority} from './carcassonne-topology.mjs';
import {chooseCarcassonneMove,carcassonneLesson} from './carcassonne-bot.mjs';
export const meta=Object.freeze({slug:'carcassonne',name:'卡卡颂',en:'Carcassonne',version:'1.0.0',minSeats:2,maxSeats:5,defaultSeats:2});
const typeNames={road:'道路（旅人）',city:'城市（骑士）',monastery:'修道院（修士）',field:'田野（农夫）'};
const edition='非官方原创适配：采用72片（含固定起始板块）的24类原创地形，独立道路、城市、修道院及半边田野连接、米宝多数计分和终局农夫计分。原创板块数量/图样不等于实体官方完整牌组，不包含扩展。';
const copy=x=>structuredClone(x),pOf=(s,id)=>s.players.find(p=>p.id===id);
const select=(id,label,kind,fields={})=>({id,label,kind,...fields});
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>50)s.log.shift();};
const shuffle=(a,rng)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function makePlaced(id,x,y,rotation){return {...rotateTile(tileById(id),rotation),x,y,meeple:null};}
function award(s,c,stage){
 if(!c.occupants.length||s.scoredFeatures.includes(c.id))return;
 const winners=majority(c),ev={turn:s.turn,stage,type:c.type,componentId:c.id,tileIds:c.tileIds,points:c.points,winners,meeples:c.occupants,completedCities:c.completedCities};
 for(const id of winners)pOf(s,id).score+=c.points;
 s.scoreHistory.push(ev);s.lastScoring.push(ev);s.scoredFeatures.push(c.id);
 if(stage==='completed'){
  for(const member of c.regions){
   const t=s.board.find(t=>t.id===member.tileId);
   if(t?.meeple?.regionId===member.regionId){pOf(s,t.meeple.seatId).meeples++;t.meeple=null;}
  }
 }
 note(s,(stage==='final'?'终局':'完成')+typeNames[c.type]+'：'+winners.map(id=>pOf(s,id).name).join('、')+' 各得'+c.points+'分'+(stage==='completed'?'，所有该区域米宝返还。':'。'));
}
function scoreCompleted(s){
 const {components}=analyzeBoard(s.board);
 for(const c of components)if(c.complete&&c.type!=='field'&&c.occupants.length)award(s,c,'completed');
}
function finish(s){
 // Retain the remaining deployed meeples on the final board for an inspectable
 // physical-style result. Only completed non-field components returned earlier.
 const {components}=analyzeBoard(s.board);
 for(const c of components)if(c.occupants.length)award(s,c,'final');
 s.phase='finished';s.turnSeatId=null;s.currentTileId=null;s.newTileId=null;
 note(s,'牌堆已真实耗尽，未完成地形及田野农夫全部结算。');
}
function draw(s){
 while(s.deck.length){
  const id=s.deck.shift(),tile=tileById(id);
  if(legalPlacements(s.board,tile).length){s.currentTileId=id;s.newTileId=null;s.phase='place';return;}
  s.discarded.push(id);
  note(s,'抽到'+tile.name+'但四个方向均无任何合法相邻位，移出该片，原席重新抽牌。');
 }
 finish(s);
}
export function setup({seats,options={},rng=Math.random}){
 if(!Array.isArray(seats)||seats.length<2||seats.length>5||seats.some(p=>!p.id)||new Set(seats.map(p=>p.id)).size!==seats.length)throw Error('卡卡颂须有2至5位不同玩家');
 const deck=shuffle(TILE_IDS.filter(id=>id!==STARTER),rng);
 if(options.kind==='tutorial'){
  const index=deck.findIndex(id=>tileById(id).kind==='cityCap');
  deck.unshift(deck.splice(index,1)[0]);
 }
 const s={mode:options.kind||'friends',players:seats.map(x=>({id:x.id,name:x.name,bot:!!x.bot,score:0,meeples:7,turns:0})),
  board:[makePlaced(STARTER,0,0,0)],deck,currentTileId:null,discarded:[],newTileId:null,
  phase:'place',turnSeatId:seats[0].id,turn:1,round:1,lastScoring:[],scoreHistory:[],scoredFeatures:[],log:[]};
 note(s,'起始地形已放在中央。每回合公开抽一片，旋转拼接，然后选择是否部署一枚米宝。');
 draw(s);return s;
}
export function view(s,id){
 const topo=analyzeBoard(s.board),current=s.currentTileId?tileById(s.currentTileId):null;
 return copy({me:id,mode:s.mode,phase:s.phase,turnSeatId:s.turnSeatId,currentSeatId:s.turnSeatId,turn:s.turn,round:s.round,
  players:s.players,board:s.board,currentTile:current,newTileId:s.newTileId,newTile:s.board.find(t=>t.id===s.newTileId)||null,
  components:topo.components,deckCount:s.deck.length,discardedCount:s.discarded.length,discardedTiles:s.discarded.map(tileById),placedCount:s.board.length,
  lastScoring:s.lastScoring,scoreHistory:s.scoreHistory,edition,typeNames,log:s.log});
}
export function choices(s,id){
 if(s.phase==='finished'||s.turnSeatId!==id)return [];
 const p=pOf(s,id);if(!p)return [];
 if(s.phase==='place'){
  const t=tileById(s.currentTileId);
  return legalPlacements(s.board,t).map(m=>select('tile:place:'+t.id+':'+m.x+','+m.y+':'+m.rotation,
   '拼接'+t.name+'（'+m.x+','+m.y+'，旋转'+(m.rotation*90)+'°）','placeTile',{tileId:t.id,...m}));
 }
 const t=s.board.find(t=>t.id===s.newTileId),topo=analyzeBoard(s.board),out=[];
 if(p.meeples>0)for(const r of localRegions(t)){
  const c=topo.byRegion.get(regionKey(t.id,r.id));
  if(c&&!c.occupants.length)out.push(select('meeple:'+t.id+':'+r.id,'部署米宝 · '+typeNames[r.type],'placeMeeple',
   {tileId:t.id,regionId:r.id,type:r.type,componentId:c.id,points:c.points,openPorts:c.openPorts,complete:c.complete,completedCityCount:c.completedCityCount}));
 }
 out.push(select('meeple:skip:'+t.id,'不派米宝，结算本回合','skipMeeple',{tileId:t.id}));
 return out;
}
function nextTurn(s,p){
 p.turns++;s.lastScoring=[];
 scoreCompleted(s);
 const index=s.players.indexOf(p);
 if(!s.deck.length){finish(s);return;}
 s.turn++;if(index===s.players.length-1)s.round++;
 s.turnSeatId=s.players[(index+1)%s.players.length].id;
 s.newTileId=null;s.currentTileId=null;draw(s);
}
export function apply(state,id,command){
 if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
 const a=choices(state,id).find(x=>x.id===command.id);
 if(!a)throw Error('当前席位或阶段不可执行此操作');
 const s=copy(state),p=pOf(s,id);
 if(a.kind==='placeTile'){
  const t=makePlaced(a.tileId,a.x,a.y,a.rotation);s.board.push(t);s.newTileId=t.id;s.currentTileId=null;s.phase='meeple';
  note(s,p.name+' 旋转拼接'+t.name+' 至（'+t.x+','+t.y+'），选择是否派米宝。');
 }else{
  if(a.kind==='placeMeeple'){
   const t=s.board.find(t=>t.id===a.tileId);if(t.meeple||p.meeples<=0)throw Error('米宝供应或板块占领异常');
   t.meeple={seatId:id,regionId:a.regionId,type:a.type};p.meeples--;
   note(s,p.name+' 部署米宝到'+typeNames[a.type]+'。');
  }else note(s,p.name+' 保留米宝，不在本片部署。');
  nextTurn(s,p);
 }
 return s;
}
export function outcome(s){
 if(s.phase!=='finished')return null;
 const scores=s.players.map(({id:seatId,name,score,turns,meeples})=>({seatId,name,score,turns,meeples})).sort((a,b)=>b.score-a.score);
 scores.forEach((p,i)=>{p.rank=i&&p.score===scores[i-1].score?scores[i-1].rank:i+1;});
 const winners=scores.filter(p=>p.rank===1).map(p=>p.seatId);
 return {summary:scores.filter(p=>p.rank===1).map(p=>p.name).join('、')+' 获胜'+(winners.length>1?'（并列）':'')+'，共'+scores[0].score+'分。',
  winners,scores,reason:'deck-exhausted',placed:s.board.length,discarded:s.discarded.length,rounds:Math.ceil(s.players.reduce((n,p)=>n+p.turns,0)/s.players.length),
  turns:s.players.reduce((n,p)=>n+p.turns,0)};
}
export function bot({view:v,choices:opts,rng=Math.random}){const a=chooseCarcassonneMove(v,opts,rng);return a?{id:a.id}:null;}
export function lesson(v,opts){return carcassonneLesson(v,opts);}

