// Visible-information solver. This module intentionally has no imports, no case data,
// no access to a hidden schedule. Inputs are authorized seat view fields only.
const nTime=6,tidx=t=>Number(t)-1;
export const sameAnswer=(a,b)=>!!a&&!!b&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>a[k]===b[k]);
const countVisit=(route,loc)=>route.filter(x=>x===loc).length;
const crossings=(route,from,to)=>route.flatMap((loc,i)=>i>0&&loc===to&&route[i-1]===from?[i]:[]);
const meeting=(one,two)=>one.flatMap((loc,i)=>loc===two[i]?[i]:[]);
export function hypotheses(v){
  const goal=v.goal;
  if(goal.kind==='meeting')return v.locations.flatMap(l=>v.times.map(t=>({locationId:l.id,timeId:t.id})));
  if(goal.kind==='transition')return v.people.flatMap(p=>v.times.slice(1).map(t=>({personId:p.id,timeId:t.id})));
  if(goal.kind==='absence')return v.people.flatMap(p=>v.locations.map(l=>({personId:p.id,locationId:l.id})));
  return [];
}
export function routesFrom(start,locations){
  const links=new Map(locations.map(l=>[l.id,l.adjacent]));
  let paths=[[start]];
  for(let i=1;i<nTime;i++)paths=paths.flatMap(path=>(links.get(path.at(-1))||[]).filter(x=>x!==path.at(-1)).map(x=>[...path,x]));
  return paths;
}
function conditions(v){
  const people=v.people;
  const pub=v.publicClues||[], own=v.privateClues||[];
  const counts=pub.filter(q=>q.axis==='time').map(q=>({t:tidx(q.timeId),loc:q.locationId,count:q.count}));
  // The same public question can be repeated by other seats. Deduplicate identical constraints.
  const timeConstraints=[...new Map(counts.map(q=>[q.t+'|'+q.loc,q])).values()];
  const domains=people.map(p=>routesFrom(p.startLocationId,v.locations).filter(route=>
    pub.filter(q=>q.axis==='person'&&q.personId===p.id).every(q=>countVisit(route,q.locationId)===q.count)
    &&own.every(q=>{
      if(q.axis==='person'&&q.personId===p.id&&q.hintTimeId!=null)return route[tidx(q.hintTimeId)]===q.locationId;
      if(q.axis==='time'&&q.hintPersonId===p.id)return route[tidx(q.timeId)]===q.locationId;
      return true;
    })));
  return {domains,timeConstraints};
}
function reduceDomains(domains,counts,relation=null){
  const d=domains.map(arr=>arr.slice());let changed=true;
  while(changed){
    if(d.some(x=>!x.length))return null;
    changed=false;
    if(relation){
      const [i,j,compatible]=relation;
      const one=d[i].filter(a=>d[j].some(b=>compatible(a,b)));
      const two=d[j].filter(b=>one.some(a=>compatible(a,b)));
      if(!one.length||!two.length)return null;
      if(one.length!==d[i].length||two.length!==d[j].length){d[i]=one;d[j]=two;changed=true;}
    }
    for(const {t,loc,count} of counts){
      const flags=d.map(routes=>{const hits=routes.filter(r=>r[t]===loc).length;return {can:hits>0,must:hits===routes.length};});
      const min=flags.filter(f=>f.must).length,max=flags.filter(f=>f.can).length;
      if(count<min||count>max)return null;
      // Exact lower or upper bound disallows the other value in every optional domain.
      for(let i=0;i<d.length;i++){
        if(flags[i].must||!flags[i].can)continue;
        const old=d[i];
        if(count===min)d[i]=old.filter(r=>r[t]!==loc);
        else if(count===max)d[i]=old.filter(r=>r[t]===loc);
        if(d[i].length!==old.length)changed=true;
      }
    }
  }
  return d;
}
function constrain(v,domains,h){
  const goal=v.goal,pi=id=>v.people.findIndex(p=>p.id===id);
  const d=domains.map(a=>a.slice());
  if(goal.kind==='meeting'){
    const [i,j]=goal.personIds.map(pi),t=tidx(h.timeId),loc=h.locationId;
    d[i]=d[i].filter(r=>r[t]===loc);d[j]=d[j].filter(r=>r[t]===loc);
    return {domains:d,relation:[i,j,(a,b)=>meeting(a,b).length===1]};
  }
  if(goal.kind==='transition'){
    const k=pi(h.personId),t=tidx(h.timeId);
    return {domains:d.map((routes,i)=>routes.filter(r=>{
      const c=crossings(r,goal.fromLocationId,goal.toLocationId);
      return i===k?c.length===1&&c[0]===t:c.length===0;
    })),relation:null};
  }
  if(goal.kind==='absence'){
    const k=pi(h.personId),loc=goal.locationId;
    return {domains:d.map((routes,i)=>routes.filter(r=>i===k?!r.includes(loc)&&r.at(-1)===h.locationId:r.includes(loc))),relation:null};
  }
  return {domains:[],relation:null};
}
// Exact satisfiability until the work cap. An exhausted search is unknown, never a proof.
function witness(domains,counts,relation,budget){
  if(--budget.remaining<0)return null;
  const d=reduceDomains(domains,counts,relation);if(!d)return false;
  if(d.every(a=>a.length===1))return true;
  let chosen=-1;
  for(let i=0;i<d.length;i++)if(d[i].length>1&&(chosen<0||d[i].length<d[chosen].length))chosen=i;
  let uncertain=false;
  for(const route of d[chosen]){
    if(budget.remaining<0)return null;
    const next=d.slice();next[chosen]=[route];
    const r=witness(next,counts,relation,budget);
    if(r===true)return true;if(r===null)uncertain=true;
  }
  return uncertain?null:false;
}
export function analyzeVisible(v,{nodeLimit=2200}={}){
  const {domains,timeConstraints}=conditions(v);
  const base=reduceDomains(domains,timeConstraints);
  if(!base)return {status:'inconsistent',answers:[],domains,checkedNodes:0};
  const budget={remaining:nodeLimit},answers=[];let incomplete=false;
  for(const h of hypotheses(v)){
    const d=constrain(v,base,h);
    if(!d.domains.length||d.domains.some(a=>!a.length))continue;
    const supports=witness(d.domains,timeConstraints,d.relation,budget);
    if(supports===true)answers.push(h);
    else if(supports===null)incomplete=true;
    if(answers.length>=2)return {status:'multiple',answers,domains:base,checkedNodes:nodeLimit-budget.remaining};
    if(budget.remaining<0){incomplete=true;break;}
  }
  return {status:incomplete?'unknown':answers.length===1?'unique':'inconsistent',answers,domains:base,checkedNodes:nodeLimit-budget.remaining};
}
const entropy=weights=>weights.reduce((sum,w)=>sum-(w>0?w*Math.log2(w):0),0);
function frequency(items){if(!items.length)return [];const m=new Map();for(const x of items)m.set(x,(m.get(x)||0)+1);return [...m.values()].map(n=>n/items.length);}
function sumCounts(ps){
  let mass=[1];for(const p of ps){const next=Array(mass.length+1).fill(0);for(let n=0;n<mass.length;n++){next[n]+=mass[n]*(1-p);next[n+1]+=mass[n]*p;}mass=next;}return mass;
}
export function rankQueries(v,choices,domains,rng=()=>0){
  const publicKeys=new Set((v.publicClues||[]).map(q=>q.queryId));
  const goal=v.goal;
  return choices.filter(x=>x.kind==='query-time'||x.kind==='query-person').map(a=>{
    const axis=a.kind==='query-time'?'time':'person',loc=a.locationId,qid=a.queryId;
    let val=0;
    if(axis==='person'){
      const i=v.people.findIndex(p=>p.id===a.personId),routes=domains[i]||[];
      const groups=routes.map(r=>countVisit(r,loc)+':'+(r.indexOf(loc)+1));
      val=entropy(frequency(groups));
      if(publicKeys.has(qid))val*=.82;
      if(goal.kind==='meeting'&&goal.personIds.includes(a.personId))val+=val*.3;
      if(goal.kind==='transition'&&[goal.fromLocationId,goal.toLocationId].includes(loc))val+=val*.25;
      if(goal.kind==='absence'&&loc===goal.locationId)val+=val*.55;
    }else{
      const t=tidx(a.timeId),probs=domains.map(d=>d.length?d.filter(r=>r[t]===loc).length/d.length:0);
      let unseen=1;const first=[];
      for(const p of probs){first.push(unseen*p);unseen*=1-p;}first.push(unseen);
      val=(publicKeys.has(qid)?0:entropy(sumCounts(probs)))+entropy(first)*.6;
      if(goal.kind==='transition'&&[goal.fromLocationId,goal.toLocationId].includes(loc))val+=val*.15;
      if(goal.kind==='absence'&&t===5)val+=val*.2;
    }
    return {choice:a,weight:val+rng()*.025};
  }).sort((a,b)=>b.weight-a.weight);
}
