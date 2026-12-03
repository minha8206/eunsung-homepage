/* 은성 워크: 알림 받기 + 한 번 본 사진·글꼴은 기기에 담아 두기 */
const V='ew-v1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==V)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener('push',e=>{
 let d={};try{d=e.data?e.data.json():{}}catch(_){d={body:e.data?e.data.text():''}}
 e.waitUntil(self.registration.showNotification(d.title||'은성 워크',{body:d.body||'',icon:'icons/icon-192.png',badge:'icons/badge.png',tag:d.tag||undefined,renotify:!!d.tag,data:{url:d.url||''}}));
});
self.addEventListener('notificationclick',e=>{
 e.notification.close();
 const hash=(e.notification.data&&e.notification.data.url)||'',scope=self.registration.scope;
 e.waitUntil((async()=>{
  const cs=await self.clients.matchAll({type:'window',includeUncontrolled:true});
  for(const c of cs){if(c.url.indexOf(scope)===0){try{await c.focus()}catch(_){}c.postMessage({go:hash});return}}
  await self.clients.openWindow(scope+(hash?'#'+hash:''));
 })());
});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 const u=new URL(r.url),base=new URL(self.registration.scope).pathname;
 if(u.origin!==location.origin||u.pathname.indexOf(base)!==0)return;
 if(/\.pdf$/.test(u.pathname))return;
 if(/\.(woff2|webp|jpe?g|png)$/.test(u.pathname)){e.respondWith(caches.open(V).then(c=>c.match(r).then(h=>h||fetch(r).then(x=>{if(x.ok)c.put(r,x.clone());return x}))));return}
 e.respondWith(fetch(r).then(x=>{if(x.ok){const y=x.clone();caches.open(V).then(c=>c.put(r,y))}return x}).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match(base,{ignoreSearch:true}))));
});
