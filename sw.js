// Sube el número de versión cuando cambies iconos o el manifiesto
const CACHE='callbacks-v6';
const FILES=['index.html','site.webmanifest',...['favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','android-chrome-192x192.png','android-chrome-512x512.png','maskable-512x512.png'].map(f=>'favicon_io/'+f)];
const FONTS='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.add('index.html');await Promise.all(FILES.map(f=>c.add(f).catch(()=>{})));await c.add(FONTS).catch(()=>{});await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(tus-notas|callbacks)-/.test(n)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(r.method!=='GET'||(!font&&u.origin!==location.origin))return;
const save=res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res};
// Fuentes: primero la copia guardada. App: primero la red; si falla, da error o tarda más de 3 s, la copia.
if(font){e.respondWith(caches.match(r).then(m=>m||fetch(r).then(save)));return}
const net=fetch(r).then(save),copy=async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'?caches.match('index.html'):undefined);
e.waitUntil(net.catch(()=>{}));
e.respondWith(new Promise((ok,no)=>{const t=setTimeout(async()=>{const m=await copy();if(m)ok(m)},3000);
net.then(async res=>{clearTimeout(t);ok(res.status>=500&&await copy()||res)},async()=>{clearTimeout(t);const m=await copy();m?ok(m):no(Error('red'))})}))});
