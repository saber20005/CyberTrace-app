import { CACHE, PUBLIC_GUIDE } from './policy.mjs';

async function fetchPublicGuide(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(url, {
      credentials: 'omit', cache: 'no-store', redirect: 'error', signal: controller.signal,
    });
    if (!response.ok || response.redirected ||
        !response.headers.get('content-type')?.includes('text/html') ||
        !(await response.clone().text()).includes('data-offline-public="cybertrace-v1"')) {
      throw new Error('Public guide unavailable');
    }
    return response;
  } finally {
    clearTimeout(timeout);
  }
}

export async function savePublicGuide(origin) {
  const url = new URL(PUBLIC_GUIDE, origin);
  const response = await fetchPublicGuide(url);
  const cache = await caches.open(CACHE);
  await cache.put(url.href, response);
}
