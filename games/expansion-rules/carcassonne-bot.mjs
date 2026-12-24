// A deterministic public-information board-game strategy. No access to the
// unobserved draw order; all candidate placements come from legal choices.
import {rotateTile,localRegions} from './carcassonne-tiles.mjs';
import {analyzeBoard,regionKey,majority} from './carcassonne-topology.mjs';
function claimValue(c,v,p){
 if(c.occupants.length||p.meeples<=0)return -Infinity;
 if(c.complete&&c.type!=='field')return c.points+1.2;
 const nearEnd=v.deckCount<13,ending=v.deckCount===0,scarce=p.meeples<=1?.9:p.meeples===2?.35:0;
 if(ending)return c.points-0.1;
 if(c.type==='field')return c.points*(nearEnd?1.05:.85)+Math.min(1.5,c.openPorts*.075)-(nearEnd?.3:2.4)-scarce*3;
 if(c.type==='city')return c.points*(nearEnd?.95:1.3)+.65-(c.openPorts-1)*.5-scarce;
 if(c.type==='road')return c.points+.35-(c.openPorts-1)*.5-scarce;
 if(c.type==='monastery')return c.points+(nearEnd?.45:1.45)-scarce*.8;
 return 0;
}
function immediate(topo,id,v){
 let value=0;
 for(const c of topo.components)if(c.complete&&c.type!=='field'&&c.occupants.length){
  const winners=majority(c),own=c.occupants.find(x=>x.seatId===id)?.count||0;
  if(winners.includes(id))value+=c.points*1.22;
  if(winners.some(w=>w!==id))value-=c.points*(winners.includes(id)?.32:.76);
  value+=own*(v.deckCount>8?1.3:.25);
 }
 return value;
}
function candidate(v,p,a,base){
 const tile={...rotateTile(v.currentTile,a.rotation),x:a.x,y:a.y,meeple:null},board=v.board.concat(tile),topo=analyzeBoard(board);
 let value=immediate(topo,p.id,v),bestClaim=-Infinity;
 for(const r of localRegions(tile)){
  const c=topo.byRegion.get(regionKey(tile.id,r.id));if(!c)continue;
  if(c.occupants.length){
   // Prefer extending a controlled region with realistic future points, making
   // progress toward closing it, or acquiring join-majority if already occupied.
   const winners=majority(c);
   if(winners.includes(p.id)&&!c.complete)value+=Math.max(0,c.points)*.12;
   if(winners.length&&winners.every(id=>id!==p.id)&&!c.complete)value-=Math.max(0,c.points)*.07;
  }else bestClaim=Math.max(bestClaim,claimValue(c,v,p));
 }
 if(Number.isFinite(bestClaim)&&bestClaim>0)value+=bestClaim*.82;
 // Compact surroundings help monasteries. Slightly avoid sprawling unjoined
 // land; no fake game points are awarded for this planning tiebreak.
 const adj=board.filter(t=>t.id!==tile.id&&Math.abs(t.x-tile.x)+Math.abs(t.y-tile.y)===1).length;
 return value+adj*.15;
}
export function chooseCarcassonneMove(v,opts,rng=()=>0){
 if(!opts.length)return undefined;
 const p=v.players.find(x=>x.id===v.me);if(!p)return opts[0];
 if(v.phase==='place'){
  let best=null;
  for(const a of opts){if(a.kind!=='placeTile')continue;
   const value=candidate(v,p,a)+rng()*.045;
   if(!best||value>best.value)best={a,value};
  }
  return best?.a||opts[0];
 }
 if(v.phase==='meeple'){
  const map=new Map(v.components.map(c=>[c.id,c])),threshold=v.deckCount===0?0.05:p.meeples>4?1:p.meeples>1?1.5:2.4;
  const candidates=opts.filter(a=>a.kind==='placeMeeple').map(a=>({a,value:claimValue(map.get(a.componentId),v,p)+rng()*.025})).sort((a,b)=>b.value-a.value);
  const best=candidates[0];if(best&&best.value>=threshold)return best.a;
  return opts.find(a=>a.kind==='skipMeeple')||opts[0];
 }
 return opts[0];
}
export function carcassonneLesson(v,opts){
 if(v.phase==='finished')return {title:'卡卡颂终局计分',text:'未完道路按不同板块计1分，未完城市按板块及盾徽计1分，修道院按周边已放格数评分；每块田野连通区中每座相邻已完城市只计一次，每座3分。多数平局都获全分。'};
 if(!opts.length)return {title:'观察其他板块拼接',text:'每回合只在新放板块上至多派一枚米宝，不能直接派进已有他人或自己米宝的连通特征。'};
 if(v.phase==='place'){
  let a=v.turn===1&&v.currentTile.kind==='cityCap'?opts.find(x=>x.x===0&&x.y===-1&&x.rotation===2):null;
  if(!a)a=chooseCarcassonneMove(v,opts);
  return {title:'旋转并拼接地形板块',text:v.turn===1?'本片可顶接起始城市，北边起始城墙与本片旋转后的南边城墙闭合。所有已相邻边都必须完全匹配。':'先选择空格与合法90°方向；四周已有板块的道路、城市或田野都必须匹配类型。',targetId:a?.id};
 }
 let a=v.turn===1?opts.find(x=>x.kind==='placeMeeple'&&x.type==='city'&&x.complete):null;
 if(!a)a=chooseCarcassonneMove(v,opts);
 return {title:'选择一个真实连通区域派米宝',text:a?.kind==='placeMeeple'&&a.complete?'这个新接区域现在已完成且无人占有，可派一枚米宝立即计分并收回。注意手中必须仍有可用米宝。':'只能派到新片上的区域，整连通区不得有米宝。田野农夫留至终局；不派也合法，结算已经完成的道路、城市与修道院。',targetId:a?.id};
}

