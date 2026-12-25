// Primero la red, y si no hay señal en el gym, lo último que se guardó.
const C='nf-1';
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','style.css','data.js','moves.js','three.min.js','guy.js','guy3d.js','app.js','logo.svg'])))});
addEventListener('activate',e=>e.waitUntil(clients.claim()));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||e.request.headers.has('range')||(u.origin!=location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.host)))return;
 e.respondWith(fetch(e.request).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?caches.match('./'):Response.error()))))});
