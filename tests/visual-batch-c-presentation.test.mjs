// Visual structures are driven by authentic actions and server views, not demo
// fixtures. Only the code for rendering is executed in a small DOM test harness.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as harmony from '../games/expansion-rules/harmonies.mjs';
import * as catan from '../games/expansion-rules/catan.mjs';
import * as carc from '../games/expansion-rules/carcassonne.mjs';
import * as mars from '../games/expansion-rules/terraforming-mars.mjs';
import * as ha from '../games/expansion-ui/harmonies/art.mjs';
import * as ca from '../games/expansion-ui/catan/art.mjs';
import * as cra from '../games/expansion-ui/carcassonne/art.mjs';
import * as ma from '../games/expansion-ui/terraforming-mars/art.mjs';
const read=n=>readFileSync(new URL('../games/expansion-ui/'+n+'/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
const count=(h,r)=>(h.match(r)||[]).length;
const seats=[{id:'A',name:'甲',bot:false},{id:'B',name:'乙',bot:false},{id:'C',name:'丙',bot:true}];
let seed=426;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
function state(e,s,id='A'){const game=e.view(s,id),choices=e.choices(s,id);return {code:'ABC123',me:id,kind:'tutorial',rev:1,status:s.phase==='finished'?'finished':'playing',seats:game.players,game,choices,outcome:e.outcome(s),tutorial:e.lesson(game,choices)}}
const setup=(e,p)=>e.setup({seats:p,options:{kind:'tutorial'},rng});
const choice=(e,s,kind,match=()=>true,id=s.turnSeatId)=>e.choices(s,id).find(a=>a.kind===kind&&match(a));
const act=(e,s,a,id=s.turnSeatId,r=rng)=>e.apply(s,id,{id:typeof a==='string'?a:a.id},r);
function ui(name,art,extra=''){
 let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,showModal(){this.open=true},open:false,close(){this.open=false}};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:s.startsWith('.map-')?null:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/'+name+'/'},history:{replaceState(){}},window:{scrollY:0},requestAnimationFrame(){}};
 runInNewContext(read(name)+'\nthis.render=(v,o={})=>{V=v;'+extra+'playing();return app.innerHTML};',ctx);return ctx;
}

test('Harmonies displays true legal markers and the selected animal’s actual rotated pattern/anchor count',()=>{
 let s=setup(harmony,seats.slice(0,1)),u=ui('harmonies',ha,'active=o.active||"terrain";color=o.color||"";cardId=o.cardId||"";rotation=o.rotation||0;sel=o.selected||"";');
 s=act(harmony,s,choice(harmony,s,'draft',a=>a.groupId==='group-1'));
 let h=u.render(state(harmony,s),{color:'blue'});assert.equal(count(h,/class="cell-action-mark terrain-mark"/g),23);
 assert.match(h,/当前合法格 <b>23/);
 s=act(harmony,s,choice(harmony,s,'takeAnimal',a=>a.cardId==='animal-duck-1'));s=act(harmony,s,choice(harmony,s,'place',a=>a.color==='blue'&&a.q===0&&a.r===0));s=act(harmony,s,choice(harmony,s,'place',a=>a.color==='yellow'&&a.q===0&&a.r===1));
 let v=state(harmony,s),c=v.game.players[0].cards.find(x=>x.id==='animal-duck-1');
 h=u.render(v,{active:'animal',cardId:c.id,rotation:0});assert.match(h,/0° · 0 个合法锚点/);assert.equal(count(h,/cell-action-mark anchor-mark/g),0);
 h=u.render(v,{active:'animal',cardId:c.id,rotation:1});assert.match(h,/60° · 1 个合法锚点/);assert.equal(count(h,/cell-action-mark anchor-mark/g),1);assert.ok(h.includes(ha.patternArt(c,1)));assert.match(h,/已放地貌 <b>2/);
 s=act(harmony,s,choice(harmony,s,'placeAnimal',a=>a.cardId===c.id&&a.rotation===1));v=state(harmony,s);
 h=u.render(v,{color:'green'});assert.match(h,/版图动物方块 <b>1/);assert.match(h,/landscape-score-ribbon/);
});

test('Catan publicly displays placed pieces, actual production and only confirmed trade receipts',()=>{
 let s=setup(catan,seats),u=ui('catan',ca,'syncBank();syncMapMode();');while(s.phase.startsWith('initial-')){const id=s.turnSeatId,g=catan.view(s,id),cs=catan.choices(s,id);s=catan.apply(s,id,catan.bot({view:g,choices:cs,rng}),rng)}
 let v=state(catan,s),h=u.render(v);assert.equal(count(h,/class="map-ownership"/g),3);
 for(const p of v.game.players)assert.ok(h.includes('村 '+p.settlements+' · 城 '+p.cities+' · 路 '+p.roads));
 s=act(catan,s,'roll','A',()=>.3);v=state(catan,s);h=u.render(v);assert.equal(count(h,/class="production-seat"/g),3);for(const p of v.game.players){const sum=Object.values(v.game.lastProduction.received[p.id]||{}).reduce((a,b)=>a+b,0);assert.ok(h.includes('获得 '+sum+' 张'))}
 assert.doesNotMatch(h,/trade-receipt/);let you=s.players[0],other=s.players[1],pair;for(const a in you.resources)for(const b in other.resources)if(a!==b&&you.resources[a]>0&&other.resources[b]>0)pair=[a,b];assert.ok(pair);
 s=act(catan,s,choice(catan,s,'startTrade'));s=act(catan,s,choice(catan,s,'tradeAdjust',a=>a.side==='give'&&a.resource===pair[0]&&a.delta===1));s=act(catan,s,choice(catan,s,'tradeAdjust',a=>a.side==='want'&&a.resource===pair[1]&&a.delta===1));s=act(catan,s,choice(catan,s,'sendTrade'));s=act(catan,s,choice(catan,s,'acceptTrade',()=>true,'B'),'B');
 h=u.render(state(catan,s));assert.match(h,/offer-status accepted/);assert.doesNotMatch(h,/trade-receipt/);
 s=act(catan,s,choice(catan,s,'confirmTrade',a=>a.targetSeatId==='B','A'),'A');h=u.render(state(catan,s));assert.match(h,/✓ 已成交/);assert.match(h,/trade-receipt/);
});

test('Carcassonne badges reflect actual selected orientation, occupied real features and earned points',()=>{
 let s=setup(carc,seats.slice(0,2)),u=ui('carcassonne',cra,'rotation=o.rotation||0;zoom=1;sel="";');
 let v=state(carc,s);for(let r=0;r<4;r++){const h=u.render(v,{rotation:r});assert.equal(count(h,/class="slot-bearing"/g),v.choices.filter(a=>a.kind==='placeTile'&&a.rotation===r).length)}
 s=act(carc,s,choice(carc,s,'placeTile',a=>a.rotation!==0)||choice(carc,s,'placeTile'));s=act(carc,s,choice(carc,s,'placeMeeple',a=>a.type==='field')||choice(carc,s,'placeMeeple'));
 v=state(carc,s);let h=u.render(v);assert.equal(count(h,/class="meeple-role"/g),v.game.board.filter(t=>t.meeple).length);
 let rounds=0;while(!s.scoreHistory.length&&s.phase!=='finished'&&rounds++<160){const id=s.turnSeatId,cs=carc.choices(s,id);s=carc.apply(s,id,carc.bot({view:carc.view(s,id),choices:cs,rng}),rng)}
 v=state(carc,s);h=u.render(v);assert.ok(v.game.scoreHistory.length);for(const e of v.game.scoreHistory)for(const id of e.winners)assert.ok(h.includes('<b>'+seats.find(p=>p.id===id).name+'</b><strong>+'+e.points+'分</strong>'));assert.match(h,/event-points/);
});

test('Terraforming Mars tracks true completed increments and production receipt only shows viewer deltas',()=>{
 let s=setup(mars,seats.slice(0,1)),u=ui('terraforming-mars',ma),v=state(mars,s);let h=u.render(v);
 assert.equal(count(h,/class="track-tick(?: filled)?(?: bonus-tick)?"/g),42);assert.equal(count(h,/class="track-tick filled(?: bonus-tick)?"/g),0);
 s=act(mars,s,choice(mars,s,'selectCompany',a=>a.companyId==='dawn-1')||choice(mars,s,'selectCompany'));
 s=act(mars,s,choice(mars,s,'buyResearch',a=>a.cardId==='p06-1'));s=act(mars,s,choice(mars,s,'finishResearch'));
 v=state(mars,s);h=u.render(v);assert.match(h,/project-kind-seal auto/);
 s=act(mars,s,choice(mars,s,'standardProject',a=>a.projectId==='aquifer'));s=act(mars,s,choice(mars,s,'pay'));s=act(mars,s,choice(mars,s,'placeTile'));v=state(mars,s);h=u.render(v);assert.equal(count(h,/class="track-tick filled(?: bonus-tick)?"/g),1);
 if(!choice(mars,s,'passGeneration'))s=act(mars,s,choice(mars,s,'endTurn'));s=act(mars,s,choice(mars,s,'passGeneration'));v=state(mars,s);h=u.render(v);assert.equal(count(h,/class="production-delta"/g),6);
 const r=v.game.productionHistory.at(-1).rows[0];for(const k of Object.keys(r.before)){let d=r.after[k]-r.before[k];assert.ok(h.includes('净 '+(d>0?'+':'')+d))}
 let m=setup(mars,seats.slice(0,2));
 for(let i=0;i<20&&!m.productionHistory.length;i++){let id=m.turnSeatId;let a=choice(mars,m,'selectCompany')||choice(mars,m,'finishResearch')||choice(mars,m,'passGeneration');assert.ok(a);m=act(mars,m,a,id)}
 assert.ok(m.productionHistory.length);h=u.render(state(mars,m,'A'));assert.equal(count(h,/class="production-delta"/g),6);
});
