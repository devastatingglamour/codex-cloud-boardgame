'use strict';
(()=>{
const $=s=>document.querySelector(s),main=$('#main'),sheet=$('#sheet'),G=window.SKGfx;
// Quiet by default. This common preference is independent of room/seat credentials.
const haptic=(()=>{
 if(typeof navigator==='undefined'||typeof navigator.vibrate!=='function'||!(navigator.maxTouchPoints>0||'ontouchstart'in window))return ()=>{};
 const key='kingdom.vibrate.v1',nav=document.querySelector('.kingdom-trail');
 if(!nav||typeof document.createElement!=='function')return ()=>{};
 let enabled=false;
 try{enabled=localStorage.getItem(key)==='1'}catch{}
 const button=document.createElement('button');button.type='button';button.className='kingdom-haptic';
 button.setAttribute('aria-label','震动反馈');button.title='确认有效行动和进入新轮次时轻震；设备或浏览器不允许时不会震动。';
 const sync=()=>{button.setAttribute('aria-pressed',String(enabled));button.textContent='震动：'+(enabled?'开':'关')};
 sync();nav.append(button);
 button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'1':'0')}catch{}sync()});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){enabled=e.newValue==='1';sync()}});
 return settlement=>{if(!enabled||document.hidden||navigator.userActivation?.hasBeenActive===false)return;try{navigator.vibrate(settlement?[20,35,20]:18)}catch{}};
})();
// Opt-in playback of the two local CC0, non-musical click recordings only.
const gameSound=(()=>{
 if(typeof Audio!=='function'||typeof document.createElement!=='function')return ()=>{};
 const nav=document.querySelector('.kingdom-trail');if(!nav)return ()=>{};
 let enabled=false,current=null,clips=null;
 try{if(!new Audio().canPlayType('audio/wav'))return ()=>{};enabled=localStorage.getItem('kingdom.sound.v1')==='1'}catch{return ()=>{}}
 const key='kingdom.sound.v1',button=document.createElement('button');button.type='button';button.className='kingdom-sound';button.setAttribute('aria-label','游戏音效');button.title='仅在确认有效操作时播放短音效，不播放背景音乐。';
 const quiet=()=>{try{current?.pause()}catch{}current=null};
 const sync=()=>{button.setAttribute('aria-pressed',String(enabled));button.textContent='音效：'+(enabled?'开':'关');if(!enabled)quiet()};
 sync();nav.append(button);
 button.addEventListener('click',()=>{enabled=!enabled;try{localStorage.setItem(key,enabled?'1':'0')}catch{}sync()});
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){enabled=e.newValue==='1';sync()}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden)quiet()});
 return settlement=>{if(!enabled||document.hidden||globalThis.navigator?.userActivation?.hasBeenActive===false)return;try{
   if(!clips){clips=['/sfx/click_003.wav','/sfx/click_001.wav'].map(src=>{const a=new Audio(src);a.preload='auto';a.volume=.32;return a})}
   quiet();current=clips[settlement?1:0];current.currentTime=0;const p=current.play();p?.catch(()=>{});
 }catch{}};
})();
function hapticChange(previous,next,source){if(source!=='local'||!previous||!next||previous.code!==next.code||next.version<=previous.version)return;const settled=next.round>previous.round||next.phase!==previous.phase&&['roundEnd','finished'].includes(next.phase);haptic(settled);gameSound(settled)}
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const read=k=>{try{return localStorage.getItem('goldtide.'+k)||''}catch{return ''}},save=(k,v)=>{try{localStorage.setItem('goldtide.'+k,v)}catch{}};
const suits={green:['绿鹦鹉','♧'],yellow:['黄宝箱','✦'],purple:['紫藏宝图','◇'],black:['黑色海盗旗','⚑']},faces={king:['骷髅王','♛'],pirate:['海盗','⚔'],mermaid:['美人鱼','≈'],tigress:['母老虎','✧'],escape:['白旗','↝']};
const sign=n=>Number(n)>0?'+'+n:String(n??0);
const phaseName={lobby:'等候入座',bidding:'秘密下注',playing:'出牌中',roundEnd:'本轮结算',finished:'全局结算'};
let mode='home',formTab='create',formCode='',game=null,cred=null,busy=false,fetching=false,epoch=0,bidChoice=null,selected=null,tigerMode=null,bots=null,netFail=false,inlineErr='',tut=0,tf='',coachOn=false,toastT,actT;
function getSaved(code){try{let c=JSON.parse(read('seat.'+code));return c?.code===code&&c?.token?c:null}catch{return null}}
function urlFor(code){const u=new URL(location.href);u.search='';u.hash='';if(code)u.searchParams.set('room',code);return u}
function currentRoom(){return new URL(location.href).searchParams.get('room')?.toUpperCase().trim()||''}
function pname(id){return game?.players?.find(p=>p.id===id)?.name||'未知席位'}
function cardName(c,m){if(!c)return '';if(c.type==='number')return (suits[c.suit]?.[0]||'数字牌')+' '+c.rank;return (faces[c.type]?.[0]||'特殊牌')+(c.type==='tigress'&&m?' · '+(m==='pirate'?'海盗':'白旗'):'')}
function card(c,m){const n=c.type==='number'?suits[c.suit]||['数字','•']:faces[c.type]||['特殊','✦'];return '<span class="card t-'+esc(c.type)+' c-'+esc(c.suit||'special')+'"><span class="pip">'+esc(c.type==='number'?(c.rank+' '+n[1]):n[1])+'</span>'+G.emblem(c.type,c.suit)+'<span class="cname">'+esc(c.type==='tigress'&&m?(m==='pirate'?'虎 · 海盗':'虎 · 白旗'):n[0])+'</span></span>'}
function notice(msg){$('#notice').textContent=msg;clearTimeout(toastT);toastT=setTimeout(()=>$('#notice').textContent='',4500)}
function err(s){inlineErr=s||'';let el=$('#action-error');if(el)el.innerHTML=inlineErr?'<div role="alert" class="errorinline">'+esc(inlineErr)+'</div>':'';else if(inlineErr)notice(inlineErr)}
function setBusy(b){busy=b;document.body.classList.toggle('is-busy',b);for(const el of document.querySelectorAll('[data-busy]'))el.setAttribute('aria-busy',b?'true':'false')}
function errorEl(){return '<div id="action-error">'+(inlineErr?'<div role="alert" class="errorinline">'+esc(inlineErr)+'</div>':'')+'</div>'}
function btn(d,t,cl='dark',more=''){return '<button type="button" class="btn '+cl+'" data-do="'+d+'" '+more+'>'+t+'</button>'}
function playerType(p){return p.ghost?'幽灵':p.bot?'电脑':p.id===game?.me?'你':'真人'}
function hero(){return '<section class="hero"><div class="hero-copy"><div class="eyebrow">SKULL KING / CARD GAME</div><h1>骷髅王</h1><p>下注预测自己能吃几墩，才是制胜的本事。</p><div class="hero-meta"><span>2–8 席</span><span>10 轮航程</span><span>经典计分</span></div><div class="btns">'+btn('practice','跟机器人试玩 10 轮 <span aria-hidden="true">→</span>','gold','data-busy')+btn('tutorial','新手引导：先试一墩','ghost')+'</div></div><div class="hero-deck" aria-hidden="true">'+card({type:'mermaid'})+card({type:'tigress'})+card({type:'king'})+'</div></section>'}
function home(){
 const last=read('last'),resume=last&&getSaved(last);return (resume?'<div class="resume-bar"><span>已保存座位 · '+esc(last)+'</span>'+btn('resume','回到牌桌','small','data-busy')+'</div>':'')+hero()+
 '<div class="lobby-grid"><section class="panel" id="room-form"><div class="kicker">01 / FRIENDS TABLE</div><h2>和朋友上桌</h2><p>开一张私人牌桌，把房间码发给同伴。</p><div class="tabs" aria-label="入桌方式"><button class="tab" data-do="tab-create" aria-pressed="'+(formTab==='create')+'">好友开桌</button><button class="tab" data-do="tab-join" aria-pressed="'+(formTab==='join')+'">凭码入桌</button></div><form id="entry" class="entry-form"><label class="field">你的昵称<input maxlength="16" type="text" autocomplete="nickname" id="nickname" placeholder="例如：蓝帆" value="'+esc(read('name'))+'"></label>'+
 (formTab==='join'?'<label class="field">房间码<input class="code" id="roomcode" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="12" placeholder="输入房间码" value="'+esc(formCode)+'" required></label>':'')+'<button type="submit" class="btn dark" data-busy>'+ (formTab==='create'?'创建房间':'加入房间')+' <span aria-hidden="true">→</span></button></form>'+errorEl()+'<p class="formhint fineprint">免注册 · 请用同一浏览器返回原座位。</p></section><section class="panel"><div class="kicker">02 / HOW TO PLAY</div><h2>第一次出海？</h2><ol class="steps compact"><li><span class="number-tag">01</span><div><strong>先下注</strong><p>看手牌，预测本轮能吃几墩。</p></div></li><li><span class="number-tag">02</span><div><strong>再出牌</strong><p>每人各出一张，决出吃墩者。</p></div></li><li><span class="number-tag">03</span><div><strong>对下注</strong><p>猜准拿分，不是吃墩越多越好。</p></div></li></ol><button class="linkbtn" data-do="rules">翻开规则手册 →</button></section></div>'}
