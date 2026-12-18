importScripts('dashboard-cache.js');
const CACHE='innora-v5';
const ASSETS=['./','index.html','style.css?v=5','store.js','components/ui/screen-transition.js?v=3','app.js?v=5','manifest.webmanifest','assets/icon.svg',...self.INNORA_DASHBOARD_ASSETS];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(ASSETS)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('innora-v')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
  if(event.request.method==='GET'&&new URL(event.request.url).origin===location.origin){
    event.respondWith(fetch(event.request).then(response=>{
      if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(event.request,copy)))}
      return response;
    }).catch(()=>caches.open(CACHE).then(cache=>cache.match(event.request,{ignoreSearch:true}))));
  }
});
