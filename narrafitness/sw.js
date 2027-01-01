// Primero la red, y si no hay señal en el gym, lo último que se guardó.
const C='nf-1798781191';
addEventListener('install',e=>{skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(['./','style.css','data.js','moves.js','pesos.js','three.min.js','guy.js','cara.js','guy3d.js','app.js','account.js','img/guy.webp','img/guy-map.jpg','logo.svg'].map(x=>new Request(x,{cache:'reload'})))))});
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('nf-')&&x!=C).map(x=>caches.delete(x)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!='GET'||e.request.headers.has('range')||(u.origin!=location.origin&&!/fonts\.(googleapis|gstatic)\.com$/.test(u.host)))return;
 e.respondWith((u.origin==location.origin&&e.request.mode!='navigate'?fetch(e.request,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok){const k=r.clone();e.waitUntil(caches.open(C).then(c=>c.put(e.request,k)))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode=='navigate'?caches.match('./'):Response.error()))))});
