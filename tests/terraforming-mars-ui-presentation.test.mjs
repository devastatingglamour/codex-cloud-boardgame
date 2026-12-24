// Actual game views and commands feed the public renderer; no simulated menu data.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as engine from '../games/expansion-rules/terraforming-mars.mjs';
import * as art from '../games/expansion-ui/terraforming-mars/art.mjs';
const src=readFileSync(new URL('../games/expansion-ui/terraforming-mars/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
function ui(){let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,open:false,showModal(){this.open=true},close(){this.open=false}};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:s.startsWith('.map-')?null:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/terraforming-mars/'},history:{replaceState(){}},window:{scrollY:0},requestAnimationFrame(){}};
 runInNewContext(src+'\nthis.render=(v,o={})=>{V=v;sel=o.selected||"";zoom=!!o.zoom;playing();return app.innerHTML};this.refresh=(v)=>{updated(v);return app.innerHTML};this.entryHTML=()=>app.innerHTML;',ctx);return ctx;
}
const solo=[{id:'A',name:'甲',bot:false}],duo=[...solo,{id:'B',name:'乙',bot:false}];let seed=625;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
function room(s,id='A',rev=1){const game=engine.view(s,id),choices=engine.choices(s,id);return {code:'ABC123',rev,me:id,kind:'tutorial',status:s.phase==='finished'?'finished':'playing',seats:s.players,game,choices,outcome:engine.outcome(s),tutorial:engine.lesson(game,choices)}}
const setup=(seats=solo)=>engine.setup({seats,options:{kind:'tutorial'},rng}),choose=(s,id,k,f=()=>true)=>engine.choices(s,id).find(a=>a.kind===k&&f(a)),act=(s,a,id=s.turnSeatId)=>engine.apply(s,id,{id:typeof a==='string'?a:a.id},rng),count=(s,r)=>(s.match(r)||[]).length;
function dawn(s){return act(s,choose(s,'A','selectCompany',a=>a.companyId==='dawn-1')||choose(s,'A','selectCompany'))}
test('true single seat, 61 actual hexes, three tracks, private company and research fields',()=>{
 const u=ui();assert.match(u.entryHTML(),/value="1" selected/);let s=setup(),v=room(s),h=u.render(v);assert.equal(count(h,/class="hex-cell(?: occupied)?"/g),61);assert.match(h,/TR 14/);assert.match(h,/单人目标/);assert.match(h,/本人私有备选公司/);assert.match(h,/aria-valuemin="-30" aria-valuemax="8"/);s=dawn(s);v=room(s);h=u.render(v);assert.match(h,/本席研究候选/);assert.ok(h.includes('每张购入3M€'));for(const c of v.game.ownResearch)assert.ok(h.includes('data-value="research|'+c.id+'"'));
 let m=setup(duo),mv=room(m,'A');h=u.render(mv);for(const hidden of m.players[1].companyOffers)assert.ok(!h.includes('data-value="'+hidden+'"'));m=dawn(m);m=act(m,choose(m,'B','selectCompany'));mv=room(m,'A');h=u.render(mv);for(const id of m.players[1].research)assert.ok(!h.includes('data-value="research|'+id+'"'));assert.doesNotThrow(()=>u.refresh(mv));
});
test('real research purchase, project payment, standard marine payment holds resources until actual map confirmation, then production ledger',()=>{
 let s=dawn(setup()),u=ui();const r=choose(s,'A','buyResearch',a=>a.cardId==='p06-1');assert.ok(r);s=act(s,r);s=act(s,choose(s,'A','finishResearch'));let v=room(s),h=u.render(v);assert.match(h,/本人项目手牌/);assert.ok(h.includes('data-value="hand|p06-1"'));
 s=act(s,choose(s,'A','playProject',a=>a.cardId==='p06-1'));v=room(s);h=u.render(v);assert.match(h,/选择支付/);assert.match(h,/确认此组合/);s=act(s,choose(s,'A','pay',a=>a.steel===0&&a.titanium===0));assert.equal(s.phase,'action');assert.match(u.render(room(s)),/我的最近行动 · 赤铁矿工坊/);
 const std=choose(s,'A','standardProject',a=>a.projectId==='aquifer');assert.ok(std);const before=s.players[0].resources.money;s=act(s,std);s=act(s,choose(s,'A','pay'));assert.equal(s.phase,'placement');assert.equal(s.players[0].resources.money,before);v=room(s);h=u.render(v,{zoom:true});assert.match(h,/预定支付，落地前尚未扣款/);assert.equal(count(h,/class="hex-cell legal"/g),v.choices.filter(a=>a.kind==='placeTile').length);assert.match(h,/map-canvas zoomed/);const pos=choose(s,'A','placeTile');s=act(s,pos);assert.equal(s.globals.oceans,1);h=u.render(room(s));assert.match(h,/我的最近行动 · 含水层/);assert.match(h,/海洋 1\/9/);assert.equal(s.players[0].tr,15);
 const pass=choose(s,'A','passGeneration');assert.ok(pass);s=act(s,pass);h=u.render(room(s));assert.match(h,/最近世代生产账单 · 第 1 代/);assert.match(h,/旧能源/);assert.match(h,/本次现金收入/);assert.equal(s.productionHistory.length,1);
});
test('real 14-generation failure does not claim victory and uses actual six-part terminal score',()=>{
 let s=dawn(setup()),u=ui(),moves=0;while(s.phase!=='finished'&&moves++<100){const a=choose(s,'A','finishResearch')||choose(s,'A','passGeneration')||choose(s,'A','finishFinalGreenery');assert.ok(a);s=act(s,a)}
 assert.equal(s.phase,'finished');const o=engine.outcome(s),v=room(s),h=u.render(v);assert.equal(o.generation,14);assert.equal(o.soloSuccess,false);assert.match(h,/单人改造未成功/);assert.doesNotMatch(h,/单人改造成功/);assert.ok(h.includes(o.summary));assert.ok(h.includes('改造评级 TR '+o.scores[0].parts.tr));assert.equal(count(h,/class="hex-cell(?: occupied)?"/g),61);
});

test('real complete single-player success renders committed bonus ocean and all three final targets accurately',()=>{
 let seed=113;const random=()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/2**32);let s=engine.setup({seats:solo,options:{kind:'tutorial'},rng:random}),u=ui(),moves=0,bonus=false;
 while(s.phase!=='finished'&&moves++<1800){const id=s.turnSeatId,choices=engine.choices(s,id);if(s.phase==='bonus-ocean'){bonus=true;const h=u.render(room(s));assert.match(h,/不可取消/);assert.match(h,/已支付，继续奖励落地/);assert.equal(count(h,/class="hex-cell legal"/g),choices.length);assert.ok(choices.every(a=>a.kind==='placeTile'&&a.tileType==='ocean'))}const cmd=engine.bot({view:engine.view(s,id),choices,rng:random});assert.ok(cmd);s=engine.apply(s,id,cmd,random)}
 assert.equal(s.phase,'finished');const o=engine.outcome(s),h=u.render(room(s));assert.equal(o.soloSuccess,true);assert.ok(bonus);assert.match(h,/单人改造成功/);assert.doesNotMatch(h,/单人改造未成功/);assert.equal(count(h,/目标已完成/g),3);assert.ok(h.includes(o.summary));
});
