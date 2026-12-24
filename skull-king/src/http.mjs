import { createRoom, addPlayer, applyAction, project } from './engine.mjs';

const TTL=7*24*3600;
const CODECHARS='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const keyPattern=/^[A-HJ-NP-Z2-9]{6}$/;
const now=()=>Math.floor(Date.now()/1000);
const makeCode=()=>Array.from(crypto.getRandomValues(new Uint8Array(6)),n=>CODECHARS[n % CODECHARS.length]).join('');
const makeSeat=()=>crypto.randomUUID();
const makeToken=()=>crypto.randomUUID().replaceAll('-','')+crypto.randomUUID().replaceAll('-','');
const problem=(code,message,status)=>Object.assign(new Error(message),{code,status});
const stale=()=>problem('STALE_VERSION','牌桌已有新动作，请更新后再操作。',409);
const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{'content-type':'application/json; charset=utf-8','cache-control':'no-store','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}});
async function bodyOf(req){
  if(!(req.headers.get('content-type')||'').toLowerCase().startsWith('application/json'))throw problem('EXPECT_JSON','请以 JSON 提交操作。',415);
  if(Number(req.headers.get('content-length'))>4096)throw problem('BODY_TOO_LARGE','提交内容太长。',413);
  if(!req.body)throw problem('BAD_JSON','未收到操作内容。',400);
  const r=req.body.getReader(),buf=[];let total=0;
  for(;;){const x=await r.read();if(x.done)break;total+=x.value.byteLength;if(total>4096){await r.cancel();throw problem('BODY_TOO_LARGE','提交内容太长。',413)}buf.push(x.value)}
  let body;try{body=JSON.parse(await new Blob(buf).text())}catch{throw problem('BAD_JSON','无法读取提交内容。',400)}
  if(!body||typeof body!=='object'||Array.isArray(body))throw problem('BAD_JSON','操作格式不正确。',400);return body;
}
function nameOf(x){if(typeof x!=='string'||!x.trim()||Array.from(x.trim()).length>16||/[\u0000-\u001f\u007f]/u.test(x))throw problem('BAD_NAME','昵称请输入 1 到 16 个可见字符。',400);return x.trim()}
function viewOf(room,seat){return {...project(room,seat),version:room.version,code:room.code}}
async function seatKey(token){const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(token));return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')}
async function credential(req,seats){const match=/^Bearer ([a-f0-9]{64})$/i.exec(req.headers.get('authorization')||'');const id=match&&seats[await seatKey(match[1])];if(!id)throw problem('SEAT_DENIED','无法验证本机席位，请使用原浏览器返回。',401);return id}
export async function api(request,store){
  try{
    const url=new URL(request.url), path=url.pathname, verb=request.method;
    if(path==='/api/health'&&verb==='GET')return json({ok:true});
    // HTTPS reverse proxies may present a different scheme/host internally. Browser-controlled
    // Fetch Metadata and JSON-only non-CORS routes keep cross-site write requests out.
    if(verb==='POST'&&request.headers.has('origin')) {
      let originHost='';try{originHost=new URL(request.headers.get('origin')).host}catch{}
      const relation=request.headers.get('sec-fetch-site');
      if(relation==='cross-site'||(relation!=='same-origin'&&originHost!==url.host))throw problem('ORIGIN_DENIED','请在当前游戏页面提交操作。',403);
    }
    if(verb==='POST'&&path==='/api/rooms'){
      const b=await bodyOf(request),name=nameOf(b.name),id=makeSeat(),token=makeToken(),seats={[await seatKey(token)]:id};
      // Join codes do not authenticate a seat. Seven-day inactivity expiry also clears abandoned tables.
      await store.sweep(now()-TTL);
      for(let n=0;n<5;n++){
        const code=makeCode(),room=createRoom({code,ownerId:id,name}),rec={code,version:room.version,snapshot:room,seats,updated_at:now()};
        if(await store.insert(rec))return json({code,seatId:id,token,view:viewOf(room,id)},201);
      }
      throw problem('ROOM_BUSY','暂时未分配到房间号，请重试。',503)
    }
    const match=/^\/api\/rooms\/([A-Z0-9]{6})(?:\/(join|actions))?$/i.exec(path);
    if(!match)throw problem('NOT_FOUND','未找到此接口。',404);
    const code=match[1].toUpperCase(),op=match[2]||'read';
    if(!keyPattern.test(code))throw problem('NO_ROOM','没有找到该房间，或房间已过期。',404);
    if((op==='read'&&verb!=='GET')||(op!=='read'&&verb!=='POST'))throw problem('METHOD','不支持这个操作方式。',405);
    const current=await store.get(code);
    if(!current||current.updated_at<now()-TTL)throw problem('NO_ROOM','没有找到该房间，或房间已过期。',404);
    let {snapshot:room,seats}=current;
    if(op==='read'){const id=await credential(request,seats);return json({view:viewOf(room,id)})}
    const body=await bodyOf(request);
    if(op==='join'){
      const name=nameOf(body.name),id=makeSeat(),token=makeToken();room=addPlayer(room,{id,name});seats={...seats,[await seatKey(token)]:id};
      if(!await store.replace({code,version:room.version,snapshot:room,seats,updated_at:now()},current.version))throw stale();
      return json({code,seatId:id,token,view:viewOf(room,id)},201)
    }
    const id=await credential(request,seats);
    if(body.version!==undefined&&(!Number.isSafeInteger(body.version)||body.version!==current.version))throw stale();
    if(!body.action||typeof body.action!=='object'||Array.isArray(body.action))throw problem('BAD_ACTION','操作格式不正确。',400);
    room=applyAction(room,id,body.action);
    if(!await store.replace({code,version:room.version,snapshot:room,seats,updated_at:now()},current.version))throw stale();
    return json({view:viewOf(room,id)})
  }catch(e){const expected=Number.isInteger(e?.status)&&e.status>=400&&e.status<600;
    if(!expected)console.error('[room-api]',e?.name||'Error',String(e?.message||'').slice(0,150));
    return json({error:{code:expected?String(e.code||'BAD_ACTION'):'INTERNAL',message:expected?e.message:'牌桌暂时无法连接，请稍后重试。'}},expected?e.status:500)}
}
