import {CARDS,AGES,GUILDS,BOARDS,RES,SCI,TYPES} from './classic-data.mjs';
const groups=Object.keys(RES), l=(g,i)=>(i+1)%g.players.length, r=(g,i)=>(i+g.players.length-1)%g.players.length;
const index=(g,id)=>g.players.findIndex(p=>p.id===id), data=c=>CARDS[c.key], board=p=>BOARDS.find(b=>b.key===p.board);
const fixed={}, textCost=price=>[...(price||'')].map(x=>RES[x]||x+'币').join('、')||'免费';
const resText=slot=>Array.from(slot,x=>RES[x]).join('／');
function stats(e){if(e.prod)return '每回合提供资源：'+e.prod.map(resText).join(' ＋ ')+(e.prod.some(x=>x.length>1)?'（每组任选一种）':'');if(e.sci)return '获得科技符号「'+SCI[e.sci]+'」';if(e.shield)return '军事力量 +'+e.shield;if(e.vp)return '终局胜利点 +'+e.vp;if(e.coins)return '立即获得 '+e.coins+' 枚金币';if(e.discount)return e.discount==='goods'?'与两邻购买加工材料每份仅需 1 币':'向'+(e.discount==='left'?'左邻':'右邻')+'购买原料每份仅需 1 币';if(e.wildScience)return '终局补一个任意科技符号，按最高分结算';if(e.firstColor)return '城市尚无此色建筑时可免费建造该色建筑';if(e.reclaim)return '本轮结束后，可从弃牌堆免费建一座未拥有的建筑';if(e.group){const v=e.group;let type=TYPES[v.family]?TYPES[v.family]+'牌':v.family==='ship'?'原料建筑、加工材料建筑和行会建筑':v.family==='stages'?'已造奇迹阶段':'完整建成的奇迹';return (v.scope==='self'?'你的城市':v.scope==='three'?'你和左右两邻':'左右两邻')+'每有 1 项「'+type+'」'+(v.coin?'，立即 +'+v.coin+' 币':'')+(v.score?'，终局 +'+v.score+' 分':'');}return '城邦建筑';}
function pub(c){const d=data(c);return {id:c.uid,name:d.name,family:d.family,description:stats(d),costText:textCost(d.cost),...d.sci?{symbol:SCI[d.sci]}:{},...d.chain?.length?{chain:d.chain.map(x=>CARDS[x]?.name).join('／')}:{} };}
function shuffle(a){const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];}return b}
function addLog(g,s){g.log.push(s);if(g.log.length>85)g.log.splice(0,g.log.length-85)}
function deal(g){const n=g.players.length;let entries=AGES[g.age-1].flatMap(d=>[...d.marks].filter(x=>+x<=n).map(()=>d.key));if(g.age===3)entries.push(...shuffle(GUILDS).slice(0,n+2).map(d=>d.key));if(entries.length!==n*7)throw Error('牌组数量失衡');const deck=shuffle(entries).map((key,i)=>({key,uid:'h'+crypto.randomUUID().slice(0,13)}));
 if(g.tutorial&&g.age===1){const j=deck.findIndex(c=>c.key==='bath');[deck[0],deck[j]]=[deck[j],deck[0]]}
 g.hands=g.players.map((_,i)=>deck.slice(i*7,(i+1)*7));g.round=1;addLog(g,'第 '+['','I','II','III'][g.age]+' 时代开始：每座城收到七张牌，向'+(g.age===2?'右':'左')+'传牌。');
}
export function createGame(seats,{tutorial=false}={}){if(seats.length<3||seats.length>7)throw Error('多人须3–7席');let boards=shuffle(BOARDS);if(tutorial)boards=['rhodes','giza','ephes',...BOARDS.filter(b=>!['rhodes','giza','ephes'].includes(b.key)).map(b=>b.key)].map(k=>BOARDS.find(b=>b.key===k));
 const g={age:1,round:1,tutorial,players:seats.map((s,i)=>({...s,coins:3,cards:[],stages:0,board:boards[i].key,militaryPoints:0})),hands:[],locks:{},discard:[],take:[],result:null,log:[]};deal(g);return g;}
