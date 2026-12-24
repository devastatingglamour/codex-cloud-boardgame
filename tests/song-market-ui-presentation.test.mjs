// Run the actual public renderer against real authorized engine views.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as engine from '../games/expansion-rules/song-market.mjs';
import * as art from '../games/expansion-ui/song-market/art.mjs';
const src=readFileSync(new URL('../games/expansion-ui/song-market/table.mjs',import.meta.url),'utf8').replace(/^import .*\n/gm,'');
function make(){let root={innerHTML:'',querySelectorAll(){return []}},dummy={addEventListener(){},classList:{add(){},remove(){}},querySelectorAll(){return []}},dlg={...dummy,showModal(){this.open=true},open:false};
 const ctx={...art,SeatClient:class{last(){return ''}},settings(){},document:{querySelector:s=>s==='#app'?root:s==='#modal'?dlg:dummy,addEventListener(){}},navigator:{},URL,location:{href:'https://test.invalid/play/song-market/'},history:{replaceState(){}},window:{scrollY:0}};
 runInNewContext(src+'\nthis.render=(v,selected="")=>{V=v;sel=selected;playing();return app.innerHTML};',ctx);return ctx.render;
}
const seats=[{id:'human',name:'阿甲',bot:false},{id:'other',name:'阿乙',bot:true}];
let seed=12422;function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/2**32}
function room(s,id='human'){return {code:'ABC123',me:id,kind:'tutorial',status:s.phase==='finished'?'finished':'playing',seats,game:engine.view(s,id),outcome:engine.outcome(s),choices:engine.choices(s,id),tutorial:engine.lesson(engine.view(s,id),engine.choices(s,id))}}
const act=(s,id)=>engine.apply(s,s.turnSeatId,{id},rng);
const action=(s,kind)=>engine.choices(s,s.turnSeatId).find(c=>c.kind===kind);
test('tutorial actual menu and shop stages distinguish untouched ground, deed, built model, and public versus private menu data',()=>{
 let s=engine.setup({seats,options:{kind:'tutorial'},rng}),render=make();let html=render(room(s));
 assert.match(html,/下一地基/);assert.match(html,/清地 2 银/);assert.match(html,/本人雅阁品级构成/);
 for(const p of s.players)for(const hidden of p.yage)assert.ok(!html.includes('data-value="'+hidden+'"'));
 const tea=engine.choices(s,'human').find(c=>c.kind==='buy-shop'&&c.type==='teahouse');assert.ok(tea);html=render(room(s),tea.id);assert.match(html,/暂不计已建商铺/);
 s=act(s,tea.id);html=render(room(s));assert.match(html,/第1地基 · 茶馆 · 可建造 3 银/);assert.match(html,/本回合购买额度已用/);assert.doesNotMatch(html,/第1地基 · 茶馆 · 已建商铺/);
 s=act(s,action(s,'build').id);html=render(room(s));assert.match(html,/第1地基 · 茶馆 · 已建商铺/);assert.match(html,/已建 · 收益/);
 s=act(s,action(s,'end-purchase').id);html=render(room(s));assert.match(html,/备菜/);assert.match(html,/跳过备菜/);
 s=act(s,action(s,'skip-prepare').id);html=render(room(s));assert.ok(html.indexOf('越过3位')<html.indexOf('队首 免费'));const serve=engine.choices(s,'human').find(c=>c.kind==='serve'&&c.index===0);assert.ok(serve);html=render(room(s),serve.id);assert.match(html,/翻 2 张暗菜单后才能计算实际收入/);
});
test('actual receipt is stable when bot takes the next turn; public rendering contains real draw and separated income/fee amounts',()=>{
 let s=engine.setup({seats,options:{kind:'tutorial'},rng}),render=make();
 s=act(s,engine.choices(s,'human').find(c=>c.kind==='buy-shop'&&c.type==='teahouse').id);s=act(s,action(s,'build').id);s=act(s,action(s,'end-purchase').id);s=act(s,action(s,'skip-prepare').id);s=act(s,engine.choices(s,'human').find(a=>a.kind==='serve'&&a.index===0).id);
 const own=engine.view(s,'human').ownLastService;assert.ok(own);assert.equal(own.grossIncome,own.menuIncome+own.shopIncome+own.waitingSilver);assert.equal(own.silverAfter-own.silverBefore,own.netIncome);
 while(s.turnSeatId==='other'&&s.phase!=='finished'){const v=engine.view(s,'other'),cs=engine.choices(s,'other');const command=engine.bot({view:v,choices:cs,rng});s=engine.apply(s,'other',command,rng)}
 const v=room(s);assert.equal(v.game.lastService.seatId,'other');assert.deepEqual(v.game.ownLastService,own);const html=render(v);assert.match(html,/我的最近招待 · 旅人/);assert.match(html,/全桌最近招待/);assert.match(html,new RegExp(`${own.grossIncome} − ${own.skippedPaid} = ${own.netIncome}`));assert.match(html,new RegExp(`${own.silverBefore} → ${own.silverAfter}`));
});
