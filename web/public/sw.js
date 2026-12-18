// Service worker minimal : il sert seulement à afficher les notifications du repos
// (Android et iPhone n'acceptent pas les notifications créées directement par la page).
// Pas de cache : le site se charge toujours depuis le réseau, comme avant.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

// Toucher la notification ramène sur le carnet
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((tabs) => (
      tabs.length ? tabs[0].focus() : self.clients.openWindow(self.registration.scope)
    )),
  );
});
