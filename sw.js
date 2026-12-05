/* PC Lancelot service worker: network-first so updates always show; falls back to cache when offline. */
var V='pcl-v1', CORE=['/','/icons/icon-192.png','/icons/icon-512.png'];
self.addEventListener('install',function(e){e.waitUntil(caches.open(V).then(function(c){return c.addAll(CORE);}).catch(function(){}));self.skipWaiting();});
self.addEventListener('activate',function(e){e.waitUntil(caches.keys().then(function(ks){return Promise.all(ks.filter(function(k){return k!==V;}).map(function(k){return caches.delete(k);}));}).then(function(){return self.clients.claim();}));});
self.addEventListener('fetch',function(e){
  var r=e.request,u=new URL(r.url);
  if(r.method!=='GET'||u.origin!==location.origin)return;
  e.respondWith(fetch(r).then(function(res){
    if(res&&res.ok&&(r.mode==='navigate'||/\.(?:css|js|png|jpg|svg|json|webmanifest|pdf)$/.test(u.pathname))){var cp=res.clone();caches.open(V).then(function(c){c.put(r,cp);});}
    return res;
  }).catch(function(){return caches.match(r).then(function(m){return m||(r.mode==='navigate'?caches.match('/'):Response.error());});}));
});
