const VERSION='vault-0.1.0-alpha.1';
const CACHE=VERSION+'-'+self.registration.scope;
const ASSETS=['./','./index.html','./style.css','./colors.css','./app.js','./vault.js','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(ASSETS))));
self.addEventListener('activate',event=>event.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('vault-')&&k.endsWith('-'+self.registration.scope)&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==location.origin||!url.href.startsWith(self.registration.scope))return;const allowed=ASSETS.map(a=>new URL(a,self.registration.scope).href);if(!allowed.includes(url.href)&&event.request.mode!=='navigate')return;event.respondWith((async()=>{const cache=await caches.open(CACHE);const hit=await cache.match(event.request.mode==='navigate'?new URL('./index.html',self.registration.scope):event.request);return hit||fetch(event.request)})())});
