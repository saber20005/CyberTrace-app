import { CACHE, PUBLIC_GUIDE, requestKind } from './policy.mjs';
import { savePublicGuide } from './public-guide.mjs';

self.addEventListener('install', event => {
  event.waitUntil(savePublicGuide(self.location.origin));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if(key.startsWith('cybertrace-public-guide-') && key!==CACHE) await caches.delete(key);
  })());
});
self.addEventListener('fetch', event => {
  const kind=requestKind(event.request,self.location.origin);
  if(!kind)return;
  event.respondWith((async()=>{
    const cached=()=>caches.open(CACHE).then(c=>c.match(new URL(PUBLIC_GUIDE,self.location.origin).href));
    if(kind==='guide'){const guide=await cached();if(guide)return guide;}
    try{return await fetch(event.request);}
    catch{const guide=await cached();return guide||Response.error();}
  })());
});
