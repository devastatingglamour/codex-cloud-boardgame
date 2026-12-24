// Fictional abstract cooperative category matching: real service integration.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readdir} from 'node:fs/promises';
import {join} from 'node:path';
import * as engine from '../games/expansion-rules/bomb-busters.mjs';
import {games} from '../games/registry.mjs';
import {engines} from '../games/expansion-core/engines.mjs';
import {createRoomApi} from '../games/expansion-core/http.mjs';
import {openStore} from '../games/expansion-core/node-store.mjs';
import {d1Store} from '../games/expansion-core/store.mjs';
import {openPreviewDb} from '../worker/preview-db.mjs';
import {friendJourney,practiceJourney,requestTo,ok,legalCommand} from './expansion-journey.mjs';
const selectMission=mission=>(e,v)=>v.game.phase==='mission'?{id:v.choices.find(a=>a.missionId===mission).id}:legalCommand(e,v);
const categoryFields=['categoryId','label','number','shape','color'];
function inspect(){
 let currentMission=null,last=null;
 function observe(v){
  const g=v.game,me=g.players.find(p=>p.id===v.me);
  assert.ok(me);
  if(g.phase==='mission'){assert.ok(g.players.every(p=>p.rack.length===0));return;}
  currentMission=g.mission;last=g;
  assert.ok(g.mistakesLeft>=0&&g.mistakesLeft<=g.mistakesMax);
  assert.ok(g.hintsLeft>=0&&g.hintsLeft<=g.hintsMax);
  assert.equal(g.matches,g.pairs.length);
  const size=g.players.reduce((sum,p)=>sum+p.rack.length,0);
  assert.equal(size,currentMission.totalTiles);
  const flattened=g.players.flatMap(p=>p.rack.map(t=>({...t,seat:p.id}))),ids=flattened.map(t=>t.id);
  assert.equal(new Set(ids).size,ids.length);
  for(const p of g.players){
   assert.equal(p.remaining,p.rack.filter(t=>!t.matched).length);
   for(const t of p.rack){
    assert.match(t.id,/^slot-\d+-\d+$/); // no category encoded in identifier
    const visible=p.id===v.me||t.revealed||t.matched||v.status==='finished';
    assert.equal(t.visible,visible);
    if(!visible)for(const key of categoryFields)assert.ok(!Object.hasOwn(t,key),'hidden tile leaks '+key);
    if(visible){assert.ok(t.categoryId);assert.ok(Object.hasOwn(t,'label'));}
   }
  }
  for(const pair of g.pairs){
   assert.equal(pair.tiles.length,2);assert.notEqual(pair.tiles[0].tileId,pair.tiles[1].tileId);
   for(const t of pair.tiles){
    const tile=flattened.find(x=>x.id===t.tileId);
    assert.ok(tile?.matched);assert.equal(tile.categoryId,pair.categoryId);
   }
  }
  assert.equal(flattened.filter(t=>t.matched).length,g.matches*2);
  if(g.lastMove?.success===false){
   assert.ok(!Object.hasOwn(g.lastMove,'ownTileId'));assert.ok(!Object.hasOwn(g.lastMove,'sourceTileId'));
   const t=flattened.find(t=>t.id===g.lastMove.targetTileId);assert.ok(t?.visible);
   assert.equal(t.categoryId,g.lastMove.targetCategoryId);
  }
  if(v.status==='playing'&&g.phase==='playing'&&g.turnSeatId===v.me){
   const own=me.rack.filter(t=>!t.matched);
   const hidden=flattened.filter(t=>t.seat!==me.id&&!t.matched&&!t.visible);
   // Every hidden target is offered independently of its actual category.
   for(const a of own)for(const b of hidden)assert.ok(v.choices.some(c=>c.kind==='match'&&c.ownTileId===a.id&&c.targetTileId===b.id),'absent legal match discloses hidden value');
   for(const c of v.choices.filter(c=>c.kind==='match')){
    assert.equal(c.categoryId,own.find(t=>t.id===c.ownTileId)?.categoryId);
    assert.ok(!Object.hasOwn(c,'targetCategoryId'));
   }
  }
  if(v.status==='finished')for(const cat of currentMission.categories)assert.equal(flattened.filter(t=>t.categoryId===cat.id).length,cat.count);
 }
 function finish(result,requested){
  const o=result.outcome;assert.equal(currentMission.id,requested);
  assert.equal(o.targetPairs,currentMission.targetPairs);assert.ok(['matched-all','mistakes-exhausted'].includes(o.reason));
  if(o.reason==='matched-all'){assert.equal(o.matches,o.targetPairs);assert.equal(o.players.length,o.winners.length);assert.ok(o.players.every(p=>p.remaining===0));}
  else{assert.equal(o.mistakesLeft,0);assert.equal(o.winners.length,0);}
  assert.ok(last?.phase==='finished'||result.gameViews?.every(g=>g.phase==='finished'));
 }
 return {observe,finish};
}
test('Bomb Busters Node/D1 all three tasks and 2–5 seats: same seeded complete games, counts, private racks and legal actions',async t=>{
 const db=openPreviewDb(),node=openStore(':memory:',engine.meta.slug);t.after(()=>{db.close();node.close();});
 for(const mission of engine.missions){
  let won=0;
  for(const capacity of [2,3,4,5]){
   const result=[];
   for(const s of [node,d1Store(db.binding,engine.meta.slug)]){
    const audit=inspect(),call=requestTo(createRoomApi(engine,s,{seed:()=>0x13579ACE+capacity}));
    const r=await friendJourney(call,engine,capacity,{select:selectMission(mission.id),onMove:audit.observe,onView:audit.observe,max:160});
    audit.finish(r,mission.id);result.push(r);
   }
   assert.deepEqual(result[0],result[1]);if(result[0].outcome.reason==='matched-all')won++;
  }
  assert.ok(won>0,mission.id+' must support real cooperative victory');
 }
});
test('Bomb Busters all three tasks: deliberately legal incorrect matches exhaust abstract error opportunities; duplicate failure commits once',async t=>{
 const db=openPreviewDb();t.after(db.close);
 const store=d1Store(db.binding,engine.meta.slug);
 for(const task of engine.missions){
  const call=requestTo(createRoomApi(engine,store,{seed:()=>12345}));
  const a=ok(await call('rooms',{name:'搭档甲',kind:'friends',capacity:2}),201),path='rooms/'+a.view.code;
  const b=ok(await call(path+'/join',{name:'搭档乙'}));const tokens={s1:a.token,s2:b.token};
  let v=ok(await call(path+'/start',{rev:b.view.rev,commandId:'start'},a.token)).view;
  const audit=inspect();
  v=ok(await call(path+'/action',{rev:v.rev,commandId:'mission',command:selectMission(task.id)(engine,v)},a.token)).view;
  let loop=0,errors=0;
  while(v.status!=='finished'&&loop++<160){
   const p=v.game.turnSeatId,actor=ok(await call(path,undefined,tokens[p])).view;
   audit.observe(actor);
   let command=legalCommand(engine,actor);
   // A test-only authoritative fixture chooses a known *incorrect* but legal hidden target
   // to verify failure. This information is not given to a player/bot or web client.
   const raw=await store.get(a.view.code),all=raw.game.players.flatMap(s=>s.rack),byId=id=>all.find(t=>t.id===id);
   const wrong=actor.choices.find(q=>q.kind==='match'&&byId(q.ownTileId).categoryId!==byId(q.targetTileId).categoryId);
   if(wrong){command={id:wrong.id};errors++;}
   const payload={rev:actor.rev,commandId:'move-'+loop,command};
   if(wrong&&errors===1){
    const old=actor.game.mistakesLeft,[x,y]=await Promise.all([call(path+'/action',payload,tokens[p]),call(path+'/action',payload,tokens[p])]);
    v=ok(x).view;assert.equal(ok(y).view.rev,v.rev);assert.equal(v.game.mistakesLeft,old-1);
   }else v=ok(await call(path+'/action',payload,tokens[p])).view;
   audit.observe(v);
  }
  assert.equal(v.status,'finished');assert.equal(v.outcome.reason,'mistakes-exhausted');assert.equal(v.outcome.mistakesLeft,0);
  assert.equal(errors,task.mistakes);assert.deepEqual(v.outcome.winners,[]);
 }
});
test('Bomb Busters exact Worker: tutorial/practice real complete tasks, private engine unavailable as public asset',async t=>{
 const worker=(await import('../dist/server/index.js')).default,db=openPreviewDb();t.after(db.close);
 const handle=req=>worker.fetch(req,{DB:db.binding}),base='/play/bomb-busters',call=requestTo(handle,base);
 assert.equal(ok(await call('health')).slug,'bomb-busters');
 const files=[];
 async function collect(dir,url){
  for(const e of await readdir(dir,{withFileTypes:true})){
   if(e.name.startsWith('.'))continue;
   if(e.isDirectory())await collect(join(dir,e.name),url+e.name+'/');else if(e.isFile())files.push(url+e.name);
  }
 }
 for(const g of games)await collect(Object.hasOwn(engines,g.slug)?'games/expansion-ui/'+g.slug:'games/'+g.slug+'/public',g.mount);
 await collect('games/expansion-ui/shared','/expansion-ui/');
 files.push('/','/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art));
 // The category palette is public by design; the per-room shuffled allocation is not.
 const selected=ok(await call('rooms',{name:'隐私测试',kind:'friends',capacity:2}),201),path='rooms/'+selected.view.code;
 const b=ok(await call(path+'/join',{name:'第二席'}));
 let v=ok(await call(path+'/start',{rev:b.view.rev,commandId:'start'},selected.token)).view;
 v=ok(await call(path+'/action',{rev:v.rev,commandId:'select',command:selectMission('advanced')(engine,v)},selected.token)).view;
 const row=db.db.prepare('SELECT body FROM expansion_rooms WHERE slug=? AND code=?').get(engine.meta.slug,selected.view.code);
 assert.ok(row);
 const raw=JSON.parse(row.body),privateRacks=raw.game.players.flatMap(p=>[JSON.stringify(p.rack),JSON.stringify(p.rack.map(t=>({id:t.id,categoryId:t.categoryId})))]);
 for(const asset of new Set(files)){
  const r=await handle(new Request('https://kingdom-fixture.invalid'+asset));assert.equal(r.status,200,asset);
  if(/text|javascript|json|svg/.test(r.headers.get('content-type')||'')){
   const content=await r.text();
   for(const secret of privateRacks)assert.ok(!content.includes(secret),'public static asset contains allocated secret rack '+asset);
  }
 }
 for(const path of ['/games/expansion-rules/bomb-busters.mjs','/games/expansion-rules/bomb-busters-inference.mjs','/play/bomb-busters/bomb-busters-inference.mjs','/dist/server/index.js','/play/unregistered/api/health'])assert.equal((await handle(new Request('https://kingdom-fixture.invalid'+path))).status,404,path);
 for(const [kind,capacity,mission] of [['tutorial',2,'beginner'],['practice',5,'advanced']]){
  const audit=inspect(),result=await practiceJourney(call,engine,capacity,{kind,select:selectMission(mission),onMove:audit.observe,max:160});
  audit.finish(result,mission);
 }
});
