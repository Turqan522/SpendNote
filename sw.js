/* Cache only the static app shell, never finance data or API requests. */
const CACHE='spendnote-shell-v711-account-preview-20261214';
const scope=new URL(self.registration.scope);
const shell=['./','./index.html','./manifest.webmanifest','./icon.svg','./icon-maskable.svg','./assets/aurora.webm','./assets/lumen.webm','./assets/nebula.webm'];
self.addEventListener('install',event=>event.waitUntil(caches.open(CACHE).then(c=>c.addAll(shell)).then(()=>self.skipWaiting())));
self.addEventListener('activate',event=>event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('spendnote-shell-')&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url);
 if(event.request.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const rel=url.pathname.slice(scope.pathname.length);
 if(event.request.mode==='navigate'&&(rel===''||rel==='index.html')){
  event.respondWith(fetch(event.request).then(async r=>{if(r.ok&&r.headers.get('X-SpendNote-Auth-Host')!=='1'){const c=await caches.open(CACHE);await c.put('./index.html',r.clone());}else if(r.headers.get('X-SpendNote-Auth-Host')==='1'){await caches.delete(CACHE);await self.registration.unregister();}return r;}).catch(()=>caches.match('./index.html')));return;
 }
 if(['assets/aurora.webm','assets/lumen.webm','assets/nebula.webm'].includes(rel)){
  event.respondWith((async()=>{
   const cached=await caches.match('./'+rel);
   if(!cached)return fetch(event.request);
   const range=event.request.headers.get('range');if(!range)return cached;
   const bytes=await cached.arrayBuffer(),size=bytes.byteLength;
   const m=/^bytes=(\d*)-(\d*)$/.exec(range);
   if(!m||(!m[1]&&!m[2]))return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
   const start=m[1]?Number(m[1]):Math.max(0,size-Number(m[2])),end=m[1]&&m[2]?Math.min(size-1,Number(m[2])):size-1;
   if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start<0||end<start||start>=size)return new Response(null,{status:416,headers:{'Content-Range':'bytes */'+size}});
   return new Response(bytes.slice(start,end+1),{status:206,headers:{'Content-Type':'video/webm','Content-Range':'bytes '+start+'-'+end+'/'+size,'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'}});
  })());return;
 }
 if(!['manifest.webmanifest','icon.svg','icon-maskable.svg'].includes(rel))return;
 event.respondWith(fetch(event.request).then(async r=>{if(r.ok){const c=await caches.open(CACHE);await c.put(event.request,r.clone());}return r;}).catch(()=>caches.match(event.request)));
});
self.addEventListener('notificationclick',event=>{event.notification.close();event.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async clients=>{const c=clients.find(x=>x.url.startsWith(self.registration.scope));if(c){await c.focus();return;}await self.clients.openWindow('./');}));});
