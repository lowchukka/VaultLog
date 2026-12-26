/* Vault – all item payloads and metadata are authenticated ciphertext. */
export const VERSION='0.1.0-alpha.7';
export const CHUNK=1024*1024*2;
export const MAX_FILE=300*1024*1024;
const te=new TextEncoder(),td=new TextDecoder('utf-8',{fatal:true});
export const bytes=s=>te.encode(s);
export const random=n=>crypto.getRandomValues(new Uint8Array(n));
export const uuid=()=>crypto.randomUUID();
export function b64(a){let u=new Uint8Array(a),s='';for(let i=0;i<u.length;i+=0x4000)s+=String.fromCharCode(...u.subarray(i,i+0x4000));return btoa(s).replaceAll('+','-').replaceAll('/','_').replace(/=+$/,'')}
export function unb64(s){if(typeof s!=='string'||!/^[a-zA-Z0-9_-]+$/.test(s)||s.length%4===1)throw Error('Ungültiges Datenformat.');return Uint8Array.from(atob(s.replaceAll('-','+').replaceAll('_','/')+'='.repeat((4-s.length%4)%4)),c=>c.charCodeAt(0))}
export const makeRecovery=()=>b64(random(32));
export async function masterKey(raw=random(32)){return crypto.subtle.importKey('raw',raw,{name:'AES-GCM'},false,['encrypt','decrypt'])}
async function derive(secret,salt,info){const input=await crypto.subtle.importKey('raw',secret,'HKDF',false,['deriveKey']);return crypto.subtle.deriveKey({name:'HKDF',hash:'SHA-256',salt,info:bytes(info)},input,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
export async function seal(key,plain,label){const iv=random(12);const buf=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:bytes('vault:1:'+label),tagLength:128},key,plain);const result=new Uint8Array(12+buf.byteLength);result.set(iv);result.set(new Uint8Array(buf),12);return result}
export async function open(key,cipher,label){const a=new Uint8Array(cipher);if(a.length<28)throw Error('Datei beschädigt.');return new Uint8Array(await crypto.subtle.decrypt({name:'AES-GCM',iv:a.subarray(0,12),additionalData:bytes('vault:1:'+label),tagLength:128},key,a.subarray(12)))}
export const sealJson=(key,obj,label)=>seal(key,bytes(JSON.stringify(obj)),label);
export async function openJson(key,data,label){return JSON.parse(td.decode(await open(key,data,label)))}
export async function wrapRecovery(raw,code){const secret=unb64(code.trim());if(secret.length!==32)throw Error('Der Wiederherstellungsschlüssel ist ungültig.');const salt=random(32);const kek=await derive(secret,salt,'vault-recovery-v1');return {salt:b64(salt),wrapped:b64(await seal(kek,raw,'recovery-wrap'))}}
export async function recoveryRaw(config,code){try{const secret=unb64(code.trim());if(secret.length!==32)throw 0;const salt=unb64(config.recovery.salt);const kek=await derive(secret,salt,'vault-recovery-v1');const raw=await open(kek,unb64(config.recovery.wrapped),'recovery-wrap');if(raw.length!==32)throw 0;return raw}catch{throw Error('Wiederherstellungsschlüssel falsch oder Tresor beschädigt.')}}
// A short PIN is a deliberately weaker, optional offline key wrapper. No plaintext PIN/verifier.
const PIN_ROUNDS=600000;
export const validPin=pin=>typeof pin==='string'&&/^\d{6,12}$/.test(pin);
async function pinKey(pin,salt){
  if(!validPin(pin))throw Error('PIN muss aus 6 bis 12 Ziffern bestehen.');
  const input=await crypto.subtle.importKey('raw',bytes(pin),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:PIN_ROUNDS},input,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function wrapPin(raw,pin){const salt=random(32);const kek=await pinKey(pin,salt);return {version:1,salt:b64(salt),wrapped:b64(await seal(kek,raw,'pin-wrap-v1'))}}
export async function pinRaw(config,pin){try{if(config.pin?.version!==1||!validPin(pin))throw Error();const k=await pinKey(pin,unb64(config.pin.salt)),raw=await open(k,unb64(config.pin.wrapped),'pin-wrap-v1');if(raw.length!==32)throw Error();return raw}catch{throw Error('PIN falsch oder Tresor beschädigt.')}}
export function webauthnAvailable(){return !!(globalThis.PublicKeyCredential&&navigator.credentials&&globalThis.isSecureContext)}
function requirePRF(c){const out=c?.getClientExtensionResults()?.prf?.results?.first;if(!out||out.byteLength!==32)throw Error('Dieser Passkey stellt keinen PRF-Schlüssel bereit. Verwende den Wiederherstellungsschlüssel oder einen kompatiblen Passkey.');return new Uint8Array(out)}
export async function passkeyRegister(raw){if(!webauthnAvailable())throw Error('WebAuthn benötigt HTTPS und einen kompatiblen Browser.');const salt=random(32),user=random(32);const credential=await navigator.credentials.create({publicKey:{rp:{name:'Vault'},user:{id:user,name:'vault-'+b64(user).slice(0,10),displayName:'Lokaler Vault'},challenge:random(32),pubKeyCredParams:[{type:'public-key',alg:-7},{type:'public-key',alg:-257}],authenticatorSelection:{authenticatorAttachment:'platform',residentKey:'required',userVerification:'required'},timeout:60000,attestation:'none',extensions:{prf:{eval:{first:salt}}}}});if(!credential)throw Error('Kein Passkey erstellt.');const id=b64(credential.rawId);let prf;try{prf=requirePRF(credential)}catch{if(credential.getClientExtensionResults()?.prf?.enabled===false)throw Error('Der gewählte Passkey unterstützt PRF nicht.');prf=await passkeyResult(id,b64(salt))}try{const wrapSalt=random(32);const kek=await derive(prf,wrapSalt,'vault-passkey-v1');return {id,salt:b64(salt),wrapSalt:b64(wrapSalt),wrapped:b64(await seal(kek,raw,'passkey-wrap'))}}finally{prf.fill(0)}}
async function passkeyResult(id,salt){const credential=await navigator.credentials.get({publicKey:{challenge:random(32),allowCredentials:[{type:'public-key',id:unb64(id),transports:['internal']}],userVerification:'required',timeout:60000,extensions:{prf:{eval:{first:unb64(salt)}}}}});if(!credential||b64(credential.rawId)!==id)throw Error('Passkey stimmt nicht überein.');return requirePRF(credential)}
export async function passkeyRaw(config){if(!config.passkey)throw Error('Kein Passkey eingerichtet.');const p=config.passkey,prf=await passkeyResult(p.id,p.salt);try{const kek=await derive(prf,unb64(p.wrapSalt),'vault-passkey-v1');return await open(kek,unb64(p.wrapped),'passkey-wrap')}catch{throw Error('Passkey konnte den Tresor nicht entschlüsseln.')}finally{prf.fill(0)}}
let db;
const req=r=>new Promise((resolve,reject)=>{r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)});
const done=t=>new Promise((resolve,reject)=>{t.oncomplete=resolve;t.onerror=()=>reject(t.error||Error('Speicherfehler'));t.onabort=()=>reject(t.error||Error('Transaktion abgebrochen'))});
export async function dbOpen(){if(db)return db;const prefix=globalThis.location?.pathname?.replace(/index\.html$/,'').replace(/\/?$/,'/')||'/';const r=indexedDB.open('PrivateVault-v1:'+prefix,1);r.onupgradeneeded=()=>{r.result.createObjectStore('config');r.result.createObjectStore('rows')};db=await req(r);db.onversionchange=()=>{db.close();db=null};return db}
async function get(store,k){const d=await dbOpen();return req(d.transaction(store).objectStore(store).get(k))}
async function write(store,k,v){const d=await dbOpen();const t=d.transaction(store,'readwrite'),finished=done(t);t.objectStore(store).put(v,k);await finished}
export const configGet=()=>get('config','vault');
export const configPut=c=>write('config','vault',c);
export const cipherGet=k=>get('rows',k);
export const cipherPut=(k,v)=>write('rows',k,v);
export async function rowKeys(){const d=await dbOpen();return req(d.transaction('rows').objectStore('rows').getAllKeys())}
export async function deleteRows(keys){if(!keys.length)return;const d=await dbOpen();const t=d.transaction('rows','readwrite'),f=done(t);for(const k of keys)t.objectStore('rows').delete(k);await f}
export async function clearAll(){const d=await dbOpen(),t=d.transaction(['rows','config'],'readwrite'),f=done(t);t.objectStore('rows').clear();t.objectStore('config').clear();await f}
export const isId=s=>typeof s==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(s);
const NOTE_TAGS=new Set(['p','div','h2','h3','b','strong','i','em','u','s','strike','ul','ol','li','br','hr','check']);
export function validNoteDoc(doc){
  if(!Array.isArray(doc))return false;let count=0,chars=0;
  const walk=(n,d)=>{if(++count>5000||d>12)return false;if(typeof n==='string'){chars+=n.length;return chars<=200000}if(!n||!NOTE_TAGS.has(n.tag))return false;if(n.tag==='br'||n.tag==='hr')return Object.keys(n).length===1;if(n.tag==='check'&&typeof n.checked!=='boolean')return false;if(Object.keys(n).some(k=>!['tag','children',...(n.tag==='check'?['checked']:[])].includes(k)))return false;return Array.isArray(n.children)&&n.children.every(x=>walk(x,d+1))};return doc.every(x=>walk(x,0));
}
export function validNoteURL(value){try{const u=new URL(value);return typeof value==='string'&&value.length<=4000&&['http:','https:'].includes(u.protocol)&&!u.username&&!u.password}catch{return false}}
export function validNoteLinks(links){return Array.isArray(links)&&links.length<=100&&links.every(x=>x&&Object.keys(x).length===2&&typeof x.title==='string'&&x.title.length<=500&&validNoteURL(x.url))}
export function validateMeta(m,id){if(m?.type==='note'&&((m.doc!==undefined&&!validNoteDoc(m.doc))||(m.links!==undefined&&!validNoteLinks(m.links))))throw Error('Ungültige Notizformatierung.');if(!m||m.id!==id||!isId(id)||!['photo','video','note','folder'].includes(m.type)||typeof m.title!=='string'||m.title.length>500||!Number.isSafeInteger(m.chunks)||m.chunks<0||m.chunks>Math.ceil(MAX_FILE/CHUNK)||!Number.isSafeInteger(m.size)||m.size<0||m.size>MAX_FILE||m.chunks!==Math.ceil(m.size/CHUNK)||typeof m.thumb!=='boolean'||(m.parent!==null&&!isId(m.parent))||typeof m.created!=='number'||typeof m.updated!=='number'||typeof m.favorite!=='boolean'||typeof m.trash!=='boolean'||typeof m.mime!=='string'||(m.duration!==undefined&&(m.type!=='video'||!Number.isFinite(m.duration)||m.duration<0))||(m.type==='note'&&(typeof m.body!=='string'||m.body.length>200000))||(['note','folder'].includes(m.type)&&(m.size!==0||m.thumb)))throw Error('Ungültige Tresor-Metadaten.');return m}
export async function metaPut(key,m){validateMeta(m,m.id);await cipherPut('m:'+m.id,await sealJson(key,m,'m:'+m.id))}
export async function allMeta(key){const keys=(await rowKeys()).filter(k=>k.startsWith('m:'));return Promise.all(keys.map(async k=>validateMeta(await openJson(key,await cipherGet(k),k),k.slice(2))))}
export function itemKeys(m){return ['m:'+m.id,...(m.thumb?['t:'+m.id]:[]),...Array.from({length:m.chunks},(_,i)=>'d:'+m.id+':'+i)]}
export async function cleanupOrphans(key){const items=await allMeta(key);const expected=new Set(items.flatMap(itemKeys));const keys=await rowKeys();await deleteRows(keys.filter(k=>!expected.has(k)));return items}
export function newMeta(type,values={}){const now=Date.now();return {id:uuid(),type,title:'',body:'',mime:'',size:0,chunks:0,thumb:false,created:now,updated:now,parent:null,favorite:false,trash:false,...values}}
export async function importMedia(key,file,meta,thumb,guard=()=>{},progress=()=>{}){if(file.size>MAX_FILE||file.size<1)throw Error('Datei leer oder größer als 300 MiB.');meta.size=file.size;meta.chunks=Math.ceil(file.size/CHUNK);meta.thumb=!!thumb;const written=[];try{for(let i=0;i<meta.chunks;i++){guard();const label='d:'+meta.id+':'+i;const plain=new Uint8Array(await file.slice(i*CHUNK,(i+1)*CHUNK).arrayBuffer());const cipher=await seal(key,plain,label);plain.fill(0);guard();await cipherPut(label,cipher);written.push(label);progress((i+1)/meta.chunks)}if(thumb){const label='t:'+meta.id;const cipher=await seal(key,await thumb.arrayBuffer(),label);guard();await cipherPut(label,cipher);written.push(label)}guard();await metaPut(key,meta);return meta}catch(e){await deleteRows(written);throw e}}
export async function mediaBlob(key,m,guard=()=>{}){const chunks=[];for(let i=0;i<m.chunks;i++){guard();const label='d:'+m.id+':'+i,c=await cipherGet(label);if(!c)throw Error('Mediendatei unvollständig.');const p=await open(key,c,label);if(p.length!==Math.min(CHUNK,m.size-i*CHUNK))throw Error('Mediendatei beschädigt.');chunks.push(p)}guard();return new Blob(chunks,{type:m.mime})}
export async function thumbBlob(key,m){const k='t:'+m.id;return new Blob([await open(key,await cipherGet(k),k)],{type:'image/jpeg'})}
// Replace only an existing derived thumbnail; never touch original chunks or metadata.
export async function replaceThumb(key,m,blob,guard=()=>{}){
  if(!m.thumb||!blob||blob.size<1||blob.size>CHUNK)throw Error('Ungültige Vorschau.');
  const label='t:'+m.id,plain=new Uint8Array(await blob.arrayBuffer());let cipher;
  try{guard();cipher=await seal(key,plain,label)}finally{plain.fill(0)}
  guard();const d=await dbOpen();guard();
  const t=d.transaction('rows','readwrite'),finished=done(t),store=t.objectStore('rows');
  const r=store.getKey(label);
  r.onsuccess=()=>{try{guard();if(r.result===undefined)throw Error('Vorschau fehlt.');store.put(cipher,label)}catch{t.abort()}};
  await finished;
}

