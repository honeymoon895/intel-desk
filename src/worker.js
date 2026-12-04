export default {
 async fetch(request,env,ctx){
  const url=new URL(request.url);
  if(!['GET','HEAD'].includes(request.method))return new Response('Method not allowed',{status:405});
  if(url.pathname==='/api/signals'){
    const cache=globalThis.caches?.default,key=new Request(new URL('/api/signals',url.origin));
    const refresh=url.searchParams.get('refresh')==='1';
    const hit=!refresh&&cache&&await cache.match(key);
    if(hit)return hit;
    const result=await collectSignals(fetch,env?.previous,Date.now(),refresh);
    const ttl=result.ok===result.sources?900:60;
    const response=Response.json(result,{headers:{'Cache-Control':'public, max-age='+ttl}});
    if(cache&&ctx)ctx.waitUntil(cache.put(key,response.clone()));
    return response;
  }
  if(url.pathname==='/'||url.pathname==='/index.html')return new Response(request.method==='HEAD'?null:html,{headers:{'Content-Type':'text/html; charset=utf-8','X-Content-Type-Options':'nosniff'}});
  return new Response('Not found',{status:404});
 }
};
