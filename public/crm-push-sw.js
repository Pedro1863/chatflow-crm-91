/* Messaging only: deliberately no fetch handler, offline cache, or app-shell interception. */
const DB_NAME = 'safira-push';
function store(mode, callback) {
 return new Promise((resolve, reject) => {
  const request = indexedDB.open(DB_NAME, 1);
  request.onupgradeneeded = () => request.result.createObjectStore('state');
  request.onerror = () => reject(request.error);
  request.onsuccess = () => {
   const db = request.result;
   const tx = db.transaction('state', mode);
   const result = callback(tx.objectStore('state'));
   tx.oncomplete = () => { resolve(result?.result); db.close(); };
   tx.onerror = () => { reject(tx.error); db.close(); };
  };
 });
}
self.addEventListener('install', event => event.waitUntil(self.skipWaiting()));
self.addEventListener('activate', event => event.waitUntil(self.clients.claim()));
self.addEventListener('message', event => {
 if (event.data?.type === 'PUSH_OWNER') event.waitUntil(store('readwrite', s => s.put(event.data.userId, 'owner')));
 if (event.data?.type === 'PUSH_READ') event.waitUntil((async () => {
  const notifications = await self.registration.getNotifications();
  notifications.filter(n => n.data?.contactId === event.data.contactId).forEach(n => n.close());
  if (self.navigator.setAppBadge) await self.navigator.setAppBadge(event.data.badge).catch(() => {});
 })());
});
async function visibleForUser(client, userId) {
 if (client.visibilityState !== 'visible' || !client.focused) return false;
 return new Promise(resolve => {
  const channel = new MessageChannel();
  const timer = setTimeout(() => { channel.port1.close(); resolve(false); }, 700);
  channel.port1.onmessage = e => { clearTimeout(timer); resolve(e.data?.userId === userId && e.data?.visible === true); channel.port1.close(); };
  client.postMessage({ type: 'PUSH_VISIBILITY' }, [channel.port2]);
 });
}
self.addEventListener('push', event => event.waitUntil((async () => {
 let payload;
 try { payload = event.data?.json(); } catch { return; }
 if (!payload?.userId || !payload?.messageId) return;
 const owner = await store('readonly', s => s.get('owner'));
 if (owner !== payload.userId) return;
 // Bounded persistent deduplication survives a stopped worker and repeated delivery.
 const seen = await store('readonly', s => s.get('seen')) || [];
 if (seen.includes(payload.messageId)) return;
 await store('readwrite', s => s.put([...seen, payload.messageId].slice(-200), 'seen'));
 if (self.navigator.setAppBadge && !payload.test) await self.navigator.setAppBadge(payload.badge || 0).catch(() => {});
 const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
 const visible = await Promise.all(windows.map(client => visibleForUser(client, payload.userId)));
 // Every accepted push produces a visible notification, including on iOS.
 // Silent pushes can revoke Safari subscriptions. The page suppresses its duplicate toast.
 const target = new URL(payload.url || '/', self.location.origin);
 if (target.origin !== self.location.origin) return;
 await self.registration.showNotification(payload.title || 'Safira CRM', {
  body: payload.body || 'Você recebeu uma nova mensagem.',
  icon: '/icon-192.png', badge: '/favicon.png',
  tag: `crm-${payload.contactId || payload.messageId}`,
  silent: !payload.test && visible.some(Boolean),
  data: { url: target.pathname + target.search, contactId: payload.contactId, userId: payload.userId },
 });
})()));
self.addEventListener('notificationclick', event => {
 event.notification.close();
 event.waitUntil((async () => {
  const owner = await store('readonly', s => s.get('owner'));
  if (owner !== event.notification.data?.userId) return;
  const target = new URL(event.notification.data?.url || '/', self.location.origin);
  if (target.origin !== self.location.origin) return;
  const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
  const existing = windows.find(client => new URL(client.url).origin === target.origin);
  if (existing) { await existing.navigate(target.href); await existing.focus(); }
  else await self.clients.openWindow(target.href);
 })());
});
