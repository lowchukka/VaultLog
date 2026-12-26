import * as V from './vault.js';
import {createUpdater} from './update.js';
const $=s=>document.querySelector(s),head=$('#head'),main=$('#main'),nav=$('#nav'),toastEl=$('#toast'),overlay=$('#overlay'),dialog=$('#dialog');
const icons={update:'<path d="M20 7v5h-5M4 17v-5h5"/><path d="M5 8a8 8 0 0 1 13-3l2 3M4 16l2 3a8 8 0 0 0 13-3"/>',home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 5-5 4 4 3-3 6 6"/>',video:'<rect x="3" y="5" width="14" height="14" rx="3"/><path d="m17 10 4-3v10l-4-3"/>',note:'<rect x="5" y="3" width="15" height="18" rx="2"/><path d="M3 7h4M3 12h4M3 17h4M10 8h6M10 12h6M10 16h4"/>',folder:'<path d="M3 7a2 2 0 0 1 2-2h5l2 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.7 2.5 2 .9 2.4-1.1 2.8 2.8-1.1 2.4.9 2 .3.1v3l-2.5.7-.9 2 1.1 2.4-2.8 2.8-2.4-1.1-2 .9-.7 2.5h-4l-.7-2.5-2-.9-2.4 1.1-2.8-2.8 1.1-2.4-.9-2L2 15v-4l2.5-.7.9-2-1.1-2.4 2.8-2.8 2.4 1.1Z" transform="translate(1 0) scale(.91)"/>',lock:'<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v3"/>',scan:'<path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M3 16v3a2 2 0 0 0 2 2h3M21 16v3a2 2 0 0 1-2 2h-3M9 10v1M15 10v1M12 10v4h-1M9 16c2 2 4 2 6 0"/>',plus:'<path d="M12 5v14M5 12h14"/>',chevron:'<path d="m9 6 6 6-6 6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',heart:'<path d="M20.8 8.6c0 4.7-8.8 10.2-8.8 10.2S3.2 13.3 3.2 8.6a4.6 4.6 0 0 1 8.8-1.8 4.6 4.6 0 0 1 8.8 1.8Z"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',list:'<path d="M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1"/>',trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7M14 10v7"/>',save:'<path d="M7 3h11l3 3v15H3V7Z"/><path d="M7 3v6M10 3v6M13 3v6M16 3v6M7 16h10"/>',more:'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 16v5h16v-5"/>',key:'<circle cx="8" cy="9" r="5"/><path d="m12 13 8 8m-3-3 3-3m-6 0 2-2"/>',back:'<path d="m14 5-7 7 7 7"/>',check:'<path d="m5 12 4 4L19 6"/>',shield:'<path d="M12 3 3 6v6c0 5 4 8 9 10 5-2 9-5 9-10V6Z"/><path d="m8 12 3 3 5-6"/>',file:'<path d="M6 3h8l5 5v13H6Z"/><path d="M14 3v6h5"/>',sort:'<path d="M4 6h16M4 12h11M4 18h6"/>',copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>'};
Object.assign(icons,{
  photo:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.6"/><path d="m3.5 17 5.2-5.2 4.1 4.1 2.8-2.8 5 5"/>',
  video:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="m10 8 6 4-6 4z"/>',
  note:'<rect x="4" y="3" width="16" height="18" rx="3"/><path d="M8 8h8M8 12h8M8 16h5"/>',
  home:'<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2h-4v-7H9v7H5a2 2 0 0 1-2-2z"/>',
  settings:'<circle cx="12" cy="12" r="3"/><path d="M10 3h4l.6 2.5 2 .8 2.2-1.3 2 2-1.3 2.2.8 2 2.7.6v3l-2.7.6-.8 2 1.3 2.2-2 2-2.2-1.3-2 .8L14 23h-4l-.6-2.9-2-.8-2.2 1.3-2-2 1.3-2.2-.8-2L1 14.8v-3l2.7-.6.8-2L3.2 7l2-2 2.2 1.3 2-.8z" transform="translate(2 1) scale(.83)"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  share:'<path d="M12 15V3m-4 4 4-4 4 4M8 9H5v12h14V9h-3"/>',
  sunset:'<path d="M4 16h16M8 16a4 4 0 0 1 8 0M12 4v3M5 8l2 2M19 8l-2 2M3 20h18"/>',
  moon:'<path d="M20 15a9 9 0 1 1-11-11 8 8 0 0 0 11 11z"/>',
  'zoom-in':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6M10.5 7.5v6"/>',
  'zoom-out':'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5M7.5 10.5h6"/>',
  minus:'<path d="M5 12h14"/>',
  pin:'<rect x="4" y="3" width="16" height="18" rx="3"/><g fill="currentColor" stroke="none"><circle cx="8" cy="8" r="1"/><circle cx="12" cy="8" r="1"/><circle cx="16" cy="8" r="1"/><circle cx="8" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="16" cy="12" r="1"/><circle cx="12" cy="16" r="1"/></g>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M5 19l2-2M17 7l2-2"/>',
  up:'<path d="m6 15 6-6 6 6"/>',down:'<path d="m6 9 6 6 6-6"/>',
  phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 18h4"/>',
  gesture:'<path d="M4 12h16M8 8l-4 4 4 4M16 8l4 4-4 4"/>'
});
const ico=n=>'<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(icons[n]||icons.file)+'</svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const button=(id,label,icon,cls='iconbutton',extra='')=>'<button type="button" class="'+cls+'" data-action="'+id+'" aria-label="'+esc(label)+'" title="'+esc(label)+'" '+extra+'>'+ico(icon)+(cls.includes('iconbutton')?'':' '+esc(label))+'</button>';
const brandMark=()=>'<svg class="brand-mark" viewBox="0 0 192 192" fill="none" stroke="currentColor" aria-hidden="true"><circle cx="95.5" cy="95.5" r="57.5" stroke-width="5.5"/><g stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><path d="M78 88V76a17.5 17.5 0 0 1 35 0v12"/><rect x="69" y="88" width="53" height="37" rx="8"/><path d="M95.5 101v10"/></g></svg>';
const labelType={photo:'Fotos',video:'Videos',note:'Notizen',folder:'Ordner',trash:'Papierkorb',favorites:'Favoriten',home:'Übersicht',settings:'Einstellungen',all:'Alle Inhalte'};
let config=null,key=null,items=[],screen='loading',tab='home',parent=null,query='',sort='new',filterFavorite=false,grid=true,detail=null,editor=null,draftCode='',restoreFile=null,busy=false,auth=false,generation=0,renderSeq=0,releaseLease=null,toastTimer,autoTimer,saveTimer,activity=Date.now(),urls=new Set(),pendingSave=null;
let pickerPending=false;
const displayDefaults={galleryTools:false,dates:true,count:true,filmstrip:true,viewerActions:false,homeSummary:true,recent:true,favoriteButtons:false,tabLabels:true,noteTools:true,noteLinks:true};
let displayPrefs={...displayDefaults,...(()=>{try{return JSON.parse(localStorage.getItem('vault.display.v1'))||{}}catch{return {}}})()};
function applyDisplay(){for(const [k,v] of Object.entries(displayDefaults))document.documentElement.dataset['show'+k[0].toUpperCase()+k.slice(1)]=String(displayPrefs[k]!==false)}
applyDisplay();
let galleryOptions=false,viewerIds=[],galleryScroll=0;
let theme=localStorage.getItem('vault-theme')||'dark';
if(!['dark','gray','light','system'].includes(theme))theme='dark';
document.documentElement.dataset.theme=theme;
const readPref=(name,fallback)=>{try{return JSON.parse(localStorage.getItem('vault.'+name+'.v1'))??fallback}catch{return fallback}};
const writePref=(name,value)=>localStorage.setItem('vault.'+name+'.v1',JSON.stringify(value));
const clamp=(v,min,max)=>Math.max(min,Math.min(max,v));
const MODULES=['photo','video','note','folder','favorites','trash'];
const TAB_IDS=['photo','video','home','note','settings'];
const PALETTES={C:'Blaugrün · Gold',A:'Grün · Blau',B:'Terrakotta · Salbei'};
let palette=readPref('palette','C'),colorStyle=readPref('color-style','original');
if(!Object.hasOwn(PALETTES,palette))palette='C';if(!['original','pastel'].includes(colorStyle))colorStyle='original';
document.documentElement.dataset.palette=palette;document.documentElement.dataset.colorStyle=colorStyle;
const SPLASH_DEFAULT={enabled:true,order:'logo-first',logoSeconds:.5,textSeconds:1.5,logoFadeMs:300,textFadeMs:300,exitFadeMs:300};
const holdOptions=Array.from({length:10},(_,i)=>(i+1)/2),fadeOptions=Array.from({length:31},(_,i)=>i*100);
function normalizeSplash(x){return {enabled:typeof x?.enabled==='boolean'?x.enabled:true,order:x?.order==='text-first'?'text-first':'logo-first',...Object.fromEntries(['logoSeconds','textSeconds','logoFadeMs','textFadeMs','exitFadeMs'].map(k=>[k,(k.endsWith('Ms')?fadeOptions:holdOptions).includes(x?.[k])?x[k]:SPLASH_DEFAULT[k]]))}}
let splashPrefs=normalizeSplash(readPref('splash',{})),settingsPage=null;
let modulePrefs=readPref('modules',{});modulePrefs={order:[...new Set([...(Array.isArray(modulePrefs?.order)?modulePrefs.order.filter(x=>MODULES.includes(x)):[]),...MODULES])],hidden:Array.isArray(modulePrefs?.hidden)?modulePrefs.hidden.filter(x=>MODULES.includes(x)):[],compact:!!modulePrefs?.compact};
let swipePrefs=readPref('swipe',{});swipePrefs={enabled:swipePrefs?.enabled!==false,sensitivity:['low','normal','high'].includes(swipePrefs?.sensitivity)?swipePrefs.sensitivity:'normal'};
let lockSeconds=readPref('lock-seconds',120);if(![30,60,120,300,600].includes(lockSeconds))lockSeconds=120;
let galleryColumns=null, pinFailures=readPref('pin-failures',0), pinRetryAt=readPref('pin-retry-at',0);
const delay=ms=>new Promise(r=>setTimeout(r,ms));
let splashRunning=true;
async function runSplash(ready){
  const el=$('#startup-splash');if(!splashPrefs.enabled){el.remove();await ready;$('#shell').inert=false;splashRunning=false;return}
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches,p=splashPrefs;
  const logo=el.querySelector('.startup-logo'),name=el.querySelector('.startup-name');
  const fade=(node,ms)=>{node.animate([{opacity:0},{opacity:1}],{duration:reduced?0:ms,fill:'forwards',easing:'ease-in-out'});return delay(reduced?0:ms)};
  const first=p.order==='text-first'?name:logo,second=first===logo?name:logo;
  await fade(first,first===logo?p.logoFadeMs:p.textFadeMs);await delay(p.logoSeconds*1000);
  await fade(second,second===logo?p.logoFadeMs:p.textFadeMs);await delay(p.textSeconds*1000);await ready;
  await el.animate([{opacity:1},{opacity:0}],{duration:reduced?0:p.exitFadeMs,fill:'forwards',easing:'ease-in-out'}).finished.catch(()=>{});
  el.remove();$('#shell').inert=false;splashRunning=false;
}
const fmtDate=n=>new Intl.DateTimeFormat('de-AT',{dateStyle:'medium'}).format(new Date(n));
const fmtDuration=n=>{const t=Math.floor(n);return (t>=3600?Math.floor(t/3600)+':'+String(Math.floor(t/60)%60).padStart(2,'0'):Math.floor(t/60))+':'+String(t%60).padStart(2,'0')};
const fmtSize=n=>n<1024?'0 KB':n<1024**2?(n/1024).toFixed(0)+' KB':n<1024**3?(n/1024**2).toFixed(1)+' MB':(n/1024**3).toFixed(2)+' GB';
const get=id=>items.find(m=>m.id===id);
const live=()=>items.filter(m=>!m.trash);
const checkSession=(g)=>{if(!key||g!==generation)throw Error('Tresor wurde gesperrt.')};
const alertError=e=>toast(e?.name==='NotAllowedError'?'Passkey-Vorgang abgebrochen oder nicht verfügbar.':e?.name==='QuotaExceededError'?'Nicht genügend lokaler Speicher.':e?.message||'Vorgang fehlgeschlagen.');
function toast(t){clearTimeout(toastTimer);toastEl.textContent=t;toastEl.hidden=false;toastTimer=setTimeout(()=>toastEl.hidden=true,5500)}
function clearURLs(){for(const url of urls)URL.revokeObjectURL(url);urls.clear()}
function objectURL(blob){const url=URL.createObjectURL(blob);urls.add(url);return url}
function revoke(url){URL.revokeObjectURL(url);urls.delete(url)}
function hideDialog(){overlay.hidden=true;dialog.replaceChildren()}
function showDialog(title,html){dialog.innerHTML='<div class="row between"><h2 id="dialog-title">'+esc(title)+'</h2>'+button('close-dialog','Schließen','back','iconbutton ghost')+'</div><div class="dialog-content">'+html+'</div>';overlay.hidden=false;dialog.querySelector('button')?.focus()}
function confirmation(title,body,action){showDialog(title,'<p class="pre">'+esc(body)+'</p><div class="actions"><button data-action="close-dialog">Abbrechen</button><button class="danger" data-action="'+action+'">Bestätigen</button></div>')}
function header(title,actions=''){head.classList.remove('settings-subheader');head.innerHTML='<h1>'+esc(title)+'</h1><div class="row">'+actions+(key?button('context-menu','Weitere Optionen','more','iconbutton ghost'):'')+'</div>'}
function renderNav(){nav.hidden=false;nav.innerHTML=[['photo','Fotos','photo'],['video','Videos','video'],['home','Home','home'],['note','Notizen','note'],['settings','Settings','settings']].map(([id,t,i])=>{const active=tab===id||(id==='settings'&&['folder','favorites','trash'].includes(tab))||(id==='home'&&tab==='all');return '<button type="button" data-action="tab" aria-label="'+t+'" data-id="'+id+'" class="'+(active?'active':'')+'" '+(active?'aria-current="page"':'')+'>'+ico(i)+'<span>'+t+'</span></button>'}).join('')}
function empty(icon,title,desc,action='',actionLabel=''){return '<div class="empty">'+ico(icon)+'<h3>'+esc(title)+'</h3><p class="muted">'+esc(desc)+'</p>'+(action?'<button class="primary" data-action="'+action+'">'+esc(actionLabel)+'</button>':'')+'</div>'}
function brand(subtitle){return '<div class="brand">'+brandMark()+'<h1>Vault</h1><p class="muted">'+esc(subtitle)+'</p></div>'}
function renderLocked(){contextId=null;noteRange=null;viewerCarry=null;cancelHold();resetGestureState();clearMediaCaches();head.classList.remove('settings-subheader');clearURLs();$('#shell').classList.remove('viewer-mode','viewer-chrome-hidden');head.replaceChildren();nav.hidden=true;hideDialog();main.className='';let body='';if(screen==='setup'){body=brand('Privater, lokaler Tresor')+'<div class="panel lock-panel"><h2>Vault einrichten</h2><p class="muted">Fotos, Videos und Notizen werden nur auf diesem Gerät verschlüsselt gespeichert.</p><button class="primary unlock" data-action="start-setup">'+ico('shield')+' Tresor erstellen</button><button data-action="restore-file">'+ico('upload')+' Backup wiederherstellen</button></div><p class="notice">Originale nach geprüftem Import selbst aus der Fotos-App entfernen. Ein verschlüsseltes Backup ist erforderlich, falls Browserdaten verloren gehen.</p>'}
else if(screen==='recovery-setup'){body=brand('Wiederherstellung sichern')+'<div class="panel lock-panel"><h2>Wiederherstellungsschlüssel</h2><p class="muted">Notiere oder speichere diesen Schlüssel sicher außerhalb der App. Er wird einmal erstellt. Du benötigst ihn nur für Wiederherstellung, Backups oder die Änderung von Entsperrmethoden.</p><div class="code" id="recovery-code">'+esc(draftCode)+'</div>'+button('copy-code','Schlüssel kopieren','copy','')+'<label class="check"><input id="confirm-code" type="checkbox"> Ich habe den Schlüssel sicher gespeichert.</label><button class="primary unlock" data-action="finish-setup">'+ico('scan')+' Face ID / Passkey einrichten</button><button data-action="setup-pin">'+ico('pin')+' App-PIN einrichten</button><button data-action="setup-recovery-only">Nur Wiederherstellungsschlüssel</button><button class="ghost" data-action="cancel-setup">Abbrechen</button><p class="notice">Ein kompatibler PRF-Passkey ist Voraussetzung für biometrische Entschlüsselung. Der Gerätecode kann durch iOS angeboten werden.</p></div>'}
else if(screen==='restore'){body=brand('Backup wiederherstellen')+'<div class="panel lock-panel"><p class="pre">'+esc(restoreFile?.name||'')+'</p><label>Wiederherstellungsschlüssel<input id="restore-code" type="password" autocomplete="off" spellcheck="false"></label><button class="primary" data-action="restore-submit">Backup prüfen und wiederherstellen</button><button class="ghost" data-action="cancel-setup">Abbrechen</button><div id="progress"></div></div>'}
else if(screen==='pin-setup'){body=brand('App-PIN einrichten')+'<div class="panel lock-panel"><p class="notice">6–12 Ziffern. Eine kurze PIN schützt schwächer als Face ID, insbesondere bei Zugriff auf kopierte Browserdaten.</p><label>App-PIN<input id="new-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label><label>PIN wiederholen<input id="repeat-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label><button class="primary" data-action="setup-pin-submit">Tresor mit PIN erstellen</button><button data-action="pin-setup-back">Zurück</button></div>'}
else if(screen==='locked'){const alternate=!!(config?.passkey||config?.pin);body=brand('Tresor gesperrt')+'<div class="panel lock-panel">'+(config?.passkey?'<button class="primary unlock" data-action="unlock-passkey">'+ico('scan')+' Mit Face ID entsperren</button><p class="muted tiny">iOS kann alternativ den Gerätecode anbieten.</p>':'')+(config?.pin?'<label>App-PIN<input id="unlock-pin" type="password" inputmode="numeric" autocomplete="off" maxlength="12"></label><button class="'+(config?.passkey?'':'primary')+' unlock" data-action="unlock-pin">'+ico('pin')+' Mit PIN entsperren</button>':'')+(alternate?'<details class="recovery-details"><summary>Wiederherstellungsschlüssel verwenden</summary>':'')+'<label>Wiederherstellungsschlüssel<input id="unlock-code" type="password" autocomplete="off" spellcheck="false"></label><button class="'+(alternate?'':'primary')+'" data-action="unlock-recovery">Mit Schlüssel entsperren</button>'+(alternate?'</details>':'')+'</div><p class="muted tiny">Vault '+V.VERSION+' · Lokale Speicherung</p>'}

else{body=brand('Vault')+'<p class="muted">'+(screen==='error'?'Speicher nicht verfügbar. Öffne Vault über HTTPS in Safari.':'Wird geladen …')+'</p>'}
main.innerHTML='<section class="locked">'+body+'<p id="locked-update-status" class="muted update-lock-status" role="status" hidden></p></section>';main.scrollTop=0;setBusy(busy)}
function setBusy(x){busy=x;for(const b of document.querySelectorAll('button')){if(!b.dataset.busyDisabled&&x&&b.dataset.action!=='lock'){b.dataset.busyDisabled=b.disabled?'was':'yes';b.disabled=true}else if(!x&&b.dataset.busyDisabled){if(b.dataset.busyDisabled==='yes')b.disabled=false;delete b.dataset.busyDisabled}}updateUi();if(!x)scheduleQuality()}
async function acquireLease(){if(releaseLease)return;if(!navigator.locks?.request)throw Error('Dieser Browser unterstützt keine sichere Mehrfenster-Sperre.');await new Promise((resolve,reject)=>{navigator.locks.request('PrivateVault-session:'+location.pathname.replace(/index\.html$/,''),{mode:'exclusive',ifAvailable:true},async l=>{if(!l){reject(Error('Vault ist bereits in einem anderen Fenster geöffnet.'));return}await new Promise(r=>{releaseLease=r;resolve()})}).catch(reject)})}
function freeLease(){if(releaseLease){const r=releaseLease;releaseLease=null;r()}}
async function operation(fn){if(busy)return;setBusy(true);try{return await fn()}catch(e){alertError(e)}finally{setBusy(false);if(!key)freeLease()}}
function showProgress(t,f){const p=$('#progress');if(p)p.innerHTML='<div class="inline-status">'+esc(t)+'</div><div class="progress"><progress max="1" value="'+Math.max(0,Math.min(1,f||0))+'"></progress></div>'}
async function unlock(raw){try{await acquireLease();clearTimeout(toastTimer);toastEl.hidden=true;if(document.hidden)throw Error('Tresor kann nur im Vordergrund entsperrt werden.');key=await V.masterKey(raw);generation++;items=await V.cleanupOrphans(key);screen='open';tab='home';settingsPage=null;parent=null;query='';detail=null;editor=null;activity=Date.now();render();navigator.storage?.persist?.().catch(()=>{});resetTimer()}catch(e){key=null;freeLease();throw e}finally{raw.fill(0)}}
function lock(message=''){if(!key)return;settingsPage=null;galleryColumns=null;viewerIds=[];galleryScroll=0;galleryOptions=false;generation++;key=null;items=[];editor=null;detail=null;parent=null;query='';clearTimeout(saveTimer);clearTimeout(autoTimer);const saving=pendingSave;pendingSave=null;hideDialog();clearURLs();screen='locked';renderLocked();if(!busy){if(saving)saving.finally(()=>{if(!key&&!busy)freeLease()}).catch(()=>{});else freeLease();}if(message)toast(message)}
function resetTimer(){clearTimeout(autoTimer);if(key)autoTimer=setTimeout(()=>lock('Tresor wegen Inaktivität gesperrt.'),lockSeconds*1000)}
function tile(type,count,sub){return '<button class="tile" data-action="section" data-id="'+type+'"><div class="row">'+'<span class="module-icon mod-'+type+'">'+ico(type==='favorites'?'heart':type)+'</span>'+'</div><div><h3>'+labelType[type]+'</h3><small>'+esc(count+' '+sub)+'</small></div><span class="tile-arrow">'+ico('chevron')+'</span></button>'}
function home(){main.className='home-main';header('Vault',button('add','Hinzufügen','plus')+button('lock','Tresor sperren','lock','iconbutton ghost'));const a=live();main.innerHTML='<div class="stack"><div class="hero vault-summary"><div class="row"><span class="seal">'+brandMark()+'</span><div class="grow"><h3>Privater Tresor</h3><small>Lokaler Speicher · verschlüsselt</small></div><span class="badge-inline">'+ico('check')+'</span></div><div class="row between"><span class="muted">'+a.length+' Inhalte</span><strong>'+fmtSize(a.reduce((n,m)=>n+m.size,0))+'</strong></div></div><div class="section-title"><h2>Module</h2></div><div class="grid module-grid '+(modulePrefs.compact?'compact':'')+'">'+modulePrefs.order.filter(x=>!modulePrefs.hidden.includes(x)).map(x=>tile(x,x==='trash'?items.filter(m=>m.trash).length:x==='favorites'?a.filter(m=>m.favorite).length:a.filter(m=>m.type===x).length,x==='favorites'||x==='trash'?'Einträge':labelType[x])).join('')+'</div><div class="section-title recent-heading"><h2>Zuletzt hinzugefügt</h2><button class="ghost" data-action="section" data-id="all">Alle</button></div><div id="results" class="stack">'+(a.length?a.filter(m=>m.type!=='folder').sort((x,y)=>y.created-x.created).slice(0,5).map(listItem).join('')||empty('folder','Keine Medien oder Notizen','Importiere Inhalte oder erstelle eine Notiz.','add','Hinzufügen'):empty('lock','Noch keine Inhalte','Importiere Fotos und Videos oder erstelle eine Notiz.','add','Hinzufügen'))+'</div></div>';hydrateThumbs()}
function heart(m){return button('favorite',m.favorite?'Favorit entfernen':'Als Favorit markieren','heart','iconbutton heart'+(m.favorite?' on':''),'data-id="'+m.id+'" aria-pressed="'+m.favorite+'"')}
function thumb(m){return '<span class="thumb" '+(m.thumb?'data-thumb="'+m.id+'"':'')+'>'+ico(m.type)+'</span>'}
function listItem(m){return '<article class="list-card"><button class="open" data-action="open" data-id="'+m.id+'">'+thumb(m)+'<span class="grow"><span class="title">'+esc(m.title||'Ohne Titel')+'</span><small>'+esc(m.type==='folder'?'Ordner':m.type==='note'?(m.body?.replace(/\s+/g,' ').slice(0,60)||fmtDate(m.updated)):fmtDate(m.created)+' · '+fmtSize(m.size))+'</small></span></button>'+(m.trash?button('restore-item','Wiederherstellen','back','iconbutton ghost','data-id="'+m.id+'"'):heart(m))+'</article>'}
function gridItem(m){const video=m.type==='video',label=esc(m.title||'Ohne Titel');return '<article class="media-cell"><button class="open" data-action="open" data-id="'+m.id+'" aria-label="'+label+'">'+thumb(m)+'</button>'+(video?'<span class="video-mark">'+ico('video')+(Number.isFinite(m.duration)?'<span>'+fmtDuration(m.duration)+'</span>':'')+'</span>':'')+(m.favorite?'<span class="favorite-mark" aria-hidden="true">'+ico('heart')+'</span>':'')+'</article>'}
function galleryGroups(a){if(!displayPrefs.dates||!['new','old'].includes(sort))return '<div class="media-grid'+(galleryColumns?' cols-'+galleryColumns:'')+'">'+a.map(gridItem).join('')+'</div>';const groups=new Map();for(const m of a){const day=fmtDate(m.created);if(!groups.has(day))groups.set(day,[]);groups.get(day).push(m)}return [...groups].map(([day,entries])=>'<section class="gallery-day"><h2>'+esc(day)+'</h2><div class="media-grid'+(galleryColumns?' cols-'+galleryColumns:'')+'">'+entries.map(gridItem).join('')+'</div></section>').join('')}
function isGallery(){return ['photo','video'].includes(tab)}
function gallerySection(){main.className='gallery-main';const active=!!(query||filterFavorite||parent||sort!=='new');header(labelType[tab],button('add','Hinzufügen','plus')+button('lock','Tresor sperren','lock','iconbutton ghost'));main.innerHTML='<div class="gallery-toolbar"><div id="count" class="muted grow"></div>'+button('gallery-options','Suchen und filtern','search','iconbutton'+(active?' active-filter':''),'aria-expanded="'+galleryOptions+'"')+(grid?button('gallery-density-in','Größere Vorschauen','zoom-in','iconbutton')+button('gallery-density-out','Kleinere Vorschauen','zoom-out','iconbutton'):'')+button('toggle-grid','Ansicht wechseln',grid?'list':'grid','iconbutton','aria-pressed="'+grid+'"')+'</div><div class="gallery-options stack" '+(galleryOptions?'':'hidden')+'><div class="searchbar"><div class="search-wrap">'+ico('search')+'<input id="search" type="search" placeholder="Suchen" aria-label="Suchen" value="'+esc(query)+'"></div>'+button('favorite-filter','Favoriten filtern','heart','iconbutton heart'+(filterFavorite?' on':''),'aria-pressed="'+filterFavorite+'"')+'</div><div class="gallery-filters"><select id="sort" aria-label="Sortieren"><option value="new">Neueste zuerst</option><option value="old">Älteste zuerst</option><option value="az">A–Z</option><option value="za">Z–A</option></select><select id="folder-filter" aria-label="Ordner filtern"><option value="">Alle Ordner</option>'+live().filter(m=>m.type==='folder').map(m=>'<option value="'+m.id+'">'+esc(m.title)+'</option>').join('')+'</select></div></div><div id="results"></div>';$('#sort').value=sort;$('#folder-filter').value=parent||'';renderResults()}

function folderOptions(exclude=null,selected=null){const blocked=new Set(exclude?[exclude]:[]);let changed=true;while(changed){changed=false;for(const m of items)if(blocked.has(m.parent)&&!blocked.has(m.id)){blocked.add(m.id);changed=true}}return '<option value="">Kein Ordner</option>'+live().filter(m=>m.type==='folder'&&!blocked.has(m.id)).sort((a,b)=>a.title.localeCompare(b.title,'de')).map(m=>'<option value="'+m.id+'" '+(m.id===selected?'selected':'')+'>'+esc(m.title)+'</option>').join('')}
function section(){if(isGallery()){gallerySection();return}const folder=parent?get(parent):null;header(folder?.title||labelType[tab]||'Vault',(folder&&tab==='folder'?button('edit-folder','Ordner bearbeiten','more'):'')+button('add','Hinzufügen','plus')+button('lock','Tresor sperren','lock','iconbutton ghost'));main.innerHTML='<div class="stack">'+(parent?'<div class="crumb"><button data-action="folder-up">'+ico('back')+' '+esc(folder?.parent?get(folder.parent)?.title||'Ordner':'Ordner')+'</button></div>':'')+'<div class="searchbar"><div class="search-wrap">'+ico('search')+'<input id="search" type="search" placeholder="Suchen" aria-label="Suchen" value="'+esc(query)+'"></div>'+button('favorite-filter','Favoriten filtern','heart','iconbutton heart'+(filterFavorite?' on':''),'aria-pressed="'+filterFavorite+'"')+'</div><div class="filters"><select id="sort" aria-label="Sortieren"><option value="new">Neueste zuerst</option><option value="old">Älteste zuerst</option><option value="az">A–Z</option><option value="za">Z–A</option></select><select id="folder-filter" aria-label="Ordner filtern"><option value="">Alle Ordner</option>'+live().filter(m=>m.type==='folder').map(m=>'<option value="'+m.id+'">'+esc(m.title)+'</option>').join('')+'</select>'+button('toggle-grid','Ansicht wechseln',grid?'list':'grid','iconbutton','aria-pressed="'+grid+'"')+'</div><div id="count" class="muted"></div><div id="results"></div></div>';$('#sort').value=sort;$('#folder-filter').value=parent||'';if(tab==='folder'||tab==='trash'){ $('#folder-filter').disabled=true }renderResults()}
function filtered(){let a=tab==='trash'?items.filter(m=>m.trash):live();if(tab==='favorites')a=a.filter(m=>m.favorite);else if(tab==='folder')a=a.filter(m=>m.parent===parent&&(parent!==null||m.type==='folder'));else if(['photo','video','note'].includes(tab))a=a.filter(m=>m.type===tab);if(tab!=='folder'&&tab!=='trash'&&parent)a=a.filter(m=>m.parent===parent);if(filterFavorite)a=a.filter(m=>m.favorite);if(query){const q=query.toLocaleLowerCase('de');a=a.filter(m=>(m.title+' '+(m.type==='note'?(m.body+' '+(m.links||[]).map(l=>l.title+' '+l.url).join(' ')):'')).toLocaleLowerCase('de').includes(q))}return a.sort((a,b)=>sort==='az'?a.title.localeCompare(b.title,'de'):sort==='za'?b.title.localeCompare(a.title,'de'):sort==='old'?a.created-b.created:b.created-a.created)}
function renderResults(){clearURLs();const a=filtered(),useGrid=grid&&isGallery();if(isGallery())$('[data-action=gallery-options]')?.classList.toggle('active-filter',!!(query||filterFavorite||parent||sort!=='new'));$('#count').textContent=isGallery()?a.length+' '+(tab==='photo'?(a.length===1?'Foto':'Fotos'):(a.length===1?'Video':'Videos'))+(useGrid&&['new','old'].includes(sort)?' · Importdatum':''):a.length+' '+(a.length===1?'Eintrag':'Einträge');const target=$('#results');target.className=useGrid?'gallery-days':'stack';target.innerHTML=a.length?(useGrid?galleryGroups(a):a.map(listItem).join('')):empty(tab==='favorites'?'heart':tab==='trash'?'trash':tab==='all'?'folder':tab,'Keine Inhalte',query?'Keine passenden Einträge gefunden.':tab==='trash'?'Der Papierkorb ist leer.':tab==='favorites'?'Markiere Einträge mit dem Herz.':'Füge neue Inhalte hinzu.',!query&&['folder','photo','video','note','all'].includes(tab)?'add':'','Hinzufügen');if(!a.length)target.className='stack';updateDensityButtons();hydrateThumbs()}
// Decrypted media is session-only. All object URLs and retained references are
// released on lock; preview work cannot publish into a later session.
let thumbRun=0,mediaEpoch=0,qualityTimer=0,qualityJob=null;
const previewURLs=new Map(),previews=new Map(),previewPending=new Map(),originals=new Map(),thumbWorkURLs=new Set(),qualityChecked=new Set();
let previewBytes=0;
const PREVIEW_LIMIT=32*1024**2, ORIGINAL_LIMIT=48*1024**2, DECODE_LIMIT=96*1024**2;
function previewURLFor(id,blob){const old=previewURLs.get(id);if(old?.blob===blob)return old.url;const url=URL.createObjectURL(blob);previewURLs.set(id,{blob,url});if(old){urls.add(old.url);requestAnimationFrame(()=>{if(!document.querySelector('[src="'+old.url+'"]'))revoke(old.url)})}return url}
function prunePreviewURLs(){for(const [id,e] of previewURLs){if(!previews.has(id)&&!document.querySelector('[src="'+e.url+'"]')){URL.revokeObjectURL(e.url);previewURLs.delete(id)}}}
function rememberPreview(id,blob){
  if(previews.has(id))previewBytes-=previews.get(id).size;
  previews.delete(id);previews.set(id,blob);previewBytes+=blob.size;
  while(previews.size>96||previewBytes>PREVIEW_LIMIT){const [old,b]=previews.entries().next().value;previewBytes-=b.size;previews.delete(old)}
}
function cachedPreview(id){const b=previews.get(id);if(b){previews.delete(id);previews.set(id,b)}return b}
function getPreview(m){
  const found=cachedPreview(m.id);if(found)return Promise.resolve(found);
  if(previewPending.has(m.id))return previewPending.get(m.id);
  const g=generation,epoch=mediaEpoch;
  const job=V.thumbBlob(key,m).then(blob=>{checkSession(g);if(epoch!==mediaEpoch)throw Error('Ansicht beendet.');rememberPreview(m.id,blob);return blob}).finally(()=>{if(previewPending.get(m.id)===job)previewPending.delete(m.id)});
  previewPending.set(m.id,job);return job;
}
function mountThumb(el,blob){
  if(!el.isConnected||!key)return;
  const old=el.querySelector('img');if(old&&urls.has(old.src))revoke(old.src);
  const img=new Image();img.alt='';img.draggable=false;img.decoding='async';
  if(el.closest('.media-grid'))img.loading='lazy';
  img.onload=()=>{if(img.isConnected){el.dataset.previewSize=String(Math.max(img.naturalWidth,img.naturalHeight));scheduleQuality()}};
  img.src=previewURLFor(el.dataset.thumb,blob);
  if(old){const apply=()=>{if(key&&el.isConnected&&el.querySelector('img')===old){el.replaceChildren(img);el.dataset.previewSize=String(Math.max(img.naturalWidth,img.naturalHeight))}};if(img.decode)img.decode().then(apply).catch(()=>{});else img.onload=apply}else el.replaceChildren(img);
}
async function hydrateThumbs(){
  const run=++thumbRun,g=generation,seq=renderSeq,elements=[...main.querySelectorAll('[data-thumb]')],missing=[];
  for(const el of elements){const b=cachedPreview(el.dataset.thumb);if(b)mountThumb(el,b);else missing.push(el)}
  // Prioritize visible cells; do not make a viewport wait behind an offscreen grid.
  const rect=main.getBoundingClientRect(),distance=el=>{const r=el.getBoundingClientRect();return Math.max(0,rect.top-r.bottom,r.top-rect.bottom)};
  missing.sort((a,b)=>distance(a)-distance(b));
  for(const el of missing){if(!key||run!==thumbRun||g!==generation||seq!==renderSeq)return;try{const m=get(el.dataset.thumb);if(!m)continue;const blob=await getPreview(m);if(!key||run!==thumbRun||g!==generation||seq!==renderSeq)return;if(el.isConnected&&!el.querySelector('img'))mountThumb(el,blob)}catch{/* placeholder remains */}}
}
function dropOriginal(id){const e=originals.get(id);if(!e)return;originals.delete(id);if(e.image){e.image.removeAttribute('src');e.image=null}if(e.url)URL.revokeObjectURL(e.url)}
function clearOriginals(){for(const id of originals.keys())dropOriginal(id)}
function clearMediaCaches(){
  mediaEpoch++;thumbRun++;clearTimeout(qualityTimer);qualityTimer=0;qualityJob=null;
  clearOriginals();for(const e of previewURLs.values())URL.revokeObjectURL(e.url);previewURLs.clear();previews.clear();previewPending.clear();previewBytes=0;qualityChecked.clear();
  for(const url of thumbWorkURLs)URL.revokeObjectURL(url);thumbWorkURLs.clear();
}
function trimOriginals(current,near){
  const keep=new Set([current.id,...near.map(m=>m.id)]);
  for(const id of originals.keys())if(!keep.has(id))dropOriginal(id);
  let bytes=originals.get(current.id)?.size||current.size,pixels=originals.get(current.id)?.pixels||0;
  for(const m of near){const e=originals.get(m.id);if(!e)continue;if(bytes+e.size>ORIGINAL_LIMIT||pixels+(e.pixels||0)>DECODE_LIMIT)dropOriginal(m.id);else{bytes+=e.size;pixels+=e.pixels||0}}
}
function loadOriginal(m){
  if(originals.has(m.id))return originals.get(m.id);
  const g=generation,e={size:m.size,pixels:0,url:null,image:null,ready:false,promise:null};
  originals.set(m.id,e);
  const guard=()=>{checkSession(g);if(originals.get(m.id)!==e)throw Error('Ansicht beendet.')};
  e.promise=(async()=>{
    try{
      const blob=await V.mediaBlob(key,m,guard);guard();e.url=URL.createObjectURL(blob);
      if(m.type==='photo'){
        const img=new Image();e.image=img;img.src=e.url;
        if(img.decode)await img.decode();else await new Promise((ok,fail)=>{if(img.complete){img.naturalWidth?ok():fail(Error('Format'));return}img.onload=ok;img.onerror=fail});
        guard();e.pixels=img.naturalWidth*img.naturalHeight*4;
      }
      guard();e.ready=true;return e;
    }catch(error){if(originals.get(m.id)===e)dropOriginal(m.id);throw error}
  })();
  return e;
}
function warmViewer(m,a,i,seq){
  const near=[a[i+1],a[i-1]].filter(x=>x?.type==='photo'&&x.thumb&&x.size<=24*1024**2);
  trimOriginals(m,near);
  (async()=>{try{await loadOriginal(m).promise}catch{return}
    for(const n of near){
      if(!key||seq!==renderSeq||detail!==m.id)return;
      const used=[...originals.values()].reduce((sum,e)=>sum+e.size,0),pixels=[...originals.values()].reduce((sum,e)=>sum+e.pixels,0);
      if(!originals.has(n.id)&&(used+n.size>ORIGINAL_LIMIT||pixels>=DECODE_LIMIT))continue;
      try{const entry=await loadOriginal(n).promise;if(!key||seq!==renderSeq||detail!==m.id)return;
        trimOriginals(m,near);if(originals.get(n.id)!==entry)continue;
        const el=main.querySelector('.viewer-peek [data-thumb="'+n.id+'"]');if(el){const old=el.querySelector('img');if(old&&urls.has(old.src))revoke(old.src);const img=new Image();img.alt='';img.src=entry.url;el.replaceChildren(img)}
      }catch{/* the encrypted preview remains available */}
    }
  })();
}
function scheduleQuality(){
  if(qualityTimer||qualityJob||!key||busy||detail||!isGallery()||!grid)return;
  qualityTimer=setTimeout(()=>{qualityTimer=0;void upgradeVisiblePreview()},180);
}
async function upgradeVisiblePreview(){
  if(!key||busy||detail||qualityJob||!isGallery()||!grid||document.hidden)return;
  const r=main.getBoundingClientRect(),el=[...main.querySelectorAll('.media-grid [data-preview-size="360"]')].find(el=>{
    const b=el.getBoundingClientRect(),m=get(el.dataset.thumb);return m&&!m.trash&&m.type==='photo'&&!qualityChecked.has(m.id)&&b.bottom>=r.top&&b.top<=r.bottom});
  if(!el)return;
  const m=get(el.dataset.thumb),g=generation,epoch=mediaEpoch,job={};qualityJob=job;
  const guard=()=>{checkSession(g);if(epoch!==mediaEpoch||busy||detail||!isGallery()||!get(m.id)||get(m.id).trash)throw Error('Vorschau pausiert.')};
  try{
    guard();const orig=await V.mediaBlob(key,m,guard);guard();
    const {thumbnail,longEdge}=await makeThumb(orig,'photo');guard();
    if(thumbnail&&longEdge>360){
      await V.replaceThumb(key,m,thumbnail,guard);guard();rememberPreview(m.id,thumbnail);
      for(const node of main.querySelectorAll('[data-thumb="'+m.id+'"]'))mountThumb(node,thumbnail);
    }
    qualityChecked.add(m.id);
  }catch{if(key&&g===generation&&epoch===mediaEpoch&&!busy&&!detail&&isGallery())qualityChecked.add(m.id)}
  finally{if(qualityJob===job){qualityJob=null;scheduleQuality()}}
}
main.addEventListener('scroll',scheduleQuality,{passive:true});
function updateSafe(){return !splashRunning&&!busy&&!auth&&!editor&&!pendingSave&&!detail&&!pickerPending&&!restoreFile&&overlay.hidden&&['locked','setup','open'].includes(screen)&&!(screen!=='open'&&releaseLease)&&!document.activeElement?.matches('input:not([type=checkbox]),textarea,select')}
const updater=createUpdater({version:V.VERSION,safe:updateSafe,beginApply:()=>{setBusy(true);if(key)lock();document.activeElement?.blur();for(const el of main.querySelectorAll('input,textarea,select')){if(!el.disabled){el.dataset.updateDisabled='1';el.disabled=true}}},endApply:message=>{for(const el of main.querySelectorAll('[data-update-disabled]')){el.disabled=false;delete el.dataset.updateDisabled}setBusy(false);if(!key)freeLease();toast(message)},report:()=>updateUi()});
function updateUi(){const u=updater.state,status=$('#update-status'),b=$('#settings-update'),locked=$('#locked-update-status');if(status)status.textContent=u.status;if(b){b.disabled=busy||u.running||u.applying;b.setAttribute('aria-busy',String(u.running||u.applying));}if(locked){locked.hidden=!u.applying;locked.textContent=u.applying?u.status:''}}
function updatePanel(){return '<div class="section-title"><h2>App-Update</h2></div><div class="setting-group update-card"><div class="setting-row"><span>Installierte Version</span><strong>'+esc(V.VERSION)+'</strong></div><div class="setting-row"><span>Automatische Aktualisierung<small>Beim Öffnen und alle 5 Minuten im Vordergrund</small></span><strong class="update-active">'+ico('check')+' Aktiv</strong></div><button id="settings-update" class="setting-row settings-update-action" data-action="check-update" aria-busy="false"><span class="update-icon">'+ico('update')+'</span><span class="grow"><strong>Nach Updates suchen</strong><small id="update-status" role="status" aria-live="polite" aria-atomic="true">'+esc(updater.state.status)+'</small></span>'+ico('chevron')+'</button></div>'}
const settingsRow=(title,desc,id,icon='settings')=>'<button class="setting-row settings-link" data-action="settings-page" data-id="'+id+'"><span class="settings-symbol">'+ico(icon)+'</span><span class="grow"><strong>'+esc(title)+'</strong>'+(desc?'<small>'+esc(desc)+'</small>':'')+'</span>'+ico('chevron')+'</button>';
const group=(title,body)=>'<section class="settings-group"><h3>'+esc(title)+'</h3><div class="setting-group">'+body+'</div></section>';
const themes={light:'Hell',gray:'Grau',dark:'Dunkel',system:'System'};
const selectOpts=(opts,current)=>opts.map(([value,label])=>'<option value="'+esc(value)+'" '+(String(current)===String(value)?'selected':'')+'>'+esc(label)+'</option>').join('');
const switchRow=(id,label,checked,desc='')=>'<label class="setting-row switch-row"><span class="grow">'+esc(label)+(desc?'<small>'+esc(desc)+'</small>':'')+'</span><input type="checkbox" role="switch" id="'+id+'" '+(checked?'checked':'')+'><span class="toggle-track" aria-hidden="true"></span></label>';
function splashControl(){const p=splashPrefs,off=p.enabled?'':' disabled',hold=holdOptions.map(n=>[n,n.toFixed(1).replace('.',',')+' s']),fade=fadeOptions.map(n=>[n,n?(n/1000).toFixed(1).replace('.',',')+' s':'0 s · Sofort']),field=(id,label,opts,value)=>'<label for="'+id+'">'+label+'</label><select id="'+id+'"'+off+'>'+selectOpts(opts,value)+'</select>';return '<div class="splash-controls">'+switchRow('splashEnabled','Splashscreen anzeigen',p.enabled)+field('splashOrder','Reihenfolge',[['logo-first','Logo zuerst'],['text-first','Schriftzug zuerst']],p.order)+field('splashLogoSeconds',p.order==='logo-first'?'Logo allein':'Schriftzug allein',hold,p.logoSeconds)+field('splashTextSeconds','Logo und Schriftzug',hold,p.textSeconds)+field('logoFadeMs','Logo einblenden',fade,p.logoFadeMs)+field('textFadeMs','Schriftzug einblenden',fade,p.textFadeMs)+field('exitFadeMs','Zur App überblenden',fade,p.exitFadeMs)+'<p class="notice">'+(p.enabled?'Gesamtdauer ca. '+(p.logoSeconds+p.textSeconds+(p.logoFadeMs+p.textFadeMs+p.exitFadeMs)/1000).toFixed(1).replace('.',',')+' s.':'Splashscreen deaktiviert.')+' Wirksam beim nächsten vollständigen App-Start.</p></div>'}
function settings(){const title={interface:'Oberfläche',appearance:'Darstellung',modules:'Modulverwaltung',gestures:'Wischgesten',splash:'Splashscreen',security:'Sicherheit',backup:'Datensicherung & Import',update:'App aktualisieren',diagnostic:'Diagnose',contents:'Inhalte verwalten'};header(settingsPage?title[settingsPage]:'Settings',(settingsPage?button('back','Zurück','back','iconbutton ghost'):'')+button('lock','Tresor sperren','lock','iconbutton ghost'));main.className='settings-main';if(settingsPage){head.classList.add('settings-subheader');head.innerHTML=button('back','Zurück','back','iconbutton ghost')+'<h1>'+esc(title[settingsPage])+'</h1>'+button('lock','Tresor sperren','lock','iconbutton ghost')}else head.classList.remove('settings-subheader');let body='';
 if(!settingsPage){body=group('App',settingsRow('Modulverwaltung',modulePrefs.order.filter(x=>!modulePrefs.hidden.includes(x)).length+' sichtbare Module','modules','grid')+settingsRow('Sicherheit','Face ID / PIN / automatische Sperre','security','lock')+settingsRow('Inhalte verwalten','Ordner, Favoriten, Papierkorb','contents','folder'))+group('Design & Bedienung',settingsRow('Darstellung',themes[theme],'appearance','sun')+settingsRow('Oberfläche','Ein- und ausblendbare Elemente','interface','grid')+settingsRow('Wischgesten',swipePrefs.enabled?'Im Seiteninhalt aktiv':'Nur Menüleiste','gestures','gesture')+settingsRow('Splashscreen',splashPrefs.enabled?'Aktiv':'Aus','splash','phone'))+group('System',settingsRow('Datensicherung & Import','Verschlüsselte lokale Sicherung','backup','download')+settingsRow('App aktualisieren',V.VERSION,'update','update')+settingsRow('Diagnose','Speicherstatus und Gerätefunktionen','diagnostic','info'))+'<p class="settings-footer muted">Vault '+V.VERSION+'<br>Lokale Speicherung</p>'}
 else if(settingsPage==='appearance'){body=group('Darstellungsmodus','<div class="theme-choices">'+Object.entries(themes).map(([id,label])=>'<button data-action="theme-choice" data-id="'+id+'" class="theme-choice" aria-pressed="'+(theme===id)+'">'+ico(id==='light'?'sun':id==='system'?'phone':id==='gray'?'sunset':'moon')+'<span>'+label+'</span></button>').join('')+'</div><label class="theme-select-fallback">Darstellungsmodus<select id="theme">'+selectOpts(Object.entries(themes),theme)+'</select></label>')+group('Farbwirkung','<div class="theme-choices style-choices">'+[['original','Original'],['pastel','Pastell']].map(([id,label])=>'<button class="theme-choice" data-action="color-style" data-id="'+id+'" aria-pressed="'+(colorStyle===id)+'">'+label+'</button>').join('')+'</div><label>Farbpalette<select id="palette">'+selectOpts(Object.entries(PALETTES),palette)+'</select></label><div class="palette-preview" aria-hidden="true">'+[0,1,2,3,4,5].map(i=>'<i class="swatch-'+i+'"></i>').join('')+'</div>')+group('Kachelansicht',switchRow('compact-modules','Kompakte Modulkacheln',modulePrefs.compact))+group('Splashscreen',splashControl())}
 else if(settingsPage==='interface'){body=displayMenu(false)}
 else if(settingsPage==='contents'){body=group('Inhalte',['folder','favorites','trash'].map(id=>'<button class="setting-row settings-link" data-action="section" data-id="'+id+'"><span class="settings-symbol">'+ico(id==='favorites'?'heart':id)+'</span><span class="grow">'+labelType[id]+'</span>'+ico('chevron')+'</button>').join(''))}
 else if(settingsPage==='modules'){body=group('Dashboard',modulePrefs.order.map((id,i)=>'<div class="module-setting"><label class="setting-row switch-row"><span class="grow">'+esc(labelType[id])+'</span><input type="checkbox" role="switch" data-module="'+id+'" '+(!modulePrefs.hidden.includes(id)?'checked':'')+'><span class="toggle-track" aria-hidden="true"></span></label><div class="module-order">'+button('module-up','Nach oben','up','iconbutton ghost','data-id="'+id+'" '+(!i?'disabled':''))+button('module-down','Nach unten','down','iconbutton ghost','data-id="'+id+'" '+(i===modulePrefs.order.length-1?'disabled':''))+'</div></div>').join('')+'<button class="setting-row" data-action="modules-reset"><span>Standard wiederherstellen</span>'+ico('update')+'</button>')+'<p class="notice">Die Modulverwaltung ändert das Dashboard, nicht die fünf festen Reiter. Alle Inhalte bleiben erhalten.</p>'}
 else if(settingsPage==='gestures'){body=group('Wischgesten',switchRow('swipe-enabled','Reiterwischen im Seiteninhalt',swipePrefs.enabled,'Menüleiste bleibt immer wischbar.')+'<label>Empfindlichkeit<select id="swipe-sensitivity">'+selectOpts([['low','Niedrig'],['normal','Normal'],['high','Hoch']],swipePrefs.sensitivity)+'</select></label><p class="notice">In der Galerie haben Scrollen, Pinch und Medienwischen Vorrang. Die Menüleiste bleibt wischbar.</p>')}
 else if(settingsPage==='splash'){body=group('Splashscreen',splashControl())}
 else if(settingsPage==='security'){body=group('Entsperrmethoden','<button class="setting-row" data-action="enroll"><span>Face ID / Passkey<small>'+(config.passkey?'Eingerichtet · PRF-geschützt':'Nicht eingerichtet')+'</small></span>'+ico('scan')+'</button><button class="setting-row" data-action="pin-settings"><span>App-PIN<small>'+(config.pin?'Eingerichtet · optionaler PIN-Schutz':'Nicht eingerichtet')+'</small></span>'+ico('pin')+'</button><div class="setting-row"><span>Wiederherstellungsschlüssel<small>Einmal erstellt · separat aufbewahren</small></span>'+ico('key')+'</div>')+group('Automatische Sperre','<label class="setting-row"><span>Inaktivität<small>Hintergrundsperre immer aktiv</small></span><select id="lock-seconds">'+selectOpts([[30,'30 Sekunden'],[60,'1 Minute'],[120,'2 Minuten'],[300,'5 Minuten'],[600,'10 Minuten']],lockSeconds)+'</select></label><button class="setting-row" data-action="lock"><span>Jetzt sperren</span>'+ico('lock')+'</button>')+'<p class="notice">Face ID verwendet den einmal eingerichteten Passkey. Eine App-PIN ist komfortabler, aber bei kopiertem Tresorspeicher schwächer. Beide sind optional und können parallel genutzt werden.</p>'}
 else if(settingsPage==='backup'){body=group('Datensicherung','<button class="setting-row" data-action="backup"><span>Verschlüsseltes Backup exportieren<small>Wiederherstellungsschlüssel separat sichern</small></span>'+ico('download')+'</button><div class="setting-row"><span>Backup wiederherstellen<small>Nur im leeren Tresor über den Einrichtungsschirm</small></span>'+ico('upload')+'</div><button class="setting-row danger" data-action="reset-confirm"><span>Lokalen Tresor zurücksetzen<small>Nur nach erfolgreichem Backup</small></span>'+ico('trash')+'</button>')+'<div id="progress"></div><p class="notice">Backups enthalten weder PIN- noch Passkey-Wrapper. Wiederherstellung nur mit dem Recovery-Key; anschließend Entsperrmethoden neu einrichten.</p>'}
 else if(settingsPage==='update'){body=updatePanel()}
 else if(settingsPage==='diagnostic'){body=group('Speicher','<div class="setting-row"><span>Lokale Daten<small id="storage-info">Speicher wird geprüft …</small></span>'+ico('folder')+'</div><button class="setting-row" data-action="persist"><span>Persistenten Speicher anfordern</span>'+ico('chevron')+'</button>')+group('App','<div class="setting-row"><span>Version</span><strong>'+V.VERSION+'</strong></div><div class="setting-row"><span>Passkey-Schnittstelle</span><strong>'+(V.webauthnAvailable()?'Verfügbar':'Nicht verfügbar')+'</strong></div><div class="setting-row"><span>Offline-Cache</span><strong>'+(navigator.serviceWorker?.controller?'Aktiv':'Wird vorbereitet')+'</strong></div>')+'<p class="notice">Keine Telemetrie oder Inhalts-Synchronisierung.</p>'}
 main.innerHTML='<div class="settings-groups">'+body+'</div>';updateUi();if(settingsPage==='diagnostic'){const seq=renderSeq;(async()=>{try{const x=await navigator.storage.estimate(),p=await navigator.storage.persisted();if(seq===renderSeq&&$('#storage-info'))$('#storage-info').textContent=fmtSize(x.usage||0)+' belegt · '+(p?'persistent':'nicht persistent')}catch{if($('#storage-info'))$('#storage-info').textContent='Speicherstatus nicht verfügbar'}})()}
}
function applyTheme(value){if(!Object.hasOwn(themes,value))return;theme=value;localStorage.setItem('vault-theme',theme);document.documentElement.dataset.theme=theme;document.querySelector('meta[name=theme-color]').content=getComputedStyle(document.documentElement).getPropertyValue('--log-background').trim()}
function viewerItems(){return viewerIds.map(get).filter(m=>m&&!m.trash&&['photo','video'].includes(m.type))}
let viewerCarry=null;
function viewerStep(delta){const a=viewerItems(),i=a.findIndex(m=>m.id===detail),next=a[i+delta];if(next&&!busy){const peek=main.querySelector(delta>0?'.viewer-peek.next img':'.viewer-peek.previous img');viewerCarry=peek?.complete&&peek.naturalWidth?{id:next.id,img:peek}:null;detail=next.id;render()}}
function renderDetail(){const m=get(detail);if(!m){detail=null;render();return}const a=viewerItems(),i=a.findIndex(x=>x.id===m.id),strip=a.slice(Math.max(0,i-3),Math.min(a.length,i+4));
$('#shell').classList.add('viewer-mode');main.className='viewer-main';nav.hidden=true;
head.innerHTML=button('back','Zurück','back','iconbutton ghost')+'<div class="viewer-heading"><h1>'+fmtDate(m.created)+'</h1><small>'+(i>=0?(i+1)+' / '+a.length:'')+'</small></div>'+button('context-menu','Weitere Optionen','more','iconbutton ghost')+button('lock','Tresor sperren','lock','iconbutton ghost');
const preview=(m,side)=>'<div class="viewer-peek '+side+'" aria-hidden="true">'+(m?thumb(m):'')+'</div>';
main.innerHTML='<div class="viewer-stage">'+preview(a[i-1],'previous')+'<div class="details-media" id="media-view"><span class="media-loading" role="status" aria-label="Medium laden"></span></div>'+preview(a[i+1],'next')+'</div><div class="viewer-bottom">'+(a.length>1?'<div class="viewer-rail">'+button('viewer-prev','Vorheriges Medium','back','iconbutton ghost',i<=0?'disabled':'')+'<div class="filmstrip" aria-label="Medien in dieser Ansicht">'+strip.map(x=>'<button data-action="viewer-select" data-id="'+x.id+'" class="film-frame'+(x.id===m.id?' current':'')+'" aria-label="Vorschau: '+esc(x.title)+'" '+(x.id===m.id?'aria-current="true"':'')+'>'+thumb(x)+'</button>').join('')+'</div>'+button('viewer-next','Nächstes Medium','chevron','iconbutton ghost',i>=a.length-1?'disabled':'')+'</div>':'')+'<div class="viewer-actions">'+button('export-item','Datei exportieren','share','iconbutton ghost')+heart(m)+button('media-info','Informationen','info','iconbutton ghost')+button('item-menu','Aktionen','more','iconbutton ghost')+button('trash-confirm','In Papierkorb verschieben','trash','iconbutton ghost')+'</div></div>';
const seq=renderSeq,g=generation,stage=$('#media-view'),valid=()=>key&&g===generation&&seq===renderSeq&&detail===m.id;
const near=[a[i+1],a[i-1]].filter(x=>x?.type==='photo'&&x.thumb&&x.size<=24*1024**2);
trimOriginals(m,near);
let photo=null,previewURL=null;
function showPreview(blob){if(!valid()||!blob||stage.querySelector('[data-quality="original"]'))return;
  if(photo?.src&&photo.naturalWidth)return;previewURL=previewURLFor(m.id,blob);
  if(photo){photo.src=previewURL;photo.dataset.quality='preview';stage.replaceChildren(photo)}
  else{const img=new Image();img.alt='';img.src=previewURL;stage.replaceChildren(img)}
}
if(m.type==='photo'){photo=viewerCarry?.id===m.id?viewerCarry.img:new Image();photo.alt=m.title;photo.draggable=false;photo.loading='eager';if(photo.src&&photo.naturalWidth){photo.dataset.quality='preview';stage.replaceChildren(photo)}attachPhotoZoom(photo,stage)}viewerCarry=null;
const entry=loadOriginal(m);
function showOriginal(e){
  if(!valid())return;
  if(photo){if(photo.src!==e.url)photo.src=e.url;photo.dataset.quality='original';if(photo.parentNode!==stage)stage.replaceChildren(photo)}
  else{const video=document.createElement('video');video.controls=true;video.playsInline=true;video.preload='metadata';video.dataset.quality='original';video.src=e.url;video.onerror=()=>{if(valid())stage.innerHTML=empty('file','Vorschau nicht verfügbar','Das Format kann auf diesem Gerät möglicherweise nicht wiedergegeben werden. Export ist möglich.')};stage.replaceChildren(video)}
  previewURL=null;
}
if(entry.ready)showOriginal(entry);
else{
  if(m.thumb){const b=cachedPreview(m.id);if(b)showPreview(b);else getPreview(m).then(showPreview).catch(()=>{})}
  entry.promise.then(showOriginal).catch(()=>{if(valid()&&!stage.querySelector('img'))stage.innerHTML=empty('file','Vorschau nicht verfügbar','Das Format kann auf diesem Gerät möglicherweise nicht wiedergegeben werden. Export ist möglich.');else if(valid())toast('Original kann nicht angezeigt werden. Export bleibt möglich.')});
}
hydrateThumbs();warmViewer(m,a,i,seq);
}
// Inert allowlisted note tree. Native selection and undo remain available; pasted markup is plain text.
let noteRange=null;
const NOTE_TAGS=new Set(['p','div','h2','h3','b','strong','i','em','u','s','strike','ul','ol','li','br','hr']);
function noteMarkup(n){if(typeof n==='string')return esc(n);if(n.tag==='br'||n.tag==='hr')return '<'+n.tag+'>';if(n.tag==='check')return '<div class="note-check" data-note-check="'+n.checked+'"><button type="button" class="check-dot" contenteditable="false" data-action="note-check-toggle" aria-label="Aufgabe umschalten">'+(n.checked?'✓':'○')+'</button><span>'+n.children.map(noteMarkup).join('')+'</span></div>';return NOTE_TAGS.has(n.tag)?'<'+n.tag+'>'+n.children.map(noteMarkup).join('')+'</'+n.tag+'>':''}
function noteTree(body){const walk=n=>{if(n.nodeType===3)return [n.textContent];if(n.nodeType!==1||n.matches('button,script,style,img,iframe,object'))return [];const tag=n.localName;if(n.hasAttribute('data-note-check'))return [{tag:'check',checked:n.dataset.noteCheck==='true',children:[...n.childNodes].flatMap(walk)}];if(tag==='br'||tag==='hr')return [{tag}];const children=[...n.childNodes].flatMap(walk);return NOTE_TAGS.has(tag)?[{tag,children}]:children};return [...body.childNodes].flatMap(walk)}
function linksMarkup(){return '<section class="note-links"><div class="row between"><h3>Links</h3>'+button('note-link-add','Link hinzufügen','plus','iconbutton ghost')+'</div><div id="note-link-list">'+(editor.links||[]).map((l,i)=>'<div class="setting-row note-link"><button type="button" data-action="note-link-open" data-id="'+i+'" class="grow">'+ico('file')+'<span><strong>'+esc(l.title||l.url)+'</strong><small>'+esc(l.url)+'</small></span></button>'+button('note-link-edit','Link bearbeiten','more','iconbutton ghost','data-id="'+i+'"')+'</div>').join('')+'</div></section>'}
function renderRichNote(){noteRange=null;
  head.innerHTML=button('back','Zurück','back','iconbutton ghost')+'<h1>Notiz</h1><div class="row">'+button('note-format-menu','Formatieren','more','iconbutton ghost')+button('save','Speichern','save','iconbutton')+button('lock','Tresor sperren','lock','iconbutton ghost')+'</div>';
  const content=Array.isArray(editor.doc)&&V.validNoteDoc(editor.doc)?editor.doc.map(noteMarkup).join(''):esc(editor.body).replace(/\n/g,'<br>');
  main.className='note-main';main.innerHTML='<div class="note-document"><input id="edit-title" class="note-title" maxlength="160" placeholder="Titel" value="'+esc(editor.title)+'" aria-label="Titel"><p class="note-date muted">'+fmtDate(editor.updated)+'</p><div id="edit-body" class="note-body" contenteditable="true" role="textbox" aria-label="Notiz" aria-multiline="true" data-placeholder="Notiz schreiben …">'+content+'</div><div class="note-tools">'+button('note-format-menu','Aa Format','note','ghost')+button('note-insert-check','Checkliste','check','ghost')+button('note-link-add','Link','plus','ghost')+'</div>'+linksMarkup()+'<details class="note-folder"><summary>Ordner</summary><select id="edit-parent">'+folderOptions(editor.id,editor.parent)+'</select></details><div class="editor-status" id="edit-status"></div>'+(get(editor.id)?button('editor-trash','In Papierkorb','trash','ghost'):'')+'</div>';
  $('#edit-parent').value=editor.parent||'';
  const body=$('#edit-body');body.addEventListener('paste',e=>{e.preventDefault();document.execCommand('insertText',false,e.clipboardData?.getData('text/plain')||'');syncEditor()});body.addEventListener('drop',e=>e.preventDefault());
  const remember=()=>{const sel=getSelection();if(sel?.rangeCount&&body.contains(sel.anchorNode)&&body.contains(sel.focusNode))noteRange=sel.getRangeAt(0).cloneRange()};
  for(const ev of ['keyup','mouseup','touchend','input','focusout'])body.addEventListener(ev,remember);
  main.querySelector('.note-tools').addEventListener('pointerdown',remember);
}
function noteFormatMenu(){showDialog('Format', [['h2','Überschrift'],['h3','Untertitel'],['p','Text'],['bold','Fett'],['italic','Kursiv'],['underline','Unterstrichen'],['strikeThrough','Durchgestrichen'],['insertUnorderedList','Aufzählung'],['insertOrderedList','Nummerierung'],['hr','Trennlinie'],['check','Checkliste'],['undo','Rückgängig']].map(([a,l])=>'<button class="setting-row" data-action="note-format" data-id="'+a+'">'+l+'</button>').join(''))}
function noteFormat(a){hideDialog();const body=$('#edit-body');if(!body)return;body.focus({preventScroll:true});const sel=getSelection();sel.removeAllRanges();if(noteRange&&body.contains(noteRange.commonAncestorContainer))sel.addRange(noteRange);else{const r=document.createRange();r.selectNodeContents(body);r.collapse(false);sel.addRange(r)}
  document.execCommand('styleWithCSS',false,false);
  if(['p','h2','h3'].includes(a))document.execCommand('formatBlock',false,a);else if(a==='hr')document.execCommand('insertHorizontalRule');else if(a==='check')document.execCommand('insertHTML',false,noteMarkup({tag:'check',checked:false,children:['Aufgabe']})+'<div><br></div>');else if(['bold','italic','underline','strikeThrough','insertUnorderedList','insertOrderedList','undo'].includes(a))document.execCommand(a,false,null);syncEditor();
}
function noteLinkDialog(index=-1){const l=editor.links?.[index];showDialog(l?'Link bearbeiten':'Link hinzufügen','<label>Titel<input id="note-link-title" maxlength="500" value="'+esc(l?.title||'')+'"></label><label>Webadresse<input id="note-link-url" type="url" maxlength="4000" placeholder="https://" value="'+esc(l?.url||'')+'"></label><button data-action="note-link-save" data-id="'+index+'">Speichern</button>'+(l?'<button class="danger" data-action="note-link-remove" data-id="'+index+'">Link entfernen</button>':''))}
function updateNoteLinks(){hideDialog();const list=$('#note-link-list');if(list){const temp=document.createElement('div');temp.innerHTML=linksMarkup();list.replaceChildren(...temp.querySelector('#note-link-list').childNodes)}syncEditor()}
function renderEditor(){if(editor.type==='note'){renderRichNote();return}header(editor.type==='folder'?'Ordner':editor.id&&get(editor.id)?'Notiz bearbeiten':'Neue Notiz',button('back','Zurück','back','iconbutton ghost')+button('save','Speichern','save')+button('lock','Tresor sperren','lock','iconbutton ghost'));main.innerHTML='<div class="stack"><label>Titel<input id="edit-title" maxlength="160" placeholder="'+(editor.type==='folder'?'Ordnername':'Titel')+'" value="'+esc(editor.title)+'"></label>'+(editor.type==='note'?'<label>Notiz<textarea id="edit-body" maxlength="200000" placeholder="Notiz schreiben …">'+esc(editor.body)+'</textarea></label>':'')+'<label>Ordner<select id="edit-parent">'+folderOptions(editor.id,editor.parent)+'</select></label><div class="editor-status" id="edit-status">'+(editor.dirty?'Ungesicherte Änderungen':'')+'</div>'+(editor.type==='note'?'<div class="actions"><button data-action="insert-check">☐ Checkliste</button><button data-action="insert-bullet">• Liste</button></div>':'')+(get(editor.id)?'<div class="actions">'+button('editor-trash','In Papierkorb','trash','danger')+'</div>':'')+'</div>';$('#edit-parent').value=editor.parent||''}
function render(){resetGestureState();if(!key){renderLocked();return}renderSeq++;if(!detail){clearOriginals();$('#shell').classList.remove('viewer-mode','viewer-chrome-hidden');renderNav()}else if(!$('#shell').classList.contains('viewer-mode'))renderNav();clearURLs();hideDialog();main.className='';if(editor)renderEditor();else if(detail)renderDetail();else if(tab==='home')home();else if(tab==='settings')settings();else section();main.scrollTop=0;setBusy(busy);prunePreviewURLs()}
function navigate(id){if(editor?.dirty){if(!confirm('Ungesicherte Änderungen verwerfen?'))return}clearTimeout(saveTimer);editor=null;detail=null;viewerIds=[];galleryScroll=0;galleryOptions=false;tab=id;settingsPage=null;parent=null;query='';filterFavorite=false;render()}
function openItem(id){const m=get(id);if(!m)return;if(m.trash){detail=id;showDialog('Papierkorb','<p class="pre">'+esc(m.title)+'</p><button data-action="restore-item" data-id="'+m.id+'">Wiederherstellen</button><button class="danger" data-action="permanent-confirm" data-id="'+m.id+'">Endgültig löschen</button>');detail=null;return}if(m.type==='folder'){tab='folder';parent=m.id;detail=null;editor=null;query='';render()}else if(m.type==='note'){editor={...m,dirty:false};detail=null;render()}else{toastEl.hidden=true;galleryScroll=main.scrollTop;viewerIds=(tab==='home'?live().filter(x=>x.type!=='folder').sort((x,y)=>y.created-x.created).slice(0,5):filtered()).filter(x=>['photo','video'].includes(x.type)).map(x=>x.id);if(!viewerIds.includes(id))viewerIds=[id];detail=id;render()}}
function newEditor(type){editor={...V.newMeta(type,{parent}),dirty:false};detail=null;render();$('#edit-title')?.focus()}
function syncEditor(){if(!editor)return;editor.title=$('#edit-title')?.value??editor.title;if(editor.type==='note'&&$('#edit-body')?.isContentEditable){const el=$('#edit-body');editor.body=el.innerText;editor.doc=noteTree(el)}else editor.body=$('#edit-body')?.value??editor.body;editor.parent=$('#edit-parent')?.value||null;editor.dirty=true;if($('#edit-status'))$('#edit-status').textContent='Ungesicherte Änderungen';clearTimeout(saveTimer);if(editor.type==='note'&&(editor.title.trim()||editor.body.trim()||editor.links?.length))saveTimer=setTimeout(()=>{if(key&&editor?.dirty&&!busy)saveEditor(false).catch(alertError)},700)}
async function saveEditor(close=true){if(!key||!editor)return;clearTimeout(saveTimer);if(pendingSave)await pendingSave;if(!editor||!key)return;const ed=editor,g=generation,originalTitle=editor.title;const snap={...ed,title:ed.title.trim()|| (ed.type==='note'?'Ohne Titel':''),updated:Date.now()};delete snap.dirty;if(!snap.title)throw Error('Bitte gib einen Ordnernamen ein.');if(snap.parent&&(!get(snap.parent)||get(snap.parent).trash||get(snap.parent).type!=='folder'))throw Error('Ordner existiert nicht mehr.');checkSession(g);const promise=V.metaPut(key,snap);pendingSave=promise;try{await promise;checkSession(g);const i=items.findIndex(x=>x.id===snap.id);if(i<0)items.push(snap);else items[i]=snap;if(editor===ed&&ed.title===originalTitle&&ed.body===snap.body&&ed.parent===snap.parent&&JSON.stringify(ed.doc)===JSON.stringify(snap.doc)&&JSON.stringify(ed.links)===JSON.stringify(snap.links)){ed.dirty=false}else if(editor===ed&&ed.title.trim()===snap.title&&ed.body===snap.body&&ed.parent===snap.parent&&JSON.stringify(ed.doc)===JSON.stringify(snap.doc)&&JSON.stringify(ed.links)===JSON.stringify(snap.links)){ed.dirty=false}if(close&&editor===ed){editor=null;render();toast('Gespeichert.')}else if(editor===ed&&$('#edit-status'))$('#edit-status').textContent=ed.dirty?'Ungesicherte Änderungen':'Verschlüsselt gespeichert'}finally{if(pendingSave===promise)pendingSave=null}}
async function updateItem(id,patch){const m=get(id);if(!m)throw Error('Eintrag nicht gefunden.');const g=generation,n={...m,...patch,updated:Date.now()};await V.metaPut(key,n);checkSession(g);items[items.findIndex(x=>x.id===id)]=n;return n}
function picker(){pickerPending=true;const input=$('#import');input.value='';input.accept=tab==='photo'?'image/*,.heic,.heif,.dng':tab==='video'?'video/*,.mov,.mp4,.m4v':'image/*,video/*,.heic,.heif,.mov,.mp4,.m4v,.dng';input.click()}
function addMenu(){showDialog('Hinzufügen','<button class="setting-row" data-action="import-picker">'+ico('photo')+' Fotos & Videos importieren '+ico('chevron')+'</button><button class="setting-row" data-action="new-note">'+ico('note')+' Neue Notiz '+ico('chevron')+'</button><button class="setting-row" data-action="new-folder">'+ico('folder')+' Neuer Ordner '+ico('chevron')+'</button>')}
function mimeFor(f){const ext=f.name.split('.').pop().toLowerCase();return f.type.startsWith('image/')||f.type.startsWith('video/')?f.type:({heic:'image/heic',heif:'image/heif',dng:'image/x-adobe-dng',jpg:'image/jpeg',jpeg:'image/jpeg',png:'image/png',gif:'image/gif',webp:'image/webp',mov:'video/quicktime',mp4:'video/mp4',m4v:'video/x-m4v',webm:'video/webm'}[ext]||'')}
async function makeThumb(file,type){
  if(file.size>V.MAX_FILE)return {thumbnail:null};
  const url=URL.createObjectURL(file),el=type==='video'?document.createElement('video'):new Image();thumbWorkURLs.add(url);
  try{
    await new Promise((resolve,reject)=>{const timeout=setTimeout(()=>reject(Error('timeout')),6000);const ok=()=>{clearTimeout(timeout);resolve()};el.onerror=()=>{clearTimeout(timeout);reject(Error('decode'))};if(type==='video'){el.muted=true;el.playsInline=true;el.preload='auto';el.onloadeddata=ok}else el.onload=ok;el.src=url});
    const w=type==='video'?el.videoWidth:el.naturalWidth,h=type==='video'?el.videoHeight:el.naturalHeight;
    const duration=type==='video'&&Number.isFinite(el.duration)&&el.duration>=0?el.duration:undefined;
    if(!w||!h)return {thumbnail:null,duration};
    const canvas=document.createElement('canvas'),s=Math.min(1,1440/Math.max(w,h));
    canvas.width=Math.max(1,Math.round(w*s));canvas.height=Math.max(1,Math.round(h*s));
    const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';ctx.drawImage(el,0,0,canvas.width,canvas.height);
    let thumbnail=null;for(const q of [.92,.84,.72]){thumbnail=await new Promise(r=>canvas.toBlob(r,'image/jpeg',q));if(thumbnail&&thumbnail.size<=2*1024**2)break;thumbnail=null}
    const longEdge=Math.max(canvas.width,canvas.height);canvas.width=canvas.height=1;
    return {thumbnail,duration,longEdge}
  }catch{return {thumbnail:null}}finally{el.removeAttribute('src');if(type==='video')el.load();URL.revokeObjectURL(url);thumbWorkURLs.delete(url)}
}
async function importFiles(files){if(!key){toast('Bitte zuerst den Tresor entsperren.');return}await operation(async()=>{const g=generation,p=parent;let count=0;const failures=[];showDialog('Import','<p>Medien werden lokal verschlüsselt. Originale bleiben unverändert.</p><div id="progress"></div>');setBusy(true);for(let i=0;i<files.length;i++){checkSession(g);const f=files[i],mime=mimeFor(f),type=mime.startsWith('video/')?'video':'photo';try{if(!mime||mime==='image/svg+xml'||f.size>V.MAX_FILE||!f.size)throw Error('Format nicht unterstützt, leer oder größer als 300 MiB.');const m=V.newMeta(type,{title:f.name.slice(0,500),mime,parent:p});showProgress((i+1)+' / '+files.length+' – Vorschau',i/files.length);const {thumbnail,duration}=await makeThumb(f,type);if(duration!==undefined)m.duration=duration;checkSession(g);await V.importMedia(key,f,m,thumbnail,()=>checkSession(g),fraction=>showProgress((i+1)+' / '+files.length+' – Verschlüsselung',(i+fraction)/files.length));checkSession(g);items.push(m);count++}catch(e){if(g!==generation)throw e;failures.push(f.name+': '+e.message)}}checkSession(g);render();toast(count+' Datei(en) importiert. Originale manuell löschen.');if(failures.length)showDialog('Import abgeschlossen','<p>'+count+' erfolgreich, '+failures.length+' fehlgeschlagen.</p><p class="pre error">'+esc(failures.join('\n'))+'</p>')})}
function download(blob,name){const url=objectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>revoke(url),60000)}
function itemMenu(m){showDialog('Aktionen','<button data-action="rename">Umbenennen</button><button data-action="move-item">In Ordner verschieben</button><button data-action="export-item">Datei exportieren</button><button class="danger" data-action="trash-item" data-id="'+m.id+'">In Papierkorb verschieben</button>')}
async function trashItem(id){const m=get(id);if(!m)return;if(m.type==='folder'&&items.some(x=>x.parent===id))throw Error('Ordner zuerst leeren.');await updateItem(id,{trash:true});if(parent===id)parent=m.parent||null;detail=null;editor=null;render();toast('In Papierkorb verschoben.')}
function back(){if(tab==='settings'&&settingsPage&&!detail&&!editor){settingsPage=null;render();return}const restoreScroll=detail?galleryScroll:0;viewerIds=[];galleryScroll=0;if(editor?.dirty&&!confirm('Ungesicherte Änderungen verwerfen?'))return;clearTimeout(saveTimer);editor=null;detail=null;render();main.scrollTop=restoreScroll}
async function setup(usePasskey,pin=null){if(screen!=='pin-setup'&&!$('#confirm-code')?.checked)throw Error('Bitte sichere zuerst deinen Wiederherstellungsschlüssel.');await operation(async()=>{await acquireLease();if(await V.configGet())throw Error('Tresor existiert bereits.');await V.deleteRows(await V.rowKeys());const raw=V.random(32);try{auth=usePasskey;const passkey=usePasskey?await V.passkeyRegister(raw):null;auth=false;const recovery=await V.wrapRecovery(raw,draftCode);config={version:1,recovery,passkey,...(pin?{pin:await V.wrapPin(raw,pin)}:{})};await V.configPut(config);draftCode='';await unlock(raw);toast('Vault eingerichtet.')}finally{auth=false;raw.fill(0)}})}
async function doUnlock(passkey){await operation(async()=>{await acquireLease();config=await V.configGet();if(!config)throw Error('Tresor nicht mehr eingerichtet. App neu laden.');auth=passkey;try{const raw=passkey?await V.passkeyRaw(config):await V.recoveryRaw(config,$('#unlock-code').value);await unlock(raw)}finally{auth=false}})}
function getNewPin(){const pin=$('#new-pin').value;if(!V.validPin(pin))throw Error('PIN muss aus 6 bis 12 Ziffern bestehen.');if(pin!==$('#repeat-pin').value)throw Error('PINs stimmen nicht überein.');return pin}
async function unlockPin(){if(Date.now()<pinRetryAt)throw Error('Bitte '+Math.ceil((pinRetryAt-Date.now())/1000)+' Sekunden warten.');await operation(async()=>{await acquireLease();config=await V.configGet();if(!config?.pin){screen=config?'locked':'setup';renderLocked();throw Error('App-PIN nicht mehr eingerichtet.')}const pin=$('#unlock-pin').value;let raw;try{raw=await V.pinRaw(config,pin)}catch(e){pinFailures=Math.min(20,(Number(pinFailures)||0)+1);pinRetryAt=Date.now()+Math.min(60000,1000*2**Math.max(0,pinFailures-2));writePref('pin-failures',pinFailures);writePref('pin-retry-at',pinRetryAt);$('#unlock-pin').value='';throw e}await unlock(raw);pinFailures=0;pinRetryAt=0;writePref('pin-failures',0);writePref('pin-retry-at',0)})}
function pinDialog(){showDialog(config.pin?'App-PIN ändern oder entfernen':'App-PIN einrichten','<p class="notice">Optionaler, schwächerer Offline-Schutz. 6–12 Ziffern; verwende keine leicht erratbare PIN. Die lokale Wartezeit verhindert keinen Offline-Angriff auf kopierte Daten.</p><label>Wiederherstellungsschlüssel<input id="pin-recovery" type="password" autocomplete="off"></label><label>Neue App-PIN<input id="new-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label><label>PIN wiederholen<input id="repeat-pin" type="password" inputmode="numeric" autocomplete="new-password" maxlength="12"></label><button class="primary" data-action="pin-save">PIN speichern</button>'+(config.pin?'<button class="danger" data-action="pin-remove">PIN entfernen</button>':''))}
const displayLabels={galleryTools:'Galerie-Werkzeuge',dates:'Datumsgruppen',count:'Anzahl der Medien',filmstrip:'Filmstreifen',viewerActions:'Viewer-Aktionsleiste',homeSummary:'Tresorübersicht',recent:'Zuletzt hinzugefügt',favoriteButtons:'Favoriten-Schaltflächen',tabLabels:'Reiterbeschriftungen',noteTools:'Notiz-Werkzeugleiste',noteLinks:'Linkliste'};
function displayMenu(context=true){const fields=context?(detail?['filmstrip','viewerActions']:isGallery()?['galleryTools','count','dates','tabLabels']:tab==='home'?['homeSummary','recent','favoriteButtons','tabLabels']:editor?.type==='note'?['noteTools','noteLinks','tabLabels']:['favoriteButtons','tabLabels']):Object.keys(displayLabels);return fields.map(k=>'<label class="setting-row switch-row"><span class="grow">'+displayLabels[k]+'</span><input type="checkbox" role="switch" data-display="'+k+'" '+(displayPrefs[k]?'checked':'')+'><span class="toggle-track"></span></label>').join('')}
function contextMenu(id=null,target=null){
  if(!key||busy)return;
  if(target?.matches('.note-link')&&editor){noteLinkDialog(Number(target.querySelector('[data-action=note-link-edit]').dataset.id));return}
  if(target?.matches('.tile')){const module=target.dataset.id;showDialog(labelType[module],button('context-hide-module','Modul ausblenden','grid','setting-row','data-id="'+module+'"')+button('context-modules','Modulverwaltung','settings','setting-row')+displayMenu());return}
  const m=id?get(id):detail?get(detail):null;
  if(m&&!m.trash){let rows=button('favorite',m.favorite?'Favorit entfernen':'Favorit hinzufügen','heart','setting-row','data-id="'+m.id+'"')+button('context-rename','Umbenennen','note','setting-row','data-id="'+m.id+'"')+button('context-move','In Ordner verschieben','folder','setting-row','data-id="'+m.id+'"')+button('context-trash','In Papierkorb verschieben','trash','setting-row','data-id="'+m.id+'"');
    if(['photo','video'].includes(m.type))rows+=button('context-open','Öffnen','photo','setting-row','data-id="'+m.id+'"')+(detail===m.id?button('media-info','Informationen','info','setting-row')+button('export-item','Datei exportieren','share','setting-row'):'');
    showDialog(m.title||'Ohne Titel',rows+(detail?displayMenu():''));return}
  let rows=displayMenu();
  if(isGallery()&&!detail)rows=button('context-search','Suchen und filtern','search','setting-row')+button('context-density-in','Größere Vorschauen','zoom-in','setting-row')+button('context-density-out','Kleinere Vorschauen','zoom-out','setting-row')+button('context-grid','Raster / Liste','grid','setting-row')+rows;
  if(editor?.type==='note')rows=button('note-format-menu','Formatieren','note','setting-row')+button('note-link-add','Link hinzufügen','plus','setting-row')+rows;
  showDialog('Optionen',rows+button('lock','Tresor sperren','lock','setting-row'));
}
let held=null,holdTimer=0,holdSuppress=0,contextId=null;
function cancelHold(){clearTimeout(holdTimer);held=null}
function holdTarget(e){return e.target.closest('.media-cell .open,.list-card .open,.tile,#nav button,.viewer-stage,#head,.gallery-toolbar,.film-frame,.note-link,.note-tools')}
function startHold(e,x,y){cancelHold();if(!key||busy||!overlay.hidden||e.target.closest('input,textarea,[contenteditable],video'))return;const el=holdTarget(e);if(!el)return;held={x,y,el};holdTimer=setTimeout(()=>{if(!held||!held.el.isConnected)return;const target=held.el,id=target.matches('.open,.film-frame')?target.dataset.id:null;holdSuppress=performance.now()+800;cancelHold();contextMenu(id,target)},480)}
document.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch'&&e.button===0)startHold(e,e.clientX,e.clientY)},true);
document.addEventListener('pointermove',e=>{if(e.pointerType!=='touch'&&held&&Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)cancelHold()},true);
for(const ev of ['pointerup','pointercancel'])document.addEventListener(ev,e=>{if(e.pointerType!=='touch')cancelHold()},true);
document.addEventListener('touchstart',e=>{if(e.touches.length!==1){cancelHold();return}const t=e.touches[0];startHold(e,t.clientX,t.clientY)},{passive:true,capture:true});
document.addEventListener('touchmove',e=>{if(held&&(e.touches.length!==1||Math.hypot(e.touches[0].clientX-held.x,e.touches[0].clientY-held.y)>9))cancelHold()},{passive:true,capture:true});
for(const ev of ['touchend','touchcancel'])document.addEventListener(ev,cancelHold,true);
document.addEventListener('contextmenu',e=>{if(!key||!holdTarget(e)||e.target.closest('input,textarea,[contenteditable],video'))return;e.preventDefault();if(!overlay.hidden)return;contextMenu(holdTarget(e).matches('.open,.film-frame')?holdTarget(e).dataset.id:null,holdTarget(e))},true);
document.addEventListener('click',e=>{if(performance.now()<holdSuppress&&(e.target===overlay||e.target.closest('#main,#head,#nav'))){e.preventDefault();e.stopImmediatePropagation()}},true);
document.addEventListener('change',e=>{const k=e.target.dataset.display;if(!Object.hasOwn(displayDefaults,k))return;displayPrefs[k]=e.target.checked;writePref('display',displayPrefs);applyDisplay();if(k==='dates'&&isGallery()&&!detail){renderResults()}});
async function action(a,id){switch(a){
case 'context-menu':contextMenu();break;
case 'context-hide-module':if(MODULES.includes(id)){modulePrefs.hidden=[...new Set([...modulePrefs.hidden,id])];writePref('modules',modulePrefs);render()}break;
case 'context-modules':navigate('settings');settingsPage='modules';render();break;
case 'note-format-menu':noteFormatMenu();break;
case 'note-format':noteFormat(id);break;
case 'note-insert-check':noteFormat('check');break;
case 'note-check-toggle':{const b=document.activeElement?.closest('[data-note-check]');if(b){b.dataset.noteCheck=String(b.dataset.noteCheck!=='true');b.querySelector('button').textContent=b.dataset.noteCheck==='true'?'✓':'○';syncEditor()}break}
case 'note-link-add':noteLinkDialog();break;
case 'note-link-edit':noteLinkDialog(Number(id));break;
case 'note-link-save':{const url=$('#note-link-url').value.trim(),title=$('#note-link-title').value.trim();if(!V.validNoteURL(url))throw Error('Nur gültige HTTP-/HTTPS-Adressen ohne Zugangsdaten.');const links=[...(editor.links||[])],i=Number(id);if(i<0){if(links.length>=100)throw Error('Maximal 100 Links.');links.push({title,url})}else links[i]={title,url};editor.links=links;updateNoteLinks();break}
case 'note-link-remove':{editor.links=(editor.links||[]).filter((_,i)=>i!==Number(id));updateNoteLinks();break}
case 'note-link-open':{const l=editor.links?.[Number(id)];if(l&&V.validNoteURL(l.url)&&confirm('Externe Website öffnen? Dabei wird der Tresor gesperrt.')){await saveEditor(false);lock();window.open(l.url,'_blank','noopener,noreferrer')}break}

case 'context-open':hideDialog();openItem(id);break;
case 'context-search':hideDialog();if(!galleryOptions){galleryOptions=true;$('.gallery-options').hidden=false;$('#search').focus()}break;
case 'context-density-in':hideDialog();changeGalleryDensity(-1);break;
case 'context-density-out':hideDialog();changeGalleryDensity(1);break;
case 'context-grid':hideDialog();grid=!grid;section();break;
case 'context-rename':contextId=id;showDialog('Umbenennen','<label>Titel<input id="rename-title" maxlength="160" value="'+esc(get(id).title)+'"></label><button data-action="context-rename-save">Speichern</button>');break;
case 'context-rename-save':{const title=$('#rename-title').value.trim(),target=contextId;if(title)await operation(async()=>{await updateItem(target,{title});render()});break}
case 'context-move':contextId=id;showDialog('Verschieben','<label>Ordner<select id="move-parent">'+folderOptions(id,get(id).parent)+'</select></label><button data-action="context-move-save">Verschieben</button>');break;
case 'context-move-save':{const target=contextId,parent=$('#move-parent').value||null;await operation(async()=>{await updateItem(target,{parent});render()});break}
case 'context-trash':showDialog('In Papierkorb verschieben','<button class="danger" data-action="trash-item" data-id="'+id+'">Verschieben</button>');break;

case 'start-setup':draftCode=V.makeRecovery();screen='recovery-setup';renderLocked();break;
case 'copy-code':try{await navigator.clipboard.writeText(draftCode);toast('Schlüssel kopiert. Zwischenablage danach leeren.')}catch{toast('Schlüssel markieren und manuell kopieren.')}break;
case 'cancel-setup':draftCode='';restoreFile=null;screen=config?'locked':'setup';renderLocked();break;
case 'finish-setup':await setup(true);break;
case 'setup-recovery-only':if(confirm('Ohne Face ID einrichten? Du kannst den Passkey später hinzufügen.'))await setup(false);break;
case 'setup-pin':if(!$('#confirm-code')?.checked)throw Error('Bitte sichere zuerst deinen Wiederherstellungsschlüssel.');screen='pin-setup';renderLocked();break;
case 'pin-setup-back':screen='recovery-setup';renderLocked();$('#confirm-code').checked=true;break;
case 'setup-pin-submit':{const pin=getNewPin();await setup(false,pin);break}
case 'unlock-pin':await unlockPin();break;
case 'unlock-passkey':await doUnlock(true);break;case 'unlock-recovery':await doUnlock(false);break;
case 'settings-page':settingsPage=id;render();break;
case 'theme-choice':applyTheme(id);settings();break;
case 'color-style':if(['original','pastel'].includes(id)){colorStyle=id;document.documentElement.dataset.colorStyle=id;writePref('color-style',id);settings()}break;
case 'module-up':case 'module-down':{const i=modulePrefs.order.indexOf(id),j=i+(a==='module-up'?-1:1);if(i>=0&&j>=0&&j<MODULES.length){[modulePrefs.order[i],modulePrefs.order[j]]=[modulePrefs.order[j],modulePrefs.order[i]];writePref('modules',modulePrefs);settings()}break}
case 'modules-reset':modulePrefs={order:[...MODULES],hidden:[],compact:false};writePref('modules',modulePrefs);settings();break;
case 'gallery-density-in':changeGalleryDensity(-1);break;
case 'gallery-density-out':changeGalleryDensity(1);break;
case 'check-update':void updater.check();break;case 'lock':lock();break;case 'tab':case 'section':navigate(id);break;
case 'add':if(tab==='note')newEditor('note');else if(tab==='photo'||tab==='video')picker();else addMenu();break;
case 'close-dialog':hideDialog();break;
case 'import-picker':hideDialog();picker();break;
case 'new-note':newEditor('note');break;case 'new-folder':newEditor('folder');break;
case 'open':openItem(id);break;
case 'viewer-prev':viewerStep(-1);break;case 'viewer-next':viewerStep(1);break;case 'viewer-select':if(viewerItems().some(m=>m.id===id)){detail=id;render()}break;
case 'gallery-options':galleryOptions=!galleryOptions;$('.gallery-options').hidden=!galleryOptions;document.querySelector('[data-action="gallery-options"]').setAttribute('aria-expanded',galleryOptions);if(galleryOptions)$('#search').focus();break;
case 'media-info':{const m=get(detail);showDialog('Informationen','<p class="pre"><strong>'+esc(m.title)+'</strong></p><div class="setting-group"><div class="setting-row"><span>Importdatum</span><strong>'+fmtDate(m.created)+'</strong></div><div class="setting-row"><span>Dateigröße</span><strong>'+fmtSize(m.size)+'</strong></div>'+(Number.isFinite(m.duration)?'<div class="setting-row"><span>Dauer</span><strong>'+fmtDuration(m.duration)+'</strong></div>':'')+'<div class="setting-row"><span>Ordner</span><strong>'+esc(get(m.parent)?.title||'Kein Ordner')+'</strong></div></div>');break}
case 'trash-confirm':showDialog('In Papierkorb verschieben','<p>Dieses Medium bleibt bis zum endgültigen Löschen wiederherstellbar.</p><div class="actions"><button data-action="close-dialog">Abbrechen</button><button class="danger" data-action="trash-item" data-id="'+detail+'">Verschieben</button></div>');break;
case 'favorite':hideDialog();await operation(async()=>{const m=get(id);await updateItem(id,{favorite:!m.favorite});if(detail)render();else if(tab==='home'){clearURLs();home()}else renderResults()});break;
case 'favorite-filter':filterFavorite=!filterFavorite;section();break;case 'toggle-grid':grid=!grid;section();break;
case 'folder-up':parent=get(parent)?.parent||null;query='';render();break;case 'edit-folder':{const m=get(parent);if(m){editor={...m,dirty:false};render()}break}
case 'back':back();break;
case 'save':await operation(()=>saveEditor(true));break;
case 'insert-check':case 'insert-bullet':{const t=$('#edit-body');if(t){t.setRangeText(a==='insert-check'?'☐ ':'• ',t.selectionStart,t.selectionEnd,'end');syncEditor();t.focus()}break}
case 'item-menu':itemMenu(get(detail));break;
case 'rename':showDialog('Umbenennen','<label>Titel<input id="rename-title" maxlength="160" value="'+esc(get(detail).title)+'"></label><button class="primary" data-action="rename-save">Speichern</button>');break;
case 'rename-save':{const title=$('#rename-title').value.trim();if(!title)throw Error('Titel darf nicht leer sein.');await operation(async()=>{await updateItem(detail,{title});render()});break}
case 'move-item':showDialog('Verschieben','<label>Ordner<select id="move-parent">'+folderOptions(detail,get(detail).parent)+'</select></label><button class="primary" data-action="move-save">Verschieben</button>');$('#move-parent').value=get(detail).parent||'';break;
case 'move-save':await operation(async()=>{await updateItem(detail,{parent:$('#move-parent').value||null});render();toast('Verschoben.')});break;
case 'export-item':{const m=get(detail);if(!m||!confirm('Eine unverschlüsselte Kopie exportieren?'))break;await operation(async()=>{const g=generation,blob=await V.mediaBlob(key,m,()=>checkSession(g));checkSession(g);download(blob,m.title);hideDialog()});break}
case 'editor-trash':if(get(editor.id))await operation(()=>trashItem(editor.id));break;
case 'trash-item':await operation(()=>trashItem(id));break;
case 'restore-item':await operation(async()=>{await updateItem(id,{trash:false});render();toast('Wiederhergestellt.')});break;
case 'permanent-confirm':showDialog('Endgültig löschen','<p>Dieser Eintrag wird unwiderruflich aus dem lokalen Tresor entfernt.</p><button class="danger" data-action="permanent-delete" data-id="'+id+'">Endgültig löschen</button>');break;
case 'permanent-delete':await operation(async()=>{const g=generation;await V.removeItem(get(id));checkSession(g);items=items.filter(m=>m.id!==id);detail=null;render();toast('Gelöscht.')});break;
case 'pin-settings':pinDialog();break;
case 'pin-save':case 'pin-remove':{const code=$('#pin-recovery').value,pin=a==='pin-save'?getNewPin():null;await operation(async()=>{const g=generation,raw=await V.recoveryRaw(config,code);try{const next={...config};if(pin)next.pin=await V.wrapPin(raw,pin);else delete next.pin;checkSession(g);await V.configPut(next);config=next;pinFailures=0;pinRetryAt=0;writePref('pin-failures',0);writePref('pin-retry-at',0);render();toast(pin?'App-PIN gespeichert.':'App-PIN entfernt.')}finally{raw.fill(0)}});break}
case 'enroll':showDialog('Face ID / Passkey','<p>Der Passkey schützt den Schlüssel kryptografisch über WebAuthn PRF. Zur Einrichtung oder Erneuerung ist dein Wiederherstellungsschlüssel nötig.</p><label>Wiederherstellungsschlüssel<input id="enroll-code" type="password" autocomplete="off" spellcheck="false"></label><button class="primary" data-action="enroll-submit">Passkey einrichten</button>');break;
case 'enroll-submit':{const code=$('#enroll-code').value;await operation(async()=>{const g=generation;auth=true;const raw=await V.recoveryRaw(config,code);try{const pk=await V.passkeyRegister(raw);if(document.hidden){lock();throw Error('Tresor wurde gesperrt.')}checkSession(g);config={...config,passkey:pk};await V.configPut(config);render();toast('Passkey eingerichtet.')}finally{auth=false;raw.fill(0)}});break}
case 'persist':await operation(async()=>{const p=await navigator.storage.persist();settings();toast(p?'Persistenter Speicher gewährt.':'Persistenter Speicher nicht gewährt.')});break;
case 'backup':await operation(async()=>{const g=generation;const blob=await V.backupCreate(key,config,()=>checkSession(g),fraction=>showProgress('Backup wird erstellt …',fraction));checkSession(g);download(blob,'Vault-'+new Date().toISOString().slice(0,10)+'.vault');showProgress('Backup verschlüsselt erstellt. Speicherort prüfen.',1);toast('Backup bereit. Wiederherstellungsschlüssel separat sichern.')});break;
case 'restore-file':pickerPending=true;$('#restore').value='';$('#restore').click();break;
case 'restore-submit':{const code=$('#restore-code').value;await operation(async()=>{await acquireLease();config=await V.backupRestore(restoreFile,code,()=>{},fraction=>showProgress('Backup wird authentifiziert …',fraction));restoreFile=null;screen='locked';renderLocked();toast('Backup wiederhergestellt. Bitte entsperren und Face ID neu einrichten.')});break}
case 'reset-confirm':showDialog('Tresor zurücksetzen','<p class="error">Alle lokalen Inhalte und Zugangsdaten dieser App werden gelöscht. Ohne geprüftes Backup und Wiederherstellungsschlüssel ist keine Wiederherstellung möglich.</p><label>Tippe LÖSCHEN zur Bestätigung<input id="reset-text" autocomplete="off"></label><button class="danger" data-action="reset-submit">Lokale Daten endgültig löschen</button>');break;
case 'reset-submit':if($('#reset-text').value!=='LÖSCHEN')throw Error('Bestätigung stimmt nicht überein.');await operation(async()=>{await V.clearAll();lock();config=null;screen='setup';pinFailures=0;pinRetryAt=0;writePref('pin-failures',0);writePref('pin-retry-at',0);renderLocked();toast('Lokaler Tresor zurückgesetzt.')});break;
}}
document.addEventListener('click',e=>{const check=e.target.closest('[data-action=note-check-toggle]');if(check&&editor){e.preventDefault();const n=check.closest('[data-note-check]');n.dataset.noteCheck=String(n.dataset.noteCheck!=='true');check.textContent=n.dataset.noteCheck==='true'?'✓':'○';syncEditor();return}const b=e.target.closest('button[data-action]');if(!b||b.disabled)return;e.preventDefault();activity=Date.now();resetTimer();action(b.dataset.action,b.dataset.id).catch(alertError)});
document.addEventListener('input',e=>{if(e.target.id==='search'){query=e.target.value;renderResults()}else if(['edit-title','edit-body'].includes(e.target.id)||e.target.closest('#edit-body'))syncEditor()});
document.addEventListener('change',e=>{if(e.target.id==='sort'){sort=e.target.value;renderResults()}else if(e.target.id==='folder-filter'){parent=e.target.value||null;renderResults()}else if(e.target.id==='edit-parent')syncEditor();else if(e.target.id==='theme'){applyTheme(e.target.value);settings()}else if(e.target.id==='palette'){palette=e.target.value;document.documentElement.dataset.palette=palette;writePref('palette',palette)}else if(e.target.id==='lock-seconds'){lockSeconds=Number(e.target.value);writePref('lock-seconds',lockSeconds);resetTimer()}else if(e.target.id==='compact-modules'){modulePrefs.compact=e.target.checked;writePref('modules',modulePrefs)}else if(e.target.dataset.module){const id=e.target.dataset.module;modulePrefs.hidden=e.target.checked?modulePrefs.hidden.filter(x=>x!==id):[...new Set([...modulePrefs.hidden,id])];writePref('modules',modulePrefs)}else if(e.target.id==='swipe-enabled'||e.target.id==='swipe-sensitivity'){if(e.target.id==='swipe-enabled')swipePrefs.enabled=e.target.checked;else swipePrefs.sensitivity=e.target.value;writePref('swipe',swipePrefs)}else if(['splashEnabled','splashOrder','splashLogoSeconds','splashTextSeconds','logoFadeMs','textFadeMs','exitFadeMs'].includes(e.target.id)){const map={splashEnabled:'enabled',splashOrder:'order',splashLogoSeconds:'logoSeconds',splashTextSeconds:'textSeconds'},k=map[e.target.id]||e.target.id;splashPrefs=normalizeSplash({...splashPrefs,[k]:k==='enabled'?e.target.checked:k==='order'?e.target.value:Number(e.target.value)});writePref('splash',splashPrefs);settings()}});
$('#import').addEventListener('change',e=>{pickerPending=false;const files=[...e.target.files];e.target.value='';if(files.length)importFiles(files).catch(alertError)});
$('#restore').addEventListener('change',e=>{pickerPending=false;restoreFile=e.target.files[0]||null;e.target.value='';if(restoreFile){screen='restore';renderLocked()}});
for(const id of ['#import','#restore'])$(id).addEventListener('cancel',()=>{pickerPending=false});
overlay.addEventListener('click',e=>{if(e.target===overlay&&!busy)hideDialog()});
document.addEventListener('keydown',e=>{if(key&&(e.key==='ContextMenu'||(e.shiftKey&&e.key==='F10'))){e.preventDefault();const el=holdTarget(e);contextMenu(el?.matches('.open,.film-frame')?el.dataset.id:null,el);return}if(e.key==='Escape'){if(!overlay.hidden)hideDialog();else if(key&&(detail||editor))back()}else if(key&&detail&&overlay.hidden&&!e.target.closest('video,input,textarea,select')&&['ArrowLeft','ArrowRight'].includes(e.key)){e.preventDefault();viewerStep(e.key==='ArrowLeft'?-1:1)}activity=Date.now();resetTimer()});
document.addEventListener('pointerdown',()=>{pickerPending=false;activity=Date.now();resetTimer()},{passive:true});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&key&&!auth)lock();else if(key&&Date.now()-activity>lockSeconds*1000)lock()});
window.addEventListener('pagehide',()=>{if(key&&!auth)lock()});
// LogApp viewport anchor: one safe area, with a guarded iPhone standalone edge correction.
let viewportFrame=0,viewportTimers=[],viewportBaseline=0,viewportOrientation='',viewportWidth=0,keyboardOpen=false;
const root=document.documentElement,shell=$('#shell');
let standaloneHeight=0;
function syncViewport(){
  viewportFrame=0;if(document.hidden)return;
  const vv=window.visualViewport,h=vv?.height??innerHeight,top=Math.max(0,vv?.offsetTop??0);
  if(!Number.isFinite(h)||h<120||(vv&&Math.abs(vv.scale-1)>.02))return;
  const display=window.screen,orient=display.width>display.height?'landscape':'portrait';
  if(orient!==viewportOrientation||Math.abs(root.clientWidth-viewportWidth)>3){viewportOrientation=orient;viewportWidth=root.clientWidth;viewportBaseline=0;keyboardOpen=false;standaloneHeight=0}
  const installedIOS=/iPhone|iPod/.test(navigator.userAgent)&&(!!navigator.standalone||matchMedia('(display-mode:standalone)').matches);
  const focus=document.activeElement,typing=!!focus?.matches('textarea,[contenteditable=true],input:not([type=checkbox],[type=radio],[type=file],[type=hidden],[type=button],[type=submit],[type=range],[type=color])')&&!focus.readOnly&&!focus.disabled;
  if(!typing&&!keyboardOpen)viewportBaseline=Math.max(viewportBaseline,h);
  const shrink=Math.max(viewportBaseline,innerHeight,standaloneHeight)-h>120;
  keyboardOpen=shrink&&(typing||keyboardOpen)&&(matchMedia('(pointer:coarse)').matches||!!navigator.standalone);
  const lost=display.height-(top+h);
  if(installedIOS&&orient==='portrait'&&!typing&&!keyboardOpen&&top<=2&&Math.abs(display.width-root.clientWidth)<=3&&lost>=-2&&lost<=110)standaloneHeight=display.height;
  const standaloneEdge=!!standaloneHeight&&!keyboardOpen&&!typing;
  const edge=standaloneEdge?standaloneHeight:top+h;
  root.dataset.installedIos=String(installedIOS);root.dataset.keyboardOpen=String(keyboardOpen);root.dataset.standaloneEdge=String(standaloneEdge);
  const set=(k,n)=>{const v=Math.round(n*100)/100+'px';if(root.style.getPropertyValue(k)!==v)root.style.setProperty(k,v)};
  set('--vault-screen-floor',edge);set('--vault-visible-top',standaloneEdge?0:top);set('--vault-visible-height',edge-(standaloneEdge?0:top));
}
function queueViewport(){if(!viewportFrame)viewportFrame=requestAnimationFrame(syncViewport)}
function settleViewport(){queueViewport();viewportTimers.forEach(clearTimeout);viewportTimers=[80,250,600,1200].map(ms=>setTimeout(queueViewport,ms))}
for(const t of ['resize','orientationchange','pageshow','focus'])window.addEventListener(t,settleViewport);
for(const t of ['focusin','focusout'])document.addEventListener(t,settleViewport);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)settleViewport()});
window.visualViewport?.addEventListener('resize',queueViewport);window.visualViewport?.addEventListener('scroll',queueViewport);window.addEventListener('scroll',queueViewport,{passive:true});
if(typeof ResizeObserver==='function')new ResizeObserver(queueViewport).observe(nav);
queueViewport();

