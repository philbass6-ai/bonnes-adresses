// Bonnes adresses : garde l'appli en mémoire pour qu'elle s'ouvre sans internet
const C='bonnes-adresses-v2.4';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./icon-512-maskable.png',
 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js','https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(CORE)));self.skipWaiting()});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('bonnes-adresses')&&x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  // seuls les fichiers de l'appli et la bibliothèque de carte sont gardés en mémoire ;
  // la liste commune (Google), les fonds de carte et la recherche d'adresse passent toujours en direct
  const local=u.origin===self.location.origin, lib=u.hostname==='cdnjs.cloudflare.com';
  if(!local&&!lib)return;
  if(local&&(e.request.mode==='navigate'||u.pathname.endsWith('/')||u.pathname.endsWith('.html'))){
    // la page : d'abord internet (pour avoir la dernière version), sinon la copie gardée
    e.respondWith(fetch(e.request).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp));return res}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(h=>h||caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(C).then(c=>c.put(e.request,cp))}return res})));
});
