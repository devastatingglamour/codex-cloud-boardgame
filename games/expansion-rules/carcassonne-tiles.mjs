// Original 24 terrain patterns. Every road/city boundary and grassy half-edge
// belongs to exactly one local region. No publisher tile artwork is reproduced.
const spec=[
 ['start','起始城路',1,'CRFR',[[1,3]],[[[0],0]],[[[2,7],0],[[3,4,5,6]]]],
 ['meadow','开阔田野',4,'FFFF',[],[],[[[0,1,2,3,4,5,6,7]]]],
 ['monastery','田野修道院',4,'FFFF',[],[],[[[0,1,2,3,4,5,6,7]]],true],
 ['monasteryRoad','路畔修道院',3,'RFFF',[[0]],[],[[[0,1,2,3,4,5,6,7]]],true,'monastery'],
 ['roadEnd','村落路端',3,'RFFF',[[0]],[],[[[0,1,2,3,4,5,6,7]]],false,'village'],
 ['roadStraight','直道路',7,'RFRF',[[0,2]],[],[[[1,2,3,4]],[[0,5,6,7]]]],
 ['roadCurve','弯道路',7,'RRFF',[[0,1]],[],[[[1,2]],[[0,3,4,5,6,7]]]],
 ['roadT','三岔路口',3,'RRRF',[[0],[1],[2]],[],[[[1,2]],[[3,4]],[[0,5,6,7]]],false,'junction'],
 ['roadCross','四岔路口',2,'RRRR',[[0],[1],[2],[3]],[],[[[1,2]],[[3,4]],[[5,6]],[[0,7]]],false,'junction'],
 ['roadDouble','双曲道路',1,'RRRR',[[0,1],[2,3]],[],[[[1,2]],[[5,6]],[[0,3,4,7]]]],
 ['cityCap','单面城墙',6,'CFFF',[],[[[0],0]],[[[2,3,4,5,6,7],0]]],
 ['cityCapShield','盾徽城墙',2,'CFFF',[],[[[0],1]],[[[2,3,4,5,6,7],0]]],
 ['cityCorner','转角城墙',4,'CCFF',[],[[[0,1],0]],[[[4,5,6,7],0]]],
 ['cityCornerShield','盾徽转角城墙',2,'CCFF',[],[[[0,1],1]],[[[4,5,6,7],0]]],
 ['cityAcross','贯通城墙',2,'CFCF',[],[[[0,2],0]],[[[2,3],0],[[6,7],0]]],
 ['citySeparated','两座分城',3,'CFCF',[],[[[0],0],[[2],0]],[[[2,3,6,7],0,1]]],
 ['citySeparateCorner','相邻分城',2,'CCFF',[],[[[0],0],[[1],0]],[[[4,5,6,7],0,1]]],
 ['cityThree','三边盾徽城',2,'CCCF',[],[[[0,1,2],1]],[[[6,7],0]]],
 ['cityFull','四面盾徽城',1,'CCCC',[],[[[0,1,2,3],1]],[]],
 ['cityGate','城门道路',4,'CFRF',[[2]],[[[0],0]],[[[2,3,4],0],[[5,6,7],0]],false,'city'],
 ['cityStraightRoad','城畔直道',3,'CRFR',[[1,3]],[[[0],0]],[[[2,7],0],[[3,4,5,6]]]],
 ['cityBendRoad','城畔弯道',3,'CRRF',[[1,2]],[[[0],0]],[[[3,4]],[[2,5,6,7],0]]],
 ['cityTwoRoad','双边城门',2,'CCRF',[[2]],[[[0,1],0]],[[[4],0],[[5,6,7],0]],false,'city'],
 ['cityCornerRoad','转角城路',1,'CCRR',[[2,3]],[[[0,1],0]],[[[5,6]],[[4,7],0]]],
];
export const TEMPLATES=spec.map(([kind,name,count,edges,r,c,f,monastery=false,end])=>({
 kind,name,count,edges:[...edges],roads:r.map((ports,i)=>({id:'road-'+i,ports,...(ports.length===1&&end?{end}:{})})),
 cities:c.map(([ports,shield],i)=>({id:'city-'+i,ports,shield})),
 fields:f.map(([ports,...touch],i)=>({id:'field-'+i,ports,touches:touch.map(n=>'city-'+n)})),monastery}));
let serial=0;
const cards=TEMPLATES.flatMap(({count,...t})=>Array.from({length:count},()=>({...t,id:'tile-'+(serial++)})));
const byId=new Map(cards.map(t=>[t.id,t]));
export const STARTER='tile-0';
export const TILE_IDS=Object.freeze(cards.map(t=>t.id));
export const tileById=id=>byId.get(id);
const rotatePort=(p,k,m)=>((p+k)%m+m)%m;
export function rotateTile(tile,rotation){
 if(!tile||!Number.isInteger(rotation)||rotation<0||rotation>3)throw Error('非法地形或方向');
 const edges=Array.from({length:4});tile.edges.forEach((x,i)=>{edges[rotatePort(i,rotation,4)]=x;});
 return {...tile,rotation,edges,
  roads:tile.roads.map(r=>({...r,ports:r.ports.map(p=>rotatePort(p,rotation,4))})),
  cities:tile.cities.map(c=>({...c,ports:c.ports.map(p=>rotatePort(p,rotation,4))})),
  fields:tile.fields.map(f=>({...f,ports:f.ports.map(p=>rotatePort(p,rotation*2,8))}))};
}
export const DIRECTIONS=[[0,-1],[1,0],[0,1],[-1,0]];
export const localRegions=t=>[
 ...t.roads.map(r=>({...r,type:'road'})),...t.cities.map(r=>({...r,type:'city'})),
 ...t.fields.map(r=>({...r,type:'field'})),...(t.monastery?[{id:'monastery',type:'monastery',ports:[]}]:[])];
if(TILE_IDS.length!==72)throw Error('板块数量必须为72');

