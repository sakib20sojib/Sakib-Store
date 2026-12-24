const C = 'sakib-store-v27';
const ASSETS = ['./', './index.html', './admin.html', './manifest.json', './admin-manifest.json'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(C).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== C).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = new URL(e.request.url);
  if (u.origin !== location.origin) return;
  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request)
        .then(r => {
          const clone = r.clone();
          caches.open(C).then(c => c.put(e.request, clone));
          return r;
        })
        .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match(u.pathname.endsWith('/admin.html') ? './admin.html' : './index.html')))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).then(res => {
      if (res.ok) {
        const clone = res.clone();
        caches.open(C).then(c => c.put(e.request, clone));
      }
      return res;
    }))
  );
});

// ---- Push notification (Firebase Cloud Messaging) ----
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (err) { d = { notification: { body: e.data ? e.data.text() : '' } }; }
  const n = d.notification || {}, x = d.data || {};
  const link = (d.fcmOptions && d.fcmOptions.link) || n.click_action || x.link || x.url || './index.html';
  e.waitUntil(self.registration.showNotification(n.title || x.title || 'সাকিব স্টোর', {
    body: n.body || x.body || '',
    icon: n.icon || './icon-512.png',
    badge: './icon-512.png',
    image: n.image || x.image || undefined,
    data: { link }
  }));
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = new URL((e.notification.data && e.notification.data.link) || './index.html', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (new URL(c.url).pathname === new URL(link).pathname && 'focus' in c) return c.focus();
    return self.clients.openWindow(link);
  }));
});

