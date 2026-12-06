/* Lets the POS page open without internet. Upload next to index.html as "sw.js". */
const V='gilgs-pos-v1';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(V).then(c=>c.add('./')).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==V).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  const r=e.request,u=new URL(r.url);
  if(r.method!=='GET')return;
  const ours=u.origin===location.origin,sdk=u.hostname==='www.gstatic.com'&&u.pathname.startsWith('/firebasejs/');
  if(!ours&&!sdk)return; /* database and login traffic goes straight to Firebase */
  const save=res=>{if(res&&res.ok){const c=res.clone();caches.open(V).then(x=>x.put(r,c))}return res};
  if(sdk){e.respondWith(caches.match(r).then(h=>h||fetch(r).then(save)));return}
  e.respondWith(fetch(r).then(save).catch(()=>caches.match(r,{ignoreSearch:true}).then(h=>h||caches.match('./'))));
});
