/* Cache only the static app shell, never finance data or API requests. */
const CACHE='spendnote-shell-v51-experience-20261212-r2';
const scope=new URL(self.registration.scope);
const shell=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-maskable.svg'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('spendnote-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const rel=url.pathname.slice(scope.pathname.length);
 if(event.request.mode==='navigate'&&(rel===''||rel==='index.html')){
  event.respondWith(fetch(event.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put('./index.html',r.clone());}return r;}).catch(()=>caches.match('./index.html')));return;
 }
 if(!['manifest.webmanifest','icon.svg','icon-maskable.svg'].includes(rel))return;
 event.respondWith(fetch(event.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(event.request,r.clone());}return r;}).catch(()=>caches.match(event.request)));
});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{const c=clients.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();return;}await self.clients.openWindow('./');}));});
