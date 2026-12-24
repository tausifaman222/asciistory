/* Keeps a working copy of the site for when the server is down, paused or out of reach.
   scripts/build.mjs fills in BUILD and FILES, so every deploy gets a fresh copy. */
const BUILD='__BUILD__',FILES=__FILES__,SHELL='mow-'+BUILD,HEAVY='mow-heavy-1';
self.addEventListener('install',e=>e.waitUntil(caches.open(SHELL).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k!==SHELL&&k!==HEAVY).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
const within=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(()=>no(Error('slow')),ms))]);
async function page(req){try{const r=await within(fetch(req),8000);if(r.ok&&!(await r.clone().text()).includes('data-busy'))return r;throw Error(r.status)}catch{const c=await caches.match('./',{cacheName:SHELL});if(!c)return fetch(req);return new Response((await c.text()).replace('<body>','<body data-backup>'),{headers:{'Content-Type':'text/html; charset=utf-8','Content-Security-Policy':c.headers.get('Content-Security-Policy')||"default-src 'self'"}})}}
async function fresh(req){try{const r=await within(fetch(req),8000);if(r.ok&&!/html/.test(r.headers.get('Content-Type')))return r;throw 0}catch{return await caches.match(req,{ignoreSearch:true})||Response.error()}}
async function kept(req){const hit=await caches.match(req);if(hit)return hit;const r=await fetch(req);if(r.ok||r.type==='opaque'){const c=await caches.open(HEAVY);c.put(req,r.clone()).catch(()=>{})}return r}
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url),here=u.origin===location.origin;if(q.method!=='GET'||q.headers.has('range'))return;
  if(here&&(/^\/api\//.test(u.pathname)||/stats\.html$|\.mp4$|og\.jpg$/.test(u.pathname)))return;
  if(q.mode==='navigate'){if(here&&/\/(index\.html)?$/.test(u.pathname))e.respondWith(page(q));return}
  if(here&&/\/(js|css)\//.test(u.pathname))e.respondWith(fresh(q));
  else if(here&&/\/(fonts|models|lib|clips)\//.test(u.pathname)||u.hostname==='cdn.jsdelivr.net')e.respondWith(kept(q))});
