// sw.js — Service Worker CulturaFeed
// ─────────────────────────────────────────────
// Stratégie : Cache-First pour les assets statiques,
// Network-First pour les appels API.
// ─────────────────────────────────────────────

const CACHE_NAME = "culturafeed-v1";

// Fichiers à mettre en cache dès l'installation
const STATIC_ASSETS = [
  "/",
  "/index.html",
  "/manifest.json",
  "/icon-192.png",
  "/icon-512.png",
];

// INSTALL — on pré-cache les fichiers essentiels
self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log("[SW] Pré-cache des assets statiques");
      return cache.addAll(STATIC_ASSETS);
    })
  );
  // Activer immédiatement sans attendre la fermeture des onglets
  self.skipWaiting();
});

// ACTIVATE — on nettoie les anciens caches
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => {
            console.log("[SW] Suppression ancien cache:", key);
            return caches.delete(key);
          })
      )
    )
  );
  // Prendre le contrôle de tous les onglets immédiatement
  self.clients.claim();
});

// FETCH — stratégie de cache
self.addEventListener("fetch", (event) => {
  const { request } = event;

  // Les appels API passent toujours par le réseau
  if (request.url.includes("/api/")) {
    event.respondWith(
      fetch(request).catch(() =>
        new Response(JSON.stringify({ error: "Hors ligne" }), {
          headers: { "Content-Type": "application/json" },
        })
      )
    );
    return;
  }

  // Pour tout le reste : cache d'abord, réseau en fallback
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        // Ne pas cacher les réponses non-ok
        if (!response || response.status !== 200) return response;
        // Cloner et mettre en cache
        const clone = response.clone();
        caches.open(CACHE_NAME).then((cache) => cache.put(request, clone));
        return response;
      });
    })
  );
});
