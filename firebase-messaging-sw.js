/* Nhận thông báo đẩy khi app đang đóng. Tin nhắn chỉ có phần "data" nên mình tự hiện thông báo. */
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('push', e => {
  let d = {};
  try { d = e.data.json().data || {}; } catch (err) { /* tin không đọc được */ }
  e.waitUntil(Promise.all([
    self.registration.showNotification(d.title || 'VAN DINH', {
      body: d.body || '', icon: 'icon-192.png', badge: 'icon-192.png', tag: (d.go || '') + (d.id || ''), renotify: true, vibrate: [200, 100, 200], data: { go: d.go || '', id: d.id || '' }
    }),
    // app đang mở thì báo cho app tải dữ liệu mới ngay
    clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => list.forEach(c => c.postMessage({ vd: 'ping' })))
  ]));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const d = e.notification.data || {};
  e.waitUntil(clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    const w = list.find(c => c.url.startsWith(self.registration.scope));
    if (w) { w.postMessage({ vd: 'open', go: d.go, id: d.id }); return w.focus(); }
    return clients.openWindow(self.registration.scope + '#go=' + encodeURIComponent(d.go || '') + '&id=' + encodeURIComponent(d.id || ''));
  }));
});
