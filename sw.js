// Keeps a copy of the app so it opens offline. Online, it gets the newest version first.
const CACHE='organizer-app',FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin||!u.href.startsWith(self.registration.scope))return;
  const key=r.mode==='navigate'?new URL('./',self.registration.scope).href:r;
  e.respondWith((async()=>{const c=await caches.open(CACHE),hit=await c.match(key);
    const net=fetch(r.url,{cache:'no-cache'}).then(async x=>{if(x.ok&&!x.redirected)await c.put(key,x.clone());return x.ok||!hit?x:hit});
    e.waitUntil(net.catch(()=>{}));
    if(!hit)return net;
    return Promise.race([net.catch(()=>hit),new Promise(ok=>setTimeout(ok,2500,hit))])})())});
