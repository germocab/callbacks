// Sube el número de versión cuando cambies iconos o el manifiesto
const CACHE='callbacks-v2';
const FILES=['Reuniones_de_servicio.html','site.webmanifest',...['favicon.ico','favicon-16x16.png','favicon-32x32.png','apple-touch-icon.png','android-chrome-192x192.png','android-chrome-512x512.png','maskable-512x512.png'].map(f=>'favicon_io/'+f)];
const FONTS='https://fonts.googleapis.com/css2?family=Inter:wght@400;500;700&display=swap';
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(async c=>{await c.addAll(FILES);await c.add(FONTS).catch(()=>{});await self.skipWaiting()})));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>/^(tus-notas|callbacks)-/.test(n)&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url),font=/^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
if(r.method!=='GET'||(!font&&u.origin!==location.origin))return;
const save=res=>{if(res.ok||res.type==='opaque'){const copy=res.clone();e.waitUntil(caches.open(CACHE).then(c=>c.put(r,copy)))}return res};
// Fuentes: primero la copia guardada. App: primero la red, para recibir cambios; sin conexión, la copia.
e.respondWith(font?caches.match(r).then(m=>m||fetch(r).then(save)):fetch(r).then(save).catch(async()=>await caches.match(r,{ignoreSearch:true})||(r.mode==='navigate'?caches.match('Reuniones_de_servicio.html'):Response.error())))});
