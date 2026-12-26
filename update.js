export function versionParts(v){const m=typeof v==='string'&&/^(0|[1-9]\d*)\.(0|[1-9]\d*)\.(0|[1-9]\d*)(?:-(alpha|beta|rc)\.(0|[1-9]\d*))?$/.exec(v);if(!m||m[0]!==v)return null;const p=[+m[1],+m[2],+m[3],m[4]?{alpha:0,beta:1,rc:2}[m[4]]:3,m[5]?+m[5]:0];return p.every(Number.isSafeInteger)?p:null}
export function compareVersions(a,b){const x=versionParts(a),y=versionParts(b);if(!x||!y)throw Error('Ungültige Versionskennung.');for(let i=0;i<x.length;i++)if(x[i]!==y[i])return x[i]<y[i]?-1:1;return 0}
const delay=ms=>new Promise(r=>setTimeout(r,ms));
function deadline(p,ms=20000){let t;return Promise.race([p,new Promise((_,no)=>t=setTimeout(()=>no(Error('Zeitüberschreitung. Bitte online erneut versuchen.')),ms))]).finally(()=>clearTimeout(t))}
async function message(worker,type,extra={},ms=20000){
 if(!worker)throw Error('Offline-Installation noch nicht bereit.');
 const c=new MessageChannel();try{return await deadline(new Promise((resolve,reject)=>{c.port1.onmessage=e=>resolve(e.data);try{worker.postMessage({type,...extra},[c.port2])}catch(e){reject(e)};}),ms)}finally{c.port1.close()}
}
const requireOK=r=>{if(!r?.ok)throw Error(r?.error||'Update konnte nicht bestätigt werden.');return r}
const hashOK=x=>typeof x==='string'&&/^[a-f0-9]{64}$/.test(x);
async function info(w){const r=requireOK(await message(w,'VAULT_GET_VERSION',{},4000));if(!versionParts(r.version)||!hashOK(r.hash))throw Error('Ungültige Worker-Version.');return r}
async function waitFor(test,ms=20000){const end=Date.now()+ms;while(!test()){if(Date.now()>=end)throw Error('Neue Programmdateien noch nicht vollständig vorbereitet.');await delay(150)}}
export function createUpdater({version,safe,beginApply,endApply,report,reload=()=>location.reload()}){
 let reg=null,running=false,applying=false,pending=null,status='Noch nicht geprüft.',lastCheck=0,started=false,timer=null;
 const notify=text=>{status=text;report(status)};
 const state=()=>({status,running,applying,pending:pending?.version||null,lastCheck});
 async function stage(wanted){
  const sw=navigator.serviceWorker;
  if(reg.waiting){try{const first=await info(reg.waiting);if(first.version===wanted.version&&first.hash===wanted.hash)return reg.waiting}catch{}}
  const workers=new Set(),observe=()=>{if(reg.installing)workers.add(reg.installing)};
  reg.addEventListener('updatefound',observe);observe();
  try{
   await deadline(reg.update(),20000);observe();
   // An installation failure may leave the original worker active. Never claim success from update() alone.
   await waitFor(()=>!reg.installing||[...workers].some(w=>w.state==='redundant'),30000);
   if([...workers].some(w=>w.state==='redundant'))throw Error('Unvollständiges oder ungültiges Deployment.');
   if(!reg.waiting)throw Error('Neuere Version noch nicht vollständig verifiziert.');
   const actual=await info(reg.waiting);if(actual.version!==wanted.version||actual.hash!==wanted.hash)throw Error('Wartender Worker passt nicht zur Release-Datei.');
   return reg.waiting;
  }finally{reg.removeEventListener('updatefound',observe)}
 }
 async function apply(){
  if(!pending||running||applying||document.hidden||!safe())return;
  running=true;report(status);let prepared=false;
  try{
   const wanted=pending;
   if(!navigator.onLine){notify('Update bereit. Installation bei Internetverbindung.');return;}
   // Ensure the staged release is still the exact current release before activation.
   const remote=requireOK(await message(reg.active,'VAULT_CHECK_RELEASE'));
   if(remote.version!==wanted.version||remote.hash!==wanted.hash){pending=null;throw Error('Release wurde zwischenzeitlich geändert. Bitte erneut prüfen.')}
   const worker=reg.waiting;const actual=await info(worker);
   if(actual.version!==wanted.version||actual.hash!==wanted.hash){pending=null;throw Error('Update nicht mehr bereit. Bitte erneut prüfen.')}
   const only=await message(worker,'VAULT_CAN_ACTIVATE',{},4000);
   if(!only?.ok){notify('Version '+wanted.version+' bereit. Bitte andere Vault-Fenster schließen.');return;}
   if(document.hidden||!safe()){notify('Version '+wanted.version+' bereit. Installation nach Abschluss der aktuellen Aktion.');return;}
   applying=true;prepared=true;beginApply();notify('Version '+wanted.version+' wird installiert …');
   requireOK(await message(worker,'VAULT_ACTIVATE_UPDATE',{version:wanted.version,hash:wanted.hash},5000));
   await waitFor(()=>!reg.waiting&&!reg.installing&&reg.active?.state==='activated'&&navigator.serviceWorker.controller===reg.active,15000);
   const active=await info(reg.active);if(active.version!==wanted.version||active.hash!==wanted.hash)throw Error('Aktive Version stimmt nicht mit geprüftem Release überein.');
   pending=null;notify('Version '+wanted.version+' installiert. Vault startet neu …');reload();return;
  }catch(e){pending=null;notify('Update nicht bestätigt: '+e.message+' Lokale Daten bleiben unverändert.');if(prepared){applying=false;endApply(status)}}
  finally{running=false;report(status)}
 }
 async function check(manual=false){
  if(running||applying||document.hidden)return;
  if(!manual&&Date.now()-lastCheck<10000&&!pending)return;
  if(pending){await apply();return}
  running=true;lastCheck=Date.now();notify('Suche nach Updates …');
  try{
   if(!navigator.onLine)throw Error('Keine Internetverbindung.');
   if(!reg)reg=await deadline(navigator.serviceWorker.getRegistration(),4000);
   if(!reg)throw Error('Offline-Installation noch nicht bereit.');
   const active=reg.active;const installed=await info(active);
   if(installed.version!==version){
    // Normally only possible after external lifecycle activation. No reload while data entry is in progress.
    if(compareVersions(installed.version,version)<0)throw Error('Installierte Programmdateien stimmen nicht überein.');
    if(!safe()){notify('Neue Version aktiv. Neustart nach Abschluss der aktuellen Aktion.');lastCheck=0;return;}
    applying=true;beginApply();notify('Version '+installed.version+' aktiv. Vault startet neu …');reload();return;
   }
   const wanted=requireOK(await message(active,'VAULT_CHECK_RELEASE'));
   if(!versionParts(wanted.version)||!hashOK(wanted.hash))throw Error('Ungültige Release-Datei.');
   const order=compareVersions(wanted.version,version);
   if(order===0){if(wanted.hash!==installed.hash)throw Error('Versionsnummer bereits verwendet.');notify('Vault '+version+' ist aktuell.');return;}
   if(order<0){notify('Keine neuere Version verfügbar (Server: '+wanted.version+').');return;}
   notify('Version '+wanted.version+' gefunden. Programmdateien werden geprüft …');
   await stage(wanted);pending=wanted;notify('Version '+wanted.version+' bereit. Installation erfolgt automatisch, sobald Vault keine Aktion ausführt.');
  }catch(e){notify('Update nicht geprüft: '+e.message+' Lokale Daten bleiben unverändert.');}
  finally{running=false;report(status)}
  if(pending)await apply();
 }
 async function start(){
  if(started)return;started=true;
  if(!('serviceWorker'in navigator)){notify('Service Worker nicht verfügbar. HTTPS erforderlich.');return;}
  try{
   reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
   // On first install wait for verification and claim before asking for the release.
   if(!reg.active)await deadline(navigator.serviceWorker.ready,30000);
   if(!reg.active)reg=await navigator.serviceWorker.getRegistration();
   await waitFor(()=>reg.active?.state==='activated'&&!!navigator.serviceWorker.controller,20000);
   await check(true);
  }catch(e){notify('Offline-Installation / Update nicht bereit: '+e.message);}
  const onForeground=()=>{if(!document.hidden){if(pending)void apply();else void check()}};
  document.addEventListener('visibilitychange',onForeground);window.addEventListener('focus',onForeground);
  window.addEventListener('online',()=>{if(!document.hidden){if(pending)void apply();else void check(true)}});
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(!applying){lastCheck=0;void check(true)}});
  timer=setInterval(()=>{if(document.hidden)return;if(pending)void apply();else if(Date.now()-lastCheck>=300000)void check()},3000);
 }
 return {get state(){return state()},start,check:()=>check(true)};
}
