const CACHE_VERSION = 'wedding-features-106';
const CACHE_NAME = `wedding-pwa-${CACHE_VERSION}`;

const CORE_PRECACHE_URLS = [
  './',
  './index.html',
  './manifest.webmanifest',
  `./assets/css/app.css?v=${CACHE_VERSION}`,
  `./assets/js/app.js?v=${CACHE_VERSION}`,
  `./assets/js/content-core.js?v=${CACHE_VERSION}`,
  `./assets/js/calendar.js?v=${CACHE_VERSION}`,
  `./assets/js/dom.js?v=${CACHE_VERSION}`,
  `./assets/js/ui-shell.js?v=${CACHE_VERSION}`,
  `./assets/js/shell-effects.js?v=${CACHE_VERSION}`,
  `./assets/js/invitation-card.js?v=${CACHE_VERSION}`,
  `./assets/js/invitation-ui.js?v=${CACHE_VERSION}`,
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/venue-map.png',
  './assets/fonts/Paperlogy-7Bold.woff2',
  './assets/fonts/SUITE-Regular.woff2',
  './data/guest-site.json'
];

// Archive-only travel guides (dest-deep-guides.js, deep-guide-*.js) for the 30 hidden non-Cebu trips are
// not warmed; the cache-first fetch handler stores them the first time the archive is opened.
const PLANNER_PRECACHE_URLS = [
  `./assets/css/planner.css?v=${CACHE_VERSION}`,
  `./assets/css/travel.css?v=${CACHE_VERSION}`,
  './assets/fonts/SUITE-SemiBold.woff2',
  './assets/fonts/SUITE-Bold.woff2',
  `./assets/js/content.js?v=${CACHE_VERSION}`,
  `./assets/js/travel.js?v=${CACHE_VERSION}`,
  `./assets/js/bgm.js?v=${CACHE_VERSION}`,
  `./assets/js/story-album-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/photo-viewer.js?v=${CACHE_VERSION}`,
  `./assets/js/invitation-card-export.js?v=${CACHE_VERSION}`,
  `./assets/js/invitation-tools-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/preferences.js?v=${CACHE_VERSION}`,
  `./assets/js/storage.js?v=${CACHE_VERSION}`,
  `./assets/js/ledger.js?v=${CACHE_VERSION}`,
  `./assets/js/planning.js?v=${CACHE_VERSION}`,
  `./assets/js/home-dashboard-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/manager-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/studio-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/attire-data.js?v=${CACHE_VERSION}`,
  `./assets/js/attire-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/travel-filters.js?v=${CACHE_VERSION}`,
  `./assets/js/youtube-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/travel-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/travel-tools-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/guide-print.js?v=${CACHE_VERSION}`,
  `./assets/js/bohol-direct-data.js?v=${CACHE_VERSION}`,
  `./assets/js/bohol-direct-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/cebu-guide-data.js?v=${CACHE_VERSION}`,
  `./assets/js/cebu-guide.js?v=${CACHE_VERSION}`,
  `./assets/js/ceremony-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/guest-ledger-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/gift-ledger-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/wedding-day-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/prenatal-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/planning-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/life-planning-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/editor-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/charts.js?v=${CACHE_VERSION}`,
  `./assets/js/search-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/sync-code.js?v=${CACHE_VERSION}`,
  `./assets/js/couple-sync-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/field-ops-ui.js?v=${CACHE_VERSION}`,
  `./assets/js/qrcode.js?v=${CACHE_VERSION}`,
  './data/planner-site.json',
  './data/studios.json',
  './assets/luna-makeup-map.jpg'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => Promise.allSettled(CORE_PRECACHE_URLS.map(url => cache.add(url))))
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys
          .filter(key => key.startsWith('wedding-pwa-') && key !== CACHE_NAME)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', event => {
  const type = event.data?.type;
  if (type === 'SKIP_WAITING') {
    self.skipWaiting();
    return;
  }
  if (type === 'WARM_PLANNER_CACHE') {
    event.waitUntil(
      caches.open(CACHE_NAME).then(async cache => {
        const queue = [...PLANNER_PRECACHE_URLS];
        const worker = async () => {
          while (queue.length) {
            const url = queue.shift();
            if (!url) break;
            const hit = await cache.match(url);
            if (!hit) await cache.add(url).catch(() => {});
          }
        };
        await Promise.all(Array.from({ length: 6 }, worker));
      })
    );
  }
});

function isNetworkFirstRequest(request, url) {
  if (request.mode === 'navigate') return true;
  const p = url.pathname;
  return p.endsWith('/') || p.endsWith('/index.html') || p.endsWith('/manifest.webmanifest') || p.includes('/data/');
}

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || request.headers.has('range')) return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.endsWith('/sw.js')) return;

  if (isNetworkFirstRequest(request, url)) {
    event.respondWith(
      fetch(request)
        .then(response => {
          if (response && response.ok && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then(cache => cache.put(request, copy)).catch(() => {});
          }
          return response;
        })
        .catch(async () => {
          const cache = await caches.open(CACHE_NAME);
          const direct = await cache.match(request, { ignoreSearch: request.mode === 'navigate' });
          if (direct) return direct;
          if (request.mode === 'navigate') {
            return (await cache.match('./index.html')) || (await cache.match('./'));
          }
          return new Response('', { status: 503, statusText: 'Offline' });
        })
    );
    return;
  }

  event.respondWith(
    caches.open(CACHE_NAME).then(async cache => {
      const cached = await cache.match(request);
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response && response.ok && response.type === 'basic') {
          cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        return new Response('', { status: 503, statusText: 'Offline' });
      }
    })
  );
});
