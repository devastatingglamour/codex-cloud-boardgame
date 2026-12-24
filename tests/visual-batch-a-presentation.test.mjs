// Verify the new presentation only. Rule engines remain unchanged and are the
// source of legal actions, public state, and settlement outcomes.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as duel from '../games/seven-cities/game/duel.mjs';
import * as classic from '../games/seven-cities/game/classic.mjs';
import * as gems from '../games/expansion-rules/splendor-pokemon.mjs';
import * as cricket from '../games/expansion-rules/cuzhi.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
function section(s,a,b){return s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length))}
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const seats=[{id:'A',name:'甲',bot:false},{id:'B',name:'乙',bot:false},{id:'C',name:'丙',bot:false}];
let seed=1629;const rng=()=>{seed=(1664525*seed+1013904223)>>>0;return seed/2**32};
const count=(s,re)=>(s.match(re)||[]).length;

test('Skull King only marks actual completed-trick winner, never current incomplete trick',()=>{
 const s=read('games/skull-king/public/app.js'),plays=[{playerId:'A',card:{type:'number'}},{playerId:'B',card:{type:'mermaid'}}];
 const ctx={esc:E,pname:id=>seats.find(x=>x.id===id)?.name,card:()=>'<span class="card"></span>',cardName:c=>c.type,sign:n=>n>0?'+'+n:String(n),game:{lastTrick:{winnerId:'B',round:4,number:2,reason:'公开判定',bonus:40,plays}}};
 runInNewContext(section(s,'function playSet(','function felt('),ctx);
 assert.equal(count(ctx.playSet(plays),/winner-tag/g),0);
 const html=ctx.lastTrick();
 assert.equal(count(html,/winner-play/g),1);
 assert.match(html,/乙：mermaid · 吃墩者/);
 assert.match(html,/暂记奖励 \+40/);
 assert.doesNotMatch(html,/甲：number · 吃墩者/);
 ctx.game.lastTrick.bonus=0;assert.doesNotMatch(ctx.lastTrick(),/暂记奖励/);
});

test('Seven Wonders two modes: true duel track position, distinct public sciences, resources and classic transfer',()=>{
 const s=read('games/seven-cities/public/app.js'),ctx={E,ic:()=>'<i></i>',view:null};
 runInNewContext(section(s,'function conflictBoard(','function roomPlay('),ctx);
 let g=duel.createGame(seats.slice(0,2),{tutorial:true});
 let v=duel.project(g,'A');ctx.view=v;
 assert.equal(count(ctx.conflictBoard(),/aria-current="true"/g),1);
 assert.match(ctx.conflictBoard(),/left:50%/);
 assert.match(ctx.conflictBoard(),/乙 城门 −9/);
 assert.match(ctx.conflictBoard(),/\+9 城门 甲/);
 assert.match(ctx.scienceBoard(),/0 \/ 6/);
 let got=false;
 for(let i=0;i<100&&!g.result;i++){
  let id=g.turn,a=duel.botAction(g,id);
  if(!a)break;duel.act(g,id,a);
  v=duel.project(g,'A');ctx.view=v;
  assert.equal(count(ctx.conflictBoard(),/aria-current="true"/g),1);
  const n=v.meta.conflict;
  assert.match(ctx.conflictBoard(),new RegExp('title="'+n+'" aria-current="true"'));
  for(const p of v.seats){const syms=[...new Set(p.science)];assert.ok(ctx.scienceBoard().includes(syms.length+' / 6'));for(const sym of syms)assert.ok(ctx.scienceBoard().includes(E(sym)))}
  const me=v.seats[0],res=Object.entries(me.resources).filter(([,n])=>n>0);
  if(res.length){assert.doesNotMatch(ctx.cityMaterials(me),/暂无资源产出/);got=true}
 }
 assert.ok(got);
 let c=classic.createGame(seats,{tutorial:true});v=classic.project(c,'A');ctx.view={...v,me:'A'};
 assert.match(ctx.passDiagram(v.seats,v.meta),/向左传牌/);
 assert.ok(ctx.passDiagram(v.seats,v.meta).includes('←'));
 assert.match(ctx.cityMaterials(v.seats[0]),/已建 0 \/ 3/);
});

