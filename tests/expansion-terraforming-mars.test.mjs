// Independent Mars protocol and accounting oracle. Only the original card
// source data are shared facts; production, geometry, fees and points are
// recomputed independently. No production game, credential or storage is used.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/terraforming-mars.mjs';
import {CARD_IDS,COMPANIES,cardById,companyById} from '../games/expansion-rules/terraforming-mars-data.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok,legalCommand} from './expansion-journey.mjs';
const R=['money','steel','titanium','plants','energy','heat'],sum=a=>a.reduce((x,y)=>x+y,0),sort=a=>[...a].sort();
const own=(g,id)=>g.players.find(p=>p.id===id);
const full=x=>x.temperature===8&&x.oxygen===14&&x.oceans===9;
const steps=g=>(g.temperature+30)/2+g.oxygen+g.oceans;
const seaIds=['-4,1','-3,1','-2,0','-1,0','0,-1','1,-2','2,-3','3,-3','4,-3','0,2','1,2','-2,4'];
const near=(a,b)=>Math.max(Math.abs(a.q-b.q),Math.abs(a.r-b.r),Math.abs(a.q+a.r-b.q-b.r))===1;
const nbors=(map,c)=>map.filter(x=>near(x,c));
const owned=(g,id,type)=>g.map.filter(c=>c.tile?.seatId===id&&(!type||c.tile.type===type));
function mapReward(c){return [{resource:'plants',amount:1},{resource:'plants',amount:2},{resource:'steel',amount:1},{resource:'steel',amount:2},{resource:'titanium',amount:1},{draw:1},{resource:'heat',amount:1},null,null,null,null][((7*c.q+5*c.r)%11+11)%11];}
function tags(p,tag){return (companyById(p.companyId)?.tags||[]).filter(t=>t===tag).length+sum(p.tableau.map(a=>{const c=cardById(a.id);return c.color==='red'?0:c.tags.filter(t=>t===tag).length;}));}
function awardValue(g,p,id){if(id==='landlord')return owned(g,p.id).length;if(id==='banker')return p.production.money;if(id==='scientist')return tags(p,'science');if(id==='thermalist')return p.resources.heat;return p.resources.steel+p.resources.titanium;}
function awardPoints(g,p,id){
 const values=g.players.map(x=>awardValue(g,x,id)).sort((a,b)=>b-a),v=awardValue(g,p,id);
 if(v===values[0])return 5;
 return values.length>2&&values[0]>values[1]&&v===values[1]?2:0;
}
function points(g,p){
 const tr=p.tr,greenery=owned(g,p.id,'greenery').length,cities=sum(owned(g,p.id,'city').map(c=>nbors(g.map,c).filter(x=>x.tile?.type==='greenery').length));
 const cards=sum(p.tableau.map(a=>{const c=cardById(a.id);return c.vp+(c.counterVp?Math.floor((a.counters[c.counterVp.counter]||0)/c.counterVp.divisor):0);}));
 const milestones=g.milestones.filter(m=>m.seatId===p.id).length*5;
 const awards=sum(g.awards.filter(a=>a.sponsorId).map(a=>awardPoints(g,p,a.id)));
 return {tr,greenery,cities,cards,milestones,awards,total:tr+greenery+cities+cards+milestones+awards};
}
function legalCells(map,id,type,global){
 if(type==='ocean')return global.oceans>=9?[]:map.filter(c=>c.sea&&!c.tile);
 const land=map.filter(c=>!c.sea&&!c.tile);
 if(type==='city')return land.filter(c=>!nbors(map,c).some(n=>n.tile?.type==='city'));
 const next=land.filter(c=>nbors(map,c).some(n=>n.tile?.seatId===id));
 return next.length?next:land;
}
function production(row){
 const e={...row.before};
 e.heat+=e.energy;e.energy=0;
 for(const r of R)e[r]+=row.production[r]+(r==='money'?row.tr:0);
 assert.deepEqual(row.after,e,'actual old energy converts to heat; cash=TR+cash production');
}
function actionLedger(e,map){
 assert.ok(e&&e.before&&e.after);
 const r={...e.before.resources},p={...e.before.production},global={...e.before.globals};let tr=e.before.tr;
 for(const k of R)r[k]-=e.payment?.[k]||0;
 assert.ok(R.every(k=>r[k]>=0),'no debt introduced by committed payment');
 if(e.payment?.total!==undefined){
  const {money,steel,titanium,total,cost}=e.payment;
  assert.equal(total,money+2*steel+3*titanium);assert.ok(total>=cost);
  if(e.cardId){
   const card=cardById(e.cardId);
   assert.ok(!steel||card.tags.includes('building'));assert.ok(!titanium||card.tags.includes('space'));
  }else assert.equal(steel+titanium,0);
 }
 // Restore the pre-action map solely from public actual placements: existing
 // tiles are immutable, and each tile event is a previously empty cell.
 const beforeMap=structuredClone(map);
 for(const x of e.events.filter(x=>x.kind==='tile')){
  const c=beforeMap.find(c=>c.id===x.cellId);assert.ok(c&&c.tile?.type===x.tileType);c.tile=null;
 }
 for(const [i,x] of e.events.entries()){
  if(x.kind==='resource')r[x.resource]+=x.amount;
  if(x.kind==='production')p[x.resource]+=x.amount;
  if(x.kind==='tile'){
   const c=beforeMap.find(c=>c.id===x.cellId);assert.ok(c);
   assert.ok(legalCells(beforeMap,e.seatId,x.tileType,global).some(a=>a.id===c.id));
   const oceans=nbors(beforeMap,c).filter(c=>c.tile?.type==='ocean').length;
   assert.equal(x.oceanNeighbors,oceans);assert.equal(x.money,2*oceans);assert.deepEqual(x.reward,mapReward(c));
   r.money+=x.money;if(x.reward?.resource)r[x.reward.resource]+=x.reward.amount;
   c.tile={type:x.tileType,seatId:x.tileType==='ocean'?null:e.seatId};
   if(x.tileType==='ocean')assert.equal(e.events[i+1]?.kind,'ocean');
   if(x.tileType==='greenery'&&!x.final&&global.oxygen<14)assert.equal(e.events[i+1]?.kind,'oxygen');
   if(x.final){assert.equal(e.kind,'final-greenery');assert.equal(e.payment.plants,8);}
  }
  if(x.kind==='temperature'){
   global.temperature+=2;tr++;assert.equal(x.value,global.temperature);assert.equal(x.tr,1);
   if([-24,-20].includes(x.value))assert.deepEqual(e.events[i+1],{kind:'production',resource:'heat',amount:1,bonus:'temperature'});
   if(x.value===0&&global.oceans<9)assert.ok(e.events.slice(i+1).some(a=>a.kind==='tile'&&a.tileType==='ocean'),'0°C free ocean must be legally placed before action completes');
  }
  if(x.kind==='oxygen'){
   global.oxygen++;tr++;assert.equal(x.value,global.oxygen);assert.equal(x.tr,1);
   if(x.value===8&&global.temperature<8)assert.equal(e.events[i+1]?.kind,'temperature');
  }
  if(x.kind==='ocean'){global.oceans++;tr++;assert.equal(x.value,global.oceans);assert.equal(x.tr,1);}
 }
 assert.deepEqual(e.after,{resources:r,production:p,tr,globals:global},'reconstructed actual payment, rewards, production changes, TR and globals');
 if(e.kind==='final-greenery')assert.deepEqual(e.after.globals,e.before.globals);
}
function audit(g){
 const cardIds=[...g.deck,...g.discard,...g.players.flatMap(p=>[...p.hand,...p.research,...p.tableau.map(a=>a.id)])];
 assert.deepEqual(sort(cardIds),sort(CARD_IDS),'all 160 real card instances accounted for');
 assert.deepEqual(sort([...g.companyUnused,...g.players.flatMap(p=>[...p.companyOffers,...(p.companyId?[p.companyId]:[])])]),sort(COMPANIES.map(c=>c.id)));
 const x=g.globals;assert.ok(x.temperature>=-30&&x.temperature<=8&&x.temperature%2===0);
 assert.ok(Number.isInteger(x.oxygen)&&x.oxygen>=0&&x.oxygen<=14&&Number.isInteger(x.oceans)&&x.oceans>=0&&x.oceans<=9);
 assert.equal(sum(g.players.map(p=>p.tr-(g.solo?14:20))),steps(x),'TR exactly equals actual global steps, including recursive bonuses');
 assert.equal(g.map.length,61);assert.equal(new Set(g.map.map(c=>c.id)).size,61);
 assert.deepEqual(sort(g.map.filter(t=>t.sea).map(c=>c.id)),sort(seaIds));
 assert.equal(g.map.filter(c=>c.tile?.type==='ocean').length,x.oceans);
 for(const c of g.map){
  assert.equal(c.id,c.q+','+c.r);assert.ok(Math.max(Math.abs(c.q),Math.abs(c.r),Math.abs(c.q+c.r))<=4);assert.deepEqual(c.reward,mapReward(c));
  if(c.tile){assert.equal(c.sea,c.tile.type==='ocean');if(c.tile.type==='city')assert.ok(!nbors(g.map,c).some(n=>n.tile?.type==='city'));}
 }
 assert.equal(g.map.filter(c=>c.tile?.type==='city'&&!c.tile?.seatId).length,g.solo?2:0);
 assert.equal(g.map.filter(c=>c.tile?.type==='greenery'&&!c.tile?.seatId).length,g.solo?2:0);
 assert.ok(g.actionsThisTurn>=0&&g.actionsThisTurn<=2);
 for(const player of g.players){
  for(const k of R){assert.ok(Number.isInteger(player.resources[k])&&player.resources[k]>=0);assert.ok(Number.isInteger(player.production[k])&&player.production[k]>=(k==='money'?-5:0));}
  for(const item of player.tableau)assert.ok(item.usedGeneration<=g.generation);
 }
 assert.ok(g.awards.filter(a=>a.sponsorId).length<=3&&g.milestones.filter(m=>m.seatId).length<=3);
 if(g.solo){assert.ok(g.generation<=14);assert.ok(g.awards.every(a=>!a.sponsorId)&&g.milestones.every(m=>!m.seatId));}
 if(g.phase==='payment'||g.phase==='placement'){
  const p=own(g,g.turnSeatId),before=g.pending.before;
  assert.equal(g.pending.committed,false);assert.deepEqual(before.resources,p.resources);assert.deepEqual(before.production,p.production);assert.equal(before.tr,p.tr);assert.deepEqual(before.globals,g.globals);
 }
 if(g.phase==='bonus-ocean'){assert.equal(g.pending.committed,true);assert.ok(legalCells(g.map,g.turnSeatId,'ocean',g.globals).length);}
 if(g.phase==='finished'){
  assert.equal(g.productionHistory.at(-1).generation,g.generation);
  if(g.solo){assert.equal(g.generation,14);assert.equal(g.soloSuccess,full(g.productionHistory.at(-1).globals));}
  else assert.ok(full(g.globals));
 }
}
function privateProjection(v,raw=null){
 const g=v.game;
 for(const key of ['deck','discard','companyUnused','research','hand'])assert.ok(!Object.hasOwn(g,key));
 for(const p of g.players)for(const key of ['hand','research','companyOffers','companyId'])assert.ok(!Object.hasOwn(p,key));
 if(g.turnSeatId!==v.me)assert.equal(g.pending,null);
 if(raw){
  const p=own(raw,v.me);
  assert.deepEqual(sort(g.ownHand.map(c=>c.id)),sort(p.hand));assert.deepEqual(sort(g.ownResearch.map(c=>c.id)),sort(p.research));
  const encoded=JSON.stringify(v);
  for(const other of raw.players.filter(p=>p.id!==v.me))for(const secret of [...other.hand,...other.research,...other.companyOffers])
   assert.ok(!encoded.includes('"'+secret+'"'),'foreign unrevealed card identifier in authenticated view/choice');
  for(const row of g.players)assert.deepEqual(row.parts,points(raw,own(raw,row.id)));
 }
 if(g.turnSeatId!==v.me||v.status==='finished'){assert.equal(v.choices.length,0);return;}
 if(['placement','bonus-ocean','final-greenery'].includes(g.phase)){
  const k=g.phase==='final-greenery'?'greenery':g.phase==='bonus-ocean'?'ocean':g.pending.tileType;
  const expected=g.phase==='final-greenery'&&g.players.find(p=>p.id===v.me).resources.plants<8?[]:legalCells(g.map,v.me,k,g.globals);
  assert.deepEqual(sort(v.choices.filter(a=>a.kind==='placeTile'||a.kind==='placeFinalGreenery').map(a=>a.cellId)),sort(expected.map(a=>a.id)));
 }
 if(g.phase==='payment'){
  const a=g.pending,p=g.players.find(p=>p.id===v.me),card=g.ownHand.find(c=>c.id===a.cardId),ts=card?.tags||[],out=[];
  for(let s=0;s<=(ts.includes('building')?Math.min(p.resources.steel,Math.ceil(a.cost/2)):0);s++)
   for(let t=0;t<=(ts.includes('space')?Math.min(p.resources.titanium,Math.ceil(a.cost/3)):0);t++){
    const cash=Math.max(0,a.cost-2*s-3*t),total=cash+2*s+3*t;
    if(cash<=p.resources.money&&!(s&&total-2>=a.cost)&&!(t&&total-3>=a.cost))out.push(cash+':'+s+':'+t);
   }
  assert.deepEqual(sort(v.choices.filter(c=>c.kind==='pay').map(c=>c.money+':'+c.steel+':'+c.titanium)),sort(out));
 }
}
function transitions(before,g,cmd){
 if(!before)return;
 assert.ok(g.actionCount-before.actionCount<=1);
 if(g.actionCount>before.actionCount||(before.phase==='final-greenery'&&cmd.id.startsWith('final:greenery:')))actionLedger(g.lastAction,g.map);
 if(g.productionHistory.length>before.productionHistory.length){
  assert.equal(cmd.id,'pass-generation');const ledger=g.productionHistory.at(-1);
  assert.equal(ledger.generation,before.generation);assert.equal(ledger.rows.length,g.players.length);
  for(const row of ledger.rows){production(row);assert.deepEqual(row.before,own(before,row.seatId).resources);}
 }
 if(cmd.id==='pending:cancel'){
  assert.deepEqual(g.players,before.players);assert.deepEqual(g.globals,before.globals);assert.deepEqual(g.map,before.map);assert.equal(g.actionCount,before.actionCount);
 }
}
function final(o,g=null){
 assert.equal(o.solo,o.scores.length===1);
 if(o.solo){assert.equal(o.reason,'fourteen-generations');assert.equal(o.generation,14);assert.equal(o.soloSuccess,full(o.globals));assert.equal(o.winners.length,o.soloSuccess?1:0);}
 else{assert.equal(o.reason,'global-parameters');assert.ok(full(o.globals));}
 for(const p of o.scores){
  assert.equal(p.total,p.parts.total);assert.equal(p.total,sum(Object.entries(p.parts).filter(([k])=>k!=='total').map(([,v])=>v)));
  if(g)assert.deepEqual(p.parts,points(g,own(g,p.seatId)));
 }
 if(!o.solo){
  const best=o.scores[0];
  assert.deepEqual(sort(o.winners),sort(o.scores.filter(p=>p.score===best.score&&p.money===best.money).map(p=>p.seatId)));
  for(const p of o.scores)assert.equal(p.rank,1+o.scores.filter(x=>x.score>p.score||x.score===p.score&&x.money>p.money).length);
 }
}
test('Terraforming Mars actual 1–5 seats Node/D1 same-seed full games: private cards, map, recursive globals, exact payments, production and scoring',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const capacity of [1,2,3,4,5]){
  const outputs=[];
  for(const store of [node,d1Store(db.binding,engine.meta.slug)]){
   let before=null;
   const call=requestTo(createRoomApi(engine,store,{seed:()=>0x785a1020+capacity}));
   const r=await friendJourney(call,engine,capacity,{max:3000,onView:v=>privateProjection(v),onMove:async(v,cmd)=>{
    const g=(await store.get(v.code)).game;audit(g);privateProjection(v,g);transitions(before,g,cmd);before=g;
   }});
   final(r.outcome,before);outputs.push(r);
   console.log('MARS '+capacity+' seats '+r.steps+' commands, '+r.outcome.generation+' gens, '+r.outcome.actions+' actions; '+JSON.stringify(r.outcome.globals)+'; '+r.outcome.soloSuccess);
  }
  assert.deepEqual(outputs[0],outputs[1],'same dealer, commands and outcome through SQLite and D1-compatible store');
  if(capacity===1)assert.equal(outputs[0].outcome.soloSuccess,true,'normal guided solo strategy must be able to truly win');
 }
});
test('Mars actual solo 14-generation failure, real pass/research/production, no fictitious win or milestone',async t=>{
 const db=openPreviewDb();t.after(db.close);const call=requestTo(createRoomApi(engine,d1Store(db.binding,engine.meta.slug),{seed:()=>917}));
 const r=await practiceJourney(call,engine,1,{max:300,kind:'practice',select:(e,v)=>{
  const a=v.choices.find(c=>['selectCompany','finishResearch','passGeneration','finishFinalGreenery'].includes(c.kind));assert.ok(a);return {id:a.id};
 },onMove:v=>{privateProjection(v);for(const g of v.game.productionHistory)for(const row of g.rows)production(row);}});
 final(r.outcome);assert.equal(r.outcome.soloSuccess,false);assert.deepEqual(r.outcome.globals,{temperature:-30,oxygen:0,oceans:0});
});
test('Mars isolated legitimate fixture: payment cancels unchanged, mixed cash/steel/titanium, chained threshold bonus and exact duplicate commit',async t=>{
 const db=openPreviewDb();t.after(db.close);const store=d1Store(db.binding,engine.meta.slug);
 const call=requestTo(createRoomApi(engine,store,{seed:()=>3198})),created=ok(await call('rooms',{kind:'tutorial',capacity:1,name:'实验员'},undefined),201),path='rooms/'+created.view.code,token=created.token;
 const read=async()=>ok(await call(path,undefined,token)).view;let n=0;
 async function action(kind,predicate=()=>true,duplicate=false){
  const v=await read(),a=v.choices.find(x=>x.kind===kind&&predicate(x));assert.ok(a,'Expected '+kind+' in '+v.game.phase);
  const body={rev:v.rev,commandId:'action-'+(++n),command:{id:a.id}};
  const result=duplicate?await Promise.all([call(path+'/action',body,token),call(path+'/action',body,token)]):[await call(path+'/action',body,token)];
  const after=ok(result[0]).view;if(duplicate)assert.equal(ok(result[1]).view.rev,after.rev);
  return after;
 }
 await action('selectCompany');await action('finishResearch');
 // Set a rule-consistent, isolated economic/threshold fixture. No altered
 // engine or fabricated winner; actual authenticated commands resolve each
 // draft, cancellation and globally chained placement.
 const raw=await store.get(created.view.code),rev=raw.rev,g=raw.game,p=g.players[0],target='p04-1';
 for(const pile of [g.deck,g.discard,p.hand,p.research])if(pile.includes(target))pile.splice(pile.indexOf(target),1);
 p.hand.push(target);p.resources={money:100,steel:4,titanium:4,plants:8,energy:0,heat:0};p.production.energy=1;
 g.globals={temperature:-2,oxygen:7,oceans:1};p.tr=14+steps(g.globals);g.map.find(c=>c.id==='-4,1').tile={type:'ocean',seatId:null};
 raw.rev++;assert.ok(await store.cas(raw,rev));audit(g);
 const before=p.resources;
 await action('playProject',a=>a.cardId===target);let v=await action('cancelPending');
 assert.deepEqual(v.game.players[0].resources,before);
 await action('playProject',a=>a.cardId===target);v=await action('pay',a=>a.money===6&&a.steel===2&&a.titanium===2,true);
 assert.deepEqual(v.game.players[0].resources,{...before,money:94,steel:2,titanium:2});
 assert.equal(v.game.players[0].production.energy,0);actionLedger(v.game.lastAction,v.game.map);
 const budget=v.game.players[0].resources,actualCount=v.game.actionCount;
 await action('standardProject',a=>a.projectId==='aquifer');await action('pay',a=>a.money===18);
 v=await action('cancelPending');assert.deepEqual(v.game.players[0].resources,budget);assert.equal(v.game.actionCount,actualCount);
 await action('convertPlants');v=await action('placeTile',a=>a.tileType==='greenery',true);
 assert.equal(v.game.phase,'bonus-ocean');assert.equal(v.game.globals.temperature,0);assert.equal(v.game.globals.oxygen,8);assert.equal(v.game.globals.oceans,1);
 assert.equal(v.game.actionCount,actualCount);assert.ok(!v.choices.some(a=>a.kind==='cancelPending'));
 v=await action('placeTile',a=>a.cellId==='-3,1',true);
 assert.equal(v.game.phase,'action');assert.equal(v.game.globals.oceans,2);assert.equal(v.game.actionCount,actualCount+1);
 assert.equal(v.game.lastAction.events.filter(a=>a.kind==='tile').length,2);assert.equal(v.game.lastAction.events.find(a=>a.kind==='tile'&&a.tileType==='ocean').money,2);
 actionLedger(v.game.lastAction,v.game.map);audit((await store.get(created.view.code)).game);
});
test('Mars exact Worker generated cover, same-origin assets, private future order and genuine 3-seat guided terminal',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),call=requestTo(handle,'/play/terraforming-mars');
 assert.equal(ok(await call('health')).slug,'terraforming-mars');
 const created=ok(await call('rooms',{kind:'tutorial',capacity:1,name:'隔离验证者'},undefined),201);
 const row=db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get('terraforming-mars',created.view.code);
 const raw=JSON.parse(row.body).game,secret=JSON.stringify(raw.deck);
 const cover=await handle(new Request('https://kingdom-fixture.invalid/terraforming-mars.svg'));
 assert.equal(cover.status,200);assert.match(cover.headers.get('content-type'),/image\/svg\+xml/);
 const svg=await cover.text(),img=svg.match(/data:image\/jpeg;base64,([A-Za-z0-9+/=]+)/);assert.ok(img);
 const jpg=Buffer.from(img[1],'base64');assert.ok(jpg.length>50000&&jpg.length<300000);assert.deepEqual([...jpg.subarray(0,2)],[255,216]);assert.deepEqual([...jpg.subarray(-2)],[255,217]);
 const homepage=await (await handle(new Request('https://kingdom-fixture.invalid/'))).text();assert.match(homepage,/src="\/terraforming-mars.svg"/);
 const files=[];
 async function collect(dir,url){for(const e of await readdir(dir,{withFileTypes:true})){
  if(e.name.startsWith('.'))continue;
  if(e.isDirectory())await collect(join(dir,e.name),url+e.name+'/');else if(e.isFile())files.push(url+e.name);
 }}
 for(const g of games)await collect(Object.hasOwn(engines,g.slug)?'games/expansion-ui/'+g.slug:'games/'+g.slug+'/public',g.mount);
 await collect('games/expansion-ui/shared','/expansion-ui/');
 files.push('/','/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art));
 for(const path of new Set(files)){
  const out=await handle(new Request('https://kingdom-fixture.invalid'+path));assert.equal(out.status,200,path);
  if(/text|javascript|json|svg/.test(out.headers.get('content-type')||''))assert.ok(!(await out.text()).includes(secret),'private dealer order present in '+path);
 }
 for(const name of ['terraforming-mars','terraforming-mars-data','terraforming-mars-board','terraforming-mars-bot'])for(const path of ['/games/expansion-rules/'+name+'.mjs','/play/terraforming-mars/'+name+'.mjs'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 assert.equal((await handle(new Request('https://kingdom-fixture.invalid/dist/server/index.js'))).status,404);
 const r=await practiceJourney(call,engine,3,{kind:'tutorial',max:3000,onMove:v=>privateProjection(v)});
 final(r.outcome);
});
