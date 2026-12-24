// Apply actual rules, then render only the current authorized view. Test visible
// fixtures for the genuine single-player teaching, exact rotation highlights,
// three-circle gating, and score presentation at real terminal state.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as engine from '../games/expansion-rules/harmonies.mjs';
import * as art from '../games/expansion-ui/harmonies/art.mjs';
const src=readFileSync(new URL('../games/expansion-ui/harmonies/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
function make(){let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,showModal(){this.open=true},open:false};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/harmonies/'},history:{replaceState(){}},window:{scrollY:0}};
 runInNewContext(src+'\nthis.render=(v,set={})=>{const prev=V;V=v;syncSelection(prev);if(set.color!==undefined){color=set.color;active="terrain"}if(set.cardId!==undefined){cardId=set.cardId;rotation=set.rotation||0;active="animal"}sel=set.selected||"";playing();return app.innerHTML};this.entryHTML=()=>app.innerHTML;',ctx);return ctx;
}
const seats=[{id:'me',name:'自然观察员',bot:false}];let seed=22377;function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/2**32}
function room(s,id='me'){const g=engine.view(s,id),cs=engine.choices(s,id);return {code:'ABC123',me:id,kind:'tutorial',status:s.phase==='finished'?'finished':'playing',seats:s.players,game:g,outcome:engine.outcome(s),choices:cs,tutorial:engine.lesson(g,cs)}}
const act=(s,id)=>engine.apply(s,s.turnSeatId,{id},rng),choose=(s,k,filter=()=>true)=>engine.choices(s,s.turnSeatId).find(a=>a.kind===k&&filter(a));
function cellButtons(html){return [...html.matchAll(/<button type="button" data-action="cell" data-value="([\d,-]+)" class="([^"]+)"/g)].map(m=>({key:m[1],cls:m[2]}));}
test('actual solo teaching provides 23 distinct cells, whole group and three mandatory sequential placements',()=>{
 let s=engine.setup({seats,options:{kind:'tutorial'},rng}),ui=make();assert.match(ui.entryHTML(),/value="1" selected/);let html=ui.render(room(s));assert.match(html,/单人 · 无机器人/);assert.equal(cellButtons(html).length,23);assert.equal(new Set(cellButtons(html).map(c=>c.key)).size,23);assert.equal((html.match(/class="group-card legal"/g)||[]).length,3);
 s=act(s,choose(s,'draft',a=>a.groupId==='group-1').id);html=ui.render(room(s));assert.match(html,/还有 3 枚圆片/);assert.doesNotMatch(html,/结束回合，结算并补给/);assert.equal(cellButtons(html).filter(c=>c.cls.includes('legal')).length,23);
 s=act(s,choose(s,'takeAnimal',a=>a.cardId==='animal-duck-1').id);s=act(s,choose(s,'place',a=>a.color==='blue'&&a.q===0&&a.r===0).id);html=ui.render(room(s),{color:'yellow'});assert.match(html,/还有 2 枚圆片/);assert.match(html,/格 0,0 · 河流 1层/);assert.ok(!cellButtons(html).find(c=>c.key==='0,0').cls.includes('legal'));
 s=act(s,choose(s,'place',a=>a.color==='yellow'&&a.q===0&&a.r===1).id);html=ui.render(room(s),{cardId:'animal-duck-1',rotation:0});assert.match(html,/当前方向合法锚点：0 个/);assert.equal(cellButtons(html).filter(c=>c.cls.includes('animal-legal')).length,0);
 html=ui.render(room(s),{cardId:'animal-duck-1',rotation:1});assert.match(html,/当前方向合法锚点：1 个/);assert.equal(cellButtons(html).filter(c=>c.cls.includes('animal-legal'))[0].key,'0,0');s=act(s,choose(s,'placeAnimal',a=>a.cardId==='animal-duck-1'&&a.rotation===1).id);html=ui.render(room(s),{color:'green'});assert.match(html,/绿头鸭动物方块/);assert.match(html,/还有 1 枚圆片/);assert.ok(!cellButtons(html).find(c=>c.key==='0,0').cls.includes('legal'));
 s=act(s,choose(s,'place',a=>a.color==='green'&&a.q===-1&&a.r===0).id);html=ui.render(room(s));assert.match(html,/结束回合，结算并补给/);assert.match(html,/最长河 1 格/);
});
test('true solo finish displays actual score breakdown and solar rating from outcome',()=>{
 let s=engine.setup({seats,options:{kind:'practice'},rng}),ui=make(),steps=0;
 while(s.phase!=='finished'&&steps++<500){const v=engine.view(s,'me'),cs=engine.choices(s,'me'),cmd=engine.bot({view:v,choices:cs,rng});s=engine.apply(s,'me',cmd,rng)}
 assert.equal(s.phase,'finished');const o=engine.outcome(s),html=ui.render(room(s));assert.match(html,/单人景观完成/);assert.match(html,new RegExp('太阳评级 '+o.soloLevel+' / 8'));assert.match(html,new RegExp('最长河 '+o.scores[0].parts.riverLength+' 格'));assert.equal(cellButtons(html).length,23);assert.equal(cellButtons(html).filter(c=>c.cls.includes('legal')).length,0);
});
