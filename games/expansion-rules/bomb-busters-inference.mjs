// Pure abstract category matching: exact posterior over ordered tabletop tile racks.
// No dealer, hidden state, real equipment, or external dependency.
const fact=n=>[1,1,2,6,24,120,720][n]||Infinity;
export function inferRacks(view){
  const categories=view.mission?.categories||[];
  if(!categories.length)return {total:0,tiles:{}};
  const ranks=new Map(categories.map((c,i)=>[c.id,i]));
  const racks=view.players.map(p=>p.rack);
  const sizes=racks.map(r=>r.length);
  // Only truth explicitly authorized by the seat projection can constrain an unknown rack.
  const known=racks.map(r=>r.map(t=>typeof t.categoryId==='string'&&t.visible!==false?ranks.get(t.categoryId):undefined));
  const can=categories.map((cat,k)=>known.map(row=>
    Array.from({length:row.length+1},(_,start)=>{
      const result=[];
      // Every category occupies one contiguous block in each sorted rack (possibly length 0).
      // Previously filled positions cannot contain an observed future category or vice versa.
      if(row.some((x,i)=>x!==undefined&&(i<start?x>=k:x<k)))return result;
      for(let n=0;n<=Math.min(cat.count,row.length-start);n++){
        if(row.some((x,i)=>x!==undefined&&((i>=start&&i<start+n&&x!==k)||(i>=start+n&&x===k))))continue;
        result.push(n);
      }
      return result;
    })));
  const memo=categories.map(()=>new Map()),key=p=>p.join(',');
  const initial=sizes.map(()=>0);
  // Uniform shuffled multiset conditioned on sorted hands: allocation weight for a
  // category is count! / product(rackCount!), since each pre-sort arrangement is equiprobable.
  function each(k,pos,cb){
    const counts=Array(pos.length).fill(0),target=categories[k].count;
    function add(i,left,denom){
      if(i===pos.length){if(left===0)cb(pos.map((v,j)=>v+counts[j]),fact(target)/denom,counts);return;}
      for(const n of can[k][i][pos[i]]){if(n>left)continue;counts[i]=n;add(i+1,left-n,denom*fact(n));}
    }
    add(0,target,1);
  }
  function suffix(k,pos){
    if(k===categories.length)return pos.every((x,i)=>x===sizes[i])?1:0;
    const id=key(pos),cache=memo[k];if(cache.has(id))return cache.get(id);
    let weight=0;each(k,pos,(next,w)=>{weight+=w*suffix(k+1,next);});cache.set(id,weight);return weight;
  }
  const total=suffix(0,initial),tiles={};
  const masses=racks.map(r=>r.map(()=>Array(categories.length).fill(0)));
  if(!total)return {total:0,tiles};
  let front=new Map([[key(initial),{pos:initial,weight:1}]]);
  for(let k=0;k<categories.length;k++){
    const nextFront=new Map();
    for(const {pos,weight} of front.values()){
      each(k,pos,(next,w,counts)=>{
        const rest=suffix(k+1,next);if(!rest)return;
        const pref=weight*w,full=pref*rest;
        for(let i=0;i<racks.length;i++)for(let j=pos[i];j<pos[i]+counts[i];j++)masses[i][j][k]+=full;
        const id=key(next),seen=nextFront.get(id);
        if(seen)seen.weight+=pref;else nextFront.set(id,{pos:next,weight:pref});
      });
    }
    front=nextFront;
  }
  racks.forEach((r,i)=>r.forEach((tile,j)=>{
    const weights=Object.fromEntries(categories.flatMap((c,k)=>masses[i][j][k]>0?[[c.id,masses[i][j][k]/total]]:[]));
    const candidates=Object.keys(weights);
    tiles[tile.id]={weights,candidates,certain:candidates.length===1?candidates[0]:null};
  }));
  return {total,tiles};
}
