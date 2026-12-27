// What the phone remembers, shared by the page and the service worker: copies that are running
// ("now"), what has finished ("log") and the computers it is connected to ("pcs").
const DB = () => new Promise((ok, no) => {
  const r = indexedDB.open('ctocopy', 1);
  r.onupgradeneeded = () => ['now', 'log', 'pcs'].forEach(s => r.result.createObjectStore(s, {keyPath: 'key'}));
  r.onsuccess = () => ok(r.result);
  r.onerror = () => no(r.error);
});
async function db(store, mode, work) {
  const d = await DB();
  try {
    return await new Promise((ok, no) => {
      const t = d.transaction(store, mode), r = work(t.objectStore(store));
      t.oncomplete = () => ok(r && r.result);
      t.onerror = t.onabort = () => no(t.error);
    });
  } finally { d.close(); }
}
const all = store => db(store, 'readonly', s => s.getAll());
const save = (store, x) => db(store, 'readwrite', s => s.put(x));
const drop = (store, key) => db(store, 'readwrite', s => s.delete(key));
