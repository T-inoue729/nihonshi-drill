// ネット優先（更新がすぐ届く）。取得できないときだけキャッシュを使う。
const C='nihonshi-drill-v1';
const FILES=["./", "./index.html", "./manifest.webmanifest", "./icon-32.png", "./icon-180.png", "./icon-192.png", "./icon-512.png", "./shared/core.css", "./shared/core.js", "./shared/gen-nihonshi.js", "./chusei/", "./chusei/index.html", "./chusei/theme.css", "./chusei/data.js", "./chusei/main.js", "./kindai/", "./kindai/index.html", "./kindai/theme.css", "./kindai/data.js", "./kindai/main.js"];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
 e.respondWith(fetch(e.request).then(r=>{if(r&&r.ok&&new URL(e.request.url).origin===location.origin){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r})
 .catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||caches.match('./'))))});