export async function removeItem(m){await deleteRows(itemKeys(m))}
const MAGIC=bytes('VAULT1\n');
function u32(n){const b=new Uint8Array(4);new DataView(b.buffer).setUint32(0,n);return b}
export async function backupCreate(key,config,guard=()=>{},progress=()=>{}){const items=await allMeta(key);const records=items.flatMap(itemKeys);const sizes=[],parts=[];for(let i=0;i<records.length;i++){guard();const c=await cipherGet(records[i]);if(!c)throw Error('Tresor unvollständig; Backup abgebrochen.');sizes.push(c.byteLength);parts.push(c);progress((i+1)/Math.max(records.length,1))}const manifest=b64(await sealJson(key,{records,sizes},'backup-manifest'));const header=bytes(JSON.stringify({version:1,recovery:config.recovery,manifest}));guard();return new Blob([MAGIC,u32(header.length),header,...parts],{type:'application/octet-stream'})}
export async function backupInspect(file,code){if(file.size<12)throw Error('Keine gültige Vault-Sicherung.');const start=new Uint8Array(await file.slice(0,11).arrayBuffer());if(td.decode(start.slice(0,7))!=='VAULT1\n')throw Error('Unbekanntes Backupformat.');const length=new DataView(start.buffer).getUint32(7);if(length<1||length>32*1024*1024||11+length>file.size)throw Error('Ungültiger Backup-Header.');const header=JSON.parse(td.decode(await file.slice(11,11+length).arrayBuffer()));if(header.version!==1)throw Error('Backupversion nicht unterstützt.');const config={version:1,recovery:header.recovery,passkey:null};const raw=await recoveryRaw(config,code),key=await masterKey(raw);raw.fill(0);const index=await openJson(key,unb64(header.manifest),'backup-manifest');if(!Array.isArray(index.records)||!Array.isArray(index.sizes)||index.records.length!==index.sizes.length||new Set(index.records).size!==index.records.length)throw Error('Backup-Index beschädigt.');let offset=11+length;const entries=[];for(let i=0;i<index.records.length;i++){const k=index.records[i],size=index.sizes[i];if(typeof k!=='string'||!(/^(m|t):[0-9a-f-]{36}$/.test(k)||/^d:[0-9a-f-]{36}:\d+$/.test(k))||!Number.isSafeInteger(size)||size<28||size>CHUNK+1024*1024||offset+size>file.size)throw Error('Ungültiger Backup-Datensatz.');entries.push({k,offset,size});offset+=size}if(offset!==file.size)throw Error('Backup hat zusätzliche oder fehlende Daten.');return {config,key,entries}}
export async function backupRestore(file,code,guard=()=>{},progress=()=>{}){if(await configGet())throw Error('Wiederherstellung ist nur in einem leeren Tresor möglich.');const {config,key,entries}=await backupInspect(file,code);await deleteRows(await rowKeys());const metas=[];const written=[];try{for(let i=0;i<entries.length;i++){guard();const e=entries[i],c=new Uint8Array(await file.slice(e.offset,e.offset+e.size).arrayBuffer());const p=await open(key,c,e.k);if(e.k.startsWith('m:'))metas.push(validateMeta(JSON.parse(td.decode(p)),e.k.slice(2)));p.fill(0);guard();await cipherPut(e.k,c);written.push(e.k);progress((i+1)/Math.max(entries.length,1))}const expected=new Set(metas.flatMap(itemKeys));if(expected.size!==entries.length||entries.some(e=>!expected.has(e.k)))throw Error('Backup enthält inkonsistente Dateien.');for(const m of metas){for(let i=0;i<m.chunks;i++){const k='d:'+m.id+':'+i,c=await cipherGet(k);if(c.byteLength!==Math.min(CHUNK,m.size-i*CHUNK)+28)throw Error('Backup enthält unvollständige Medien.')}}guard();await configPut(config);return config}catch(e){await deleteRows(written);throw e}}
