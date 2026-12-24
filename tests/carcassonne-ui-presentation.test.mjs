// Real authorized engine views feed the actual public tile renderer.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as engine from '../games/expansion-rules/carcassonne.mjs';
import * as art from '../games/expansion-ui/carcassonne/art.mjs';
const src=readFileSync(new URL('../games/expansion-ui/carcassonne/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
function ui(){let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,open:false,showModal(){this.open=true},close(){this.open=false}};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:s.startsWith('.map-')?null:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/carcassonne/'},history:{replaceState(){}},window:{scrollY:0},requestAnimationFrame:()=>{}};
 runInNewContext(src+'\nthis.render=(v,o={})=>{V=v;rotation=o.rotation||0;sel=o.selected||"";zoom=o.zoom||0;playing();return app.innerHTML};this.refresh=(v)=>{updated(v);return app.innerHTML};this.entryHTML=()=>app.innerHTML;this.listHTML=()=>{placeList();return $("#modal-content").innerHTML};',ctx);return ctx;
}
const seats=[{id:'A',name:'甲',bot:false},{id:'B',name:'乙',bot:true}];let seed=625;const rng=()=>((seed=(1664525*seed+1013904223)>>>0)/2**32);
function room(s,id='A',rev=1){const game=engine.view(s,id),choices=engine.choices(s,id);return {code:'ABC123',rev,me:id,kind:'tutorial',status:s.phase==='finished'?'finished':'playing',seats,game,choices,outcome:engine.outcome(s),tutorial:engine.lesson(game,choices)}}
const setup=()=>engine.setup({seats,options:{kind:'tutorial'},rng}),act=(s,c)=>engine.apply(s,s.turnSeatId,{id:typeof c==='string'?c:c.id},rng),count=(s,r)=>(s.match(r)||[]).length;
test('actual four orientations show exactly matching empty coordinates and all legal placements are accessible in the list',()=>{
 const u=ui();assert.match(u.entryHTML(),/value="2" selected/);let s=setup(),v=room(s),all=v.choices;assert.ok(all.length);for(let r=0;r<4;r++){const html=u.render(v,{rotation:r,zoom:2});assert.equal(count(html,/class="map-tile(?: latest)?"/g),1);assert.equal(count(html,/class="slot legal"/g),all.filter(a=>a.rotation===r).length);assert.ok(html.includes('当前方向 '+all.filter(a=>a.rotation===r).length+' / 全方向 '+new Set(all.map(a=>a.x+','+a.y)).size+' 格'));assert.ok(html.includes('合法落点 · 全方向 '+all.length+' 方案'));assert.match(html,/map-canvas zoom2/);assert.match(html,new RegExp('公开抽片 · '+r*90+'°'));for(const a of all.filter(a=>a.rotation===r))assert.ok(html.includes('合法落点 '+a.x+','+a.y+' · '+r*90+'度'))}
 const html=u.listHTML();for(const a of all)assert.ok(html.includes(a.id));assert.doesNotThrow(()=>u.refresh(v));
});
test('actual tile placement presents only legal independent features; field and road markers use real anchors',()=>{
 let s=setup(),u=ui(),v=room(s),place=v.choices.find(a=>a.rotation!==0)||v.choices[0];s=act(s,place);v=room(s);const t=v.game.newTile,h=u.render(v);assert.equal(v.game.board.length,2);assert.ok(h.includes('本回合新板块 '+t.x+','+t.y));const legal=v.choices.filter(c=>c.kind==='placeMeeple');for(const c of legal){const anchor=art.regionAnchors(t,0).find(a=>a.id===c.regionId);assert.ok(anchor);assert.ok(h.includes('data-action="region" data-value="'+c.regionId+'"'));assert.ok(h.includes('data-action="choose" data-value="'+c.id+'"'))}assert.match(h,/不放米宝，结算本回合/);
 const f=legal.find(a=>a.type==='field')||legal.find(a=>a.type==='road')||legal[0];assert.ok(f);const previous=s.players[0].meeples;s=act(s,f);v=room(s);const drawn=v.game.board.find(x=>x.id===t.id);if(drawn.meeple){const html=u.render(v);assert.equal(s.players[0].meeples,previous-1);assert.ok(html.includes(' · '+drawn.meeple.regionId+'"'));assert.ok(html.includes(drawn.meeple.type==='field'?'农夫':'旅人')||drawn.meeple.type==='city'||drawn.meeple.type==='monastery')}else assert.ok(s.scoreHistory.some(e=>e.tileIds.includes(t.id)&&e.stage==='completed'));
});
test('actual full game terminal displays authentic 72-tile exhaustion, scoring events and no current-seat placeholder',()=>{
 let s=setup(),u=ui(),moves=0;while(s.phase!=='finished'&&moves++<200){const id=s.turnSeatId,choices=engine.choices(s,id),cmd=engine.bot({view:engine.view(s,id),choices,rng});assert.ok(cmd);s=engine.apply(s,id,cmd,rng)}
 assert.equal(s.phase,'finished');const v=room(s),h=u.render(v,{zoom:1}),o=v.outcome;assert.equal(o.placed+o.discarded,72);assert.match(h,/卡卡颂结算/);assert.ok(h.includes(o.summary));assert.doesNotMatch(h,/当前席 玩家/);assert.equal(count(h,/class="map-tile(?: latest)?"/g),o.placed);assert.doesNotMatch(h,/class="slot legal/);assert.ok(h.includes('完整已公开计分记录（'+v.game.scoreHistory.length+'）'));for(const p of o.scores)assert.ok(h.includes(p.score+' 分'));
});
