/* Vault: only complete, checksum-verified static program releases are cached.
 * User data never leaves IndexedDB and is never accessed by this worker. */
const VERSION='0.1.0-alpha.4';
const PREFIX='vault-release:'+self.registration.scope+':';
const CACHE=PREFIX+VERSION;
const FILES=['index.html','app.js','vault.js','update.js','style.css','colors.css','sw.js','manifest.webmanifest','icon-192.png','icon-512.png'];
const url=f=>new URL(f,self.registration.scope).href;
const sha=async data=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');
function versionParts(v){const m=typeof v==='string'&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|rc)\.(0|[1-9]\d*))?$/.exec(v);if(!m||m[0]!==v)return null;const p=[+m[1],+m[2],+m[3],m[4]?{alpha:0,beta:1,rc:2}[m[4]]:3,m[5]?+m[5]:0];return p.every(Number.isSafeInteger)?p:null}
function compare(a,b){const x=versionParts(a),y=versionParts(b);if(!x||!y)throw Error('Ungültige Versionskennung.');for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1;return 0}
function valid(r){return !!(versionParts(r?.version)&&r.files&&typeof r.files==='object'&&!Array.isArray(r.files)&&Object.keys(r.files).length===FILES.length&&FILES.every(f=>Object.hasOwn(r.files,f)&&typeof r.files[f]==='string'&&/^[a-f0-9]{64}$/.test(r.files[f])))}
async function getNetwork(f){const c=new AbortController(),timer=setTimeout(()=>c.abort(),15000);try{const response=await fetch(f==='release.json'?url(f)+'?check='+Date.now():url(f),{cache:'no-store',redirect:'error',signal:c.signal});if(!response.ok)throw Error(f+' (HTTP '+response.status+').');const bytes=await response.clone().arrayBuffer();return {response,bytes}}finally{clearTimeout(timer)}}
async function networkRelease(){const {response,bytes}=await getNetwork('release.json');const release=JSON.parse(new TextDecoder().decode(bytes));if(!valid(release))throw Error('Ungültige Release-Datei.');return {release,response,hash:await sha(bytes)}}
async function cachedRelease(cache){const response=await cache.match(url('release.json'));if(!response)throw Error('Versionscache unvollständig.');const bytes=await response.arrayBuffer(),release=JSON.parse(new TextDecoder().decode(bytes));if(!valid(release)||release.version!==VERSION)throw Error('Versionscache ungültig.');return {release,hash:await sha(bytes)}}
async function verifyCache(cache,release){const matches=await Promise.all(FILES.map(async f=>{const r=await cache.match(url(f));return !!r&&await sha(await r.arrayBuffer())===release.files[f]}));return matches.every(Boolean)}
function cacheVersion(name){if(name.startsWith(PREFIX))return name.slice(PREFIX.length);const suffix='-'+self.registration.scope;if(name.startsWith('vault-')&&name.endsWith(suffix))return name.slice(6,-suffix.length);return null}
async function verifyAndCache(){
 const {release,response:manifest,hash}=await networkRelease();if(release.version!==VERSION)throw Error('Release-/Worker-Version stimmt nicht überein.');
 for(const existing of await caches.keys()){const v=cacheVersion(existing);if(versionParts(v)&&compare(v,VERSION)>0)throw Error('Downgrade blockiert.');}
 // All bytes are verified *before* any new cache is written.
 const entries=await Promise.all(FILES.map(async f=>{const {response,bytes}=await getNetwork(f);if(await sha(bytes)!==release.files[f])throw Error('Inkonsistente Datei: '+f);
  if(['index.html','vault.js','sw.js'].includes(f)){const text=new TextDecoder().decode(bytes),m=f==='index.html'?text.match(/name="vault-build" content="([^"]+)"/):text.match(/const VERSION='([^']+)'/);if(m?.[1]!==VERSION)throw Error('Versionskonflikt: '+f);}
  return [url(f),response];}));
 const existed=(await caches.keys()).includes(CACHE),cache=await caches.open(CACHE);
 if(existed){
  const old=await cachedRelease(cache);if(old.hash!==hash)throw Error('Versionsnummer bereits verwendet.');if(await verifyCache(cache,release))return;throw Error('Bestehender Versionscache beschädigt.');
 }
 const writes=await Promise.allSettled([...entries,[url('release.json'),manifest]].map(([k,r])=>cache.put(k,r)));
 if(writes.some(r=>r.status==='rejected')){await caches.delete(CACHE);throw Error('Versionscache konnte nicht vollständig geschrieben werden.');}
}
self.addEventListener('install',e=>e.waitUntil(verifyAndCache()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{await self.clients.claim();for(const k of await caches.keys()){const v=cacheVersion(k);if(v&&k!==CACHE&&versionParts(v)&&compare(v,VERSION)<0)await caches.delete(k);}})()));
async function onlyWindow(source){const clients=(await self.clients.matchAll({type:'window',includeUncontrolled:true})).filter(c=>c.url.startsWith(self.registration.scope));return clients.length===1&&clients[0].id===source?.id}
self.addEventListener('message',e=>{
 const port=e.ports[0];if(!port||!e.source?.url?.startsWith(self.registration.scope))return;
 const type=e.data?.type;
 if(!['VAULT_GET_VERSION','VAULT_CHECK_RELEASE','VAULT_CAN_ACTIVATE','VAULT_ACTIVATE_UPDATE'].includes(type))return;
 e.waitUntil((async()=>{try{
  if(type==='VAULT_GET_VERSION'){const {hash}=await cachedRelease(await caches.open(CACHE));port.postMessage({ok:true,version:VERSION,hash});}
  else if(type==='VAULT_CHECK_RELEASE'){const {release,hash}=await networkRelease();port.postMessage({ok:true,version:release.version,hash});}
  else if(type==='VAULT_CAN_ACTIVATE'){port.postMessage({ok:await onlyWindow(e.source),error:'Bitte andere Vault-Fenster schließen.'});}
  else{const {hash}=await cachedRelease(await caches.open(CACHE));if(e.data.version!==VERSION||e.data.hash!==hash)throw Error('Update stimmt nicht mit geprüftem Release überein.');if(!await onlyWindow(e.source))throw Error('Bitte andere Vault-Fenster schließen.');port.postMessage({ok:true});await self.skipWaiting();}
 }catch(err){port.postMessage({ok:false,error:String(err?.message||err)});}})());
});
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url),scope=new URL(self.registration.scope);if(r.method!=='GET'||u.origin!==scope.origin||!u.href.startsWith(scope.href))return;
 const nav=r.mode==='navigate'&&(u.pathname===scope.pathname||u.pathname===new URL(url('index.html')).pathname);
 const file=[...FILES,'release.json'].find(f=>u.pathname===new URL(url(f)).pathname);
 if(!nav&&!file)return;
 e.respondWith((async()=>{try{const cache=await caches.open(CACHE),name=nav?'index.html':file,hit=await cache.match(url(name));if(!hit)return Response.error();const {release}=await cachedRelease(cache);if(name!=='release.json'&&await sha(await hit.clone().arrayBuffer())!==release.files[name])return Response.error();return hit;}catch{return Response.error()}})());
});
