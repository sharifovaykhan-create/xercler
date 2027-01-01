// Fayllardan biri dəyişəndə versiyanı artır, telefon yeni variantı özü yükləyəcək.
const V='xerc-6';
const FILES=['./','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png','app.css','parse.js','store.js','calc.js','receipt.js','app.js','fonts/unbounded-latin.woff2','fonts/unbounded-latin-ext.woff2','fonts/onest-latin.woff2','fonts/onest-latin-ext.woff2','ocr/tesseract.min.js','ocr/worker.min.js','ocr/tesseract-core-simd-lstm.wasm.js','ocr/aze.traineddata.gz'];
addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('xerc-')&&n!==V).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(caches.open(V).then(async c=>await c.match(e.request.mode==='navigate'?'./':e.request,{ignoreSearch:true})||fetch(e.request)));
});