function stageEffects(p){return board(p).stages.slice(0,p.stages).map(q=>q[1])}
function effects(p){return [...p.cards.map(data),...stageEffects(p)]}
function military(p){return effects(p).reduce((t,e)=>t+(e.shield||0),0)}
function production(p,forSale=false){const d=p.cards.map(data);return [board(p).start,...(forSale?d.filter(x=>['brown','gray'].includes(x.family)):d.concat(stageEffects(p))).flatMap(x=>x.prod||[])];}
function familyCount(p,f){if(f==='stages')return p.stages;if(f==='complete')return p.stages===board(p).stages.length?1:0;if(f==='ship')return p.cards.filter(c=>['purple','brown','gray'].includes(data(c).family)).length;return p.cards.filter(c=>data(c).family===f).length}
function counted(g,i,group){return (group.scope==='self'?[i]:group.scope==='three'?[i,l(g,i),r(g,i)]:[l(g,i),r(g,i)]).reduce((t,j)=>t+familyCount(g.players[j],group.family),0)}
function science(p){const counts={a:0,b:0,d:0};let stars=0;for(const e of effects(p)){if(e.sci)counts[e.sci]++;if(e.wildScience)stars++;}const [a,b,c]=Object.values(counts);let best=0;for(let x=0;x<=stars;x++)for(let y=0;y<=stars-x;y++){const aa=a+x,bb=b+y,cc=c+stars-x-y;best=Math.max(best,aa*aa+bb*bb+cc*cc+7*Math.min(aa,bb,cc));}return best}
export function score(g,i){const p=g.players[i],parts={'军事':p.militaryPoints,'国库':Math.floor(p.coins/3),'奇迹':stageEffects(p).reduce((t,x)=>t+(x.vp||0),0),'民政':0,'学术':science(p),'商贸':0,'行会':0};for(const c of p.cards){const e=data(c);if(e.vp)parts['民政']+=e.vp;if(e.group?.score)parts[e.family==='purple'?'行会':'商贸']+=e.group.score*counted(g,i,e.group);}return {seatId:p.id,name:p.name,total:Object.values(parts).reduce((x,y)=>x+y,0),parts,coins:p.coins};}
function finish(g){const rows=g.players.map((_,i)=>score(g,i)).sort((a,b)=>b.total-a.total||b.coins-a.coins);const winners=rows.filter(x=>x.total===rows[0].total&&x.coins===rows[0].coins);
g.result={winnerIds:winners.map(x=>x.seatId),reason:winners.length>1?'三个时代结束：胜利点与剩余金币相同，共享胜利。':rows[1]?.total===rows[0].total?'三个时代结束：胜利点相同，比较剩余金币。':'三个时代结束：胜利点最高。',rows};addLog(g,'终局：'+winners.map(x=>x.name).join('、')+'胜出。');}
// Each physical production slot may supply one requested symbol. DP tracks the cheapest
// reachable assignments and every equal-price split between neighbours, rather than a
// combinatorial permutation tree. Choice production in a yellow building is not saleable.
function recipes(g,i,cost){const p=g.players[i],fixedCoin=+[...cost].filter(x=>/\d/.test(x)).join('')||0;
 const needs=[...cost].filter(x=>RES[x]).sort().join(''),ds=p.cards.map(data).map(x=>x.discount);
 const prods=[...production(p).map(u=>[u,0]),...production(g.players[l(g,i)],true).map(u=>[u,1]),...production(g.players[r(g,i)],true).map(u=>[u,2])];
 const states=new Map([[needs,{total:0,splits:new Set([0])}]]);
 for(const [opts,owner] of prods){const old=Array.from(states,([k,v])=>[k,{total:v.total,splits:[...v.splits]}]);
  for(const [key,obj] of old){for(const symbol of opts){const ix=key.indexOf(symbol);if(ix<0)continue;const rem=key.slice(0,ix)+key.slice(ix+1);
    const sum=!owner?0:(('gpt'.includes(symbol)?ds.includes('goods'):ds.includes(owner===1?'left':'right'))?1:2);const total=obj.total+sum;
    const front=states.get(rem);if(front&&front.total<total)continue;const splits=front&&front.total===total?front.splits:new Set();for(const prev of obj.splits)splits.add(prev+(owner===1?sum:0));
    states.set(rem,{total,splits});
  }}
 }
 const best=states.get('');if(!best)return [];
 return [...best.splits].sort((a,b)=>a-b).map(left=>({left,right:best.total-left,bank:fixedCoin,total:best.total+fixedCoin}));}
