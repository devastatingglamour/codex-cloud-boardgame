import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import { mkdirSync, readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { realpath, readFile, stat } from 'node:fs/promises';
import { dirname, extname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { games } from './games/registry.mjs';
import { engines } from './games/expansion-core/engines.mjs';
import { createRoomApi } from './games/expansion-core/http.mjs';
import { openStore } from './games/expansion-core/node-store.mjs';
import { lobby } from './public/lobby.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const {version} = JSON.parse(readFileSync(new URL('./package.json', import.meta.url),'utf8'));
const types = {'.css':'text/css; charset=utf-8','.svg':'image/svg+xml','.html':'text/html; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon',
  '.woff2':'font/woff2','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif','.woff':'font/woff', '.wav':'audio/wav'};
const assets = new Set(['/kingdom.css','/crest.svg','/sfx/click_001.wav','/sfx/click_003.wav',...games.map(g=>g.art)]);
const headers = {'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'};
// The production entry point keeps durable databases. Explicit dev mode uses
// isolated, in-memory SQLite connections unless the operator supplies KINGDOM_DATA.
// This makes disposable preview environments usable without any filesystem writes.
const {values:args}=parseArgs({options:{
  dev:{type:'boolean'},host:{type:'string'},hostname:{type:'string'},port:{type:'string',short:'p'},strictPort:{type:'boolean'}
}});
const host=args.host||args.hostname||process.env.HOST||'127.0.0.1',port=Number(args.port??process.env.PORT??8787);
if(!Number.isInteger(port)||port<0||port>65535) throw RangeError('Invalid PORT');
const temporary=Boolean(args.dev&&!process.env.KINGDOM_DATA);
const data=temporary?null:resolve(process.env.KINGDOM_DATA||join(root,'data'));
if(data!==null)mkdirSync(data,{recursive:true});
if(temporary) console.log('Development stores use separate in-memory databases (not saved).');
const modules = new Map();
for (const game of games) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(game.slug) || game.mount!=='/play/'+game.slug+'/' || modules.has(game.slug)) throw Error('Invalid or duplicate game registration');
  if(Object.hasOwn(engines,game.slug)){
    const engine=engines[game.slug],store=openStore(temporary?':memory:':join(data,'expansion.sqlite'),game.slug);
    modules.set(game.slug,{handle:createRoomApi(engine,store),close:store.close,pub:await realpath(join(root,'games','expansion-ui',game.slug))});
  }else{
    if(!['skull-king','seven-cities'].includes(game.slug))throw Error('Missing game engine');
    const {openGame} = await import('./games/'+game.slug+'/mount.mjs');
    modules.set(game.slug, {...openGame(temporary?':memory:':join(data,game.slug+'.sqlite')),pub:await realpath(join(root,'games',game.slug,'public'))});
  }
}
const pub = await realpath(join(root,'public'));
const sharedPub=Object.keys(engines).length?await realpath(join(root,'games','expansion-ui','shared')).catch(()=>null):null;
function send(res, status, type, body, head=false, more={}) {
  res.writeHead(status,{...headers,'Cache-Control':'no-store','Content-Type':type,...more});res.end(head?undefined:body);
}
const plain='text/plain; charset=utf-8', json='application/json; charset=utf-8';
async function asset(request,res,base,path) {
  let key;try {key=decodeURIComponent(path);}catch {return send(res,400,plain,'Bad path');}
  if(key==='/'||key==='') key='/index.html';
  const type=types[extname(key).toLowerCase()];
  if (!type||key.includes('\\')||key.includes('\0')||key.split('/').some(s=>s.startsWith('.'))) return send(res,404,plain,'Not found');
  try {
    const file=await realpath(resolve(base,'.'+key));
    if(!file.startsWith(base+sep)) return send(res,404,plain,'Not found');
    const meta=await stat(file);
    if (!meta.isFile()) return send(res,404,plain,'Not found');
    const etag='W/"'+meta.size.toString(16)+'-'+Math.trunc(meta.mtimeMs).toString(16)+'"';
    const h={'ETag':etag,'Cache-Control':'no-cache'};
    if(request.headers['if-none-match']?.split(/,\s*/).includes(etag)) return send(res,304,type,undefined,true,h);
    const head=request.method==='HEAD';
    return send(res,200,type,head?undefined:await readFile(file),head,{...h,'Content-Length':meta.size});
  } catch {return send(res,404,plain,'Not found');}
}
const server = createServer({requestTimeout:20000,maxHeaderSize:16384},async(req,res)=>{
  try {
    if (!req.url?.startsWith('/')||req.url.startsWith('//')||req.url.includes('\\')) return send(res,400,plain,'Bad request');
    const u=new URL(req.url,'http://'+(req.headers.host||'localhost'));
    const get=req.method==='GET'||req.method==='HEAD', head=req.method==='HEAD';
    const match=/^\/play\/([a-z0-9-]+)(\/.*)?$/.exec(u.pathname);
    if (match && modules.has(match[1])) {
      const game=modules.get(match[1]);
      if (!match[2]) { res.writeHead(308,{...headers,'Location':u.pathname+'/'+u.search,'Cache-Control':'no-store'}); return res.end();}
      if(match[2].startsWith('/api/')) {
        u.pathname=match[2]; // retain original host, query, authorization and browser Origin.
        const opts={method:req.method,headers:req.headers};
        if(!get) {opts.duplex='half';opts.body=Readable.toWeb(req);}
        const out=await game.handle(new Request(u,opts));
        res.writeHead(out.status,{...headers,...Object.fromEntries(out.headers)});
        return res.end(head?undefined:Buffer.from(await out.arrayBuffer()));
      }
      if(!get) return send(res,405,plain,'Method not allowed',false,{Allow:'GET, HEAD'});
      return await asset(req,res,game.pub,match[2]);
    }
    if(!get) return send(res,405,plain,'Method not allowed',false,{Allow:'GET, HEAD'});
    if(u.pathname==='/health'||u.pathname==='/api/health') return send(res,200,json,JSON.stringify({ok:true,version,games:games.length}),head);
    if(u.pathname==='/api/games') return send(res,200,json,JSON.stringify({version,games}),head);
    if(u.pathname==='/') return send(res,200,'text/html; charset=utf-8',lobby(games,version),head);
    if(sharedPub&&u.pathname.startsWith('/expansion-ui/'))return await asset(req,res,sharedPub,u.pathname.slice('/expansion-ui'.length));
    if(assets.has(u.pathname)) return await asset(req,res,pub,u.pathname);
    return send(res,404,plain,'Not found',head);
  } catch {
    if(res.headersSent) return res.end();
    return send(res,400,plain,'Bad request');
  }
});
server.listen(port,host,()=>console.log('桌游王国 http://'+(host.includes(':')?'['+host+']':host)+':'+server.address().port));
for(const sig of ['SIGINT','SIGTERM']) process.once(sig,()=>server.close(()=>{for(const game of modules.values()) game.close();}));