function copyCodeBtns(){return '<div class="btns">'+btn('copy-code','复制房间码','small')+btn('copy-link','复制邀请链接','small')+'</div>'}
function popName(p){return esc(p.name)+(p.id===game.me?'（你）':'')}
function waiting(){const seats=game.players.length,owner=game.me===game.ownerId;const b=Math.min(8-seats,Math.max(0,bots??(seats<2?1:0)));return '<div class="context"><div><span class="kicker">CREW ASSEMBLY</span><h1>等候入座</h1></div>'+btn('home','返回大厅','small')+'</div><div class="wait-layout"><section class="panel"><div class="section-head"><h2>你的牌桌</h2><span class="badge">'+seats+' / 8 席</span></div><p class="spacer">房间码 <strong class="code-pill">'+esc(game.code)+'</strong></p><ul class="seats-list">'+game.players.map((p,i)=>'<li><span class="seatname"><span class="avatar">'+(i+1)+'</span>'+popName(p)+'</span><span class="badge">'+(p.id===game.ownerId?'房主':playerType(p))+'</span></li>').join('')+'</ul>'+copyCodeBtns()+'</section><section class="panel"><div class="kicker">SET SAIL</div><h2>准备开局</h2><p>'+ (owner?'好友到齐后直接开局，也可以让电脑坐上空位。':'等房主开始。趁现在试打一墩，返回时座位还在。')+'</p>'+
 (owner?'<label class="field spacer">加入电脑玩家<select id="bot-count">'+Array.from({length:9-seats},(_,i)=>'<option value="'+i+'" '+(i===b?'selected':'')+'>'+i+' 名</option>').join('')+'</select></label><div class="spacer">'+btn('start','开始对局','dark','data-busy '+(seats+b<2?'disabled':''))+'</div>':'<div class="spacer">'+btn('tutorial','试打一墩','')+'</div>')+
 '<p class="spacer fineprint">2 席时加入不计分的灰胡子幽灵手；3–8 席正常对战。开局后不能再加人。</p>'+errorEl()+'</section></div>'}
