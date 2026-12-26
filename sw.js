/* Deja instalar Trifulca como aplicación y abrirla sin internet.
   Siempre pide primero la versión nueva a la red: así PC, celular y navegador usan la misma y pueden jugar juntos.
   La copia guardada sirve cuando no hay conexión o cuando la página falla o tarda demasiado (por ejemplo, si se cae Vercel).
   Las partidas en línea no pasan por la página, así que con la copia se puede seguir jugando con amigos. */
const C='trifulca-app-1',CDN=['cdn.jsdelivr.net','fonts.googleapis.com','fonts.gstatic.com'];
const key=u=>{const x=new URL(u);x.search='';x.hash='';return x.href};
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil((async()=>{const c=await caches.open(C),r=await fetch('./',{cache:'no-cache'});if(!r.ok||r.redirected)throw new Error('sin página');const h=await r.clone().text();await c.put(key(new URL('./',location).href),r);
 const L=['js/lib/peerjs.min.js',...[...h.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m=>m[1].replace(/&amp;/g,'&'))];
 await Promise.all(L.map(async u=>{try{const x=new URL(u,location),own=x.origin===location.origin;if(own?x.pathname.includes('/descargas/'):!CDN.includes(x.host))return;const q=await fetch(x.href,own?{cache:'no-cache'}:{mode:'no-cors'});if(q.ok||q.type==='opaque')await c.put(own?key(x.href):x.href,q)}catch(e){}}))})())});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('trifulca-app-')&&k!==C)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.pathname.includes('/descargas/'))return;
 if(u.origin===location.origin){e.respondWith((async()=>{const c=await caches.open(C),copia=async()=>await c.match(key(q.url))||q.mode==='navigate'&&await c.match(key(new URL('./',location).href))||null;try{const r=await fetch(q.url,{cache:'no-cache',signal:AbortSignal.timeout(await copia()?9000:60000)});if(r.ok&&!r.redirected)e.waitUntil(c.put(key(q.url),r.clone()));return(!r.ok||r.redirected)&&await copia()||r}catch(x){const r=await copia();if(r)return r;throw x}})());return}
 if(CDN.includes(u.host))e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(q.url);if(h&&!(h.type==='opaque'&&q.mode==='cors'))return h;const r=await fetch(q);if(r.ok||r.type==='opaque')e.waitUntil(c.put(q.url,r.clone()));return r})())});
