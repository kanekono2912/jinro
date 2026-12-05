// オフライン対応用のサービスワーカー（初回はオンラインで開く必要があります）
const C='jinro-v1',CDN='https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js';
const ASSETS=['./','./index.html','./manifest.json','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{
 e.waitUntil((async()=>{
  const c=await caches.open(C);
  for(const a of ASSETS){try{await c.add(a)}catch(_){}}
  try{const r=await fetch(CDN,{mode:'no-cors'});await c.put(CDN,r)}catch(_){}
  self.skipWaiting();
 })());
});
self.addEventListener('activate',e=>{
 e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 if(r.url===CDN){e.respondWith(caches.match(CDN).then(h=>h||fetch(r)));return}
 if(new URL(r.url).origin===location.origin){
  // 通信できるときは最新を取得して保存し、できないときは保存済みを使う
  e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r).then(h=>h||caches.match('./index.html'))));
 }
});