function suitHint(){const n=game.leadSuit&&suits[game.leadSuit]?.[0];if(!game.trick?.length)return '你引牌时，可以选择任何一张手牌。';if(!n)return '尚无固定引牌花色；以手牌旁的可出提示为准。';return '引牌花色：'+n+'。有同色数字牌就要跟花色；也可改出特殊牌。'}
function playSet(plays,winnerId=null){return (plays||[]).map(x=>{const won=winnerId!==null&&x.playerId===winnerId;return '<div class="played'+(won?' winner-play':'')+'" aria-label="'+esc(pname(x.playerId)+'：'+cardName(x.card,x.mode)+(won?' · 吃墩者':''))+'">'+card(x.card,x.mode)+'<span class="played-name">'+esc(pname(x.playerId))+'</span>'+(won?'<span class="winner-tag">吃墩者</span>':'')+'</div>'}).join('')}
function lastTrick(){let t=game.lastTrick;if(!t)return '';return '<details class="last-trick" id="last-trick"><summary>上一墩：'+esc(pname(t.winnerId))+' 吃墩 · 查看判定</summary><p>第 '+esc(t.round||game.round)+' 轮 · 第 '+esc(t.number)+' 墩。'+esc(t.reason)+(t.bonus?' · 暂记奖励 '+sign(t.bonus):'')+'</p><div class="trick-field">'+playSet(t.plays,t.winnerId)+'</div></details>'}
function felt(){let g=game;
 return '<section class="felt" aria-label="本轮牌桌"><div class="felt-status"><span>本轮 '+esc(g.handSize)+' 张</span><span>'+(g.phase==='playing'?'第 '+esc(g.trickNumber)+' 墩'+(g.trick?.length?' · '+esc(pname(g.trick[0].playerId))+' 引牌':''):g.phase==='bidding'?'下注对其他席位保密':'本轮结束')+'</span></div><div class="seat-grid" style="--crew-cols:'+Math.min(4,g.players.length)+';--crew-phone-cols:'+Math.min(3,g.players.length)+'">'+g.players.map((p,i)=>'<div class="seat '+(p.id===g.turnId&&g.phase==='playing'?'active ':'')+(p.id===g.me?'me':'')+'"><span class="crew-badge" aria-hidden="true">'+(G.crew?.(i,p.ghost)||'')+'</span><span class="seat-who">'+esc(p.name)+(p.id===g.me?' · 你':p.ghost?' · 幽灵':p.bot?' · 电脑':'')+'</span><span class="seat-detail">'+(p.ghost?'不下注／不计分':g.phase==='bidding'?(p.bidLocked?'已下注':'未下注'):'下注 '+esc(p.bid??'—')+' · 已吃 '+esc(p.won))+'</span>'+(!p.ghost?'<span class="seat-ledger">累计 '+esc(p.score??0)+' 分</span>':'')+'</div>').join('')+'</div><div class="trick-field">'+(g.trick?.length?playSet(g.trick):'<div class="field-empty">'+G.compass()+'<p>'+(g.phase==='bidding'?'各席正在秘密下注':g.phase==='playing'?'新的一墩 · '+esc(pname(g.turnId))+' 引牌':'本轮已收牌')+'</p></div>')+'</div>'+lastTrick()+'</section>'}
