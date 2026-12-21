/* Chambre noire · travail hors ligne. L'outil est servi à /outils/chambre-noire/app.html ;
   /outils/chambre-noire est sa page de présentation. */
const VERSION = 'cn-cd6e4b479e';
const BASE = '/outils/chambre-noire/';
const APP = BASE + 'app.html';
const CORE = [APP, BASE + 'manifest.webmanifest', BASE + 'icon-192.png', BASE + 'icon-512.png', BASE + 'apple-touch-icon.png', BASE + 'demo-dunes.jpg', BASE + 'demo-usine.jpg', BASE + 'demo-chemin.jpg'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'no-cache' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith('cn-') && k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const u = new URL(req.url);
  const same = u.origin === self.location.origin;
  // l'outil : réseau d'abord, sans cache HTTP (pour recevoir les mises à jour), copie locale hors ligne
  if (same && u.pathname === APP) {
    e.respondWith(fetch(u.href, { cache: 'no-cache', credentials: 'same-origin' }).then((r) => { if (r.ok) { const c = r.clone(); caches.open(VERSION).then((x) => x.put(APP, c)); } return r; })
      .catch(() => caches.match(APP)));
    return;
  }
  // fichiers de l'outil : cache d'abord
  if (same && u.pathname.startsWith(BASE) && u.pathname !== BASE + 'sw.js') {
    e.respondWith(caches.match(req).then((r) => r || fetch(req).then((n) => { if (n.ok) { const c = n.clone(); caches.open(VERSION).then((x) => x.put(req, c)); } return n; })));
    return;
  }
  // polices : servies depuis le cache, rafraîchies en arrière-plan
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com') {
    e.respondWith(caches.open(VERSION).then((c) => c.match(req).then((hit) => {
      const net = fetch(req).then((n) => { if (n.ok || n.type === 'opaque') c.put(req, n.clone()); return n; }).catch(() => hit);
      return hit || net;
    })));
  }
});
