// World of Intelligence 서비스 워커(/game/ 범위). 화면 파일은 네트워크 우선, 끊기면 저장해 둔 사본. 게임 서버 응답과 음악 파일은 저장하지 않음.
const C='woi-20261202h';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['/game/','/game/game.css?v=20261202h','/game/game.js?v=20261202h'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k.startsWith('woi-')&&k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin||!u.pathname.startsWith('/game/')||u.pathname.includes('/audio/'))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok&&!u.pathname.includes('/data/')){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp))}return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/game/'))))});
// 알림(v1130h): 서버는 내용 없이 깨우기만 보내고, 여기서 /game/push/last로 이 기기 몫의 알림 문구를 받아 띄운다.
const API='https://api.clisa.ai';
self.addEventListener('push',e=>{e.waitUntil(self.registration.pushManager.getSubscription().then(s=>s?fetch(API+'/game/push/last',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({endpoint:s.endpoint})}).then(r=>r.json()):{items:[]}).catch(()=>({items:null})).then(j=>{
 let its=j&&Array.isArray(j.items)?j.items:null;if(its&&!its.length)return;if(!its)its=[{tag:'woi',title:'World of Intelligence',body:'새 소식이 있습니다. 눌러서 확인해 주십시오.',url:'/game/'}];
 return Promise.all(its.slice(0,4).map(it=>self.registration.showNotification(it.title||'World of Intelligence',{body:it.body||'',tag:it.tag||'woi',icon:'/game/icons/icon-192.png',badge:'/game/icons/icon-192.png',data:{url:it.url||'/game/'}})))}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const url=new URL((e.notification.data&&e.notification.data.url)||'/game/',location.origin).href;
 e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{for(const c of cs){if(new URL(c.url).pathname.startsWith('/game/')&&'focus' in c){return c.navigate(url).then(w=>(w||c).focus()).catch(()=>c.focus())}}return clients.openWindow(url)}))});
