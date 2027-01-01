const CACHE='hd-shell-v0231-9';
self.addEventListener('install',e=>{self.skipWaiting();});
self.addEventListener('activate',e=>{e.waitUntil((async()=>{try{const keys=await caches.keys();await Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)));await self.clients.claim();}catch(err){}})());});
self.addEventListener('fetch',e=>{const req=e.request;if(req.method!=='GET')return;const url=new URL(req.url);if(url.origin!==self.location.origin)return;
if(req.mode==='navigate'){
  e.respondWith((async()=>{
    try{
      const fresh=new URL(url.href);
      fresh.searchParams.set('_hdsw',Date.now().toString(36));
      const res=await fetch(new Request(fresh.href,{cache:'no-store',credentials:'same-origin'}));
      if(res){
        if(res.ok&&(url.pathname==='/'||url.pathname==='/index.html')){
          try{const c=await caches.open(CACHE);await Promise.all([c.put(new Request(url.origin+'/'),res.clone()),c.put(new Request(url.origin+'/index.html'),res.clone())]);}catch(err){}
        }
        return res;
      }
    }catch(err){}
    try{
      const c=await caches.open(CACHE);
      const hit=await c.match(req,{ignoreSearch:true});
      if(hit)return hit;
      const idx=(await c.match('/index.html',{ignoreSearch:true}))||(await c.match('/',{ignoreSearch:true}));
      if(idx)return idx;
    }catch(err){}
    return Response.error();
  })());
  return;
}
e.respondWith((async()=>{try{const res=await fetch(req,{cache:req.cache==='no-store'?'no-store':'no-cache'});if(res&&res.ok&&url.pathname!=='/version.json'){try{const c=await caches.open(CACHE);c.put(req,res.clone()).catch(()=>{});}catch(err){}}return res;}catch(err){const c=await caches.open(CACHE);const hit=await c.match(req,{ignoreSearch:true});if(hit)return hit;throw err;}})());});
