/*
 * Service Worker: macht den AP1-Trainer offline nutzbar.
 *
 * Strategie „Netzwerk zuerst“: Mit Internet wird immer die aktuelle Version geladen
 * (und im Cache aktualisiert). Ohne Internet – oder wenn der Server nicht innerhalb
 * weniger Sekunden antwortet – kommt die zuletzt gespeicherte Version aus dem Cache.
 *
 * Beim Installieren werden alle Dateien vorab gespeichert. Die Liste der Skripte wird
 * dabei aus der index.html gelesen, neue Aufgabensätze werden also automatisch erfasst.
 */
const CACHE = 'ap1-trainer-v13';
const CORE = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon-maskable-512.png',
  'icons/apple-touch-icon.png',
  'icons/favicon-32.png',
  'icons/icon.svg',
];
const TIMEOUT_MS = 4000;

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    const res = await fetch('index.html', { cache: 'no-cache' });
    const html = await res.clone().text();
    const linked = [...html.matchAll(/(?:src|href)="([^"#?:]+\.(?:js|css|png|webmanifest))"/g)].map((m) => m[1]);
    const files = [...new Set(CORE.concat(linked))];
    await cache.put('index.html', res);
    await cache.addAll(files.filter((f) => f !== 'index.html').map((f) => new Request(f, { cache: 'no-cache' })));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((k) => k.startsWith('ap1-trainer-') && k !== CACHE).map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function fromCache(req) {
  const cache = await caches.open(CACHE);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  if (req.mode === 'navigate') return cache.match('index.html');
  return undefined;
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;

  event.respondWith((async () => {
    const network = fetch(req, { cache: 'no-cache' }).then(async (res) => {
      if (res && res.ok) {
        const cache = await caches.open(CACHE);
        await cache.put(req.mode === 'navigate' ? 'index.html' : req, res.clone());
      }
      return res;
    });
    network.catch(() => {}); // Fehler wird unten behandelt; verhindert Warnungen, wenn der Cache gewinnt
    // Netz zuerst, aber nach TIMEOUT_MS auf den Cache ausweichen (z. B. bei schlechtem Empfang)
    const timeout = new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS));
    try {
      const res = await Promise.race([network, timeout.then(() => fromCache(req))]);
      if (res) return res;
      return await network;
    } catch (e) {
      const cached = await fromCache(req);
      if (cached) return cached;
      throw e;
    }
  })());
});
