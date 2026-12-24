// Authoritative room orchestration shared by Node and D1. Engines are private.
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const MAX_BODY=65536,MAX_CHOICES=3000,MAX_BOTS=64,MAX_RECEIPTS=128;
const noStore={'content-type':'application/json; charset=utf-8','cache-control':'no-store',
 'x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const json=(status,data)=>new Response(JSON.stringify(data),{status,headers:noStore});
class ApiError extends Error {constructor(status,code,message){super(message);this.status=status;this.code=code;}}
const fail=(status,code,message)=>{throw new ApiError(status,code,message);};
const invalid=()=>fail(400,'INVALID','请求内容不正确。');
const isObject=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const validId=x=>typeof x==='string'&&x.length>0&&x.length<=96&&/^[a-zA-Z0-9_:-]+$/.test(x);
const roomCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),b=>alphabet[b%alphabet.length]).join('');
const secret=()=>crypto.randomUUID()+crypto.randomUUID();
const seed=()=>crypto.getRandomValues(new Uint32Array(1))[0]||1;
const now=()=>Date.now();
const trimName=s=>{if(typeof s!=='string')invalid();const n=s.trim().replace(/[\u0000-\u001F\u007F]/g,'');if(!n||[...n].length>24)fail(400,'NAME','名字应为 1–24 个字符。');return n;};
async function digest(token) {
  const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));
  return Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join('');
}
async function readBody(req) {
  if(!/^application\/json(?:\s*;|$)/i.test(req.headers.get('content-type')||''))fail(415,'CONTENT_TYPE','请使用 JSON 请求。');
  const length=req.headers.get('content-length');if(length&&Number(length)>MAX_BODY)fail(413,'TOO_LARGE','请求过大。');
  if(!req.body)invalid();
  const reader=req.body.getReader(),decoder=new TextDecoder('utf-8',{fatal:true});let encoded='',size=0;
  try{
    for(;;){const {done,value}=await reader.read();if(done)break;
      size+=value.byteLength;if(size>MAX_BODY){await reader.cancel();fail(413,'TOO_LARGE','请求过大。');}
      encoded+=decoder.decode(value,{stream:true});
    }
    encoded+=decoder.decode();
    const data=JSON.parse(encoded);if(!isObject(data))invalid();
    const stack=[[data,0]];
    while(stack.length){const [v,depth]=stack.pop();if(depth>16)invalid();
      if(v!==null&&typeof v==='object')for(const value of Object.values(v))stack.push([value,depth+1]);}
    return data;
  }catch(e){if(e instanceof ApiError)throw e;invalid();}
  finally{reader.releaseLock();}
}
function checkOrigin(req) {
  const origin=req.headers.get('origin'),site=req.headers.get('sec-fetch-site');
  if(site==='cross-site')fail(403,'ORIGIN','请从当前牌桌页面进行操作。');
  if(origin){
    let u;try{u=new URL(origin);}catch{}
    if(!u||!['http:','https:'].includes(u.protocol)||u.origin!==origin||
       (u.origin!==new URL(req.url).origin&&site!=='same-origin'))fail(403,'ORIGIN','请从当前牌桌页面进行操作。');
  }
}
function rand(room) {
  // Persisted per-room PRNG state, initialized from secure server-side entropy.
  // A losing optimistic transaction cannot advance the stored PRNG.
  return ()=>{let x=room.random>>>0;x^=x<<13;x^=x>>>17;x^=x<<5;room.random=(x>>>0)||1;return (room.random>>>0)/4294967296;};
}
function clone(x) {return JSON.parse(JSON.stringify(x));}
function canonical(x) {
  if(x===null||typeof x!=='object')return JSON.stringify(x);
  if(Array.isArray(x))return '['+x.map(canonical).join(',')+']';
  return '{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canonical(x[k])).join(',')+'}';
}
function engineCheck(e){
  if(!e?.meta||!['setup','view','choices','apply','outcome'].every(k=>typeof e[k]==='function'))throw new Error('Incomplete expansion engine');
  const {slug,version,minSeats,maxSeats,defaultSeats}=e.meta;
  if(!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug)||typeof version!=='string'||
     ![minSeats,maxSeats,defaultSeats].every(Number.isInteger)||minSeats<1||maxSeats>12||minSeats>defaultSeats||defaultSeats>maxSeats)throw new Error('Invalid engine metadata');
}
function ensureVersion(room,engine){
  if(room.engineVersion!==engine.meta.version)fail(409,'VERSION','这间旧牌桌与当前规则版本不兼容。请保留原房间并新开一局。');
}
const publicSeats=room=>room.seats.map(({id,name,bot})=>({id,name,bot}));
async function identify(room,req){
  const h=req.headers.get('authorization')||'';
  if(!/^Bearer [a-f0-9-]{72}$/i.test(h))fail(403,'SEAT_REQUIRED','请用原来的入座浏览器打开房间。');
  const hash=await digest(h.slice(7)),s=room.seats.find(s=>!s.bot&&s.secretHash===hash);
  if(!s)fail(403,'SEAT_REQUIRED','没有这个房间的席位权限。');return s.id;
}
function gameOutcome(room,engine){return room.game===null?null:engine.outcome(room.game);}
function legal(room,engine,id){
  if(room.game===null||gameOutcome(room,engine)!==null)return [];
  const choices=engine.choices(room.game,id);
  if(!Array.isArray(choices)||choices.length>MAX_CHOICES)throw Error('Invalid choices');
  const ids=new Set();
  for(const c of choices){
    if(!isObject(c)||typeof c.id!=='string'||!c.id||c.id.length>300||typeof c.label!=='string'||(c.command!==undefined&&!isObject(c.command))||ids.has(c.id))throw Error('Invalid choice');
    ids.add(c.id);
  }
  return choices;
}
const commandOf=choice=>choice.command??{id:choice.id};
function findCommand(choices,command) {
  if(!isObject(command))return undefined;
  const normalized=canonical(command);if(normalized.length>8192)return undefined;
  return choices.find(c=>canonical(commandOf(c))===normalized);
}
function apply(room,engine,id,choice) {
  const state=engine.apply(room.game,id,clone(commandOf(choice)),rand(room));
  if(!isObject(state))throw Error('Invalid engine result');
  room.game=state;
}
function advanceBots(room,engine,max=MAX_BOTS){
  if(room.game===null)return false;
  for(let n=0;n<max;n++){
    const eligible=room.seats.filter(s=>s.bot).map(s=>({id:s.id,choices:legal(room,engine,s.id)})).find(s=>s.choices.length);
    if(!eligible)return false;
    const {id,choices}=eligible;
    const rng=rand(room);
    let chosen;
    if(typeof engine.bot==='function'){
      // Bot receives clones of its *own* view and choices, never the full game.
      try{chosen=findCommand(choices,engine.bot({view:clone(engine.view(room.game,id)),choices:clone(choices),rng}));}catch{}
    }
    // Safe fallback if a bot heuristic is unavailable or proposes an illegal action.
    apply(room,engine,id,chosen||choices[Math.floor(rng()*choices.length)]);
  }
  return room.seats.some(s=>s.bot&&legal(room,engine,s.id).length);
}
function start(room,engine,fillBots){
  if(room.game!==null)fail(409,'STARTED','这局已经开始。');
  if(fillBots){while(room.seats.length<room.capacity){const i=room.seats.length+1;room.seats.push({id:'s'+i,name:'练习搭档 '+i,bot:true});}}
  if(room.seats.length<engine.meta.minSeats)fail(409,'NOT_ENOUGH','人数未达到开局条件。');
  room.capacity=room.seats.length;
  room.game=engine.setup({seats:publicSeats(room),options:{kind:room.kind,capacity:room.capacity},rng:rand(room)});
  if(!isObject(room.game))throw Error('Invalid game setup');
  room.botsPending=advanceBots(room,engine);
}
function roomView(room,engine,id){
  const game=room.game===null?null:engine.view(room.game,id);
  const result=gameOutcome(room,engine);
  const choices=legal(room,engine,id);
  let tutorial=null;
  if(room.kind==='tutorial'&&game!==null){
    tutorial=engine.lesson?.(clone(game),clone(choices))??{title:result?'本局结算':'新手教学',text:choices.length?'查看当前可选操作，再确认行动。':'观察其他座位行动，然后继续。'};
  }
  return {slug:room.slug,engineVersion:room.engineVersion,code:room.code,rev:room.rev,me:id,host:room.host,kind:room.kind,capacity:room.capacity,
    status:game===null?'lobby':result===null?'playing':'finished',seats:publicSeats(room),
    game,choices,outcome:result,tutorial,botsPending:!!room.botsPending};
}
async function receipt(room,id,b,op){
  if(!Number.isSafeInteger(b.rev)||b.rev<1||!validId(b.commandId))invalid();
  const list=room.receipts[id]??[],key=b.commandId;
  const raw=canonical({op,rev:b.rev,command:b.command??null,fillBots:b.fillBots??null});
  if(raw.length>9000)invalid();
  const payload=await digest(raw);
  const prior=list.find(p=>p.key===key);
  if(prior){
    if(prior.payload!==payload)fail(409,'REQUEST_REUSED','此操作编号已用于另一条请求。');
    return true;
  }
  if(b.rev!==room.rev)fail(409,'STALE','牌局已变化，请刷新后重试。');
  room.receipts[id]=[...list.slice(1-MAX_RECEIPTS),{key,payload}];
  return false;
}
export function createRoomApi(engine,store,deps={}){
  engineCheck(engine);
  return async function handle(req){
    try{
      checkOrigin(req);
      const method=req.method,p=new URL(req.url).pathname;
      if(method==='GET'&&p==='/api/health')return json(200,{ok:true,slug:engine.meta.slug,version:engine.meta.version});
      if(method==='GET'&&p==='/api/info')return json(200,{game:engine.meta});
      if(method==='POST'&&p==='/api/rooms'){
        const b=await readBody(req),m=engine.meta,kind=b.kind??'friends',capacity=b.capacity??m.defaultSeats;
        if(!['friends','practice','tutorial'].includes(kind)||!Number.isInteger(capacity)||capacity<m.minSeats||capacity>m.maxSeats)invalid();
        const token=secret(),secretHash=await digest(token),name=trimName(b.name);
        for(let n=0;n<8;n++){
          const room={slug:m.slug,engineVersion:m.version,code:roomCode(),rev:1,random:(deps.seed??seed)()||1,kind,capacity,host:'s1',seats:[{id:'s1',name,bot:false,secretHash}],game:null,botsPending:false,receipts:{},updatedAt:now()};
          if(kind!=='friends')start(room,engine,true);
          const projected=roomView(room,engine,'s1');
          if(await store.create(room))return json(201,{token,view:projected});
        }
        fail(503,'FULL','暂时无法建立新房间。');
      }
      const path=/^\/api\/rooms\/([A-Z2-9]{6})(?:\/(state|join|start|action|tick))?$/.exec(p);
      if(!path)fail(404,'NOT_FOUND','没有找到牌桌。');
      const [,code,op]=path;
      if((method==='GET'&&op&&op!=='state')||(method==='POST'&&!['join','start','action','tick'].includes(op))||!['GET','POST'].includes(method))fail(405,'METHOD','这个请求方式不支持。');
      const b=method==='POST'?await readBody(req):null;
      for(let attempt=0;attempt<4;attempt++){
        const room=await store.get(code);if(!room||room.slug!==engine.meta.slug)fail(404,'NOT_FOUND','没有找到这个房间。');
        ensureVersion(room,engine);
        if(method==='GET')return json(200,{view:roomView(room,engine,await identify(room,req))});
        let id,token;
        if(op==='join'){
          if(room.kind!=='friends'||room.game!==null)fail(409,'STARTED','只可加入未开始的好友房。');
          if(room.seats.length>=room.capacity)fail(409,'FULL','这个房间已满。');
          id='s'+(room.seats.length+1);token=secret();
          room.seats.push({id,name:trimName(b.name),bot:false,secretHash:await digest(token)});
        }else{
          id=await identify(room,req);
          if(await receipt(room,id,b,op))return json(200,{view:roomView(room,engine,id)});
          if(op==='start'){
            if(id!==room.host)fail(403,'HOST','只有房主可以开局。');
            start(room,engine,b.fillBots===true);
          }else if(op==='action'){
            const choice=findCommand(legal(room,engine,id),b.command);
            if(!choice)fail(409,'ILLEGAL','当前不能执行这个动作，请重新查看牌桌。');
            // Never echo an engine exception or user-controlled payload.
            apply(room,engine,id,choice);room.botsPending=advanceBots(room,engine);
          }else if(op==='tick'){
            if(!room.botsPending)fail(409,'ILLEGAL','当前没有待执行的机器人动作。');
            room.botsPending=advanceBots(room,engine);
          }
        }
        const oldRev=room.rev;room.rev++;room.updatedAt=now();
        const response=roomView(room,engine,id); // validate projection before committing
        if(await store.cas(room,oldRev))return json(200,{...(token?{token}:{}),view:response});
      }
      fail(409,'STALE','牌局已变化，请刷新后重试。');
    }catch(e){
      if(e instanceof ApiError)return json(e.status,{error:{code:e.code,message:e.message}});
      // Internal failures must never disclose secret game state, stack, or request data.
      return json(500,{error:{code:'UNAVAILABLE',message:'暂时无法操作牌桌，请稍后重试。'}});
    }
  };
}