function costPreview(q){const v=[];if(q.bank)v.push('给银行 '+q.bank+' 币');if(q.left)v.push('给左邻 '+q.left+' 币');if(q.right)v.push('给右邻 '+q.right+' 币');return v.join('，')||'无需付币';}
function actId(g,c,kind,split=''){return [g.age,g.round,c.uid,kind,split].join(':')}
function stageActs(g,i,c,kind,def,amount,duplicate=false,free=''){
 const key=kind==='build'?'建造':'建造奇迹',label=kind==='build'?key+' · '+def.name:key+' · 第 '+(g.players[i].stages+1)+' 阶';
 if(duplicate)return [{id:actId(g,c,kind),cardId:c.uid,kind,label,enabled:false,reason:'城中已有同名建筑。'}];
 const q=free?[{left:0,right:0,bank:0,total:0}]:recipes(g,i,amount);
 if(!q.length)return [{id:actId(g,c,kind),cardId:c.uid,kind,label,enabled:false,reason:'你与左右两邻都没有足够的对应产能。需求：'+textCost(amount)}];
 return q.map(pay=>({id:actId(g,c,kind,''+pay.left+'-'+pay.right),cardId:c.uid,kind,label:label+(q.length>1?'（'+costPreview(pay)+'）':''),enabled:pay.total<=g.players[i].coins,cost:pay.total,detail:stats(def),preview:(free||costPreview(pay))+'；'+stats(def),reason:pay.total>g.players[i].coins?'需要 '+pay.total+' 币，当前只有 '+g.players[i].coins+' 币。':undefined,payment:pay}));
}
function choices(g,id){const i=index(g,id),p=g.players[i];if(i<0||g.result||g.locks[id])return [];
 if(g.take.length){if(g.take[0]!==id)return [];return g.discard.filter(c=>!p.cards.some(x=>data(x).name===data(c).name)).map(c=>({id:actId(g,c,'reclaim'),kind:'reclaim',cardId:c.uid,label:'免费重建 · '+data(c).name,enabled:true,cost:0,preview:stats(data(c))}));}
 const b=board(p),next=b.stages[p.stages],seen=p.cards.map(data),table=new Map();
 // All hand cards pay the same stage cost. Compute this once, including alternative payees.
 let stageTemplate=null;
 for(const c of g.hands[i]){const d=data(c),dup=seen.some(x=>x.name===d.name),ch=d.chain?.some(k=>p.cards.some(x=>x.key===k)),waiver=stageEffects(p).some(x=>x.firstColor)&&!seen.some(x=>x.family===d.family);
  let v=[...stageActs(g,i,c,'build',d,d.cost,dup,ch?'连锁免费建造':waiver?'奇迹特效：首个此色建筑免费':'')];
  if(next){if(!stageTemplate)stageTemplate=stageActs(g,i,c,'wonder',next[1],next[0]);v.push(...stageTemplate.map(a=>({...a,id:a.id.replace(stageTemplate[0].cardId,c.uid),cardId:c.uid})))}
  else v.push({id:actId(g,c,'wonder'),kind:'wonder',cardId:c.uid,label:'建造奇迹',enabled:false,reason:'所有阶段均已建成。'});
  v.push({id:actId(g,c,'sell'),cardId:c.uid,kind:'sell',label:'弃牌换钱 · 3 金币',enabled:true,cost:0,detail:'面朝下弃牌，立即获得 3 枚金币。',preview:'国库 +3 金币；这张牌不进入城市。'});table.set(c.uid,v);
 }return [...table.values()].flat();}
