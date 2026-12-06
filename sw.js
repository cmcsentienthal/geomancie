/* Service worker de la Géomancie
 *
 * ════════════════════════════════════════════════════════════════════
 *  À CHAQUE MISE EN LIGNE D'UNE NOUVELLE VERSION, CHANGER LE NUMÉRO
 *  CI-DESSOUS. Sinon les personnes qui ont installé l'appli gardent
 *  l'ancien contenu en cache, et tu n'as aucun moyen de le voir.
 * ════════════════════════════════════════════════════════════════════
 */
const VERSION = '2.00.01';

const CACHE = `geomancie-${VERSION}`;

const A_PRECHARGER = [
  './',
  './index.html',
  './fond.jpg',
  './fond-tel.jpg',
  './manifest.json',
  './favicon.svg',
  './favicon.ico',
  './icon-192.png',
  './icon-512.png'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(A_PRECHARGER);
    await self.skipWaiting();
  })());
});

// Activation : on supprime les caches des versions précédentes.
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const noms = await caches.keys();
    await Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

// Le réseau d'abord (toujours la dernière version), le cache en secours (hors ligne).
self.addEventListener('fetch', (e) => {
  const requete = e.request;
  if (requete.method !== 'GET') return;
  const url = new URL(requete.url);
  if (url.origin !== self.location.origin) return;

  e.respondWith((async () => {
    try {
      const reponse = await fetch(requete);
      if (reponse && reponse.ok) {
        const cache = await caches.open(CACHE);
        cache.put(requete, reponse.clone());
      }
      return reponse;
    } catch (err) {
      const enCache = await caches.match(requete, { ignoreSearch: true });
      if (enCache) return enCache;
      if (requete.mode === 'navigate') {
        const accueil = await caches.match('./index.html');
        if (accueil) return accueil;
      }
      throw err;
    }
  })());
});
