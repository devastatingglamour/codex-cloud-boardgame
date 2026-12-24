import {createServer} from 'node:http';
import {DatabaseSync} from 'node:sqlite';
import {Readable} from 'node:stream';
import {resolve, dirname, extname, sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {readFileSync,mkdirSync} from 'node:fs';
import {readFile} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import {api} from './src/http.mjs';
import {roomSql,fromRow,toInsert,toReplace} from './src/sql.mjs';
const root=dirname(fileURLToPath(import.meta.url)),pub=resolve(root,'public');
const dbName=process.env.SKULL_DB||resolve(root,'data/rooms.sqlite');
if(dbName!==':memory:')mkdirSync(dirname(resolve(dbName)),{recursive:true});
const db=new DatabaseSync(dbName);
db.exec('PRAGMA journal_mode=WAL;PRAGMA busy_timeout=5000;');
db.exec(readFileSync(resolve(root,'drizzle/0000_rooms.sql'),'utf8'));
const stmts=Object.fromEntries(Object.entries(roomSql).map(([k,s])=>[k,db.prepare(s)]));
const store={get:c=>fromRow(stmts.get.get(c)),insert:r=>!!stmts.insert.run(...toInsert(r)).changes,
  replace:(r,v)=>!!stmts.replace.run(...toReplace(r,v)).changes,sweep:cutoff=>stmts.sweep.run(cutoff)};
const mime={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.webp':'image/webp','.ico':'image/x-icon','.woff2':'font/woff2','.jpg':'image/jpeg'};
const argv=process.argv.slice(2);
function arg(k){const i=argv.indexOf(k);return (i>=0&&argv[i+1]&&!argv[i+1].startsWith('-')?argv[i+1]:null)||argv.find(x=>x.startsWith(k+'='))?.split('=')[1]}
const host=arg('--host')||arg('--hostname')||process.env.HOST||'0.0.0.0',port=Number(arg('--port')||arg('-p')||process.env.PORT||8787);
const server=createServer(async (q,s)=>{
 try{
  const url=new URL(q.url,'http://'+(q.headers.host||'localhost'));
  if(url.pathname.startsWith('/api/')){
   const init={method:q.method,headers:q.headers};
   if(q.method!=='GET'&&q.method!=='HEAD'){init.body=Readable.toWeb(q);init.duplex='half'}
   const response=await api(new Request(url,init),store);
   s.writeHead(response.status,Object.fromEntries(response.headers));s.end(Buffer.from(await response.arrayBuffer()));return
  }
  if(q.method!=='GET'&&q.method!=='HEAD'){s.writeHead(405);s.end();return}
  const p=decodeURIComponent(url.pathname),f=resolve(pub,'.'+(p==='/'?'/index.html':p));
  if(!f.startsWith(pub+sep)){s.writeHead(404);s.end();return}
  let data;try{data=await readFile(f)}catch{s.writeHead(404);s.end('Not found');return}
  s.writeHead(200,{'Content-Type':mime[extname(f)]||'application/octet-stream','Cache-Control':'no-cache','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});s.end(q.method==='HEAD'?undefined:data);
 }catch{s.writeHead(400);s.end('Bad request')}
});
server.listen(port,host,()=>{const p=server.address().port;console.log('本机打开：http://127.0.0.1:'+p);
 if(host==='0.0.0.0')for(const nets of Object.values(networkInterfaces()))for(const n of nets||[])if(n.family==='IPv4'&&!n.internal)console.log('同网朋友：http://'+n.address+':'+p);
});
for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(()=>{db.close();process.exit(0)}));
