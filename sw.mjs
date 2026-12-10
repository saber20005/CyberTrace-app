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
function readSavedGuide() {
  const url = new URL(PUBLIC_GUIDE, self.location.origin);
  return caches.match(url.href, { cacheName: CACHE });
}

self.addEventListener('fetch', event => {
  const kind = requestKind(event.request, self.location.origin);
  if (!kind) return;

  event.respondWith((async () => {
    if (kind === 'guide') {
      const guide = await readSavedGuide();
      if (guide) return guide;
    }
    try {
      return await fetch(event.request);
    } catch {
      return (await readSavedGuide()) || Response.error();
    }
  })());
});
