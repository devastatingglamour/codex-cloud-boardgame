import { games } from '../games/registry.mjs';
import { engines } from '../games/expansion-core/engines.mjs';
import { createRoomApi } from '../games/expansion-core/http.mjs';
import { d1Store as expansionStore } from '../games/expansion-core/store.mjs';
import { lobby } from '../public/lobby.mjs';
import { api as skullApi } from '../games/skull-king/src/http.mjs';
import { roomSql, fromRow, toInsert, toReplace } from '../games/skull-king/src/sql.mjs';
import { handleApi as citiesApi } from '../games/seven-cities/server/api.mjs';
import { d1Store } from '../games/seven-cities/ops/store.mjs';
import { guardApi } from '../games/seven-cities/ops/web.mjs';

// Only fixed, trusted application SQL is rewritten: table namespaces are never
// derived from request data. Keep each original API's persistence contract.
function namespace(db, table) {
 const session=db.withSession?db.withSession('first-primary'):db;
 return {prepare:statement=>session.prepare(statement.replace(/\brooms\b/g,table))};
}
function skullStore(db) {
 const store=namespace(db,'skull_rooms');
 return {get:async code=>fromRow(await store.prepare(roomSql.get).bind(code).first()),
 insert:async r=>(await store.prepare(roomSql.insert).bind(...toInsert(r)).run()).meta.changes===1,
 replace:async(r,v)=>(await store.prepare(roomSql.replace).bind(...toReplace(r,v)).run()).meta.changes===1,
 sweep:async cutoff=>store.prepare(roomSql.sweep).bind(cutoff).run()};
}
const safe={'x-content-type-options':'nosniff','referrer-policy':'no-referrer'};
const text=(message,status=200,extra={})=>new Response(message,{status,headers:{...safe,'cache-control':'no-store','content-type':'text/plain; charset=utf-8',...extra}});
const json=(message,status=200)=>Response.json(message,{status,headers:{...safe,'cache-control':'no-store'}});
export function createWorker(assets,version) {
 const map=new Map(games.map(g=>[g.slug,g]));
 return {async fetch(req,env) {
  try {
   const u=new URL(req.url),p=u.pathname;
   const match=/^\/play\/([a-z0-9-]+)(\/.*)?$/.exec(p),game=match&&map.get(match[1]);
   if(game&&!match[2])return text(null,308,{Location:game.mount+u.search});
   if(game&&match[2].startsWith('/api/')) {
    if(!env.DB)return json({error:{code:'STORAGE',message:'房间数据库尚未就绪。'}},503);
    u.pathname=match[2];
    const opts={method:req.method,headers:req.headers};
    if(!['GET','HEAD'].includes(req.method)){opts.body=req.body;opts.duplex='half'}
    const inner=new Request(u,opts);
    if(game.slug==='skull-king')return await skullApi(inner,skullStore(env.DB));
    if(game.slug==='seven-cities')return await guardApi(inner,citiesApi,d1Store(namespace(env.DB,'seven_rooms')));
    if(Object.hasOwn(engines,game.slug))return await createRoomApi(engines[game.slug],expansionStore(env.DB,game.slug))(inner);
    return text('Not found',404);
   }
   if(!['GET','HEAD'].includes(req.method))return text(null,405,{Allow:'GET, HEAD'});
   const head=req.method==='HEAD';
   if(p==='/'||p==='/index.html')return new Response(head?null:lobby(games,version),{headers:{...safe,'content-type':'text/html; charset=utf-8','cache-control':'no-cache'}});
   if(p==='/health'||p==='/api/health')return head?new Response(null,{headers:{...safe,'content-type':'application/json'}}):json({ok:true,version,games:games.length});
   if(p==='/api/games')return head?new Response(null,{headers:{...safe,'content-type':'application/json'}}):json({version,games});
   let key;try{key=decodeURIComponent(p);}catch{return text('Bad request',400)}
   if(key.includes('\\')||key.includes('\0')||key.split('/').some(x=>x.startsWith('.')))return text('Not found',404);
   if(game&&key===game.mount)key=game.mount+'index.html';
   const a=Object.hasOwn(assets,key)&&assets[key];
   if(!a)return text('Not found',404);
   const h={...safe,'content-type':a[0],'cache-control':'no-cache','etag':a[2]};
   if(req.headers.get('if-none-match')?.split(/,\s*/).includes(a[2]))return new Response(null,{status:304,headers:h});
   return new Response(head?null:Uint8Array.from(atob(a[1]),c=>c.charCodeAt(0)),{headers:{...h,'content-length':String(a[3])}});
  }catch(e){console.error('Kingdom request failed:',String(e?.message||'Unavailable').slice(0,100));return json({error:{code:'UNAVAILABLE',message:'牌桌暂时无法连接，请稍后重试。'}},500);}
 }};
}
