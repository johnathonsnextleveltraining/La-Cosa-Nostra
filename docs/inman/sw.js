// Me vs Me service worker — push reminders + icon badge only (no caching)
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("push", e => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch (_) { d = { body: e.data && e.data.text() }; }
  const jobs = [self.registration.showNotification(d.title || "Me vs Me", {
    body: d.body || "Time to eat... don't be a fat ass!", icon: "icon-192.png", badge: "icon-192.png", tag: "meal-" + (d.slot || "x"), renotify: true, data: { url: "./?tab=food" }
  })];
  if (typeof d.badge === "number" && self.navigator.setAppBadge) jobs.push(d.badge > 0 ? self.navigator.setAppBadge(d.badge) : self.navigator.clearAppBadge());
  e.waitUntil(Promise.all(jobs).catch(() => {}));
});
self.addEventListener("notificationclick", e => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true });
    for (const c of all) { if ("focus" in c) { c.postMessage({ go: "food" }); return c.focus(); } }
    return self.clients.openWindow("./?tab=food");
  })());
});
