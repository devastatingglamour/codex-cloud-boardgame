// Verify actual view-dependent visuals and protect the visibility boundaries.
// The case data, choices, game transitions, and scoring remain engine-owned.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as perspectives from '../games/expansion-rules/perspectives.mjs';
import * as chrono from '../games/expansion-rules/kronologic.mjs';
import * as pairs from '../games/expansion-rules/bomb-busters.mjs';
import * as song from '../games/expansion-rules/song-market.mjs';
const read=name=>readFileSync(new URL('../games/expansion-ui/'+name+'/table.mjs',import.meta.url),'utf8');
const section=(s,a,b)=>s.slice(s.indexOf(a),s.indexOf(b,s.indexOf(a)+a.length));
const E=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const count=(s,re)=>(s.match(re)||[]).length;
const seats=[{id:'A',name:'甲',bot:false},{id:'B',name:'乙',bot:false}];
let seed=6321;function rng(){seed=(1664525*seed+1013904223)>>>0;return seed/2**32}
const svg=()=>'<svg></svg>';
const act=(engine,s,a,seat=s.turnSeatId)=>engine.apply(s,seat,{id:a.id},rng);
const choose=(engine,s,kind,match=()=>true)=>engine.choices(s,s.turnSeatId).find(a=>a.kind===kind&&match(a));

test('Perspectives: real private dossier progress and public description only, no opponent full evidence art',()=>{
 const s=read('perspectives'),seen=[];
 const ctx={E,game:()=>ctx.V.game,choices:()=>ctx.V.choices,label:id=>seats.find(a=>a.id===id)?.name,kindName:{},folderArt:svg,evidenceArt:c=>{seen.push(c.id);return svg()},V:null};
 runInNewContext(section(s,'const optsForCard=','function detail(')+section(s,'function privateSection(','function currentQuestion('),ctx);
 let st=perspectives.setup({seats,options:{kind:'tutorial'},rng});
 let id=st.turnSeatId,own=perspectives.view(st,id),other=perspectives.view(st,id==='A'?'B':'A');ctx.V={me:id,game:own,choices:perspectives.choices(st,id)};
 let h=ctx.privateSection(),total=own.privateCards.reduce((n,c)=>n+c.observations.length,0);
 assert.equal(count(h,/evidence-seal/g),own.privateCards.length);assert.match(h,new RegExp('已描述 <b>0 / '+total));
 assert.deepEqual(seen,own.privateCards.map(c=>c.id));assert.ok(other.privateCards.every(c=>!seen.includes(c.id)));
 assert.doesNotMatch(ctx.sharedSection(),/evidence-plate|evidence-seal|public-seal/);
 let a=choose(perspectives,st,'share');assert.ok(a);st=act(perspectives,st,a,id);
 ctx.V={me:id,game:perspectives.view(st,id),choices:perspectives.choices(st,id)};
 assert.match(ctx.privateSection(),new RegExp('已描述 <b>1 / '+total));
 seen.length=0;h=ctx.sharedSection();assert.equal(count(h,/public-seal/g),1);assert.ok(h.includes(E(ctx.V.game.shared[0].text)));assert.equal(seen.length,0);
});

test('Kronologic: adjacency highlight and query count use only public history; private clues stay separate',()=>{
 const s=read('kronologic'),ctx={E,G:()=>ctx.V.game,choices:()=>ctx.V.choices,lname:id=>ctx.V.game.locations.find(x=>x.id===id)?.name,pname:id=>ctx.V.game.people.find(x=>x.id===id)?.name,tname:id=>ctx.V.game.times.find(x=>x.id===id)?.label,sname:id=>seats.find(x=>x.id===id)?.name,placeArt:svg,clockArt:svg,activePlace:'',V:null};
 runInNewContext(section(s,'const queryKind=','function showLocation(')+section(s,'function historySlips(','function players('),ctx);
 let st=chrono.setup({seats,options:{kind:'tutorial'},rng}),id=st.turnSeatId;
 ctx.V={game:chrono.view(st,id),choices:chrono.choices(st,id)};let h=ctx.mapPanel();
 assert.equal(count(h,/公开查问 0/g),6);assert.equal(count(h,/class="known selected-route"/g),0);
 let q=choose(chrono,st,'query-time');ctx.activePlace=q.locationId;
 let loc=ctx.V.game.locations.find(l=>l.id===q.locationId);h=ctx.mapPanel();assert.equal(count(h,/class="known selected-route"/g),loc.adjacent.length);
 st=act(chrono,st,q,id);ctx.V={game:chrono.view(st,id),choices:chrono.choices(st,id)};
 h=ctx.mapPanel();assert.equal(count(h,/公开查问 1/g),1);assert.equal(count(h,/公开查问 0/g),5);
 let privateText=ctx.V.game.privateClues[0].text;assert.ok(privateText);
 let hpublic=ctx.publicClues(),hprivate=ctx.privateClues();
 assert.match(hpublic,/class="count-slip"/);assert.ok(hpublic.includes('<b>'+ctx.V.game.publicClues[0].count+'</b>'));assert.doesNotMatch(hpublic,/private-clue-seal/);assert.ok(!hpublic.includes(E(privateText)));
 assert.match(hprivate,/private-clue-seal/);assert.ok(hprivate.includes(E(privateText)));assert.ok(!h.includes(E(privateText)));
});

