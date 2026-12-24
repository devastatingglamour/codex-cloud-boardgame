import test from 'node:test';
import assert from 'node:assert/strict';
import * as g from './terraforming-mars.mjs';
import {RESOURCES,PROJECTS,CARDS,CARD_IDS,COMPANIES,cardById,companyById,blank} from './terraforming-mars-data.mjs';
import {createMap,cellBy,neighbors,full,legalCells,payOptions,tagCounts,awardStandings,scoreParts} from './terraforming-mars-board.mjs';
const rngSeed=n=>()=>((n=(1664525*n+1013904223)>>>0)/4294967296);
const root=(n=2,kind='friends',seed=17)=>g.setup({seats:Array.from({length:n},(_,i)=>({id:'p'+i,name:'Player '+i,bot:true})),options:{kind},rng:rngSeed(seed)});
const p=(s,id='p0')=>s.players.find(x=>x.id===id);
const av=(s,kind,f=()=>true,id=s.turnSeatId)=>g.choices(s,id).find(a=>a.kind===kind&&f(a));
const act=(s,kind,f=()=>true,rng=rngSeed(9))=>{const a=av(s,kind,f);assert.ok(a,'Missing '+kind+' in '+s.phase);return g.apply(s,s.turnSeatId,{id:a.id},rng);};
function ready(n=2,kind='tutorial'){
 let s=root(n,kind);
 while(s.phase==='company')s=act(s,'selectCompany',a=>s.turnSeatId!=='p0'||kind!=='tutorial'||companyById(a.companyId).kind==='dawn');
 while(s.phase==='research')s=act(s,'finishResearch');
 return s;
}
function moveCard(s,seatId,template,zone='hand'){
 let id,loc;for(const src of [s.deck,s.discard]){const i=src.findIndex(id=>cardById(id).templateId===template);if(i>=0){id=src[i];loc=src;break;}}
 assert.ok(id,'Missing card '+template);loc.splice(loc.indexOf(id),1);p(s,seatId)[zone].push(zone==='tableau'?{id,counters:{},usedGeneration:0}:id);return id;
}
function passGeneration(s){
 while(s.phase==='action'){
  if(s.actionsThisTurn>0)s=act(s,'endTurn');else s=act(s,'passGeneration');
 }
 return s;
}
function finishResearch(s){while(s.phase==='research')s=act(s,'finishResearch');return s;}
function oceanFixture(s,n){s.globals.oceans=n;for(const c of s.map.filter(c=>c.sea).slice(0,n))c.tile={type:'ocean',seatId:null};}
function project(s,id,choosePay=()=>true){s=act(s,'playProject',a=>a.cardId===id);return act(s,'pay',choosePay);}
function preserve(s,checkTR=true){
 const ids=[...s.deck,...s.discard,...s.players.flatMap(p=>[...p.research,...p.hand,...p.tableau.map(c=>c.id)])];
 assert.equal(ids.length,160);assert.equal(new Set(ids).size,160);assert.deepEqual([...ids].sort(),[...CARD_IDS].sort());
 const companies=[...s.companyUnused,...s.players.flatMap(p=>[...p.companyOffers,...(p.companyId?[p.companyId]:[])])];assert.equal(companies.length,10);assert.equal(new Set(companies).size,10);
 for(const p of s.players)for(const r of RESOURCES){
  assert.ok(Number.isInteger(p.resources[r])&&p.resources[r]>=0);
  assert.ok(Number.isInteger(p.production[r])&&p.production[r]>=(r==='money'?-5:0));
 }
 assert.equal(s.map.length,61);assert.equal(s.map.filter(c=>c.sea).length,12);assert.equal(s.map.filter(c=>c.tile?.type==='ocean').length,s.globals.oceans);
 assert.ok(s.globals.temperature>=-30&&s.globals.temperature<=8&&(s.globals.temperature+30)%2===0);
 assert.ok(s.globals.oxygen>=0&&s.globals.oxygen<=14&&s.globals.oceans<=9);
 for(const c of s.map)if(c.tile){if(c.tile.type==='ocean')assert.ok(c.sea&&c.tile.seatId===null);else assert.ok(!c.sea);
  if(c.tile.type==='city')assert.ok(neighbors(s,c).every(n=>n.tile?.type!=='city'));
 }
 if(checkTR)assert.equal(s.players.reduce((n,p)=>n+p.tr-(s.solo?14:20),0),(s.globals.temperature+30)/2+s.globals.oxygen+s.globals.oceans);
 assert.ok(s.milestones.filter(a=>a.seatId).length<=3);assert.ok(s.awards.filter(a=>a.sponsorId).length<=3);
 for(const gen of s.productionHistory){
  for(const row of gen.rows)for(const r of RESOURCES){
   const expected=r==='energy'?row.production.energy:row.before[r]+row.production[r]+(r==='money'?row.tr:r==='heat'?row.before.energy:0);
   assert.equal(row.after[r],expected,'production '+r);
  }
 }
}
test('40x4 unique projects, ten companies, 61-cell map and exact solo neutral sites/reward formula',()=>{
 assert.equal(PROJECTS.length,40);assert.equal(CARDS.length,160);assert.equal(new Set(CARD_IDS).size,160);assert.equal(COMPANIES.length,10);
 for(const n of [false,true]){
  const map=createMap(n);assert.equal(map.length,61);assert.equal(map.filter(c=>c.sea).length,12);
  assert.equal(map.filter(c=>c.tile).length,n?4:0);
  for(const c of map){
   assert.ok(Math.max(Math.abs(c.q),Math.abs(c.r),Math.abs(c.q+c.r))<=4);assert.equal(c.id,c.q+','+c.r);
   const i=((c.q*7+c.r*5)%11+11)%11,expected=[{resource:'plants',amount:1},{resource:'plants',amount:2},{resource:'steel',amount:1},{resource:'steel',amount:2},{resource:'titanium',amount:1},{draw:1},{resource:'heat',amount:1},null,null,null,null][i];
   assert.deepEqual(c.reward,expected);
  }
 }
 assert.throws(()=>root(0));assert.throws(()=>root(6));
});
test('company offers private, one chosen from two with genuine starting cash/prod, initial research ten each',()=>{
 let s=root(3,'tutorial');assert.equal(s.phase,'company');
 const alt=structuredClone(s);alt.deck.reverse();alt.players[1].companyOffers.reverse();
 assert.deepEqual(g.view(s,'p0'),g.view(alt,'p0'));assert.deepEqual(g.choices(s,'p0'),g.choices(alt,'p0'));
 assert.equal(Object.hasOwn(g.view(s,'p0').players[1],'companyOffers'),false);assert.equal(g.choices(s,'p1').length,0);
 s=act(s,'selectCompany',a=>companyById(a.companyId).kind==='dawn');
 assert.equal(p(s).resources.money,44);assert.equal(p(s).resources.heat,4);assert.equal(p(s).production.heat,2);assert.equal(p(s).production.energy,2);
 s=act(s,'selectCompany');s=act(s,'selectCompany');assert.equal(s.phase,'research');
 assert.ok(s.players.every(p=>p.research.length===10));assert.equal(s.deck.length,130);
 assert.ok(g.view(s,'p0').ownResearch.some(c=>c.templateId==='p01'));assert.equal(g.view(s,'p0').players[1].researchCount,10);
 assert.equal(Object.hasOwn(g.view(s,'p0').players[1],'research'),false);preserve(s);
});
test('purchase3, private discard, initial no extra research, generation2 rotating first and draws4',()=>{
 let s=root(2,'tutorial');s=act(s,'selectCompany');s=act(s,'selectCompany');
 const before=p(s).resources.money;s=act(s,'buyResearch');assert.equal(p(s).resources.money,before-3);assert.equal(p(s).hand.length,1);
 s=act(s,'discardResearch');assert.equal(p(s).research.length,8);assert.equal(s.discard.length,1);
 s=act(s,'finishResearch');s=act(s,'finishResearch');assert.equal(s.phase,'action');assert.equal(s.generation,1);
 const initial=s.productionHistory.length;s=passGeneration(s);assert.equal(s.generation,2);assert.equal(s.firstSeatId,'p1');assert.equal(s.turnSeatId,'p1');
 assert.equal(s.productionHistory.length,initial+1);assert.equal(s.phase,'research');assert.ok(s.players.every(p=>p.research.length===4));preserve(s);
});
test('payment draft cancellation, first action can hand off or second auto handoff; no midturn pass',()=>{
 let s=ready(2);const before=structuredClone(s.players.map(p=>p.resources)),prod=p(s).production.energy;
 s=act(s,'standardProject',a=>a.projectId==='power-plant');assert.equal(s.phase,'payment');
 assert.equal(g.view(s,'p1').pending,null);assert.ok(g.view(s,'p0').pending);s=act(s,'cancelPending');assert.deepEqual(s.players.map(p=>p.resources),before);assert.equal(s.actionsThisTurn,0);
 s=act(s,'standardProject',a=>a.projectId==='power-plant');s=act(s,'pay');
 assert.equal(p(s).resources.money,before[0].money-11);assert.equal(p(s).production.energy,prod+1);
 assert.equal(s.actionsThisTurn,1);assert.equal(av(s,'passGeneration'),undefined);assert.ok(av(s,'endTurn'));
 const count=s.actionCount;s=act(s,'standardProject',a=>a.projectId==='power-plant');s=act(s,'pay');
 assert.equal(s.turnSeatId,'p1');assert.equal(s.actionsThisTurn,0);assert.equal(s.actionCount,count+1);assert.equal(p(s).resources.money,before[0].money-22);preserve(s);
});
test('mixed exact steel/titanium building+space payment, no gratuitous overpay, production floor',()=>{
 let s=ready(1),id=moveCard(s,'p0','p04');p(s).resources.money=4;p(s).resources.steel=3;p(s).resources.titanium=2;
 p(s).production.energy=0;assert.equal(av(s,'playProject',a=>a.cardId===id),undefined);
 p(s).production.energy=1;s=act(s,'playProject',a=>a.cardId===id);
 const options=g.choices(s,'p0').filter(a=>a.kind==='pay');assert.ok(options.some(a=>a.money===4&&a.steel===3&&a.titanium===2&&a.total===16));
 assert.ok(options.every(a=>a.total>=a.cost&&(!a.steel||a.total-2<a.cost)&&(!a.titanium||a.total-3<a.cost)));
 assert.throws(()=>g.apply(s,'p0',{id:'pay:0:99:99'}));
 const titProd=p(s).production.titanium;s=act(s,'pay',a=>a.money===4&&a.steel===3&&a.titanium===2);
 assert.equal(p(s).resources.money,0);assert.equal(p(s).resources.steel,0);assert.equal(p(s).resources.titanium,0);
 assert.equal(p(s).production.energy,0);assert.equal(p(s).production.titanium,titProd+2);preserve(s);
 const rich={resources:{money:99,steel:99,titanium:99}};
 assert.ok(payOptions(rich,5,['building','space']).every(a=>a.total>=5&&(!a.steel||a.total-2<5)&&(!a.titanium||a.total-3<5)));
 assert.deepEqual(payOptions(rich,5,[]),[{money:5,steel:0,titanium:0,total:5,cost:5}]);
});
test('placement before confirmed payment can cancel; real city adjacency, ocean reserve, printing/neighbor rewards',()=>{
 let s=ready(2);p(s).resources.money=50;const before=p(s).resources.money;
 s=act(s,'standardProject',a=>a.projectId==='city');s=act(s,'pay');assert.equal(s.phase,'placement');assert.equal(p(s).resources.money,before);
 s=act(s,'cancelPending');assert.equal(p(s).resources.money,before);assert.equal(s.map.filter(c=>c.tile).length,0);
 oceanFixture(s,1);const sea=s.map.find(c=>c.tile?.type==='ocean'),target=neighbors(s,sea).find(c=>!c.sea&&!c.tile);
 s=act(s,'standardProject',a=>a.projectId==='city');s=act(s,'pay');
 assert.equal(av(s,'placeTile',a=>a.cellId===sea.id),undefined);
 s=act(s,'placeTile',a=>a.cellId===target.id);assert.equal(cellBy(s,target.id).tile.type,'city');
 assert.equal(p(s).resources.money,before-25+2);assert.equal(s.lastAction.events.find(e=>e.kind==='tile').money,2);
 assert.ok(legalCells(s,p(s),'city').every(c=>!neighbors(s,c).some(n=>n.tile?.type==='city')));
 assert.ok(legalCells(s,p(s),'greenery').every(c=>neighbors(s,c).some(n=>n.tile?.seatId==='p0')));
 preserve(s,false);
});
test('recursive oxygen8 -> temperature0 -> mandatory free ocean; no double action or free undo',()=>{
 let s=ready(1);s.globals.temperature=-2;s.globals.oxygen=7;oceanFixture(s,5);
 p(s).resources.plants=8;const tr=p(s).tr;
 s=act(s,'convertPlants');assert.equal(s.phase,'placement');assert.equal(p(s).resources.plants,8);
 s=act(s,'placeTile');assert.equal(s.phase,'bonus-ocean');assert.equal(s.globals.oxygen,8);assert.equal(s.globals.temperature,0);
 assert.equal(p(s).tr,tr+2);assert.equal(s.actionsThisTurn,0);assert.equal(s.pending.committed,true);assert.equal(av(s,'cancelPending'),undefined);
 assert.throws(()=>g.apply(s,'p0',{id:'pending:cancel'}));s=act(s,'placeTile');
 assert.equal(s.phase,'action');assert.equal(s.globals.oceans,6);assert.equal(p(s).tr,tr+3);assert.equal(s.actionsThisTurn,1);
 assert.deepEqual(s.lastAction.events.filter(e=>['oxygen','temperature','ocean'].includes(e.kind)).map(e=>e.kind),['oxygen','temperature','ocean']);
 assert.equal(s.lastAction.payment.plants,8);assert.equal(s.pending,null);preserve(s,false);
});
test('each actual temperature step only adds one TR, threshold heat production grants once; max forbids standard impact',()=>{
 let s=ready(1);s.globals.temperature=-26;p(s).resources.heat=24;const tr=p(s).tr,prod=p(s).production.heat;
 s=act(s,'convertHeat');assert.equal(s.globals.temperature,-24);assert.equal(p(s).production.heat,prod+1);
 s=act(s,'convertHeat');assert.equal(s.globals.temperature,-22);assert.equal(p(s).production.heat,prod+1);
 s=act(s,'convertHeat');assert.equal(s.globals.temperature,-20);assert.equal(p(s).production.heat,prod+2);assert.equal(p(s).tr,tr+3);
 s.globals.temperature=8;p(s).resources.heat=8;assert.equal(av(s,'convertHeat'),undefined);assert.equal(av(s,'standardProject',a=>a.projectId==='asteroid'),undefined);
});
test('blue action once per generation, sample counters and cards, no fake extra action',()=>{
 let s=ready(1),id=moveCard(s,'p0','p36','tableau');
 assert.ok(av(s,'playBlue',a=>a.cardId===id));s=act(s,'playBlue',a=>a.cardId===id);
 assert.equal(p(s).tableau.find(a=>a.id===id).counters.sample,1);assert.equal(av(s,'playBlue',a=>a.cardId===id),undefined);
 assert.equal(s.actionsThisTurn,1);s=passGeneration(s);s=finishResearch(s);assert.equal(s.generation,2);
 s=act(s,'playBlue',a=>a.cardId===id);assert.equal(p(s).tableau.find(a=>a.id===id).counters.sample,2);
 assert.equal(scoreParts(s,p(s)).cards,1);preserve(s);
});
test('only permanent science tags meet requirements and discounts, red event not retained as tag',()=>{
 let s=ready(1);p(s).resources.money=100;
 const req=moveCard(s,'p0','p16'),red=moveCard(s,'p0','p31','tableau');
 assert.equal(tagCounts(p(s)).science,0);assert.equal(av(s,'playProject',a=>a.cardId===req),undefined);
 moveCard(s,'p0','p38','tableau');moveCard(s,'p0','p15','tableau');assert.equal(tagCounts(p(s)).science,2);
 assert.equal(av(s,'playProject',a=>a.cardId===req).cost,11);
 const cap=moveCard(s,'p0','p07');s.globals.oxygen=9;assert.equal(av(s,'playProject',a=>a.cardId===cap),undefined);
 s=project(s,req);assert.equal(p(s).tableau.some(a=>a.id===req),true);assert.equal(p(s).resources.money,89);preserve(s,false);
});
test('milestone ownership & limits, funded awards descending sponsor cost, actual leader may not be sponsor',()=>{
 let s=ready(3);p(s).resources.money=100;p(s).tr=35;
 s=act(s,'claimMilestone',a=>a.milestoneId==='terraformer');assert.equal(s.milestones.find(a=>a.id==='terraformer').seatId,'p0');
 assert.equal(p(s).resources.money,92);assert.equal(av(s,'claimMilestone',a=>a.milestoneId==='terraformer'),undefined);
 s=act(s,'fundAward',a=>a.awardId==='banker');assert.equal(s.awards.find(a=>a.id==='banker').sponsorId,'p0');
 p(s,'p1').resources.money=50;p(s,'p1').production.money=8;p(s,'p2').production.money=4;p(s).production.money=1;
 assert.equal(av(s,'fundAward',a=>a.awardId==='miner').cost,14);assert.deepEqual(awardStandings(s,'banker').map(x=>[x.seatId,x.points]),[['p1',5],['p2',2],['p0',0]]);
 s=act(s,'fundAward',a=>a.awardId==='miner');assert.equal(av(s,'fundAward',a=>a.awardId==='thermalist').cost,20);
 s=act(s,'fundAward',a=>a.awardId==='thermalist');assert.equal(s.awards.filter(a=>a.sponsorId).length,3);
 assert.equal(s.players.some(p=>g.choices(s,p.id).some(a=>a.kind==='fundAward')),false);
 const solo=ready(1);p(solo).resources.money=100;p(solo).tr=40;assert.equal(g.choices(solo,'p0').some(a=>a.kind==='claimMilestone'||a.kind==='fundAward'),false);
});
test('solo fourteen real pass-and-produce cycles fail without terraform, full early still not immediate win',()=>{
 for(const complete of [false,true]){
  let s=ready(1),tr=p(s).tr;
  if(complete){s.globals.temperature=8;s.globals.oxygen=14;oceanFixture(s,9);}
  for(let n=1;n<=14;n++){
   assert.equal(s.generation,n);assert.equal(g.outcome(s),null);
   s=passGeneration(s);if(n<14){assert.equal(s.phase,'research');s=finishResearch(s);}
  }
  while(s.phase==='final-greenery')s=act(s,'finishFinalGreenery');
  assert.equal(s.phase,'finished');assert.equal(g.outcome(s).soloSuccess,complete);assert.equal(s.productionHistory.length,14);assert.equal(p(s).tr,tr);
  assert.deepEqual(g.outcome(s).winners,complete?['p0']:[]);preserve(s,!complete);
 }
});
test('three tracks full does not end mid-generation; final production and plant placement without O/TR',()=>{
 let s=ready(2);s.globals.temperature=8;s.globals.oxygen=13;oceanFixture(s,9);p(s).resources.plants=16;
 const tr=p(s).tr;s=act(s,'convertPlants');s=act(s,'placeTile');assert.equal(s.globals.oxygen,14);assert.equal(full(s),true);
 assert.equal(g.outcome(s),null);assert.equal(s.phase,'action');s=passGeneration(s);assert.equal(s.phase,'final-greenery');assert.equal(s.productionHistory.length,1);
 const tr2=p(s).tr,oxy=s.globals.oxygen;s=act(s,'placeFinalGreenery');
 while(s.phase==='final-greenery')s=act(s,'finishFinalGreenery');
 assert.equal(s.phase,'finished');assert.equal(p(s).tr,tr2);assert.equal(p(s).tr,tr+1);assert.equal(s.globals.oxygen,oxy);
 assert.equal(p(s).ownedGreenery,undefined);assert.equal(scoreParts(s,p(s)).greenery,2);preserve(s,false);
});
test('award ties and final score parts: zero/negative card points, owned greenery, cities include neutral and opponent greenery, cash tiebreak',()=>{
 let s=ready(3);s.phase='finished';s.turnSeatId=null;
 cellBy(s,'0,0').tile={type:'city',seatId:'p0'};cellBy(s,'1,0').tile={type:'greenery',seatId:'p1'};cellBy(s,'0,1').tile={type:'greenery',seatId:null};
 cellBy(s,'-1,1').tile={type:'greenery',seatId:'p0'};
 moveCard(s,'p0','p28','tableau');moveCard(s,'p0','p08','tableau');
 s.milestones[0].seatId='p0';s.awards.find(a=>a.id==='banker').sponsorId='p2';p(s).production.money=4;p(s,'p1').production.money=4;p(s,'p2').production.money=2;
 assert.deepEqual(awardStandings(s,'banker').map(a=>a.points),[5,5,0]);
 assert.deepEqual(scoreParts(s,p(s)),{tr:p(s).tr,greenery:1,cities:3,cards:0,milestones:5,awards:5,total:p(s).tr+14});
 s=ready(2);s.phase='finished';s.turnSeatId=null;p(s).resources.money=20;p(s,'p1').resources.money=30;
 assert.deepEqual(g.outcome(s).winners,['p1']);p(s).resources.money=30;assert.deepEqual(g.outcome(s).winners,['p0','p1']);
});
test('private project draw order and other seat hand permutations not observable; no leaked payment drafting',()=>{
 let s=ready(3);moveCard(s,'p0','p01');moveCard(s,'p1','p02');moveCard(s,'p2','p03');
 const v=g.view(s,'p0'),opts=g.choices(s,'p0'),alt=structuredClone(s);alt.deck.reverse();
 [p(alt,'p1').hand,p(alt,'p2').hand]=[p(alt,'p2').hand,p(alt,'p1').hand];
 assert.deepEqual(g.view(alt,'p0'),v);assert.deepEqual(g.choices(alt,'p0'),opts);
 assert.deepEqual(g.bot({view:v,choices:opts,rng:rngSeed(4)}),g.bot({view:g.view(alt,'p0'),choices:g.choices(alt,'p0'),rng:rngSeed(4)}));
 assert.equal(Object.hasOwn(v,'deck'),false);assert.equal(Object.hasOwn(v.players[1],'hand'),false);
 s=act(s,'playProject');assert.equal(g.view(s,'p1').pending,null);
});
test('50 full seeded 1–5 seat matches, 160 cards and TR conservation every command, real solo success and failure',()=>{
 const stats={games:0,actions:0,commands:0,soloWins:0,soloFails:0,restores:0,minMulti:Infinity,maxMulti:0,production:0,bonusOcean:0},counts={};
 for(let n=1;n<=5;n++)for(let i=0;i<10;i++){
  let s=root(n,i%3===0?'tutorial':'practice',300*n+i),rng=rngSeed(n*200+i),commands=0;
  while(!g.outcome(s)&&commands<4000){
   const id=s.turnSeatId,opts=g.choices(s,id),v=g.view(s,id);assert.ok(opts.length&&opts.length<=3000,'dead end '+s.phase);
   const command=g.bot({view:v,choices:opts,rng}),a=opts.find(x=>x.id===command?.id);assert.ok(a);
   if(s.phase==='bonus-ocean')stats.bonusOcean++;
   s=g.apply(s,id,command,rng);commands++;stats.commands++;counts[a.kind]=(counts[a.kind]||0)+1;
   preserve(s);if(commands%53===0){s=JSON.parse(JSON.stringify(s));stats.restores++;}
  }
  const out=g.outcome(s);assert.ok(out,'must reach real end without fabricated round threshold');
  assert.equal(s.phase,'finished');assert.equal(g.choices(s,'p0').length,0);
  if(n===1){assert.equal(s.generation,14);assert.equal(out.soloSuccess,full(s));if(out.soloSuccess)stats.soloWins++;else stats.soloFails++;}
  else{assert.ok(full(s));stats.minMulti=Math.min(stats.minMulti,s.generation);stats.maxMulti=Math.max(stats.maxMulti,s.generation);assert.ok(out.winners.length);}
  stats.actions+=s.actionCount;stats.production+=s.productionHistory.length;stats.games++;
 }
 assert.ok(stats.soloWins>0&&stats.soloFails>0&&stats.bonusOcean>0&&counts.claimMilestone>0&&counts.fundAward>0&&counts.playBlue>0);
 console.log('Mars complete-game coverage: '+JSON.stringify({stats,counts}));
});

