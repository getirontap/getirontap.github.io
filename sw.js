// One-time kill-switch for browsers that cached IronTap's legacy root ('/')
// Service Worker before the Web App moved to /app/.
// Leaves /app/'s Service Worker and IndexedDB data completely untouched.
self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((key) => !key.includes('/app/'))
            .map((key) => caches.delete(key)),
        );
      } catch (_) {}

      try {
        await self.registration.unregister();
      } catch (_) {}

      try {
        const clientsList = await self.clients.matchAll({
          type: 'window',
          includeUncontrolled: true,
        });
        for (const client of clientsList) {
          if (client.url && !client.url.includes('/app/')) {
            client.navigate(client.url);
          }
        }
      } catch (_) {}
    })(),
  );
});
