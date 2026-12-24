// Preview the exact built Worker under the Sites-managed local preview entry.
import {createServer} from 'node:http';
import {Readable} from 'node:stream';
import {parseArgs} from 'node:util';
import worker from '../dist/server/index.js';
import {openPreviewDb} from './preview-db.mjs';
const {values}=parseArgs({options:{host:{type:'string'},port:{type:'string'},strictPort:{type:'boolean'}}});
const {binding,close}=openPreviewDb();
const server=createServer(async (q,s)=>{try{
 const init={method:q.method,headers:q.headers};if(!['GET','HEAD'].includes(q.method)){init.body=Readable.toWeb(q);init.duplex='half'}
 const out=await worker.fetch(new Request('http://'+(q.headers.host||'localhost')+q.url,init),{DB:binding});
 s.writeHead(out.status,Object.fromEntries(out.headers));s.end(Buffer.from(await out.arrayBuffer()));
}catch{if(!s.headersSent)s.writeHead(500);s.end();}});
server.listen(Number(values.port||process.env.PORT||3000),values.host||'127.0.0.1',()=>console.log('Worker preview ready'));
for(const sig of ['SIGINT','SIGTERM'])process.once(sig,()=>server.close(close));