// Native one-finger scroll in the grid, custom multi-touch density with a focal anchor.
const DEFAULT_COLUMNS=()=>innerWidth>=650?5:3;
const currentColumns=()=>galleryColumns??DEFAULT_COLUMNS();
let gridPinch=null,gridClickUntil=0,navClickUntil=0,swipeStart=null;
function resetGestureState(){gridPinch=null;swipeStart=null;gridClickUntil=0;navClickUntil=0}
function updateDensityButtons(){
  const n=currentColumns(),less=$('[data-action=gallery-density-in]'),more=$('[data-action=gallery-density-out]');
  if(less&&!less.dataset.busyDisabled)less.disabled=n===1;
  if(more&&!more.dataset.busyDisabled)more.disabled=n===10;
}
function gridAnchor(x,y){
  let cell=document.elementFromPoint(x,y)?.closest('.media-cell');
  if(!cell){
    // Touches may straddle a spacing gap or a partially filled row.
    let best=Infinity;for(const c of main.querySelectorAll('.media-cell')){const r=c.getBoundingClientRect();if(r.bottom<main.getBoundingClientRect().top||r.top>main.getBoundingClientRect().bottom)continue;const d=Math.hypot(x-clamp(x,r.left,r.right),y-clamp(y,r.top,r.bottom));if(d<best){best=d;cell=c}}
  }
  if(!cell)return null;const r=cell.getBoundingClientRect();return {cell,fraction:clamp((y-r.top)/Math.max(1,r.height),0,1)}
}
function applyDensity(next,anchor,cy){
  if(!key||!isGallery()||!grid||detail||busy)return;
  next=clamp(Math.round(next),1,10);
  if(next!==currentColumns()||galleryColumns===null){
    galleryColumns=next;for(const el of main.querySelectorAll('.media-grid')){for(let i=1;i<=10;i++)el.classList.remove('cols-'+i);el.classList.add('cols-'+next)}updateDensityButtons();
  }
  if(anchor?.cell.isConnected){const r=anchor.cell.getBoundingClientRect();main.scrollTop+=r.top+r.height*anchor.fraction-cy}
  scheduleQuality();
}
function changeGalleryDensity(delta){
  const r=main.getBoundingClientRect(),cy=r.top+Math.min(r.height*.35,180);
  applyDensity(currentColumns()+delta,gridAnchor(r.left+r.width/2,cy),cy)
}
const touchDistance=t=>Math.hypot(t[0].clientX-t[1].clientX,t[0].clientY-t[1].clientY);
const touchCenter=t=>({x:(t[0].clientX+t[1].clientX)/2,y:(t[0].clientY+t[1].clientY)/2});
main.addEventListener('touchstart',e=>{
  if(e.touches.length>1)swipeStart=null;else if(!gridPinch)gridClickUntil=0;
  if(!key||busy||detail||!isGallery()||!grid||!overlay.hidden||e.touches.length!==2||!e.target.closest('#results.gallery-days'))return;
  const c=touchCenter(e.touches);gridPinch={distance:Math.max(1,touchDistance(e.touches)),columns:currentColumns(),anchor:gridAnchor(c.x,c.y),seq:renderSeq};gridClickUntil=performance.now()+500;if(e.cancelable)e.preventDefault();
},{passive:false});
main.addEventListener('touchmove',e=>{
  if(!gridPinch||gridPinch.seq!==renderSeq)return;
  if(e.cancelable)e.preventDefault();
  gridClickUntil=performance.now()+500;
  if(e.touches.length!==2)return;
  const ratio=touchDistance(e.touches)/gridPinch.distance,c=touchCenter(e.touches);
  applyDensity(gridPinch.columns/Math.max(.05,ratio),gridPinch.anchor,c.y);
},{passive:false});
main.addEventListener('touchend',e=>{if(gridPinch){gridClickUntil=performance.now()+500;if(e.cancelable)e.preventDefault();if(!e.touches.length)gridPinch=null}},{passive:false});
main.addEventListener('touchcancel',()=>{if(gridPinch)gridClickUntil=performance.now()+500;gridPinch=null},{passive:true});
document.addEventListener('click',e=>{
  if(e.detail&&e.sourceCapabilities?.firesTouchEvents!==false&&((performance.now()<gridClickUntil&&e.target.closest('.media-cell'))||(performance.now()<navClickUntil&&e.target.closest('#nav')))){e.preventDefault();e.stopImmediatePropagation()}
},true);
window.addEventListener('resize',updateDensityButtons);

