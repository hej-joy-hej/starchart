// Offline copy of the star chart. Only handles pages under /starchart/
const CACHE='starchart-v2',FILES=['/starchart/','/starchart/icon.png','/starchart/manifest.webmanifest'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('starchart-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||!new URL(e.request.url).pathname.startsWith('/starchart'))return;
  const key=e.request.mode==='navigate'?'/starchart/':e.request;
  // Saved copy first, so it opens instantly and offline; refresh it in the background
  e.respondWith(caches.open(CACHE).then(async c=>{
    const hit=await c.match(key),net=fetch(key).then(r=>{if(r.ok&&!r.redirected)c.put(key,r.clone());return r});
    if(hit){e.waitUntil(net.catch(()=>{}));return hit}
    return net;
  }));
});
