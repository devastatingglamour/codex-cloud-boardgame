// Shared Web Request/Response adapter. Room storage is injected by the Node/Worker host.
import * as classic from '../game/classic.mjs';
import * as duel from '../game/duel.mjs';
const engines={classic,duel}, alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789', bots=['青铜工匠','港口学者','月桂使者','琉璃商人','星图匠人','赤岩卫士'];
const plain=(status,obj)=>new Response(JSON.stringify(obj),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff'}});
const fail=(status,code,msg)=>{throw Object.assign(new Error(msg),{status,code});};
function code(){return Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%alphabet.length]).join('')}
function name(s){const n=String(s??'城主').trim().replace(/[\u0000-\u001F\u007F]/g,'');if(!n||[...n].length>24)fail(400,'NAME','名字应为 1–24 个字符。');return n}
function token(){return crypto.randomUUID()+crypto.randomUUID()}
function seat(room,id){return room.seats.find(s=>s.id===id)}
function identity(room,req){const h=req.headers.get('authorization')||'';if(!h.startsWith('Bearer '))fail(403,'SEAT_REQUIRED','请用原来入座的浏览器打开这间房。');const s=room.seats.find(s=>!s.bot&&s.token===h.slice(7));if(!s)fail(403,'SEAT_REQUIRED','座席凭证不属于这个房间。');return s}
function gameView(r,id){return engines[r.mode].project(r.game,id,r.kind==='tutorial'?(seat(r,id)?.lesson?.count||0):0)}
function roomView(r,id){
 const v=r.game?gameView(r,id):{age:0,step:0,seats:r.seats.map(s=>({id:s.id,name:s.name,bot:s.bot,coins:0,built:[],wonders:[],ready:false})),actions:[],hand:[],table:[],log:[],prompt:'等待房主开局'};
 v.code=r.code;v.me=id;v.host=r.host;v.capacity=r.capacity;v.mode=r.mode;v.kind=r.kind;v.status=r.game?(v.result?'finished':'playing'):'lobby';v.version=r.version;
 if(r.kind==='tutorial'){
  const p=seat(r,id).lesson??{count:0,status:'active',feedback:''}, total=3;
  const hint=v.meta?.tutorialHint||{}, actions=v.actions.filter(a=>a.enabled);
  let target=actions.find(a=>a.id===hint.targetActionId)||(p.count===0?actions.find(a=>a.kind==='build'&&a.cost>0):null)||actions.find(a=>a.kind===(p.count===1?'sell':'build'))||actions[0];
  let status=p.status; if(status==='active'&&p.count>=total)status='complete';else if(status==='active'&&v.result)status='ended';
  v.tutorial={status,step:Math.min(total,p.count+1),total,title:status==='complete'?'教学完成，继续你的城邦':status==='skipped'?'已跳过教学':status==='ended'?'本局结束，教程尚未完成':hint.title||['做出第一步选择','比较不同选项','独立完成一手'][p.count]||'独立操作',
    text:status==='ended'?'已结算的牌局不会自动完成教学。回到大厅可重新练习未完成的步骤。':status!=='active'?'继续在同一座城市自由练习。':hint.text||'点击高亮选项，看清费用和结果，再确认。',targetActionId:status==='active'?(target?.id||null):null,feedback:p.feedback||hint.feedback||''};
 }
 return v;
}
// All facts below come from the learner's public view, never the engine's private deck.
function newPublicLog(before,after) {
 const prev=before.log||[],next=after.log||[];
 for(let n=Math.min(prev.length,next.length);n>0;n--)if(prev.slice(-n).every((x,i)=>x===next[i]))return next.slice(n);
 return next;
}
function tutorialFeedback(mode,id,action,before,immediate,after){
 const b=before.seats.find(x=>x.id===id),m=immediate.seats.find(x=>x.id===id),f=after.seats.find(x=>x.id===id);
 const facts=[];
 const change=(x,y)=>(y-x>0?'+':'')+(y-x)+' 币（'+x+' → '+y+'）';
 if(mode==='duel'){
  // Actions such as selling have a direct result. Bot turns are a separate event.
  if(b&&m&&f){
   facts.push('本次行动'+(m.coins!==b.coins?'国库 '+change(b.coins,m.coins):'不改变金币（'+m.coins+' 币）'));
   if(m.coins!==f.coins){
    const events=newPublicLog(immediate,after).filter(s=>s.includes(f.name)&&/损失|失去|收取|获得|扣除|减少|缴纳|领取/.test(s)).slice(-2);
    facts.push('其他城主随后行动，国库 '+change(m.coins,f.coins)+(events.length?'：'+events.join('；').replace(/[。；]+$/,''):''));
   }
  }
  const hidden=new Set(before.table.filter(x=>!x.faceUp).map(x=>x.id));
  const opened=immediate.table.filter(x=>x.faceUp&&hidden.has(x.id)),ownIds=new Set(opened.map(x=>x.id));
  const subsequent=after.table.filter(x=>x.faceUp&&hidden.has(x.id)&&!ownIds.has(x.id));
  if(opened.length)facts.push('本次新翻开 '+opened.map(x=>'「'+(x.card?.name||'建筑')+'」').join('、'));
  if(subsequent.length)facts.push('随后新翻开 '+subsequent.map(x=>'「'+(x.card?.name||'建筑')+'」').join('、'));
 }else if(b&&f){
  // Multiplayer settles the entire hidden batch; don't call net trade income
  // a direct payment from one player. A locked hand is not settled yet.
  if(f.ready&&before.step===after.step&&before.age===after.age&&!after.result)facts.push('行动已暗选，等所有城主锁定后一起结算');
  else{
   facts.push('同轮结算后，国库 '+b.coins+' → '+f.coins+' 币');
   if((before.step!==after.step||before.age!==after.age)&&!after.result)facts.push('传牌完成，收到 '+after.hand.length+' 张手牌');
  }
 }
 const explanation=(mode==='classic'?action.preview||action.detail:action.detail||action.preview)||'';
 return [action.label,explanation.replace(/[。；]+$/,''),...facts].filter(Boolean).join('；')+'。';
}
function playBots(r){const e=engines[r.mode];let n=0;while(n++<260){let moved=false;for(const s of r.seats){if(!s.bot)continue;const a=e.botAction(r.game,s.id);if(a){e.act(r.game,s.id,a);moved=true;}}if(!moved)return}throw new Error('机器人未能停止。')}
function start(r,fill){if(r.game)fail(409,'STARTED','牌局已经开始。');if(!fill&&r.seats.length!==r.capacity)fail(409,'NEED_PLAYERS','还有空座，可等待好友或选择机器人补座。');
 while(r.seats.length<r.capacity){const i=r.seats.length;r.seats.push({id:'p'+i,name:bots[(i-1)%bots.length],bot:true});}
 r.game=engines[r.mode].createGame(r.seats.map(({id,name,bot})=>({id,name,bot})),{tutorial:r.kind==='tutorial'});playBots(r);
}
async function body(req){if(!/application\/json/i.test(req.headers.get('content-type')||''))fail(415,'JSON','请使用 JSON 请求。');const bytes=await req.text();if(bytes.length>4000)fail(413,'TOO_BIG','请求太长。');let b;try{b=JSON.parse(bytes)}catch{fail(400,'JSON','无法识别请求。')}if(!b||typeof b!=='object'||Array.isArray(b))fail(400,'JSON','请输入有效请求。');return b}
export async function handleApi(req,store){try{
 const u=new URL(req.url),p=u.pathname.replace(/\/$/,'');
 if(p==='/api/health'&&req.method==='GET')return plain(200,{ok:true});
 if(req.method!=='GET'&&req.method!=='POST')fail(405,'METHOD','不支持该请求方式。');
 if(req.method==='POST'){const origin=req.headers.get('origin');if(origin&&origin!==u.origin)fail(403,'ORIGIN','跨站操作未允许。');}
 if(req.method==='POST'&&p==='/api/rooms'){
  const b=await body(req),mode=b.mode,kind=b.kind??'friends';
  if(!['duel','classic'].includes(mode)||!['friends','practice','tutorial'].includes(kind))fail(400,'MODE','请选择有效模式与玩法。');
  const cap=b.capacity??(mode==='duel'?2:3);if(!Number.isInteger(cap)||(mode==='duel'?cap!==2:cap<3||cap>7))fail(400,'CAPACITY','对决限 2 席，多人版为 3–7 席。');
  const host={id:'p0',name:name(b.name),bot:false,token:token()},r={code:code(),host:host.id,version:1,mode,kind,capacity:cap,seats:[host],game:null,requests:{}};
  if(kind!=='friends')start(r,true);for(let i=0;i<5;i++){if(await store.create(r.code,r))return plain(201,{view:roomView(r,host.id),token:host.token});r.code=code();}fail(503,'BUSY','房间码暂时不可用，请再试。');
 }
 const m=/^\/api\/rooms\/([a-zA-Z0-9]{6})(?:\/(join|start|action))?$/.exec(p);if(!m)fail(404,'PATH','找不到这项服务。');const c=m[1].toUpperCase(),op=m[2];
 if((!op&&req.method!=='GET')||(op&&req.method!=='POST'))fail(405,'METHOD','请求方式不正确。');
 const b=req.method==='POST'?await body(req):{};
 for(let attempt=0;attempt<8;attempt++){
  const rec=await store.get(c);if(!rec)fail(404,'NO_ROOM','没有找到这间房，请核对房间码。');const r=structuredClone(rec.room);let actor;
  if(op==='join'){
    if(r.game)fail(409,'IN_PROGRESS','这局已经开始；已入座玩家请返回原来的浏览器。');if(r.seats.length>=r.capacity)fail(409,'FULL','席位已满。');
    actor={id:'p'+r.seats.length,name:name(b.name),bot:false,token:token()};r.seats.push(actor);
  }else{
    actor=identity(r,req);if(!op)return plain(200,{view:roomView(r,actor.id)});
    if(op==='start'){if(actor.id!==r.host)fail(403,'HOST','只有房主能够开局。');start(r,b.fillBots===true);}
    if(op==='action'){
      if(!r.game)fail(409,'LOBBY','还没开局。');if(typeof b.requestId!=='string'||!b.requestId.length||b.requestId.length>96||typeof b.actionId!=='string'||b.actionId.length>300||!Number.isInteger(b.version)||b.version<1||b.version>r.version)fail(400,'ACTION','动作信息不完整，刷新牌桌再试。');
      const seen=r.requests[actor.id]||[];const dup=seen.find(x=>x.k===b.requestId);if(dup){if(dup.a!==b.actionId)fail(409,'REQUEST_REUSED','操作编号已被其他操作使用。');return plain(200,{view:roomView(r,actor.id)});}
      if(b.version!==r.version&&r.mode!=='classic')fail(409,'CHANGED','局面已变化，请重新查看。');
      if(b.actionId==='tutorial:skip'&&r.kind==='tutorial'){actor.lesson={...actor.lesson,status:'skipped',count:actor.lesson?.count||0};}
      else {
        const before=roomView(r,actor.id), a=before.actions.find(x=>x.id===b.actionId&&x.enabled);
        if(!a)fail(409,'ILLEGAL','这个动作现在不能执行，请重新查看牌桌。');
        const lesson=actor.lesson||{count:0,status:'active',feedback:''};
        engines[r.mode].act(r.game,actor.id,b.actionId);
        const immediate=r.kind==='tutorial'&&lesson.status==='active'?engines[r.mode].project(r.game,actor.id,lesson.count):null;
        playBots(r);
        if(r.kind==='tutorial'&&lesson.status==='active'){
          const expected=before.tutorial?.targetActionId;
          // A learner may explore other legal moves, but merely opening/reading cannot advance a lesson.
          if(b.actionId===expected||!expected){lesson.count++;if(lesson.count>=3)lesson.status='complete';}
          const after=engines[r.mode].project(r.game,actor.id,lesson.count);
          lesson.feedback=tutorialFeedback(r.mode,actor.id,a,before,immediate,after);actor.lesson=lesson;
        }
      }
      r.requests[actor.id]=[...seen.slice(-95),{k:b.requestId,a:b.actionId}];
    }
  }
  r.version=rec.version+1;if(await store.cas(c,rec.version,r))return plain(200,{view:roomView(r,actor.id),...(op==='join'?{token:actor.token}:{})});
 }
 fail(409,'RETRY','同时有其他操作，请稍后再试。');
}catch(err){return plain(err.status||500,{error:{code:err.code||'SERVICE',message:err.status?err.message:'暂时未能更新牌桌。请刷新重试。'}});}}
