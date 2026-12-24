export const fileTypes={
 '.html':'text/html; charset=utf-8','.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8',
 '.css':'text/css; charset=utf-8','.json':'application/json; charset=utf-8','.webmanifest':'application/manifest+json',
 '.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.avif':'image/avif',
 '.ico':'image/x-icon','.woff':'font/woff','.woff2':'font/woff2','.ttf':'font/ttf','.txt':'text/plain; charset=utf-8'
};
export function assetKey(url) {
  let p;
  try {p=decodeURIComponent(new URL(url).pathname);} catch{return null;}
  if(!p.startsWith('/')||p.includes('\\')||p.includes('\0')||p.split('/').some(s=>s.startsWith('.'))) return null;
  return p==='/'?'/index.html':p;
}
export function displayHeaders(type) {
  return {'Content-Type':type,'Cache-Control':'no-cache','Referrer-Policy':'no-referrer','X-Content-Type-Options':'nosniff'};
}
export function apiError(status,code,message) {
  return Response.json({error:{code,message}},{status,headers:{'cache-control':'no-store','x-content-type-options':'nosniff'}});
}
export async function guardApi(req,handler,store) {
  const method=req.method;
  if(method!=='GET' && method!=='POST') return apiError(405,'METHOD','此接口不支持该操作。');
  if(method==='POST') {
    // Body and host duplicated nowhere; deny cross-origin writes, including simple cross-site forms.
    const headers=new Headers(req.headers),origin=headers.get('Origin');
    if(origin) {
      let source;try{source=new URL(origin);}catch{}
      if(!source||!['http:','https:'].includes(source.protocol)||source.origin!==origin)return apiError(403,'ORIGIN','请在当前牌桌里发起操作。');
      const expected=new URL(req.url).origin,same=source.origin===expected;
      // Some reverse proxies change Host to localhost. Never trust forwarded-host alone;
      // modern browser sec-fetch-site is browser-generated, not settable by page JS.
      if(!same&&headers.get('Sec-Fetch-Site')!=='same-origin') return apiError(403,'ORIGIN','请在当前牌桌里发起操作。');
      if(!same)headers.set('Origin',expected); // canonical origin for the internal room API after browser-origin validation
    }
    if(!/^application\/json\b/i.test(req.headers.get('content-type')||''))return apiError(415,'TYPE','请求须采用 JSON。');
    if(Number(req.headers.get('content-length')||0)>16384)return apiError(413,'SIZE','请求内容过长。');
    const reader=req.body?.getReader();let size=0;const chunks=[];
    if(reader)try{while(true){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>16384){await reader.cancel();return apiError(413,'SIZE','请求内容过长。');}chunks.push(value);}}finally{reader.releaseLock();}
    const body=new Uint8Array(size);let i=0;for(const c of chunks){body.set(c,i);i+=c.length;}
    req=new Request(req.url,{method,headers,body:body.length?body:undefined});
  }
  const result=await handler(req,store);
  const head=new Headers(result.headers);head.set('Cache-Control','no-store');head.set('X-Content-Type-Options','nosniff');
  return new Response(result.body,{status:result.status,headers:head});
}
