// Server-and-bot graph primitives. Input is the actual *visible placed* board.
// All joins are edge/half-edge matches; no diagonal grass joins.
import {DIRECTIONS,localRegions,rotateTile} from './carcassonne-tiles.mjs';
export const posKey=(x,y)=>x+','+y;
const memberKey=(id,regionId)=>id+'/'+regionId;
export const regionKey=memberKey;
const opposite=d=>(d+2)%4;
export function legalPlacements(board,tile){
 if(!tile)return [];
 const at=new Map(board.map(t=>[posKey(t.x,t.y),t])),frontier=new Map(),rotations=[0,1,2,3].map(k=>rotateTile(tile,k));
 for(const t of board)for(const [dx,dy] of DIRECTIONS){
  const x=t.x+dx,y=t.y+dy,k=posKey(x,y);if(!at.has(k))frontier.set(k,{x,y});
 }
 const out=[];
 for(const {x,y} of frontier.values()){
  const neighbors=DIRECTIONS.map(([dx,dy])=>at.get(posKey(x+dx,y+dy)));
  for(let k=0;k<4;k++)if(neighbors.every((t,i)=>!t||t.edges[opposite(i)]===rotations[k].edges[i]))out.push({x,y,rotation:k});
 }
 return out;
}
export function analyzeBoard(board){
 const at=new Map(board.map(t=>[posKey(t.x,t.y),t])),items=new Map(),parent=new Map(),tileRegions=new Map();
 for(const t of board){
  const locals=localRegions(t);tileRegions.set(t.id,locals);
  for(const r of locals){
   const id=memberKey(t.id,r.id);
   parent.set(id,id);items.set(id,{id,t,r});
  }
 }
 function find(k){
  let u=k;while(parent.get(u)!==u)u=parent.get(u);
  let v=k;while(parent.get(v)!==v){const p=parent.get(v);parent.set(v,u);v=p;}return u;
 }
 function join(a,b){
  const aa=find(a),bb=find(b);if(aa===bb)return;
  // Stable component identifiers independent of graph traversal.
  if(aa<bb)parent.set(bb,aa);else parent.set(aa,bb);
 }
 function adjacent(t,side){const [dx,dy]=DIRECTIONS[side];return at.get(posKey(t.x+dx,t.y+dy));}
 function oppositeMember(t,r,port){
  const side=r.type==='field'?Math.floor(port/2):port,n=adjacent(t,side);
  if(!n)return null;
  const p=r.type==='field'?opposite(side)*2+1-port%2:opposite(side),other=tileRegions.get(n.id).find(x=>x.type===r.type&&x.ports.includes(p));
  return other?memberKey(n.id,other.id):null;
 }
 for(const {id,t,r} of items.values())if(r.type!=='monastery')for(const p of r.ports){
  const other=oppositeMember(t,r,p);if(other)join(id,other);
 }
 const grouped=new Map();
 for(const item of items.values()){
  const key=find(item.id);if(!grouped.has(key))grouped.set(key,[]);grouped.get(key).push(item);
 }
 const components=[],byId=new Map(),byRegion=new Map(),touches=new Map();
 for(const [id,members] of grouped){
  const type=members[0].r.type,tileIds=[...new Set(members.map(m=>m.t.id))].sort(),
   openPorts=type==='monastery'?8-monkNeighbors(members[0].t):members.reduce((n,{t,r})=>n+r.ports.filter(p=>!oppositeMember(t,r,p)).length,0);
  const complete=type!=='field'&&openPorts===0,shieldCount=members.reduce((n,m)=>n+(m.r.shield||0),0),counts=new Map();
  for(const {t,r} of members)if(t.meeple?.regionId===r.id)counts.set(t.meeple.seatId,(counts.get(t.meeple.seatId)||0)+1);
  const occupants=[...counts].map(([seatId,count])=>({seatId,count})).sort((a,b)=>a.seatId.localeCompare(b.seatId));
  const points=type==='road'?tileIds.length:type==='city'?(tileIds.length+shieldCount)*(complete?2:1):type==='monastery'?9-openPorts:0;
  const c={id,type,tileIds,tileCount:tileIds.length,regions:members.map(({t,r})=>({tileId:t.id,regionId:r.id,x:t.x,y:t.y})),
   openPorts,shieldCount,complete,occupants,points,completedCityCount:0,completedCities:[]};
  components.push(c);byId.set(id,c);
  for(const m of members)byRegion.set(m.id,c);
  if(type==='field')touches.set(id,members.flatMap(({t,r})=>r.touches.map(c=>memberKey(t.id,c))));
 }
 function monkNeighbors(t){
  let count=0;for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++)if((dx||dy)&&at.has(posKey(t.x+dx,t.y+dy)))count++;
  return count;
 }
 // Count each *completed city component* only once per entire farmland,
 // even where different local field regions touch many segments of that city.
 for(const c of components)if(c.type==='field'){
  const cities=new Set();
  for(const key of touches.get(c.id)){
   const city=byRegion.get(key);
   if(city?.type==='city'&&city.complete)cities.add(city.id);
  }
  c.completedCities=[...cities].sort();c.completedCityCount=cities.size;c.points=3*cities.size;
 }
 return {components,byRegion,byId};
}
export function majority(c){
 const high=Math.max(0,...c.occupants.map(x=>x.count));return high?c.occupants.filter(x=>x.count===high).map(x=>x.seatId):[];
}