// Media viewer: interactive page drag, resistance at bounds, velocity-aware release, snap-back.
// Adjacent previews use only the already encrypted local thumbnails, never external resources.
const reducedMotion=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function mediaDrag(){const outer=$('.viewer-stage'),stage=$('#media-view');if(!outer||!stage)return null;return {outer,stage,prev:outer.querySelector('.previous'),next:outer.querySelector('.next'),seq:renderSeq,mode:null,dx:0,dy:0,samples:[],settling:false}}
function dragMedia(d,dx,dy,now=performance.now()){
  if(!d||d.settling||!d.stage.isConnected||d.seq!==renderSeq||!key)return;
  if(!d.mode){if(Math.hypot(dx,dy)<10)return;if(Math.abs(dx)>Math.abs(dy)*1.25)d.mode='x';else if(Math.abs(dy)>Math.abs(dx)*1.25)d.mode='y';else return}
  d.dx=dx;d.dy=dy;d.samples.push({x:dx,y:dy,t:now});d.samples=d.samples.filter(s=>now-s.t<=120).slice(-12);
  const width=d.outer.clientWidth,gap=12,a=viewerItems(),i=a.findIndex(m=>m.id===detail);
  if(d.mode==='x'){
    const blocked=(dx>0&&i===0)||(dx<0&&i===a.length-1),offset=blocked?dx*.22:clamp(dx,-width-gap,width+gap);
    d.stage.style.transform='translate3d('+offset+'px,0,0)';
    d.prev.style.transform='translate3d('+(offset-width-gap)+'px,0,0)';
    d.next.style.transform='translate3d('+(offset+width+gap)+'px,0,0)';d.outer.classList.add('drag-horizontal');
  }else if(d.mode==='y'){
    const offset=dy>0?Math.min(dy,d.outer.clientHeight*.32):dy*.25,scale=dy>0?Math.max(.83,1-dy/Math.max(1,d.outer.clientHeight)*.20):1;
    d.stage.style.transform='translate3d(0,'+offset+'px,0) scale('+scale+')';d.stage.style.opacity='1';
  }
}
function resetMediaDrag(d){if(!d)return;for(const el of [d.stage,d.prev,d.next]){el.style.removeProperty('transition');el.style.removeProperty('transform');el.style.removeProperty('opacity')}d.outer.classList.remove('drag-horizontal')}
function finishMediaDrag(d,dx,dy,cancel=false){
  if(!d||d.settling||!d.mode||!d.stage.isConnected)return false;d.settling=true;
  const now=performance.now(),p=d.samples.find(s=>now-s.t>=12&&now-s.t<=120),vx=p?(dx-p.x)/(now-p.t):0,vy=p?(dy-p.y)/(now-p.t):0;
  const w=d.outer.clientWidth,h=d.outer.clientHeight,a=viewerItems(),i=a.findIndex(m=>m.id===detail),step=dx<0?1:-1;
  const xCommit=!cancel&&d.mode==='x'&&a[i+step]&&(Math.abs(dx)>=w*.32||(Math.abs(dx)>=45&&Math.sign(vx)===Math.sign(dx)&&Math.abs(vx)>.45)||Math.abs(dx)>=90);
  const down=!cancel&&d.mode==='y'&&dy>0&&(dy>=Math.min(110,h*.22)||(dy>=50&&vy>.5));
  const up=!cancel&&d.mode==='y'&&dy<-80;
  if(down){back();return true}const duration=reducedMotion()?0:180;
  for(const el of [d.stage,d.prev,d.next])el.style.transition='transform '+duration+'ms cubic-bezier(.25,.65,.25,1), opacity '+duration+'ms ease';
  const tx=xCommit?-step*(w+12):0;
  d.stage.style.transform=down?'translate3d(0,'+h+'px,0) scale(.8)':'translate3d('+tx+'px,0,0)';
  d.stage.style.opacity=down?'0':'1';d.prev.style.transform='translate3d('+(tx-w-12)+'px,0,0)';d.next.style.transform='translate3d('+(tx+w+12)+'px,0,0)';
  setTimeout(()=>{if(!key||d.seq!==renderSeq||!d.stage.isConnected)return;resetMediaDrag(d);if(!overlay.hidden)return;if(xCommit)viewerStep(step);else if(down)back();else if(up)action('media-info').catch(alertError)},duration);
  return true;
}
function attachPhotoZoom(img,stage){let scale=1,x=0,y=0,start=null,wasMulti=false,lastTap=0,tapTimer=0,drag=null,pointers=new Map();stage.classList.add('photo-zoom-stage');
  function paint(){const r=stage.getBoundingClientRect(),fit=Math.min(r.width/(img.naturalWidth||r.width),r.height/(img.naturalHeight||r.height)),w=(img.naturalWidth||r.width)*fit,h=(img.naturalHeight||r.height)*fit;x=clamp(x,-Math.max(0,(w*scale-r.width)/2),Math.max(0,(w*scale-r.width)/2));y=clamp(y,-Math.max(0,(h*scale-r.height)/2),Math.max(0,(h*scale-r.height)/2));img.style.transform='translate('+x+'px,'+y+'px) scale('+scale+')';stage.classList.toggle('zoomed',scale>1.01)}
  function at(next,cx,cy){const r=stage.getBoundingClientRect(),px=cx-r.x-r.width/2,py=cy-r.y-r.height/2,ratio=next/scale;x=px-(px-x)*ratio;y=py-(py-y)*ratio;scale=next;paint()}
  function points(){return [...pointers.values()]}
  function restart(){const a=points();if(a.length===2){clearTimeout(tapTimer);wasMulti=true;resetMediaDrag(drag);drag=null;start={dist:Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y),scale,cx:(a[0].x+a[1].x)/2,cy:(a[0].y+a[1].y)/2,x,y}}else if(a.length===1){start={...a[0],x0:x,y0:y,scale};}}
  stage.addEventListener('pointerdown',e=>{if(!key||busy||!overlay.hidden||e.button!==0||drag?.settling)return;if(!pointers.size){wasMulti=false;drag=scale<=1.01?mediaDrag():null;if(drag)drag.samples.push({x:0,y:0,t:performance.now()})}pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});stage.setPointerCapture(e.pointerId);restart()});
  stage.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId)||!start)return;pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const a=points();if(a.length===2){const d=Math.hypot(a[0].x-a[1].x,a[0].y-a[1].y);const r=stage.getBoundingClientRect(),cx=(a[0].x+a[1].x)/2-r.x-r.width/2,cy=(a[0].y+a[1].y)/2-r.y-r.height/2,oldX=start.cx-r.x-r.width/2,oldY=start.cy-r.y-r.height/2;scale=clamp(start.scale*d/Math.max(1,start.dist),1,5);const ratio=scale/start.scale;x=cx-(oldX-start.x)*ratio;y=cy-(oldY-start.y)*ratio;paint()}else if(a.length===1&&scale>1.01){x=start.x0+a[0].x-start.x;y=start.y0+a[0].y-start.y;paint()}else if(a.length===1&&!wasMulti){dragMedia(drag,a[0].x-start.x,a[0].y-start.y)}});
  function end(e,cancel=false){
    if(!pointers.has(e.pointerId))return;const old=start,dx=e.clientX-(old?.x??e.clientX),dy=e.clientY-(old?.y??e.clientY);pointers.delete(e.pointerId);
    if(cancel){wasMulti=true;resetMediaDrag(drag);drag=null}if(pointers.size){restart();return}start=null;if(cancel||wasMulti)return;
    if(drag?.mode){const d=drag;finishMediaDrag(d,dx,dy);setTimeout(()=>{if(drag===d)drag=null},reducedMotion()?0:190);clearTimeout(tapTimer);return}
    drag=null;
    if(Math.hypot(dx,dy)<12){const now=Date.now();if(now-lastTap<300){clearTimeout(tapTimer);at(scale>1?1:2.5,e.clientX,e.clientY);lastTap=0}else{lastTap=now;clearTimeout(tapTimer);tapTimer=setTimeout(()=>{if(key&&stage.isConnected&&overlay.hidden)shell.classList.toggle('viewer-chrome-hidden')},310)}}
  }
  stage.addEventListener('pointerup',e=>end(e));stage.addEventListener('pointercancel',e=>end(e,true));
  stage.addEventListener('dblclick',e=>{e.preventDefault()});
  stage.addEventListener('wheel',e=>{if(!e.ctrlKey&&!e.metaKey)return;e.preventDefault();at(clamp(scale*Math.exp(-e.deltaY*.01),1,5),e.clientX,e.clientY)},{passive:false});img.addEventListener('load',paint)
}
// Video controls remain native. A gesture on the video surface (above controls) may page.
function touchStart(e,navSurface=false){
  if(navSurface&&e.touches.length===1)navClickUntil=0;
  swipeStart=null;if(e.touches.length!==1||!key||busy||splashRunning||!overlay.hidden||(!navSurface&&e.target.closest('input,textarea,select,button,.photo-zoom-stage,.filmstrip')))return;
  const t=e.touches[0],vid=e.target.closest('video');if(vid&&(!detail||t.clientY>vid.getBoundingClientRect().bottom-90))return;
  const viewer=!!detail&&!!e.target.closest('.viewer-stage');
  if(!navSurface&&isGallery()&&!detail&&e.target.closest('#results'))return;
  swipeStart={x:t.clientX,y:t.clientY,navSurface,viewer,drag:viewer?mediaDrag():null};
}
function touchMove(e){
  if(!swipeStart||e.touches.length!==1){if(swipeStart?.drag)resetMediaDrag(swipeStart.drag);swipeStart=null;return}
  if(!swipeStart.viewer)return;const t=e.touches[0],dx=t.clientX-swipeStart.x,dy=t.clientY-swipeStart.y;dragMedia(swipeStart.drag,dx,dy);if(swipeStart.drag?.mode&&e.cancelable)e.preventDefault();
}
function touchEnd(e){
  if(!swipeStart)return;const t=e.changedTouches[0],{x,y,viewer,navSurface,drag}=swipeStart,dx=t.clientX-x,dy=t.clientY-y;swipeStart=null;
  if(!key||busy||!overlay.hidden||gridPinch){resetMediaDrag(drag);return}
  if(viewer&&detail){if(drag&&!drag.mode)dragMedia(drag,dx,dy);finishMediaDrag(drag,dx,dy);return}
  if(dx>90&&Math.abs(dy)<45&&(editor||detail||settingsPage||(tab==='folder'&&parent))){if(tab==='folder'&&parent&&!editor&&!detail){parent=get(parent)?.parent||null;render()}else back();return}
  const threshold={low:120,normal:90,high:65}[swipePrefs.sensitivity];
  if((navSurface||swipePrefs.enabled)&&!editor&&!detail&&!settingsPage&&Math.abs(dx)>threshold&&Math.abs(dx)>Math.abs(dy)*1.8){const idx=TAB_IDS.indexOf(tab);if(idx>=0){navigate(TAB_IDS[(idx+(dx<0?1:-1)+TAB_IDS.length)%TAB_IDS.length]);navClickUntil=performance.now()+500}}
}
main.addEventListener('touchstart',e=>touchStart(e),{passive:true});nav.addEventListener('touchstart',e=>touchStart(e,true),{passive:true});
main.addEventListener('touchmove',touchMove,{passive:false});
for(const el of [main,nav]){el.addEventListener('touchcancel',()=>{resetMediaDrag(swipeStart?.drag);swipeStart=null},{passive:true});el.addEventListener('touchend',touchEnd,{passive:true})}
const appReady=(async()=>{try{if(!globalThis.isSecureContext||!crypto.subtle)throw Error('HTTPS erforderlich.');await V.dbOpen();config=await V.configGet();screen=config?'locked':'setup';renderLocked();void updater.start()}catch(e){screen='error';renderLocked();alertError(e)}})();

void runSplash(appReady).catch(()=>{$('#startup-splash')?.remove();$('#shell').inert=false;splashRunning=false});
