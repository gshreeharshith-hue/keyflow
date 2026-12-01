// Bump V whenever index.html, config.js or other shell files change, so installed copies pick up the new version.
const V='keyflow-v6',SHELL=['./','index.html','config.js','manifest.webmanifest','icons/icon-192.png','icons/icon-512.png','icons/maskable-512.png','icons/apple-touch-180.png','icons/favicon.svg'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);
  // Never touch non-GET requests or Supabase (auth + database must always hit the network).
  if(r.method!=='GET'||u.hostname.endsWith('supabase.co')||u.hostname.endsWith('supabase.com'))return;
  const nav=r.mode==='navigate';
  // Page loads: network first, so sign-in redirects (?code=..., #access_token=...) and new versions always load; cached page when offline.
  if(nav){e.respondWith(fetch(r).then(res=>{if(res.ok){const c=res.clone();caches.open(V).then(x=>x.put('index.html',c))}return res}).catch(()=>caches.match('index.html').then(h=>h||caches.match('./'))));return}
  // Everything else: cached copy first, refreshed in the background.
  e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res.ok||res.type==='opaque'){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res}).catch(()=>hit||Response.error());return hit||net}))});
