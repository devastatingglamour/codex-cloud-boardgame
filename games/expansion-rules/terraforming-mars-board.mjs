// Pure public rule helpers for the original Mars map, payment and scoring.
import {RESOURCES,cardById,companyById,TAG_NAMES,MILESTONES,AWARDS} from './terraforming-mars-data.mjs';
export const NEIGHBORS=[[1,0],[0,1],[-1,1],[-1,0],[0,-1],[1,-1]];
const seas=new Set(['-4,1','-3,1','-2,0','-1,0','0,-1','1,-2','2,-3','3,-3','4,-3','0,2','1,2','-2,4']);
const bonuses=[{resource:'plants',amount:1},{resource:'plants',amount:2},{resource:'steel',amount:1},{resource:'steel',amount:2},
 {resource:'titanium',amount:1},{draw:1},{resource:'heat',amount:1},null,null,null,null];
export function createMap(solo=false){
 const map=[];
 for(let r=-4;r<=4;r++)for(let q=-4;q<=4;q++)if(Math.max(Math.abs(q),Math.abs(r),Math.abs(q+r))<=4){
  const id=q+','+r,i=((q*7+r*5)%11+11)%11;
  const neutralCity=solo&&['-3,2','3,-1'].includes(id),neutralGreen=solo&&['-2,2','2,-1'].includes(id);
  map.push({id,q,r,sea:seas.has(id),reward:bonuses[i],tile:neutralCity?{type:'city',seatId:null}:neutralGreen?{type:'greenery',seatId:null}:null});
 }
 return map;
}
export const cellBy=(s,id)=>s.map.find(c=>c.id===id);
export function neighbors(s,c){return NEIGHBORS.map(([q,r])=>cellBy(s,(q+c.q)+','+(r+c.r))).filter(Boolean);}
export const owns=(s,p,type)=>s.map.filter(c=>c.tile?.seatId===p.id&&(!type||c.tile.type===type));
export const full=s=>s.globals.temperature===8&&s.globals.oxygen===14&&s.globals.oceans===9;
export function legalCells(s,p,type){
 if(type==='ocean')return s.globals.oceans>=9?[]:s.map.filter(c=>c.sea&&!c.tile);
 const land=s.map.filter(c=>!c.sea&&!c.tile);
 if(type==='city')return land.filter(c=>!neighbors(s,c).some(n=>n.tile?.type==='city'));
 if(type==='greenery'){
  const adjacent=land.filter(c=>neighbors(s,c).some(n=>n.tile?.seatId===p.id));return adjacent.length?adjacent:land;
 }
 return [];
}
export function tagCounts(p){
 const counts=Object.fromEntries(Object.keys(TAG_NAMES).map(t=>[t,0]));
 for(const t of companyById(p.companyId)?.tags||[])counts[t]++;
 for(const a of p.tableau){
  const c=cardById(a.id);if(c.color!=='red')for(const t of c.tags)counts[t]++;
 }return counts;
}
export function projectCost(p,card){
 const discount=p.tableau.reduce((n,a)=>{
  const d=cardById(a.id).discount;return n+(d&&card.tags.includes(d.tag)?d.amount:0);
 },0);
 return Math.max(0,card.cost-discount);
}
export function payOptions(p,cost,tags=[]){
 if(!Number.isInteger(cost)||cost<0)return [];
 const steel=tags.includes('building')?Math.min(p.resources.steel,Math.ceil(cost/2)):0,
  titanium=tags.includes('space')?Math.min(p.resources.titanium,Math.ceil(cost/3)):0,out=[];
 for(let s=0;s<=steel;s++)for(let t=0;t<=titanium;t++){
  const money=Math.max(0,cost-s*2-t*3),total=money+s*2+t*3;
  if(money>p.resources.money||s&&total-2>=cost||t&&total-3>=cost)continue;
  out.push({money,steel:s,titanium:t,total,cost});
 }
 return out;
}
export const canPay=(p,cost)=>Object.entries(cost).every(([r,n])=>p.resources[r]>=n);
export function feasibleEffects(s,p,effects){
 // Only mandatory placements and production reductions block a project.
 const prod={...p.production};
 for(const e of effects){
  if(e.kind==='production'){
   prod[e.resource]+=e.amount;
   if(prod[e.resource]<(e.resource==='money'?-5:0))return false;
  }
  if(e.kind==='tile'&&!legalCells(s,p,e.tileType).length)return false;
 }
 return true;
}
export function requirementsMet(s,p,c){
 const r=c.requirements||{},g=s.globals;
 return (r.oxygenMax===undefined||g.oxygen<=r.oxygenMax)&&(r.oxygenMin===undefined||g.oxygen>=r.oxygenMin)&&
  (r.temperatureMin===undefined||g.temperature>=r.temperatureMin)&&(r.scienceMin===undefined||tagCounts(p).science>=r.scienceMin);
}
export function milestoneEligible(s,p,id){
 switch(id){
  case 'terraformer':return p.tr>=35;
  case 'mayor':return owns(s,p,'city').length>=3;
  case 'gardener':return owns(s,p,'greenery').length>=3;
  case 'builder':return tagCounts(p).building>=8;
  case 'planner':return p.hand.length>=16;
  default:return false;
 }
}
export function awardValue(s,p,id){
 switch(id){
  case 'landlord':return owns(s,p).length;
  case 'banker':return p.production.money;
  case 'scientist':return tagCounts(p).science;
  case 'thermalist':return p.resources.heat;
  case 'miner':return p.resources.steel+p.resources.titanium;
  default:return 0;
 }
}
export function awardStandings(s,id){
 const list=s.players.map(p=>({seatId:p.id,value:awardValue(s,p,id),points:0})).sort((a,b)=>b.value-a.value);
 const high=list[0]?.value,first=list.filter(x=>x.value===high);for(const x of first)x.points=5;
 if(list.length>2&&first.length===1&&list.length>1){const second=list[1].value;for(const x of list)if(x.value===second&&x!==first[0])x.points=2;}
 return list;
}
export function scoreParts(s,p){
 const tr=p.tr,greenery=owns(s,p,'greenery').length,cities=owns(s,p,'city').reduce((n,c)=>n+neighbors(s,c).filter(x=>x.tile?.type==='greenery').length,0),
  cards=p.tableau.reduce((n,a)=>{const c=cardById(a.id);return n+c.vp+(c.counterVp?Math.floor((a.counters[c.counterVp.counter]||0)/c.counterVp.divisor):0);},0),
  milestones=s.milestones.filter(m=>m.seatId===p.id).length*5,
  awards=s.awards.filter(a=>a.sponsorId).reduce((n,a)=>n+(awardStandings(s,a.id).find(x=>x.seatId===p.id)?.points||0),0);
 return {tr,greenery,cities,cards,milestones,awards,total:tr+greenery+cities+cards+milestones+awards};
}

