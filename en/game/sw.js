// World of Intelligence service worker (scope /en/game/). Network first for pages, cached copy when offline. Game server responses and music are never cached.
const C='woien-20261202en11';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/en/game/','/en/game/game.css?v=20261202en11','/en/game/game.js?v=20261202en11'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('woien-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/en/game/')||u.pathname.includes('/audio/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.pathname.includes('/data/')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/en/game/'))))});
// Alerts: the server sends an empty wake-up; this fetches this device's alert text from /game/push/last.
const API='https://api.clisa.ai';
self.addEventListener('push',e=>{e.waitUntil(self.registration.pushManager.getSubscription().then(s=>s?fetch(API+'/game/push/last',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})}).then(r=>r.json()):{items:[]}).catch(()=>({items:null})).then(j=>{
 let its=j&&Array.isArray(j.items)?j.items:null;if(its&&!its.length)return;if(!its)its=[{tag:'woi',title:'World of Intelligence',body:'There’s news on your cases. Tap to see it.',url:'/en/game/'}];
 return Promise.all(its.slice(0,4).map(it=>self.registration.showNotification(it.title||'World of Intelligence',{body:it.body||'',tag:it.tag||'woi',icon:'/game/icons/icon-192.png',badge:'/game/icons/icon-192.png',data:{url:it.url||'/en/game/'}})))}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'/en/game/',location.origin).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(new URL(c.url).pathname.startsWith('/en/game/')&&'focus' in c){return c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus())}}return clients.openWindow(url)}))});
