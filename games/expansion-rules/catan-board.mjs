// Original geometry and balanced maps, mathematically generated; no publisher art.
export const RESOURCES=Object.freeze(['wood','brick','wool','grain','ore']);
const corners=[[0,-2],[1,-1],[1,1],[0,2],[-1,1],[-1,-1]];
const fixed=[
 [0,-2,'wool',10],[1,-2,'wood',10],[2,-2,'grain',3],[-1,-1,'ore',5],[0,-1,'grain',4],[1,-1,'ore',11],[2,-1,'wood',6],
 [-2,0,'brick',5],[-1,0,'wood',2],[0,0,'wood',8],[1,0,'wool',9],[2,0,'desert',null],
 [-2,1,'wool',6],[-1,1,'ore',12],[0,1,'grain',9],[1,1,'grain',8],[-2,2,'wool',4],[-1,2,'brick',11],[0,2,'brick',3]];
const portSpec=[
 ['-1,-7','-2,-8','any'],['1,-7','2,-8','wood'],['3,-5','4,-4','any'],['4,2','5,1','brick'],['3,5','3,7','wool'],
 ['0,8','1,7','any'],['-3,5','-3,7','grain'],['-4,2','-5,1','ore'],['-4,-2','-4,-4','any']];
const edgeKey=(a,b)=>[a,b].sort().join('|');
export function shuffled(items,rng){for(let i=items.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[items[i],items[j]]=[items[j],items[i]];}return items;}
export function geometry({random=false,rng=Math.random}={}){
 const verticesMap=new Map(),edgesMap=new Map();
 const tiles=fixed.map(([q,r,type,number])=>{
  const x=2*q+r,y=3*r,id='tile:'+q+','+r;
  const vertexIds=corners.map(([dx,dy])=>{
   const xx=x+dx,yy=y+dy,v=xx+','+yy;
   if(!verticesMap.has(v))verticesMap.set(v,{id:v,x:xx,y:yy,tileIds:[],neighbors:[],edgeIds:[],building:null});
   verticesMap.get(v).tileIds.push(id);return v;
  });
  for(let i=0;i<6;i++){
   const [a,b]=[vertexIds[i],vertexIds[(i+1)%6]].sort(),id2=edgeKey(a,b);
   if(!edgesMap.has(id2)){
    edgesMap.set(id2,{id:id2,a,b,tileIds:[],road:null});
    verticesMap.get(a).neighbors.push(b);verticesMap.get(a).edgeIds.push(id2);verticesMap.get(b).neighbors.push(a);verticesMap.get(b).edgeIds.push(id2);
   }
   edgesMap.get(id2).tileIds.push(id);
  }
  return {id,q,r,x,y,type,number,vertexIds};
 });
 const vertices=[...verticesMap.values()],edges=[...edgesMap.values()],typeList=fixed.map(x=>x[2]),numberList=fixed.flatMap(x=>x[3]===null?[]:[x[3]]);
 let mapType='fixed';
 if(random){
  const tileIdx=new Map(tiles.map((t,i)=>[t.id,i])),adj=edges.filter(e=>e.tileIds.length===2).map(e=>e.tileIds.map(id=>tileIdx.get(id)));
  const interior=vertices.filter(v=>v.tileIds.length===3).map(v=>v.tileIds.map(id=>tileIdx.get(id)));
  for(let attempt=0;attempt<1000;attempt++){
   const ts=shuffled([...typeList],rng),ns=shuffled([...numberList],rng);let k=0;
   const digits=ts.map(t=>t==='desert'?null:ns[k++]);
   if(adj.some(([i,j])=>[6,8].includes(digits[i])&&[6,8].includes(digits[j])))continue;
   if(!RESOURCES.every(r=>ts.some((t,i)=>t===r&&[5,6,8,9].includes(digits[i]))))continue;
   if(interior.filter(indices=>indices.every(i=>ts[i]!=='desert')&&new Set(indices.map(i=>ts[i])).size===3&&indices.reduce((n,i)=>n+6-Math.abs(7-digits[i]),0)>=9).length<10)continue;
   tiles.forEach((t,i)=>{t.type=ts[i];t.number=digits[i];});mapType='random';break;
  }
 }
 const portTypes=random&&mapType==='random'?shuffled(portSpec.map(x=>x[2]),rng):portSpec.map(x=>x[2]);
 const ports=portSpec.map(([a,b],i)=>{const id=edgeKey(a,b),e=edgesMap.get(id),type=portTypes[i];if(e?.tileIds.length!==1)throw Error('港口地图无效');
  return {id:'port-'+(i+1),type,rate:type==='any'?3:2,edgeId:id,vertexIds:[a,b]};});
 if(tiles.length!==19||vertices.length!==54||edges.length!==72||edges.filter(e=>e.tileIds.length===1).length!==30)throw Error('六角地图结构无效');
 return {tiles,vertices,edges,ports,mapType};
}
export const PIPS=n=>n===null?0:6-Math.abs(7-n);
export const zero=()=>Object.fromEntries(RESOURCES.map(r=>[r,0]));
export const sum=vec=>Object.values(vec).reduce((a,b)=>a+b,0);
export const vertexBy=(s,id)=>s.vertices.find(v=>v.id===id);
export const edgeBy=(s,id)=>s.edges.find(e=>e.id===id);
export const tileBy=(s,id)=>s.tiles.find(e=>e.id===id);
export function distanceClear(s,v){return !v.building&&v.neighbors.every(id=>!vertexBy(s,id).building);}
export function canRoad(s,id,e){
 if(e.road)return false;
 return [e.a,e.b].some(vid=>{
  const v=vertexBy(s,vid);if(v.building)return v.building.seatId===id;
  return v.edgeIds.some(eid=>edgeBy(s,eid).road===id);
 });
}
export function hasRoad(s,id,v){return v.edgeIds.some(eid=>edgeBy(s,eid).road===id);}
export function longestRoad(s,seatId){
 const own=s.edges.filter(e=>e.road===seatId);if(!own.length)return 0;
 const incident=new Map(),nodes=new Map(s.vertices.map(v=>[v.id,v]));own.forEach((e,i)=>{for(const v of [e.a,e.b]){if(!incident.has(v))incident.set(v,[]);incident.get(v).push({e,i});}});
 let best=0;
 function visit(v,mask,length){
  best=Math.max(best,length);
  if(length&&nodes.get(v).building&&nodes.get(v).building.seatId!==seatId)return;
  for(const {e,i} of incident.get(v)||[]){const bit=1<<i;if(!(mask&bit))visit(e.a===v?e.b:e.a,mask|bit,length+1);}
 }
 for(const v of incident.keys())visit(v,0,0);return best;
}
export function pieces(s,id){
 return {roads:15-s.edges.filter(e=>e.road===id).length,settlements:5-s.vertices.filter(v=>v.building?.seatId===id&&v.building.type==='settlement').length,
  cities:4-s.vertices.filter(v=>v.building?.seatId===id&&v.building.type==='city').length};
}
export function harborRate(s,id,resource){
 const owned=s.ports.filter(p=>p.vertexIds.some(vid=>vertexBy(s,vid).building?.seatId===id));
 return owned.some(p=>p.type===resource)?2:owned.some(p=>p.type==='any')?3:4;
}
export function holder(previous,entries,minimum){
 const best=Math.max(...entries.map(a=>a.count));if(best<minimum)return null;
 const ids=entries.filter(a=>a.count===best).map(a=>a.id);
 return ids.length===1?ids[0]:ids.includes(previous)?previous:null;
}

