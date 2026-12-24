// Independent implementation of the 70-card basic game. No publisher artwork,
// transcribed card text, virtual money, accounts or external dependencies.
export class RuleError extends Error {
  constructor(code, message, status = 400) {
    super(message); this.name='RuleError'; this.code=code; this.status=status;
  }
}
function need(test,code,message,status=400) { if (!test) throw new RuleError(code,message,status); }
const suits = ['green','yellow','purple','black'];
const specials = {escape:5,pirate:5,tigress:1,king:1,mermaid:2};
export function buildDeck() {
  return [...suits.flatMap(suit => Array.from({length:14},(_,i)=>({id:suit+'-'+(i+1),type:'number',suit,rank:i+1}))),
    ...Object.entries(specials).flatMap(([type,n])=> Array.from({length:n},(_,i)=>({id:type+'-'+(i+1),type,suit:null,rank:null})))];
}
const kind = p => p.card.type==='tigress' ? p.mode : p.card.type;
export function leadSuit(plays) {
  const p=plays.find(p=>kind(p)!=='escape');
  return p?.card.type==='number'?p.card.suit:null;
}
export function legalCards(hand,plays) {
  const suit=leadSuit(plays);
  return suit && hand.some(c=>c.type==='number' && c.suit===suit)
    ? hand.filter(c=>c.type!=='number' || c.suit===suit) : hand.slice();
}
// Determine a winner over the entire table; the circular character hierarchy
// cannot be implemented by a normal pairwise ranking or sorting comparator.
export function resolveTrick(plays) {
  need(Array.isArray(plays)&&plays.length>0,'EMPTY_TRICK','空墩不能判定。');
  const types=plays.map(kind);
  const first=t=>types.indexOf(t), count=t=>types.filter(x=>x===t).length;
  const king=first('king'), pirate=first('pirate'), mermaid=first('mermaid');
  let index,reason,characterBonus=0;
  if(mermaid>=0 && king>=0) {
    index=mermaid;characterBonus=40;reason='美人鱼俘获骷髅王，即使同墩有海盗也由美人鱼吃墩。';
  } else if(king>=0) {
    index=king;characterBonus=30*count('pirate');reason='没有美人鱼，骷髅王压过海盗和数字牌。';
  } else if(pirate>=0) {
    index=pirate;characterBonus=20*count('mermaid');reason='海盗压过美人鱼和数字牌；同级以先出者吃墩。';
  } else if(mermaid>=0) {
    index=mermaid;reason='美人鱼压过数字牌；同级以先出者吃墩。';
  } else {
    const suit=leadSuit(plays);
    let top=-1;
    for(let i=0;i<plays.length;i++){
      const c=plays[i].card;
      if(c.type!=='number')continue;
      const v=c.suit==='black'?14+c.rank:c.suit===suit?c.rank:-1;
      if(v>top){top=v;index=i;}
    }
    if(index===undefined){index=0;reason='全员打出白旗（扬帆牌），最先出白旗者吃墩。';}
    else reason=plays[index].card.suit==='black'?'本墩没有角色牌，最大的黑色海盗旗（王牌）吃墩。':'没有王牌或角色牌，引牌花色中数字最大者吃墩。';
  }
  const flagBonus=plays.reduce((n,{card:c})=>n+(c.type==='number'&&c.rank===14?(c.suit==='black'?20:10):0),0);
  return {winnerId:plays[index].playerId,reason,bonus:flagBonus+characterBonus};
}
export function scoreRound(handSize,bid,won,potentialBonus=0) {
  const hit=bid===won;
  const base=bid===0?(hit?10:-10)*handSize:hit?20*bid:-10*Math.abs(bid-won);
  const bonus=hit?potentialBonus:0;
  return {base,bonus,potentialBonus,delta:base+bonus};
}
function randomBelow(n) {
  const v=new Uint32Array(1),limit=0x100000000-(0x100000000%n);
  do { globalThis.crypto.getRandomValues(v); } while(v[0]>=limit);
  return v[0]%n;
}
function shuffledDeck(){
  const a=buildDeck();
  for(let i=a.length-1;i>0;i--){const j=randomBelow(i+1);[a[i],a[j]]=[a[j],a[i]];}
  return a;
}
function cleanName(raw) {
  need(typeof raw==='string','BAD_NAME','请输入昵称。');
  const s=raw.trim();
  need([...s].length>=1&&[...s].length<=16&&!/[\u0000-\u001f\u007f-\u009f\u202a-\u202e\u2066-\u2069]/u.test(s),
      'BAD_NAME','昵称需要 1–16 个可见字符。');
  return s;
}
function newSeat(id,name,bot=false,ghost=false) {
  need(typeof id==='string'&&id.length>0,'BAD_SEAT','座位标识无效。');
  return {id,name:cleanName(name),bot,ghost,hand:[],bid:null,won:0,potentialBonus:0,score:ghost?null:0};
}
export function createRoom({code,ownerId,name}) {
  return {code,ownerId,version:1,phase:'lobby',round:0,rounds:10,handSize:0,twoPlayer:false,playOrder:[],
    dealerId:null,turnId:null,players:[newSeat(ownerId,name)],trick:[],lastTrick:null,history:[],winners:[]};
}
export function addPlayer(room,{id,name}) {
  need(room.phase==='lobby','STARTED','已经开局，不能中途入座。',409);
  need(room.players.length<8,'FULL','房间最多 8 席。',409);
  need(!room.players.some(p=>p.id===id),'DUPLICATE_SEAT','这个座位已经存在。',409);
  const p=newSeat(id,name);
  const next=structuredClone(room);
  next.players.push(p);next.version++;
  return next;
}
const seat=(r,id)=>r.players.find(p=>p.id===id);
function activeSeats(r){return r.players.filter(p=>!p.ghost);}
function after(r,id) {const a=activeSeats(r);return a[(a.findIndex(p=>p.id===id)+1)%a.length].id;}
function beginTrick(r,leader){
  const ghost=r.players.find(p=>p.ghost);
  if(!ghost){
    const ids=r.players.map(p=>p.id), i=ids.indexOf(leader);
    r.playOrder=[...ids.slice(i),...ids.slice(0,i)];
  } else if(leader===ghost.id){
    // The French publisher reference clarifies the English booklet: when
    // Graybeard leads, the original leader of this round always plays second.
    const starter=after(r,r.dealerId);r.playOrder=[ghost.id,starter,after(r,starter)];
  } else {
    r.playOrder=[leader,ghost.id,after(r,leader)];
  }
  r.turnId=leader;
}
function strength(c,mode) {
  const t=c.type==='tigress'?mode:c.type;
  return t==='escape'?0:t==='king'?60:t==='pirate'?50:t==='mermaid'?44:c.rank+(c.suit==='black'?20:0);
}
function handOrder(a,b){
  const k=c=>c.type==='number'?suits.indexOf(c.suit)*15+c.rank:70+Object.keys(specials).indexOf(c.type);
  return k(a)-k(b);
}
function botBid(hand,tableSize) {
  const factor=Math.min(1,3/tableSize);
  return Math.max(0,Math.min(hand.length,Math.round(hand.reduce((s,c)=>{
    if(c.type==='king')return s+0.85;
    if(c.type==='pirate'||c.type==='tigress')return s+0.73;
    if(c.type==='mermaid')return s+0.55;
    if(c.type==='escape')return s;
    return s+factor*(c.suit==='black'?0.35+0.46*(c.rank/14):0.4*(c.rank/14)**3);
  },0))));
}
function beginRound(r) {
  r.round++;r.phase='bidding';r.turnId=null;
  r.dealerId=r.dealerId===null?r.players[0].id:after(r,r.dealerId);
  r.trick=[];r.lastTrick=null;r.playOrder=[];r.handSize=Math.min(r.round,Math.floor(70/r.players.length));
  const deck=shuffledDeck(), n=r.players.length, dealer=r.players.findIndex(p=>p.id===r.dealerId);
  for(const p of r.players){p.hand=[];p.bid=null;p.won=0;p.potentialBonus=0;}
  for(let i=0;i<r.handSize;i++)for(let j=1;j<=n;j++)r.players[(dealer+j)%n].hand.push(deck.pop());
  for(const p of r.players){if(p.ghost)continue;p.hand.sort(handOrder);if(p.bot)p.bid=botBid(p.hand,n);}
}
function seatOrThrow(r,id){
  const p=seat(r,id);
  need(!!p&&!p.bot,'FORBIDDEN','这个座位不能执行这项操作。',403);return p;
}
const botNames=['星潮','银帆','墨鱼','月礁','罗盘','砂鹭','流云'];
function start(r,id,bots=0){
  need(r.phase==='lobby','WRONG_PHASE','牌局已开始。',409);
  need(id===r.ownerId,'HOST_ONLY','只有房主可以开局。',403);
  need(Number.isInteger(bots)&&bots>=0&&bots<=7&&r.players.length+bots<=8,'BAD_BOTS','真人和机器人合计最多 8 席。');
  need(r.players.length+bots>=2,'TOO_FEW','至少需要 2 席，可用机器人补足。',409);
  for(let i=0;i<bots;i++){
    let botId='bot-'+(i+1);while(seat(r,botId))botId+='b';
    r.players.push(newSeat(botId,botNames[i],true));
  }
  r.twoPlayer=r.players.length===2;
  if(r.twoPlayer){
    let ghostId='graybeard';while(seat(r,ghostId))ghostId+='g';
    r.players.push(newSeat(ghostId,'灰胡子',true,true));
  }
  beginRound(r);
}
function bid(r,p,val){
  need(r.phase==='bidding','WRONG_PHASE','现在不是下注阶段。',409);
  need(p.bid===null,'BID_LOCKED','你的下注已锁定。',409);
  need(Number.isInteger(val)&&val>=0&&val<=r.handSize,'INVALID_BID','下注（预测吃墩数）必须是 0 到本轮手牌数之间的整数。');
  p.bid=val;
  if(activeSeats(r).every(x=>x.bid!==null)){r.phase='playing';beginTrick(r,after(r,r.dealerId));}
}
function finishRound(r){
  r.turnId=null;
  const results=activeSeats(r).map(p=>{
    const score=scoreRound(r.handSize,p.bid,p.won,p.potentialBonus);p.score+=score.delta;
    return {id:p.id,bid:p.bid,won:p.won,...score,total:p.score};
  });
  r.history.push({round:r.round,handSize:r.handSize,results});
  if(r.round<r.rounds)r.phase='roundEnd';
  else {
    r.phase='finished';
    const eligible=activeSeats(r);const top=Math.max(...eligible.map(p=>p.score));r.winners=eligible.filter(p=>p.score===top).map(p=>p.id);
  }
}
function play(r,p,id,mode){
  need(r.phase==='playing','WRONG_PHASE','现在不能出牌。',409);
  need(r.turnId===p.id,'OUT_OF_TURN','还没轮到你。',409);
  const index=p.hand.findIndex(c=>c.id===id);need(index>=0,'NO_CARD','手上没有这张牌。');
  const card=p.hand[index];
  if(card.type==='tigress')need(mode==='pirate'||mode==='escape','TIGRESS_MODE','请选择母老虎作为海盗还是白旗（扬帆牌）。');
  else need(mode===undefined||mode===null,'UNEXPECTED_MODE','只有母老虎可以切换身份。');
  need(p.ghost||legalCards(p.hand,r.trick).some(c=>c.id===id),'FOLLOW_SUIT','手里有引牌花色：请跟花色或出特殊牌。',409);
  p.hand.splice(index,1);r.trick.push({playerId:p.id,card,mode:card.type==='tigress'?mode:null});
  if(r.trick.length<r.players.length){r.turnId=r.playOrder[r.trick.length];return;}
  const outcome=resolveTrick(r.trick), winner=seat(r,outcome.winnerId);
  winner.won++;
  if(winner.ghost){outcome.bonus=0;outcome.reason+=' 灰胡子吃墩，但不计分。';}
  else winner.potentialBonus+=outcome.bonus;
  const num=r.players.reduce((t,s)=>t+s.won,0);
  r.lastTrick={round:r.round,number:num,plays:r.trick,...outcome};r.trick=[];
  if(num===r.handSize)finishRound(r); else beginTrick(r,winner.id);
}
// Bot policy only sees its own hand, bid, tricks won, and the public center.
function chooseBotPlay(p,trick){
  const candidates=legalCards(p.hand,trick).flatMap(card=>(card.type==='tigress'?['pirate','escape']:[null]).map(mode=>({playerId:p.id,card,mode})));
  const want=p.won<p.bid;
  const evaluation=c=>{
    const wins=resolveTrick([...trick,c]).winnerId===p.id;
    const power=strength(c.card,c.mode);
    if(!trick.length)return want?power:-power;
    if(want)return wins?200+power:-power; // cannot currently win: shed a low card
    return wins?-power:200+power;          // can duck: shed the strongest losing card
  };
  return candidates.reduce((best,c)=>evaluation(c)>evaluation(best)?c:best);
}
function runBots(r){
  let guards=0;
  while(r.phase==='playing'&&seat(r,r.turnId)?.bot){
    if(++guards>60)throw new Error('Unexpected bot loop');
    const p=seat(r,r.turnId);
    if(p.ghost){const card=p.hand[0];play(r,p,card.id,card.type==='tigress'?'escape':null);}
    else{const c=chooseBotPlay(p,r.trick);play(r,p,c.card.id,c.mode);}
  }
}
export function applyAction(room,playerId,action) {
  seatOrThrow(room,playerId);need(action&&typeof action==='object','BAD_ACTION','缺少操作。');
  const r=structuredClone(room),p=seat(r,playerId);
  switch(action.type){
    case 'start':start(r,playerId,action.bots);break;
    case 'bid':bid(r,p,action.value);break;
    case 'play':play(r,p,action.cardId,action.mode);break;
    case 'next':need(r.phase==='roundEnd','WRONG_PHASE','这一轮尚未结束，或整局已经结算。',409);beginRound(r);break;
    default:throw new RuleError('BAD_ACTION','未知操作。');
  }
  runBots(r);r.version++;return r;
}
// Never return room itself, even to the host. Subscription and HTTP use this same
// whitelist, and secrets, undealt cards and other seats’ hands are not serialized.
function projectedLastTrick(r) {
  const trick=r.lastTrick;
  // Its persisted result may contain earlier terminology. Render only the reason from
  // the public played cards (stable card IDs/types); never change old saved state,
  // actual winner, points or history.
  if(!trick || !Array.isArray(trick.plays) || !trick.plays.length)return trick;
  const reason=resolveTrick(trick.plays).reason+(seat(r,trick.winnerId)?.ghost?' 灰胡子吃墩，但不计分。':'');
  return {...trick,reason};
}
export function project(r,playerId){
  const p=seatOrThrow(r,playerId);
  const publicBids=r.phase!=='bidding'&&r.phase!=='lobby';
  const won=r.players.reduce((s,x)=>s+x.won,0);
  const dto={
    code:r.code,version:r.version,ownerId:r.ownerId,me:playerId,phase:r.phase,round:r.round,rounds:r.rounds,handSize:r.handSize,twoPlayer:r.twoPlayer,
    dealerId:r.dealerId,turnId:r.turnId,leadSuit:leadSuit(r.trick),
    trickNumber:r.round===0?0:Math.min(r.handSize,won+1),
    players:r.players.map(x=>({id:x.id,name:x.name,bot:x.bot,ghost:x.ghost,bid:publicBids||x.id===playerId?x.bid:null,
      bidLocked:x.bid!==null,won:x.won,score:x.score,handCount:x.hand.length})),
    hand:p.hand,legalCardIds:r.phase==='playing'&&r.turnId===playerId?legalCards(p.hand,r.trick).map(c=>c.id):[],
    trick:r.trick,lastTrick:projectedLastTrick(r),history:r.history,winners:r.winners
  };
  return structuredClone(dto);
}