function hand(){const g=game,legal=new Set(g.legalCardIds||[]),mine=g.turnId===g.me&&g.phase==='playing';return '<section class="panel"><div class="section-head"><h2>你的手牌</h2><span class="swipehint">'+g.hand.length+' 张</span></div><div class="hand">'+g.hand.map(c=>{let allowed=mine&&legal.has(c.id),sel=c.id===selected;return '<button type="button" class="handcard '+(sel?'selected ':'')+(allowed?'available':'')+'" data-card="'+esc(c.id)+'" aria-disabled="'+(!allowed)+'" aria-pressed="'+sel+'" aria-label="'+esc(cardName(c))+(mine?allowed?'，可出':'，需跟花色':'，查看')+'">'+card(c)+'<span class="hand-tag">'+(mine?sel?'已选择':allowed?'可出':'需跟花色':'')+'</span></button>'}).join('')+'</div><p class="play-info">'+(mine?esc(suitHint()):g.phase==='bidding'?'先估一估哪些牌能吃墩，再下注。':'等待轮到你时，可出的牌会标出来。')+'</p></section>'}
function actionPanel(){const g=game,p=g.players.find(x=>x.id===g.me);let out='';
 if(g.phase==='bidding'&&!p.bidLocked){let max=g.handSize??g.round;out='<div class="kicker">YOUR BID</div><h2>下注：这轮能吃几墩？</h2><p>从 0 到 '+max+' 选择预测吃墩数，确认前可重新下注。全部下注锁定后才同时公开。</p><div class="bid-choices">'+Array.from({length:max+1},(_,i)=>'<button class="bidopt '+(bidChoice===i?'selected':'')+'" data-bid="'+i+'" aria-pressed="'+(bidChoice===i)+'">'+i+'</button>').join('')+'</div>'+btn('bid','确认下注 '+(bidChoice??'…')+' 墩','dark','data-busy '+(bidChoice===null?'disabled':''));}
 else if(g.phase==='bidding'){out='<div class="kicker">BID LOCKED</div><h2>你的下注已锁定</h2><p>你下注 '+esc(p.bid??'—')+' 墩。其他玩家下注后，牌桌会自动更新。</p>'}
 else if(g.turnId===g.me){let c=g.hand.find(c=>c.id===selected);out='<div class="kicker">YOUR TURN</div><h2>轮到你出牌</h2><p>'+(c?'已选：'+esc(cardName(c)):'从手牌中选一张标有「可出」的牌。')+'</p>'+ (c?.type==='tigress'?'<div><p>选择本墩身份：</p><button class="pick-mode" data-tiger="pirate" aria-pressed="'+(tigerMode==='pirate')+'">海盗</button><button class="pick-mode" data-tiger="escape" aria-pressed="'+(tigerMode==='escape')+'">白旗</button></div>':'')+btn('play','确认出牌','dark','data-busy '+(!c||(c.type==='tigress'&&!tigerMode)?'disabled':''))}
 else{out='<div class="kicker">ON DECK</div><h2>等 '+esc(pname(g.turnId))+' 出牌</h2><p>牌桌会自动更新。你可以查看上一墩或规则手册。</p>'}
 return '<section class="panel action-box">'+out+errorEl()+'</section>'}
