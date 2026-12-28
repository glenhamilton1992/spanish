// Keeps the phrasebook on the device, so it opens at once and with no signal.
// The page: the saved copy is shown straight away, and a newer one is fetched behind it.
// Everything else (fonts, icons): saved once. To change one of those files, give it a new name.
const PREFIX='pocket-spanish-',CACHE=PREFIX+'1';
const HOME=self.registration.scope;
const FILES=['./','manifest.webmanifest','fonts/asap.woff2','fonts/sansita-700.woff2','fonts/sansita-700i.woff2','fonts/sansita-800.woff2','icons/icon-180.png','icons/icon-192.png','icons/icon-512.png'];

self.addEventListener('install',e=>e.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(FILES.map(f=>new Request(f,{cache:'reload'})));
  await self.skipWaiting();
})()));

self.addEventListener('activate',e=>e.waitUntil((async()=>{
  // Other sites at the same github.io address share this storage, so only remove our own.
  for(const k of await caches.keys())if(k.startsWith(PREFIX)&&k!==CACHE)await caches.delete(k);
  await self.clients.claim();
})()));

self.addEventListener('fetch',e=>{
  const {request}=e,url=new URL(request.url);
  if(request.method!=='GET'||!url.href.startsWith(HOME))return;
  const path=url.origin+url.pathname;
  if(path===HOME||path===HOME+'index.html')e.respondWith(page(e));
  else if(request.mode!=='navigate')e.respondWith(file(request));
});

// Sent when the app comes back to the front without being reloaded.
self.addEventListener('message',e=>{
  if(e.data==='check')e.waitUntil((async()=>{
    const cache=await caches.open(CACHE),saved=await cache.match(HOME);
    if(saved)await refresh(cache,saved,e.source.id);
  })().catch(()=>{}));
});

async function page(e){
  const cache=await caches.open(CACHE),saved=await cache.match(HOME);
  if(!saved)return fetch(e.request);
  e.waitUntil(refresh(cache,saved.clone(),e.resultingClientId).catch(()=>{}));
  return saved;
}

async function refresh(cache,saved,clientId){
  const fresh=await fetch(HOME,{cache:'no-cache'});
  if(!fresh.ok||fresh.redirected)return;
  const [now,before]=await Promise.all([fresh.clone().text(),saved.text()]);
  if(now===before||!now.includes('<title>Pocket Spanish</title>'))return;
  await cache.put(HOME,fresh);
  (await self.clients.get(clientId))?.postMessage('new-page');
}

async function file(request){
  const cache=await caches.open(CACHE),saved=await cache.match(request);
  if(saved)return saved;
  const fresh=await fetch(request);
  if(fresh.ok&&fresh.status===200)await cache.put(request,fresh.clone());
  return fresh;
}
