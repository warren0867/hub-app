// 앱 껍데기만 캐시. GitHub API(데이터)는 항상 네트워크.
const P='hub-shell-',V=P+'v13';
const SHELL=['./','index.html','manifest.webmanifest','icon-192.png','apple-touch-icon.png'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
// 이 앱의 예전 캐시만 지운다(같은 주소의 다른 앱 캐시는 건드리지 않음)
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>(k.startsWith(P)||/^hub-v\d+$/.test(k))&&k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
  const u=new URL(e.request.url);
  if(u.origin!==location.origin||e.request.method!=='GET')return;
  const nav=e.request.mode==='navigate';
  // 네트워크 우선(새 버전 바로 반영). 정상 응답만 캐시, 오프라인이면 캐시. HTML 대체는 화면 이동에만.
  e.respondWith(fetch(e.request,{cache:'no-cache'}).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(V).then(x=>x.put(e.request,c)))}return r})
    .catch(()=>caches.match(e.request).then(r=>r||(nav?caches.match('index.html'):Response.error()))));
});
