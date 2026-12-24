// Actual game actions feed the actual authorized-view renderer; no demo data.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as engine from '../games/expansion-rules/catan.mjs';
import * as art from '../games/expansion-ui/catan/art.mjs';
const src=readFileSync(new URL('../games/expansion-ui/catan/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
function ui(){let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,showModal(){this.open=true},open:false};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/catan/'},history:{replaceState(){}},window:{scrollY:0}};
 runInNewContext(src+'\nthis.render=(v,options={})=>{V=v;syncBank();syncMapMode();if(options.mapMode)mapMode=options.mapMode;sel=options.selected||"";zoom=!!options.zoom;playing();return app.innerHTML};this.entryHTML=()=>app.innerHTML;this.rulesHTML=()=>{rules();return $("#modal-content").innerHTML};',ctx);return ctx;
}
const seats=[{id:'A',name:'甲',bot:false},{id:'B',name:'乙',bot:false},{id:'C',name:'丙',bot:true}];let seed=426;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
function room(s,id='A'){const game=engine.view(s,id),choices=engine.choices(s,id);return {code:'ABC123',me:id,kind:'tutorial',status:s.phase==='finished'?'finished':'playing',seats,game,choices,outcome:engine.outcome(s),tutorial:engine.lesson(game,choices)}}
const act=(s,id,c,r=rng)=>engine.apply(s,id,{id:typeof c==='string'?c:c.id},r),choose=(s,id,k,f=()=>true)=>engine.choices(s,id).find(a=>a.kind===k&&f(a));
function setup(){return engine.setup({seats,options:{kind:'tutorial'},rng})}
function finishInitial(){let s=setup();while(s.phase.startsWith('initial-')){let id=s.turnSeatId;const cs=engine.choices(s,id),cmd=engine.bot({view:engine.view(s,id),choices:cs,rng});s=engine.apply(s,id,cmd,rng)}return s}
const howmany=(s,r)=>(s.match(r)||[]).length;
test('actual 19/54/72 island and initial snake setup render legal vertices then adjacent roads, never invented targets',()=>{
 const u=ui();assert.match(u.entryHTML(),/value="3" selected/);let s=setup(),h=u.render(room(s));assert.equal(howmany(h,/class="tile"/g),19);assert.equal(howmany(h,/class="vertex legal"/g),54);assert.equal(howmany(h,/class="edge-line empty"/g),72);assert.match(h,/初置第 1 轮/);const a=choose(s,'A','buildSettlement');
 s=act(s,'A',a);h=u.render(room(s),{zoom:true});assert.match(h,/map-canvas zoomed/);assert.equal(howmany(h,/class="edge-target"/g),engine.choices(s,'A').length);assert.equal(howmany(h,/class="vertex legal"/g),0);assert.match(h,/地图合法点位/);s=act(s,'A',choose(s,'A','buildRoad'));h=u.render(room(s));assert.equal(howmany(h,/class="edge-line built"/g),1);assert.equal(howmany(h,/class="edge-target"/g),0);
});
test('real private draft becomes public proposal, accepted then confirmed exchange; render separate editable vectors and actual receipt',()=>{
 let s=finishInitial(),u=ui();s=act(s,'A','roll',()=>.3);assert.equal(s.phase,'action');let h=u.render(room(s));assert.match(h,/最近掷骰生产 · 4点/);
 const a=s.players.find(p=>p.id==='A'),other=s.players.find(p=>p.id==='B');let pair;for(const g in a.resources)for(const w in other.resources)if(g!==w&&a.resources[g]>0&&other.resources[w]>0)pair={give:g,want:w};assert.ok(pair);
 s=act(s,'A',choose(s,'A','startTrade'));s=act(s,'A',choose(s,'A','tradeAdjust',a=>a.side==='give'&&a.resource===pair.give&&a.delta===1));s=act(s,'A',choose(s,'A','tradeAdjust',a=>a.side==='want'&&a.resource===pair.want&&a.delta===1));
 h=u.render(room(s));assert.match(h,/私人交易草稿/);assert.match(h,/aria-label="给出 · 增加 /);assert.match(h,/aria-label="索取 · 减少 /);assert.doesNotMatch(u.render(room(s,'B')),/私人交易草稿/);s=act(s,'A',choose(s,'A','sendTrade'));
 h=u.render(room(s,'B'));assert.match(h,/公开交易 · 甲 发起/);assert.match(h,/接受提议/);assert.doesNotMatch(h,/私人交易草稿/);s=act(s,'B',choose(s,'B','acceptTrade'));h=u.render(room(s,'A'));assert.match(h,/已接受/);assert.match(h,/确认与 乙 成交/);s=act(s,'A',choose(s,'A','confirmTrade',a=>a.targetSeatId==='B'));assert.equal(s.phase,'action');h=u.render(room(s));assert.match(h,/最近实际成交/);assert.match(h,/甲 与 乙 已完成交换/);assert.doesNotMatch(h,/公开交易 · 甲 发起/);
});
test('a real 7 and robber action projects the revealed resource only to the two affected players',()=>{
 let s=finishInitial(),u=ui(),roll=[.34,.51];s=act(s,'A','roll',()=>roll.shift());assert.equal(s.phase,'robber');
 const candidate=engine.choices(s,'A').find(c=>s.tiles.find(t=>t.id===c.tileId).vertexIds.some(id=>{const b=s.vertices.find(v=>v.id===id).building;return b&&b.seatId!=='A'&&s.players.find(p=>p.id===b.seatId).resources&&Object.values(s.players.find(p=>p.id===b.seatId).resources).some(Boolean)}));assert.ok(candidate);s=act(s,'A',candidate);assert.equal(s.phase,'steal');const target=choose(s,'A','steal');s=act(s,'A',target,()=>.2);const obs=seats.find(p=>p.id!=='A'&&p.id!==target.targetSeatId).id;
 let html=u.render(room(s,obs));assert.match(html,/具体资源种类仅双方本人可见/);html=u.render(room(s,'A'));assert.match(html,/最近强盗行动/);assert.doesNotMatch(html,/具体资源种类仅双方本人可见/);
 // Defense in depth: no opponent hidden hand fields are rendered even if injected into a view fixture.
 const v=room(s,obs);v.game.players.find(p=>p.id==='A').development=[{id:'SENTINEL-PRIVATE-CARD',type:'knight'}];v.game.players.find(p=>p.id==='A').resources={wood:99999};v.game.lastSteal.resource='wood';html=u.render(v);assert.doesNotMatch(html,/SENTINEL-PRIVATE-CARD|>99999</);assert.match(html,/具体资源种类仅双方本人可见/);
});

test('rules explain resource shortage, both titles, ties and hostile buildings precisely',()=>{
 const html=ui().rulesHTML();assert.match(html,/只有一席应领取时，该席领取银行剩余/);assert.match(html,/两席或更多应领取时，这种资源所有需求席均不发放/);assert.match(html,/其他资源仍按正常规则生产/);assert.match(html,/最长道路至少5段，最大军队至少3张已使用骑士/);assert.match(html,/不能重复同一条边，可以绕行闭环/);assert.match(html,/其他玩家的定居点或城市会截断你的道路/);assert.match(html,/现持有者只有也在并列者中才保留称号，否则该称号暂时无人持有/);
});
test('a genuine completed game displays actual winner in turn rail, not an empty current seat; unrevealed VP stay private',()=>{
 let s=finishInitial(),u=ui(),count=0;
 while(s.phase!=='finished'&&count++<6000){const actors=s.players.filter(p=>engine.choices(s,p.id).length);assert.ok(actors.length);const actor=actors[0].id,choices=engine.choices(s,actor),v=engine.view(s,actor),cmd=engine.bot({view:v,choices,rng});assert.ok(cmd);s=engine.apply(s,actor,cmd,rng)}
 assert.equal(s.phase,'finished');const o=engine.outcome(s),winner=s.players.find(p=>p.id===o.winnerId),neighbor=s.players.find(p=>p.id!==winner.id);for(const id of [winner.id,neighbor.id]){const html=u.render(room(s,id));assert.ok(html.includes('胜者 '+winner.name));assert.doesNotMatch(html,/当前席 玩家/);assert.match(html,/本局已结束/);assert.ok(html.includes(o.summary));assert.equal(howmany(html,/公开胜利点牌 /g),1)}
});
