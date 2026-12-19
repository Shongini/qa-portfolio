/* global self, caches, URL */
// Replaces the old VitePWA worker when the browser checks its script for updates.
// The new application never registers this worker, and it has no fetch handler.
const portfolioScope = new URL("/qa-portfolio/", self.location.origin).href;

if (self.registration.scope === portfolioScope) {
  self.addEventListener("install", (event) => {
    event.waitUntil(self.skipWaiting());
  });

  self.addEventListener("activate", (event) => {
    event.waitUntil((async () => {
      try {
        // Workbox's default precache name includes the exact registration scope.
        await caches.delete(`workbox-precache-v2-${portfolioScope}`);
      } finally {
        await self.registration.unregister();
      }
    })());
  });
}
