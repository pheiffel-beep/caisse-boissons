const CACHE='caisse-v1';
const FILES=['./','index.html','manifest.webmanifest','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const net=fetch(e.request).then(r=>{if(r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(CACHE).then(c=>c.put(e.request,cp))}return r});
  const late=new Promise(res=>setTimeout(()=>caches.match(e.request,{ignoreSearch:true}).then(res),4000));
  e.respondWith(Promise.race([net.catch(()=>caches.match(e.request,{ignoreSearch:true})),late.then(r=>r||net)]).then(r=>r||caches.match('index.html')));
});