test('Splendor: original stage stamp, evolve seal only with actual legal evolution',()=>{
 const s=read('games/expansion-ui/splendor-pokemon/table.mjs'),ctx={esc:E,V:null,C:{ember:['精灵球','▲'],tide:['超级球','●'],leaf:['先机球','✦'],sun:['高级球','⬢'],mist:['治愈球','◆'],wild:['大师球','★']},T:{I:['第1阶段普通卡','I'],II:['第2阶段普通卡','II'],III:['第3阶段普通卡','III'],rare:['稀有卡','R'],legend:['传说或幻之卡','L']},plate:()=>'<svg></svg>',counts:()=>''};
 runInNewContext(section(s,'function cardFace(','\nfunction '),ctx);
 let st=gems.setup({seats:seats.slice(0,2),options:{kind:'tutorial'},rng}),seen=false;
 for(let i=0;i<450&&st.phase!=='finished';i++){
  const seatId=st.players[st.turn].id,g=gems.view(st,seatId),choices=gems.choices(st,seatId);ctx.V={game:g,choices};
  for(const c of [...g.market.flatMap(row=>row.cards),...g.players.find(p=>p.id===seatId).reserved]){
   const html=ctx.cardFace(c,'case',1);
   assert.match(html,new RegExp('stage-stamp" aria-hidden="true">'+ctx.T[c.tier][1]+'</span>'));
   const legal=choices.some(a=>a.kind==='evolve'&&a.cardId===c.id);
   assert.equal(html.includes('evolve-badge'),legal);if(legal)seen=true;
  }
  const cmd=gems.bot({view:g,choices,rng});st=gems.apply(st,seatId,cmd,rng);
 }
 assert.ok(seen);
});

test('Cricket Keepers: actual occupation order and revealed contest, no private pending details',()=>{
 const s=read('games/expansion-ui/cuzhi/table.mjs'),ctx={E,V:null,G:()=>ctx.V.game,C:()=>ctx.V.choices,P:id=>ctx.V.game.players.find(x=>x.id===id),me:()=>ctx.V.game.players.find(x=>x.id===ctx.V.me),sel:'',siteArt:()=>'<svg></svg>',piece:()=>'<svg></svg>',cricketArt:()=>'<svg></svg>'};
 runInNewContext(section(s,'function zoneHtml(','function actionPanel('),ctx);
 let st=cricket.setup({seats:seats.slice(0,2),options:{kind:'tutorial'},rng}),done=false;
 for(let i=0;i<400&&st.phase!=='finished';i++){
  const id=st.turnSeatId,g=cricket.view(st,id),choices=cricket.choices(st,id);ctx.V={me:id,game:g,choices};
  for(const [j,z] of g.zones.entries()){
   const h=ctx.zoneHtml(z,j);assert.equal(count(h,/class="station-index"/g),z.slots.length);
   for(const k of z.slots.filter(k=>k.seatId))assert.ok(h.includes('station-seat">'+E(ctx.P(k.seatId).name)));
  }
  const h=ctx.publicBoard(),t=g.board.lastTribute;
  if(!t)assert.doesNotMatch(h,/contest-card/);
  else{
   assert.equal(count(h,/class="contest-card"/g),t.contests.length);
   for(const c of t.contests)for(const k of c.candidates){assert.ok(h.includes('总战力 '+k.power+' · 骰 '+k.roll));if(k.won){assert.ok(h.includes(E(ctx.P(k.seatId).name)+' · 胜出'));done=true}}
  }
  const cmd=cricket.bot({view:g,choices,rng});st=cricket.apply(st,id,cmd,rng);
 }
 assert.ok(done);
});

test('Skull King mobile live-table auxiliary targets retain touch minimum and wrap',()=>{
 const s=read('games/skull-king/public/style.css'),m=s.slice(s.lastIndexOf('/* Mobile live-table auxiliary actions'));
 assert.match(m,/@media\(max-width:650px\)/);
 assert.match(m,/\.context \.btns\{max-width:100%;min-width:0;flex-wrap:wrap\}/);
 const rule=m.match(/\.context \.btns button[^{}]+\{([^{}]+)\}/);
 assert.ok(rule);
 for(const name of ['copy-code','rules','guide-on','guide-off'])assert.ok(rule[0].includes('data-do="'+name+'"'));
 assert.match(rule[1],/min-width:44px/);assert.match(rule[1],/min-height:44px/);
 assert.match(rule[1],/overflow-wrap:anywhere/);
 assert.match(m,/\.table-coach>div\{min-width:0;overflow-wrap:anywhere\}/);
});
