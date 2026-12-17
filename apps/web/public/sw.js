// Minimal service worker: just enough for "Add to Home Screen" + Android Share Target.
// We do NOT cache app shell aggressively (keeps updates simple); offline is a later step.
const SHARE_CACHE = 'evidence-share';

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Receive shared screenshots from other apps (WhatsApp, Photos…) and pass them to the page.
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  if (event.request.method === 'POST' && url.pathname === '/share-target') {
    event.respondWith(
      (async () => {
        try {
          const form = await event.request.formData();
          const files = form.getAll('files').filter((f) => f && f.type && f.type.startsWith('image/'));
          const cache = await caches.open(SHARE_CACHE);
          const ids = [];
          for (const f of files) {
            const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
            await cache.put(`/shared/${id}`, new Response(f, { headers: { 'content-type': f.type, 'x-name': encodeURIComponent(f.name || 'shared') } }));
            ids.push(id);
          }
          return Response.redirect(`/?shared=${ids.join(',')}`, 303);
        } catch {
          return Response.redirect('/', 303);
        }
      })(),
    );
  }
});
