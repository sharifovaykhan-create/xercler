// Yaddaş: IndexedDB "xerc" bazası, "kv" cədvəli. Formatlar (telefonda real məlumat var, dəyişmə!):
// settings {limit,goal,auto,adj} | i/<id> hər ay təkrarlanan gəlir | e/<id> yazı | b/<id> borc | p/<id> aylıq ödəniş
// Yazı növləri t: x xərc və ödəniş, g gəlir, d borc aldım, s ehtiyata ayırdım, w ehtiyatdan götürdüm. Məbləğlər qəpiklə.
// Hər əməliyyat üçün yeni əlaqə açılır, çünki iPhone arxa planda köhnəsini bağlayır.
const DB=(()=>{
  const map=new Map(),bc=window.BroadcastChannel?new BroadcastChannel('xerc'):null;let cb=()=>{};
  const open=()=>new Promise((ok,no)=>{const q=indexedDB.open('xerc',1);q.onupgradeneeded=()=>q.result.createObjectStore('kv');q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
  const load=async()=>{const c=await open();await new Promise((ok,no)=>{const o=c.transaction('kv').objectStore('kv'),a=o.getAllKeys(),b=o.getAll();b.onsuccess=()=>{map.clear();a.result.forEach((k,i)=>map.set(k,b.result[i]));ok()};b.onerror=()=>no(b.error)});c.close()};
  // put([[açar, dəyər və ya silmək üçün null], ...]): hamısı birdən yazılır və ya heç biri
  const put=async w=>{const c=await open();await new Promise((ok,no)=>{const t=c.transaction('kv','readwrite'),o=t.objectStore('kv');for(const[k,v]of w)v===null?o.delete(k):o.put(v,k);t.oncomplete=ok;t.onerror=t.onabort=()=>no(t.error)});c.close();
    for(const[k,v]of w)v===null?map.delete(k):map.set(k,v);cb();bc?.postMessage(1)};
  if(bc)bc.onmessage=()=>load().then(()=>cb());
  return{map,load,put,onchange:f=>cb=f,id:()=>Date.now().toString(36)+Math.random().toString(36).slice(2,10)};
})();
