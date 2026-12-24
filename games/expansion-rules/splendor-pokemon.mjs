// Crystal creatures and their values are original. The public view is also the bot's entire information set.
export const meta = Object.freeze({
  slug: 'splendor-pokemon', name: '璀璨宝石宝可梦版', en: 'Splendor: Pokémon', version: '1.0.0',
  minSeats: 2, maxSeats: 4, defaultSeats: 2
});
const STANDARD = ['ember','tide','leaf','sun','mist'];
const ALL = [...STANDARD,'wild'];
const COLOR = {ember:'精灵球',tide:'超级球',leaf:'先机球',sun:'高级球',mist:'治愈球',wild:'大师球'};
const TIERS = ['I','II','III','rare','legend'];
const ROW = {I:'第1阶段普通卡',II:'第2阶段普通卡',III:'第3阶段普通卡',rare:'稀有卡',legend:'传说或幻之卡'};
const FAMILIES = [
  ['fox','炭芽狐','炉铃狐','日冕赤君','玛瑙巡狐','焰冠星使'],
  ['ray','露鳍鳐','潮幕鳐','汐穹飞鳐','碧礁信使','天河巡弋者'],
  ['deer','草铃鹿','枝灯鹿','林冠苍鹿','玉髓枝客','古森守望者'],
  ['owl','砂绒鸮','烟金鸮','耀昼灵鸮','金砂斑翎','昼幕观星者'],
  ['moth','雾纱蛾','霜扇蛾','月瀑华蛾','霜镜灵蛾','满月织梦者'],
  ['otter','炉溪獭','炎溪獭','绯湾环獭','赤湾石匠','熔泉开道者'],
  ['lynx','涟爪猞','澈溪猞','澜峰幽猞','蓝晶探蹄','深潮逐云者'],
  ['ibis','苔喙鹮','绿锦鹮','翠帆长鹮','翡翠夕鹮','叶海领航者'],
  ['gecko','砂点蜥','曜斑蜥','金脊星蜥','琥石壁行者','光砂引路者'],
  ['whale','絮舟鲸','云舷鲸','霜海苍鲸','云渊小舟','晨雾渡星者']
];
const blank = () => Object.fromEntries(ALL.map(k=>[k,0]));
const copy = obj => structuredClone(obj);
const sum = bag => ALL.reduce((s,k)=>s+bag[k],0);
const catalog = new Map();
for (let f=0; f<FAMILIES.length; f++) {
  const [family,...names] = FAMILIES[f];
  const c = n => STANDARD[(f+n)%5];
  for (let st=1; st<=5; st++) {
    if ((st===4 && f>=5) || (st===5 && f<5)) continue;
    const copies = [0,3,2,1,1,1][st];
    for(let n=0;n<copies;n++){
      const tier=TIERS[st-1], cost=blank();
      // Rotating colour templates guarantee equal aggregate colour demand in each group of five families.
      const template = st===1 ? (f<5 ? [[1,1],[2,1],[4,1]] : [[1,2],[3,2]]) :
        st===2 ? (f<5 ? [[0,1],[1,3],[3,2]] : [[1,2],[2,3],[4,2]]) :
        st===3 ? (f<5 ? [[0,2],[2,4],[3,3]] : [[1,3],[2,3],[4,4]]) :
        st===4 ? [[0,2],[1,2],[3,2]] : [[0,3],[2,4],[4,3]];
      for(const [off,count] of template) cost[c(off)]=count;
      if(st>=4) cost.wild=1;
      const id=family+'-'+st+'-'+(n+1);
      const points = [0, f<5?0:1, f<5?2:3, f<5?4:5, 3, 6][st];
      const color=c(st===2 ? 1 : st===3 ? 2 : 0);
      catalog.set(id,{id,name:names[st-1],family,stage:st,tier,color,bonus:st>=4?2:1,points,cost,
        evolution:st>=3?null:{family,stage:st+1,color:c(st===1?0:1),required:st===1?2:3,name:names[st]}});
    }
  }
}
const get=id=>catalog.get(id);
const pts=p=>p.owned.reduce((n,id)=>n+get(id).points,0);
function discount(p){ const b=blank(); for(const id of p.owned){ const c=get(id); b[c.color]+=c.bonus; }return b; }
function randomize(arr,rng){for(let i=arr.length-1;i>0;i--){const j=Math.floor(rng()*(i+1));[arr[i],arr[j]]=[arr[j],arr[i]];}return arr;}
const edition = '非官方原创适配：采用原版常用术语，保留拿取精灵球指示物、预留、捕捉、永久加成、进化及18胜利点触发最终轮。生物角色、卡图、卡牌数值和配色为原创，并非官方授权或原牌组复刻；捕捉时优先支付普通精灵球，再以大师球补差。';
export function setup({seats,options={},rng=Math.random}){
  if(!Array.isArray(seats)||seats.length<2||seats.length>4||new Set(seats.map(s=>s.id)).size!==seats.length||seats.some(s=>typeof s.id!=='string'||!s.id)) throw Error('须有2至4个独立席位');
  const market={},decks={};
  for(const tier of TIERS){
    const deck=randomize([...catalog.values()].filter(c=>c.tier===tier).map(c=>c.id),rng);
    const n=['I','II','III'].includes(tier)?4:1;
    const row=[];
    // Distinct families in the opening row; tutorial's four open specimens are fixed, its hidden draws are not.
    const tutorialFamilies=['fox','ray','deer','owl'];
    while(row.length<n){
      const index=options.kind==='tutorial'&&n===4 ? deck.findIndex(id=>get(id).family===tutorialFamilies[row.length]) :
        deck.findIndex(id=>!row.some(prev=>get(prev).family===get(id).family));
      row.push(deck.splice(index<0?0:index,1)[0]);
    }
    market[tier]=row; decks[tier]=deck;
  }
  const bank=blank(); for(const k of STANDARD)bank[k]=({2:4,3:5,4:7})[seats.length];bank.wild=5;
  return {version:meta.version,kind:options.kind||'friends',turn:0,round:1,phase:'main',finalRound:false,passes:0,endReason:null,
    players:seats.map(({id,name,bot})=>({id,name:String(name||'训练家'),bot:!!bot,tokens:blank(),reserved:[],owned:[],archived:[],turns:0})),
    market,decks,bank,log:['对局开始：先手可以拿取精灵球指示物，或预留一张想捕捉的卡。']};
}
export function view(s,seatId){
  const players=s.players.map(p=>({id:p.id,name:p.name,bot:p.bot,tokens:{...p.tokens},discount:discount(p),score:pts(p),reserveCount:p.reserved.length,
    evolutions:p.archived.length,turns:p.turns,owned:p.owned.map(get),...(p.id===seatId?{reserved:p.reserved.map(get)}:{})}));
  return copy({me:seatId,round:s.round,turnSeatId:s.phase==='finished'?null:s.players[s.turn].id,phase:s.phase,target:18,
    finalRound:s.finalRound,edition,bank:s.bank,players,market:TIERS.map(id=>({id,name:ROW[id],remaining:s.decks[id].length,cards:s.market[id].map(get)})),
    log:s.log});
}
function payment(card,tokens,bonuses){
  const pay=blank(); pay.wild=card.cost.wild;
  for(const k of STANDARD){const owed=Math.max(0,card.cost[k]-bonuses[k]);pay[k]=Math.min(tokens[k],owed);pay.wild+=owed-pay[k];}
  return pay.wild<=tokens.wild?pay:null;
}
const tokensText=b=>ALL.filter(k=>b[k]).map(k=>COLOR[k]+'×'+b[k]).join('、')||'免费';
const choose=(id,label,kind,more={})=>({id,label,kind,...more});
function collectChoices(s,p){
  const opts=[], colors=STANDARD.filter(k=>s.bank[k]>0);
  function combinations(start,left,chosen){
    if(!left){opts.push(choose('take:'+chosen.join('+'),'拿取 '+chosen.map(k=>COLOR[k]).join('、'),'take',{colors:[...chosen]}));return;}
    for(let i=start; i<=colors.length-left;i++)combinations(i+1,left-1,[...chosen,colors[i]]);
  }
  if(colors.length)combinations(0,Math.min(3,colors.length),[]);
  for(const k of STANDARD)if(s.bank[k]>=4)opts.push(choose('double:'+k,'拿取 '+COLOR[k]+' ×2','double',{colors:[k,k]}));
  const d=discount(p);
  for (const tier of TIERS) {
    for(const id of s.market[tier]){
      const card=get(id),pay=payment(card,p.tokens,d);
      if(pay)opts.push(choose('buy:'+id,'捕捉 '+card.name+' · '+tokensText(pay),'buy',{cardId:id,tier,payment:pay,source:'market'}));
      if(card.stage<=3&&p.reserved.length<3)opts.push(choose('reserve:'+id,'预留 '+card.name,'reserve',{cardId:id,tier}));
    }
    if(p.reserved.length<3&&['I','II','III'].includes(tier)&&s.decks[tier].length)opts.push(choose('blind:'+tier,'暗取'+ROW[tier]+'牌堆顶卡','blind',{tier}));
  }
  for(const id of p.reserved){const c=get(id),pay=payment(c,p.tokens,d);if(pay)opts.push(choose('buy:'+id,'捕捉预留卡 '+c.name+' · '+tokensText(pay),'buy',{cardId:id,tier:c.tier,payment:pay,source:'reserve'}));}
  if(!opts.length)opts.push(choose('pass','无可用主行动，结束回合','pass'));
  return opts;
}
function evolutions(s,p){
  const result=[],d=discount(p);
  for(const id of p.owned){
    const old=get(id),ev=old.evolution;
    if(!ev||d[ev.color]<ev.required)continue;
    for(const dest of [...s.market[TIERS[ev.stage-1]],...p.reserved]){
      const next=get(dest);
      if(next.family!==ev.family||next.stage!==ev.stage)continue;
      result.push(choose('evolve:'+id+':'+dest,old.name+' → '+next.name,'evolve',{fromCardId:id,cardId:dest,tier:next.tier,
        source:p.reserved.includes(dest)?'reserve':'market'}));
    }
  }return result;
}
export function choices(s,seatId){
  const p=s.players[s.turn];
  if(s.phase==='finished'||!p||p.id!==seatId)return [];
  if(s.phase==='return')return ALL.filter(k=>p.tokens[k]>0).map(k=>choose('return:'+k,'归还一枚'+COLOR[k],'return',{color:k}));
  if(s.phase==='evolve')return [...evolutions(s,p),choose('skip','本回合不进化','skip')];
  return collectChoices(s,p);
}
const note=(s,msg)=>{s.log.push(msg);if(s.log.length>18)s.log.shift();};
function removeCard(s,p,id){
  const r=p.reserved.indexOf(id);
  if(r>=0){p.reserved.splice(r,1);return;}
  const tier=get(id).tier, row=s.market[tier], pos=row.indexOf(id);
  if(pos<0)throw Error('牌已离开市场');
  const replacement=s.decks[tier].pop();if(replacement)row[pos]=replacement;else row.splice(pos,1);
}
function finishTurn(s,p){
  p.turns++;
  if(!s.finalRound&&pts(p)>=18){s.finalRound=true;note(s,p.name+' 达到18胜利点，完成本轮后结算。');}
  const last=s.turn===s.players.length-1;
  if((s.finalRound&&last)||s.passes>=s.players.length){
    s.phase='finished';s.endReason=s.finalRound?'target':'stalemate';note(s,'本局完成，结算胜利点。');return;
  }
  s.turn=(s.turn+1)%s.players.length;if(last)s.round++;s.phase='main';
}
function afterMain(s,p){
  if(sum(p.tokens)>10){s.phase='return';return;}
  if(evolutions(s,p).length){s.phase='evolve';return;}
  finishTurn(s,p);
}
export function apply(state,seatId,command,_rng){
  if(!command||typeof command!=='object'||Array.isArray(command)||Object.keys(command).length!==1||typeof command.id!=='string')throw Error('非法指令格式');
  const a=choices(state,seatId).find(c=>c.id===command.id);
  if(!a)throw Error('此席位、时机或目标不允许该行动');
  const s=copy(state),p=s.players[s.turn];
  if(s.phase==='main')s.passes=a.kind==='pass'?s.passes+1:0;
  switch(a.kind){
    case 'take': case 'double':
      for(const k of a.colors){s.bank[k]--;p.tokens[k]++;}
      note(s,p.name+' '+a.label+'。');break;
    case 'reserve': case 'blind':{
      let id=a.cardId;if(a.kind==='blind')id=s.decks[a.tier].pop();else removeCard(s,p,id);
      p.reserved.push(id);const wild=s.bank.wild>0;
      if(wild){s.bank.wild--;p.tokens.wild++;}
      // A blind reserve never reveals its name, even through the activity feed.
      note(s,p.name+(a.kind==='blind'?' 暗取了一张'+ROW[a.tier]:' 预留了'+get(id).name)+(wild?'，获得1枚大师球。':'；大师球供应已空。'));break;
    }
    case 'buy':{
      for(const k of ALL){p.tokens[k]-=a.payment[k];s.bank[k]+=a.payment[k];}
      removeCard(s,p,a.cardId);p.owned.push(a.cardId);const c=get(a.cardId);
      note(s,p.name+' 捕捉'+c.name+'（'+tokensText(a.payment)+'；+'+c.bonus+COLOR[c.color]+'永久加成、'+c.points+'胜利点）。');break;
    }
    case 'return':p.tokens[a.color]--;s.bank[a.color]++;note(s,p.name+' 归还1'+COLOR[a.color]+'。');break;
    case 'evolve':{
      removeCard(s,p,a.cardId);p.owned[p.owned.indexOf(a.fromCardId)]=a.cardId;p.archived.push(a.fromCardId);
      note(s,p.name+' 进化：'+a.label+'（原卡的胜利点与永久加成由新卡替代，不支付精灵球）。');finishTurn(s,p);return s;
    }
    case 'skip':note(s,p.name+' 保留原形态。');finishTurn(s,p);return s;
    case 'pass':note(s,p.name+' 无可用主行动，结束回合。');break;
  }
  afterMain(s,p);return s;
}
export function outcome(s){
  if(s.phase!=='finished')return null;
  const cmp=(a,b)=>b.score-a.score||b.evolutions-a.evolutions||b.ownedCount-a.ownedCount;
  const scores=s.players.map(p=>{
    const pointsByTier=Object.fromEntries(TIERS.map(k=>[k,0]));
    for(const id of p.owned){const c=get(id);pointsByTier[c.tier]+=c.points;}
    return {seatId:p.id,name:p.name,score:pts(p),evolutions:p.archived.length,ownedCount:p.owned.length,pointsByTier};
  }).sort(cmp);
  scores.forEach((x,i)=>{x.rank=i&&cmp(x,scores[i-1])===0?scores[i-1].rank:i+1;});
  const first=scores.filter(x=>x.rank===1);
  return {reason:s.endReason,rounds:s.round,winners:first.map(x=>x.seatId),scores,
    summary:first.map(x=>x.name).join('、')+(first.length>1?' 并列第一':' 获胜')+' · '+first[0].score+'胜利点。'};
}
// Both the practice robot and guided coach consume a projected seat view; neither is passed a deck.
function evaluate(v,opts,rng){
  const p=v.players.find(x=>x.id===v.me);
  const cards=[...v.market.flatMap(row=>row.cards),...(p.reserved||[])];
  const byId=new Map([...cards,...p.owned].map(c=>[c.id,c]));
  const short=(c,t)=>{
    let missing=Math.max(0,c.cost.wild-t.wild),jokers=Math.max(0,t.wild-c.cost.wild);
    const need=STANDARD.reduce((n,k)=>n+Math.max(0,c.cost[k]-p.discount[k]-t[k]),0);
    return missing+Math.max(0,need-jokers);
  };
  const nextFormValue=c=>{
    const candidates=cards.filter(dst=>c.evolution&&dst.family===c.family&&dst.stage===c.evolution.stage);
    if(!candidates.length)return 0;
    const e=c.evolution;
    return (p.discount[e.color]+(e.color===c.color?c.bonus:0)>=e.required?2.6:0.9);
  };
  const fit=(c,t)=>{
    const difficulties=short(c,t),bonusValue=Math.max(0,2.2-p.discount[c.color]*0.5);
    return (2.1+c.points*1.25+bonusValue*c.bonus+nextFormValue(c)) / (1+Math.pow(difficulties,1.35)*0.7);
  };
  const potential=t=>{
    const sorted=cards.map(c=>fit(c,t)).sort((a,b)=>b-a);
    return (sorted[0]||0)+(sorted[1]||0)*.16+(sorted[2]||0)*.08;
  };
  const base=potential(p.tokens);
  const publicSpecials=cards.filter(c=>c.tier==='rare'||c.tier==='legend');
  // A catalyst cannot be collected as an ordinary colour. Plan a reserve before a high-tier capture.
  const specialist=v.players.findIndex(x=>x.id===p.id)%3===0;
  const starPlan=v.bank.wild>0&&p.tokens.wild===0&&publicSpecials.some(c=>short(c,p.tokens)<=(specialist?6:3));
  const prized=publicSpecials.find(c=>c.tier==='legend');
  const hunt=specialist&&prized&&p.tokens.wild>0&&short(prized,p.tokens)<=5&&
    STANDARD.reduce((n,k)=>n+Math.max(0,prized.cost[k]-p.discount[k]),prized.cost.wild)<=10;
  const reachable=!!hunt&&opts.some(a=>{
    if(!a.colors)return false;const t={...p.tokens};for(const k of a.colors)t[k]++;
    return sum(t)<=10 && short(prized,t)<short(prized,p.tokens);
  });
  return opts.map(a=>{
    const c=byId.get(a.cardId);let weight=0;
    switch(a.kind){
      case 'evolve':{const old=byId.get(a.fromCardId);weight=100+(c.points-old.points)*4+Math.max(0,2-p.discount[c.color]);break;}
      case 'skip':weight=-20;break;
      case 'return':{const t={...p.tokens};t[a.color]--;weight=potential(t)+Math.min(3,p.tokens[a.color])*.09-(a.color==='wild'?3:0);break;}
      case 'buy':weight=45+c.points*(p.score>=12?6:2.4)+nextFormValue(c)+c.bonus*1.3
        +Math.max(0,3-p.discount[c.color])*.6-sum(a.payment)*.4-a.payment.wild*.35+(p.score+c.points>=18?40:0);break;
      case 'take':case 'double':{const t={...p.tokens};for(const k of a.colors)t[k]++;
        weight=10+(potential(t)-base)*4+a.colors.length*.15;
        if(reachable&&sum(t)<=10){
          const gain=short(prized,p.tokens)-short(prized,t);
          if(gain>0)weight+=50+gain*4;
        } if(sum(t)>10)weight-=(sum(t)-10)*.6;break;}
      case 'reserve':{
        const t={...p.tokens};if(v.bank.wild)t.wild++;
        const deficit=short(c,t),within=deficit===0;
        const candidateInEvo=p.owned.some(o=>o.evolution&&o.family===c.family&&o.stage+1===c.stage&&p.discount[o.evolution.color]>=o.evolution.required);
        weight=7+(potential(t)-base)*4+(v.bank.wild?.35:-4)+(within?1:0)+(candidateInEvo?10:0)+(starPlan?8:0)
          -Math.min(5,deficit)*.45-p.reserveCount*.5;
        break;}
      case 'blind':weight=-2;break;
      case 'pass':weight=-10;break;
    }
    return {a,weight:weight+rng()*.03};
  }).sort((a,b)=>b.weight-a.weight)[0]?.a;
}
export function bot({view,choices,rng=Math.random}){
  if(!choices.length)return null;
  const selected=evaluate(view,choices,rng);
  return selected.command||{id:selected.id};
}
export function lesson(v,opts){
  const person=v.players.find(p=>p.id===v.me);
  if(v.phase==='finished')return {title:'胜利点结算',text:'只计已捕捉卡的胜利点；同分依次比进化次数、已捕捉卡数量。预留卡与退场旧形态不计分。'};
  if(v.turnSeatId!==v.me||!opts.length)return {title:'观察其他训练家',text:'注意市场补进的新卡与各训练家的永久加成。只有自己才能看到暗取的预留牌。'};
  let suggested=evaluate(v,opts,()=>0),title='选择一个主行动',text='';
  if(v.phase==='return'){title='归还多余精灵球';text='持有精灵球上限为10枚（包括大师球）。归还超出的指示物，留好下一张捕捉所需的精灵球。';}
  else if(v.phase==='evolve'){title='每回合最多一次免费进化';const a=opts.find(x=>x.kind==='evolve');if(a)suggested=a;
    text='进化只看已捕捉卡的永久加成，不看手中精灵球。可从市场或预留区取同族下一阶段卡；原卡被替换，不再计胜利点。';}
  else if(person.turns===0&&(!person.owned.length)){
    const card=v.market[0].cards[0];
    const targetTake=opts.find(o=>o.kind==='take'&&card&&o.colors.every(k=>card.cost[k]>0));
    if(targetTake)suggested=targetTake;
    title='第一回合：拿取精灵球指示物';
    text=card?'看看「'+card.name+'」的成本：'+tokensText(card.cost)+'。拿取三种不同的普通精灵球，或从至少还有四枚的同类供应拿两枚。':'先拿不同种类的精灵球，为下一回合捕捉准备。';
  } else if(suggested.kind==='buy'){title='利用永久加成捕捉';text='每点对应类型的永久加成抵减1枚精灵球，再支付普通精灵球，最后由大师球补差。实际支付：'+tokensText(suggested.payment)+'；捕捉后的永久加成可以反复使用。';}
  else if(suggested.kind==='reserve'||suggested.kind==='blind'){title='预留（保留）普通卡';text='最多预留三张普通阶段卡。预留时供应区若有大师球就拿一枚，大师球可代替普通精灵球；稀有卡、传说或幻之卡不能预留。';}
  else if(v.finalRound){title='末轮：还有一次决定胜负的机会';text='每位训练家完成相同回合数后才结算。优先比较可捕捉卡带来的实际胜利点。';}
  else {title='为下一张捕捉卡准备精灵球';text='比较市场卡的费用与已捕捉卡的永久加成；补齐缺少的精灵球，或预留下一阶段的目标。稀有卡和传说或幻之卡额外需要一枚大师球。';}
  return {title,text,...(suggested?{targetId:suggested.id}:{})};
}
