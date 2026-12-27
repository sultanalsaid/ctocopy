importScripts('store.js');
const VERSION = 'ctocopy-1', FILES = ['./', 'store.js', 'app.js', 'manifest.webmanifest', 'icons/192.png', 'icons/badge.png',
  'fonts/sans-400.woff2', 'fonts/sans-600.woff2', 'fonts/mono-500.woff2'];

self.addEventListener('install', ev => { self.skipWaiting(); ev.waitUntil(caches.open(VERSION).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))); });
self.addEventListener('activate', ev => ev.waitUntil((async () => {
  for (const k of await caches.keys()) if (k !== VERSION) await caches.delete(k);
  await self.clients.claim();
})()));

// The newest version when there is a connection, the stored one when there is not.
self.addEventListener('fetch', ev => {
  if (ev.request.method !== 'GET' || !ev.request.url.startsWith(self.location.origin)) return;
  ev.respondWith((async () => {
    try {
      const r = await fetch(ev.request);
      if (r.ok) { const c = await caches.open(VERSION); c.put(ev.request, r.clone()); }
      return r;
    } catch (e) {
      const r = await caches.match(ev.request, {ignoreSearch: true});
      if (r) return r;
      throw e;
    }
  })());
});

const HOME = new URL('./', self.location.href).href;      // this file's folder, whatever the scope
const pcKey = self.registration.scope.split('/pc/')[1] || '';

let line = Promise.resolve();                            // one message at a time, in the order they came
self.addEventListener('push', ev => ev.waitUntil(line = line.then(() => news(ev)).catch(() => {})));
async function news(ev) {
  let m;
  try { m = ev.data.json(); } catch (e) { m = {k: 'test', title: 'CtoCopy', text: ''}; }
  const key = pcKey + (m.id || m.k), running = m.k === 'p';
  try {
    if (running) {
      const old = (await all('now')).find(x => x.key === key), done = (await all('log')).some(x => x.key === key);
      if (done || (old && old.at > m.at)) m.late = true;     // overtaken by a newer message
      else await save('now', Object.assign({}, m, {key}));
    } else if (m.k === 'e') {
      await drop('now', key);
      await save('log', Object.assign({}, m, {key}));
      for (const x of (await all('log')).sort((a, b) => b.at - a.at).slice(50)) await drop('log', x.key);
    } else if (pcKey) {
      const pc = (await all('pcs')).find(x => x.key === pcKey.replace('/', ''));
      if (pc) await save('pcs', Object.assign(pc, {ok: true, name: m.pc || pc.name}));
    }
  } catch (e) { /* storage full or blocked: the notification still counts */ }
  for (const c of await self.clients.matchAll({type: 'window', includeUncontrolled: true})) c.postMessage('news');
  if (m.late) { const seen = await self.registration.getNotifications({tag: key}); if (seen.length) return; }
  await self.registration.showNotification(m.title, {
    body: m.text, tag: key, renotify: !running, silent: running, timestamp: (m.at || 0) * 1000 || Date.now(),
    icon: HOME + 'icons/192.png', badge: HOME + 'icons/badge.png', dir: /[\u0600-\u06ff]/.test(m.title) ? 'rtl' : 'ltr',
  });
}

self.addEventListener('notificationclick', ev => {
  ev.notification.close();
  ev.waitUntil((async () => {
    for (const c of await self.clients.matchAll({type: 'window', includeUncontrolled: true})) if (c.url.startsWith(HOME)) return c.focus();
    return self.clients.openWindow(HOME);
  })());
});
