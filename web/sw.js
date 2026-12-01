// La Cosa Nostra service worker v3: phone badges (Web Push). No caching.
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json() } catch { d = { title: 'La Cosa Nostra', body: e.data ? e.data.text() : '' } }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'La Cosa Nostra', { body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: 'lcn-' + (d.id || Date.now()) }),
    (self.navigator && self.navigator.setAppBadge) ? self.navigator.setAppBadge(1).catch(() => { }) : Promise.resolve()
  ]));
});
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil(self.clients.matchAll({ type: 'window' }).then(w => w.length ? w[0].focus() : self.clients.openWindow('./'))) });