function emitGain(g,i,d){const p=g.players[i];p.coins+=(d.coins||0)+(d.group?.coin?d.group.coin*counted(g,i,d.group):0)}
function advance(g){if(g.round<6){const old=g.hands;g.hands=old.map((_,i)=>old[g.age===2?l(g,i):r(g,i)]);g.round++;return}
 for(let i=0;i<g.players.length;i++){const p=g.players[i],m=military(p);let delta=0;for(const j of [l(g,i),r(g,i)])delta+=m>military(g.players[j])?[1,3,5][g.age-1]:m<military(g.players[j])?-1:0;p.militaryPoints+=delta;addLog(g,'第 '+['','I','II','III'][g.age]+' 时代 · '+p.name+' 军事冲突结算 '+(delta>=0?'+':'')+delta+' 分。');}
 if(g.age===3){finish(g);return}g.age++;deal(g);
}
function completed(g){while(g.take.length){const p=g.players[index(g,g.take[0])];if(g.discard.some(c=>!p.cards.some(x=>data(x).name===data(c).name)))return;g.take.shift();}advance(g);}
function resolve(g){const gains=[],moves=[];
 for(let i=0;i<g.players.length;i++){const p=g.players[i],a=g.locks[p.id],j=g.hands[i].findIndex(c=>c.uid===a.cardId);const [c]=g.hands[i].splice(j,1);
 if(a.payment){const {total,left,right}=a.payment;p.coins-=total;g.players[l(g,i)].coins+=left;g.players[r(g,i)].coins+=right}
 if(a.kind==='sell'){p.coins+=3;g.discard.push(c);moves.push(p.name+' 弃牌换钱（+3 金币）');}
 else if(a.kind==='build'){p.cards.push(c);gains.push([i,data(c)]);moves.push(p.name+' 建造「'+data(c).name+'」'+(a.payment?.total?'（'+costPreview(a.payment)+'）':''));}
 else {const eff=board(p).stages[p.stages++][1];gains.push([i,eff]);if(eff.reclaim)g.take.push(p.id);moves.push(p.name+' 建成「'+board(p).name+'」第'+p.stages+'阶');}}
 g.locks={};for(const s of moves)addLog(g,s+'。');for(const [i,d] of gains)emitGain(g,i,d);
 if(g.round===6){for(const h of g.hands){g.discard.push(...h);h.length=0;}}
 completed(g);
}
export function act(g,id,actionId){const a=choices(g,id).find(x=>x.id===actionId&&x.enabled);if(!a)throw Error('此时不能这样行动');
 if(a.kind==='reclaim'){const i=index(g,id),ix=g.discard.findIndex(c=>c.uid===a.cardId),c=g.discard.splice(ix,1)[0];g.players[i].cards.push(c);emitGain(g,i,data(c));addLog(g,g.players[i].name+' 从弃牌堆重建「'+data(c).name+'」。');g.take.shift();completed(g);return;}
 g.locks[id]=a;if(g.players.every(p=>g.locks[p.id]))resolve(g);
}
function projectedResult(result){
 if(!result)return result;
 const reason=result.reason.replace('三时代结算：总分和余币相同，共享胜利。','三个时代结束：胜利点与剩余金币相同，共享胜利。')
  .replace('三时代结算：总分相同，比较剩余金币。','三个时代结束：胜利点相同，比较剩余金币。')
  .replace('三时代结算：总分最高。','三个时代结束：胜利点最高。');
 return {...result,reason};
}
export function project(g,id,lessonStep=0){const i=index(g,id),p=g.players[i],actions=choices(g,id).map(({payment,...a})=>a);
 const seats=g.players.map((p,j)=>{const b=board(p);return {id:p.id,name:p.name,bot:!!p.bot,coins:p.coins,ready:!!g.locks[p.id],built:p.cards.map(pub),resources:production(p).map(resText),military:military(p),militaryPoints:p.militaryPoints,science:effects(p).filter(e=>e.sci||e.wildScience).map(e=>SCI[e.sci]||'万能'),wonderName:b.name,wonderStage:p.stages,wonders:b.stages.map(([cost,d],k)=>({id:b.key+'-'+k,name:b.name+' · 第 '+(k+1)+' 阶',built:k<p.stages,costText:textCost(cost),description:stats(d)}))};});
 const rec=g.take[0]===id,hand=rec?g.discard.filter(c=>!p.cards.some(x=>data(x).name===data(c).name)).map(pub):g.hands[i].map(pub);
 let hint;if(g.tutorial&&!g.result){
  const valid=actions.filter(a=>a.enabled),bath=g.hands[i].find(c=>c.key==='bath')?.uid;
  let a=lessonStep===0?(valid.find(x=>x.kind==='build'&&x.cardId===bath&&x.cost>0)||valid.find(x=>x.kind==='build'&&x.cost>0)||valid.find(x=>x.kind==='build')):lessonStep===1?valid.find(x=>x.kind==='sell'):(valid.find(x=>x.kind==='wonder')||valid.find(x=>x.kind==='build'));
  a=a||valid[0];
  let title,text;
  if(lessonStep===0&&a?.kind==='build'&&a?.cardId===bath&&g.round===1&&g.age===1){
    title='第一手：借左邻的石料';text='你的城产矿，左邻产石。打开温泉浴场，看看 2 币会付给谁，再确认建造。';
  }else if(!a){title='等待揭晓';text='你的城已选定行动；其余席位完成后继续。';}
  else if(lessonStep===1&&a.kind==='sell'){title='第二手：弃牌换钱';text='看看传来的新牌，试着弃置一张换钱，国库会增加 3 枚金币。';}
  else if(lessonStep>=2&&a.kind==='wonder'){title='第三手：建造奇迹';text='这次不用牌上的建筑效果。看清本阶段需要的材料，再确认建造奇迹。';}
  else{title=lessonStep>=2?'第三手：给城邦定方向':'认识这一步的实际代价';text='查看当前可选行动，比较费用与效果后确认。';}
  hint={title,text,targetActionId:a?.id};
 }
 return {age:g.age,step:g.round,turn:g.take[0]||null,seats,actions,hand,table:[],log:[...g.log],prompt:g.result?'三个时代结束，结算胜利点':g.take.length?(rec?'从弃牌堆选择一座免费重建的建筑。':'等待摩索拉斯陵墓的城主选择弃牌。'):g.locks[id]?'你已暗选，等其他城主锁定。':'先点一张手牌，再选择行动和付款方式。',result:projectedResult(g.result),meta:{leftId:g.players[l(g,i)].id,rightId:g.players[r(g,i)].id,direction:g.age===2?'右':'左',tutorialHint:hint,phase:g.take.length?'reclaim':'draft'}};
}
export function botAction(g,id){const i=index(g,id);if(i<0||g.result||g.locks[id]||(g.take.length&&g.take[0]!==id))return null;
 const a=choices(g,id).filter(x=>x.enabled),p=g.players[i];if(!a.length)return null;
 function val(a){if(a.kind==='reclaim')return 25;if(a.kind==='sell')return p.coins<2?3:0;if(a.kind==='wonder')return 5.2-(a.cost||0)*.36;const c=g.hands[i].find(c=>c.uid===a.cardId),d=data(c);let n=d.vp||0;if(d.prod)n+=g.age===1?6:4;if(d.sci)n+=5.5;if(d.coins)n+=p.coins<4?7:3;if(d.discount)n+=4.1;if(d.shield)n+=4.8+d.shield*.45;if(d.group)n+=(d.group.score||0)*counted(g,i,d.group)+Math.min(4,(d.group.coin||0)*counted(g,i,d.group))*.7;if(d.wildScience)n+=8;return n-(a.cost||0)*.36;}
 return a.map(x=>[x,val(x)+Math.random()*.8]).sort((a,b)=>b[1]-a[1])[0][0].id;
}
