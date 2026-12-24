// Original parchment/painted wooden landscape tiles, generated from the actual public topology.
// Historic inspiration only: https://whc.unesco.org/en/list/345
// Public feature vocabulary: https://cdn.svc.asmodee.net/production-zman/uploads/2024/09/carcassonne_v3_rulesheet_en-1.pdf
// Never import a tile deck or infer upcoming tiles. One rotation drives both rendering and region anchors.
const ink='#3c4b3b',cream='#f6e8bf',wall='#ad946a',grass='#9eb57d',gold='#cb9d57';
const P=(d,f='none',s='',w=1)=>'<path d="'+d+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const E=(x,y,rx,ry,f,s='',w=1)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+rx+'" ry="'+ry+'" fill="'+f+'"'+(s?' stroke="'+s+'" stroke-width="'+w+'"':'')+'/>';
const R=(x,y,w,h,f,s='',r=0)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+f+'"'+(s?' stroke="'+s+'"':'')+'/>';
const G=(a,s)=>'<g '+a+'>'+s+'</g>';
const T=(x,y,s=1,r=0)=>'transform="translate('+x+' '+y+') scale('+s+') rotate('+r+')"';
const O=(o,s)=>G('opacity="'+o+'"',s);
const L=(d,s=ink,w=1)=>P(d,'none',s,w);
const svg=(s,v='0 0 100 100')=>'<svg xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false" overflow="hidden" viewBox="'+v+'" preserveAspectRatio="xMidYMid meet">'+G('stroke-linecap="round" stroke-linejoin="round"',s)+'</svg>';
const round=x=>Math.round(x*100)/100;
const dpath=(points,closed=true)=>'M'+points.map(z=>z.map(round).join(' ')).join('L')+(closed?'Z':'');
const mids=[[50,0],[100,50],[50,100],[0,50]],half=[[25,2],[75,2],[98,25],[98,75],[75,98],[25,98],[2,75],[2,25]];
function rotatePoint([x,y],n){for(let i=0;i<n;i++)[x,y]=[100-y,x];return [x,y]}
const rotN=x=>Number.isInteger(x)?((x%4)+4)%4:0;
const safeId=(x,k,i)=>typeof x?.id==='string'&&new RegExp('^'+k+'-\\d+$').test(x.id)?x.id:k+'-'+i;
function shape(tile,rotate){
 const k=rotN(rotate),group=(key,mod,factor)=>Array.isArray(tile?.[key==='city'?'cities':key+'s'])?tile[key==='city'?'cities':key+'s'].slice(0,8).map((g,i)=>({
  id:safeId(g,key,i),ports:[...new Set((Array.isArray(g?.ports)?g.ports:[]).filter(p=>Number.isInteger(p)&&p>=0&&p<mod).map(p=>(p+k*factor)%mod))].sort((a,b)=>a-b),
  ...(key==='city'?{shield:g?.shield===1||g?.shield===true}:{}),
 })).filter(g=>g.ports.length):[];
 const roads=group('road',4,1),cities=group('city',4,1),fields=group('field',8,2);
 return {roads,cities,fields,monastery:tile?.monastery===true};
}
const templates={
 cap:[[0,0],[100,0],[85,13],[74,23],[50,28],[26,23],[15,13]],
 corner:[[0,0],[100,0],[100,100],[85,84],[75,70],[61,58],[45,44],[30,29],[16,15]],
 across:[[0,0],[100,0],[85,14],[65,27],[65,73],[85,86],[100,100],[0,100],[15,86],[35,73],[35,27],[15,14]],
 three:[[0,0],[100,0],[100,100],[0,100],[16,85],[32,69],[37,50],[32,31],[16,15]],
 full:[[0,0],[100,0],[100,100],[0,100]],
};
function cityPoly(ports){
 const p=ports.join(',');
 for(let r=0;r<4;r++){
  const set=ports.map(x=>(x-r+4)%4).sort((a,b)=>a-b).join(',');
  const key={'0':'cap','0,1':'corner','0,2':'across','0,1,2':'three','0,1,2,3':'full'}[set];
  if(key)return templates[key].map(z=>rotatePoint(z,r));
 }
 return [];
}
function inside(x,y,p){
 let yes=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const a=p[i],b=p[j];if((a[1]>y)!==(b[1]>y)&&x<(b[0]-a[0])*(y-a[1])/(b[1]-a[1])+a[0])yes=!yes}
 return yes;
}
function distSeg(x,y,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],den=dx*dx+dy*dy,t=den?Math.max(0,Math.min(1,((x-a[0])*dx+(y-a[1])*dy)/den)):0;return Math.hypot(x-a[0]-t*dx,y-a[1]-t*dy)}
function distPoly(x,y,p){return Math.min(...p.map((a,i)=>distSeg(x,y,a,p[(i+1)%p.length])))}
function pathLine(a,b){return [a,b]}
function midPath(points){
 let total=0,ls=[];for(let i=1;i<points.length;i++){const z=Math.hypot(points[i][0]-points[i-1][0],points[i][1]-points[i-1][1]);ls.push(z);total+=z;}
 let d=total/2;for(let i=0;i<ls.length;i++){if(d<=ls[i]){const t=ls[i]?d/ls[i]:0,a=points[i],b=points[i+1];return [a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t]}d-=ls[i];}return points[0];
}
function roadsGeom(s,cities){
 const village=s.roads.some(r=>r.ports.length===1)&&!s.monastery&&!cities.length;
 return s.roads.map(r=>{
  const a=mids[r.ports[0]],b=r.ports[1]!=null?mids[r.ports[1]]:null;
  let points=[],gate=null;
  if(b){
   if((r.ports[0]+2)%4===r.ports[1])points=pathLine(a,b);
   else points=Array.from({length:17},(_,i)=>{const t=i/16,u=1-t;return [u*u*a[0]+2*u*t*50+t*t*b[0],u*u*a[1]+2*u*t*50+t*t*b[1]]});
  }else if(cities.length){
   let end=[50,50];
   const dx=(50-a[0])/50,dy=(50-a[1])/50;
   for(let i=1;i<100;i++)if(cities.some(c=>inside(a[0]+i*dx,a[1]+i*dy,c.poly))){end=[a[0]+i*dx,a[1]+i*dy];gate=end;break}
   points=pathLine(a,end);
  }else{
   const dx=(50-a[0])/50,dy=(50-a[1])/50;
   points=pathLine(a,[50-dx*9,50-dy*9]);
  }
  return {...r,points,gate,anchor:midPath(points)};
 });
}
const N=25,CELL=100/N,FIELD_COL=['#a6bb82','#b4c68b','#93ae79','#b7bd80','#a6b982','#8eaa79'];
const cellCenter=i=>[((i%N)+.5)*CELL,(Math.floor(i/N)+.5)*CELL];
function neighbors(i){const x=i%N,y=Math.floor(i/N),a=[];if(x)a.push(i-1);if(x<N-1)a.push(i+1);if(y)a.push(i-N);if(y<N-1)a.push(i+N);return a}
function nearestSeed(p,free){
 let best=-1,d=Infinity;for(let i=0;i<free.length;i++)if(free[i]){const [x,y]=cellCenter(i),z=Math.hypot(x-p[0],y-p[1]);if(z<d){best=i;d=z}}return best;
}
function flood(seed,free){
 const d=new Int16Array(free.length).fill(-1),q=[];
 for(const i of seed)if(i>=0&&d[i]<0){d[i]=0;q.push(i)}
 for(let k=0;k<q.length;k++)for(const v of neighbors(q[k]))if(free[v]&&d[v]<0){d[v]=d[q[k]]+1;q.push(v)}
 return d;
}
function geometry(s){
 const cities=s.cities.map(c=>({...c,poly:cityPoly(c.ports)})).filter(c=>c.poly.length);
 const roads=roadsGeom(s,cities);
 const village=roads.some(r=>r.ports.length===1)&&!s.monastery&&!cities.length;
 const block=(x,y)=>cities.some(c=>inside(x,y,c.poly))||roads.some(r=>r.points.slice(1).some((b,i)=>distSeg(x,y,r.points[i],b)<7.2))||
 ((s.monastery||village)&&Math.hypot(x-50,y-50)<11);
 const free=Array.from({length:N*N},(_,i)=>{const [x,y]=cellCenter(i);return !block(x,y)});
 const dist=s.fields.map(f=>flood(f.ports.map(v=>nearestSeed(half[v],free)),free));
 const cross=[];for(let i=0;i<dist.length;i++)for(let j=i+1;j<dist.length;j++)if(dist[i].some((d,k)=>d>=0&&dist[j][k]>=0))cross.push([s.fields[i].id,s.fields[j].id]);
 let owners=Array.from({length:N*N},(_,i)=>{let best=-1,min=Infinity;for(let j=0;j<dist.length;j++){const d=dist[j][i];if(d>=0&&d<min){min=d;best=j}}return best});
 const anchors=[];
 const candidatePoints=Array.from({length:19*19},(_,i)=>[5+(i%19)*5,5+Math.floor(i/19)*5]);
 for(const c of cities){
  let best=[50,50],v=-1;for(const p of candidatePoints)if(inside(p[0],p[1],c.poly)){const score=distPoly(p[0],p[1],c.poly)+Math.min(p[0],p[1],100-p[0],100-p[1])*.18;if(score>v){v=score;best=p;}}
  c.anchor=best;anchors.push({id:c.id,type:'city',x:best[0],y:best[1]});
 }
 for(const r of roads){anchors.push({id:r.id,type:'road',x:round(r.anchor[0]),y:round(r.anchor[1])});}
 for(let j=0;j<s.fields.length;j++){
  const f=s.fields[j];let best=half[f.ports[0]],v=-1;
  for(let i=0;i<owners.length;i++)if(owners[i]===j){const p=cellCenter(i),edge=Math.min(...[p[0],100-p[0],p[1],100-p[1]]);let d=Infinity;
    for(let q=0;q<owners.length;q++)if(owners[q]!==j){const z=cellCenter(q);d=Math.min(d,Math.hypot(p[0]-z[0],p[1]-z[1]));}
    const score=Math.min(d,edge)+edge*.16;if(score>v){v=score;best=p;}
  }
  f.anchor=best;anchors.push({id:f.id,type:'field',x:round(best[0]),y:round(best[1])});
 }
 if(s.monastery)anchors.push({id:'monastery',type:'monastery',x:50,y:50});
 return {s,cities,roads,village,free,owners,anchors,cross,block};
}
const cache=new Map();
function get(tile,rotation){
 const s=shape(tile,rotation),key=JSON.stringify(s);
 if(cache.has(key))return cache.get(key);
 const g=geometry(s);if(cache.size>=128)cache.delete(cache.keys().next().value);cache.set(key,g);return g;
}
export function regionAnchors(tile,rotation=0){return get(tile,rotation).anchors.map(p=>({...p}));}
export function auditArtTopology(tile,rotation=0){const g=get(tile,rotation);return {fieldCrossings:g.cross.map(a=>a.slice()),anchors:regionAnchors(tile,rotation)};}
function tufts(x,y,s=1,c='#729262'){
 return G(T(x,y,s),L('M-4 2l-1-5m4 5L0-5m2 7 4-5',c,.85)+P('M-6 3l2-1 3 1Z',cream));
}
function tree(x,y,s=1){
 return G(T(x,y,s),O(.28,E(0,7,8,3,ink))+P('M-2-2h4v10h-4Z','#8a7350',ink,.6)+P('M-8 1Q-12-6-6-10Q0-17 6-10Q13-6 8 1Q4 7-6 5Z','#65875d',ink,.8)+P('M-6-10Q0-17 6-10Q0-5-6-5Z','#a8bd85')+O(.65,L('M-4-6l3 2m2-5l3 3M-5 0l3 2m3-1 3-2','#d4dc99',.55)));
}
function roofHouse(x,y,s=1,c='#b27857'){
 return G(T(x,y,s),O(.26,E(1,6,7,2.2,ink))+P('M-6-2H5V6H-6Z','#d9bf91',ink,.65)+P('M5-2L9-5V4L5 6Z','#a7906b',ink,.65)+P('M-8-1L0-10 8-2 5 0 0-6-5 0Z',c,ink,.7)+P('M0-10L3-11 11-5 8-2Z','#805c4d',ink,.65)+O(.74,L('M-5-1L0-6 5-1M-4-3h2m6 0h2','#efd0a5',.6))+R(-2,1,3,5,'#7f6c51','',.5));
}
function walls(poly){
 let a='';for(let i=0;i<poly.length;i++){
  const p=poly[i],q=poly[(i+1)%poly.length],edge=(p[0]===q[0]&&(p[0]===0||p[0]===100))||(p[1]===q[1]&&(p[1]===0||p[1]===100));
  if(edge)continue;
  a+=L(dpath([p,q],false),'#6f624a',3.6)+L(dpath([p,q],false),'#d9c18d',2.15)+L(dpath([p,q],false),'#f4dbab',.6)+O(.55,G('stroke-dasharray="2 3"',L(dpath([p,q],false),'#9d8057',.65)));
  const len=Math.hypot(q[0]-p[0],q[1]-p[1]),n=Math.max(0,Math.floor(len/10));
  for(let j=1;j<=n;j++){const t=j/(n+1),x=p[0]+(q[0]-p[0])*t,y=p[1]+(q[1]-p[1])*t;a+=R(round(x-1.5),round(y-1.25),3,2.5,'#b9a171','#6f624a',.45);}
 }
 return a;
}
function shield(x,y){
 return G(T(x,y,.88),P('M-5-6L5-6 5 1 0 6-5 1Z','#cbac67',ink,.6)+P('M0-5V4L4 0V-5Z','#8f6a4d')+P('M-3-1L0-4 3-1 0 2Z',cream));
}
function render(g){
 const {s,cities,roads,village,owners}=g;
 let a=R(0,0,100,100,grass);
 for(let j=0;j<s.fields.length;j++){
  let path='';for(let y=0;y<N;y++)for(let x=0;x<N;){if(owners[y*N+x]!==j){x++;continue}let stop=x+1;while(stop<N&&owners[y*N+stop]===j)stop++;path+='M'+x*CELL+' '+y*CELL+'h'+(stop-x)*CELL+'v'+CELL+'h-'+(stop-x)*CELL+'Z';x=stop;}
  a+=P(path,FIELD_COL[j%FIELD_COL.length]);
  const f=s.fields[j],anchor=f.anchor;for(let i=0;i<owners.length;i++)if(owners[i]===j&&(i*37+j*11)%49===0){
   let [x,y]=cellCenter(i);if(x<6||x>94||y<7||y>93||Math.hypot(x-anchor[0],y-anchor[1])<8)continue;
   a+=((i+j)%3===0?tree(x,y,.65):tufts(x,y,.78,'#7c9c65'))+O(.65,L('M'+(x-3)+' '+(y+4)+'l2 -1m3 2 3 -1','#d1d697',.55));
  }
  // Tiny three-stripe tilling motif identifies the actual field region; never an ownership marker.
  a+=O(.7,G(T(anchor[0],anchor[1],1,-26),L('M-5 5H5M-5 7H5M-5 9H5','#698958',.75)));
 }
 for(const r of roads){const line=dpath(r.points,false);a+=G('stroke-linecap="butt"',L(line,'#7f764f',13)+L(line,'#dec99b',10)+O(.40,G('stroke-dasharray="2.3 3.8"',L(line,'#d6b989',2.1)))+O(.65,L(line,'#f5e2b7',1.2)));}
 for(const c of cities){
  a+=P(dpath(c.poly),'#c3ab88');
  const candidates=[];for(let y=10;y<=90;y+=13)for(let x=9;x<=91;x+=14){if(inside(x,y,c.poly)&&distPoly(x,y,c.poly)>7&&Math.hypot(x-c.anchor[0],y-c.anchor[1])>7)candidates.push([x,y]);}
  candidates.sort((a,b)=>a[1]-b[1]||a[0]-b[0]);
  for(let i=0;i<candidates.length;i++){const [x,y]=candidates[i];a+=roofHouse(x,y,.86,i%2?'#a97356':'#b87f5c');}
  a+=walls(c.poly);
  if(c.shield)a+=shield(Math.max(9,Math.min(91,c.anchor[0]+8)),Math.max(9,Math.min(91,c.anchor[1]-8)));
 }
 for(const r of roads)if(r.gate){const [x,y]=r.gate;a+=G(T(x,y,1),O(.25,E(0,2,6,3,ink))+P('M-4 3v-5q4-7 8 0v5Z','#6a5944',cream,.8));}
 if(village){
  // Separate arms terminate at one pictured market hamlet, never a continuous crossing.
  a+=E(50,50,11,10,'#ba9d77','#75684d',1)+roofHouse(46,49,.75,'#94725f')+roofHouse(54,53,.75,'#b8815c');
 }
 if(s.monastery){
  a+=E(50,53,14,11,'#879b6f',ink,.65)+P('M37 46H60V63H37Z','#ddc49a',ink,1)+P('M34 46L47 34 63 47 57 50 47 40 40 50Z','#946e58',ink,1)+
  P('M50 38H59V51H50Z','#c8b38b',ink,.8)+P('M48 39L54.5 26 61 39Z','#a27a60',ink,.9)+R(46,53,5,10,'#8b7c5f',ink,.65)+R(52,42,4,6,'#637c6c',ink,.6)+L('M54.5 26v-4m-2 2h4',gold,1.05)+O(.7,L('M38 48L47 43 57 48M39 59h4m8 0h6',cream,.8));
 }
 return a+R(.5,.5,99,99,'none','#657c58',.6);
}
export function tileArt(tile,rotation=0){
 if(!tile||!Array.isArray(tile.edges)&&!Array.isArray(tile.roads)&&!tile.monastery)return backArt();
 const g=get(tile,rotation);if(!g.art)g.art=svg(render(g));return g.art;
}
export function backArt(){
 return svg(R(0,0,100,100,'#69826a',ink,2)+R(5,5,90,90,'none','#d9c696',3)+
 P('M50 13L84 32V68L50 87 16 68V32Z','#456950',cream,1.3)+P('M50 21L76 37V63L50 79 24 63V37Z','#829d74',cream,1)+
 P('M37 61V40H63V61Z','#c5ab75',ink,1)+P('M33 41L50 25 67 41 61 45 50 34 39 45Z','#b28258',ink,1)+R(46,48,8,13,'#6f744f',ink,1));
}
const seats=[['#b16a55','#e1af90','#8b4e48'],['#6b8fab','#b2d0d8','#4b6881'],['#c2a15a','#efdaa1','#8d753c'],['#749272','#c0d6aa','#547763'],['#907b9f','#d2c2d6','#665576']];
const seatIndex=n=>typeof n==='number'&&Number.isInteger(n)?Math.abs(n)%5:[...String(n??'')].reduce((a,x)=>(Math.imul(a,31)+x.codePointAt(0))>>>0,0)%5;
function shapeStamp(i,x,y){return G(T(x,y),[E(0,0,3,3,cream),P('M0-4L4 3H-4Z',cream),R(-3,-3,6,6,cream),P('M0-4L4 0 0 4-4 0Z',cream),P('M-4-2L0-4 4-2V2L0 4-4 2Z',cream)][i]);}
export function meepleArt(index,farmer=false){
 const i=seatIndex(index),[c,h,d]=seats[i],flat=farmer===true||farmer==='field'||farmer==='farmer';
 const body=P('M32 27Q25 25 25 15Q26 5 36 5Q46 5 47 15Q47 25 40 27L47 32 60 36 56 45 46 42 48 62H38L36 52 34 62H24L26 42 16 45 12 36 25 32Z',c,ink,1.35)+P('M32 27Q25 25 25 15Q26 5 36 5L36 19 33 27 30 35 25 44 25 57 27 61H24L26 42 16 45 12 36 25 32Z',h)+shapeStamp(i,36,38)+L('M27 10q5-7 12-4M28 60h4m9 0h5',h,1)+O(.55,L('M37 9q8 6 5 13M27 31l-9 6m27-4 9 5M40 48l4 10',h,1));
 return svg(flat?O(.29,E(36,54,30,7,ink))+G('transform="translate(14 24) rotate(-16) scale(.84 .48)"',body):O(.35,E(36,64,26,5,ink))+G('transform="translate(2 3)" opacity=".9"',P('M24 16Q26 7 36 7Q46 7 48 17L41 29 57 39 54 47 47 44 50 64H24L26 44 14 47 12 38 30 29Z',d))+body,'0 0 72 72');
}
