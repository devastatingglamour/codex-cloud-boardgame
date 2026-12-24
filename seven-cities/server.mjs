import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {readFile,realpath,stat} from 'node:fs/promises';
import {dirname,extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {openRooms} from './ops/node-store.mjs';
import {fileTypes,assetKey,displayHeaders,guardApi,apiError} from './ops/web.mjs';
import {handleApi} from './server/api.mjs';
const root=dirname(fileURLToPath(import.meta.url)),pub=await realpath(resolve(root,'public'));
const dbfile=process.env.WONDERS_DB||resolve(root,'data','rooms.sqlite');
const store=openRooms(dbfile);
const args=process.argv.slice(2);
function arg(names){for(const key of names){const i=args.indexOf(key);if(i>=0&&args[i+1])return args[i+1];const v=args.find(v=>v.startsWith(key+'='));if(v)return v.slice(key.length+1);}}
const host=arg(['--host','--hostname'])||process.env.HOST||'127.0.0.1',port=Number(arg(['--port','-p'])??process.env.PORT??8793);
if(!Number.isInteger(port)||port<0||port>65535)throw new RangeError('PORT must be 0…65535');
const server=createServer({requestTimeout:20000,maxHeaderSize:16384},async(q,s)=>{
 try{
  if(!q.url?.startsWith('/')||q.url.startsWith('//')){s.writeHead(400);s.end();return;}
  const url=new URL(q.url,'http://'+(q.headers.host||'localhost'));
  if(url.pathname.startsWith('/api/')){
    const opt={method:q.method,headers:q.headers};
    if(q.method!=='GET'&&q.method!=='HEAD'){opt.body=Readable.toWeb(q);opt.duplex='half';}
    const out=await guardApi(new Request(url,opt),handleApi,store);
    s.writeHead(out.status,Object.fromEntries(out.headers));s.end(Buffer.from(await out.arrayBuffer()));return;
  }
  if(!['GET','HEAD'].includes(q.method)){s.writeHead(405);s.end();return;}
  const key=assetKey(url),type=key?fileTypes[extname(key).toLowerCase()]:null;
  if(!type){s.writeHead(404);s.end();return;}
  let file;try{file=await realpath(resolve(pub,'.'+key));if(!file.startsWith(pub+sep))throw new Error('outside');}catch{s.writeHead(404);s.end();return;}
  let meta;try{meta=await stat(file);if(!meta.isFile())throw new Error('not a file');}catch{s.writeHead(404);s.end();return;}
  const etag='W/"'+meta.size.toString(16)+'-'+Math.trunc(meta.mtimeMs).toString(16)+'"';
  const h={...displayHeaders(type),ETag:etag};
  if(q.headers['if-none-match']?.split(/,\s*/).includes(etag)){s.writeHead(304,h);s.end();return;}
  if(q.method==='HEAD'){s.writeHead(200,{...h,'Content-Length':meta.size});s.end();return;}
  let bytes;try{bytes=await readFile(file);}catch{s.writeHead(404);s.end();return;}
  s.writeHead(200,{...h,'Content-Length':bytes.byteLength});s.end(bytes);
 }catch{
  if(s.headersSent){s.end();return;}
  const o=apiError(500,'UNAVAILABLE','暂时无法处理，请稍后重试。');s.writeHead(500,Object.fromEntries(o.headers));s.end(await o.text());
 }
});
server.listen(port,host,()=>console.log('七城纪元：http://'+(host.includes(':')?'['+host+']':host)+':'+server.address().port));
for(const sig of ['SIGTERM','SIGINT'])process.once(sig,()=>server.close(()=>{store.close();process.exit(0);}));