test('Abstract matching game: actual pair segments and verified category marks; hidden tiles never supplied to art',()=>{
 const s=read('bomb-busters'),ctx={E,G:()=>ctx.V.game,V:null,markerArt:svg,cats:()=>ctx.V.game.mission.categories,catLabel:id=>ctx.V.game.mission.categories.find(c=>c.id===id)?.label||'未公开类别',sname:id=>seats.find(p=>p.id===id)?.name,getTile:(id,tid)=>ctx.V.game.players.find(p=>p.id===id)?.rack.find(t=>t.id===tid),source:'',matchChoice:()=>null,legalSource:()=>false,choices:()=>ctx.V.choices,MARK:{initial:'初始',hint:'信息',error:'错误',match:'配对'},tileArt:t=>{assert.equal(t.visible,true);return '<svg data-face="authorized"></svg>'},backArt:()=>'<svg data-face="back"></svg>'};
 runInNewContext(section(s,'const labelOf=','function rack(')+section(s,'function missionStatus(','function participants(')+section(s,'function lastMove(','// The room may advance'),ctx);
 let st=pairs.setup({seats,options:{kind:'tutorial'},rng});st=act(pairs,st,choose(pairs,st,'choose-mission',a=>a.missionId==='standard'));
 let changed=false;
 for(let i=0;i<200&&st.phase!=='finished';i++){
  let id=st.turnSeatId,g=pairs.view(st,id),cs=pairs.choices(st,id);ctx.V={me:id,status:'playing',game:g,choices:cs};
  let h=ctx.missionStatus(),v=ctx.pairOverview();
  assert.equal(count(h,/class="pair-segment(?: filled)?"/g),g.targetPairs);assert.equal(count(h,/class="pair-segment filled"/g),g.matches);
  assert.equal(count(v,/class="category-step filled"/g),g.matches*2);
  if(g.matches)changed=true;
  for(const p of g.players)for(const t of p.rack){const tile=ctx.tileButton(t,p);if(!t.visible){assert.match(tile,/data-face="back"/);assert.doesNotMatch(tile,/data-face="authorized"/)}}
  st=pairs.apply(st,id,pairs.bot({view:g,choices:cs,rng}),rng);
 }
 assert.ok(changed);
});

test('Song market: actual built-shop income and service ledger, no income before actual service',()=>{
 const s=read('song-market'),ctx={E,n:x=>Number(x)||0,sig:n=>Number(n)>0?'+'+n:String(Number(n)||0),silver:n=>n+' 银',TIER:{four:'四品',three:'三品',two:'二品',one:'一品'},G:()=>ctx.V.game,own:()=>ctx.V.game.players.find(p=>p.id===ctx.V.me),buildChoice:id=>ctx.V.choices.find(a=>a.kind==='build'&&a.plotId===id),guestChoice:id=>ctx.V.choices.find(a=>a.kind==='serve'&&a.guestId===id),sname:id=>seats.find(p=>p.id===id)?.name,art:()=>svg(),shopArt:svg,plotArt:svg,guestArt:svg,nameOfType:x=>x,V:null};
 runInNewContext(section(s,'function plotCard(','function street(')+section(s,'function guestCard(','function guests(')+section(s,'function incomeFlow(','function myReceipt('),ctx);
 let st=song.setup({seats,options:{kind:'tutorial'},rng});const id=st.turnSeatId;
 function view(){const g=song.view(st,id);ctx.V={me:id,game:g,choices:song.choices(st,id)};return g}
 view();let p=ctx.own().plots[0];
 assert.match(ctx.plotCard(p),/plot-seal empty/);assert.equal(ctx.receipt(null,'未招待'),'');
 st=act(song,st,choose(song,st,'buy-shop',a=>a.type==='teahouse'));view();p=ctx.own().plots[0];assert.match(ctx.plotCard(p),/plot-seal deed/);assert.doesNotMatch(ctx.plotCard(p),/收益基础/);
 st=act(song,st,choose(song,st,'build'));view();p=ctx.own().plots[0];assert.match(ctx.plotCard(p),/plot-seal open/);assert.ok(ctx.plotCard(p).includes('收益基础 +'+p.shop.visitIncome+' 银'));
 st=act(song,st,choose(song,st,'end-purchase'));st=act(song,st,choose(song,st,'skip-prepare'));view();
 const queue=ctx.V.game.guestQueue;for(const g of queue)assert.equal(count(ctx.guestCard(g),/<i>◉<\/i>/g),Math.min(3,g.waitingSilver));
 st=act(song,st,choose(song,st,'serve',a=>a.index===0));let r=view().ownLastService;assert.ok(r);
 const h=ctx.receipt(r,'我的账单');assert.ok(h.includes('共 '+r.grossIncome+' 银'));assert.ok(h.includes('结算前 <b>'+r.silverBefore));assert.ok(h.includes('结算后 <b>'+r.silverAfter));assert.ok(h.includes('净收入 '+ctx.sig(r.netIncome)));
 assert.equal(count(h,/class="income-bands"/g),1);
});
