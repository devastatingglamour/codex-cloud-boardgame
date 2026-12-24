import {handleApi} from '../server/api.mjs';
import {d1Store} from '../ops/store.mjs';
import {assetKey,displayHeaders,guardApi,apiError} from '../ops/web.mjs';
export function createWorker(assets) {
 return {async fetch(request,env) {
   try{
     const pathname=new URL(request.url).pathname;
     if(pathname.startsWith('/api/')){
       if(!env.DB) return apiError(503,'STORAGE','房间数据库尚未就绪。');
       return await guardApi(request,handleApi,d1Store(env.DB));
     }
     if(!['GET','HEAD'].includes(request.method))return new Response(null,{status:405});
     const key=assetKey(request.url),asset=key&&Object.hasOwn(assets,key)?assets[key]:null;
     if(!asset)return new Response('Not found',{status:404});
     const headers={...displayHeaders(asset[0]),'etag':asset[2]};
     if(request.headers.get('if-none-match')?.split(/,\s*/).includes(asset[2]))return new Response(null,{status:304,headers});
     headers['Content-Length']=String(asset[3]);
     return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(asset[1]),c=>c.charCodeAt(0)),{headers});
   }catch{return apiError(500,'UNAVAILABLE','暂时无法处理，请稍后重试。');}
 }};
}