function bill(h){if(!h)return '';return '<div class="scorewrap"><table class="score"><thead><tr><th scope="col">席位</th><th scope="col">下注 / 吃墩</th><th scope="col">基础</th><th scope="col">奖金</th><th scope="col">本轮得分</th><th scope="col">累计</th></tr></thead><tbody>'+h.results.map(r=>'<tr><th scope="row">'+esc(pname(r.id))+'</th><td>'+esc(r.bid)+' / '+esc(r.won)+'</td><td>'+sign(r.base)+'</td><td>'+sign(r.bonus)+'</td><td><b>'+sign(r.delta)+'</b></td><td>'+esc(r.total)+'</td></tr>').join('')+'</tbody></table></div>'}
function history(skip=false){let list=(game.history||[]).slice();if(skip)list.pop();if(!list.length)return '';return '<details class="panel round-history" id="score-history"><summary>已结束轮次 · '+list.length+' 轮得分</summary>'+list.reverse().map(h=>'<div class="spacer"><strong>第 '+h.round+' 轮</strong>'+bill(h)+'</div>').join('')+'</details>'}
function setCoach(value){coachOn=!!value;if(cred)save('guide.'+cred.code,coachOn?'1':'0')}
function soloTable(g){return !!g&&g.players.filter(p=>!p.bot&&!p.ghost).length===1&&g.players.some(p=>p.bot&&!p.ghost)}
function coach(g){
 if(!coachOn)return '';
 const mine=g.players.find(p=>p.id===g.me),last=g.history?.at(-1),account=last?.results.find(r=>r.id===g.me);
 let title,tip;
 if(g.phase==='bidding'){
   title=mine.bidLocked?'下注已提交':'先看手牌，再下注';
   tip=mine.bidLocked?'你下注 '+mine.bid+' 墩，等待其他人。全部锁定后才公开各自的下注。':'你有 '+g.handSize+' 张牌。下注预测这轮能吃几墩，选 0～'+g.handSize+'，再点「确认下注」。目标是预测准确，不是吃墩最多。';
 }else if(g.phase==='playing'){
   title=g.turnId===g.me?'轮到你：跟花色出牌':'先看别人怎么出';
   tip='本轮你下注 '+mine.bid+' 墩，已吃 '+mine.won+' 墩。'+(g.turnId===g.me?suitHint()+' 点标有「可出」的手牌，再确认；母老虎需先选身份。':'正在等 '+pname(g.turnId)+' 出牌。');
 }else if(g.phase==='roundEnd'||g.phase==='finished'){
   title=g.phase==='finished'?'十轮结束，核对总分':'对照下注，看本轮得分';
   tip=(account?'你下注 '+account.bid+' 墩，实际吃 '+account.won+' 墩，本轮 '+sign(account.delta)+' 分，累计 '+account.total+' 分。':'本轮得分已生成。')+(g.phase==='finished'?'总分最高者获胜；每轮的明细都可在下方展开。':'看完本轮得分，点「进入第 '+(g.round+1)+' 轮」继续。');
 }else{return ''}
 return '<aside class="table-coach" data-guide-phase="'+esc(g.phase)+'" aria-label="实战引导"><div><div class="kicker">实战引导 · 第 '+esc(g.round)+' 轮</div><strong>'+esc(title)+'</strong><p>'+esc(tip)+'</p></div>'+btn('guide-off','收起引导','small')+'</aside>'
}
function board(){const g=game,finished=g.phase==='finished',end=g.phase==='roundEnd'||finished;const top='<div class="context"><div><span class="kicker">THE PLAYING TABLE</span><div class="room-title"><h1>第 '+g.round+' <span class="text-muted">/ 10</span> 轮</h1><span class="badge">'+esc(phaseName[g.phase])+'</span></div><div class="voyage-progress" aria-hidden="true">'+Array.from({length:10},(_,i)=>'<i class="'+(i+1<g.round?'done':i+1===g.round?'current':'')+'"></i>').join('')+'</div></div><div class="btns">'+btn('copy-code','房间 '+esc(g.code),'small')+btn('rules','查规则','small')+(!coachOn?btn('guide-on','实战引导','small'):'')+'</div></div>';let res='';
 if(end){const h=g.history?.at(-1),winner=(g.winners||[]).map(pname).join('、');res='<div class="score-layout spacer"><section class="panel"><div class="kicker">ROUND LEDGER</div><h2>第 '+g.round+' 轮得分</h2>'+bill(h)+'<p class="spacer fineprint">奖励仅在下注预测准确时兑现，数字是本轮实际入账。</p></section><section class="panel">'+(finished?'<div class="kicker">FINAL STANDINGS</div><h2>'+(g.winners?.length>1?'并列冠军':'航程冠军')+'：'+esc(winner)+'</h2><ol class="ranklist">'+g.players.filter(p=>!p.ghost).slice().sort((a,b)=>b.score-a.score).map(p=>'<li><span>'+popName(p)+'</span><b>'+esc(p.score)+' 分</b></li>').join('')+'</ol>'+(soloTable(g)?btn('practice-again','再跟机器人打一局','dark','data-busy')+btn('new-table','返回大厅','small'):btn('new-table','再开一桌','dark')):'<div class="kicker">NEXT VOYAGE</div><h2>本轮已结算</h2><p>看完本轮得分即可开始下一轮，下一轮会重新发牌。</p><div class="spacer">'+btn('next','进入第 '+(g.round+1)+' 轮 →','dark','data-busy')+'</div>')+errorEl()+'</section></div>'}else res='<div class="board-bottom">'+hand()+actionPanel()+'</div>';
 return top+coach(g)+felt()+res+history(end)}
