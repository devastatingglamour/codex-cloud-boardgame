import {api} from '../src/http.mjs';
import {roomSql,fromRow,toInsert,toReplace} from '../src/sql.mjs';
// A small adapter, shared Fetch handler and pure rules for both deployment targets.
const storeFor=db=>({
 async get(c){return fromRow(await db.prepare(roomSql.get).bind(c).first())},
 async insert(r){return !!(await db.prepare(roomSql.insert).bind(...toInsert(r)).run()).meta.changes},
 async replace(r,v){return !!(await db.prepare(roomSql.replace).bind(...toReplace(r,v)).run()).meta.changes},
 async sweep(cutoff){return db.prepare(roomSql.sweep).bind(cutoff).run()}
});
export function workerFor(assets){return {async fetch(req,env){
 const path=new URL(req.url).pathname;
 if(path.startsWith('/api/'))return api(req,storeFor(env.DB));
 if(req.method!=='GET'&&req.method!=='HEAD')return new Response('Method not allowed',{status:405});
 const asset=Object.hasOwn(assets,path==='/index.html'?'/':path)&&assets[path==='/index.html'?'/':path];
 if(!asset)return new Response('Not found',{status:404});
 const body=req.method==='HEAD'?null:Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0));
 return new Response(body,{headers:{'content-type':asset[0],'cache-control':'no-cache','x-content-type-options':'nosniff','referrer-policy':'no-referrer'}})
}}}
