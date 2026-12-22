/* Portal BESS: abre sempre a versão mais nova do site; sem internet, usa a última cópia guardada.
   Os dados do Firebase nunca passam por este cache. */
const CACHE='portal-bess-v1';
const BASE=['./','manifest.json','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(CACHE).then(c=>c.addAll(BASE)));});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('portal-bess-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  if(u.origin===location.origin){
    e.respondWith(fetch(r).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(r.mode==='navigate'?'./':r,c)));}return x;})
      .catch(async er=>(await caches.match(r.mode==='navigate'?'./':r))||Promise.reject(er)));
  }else if(u.hostname==='cdnjs.cloudflare.com'||(u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/'))){
    // bibliotecas com versão fixa no endereço
    e.respondWith(caches.match(r.url).then(g=>g||fetch(r.url,{mode:'cors',credentials:'omit'}).then(x=>{if(x.ok){const c=x.clone();e.waitUntil(caches.open(CACHE).then(k=>k.put(r.url,c)));}return x;}).catch(()=>fetch(r))));
  }
});