function rulesContent(){const row=(t,s,open=false)=>'<details class="rule-details" '+(open?'open':'')+'><summary>'+t+'</summary>'+s+'</details>';
return '<p>本桌参照 2022 年繁中新版的基础 70 张与经典计分，非官方改编。共 10 轮，2–8 席。下注仅为本轮预测吃墩数，不涉及真钱。</p>'+
row('一墩是什么？','<p>每个席位依次出一张，这一圈就是一墩。吃墩的人收走这些牌，并引牌开始下一墩。第 1～10 轮通常各拿 1～10 张手牌；8 席时第 9、10 轮仍各拿 8 张。全局累计分最高者获胜；本桌约定同分并列，不加赛。</p>',true)+
row('怎么跟花色，哪张更大？','<p>四种数字牌：绿鹦鹉、黄宝箱、紫藏宝图、黑色海盗旗（王牌），都是 1～14。引牌花色已定时，有该色数字牌就须跟花色，除非改出特殊牌；没有引牌花色可任选。</p><p>数字牌中黑色海盗旗最大。没有黑色海盗旗，就看引牌花色里谁的数字最大。角色先出时不强制跟花色；白旗（扬帆牌/Escape）先出则等待首张非白旗牌：数字牌确定引牌花色，角色让本墩自由。</p>')+
row('角色牌与特殊情况','<p>海盗胜美人鱼与数字；骷髅王胜海盗与数字。但王和美人鱼同墩时，最先出的美人鱼胜，哪怕还有海盗。多名同级角色同时最强，先出者吃墩。</p><p>母老虎出牌时声明按海盗或白旗结算。若全员白旗，第一张白旗吃墩。</p>')+
row('怎么计分？','<p>下注正数且准确：每墩 +20；下注不准确：每相差一墩 −10。下注 0 且吃 0 墩：每张本轮手牌 +10；下注 0 却吃墩：每张本轮手牌 −10。例：第四轮下注 0，实际 1，得 −40。</p><p>奖励全看吃墩者，且必须本轮下注准确才入账。每张非王牌花色的 14 +10、黑色海盗旗 14 +20；海盗捉每位美人鱼 +20、骷髅王捉每位海盗 +30、美人鱼捉王 +40。</p>')+
row('双人幽灵手与版本范围','<p>两席对局另设灰胡子幽灵手。灰胡子盲翻牌，不下注、不计分，却能吃墩；它不是补位的电脑玩家。电脑席则和真人一样下注、跟花色、参与排名。</p><p>未启用海怪、白鲸、战利品、海盗个人能力、Rascal 计分等可选扩展。本作非官方改编，采用原创美术，并非官方授权。</p><p><a href="https://www.grandpabecksgames.com/pages/skull-king" rel="noopener noreferrer" target="_blank">发行商规则与常见问题 ↗</a></p>');}
function modal(title,body,foot=''){sheet.innerHTML='<div class="modal-top"><div><span class="kicker">BLACK SAILS / FIELD GUIDE</span><h2 id="sheet-title">'+title+'</h2></div><button class="xbtn" data-do="close" aria-label="关闭">×</button></div><div class="sheet-body">'+body+'</div>'+foot;if(!sheet.open)sheet.showModal();}
function showRules(){tut=0;modal('船长规则手册',rulesContent(),'<div class="modal-foot">'+btn('tutorial','试打一墩','')+btn('close','返回','dark')+'</div>')}
function showTut(){const A=card({type:'number',suit:'green',rank:12}),B=card({type:'number',suit:'yellow',rank:4});let title='',body='';
if(tut===1){title='第一步：下注（预测吃墩数）';body='<p>教学示例：第 2 轮你有两张牌。绿 12 较强，黄 4 较小。我们先下注预测本轮能吃 <b>1 墩</b>。</p><div class="tut-felt">'+A+B+'</div><div class="bid-choices" aria-label="练习下注">'+[0,1,2].map(i=>'<button class="bidopt" data-tutbid="'+i+'">下注 '+i+' 墩</button>').join('')+'</div>'}
else if(tut===2){title='第二步：跟花色出牌';body='<p>上家先出<b>绿鹦鹉 8</b>。你手里有绿牌，点一张可以跟花色的牌。</p><div class="tut-felt"><button class="handcard" data-tutcard="green" aria-label="打出绿鹦鹉 12">'+A+'<span class="hand-tag">绿 12</span></button><button class="handcard" data-tutcard="yellow" aria-label="打出黄宝箱 4">'+B+'<span class="hand-tag">黄 4</span></button></div>'}
else{title='第三步：为什么吃墩？';body='<p>本墩依次出绿 8、你的绿 12、绿 3。没有黑色海盗旗或角色压过你，同花色比数字，<b>你吃了这一墩</b>。</p><div class="tut-felt">'+card({type:'number',suit:'green',rank:8})+A+card({type:'number',suit:'green',rank:3})+'</div><p>假设第 2 墩你输了，那么本轮实际吃 1 墩，刚好等于下注预测的 1 墩：<b>基础分 +20</b>，没有额外奖金。</p>'}
const inRoom=mode==='room'&&!!cred&&!!game;
const end=tut===3?(inRoom?btn('tutorial-return','返回原牌桌','dark'):btn('tutorial-practice','跟机器人打一局（10 轮）','dark','data-busy')+btn('close','留在大厅','small')):btn('close',inRoom?'跳过，返回原牌桌':'跳过引导','small');
modal(title,body+'<p class="tut-feedback" aria-live="polite">'+esc(tf)+'</p>','<div class="modal-foot"><span class="fineprint">互动示例 · '+tut+' / 3</span>'+end+'</div>')}
function render(){const openLast=$('#last-trick')?.open,openHistory=$('#score-history')?.open,flt=document.activeElement?.dataset||{},current=mode==='home'||!game;main.innerHTML=(netFail&&mode==='room'?'<div class="connection" role="status">暂时连不上牌桌，显示上次局面。正在自动重连… '+btn('refresh','立即重试','small')+'</div>':'')+(current?home():game.phase==='lobby'?waiting():board());if(openLast&&$('#last-trick'))$('#last-trick').open=true;if(openHistory&&$('#score-history'))$('#score-history').open=true;
if(!current&&flt.card!==undefined)main.querySelector('[data-card="'+CSS.escape(flt.card)+'"]')?.focus({preventScroll:true});if(!current&&flt.bid!==undefined)main.querySelector('[data-bid="'+CSS.escape(flt.bid)+'"]')?.focus({preventScroll:true});if(!current&&flt.tiger!==undefined)main.querySelector('[data-tiger="'+CSS.escape(flt.tiger)+'"]')?.focus({preventScroll:true});
$('#nav-home').setAttribute('aria-current',current?'page':'false');}
async function request(path,method='GET',body,token){const ctl=new AbortController,timer=setTimeout(()=>ctl.abort(),9000);let r;try{r=await fetch(new URL('./api/'+path,document.baseURI),{method,signal:ctl.signal,cache:'no-store',headers:{...(body?{'Content-Type':'application/json'}:{}),...(token?{Authorization:'Bearer '+token}:{})},...(body?{body:JSON.stringify(body)}:{})})}catch{throw Object.assign(Error('暂时连接不上牌桌，请检查网络后重试。'),{net:true})}finally{clearTimeout(timer)}let j;try{j=await r.json()}catch{throw Object.assign(Error('牌桌服务暂未就绪，请稍后重试。'),{net:true})}if(!r.ok)throw Object.assign(Error(j?.error?.message||'操作未成功，请重试。'),{status:r.status,code:j?.error?.code});return j}
function accept(v,force=false,feedback=null){if(!v)return;if(game?.code===v.code&&game.version>v.version)return;let changed=force||!game||v.code!==game.code||v.version!==game.version||netFail;if(!changed)return;let reset=!game||game.code!==v.code||game.phase!==v.phase||game.round!==v.round;const tell=reset||game?.turnId!==v.turnId;const previous=game;
game=v;netFail=false;if(reset){selected=null;tigerMode=null;bidChoice=null;inlineErr=''}if(selected&&!(v.legalCardIds||[]).includes(selected)){selected=null;tigerMode=null}render();hapticChange(previous,v,feedback);if(tell&&$('#sr-board'))$('#sr-board').textContent=v.phase==='lobby'?'已进入等候室':'第 '+v.round+' 轮，'+phaseName[v.phase]+(v.phase==='playing'?'，轮到'+(v.turnId===v.me?'你':pname(v.turnId))+'出牌':'')}
function enter(j){epoch++;cred={code:j.code,token:j.token,seatId:j.seatId};coachOn=read('guide.'+j.code)==='1';save('seat.'+j.code,JSON.stringify(cred));save('last',j.code);historyReplace(j.code);mode='room';inlineErr='';netFail=false;game=null;bots=null;accept(j.view,true);scrollTo(0,0)}
function historyReplace(code){window.history.replaceState(null,'',urlFor(code).href)}
function toHome(preset=''){epoch++;mode='home';game=null;cred=null;coachOn=false;netFail=false;inlineErr='';selected=null;formCode=preset;formTab=preset?'join':'create';historyReplace(preset);render();scrollTo(0,0)}
async function recover(c){if(!c)return;const my=++epoch;try{let j=await request('rooms/'+encodeURIComponent(c.code),'GET',null,c.token);if(my!==epoch)return;enter({...c,view:j.view})}catch(e){if(my!==epoch)return;toHome(c.code);if(e.status===404||e.status===403||e.status===401){save('seat.'+c.code,'');if(read('last')===c.code)save('last','');render()}err(e.message)}}
async function refresh(){if(!cred||mode!=='room'||fetching||busy)return;const c=cred,my=epoch;fetching=true;try{const j=await request('rooms/'+encodeURIComponent(c.code),'GET',null,c.token);if(my===epoch&&mode==='room')accept(j.view)}catch(e){if(my===epoch&&mode==='room'){if(!netFail){netFail=true;render()}if(!e.net)err(e.message)}}finally{fetching=false}}
async function action(a){if(!cred||busy)return;const c=cred,my=epoch;setBusy(true);err('');try{const j=await request('rooms/'+encodeURIComponent(c.code)+'/actions','POST',{action:a,version:game.version},c.token);if(my===epoch){accept(j.view,false,'local');if(a.type==='next')scrollTo(0,0)}}catch(e){if(my===epoch){if(e.status===409){try{let now=await request('rooms/'+encodeURIComponent(c.code),'GET',null,c.token);if(my===epoch)accept(now.view)}catch{}}err(e.message)}}finally{setBusy(false)}}
async function seat(practice=false){if(busy)return;let name=($('#nickname')?.value||read('name')||'').trim();if(!name)name=practice?'见习船长':'无名水手';save('name',name);let join=!practice&&formTab==='join',code=($('#roomcode')?.value||formCode||'').trim().toUpperCase();if(join&&!/^[A-HJ-NP-Z2-9]{6}$/.test(code)){err('请核对 6 位房间码；只含大写字母和 2–9，不含 I 或 O。');return}setBusy(true);err('');const my=epoch;try{if(join&&getSaved(code)){await recover(getSaved(code));return}let j=await request(join?'rooms/'+encodeURIComponent(code)+'/join':'rooms','POST',{name});if(my!==epoch)return;enter(j);if(practice){setCoach(true);let now=await request('rooms/'+encodeURIComponent(j.code)+'/actions','POST',{action:{type:'start',bots:2},version:j.view.version},j.token);if(cred?.code===j.code)accept(now.view)}}catch(e){if(my===epoch||cred&&mode==='room')err(e.message)}finally{setBusy(false)}}
async function copy(s){try{await navigator.clipboard.writeText(s);notice('已复制：'+s)}catch{modal('邀请朋友上桌','<p>复制下方内容，发给能访问同一服务的朋友。</p><label class="field">邀请信息<input id="copy-value" readonly value="'+esc(s)+'"></label>');$('#copy-value')?.select()}}
function dispatch(d){switch(d){
case 'home':toHome();break;case 'tab-join':case 'tab-create':formTab=d==='tab-join'?'join':'create';inlineErr='';render();if(formTab==='join')$('#roomcode')?.focus();break;
case 'tutorial-return':if(tut===3&&mode==='room'&&cred){sheet.close();setCoach(true);render()}break;
case 'tutorial-practice':if(tut===3&&mode==='home'&&!cred&&!busy){sheet.close();void seat(true)}break;
case 'practice':if(mode==='home')void seat(true);break;
case 'practice-again':if(!busy&&game?.phase==='finished'&&soloTable(game))void seat(true);break;
case 'guide-off':case 'guide-on':if(cred){setCoach(d==='guide-on');render()}break;
case 'resume':void recover(getSaved(read('last')));break;case 'rules':showRules();break;case 'tutorial':tut=1;tf='';showTut();break;case 'close':sheet.close();break;
case 'start':void action({type:'start',bots:Number($('#bot-count')?.value||0)});break;case 'bid':if(bidChoice!==null)void action({type:'bid',value:bidChoice});break;
case 'play':if(selected){const c=game.hand.find(c=>c.id===selected);if(c)void action({type:'play',cardId:c.id,...(c.type==='tigress'?{mode:tigerMode}:{})})}break;
case 'copy-code':if(game)void copy(game.code);break;case 'copy-link':if(game)void copy(urlFor(game.code).href);break;case 'next':void action({type:'next'});break;case 'refresh':void refresh();break;case 'new-table':toHome();$('#room-form')?.scrollIntoView();break;}}
document.addEventListener('click',e=>{let b=e.target.closest('button');if(!b||b.disabled)return;let d=b.dataset;if('tutbid'in d){if(d.tutbid==='1'){tut=2;tf=''}else tf='这次示例按下注 1 墩体验，实战可以自由预测。';showTut();return}if('tutcard'in d){if(d.tutcard==='green'){tut=3;tf=''}else tf='手里有引牌花色对应的绿牌，这张黄牌不能出。再选一次。';showTut();return}
if('card'in d&&game){let c=game.hand.find(x=>x.id===d.card);if(!c)return;if(!game.legalCardIds.includes(d.card)||game.turnId!==game.me||game.phase!=='playing'){notice(game.phase==='playing'&&game.turnId===game.me?suitHint():cardName(c));return}selected=selected===d.card?null:d.card;tigerMode=null;inlineErr='';render();return}
if('bid'in d){bidChoice=Number(d.bid);inlineErr='';render();return}if('tiger'in d){tigerMode=d.tiger;render();return}if(d.do)dispatch(d.do)});
document.addEventListener('input',e=>{if(e.target.id==='nickname')save('name',e.target.value);if(e.target.id==='roomcode')formCode=e.target.value});
document.addEventListener('change',e=>{if(e.target.id==='bot-count'){bots=Number(e.target.value);render()}});
document.addEventListener('submit',e=>{if(e.target.id==='entry'){e.preventDefault();void seat(false)}});
$('#brandmark').innerHTML=G.compass();sheet.addEventListener('click',e=>{if(e.target===sheet){const r=sheet.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)sheet.close()}});
const initial=currentRoom();if(initial){formTab='join';formCode=initial}render();if(initial&&getSaved(initial))void recover(getSaved(initial));
const schedule=()=>{clearTimeout(actT);actT=setTimeout(async()=>{await refresh();schedule()},document.hidden?5500:1150)};schedule();document.addEventListener('visibilitychange',()=>{schedule();if(!document.hidden)void refresh()});
})();
