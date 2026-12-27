// Network first, so updates arrive; the cache is the offline fallback.
const CACHE='sunday-strip-v3';
const FILES=['./','index.html','checker.js','tasks.js','app.js','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{
  const r=e.request;if(r.method!=='GET'||!r.url.startsWith('http'))return;
  // always revalidate our own files, so old and new ones never mix
  const own=r.url.startsWith(self.location.origin);
  e.respondWith((own?fetch(r.url,{cache:'no-cache'}):fetch(r)).then(res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();caches.open(CACHE).then(c=>c.put(r,copy))}return res})
    .catch(()=>caches.match(r,{ignoreSearch:true})));
});
