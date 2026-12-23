// Offline: najpierw pamięć podręczna, w tle pobierana jest świeża wersja.
const CACHE = 'gym-v33';
const EX = 'pullup-over incline-db seated-row ohp-machine lateral-db incline-curl triceps-rope pullup-neutral bench chest-row dips hammer-curl reverse-fly triceps-oh lateral-cable leg-press hip-thrust leg-curl calf-raise leg-ext dead-bug cable-crunch vac-pushup vac-lunge vac-row vac-bridge vac-plank rdl split-squat abductor lat-pulldown goblet back-ext'.split(' ');
const ASSETS = ['./', 'styles.css', 'app.js', 'badges.js', 'splash.js', 'party.js', 'food.js', 'recipes.js', 'sfx/set.mp3', 'sfx/exercise.mp3', 'sfx/neon.mp3', 'sfx/badge.mp3', 'sfx/workout.mp3', 'sfx/voice/lustro.mp3', 'sfx/voice/hantle.mp3', 'sfx/voice/drazek.mp3', 'sfx/voice/koszulki.mp3', 'sfx/voice/kanapa.mp3', 'sfx/voice/grawitacja.mp3', 'sfx/voice/sloiki.mp3', 'sfx/voice/maszyna.mp3', 'sfx/voice/trening1.mp3', 'sfx/voice/trening2.mp3', 'sfx/voice/odznaka1.mp3', 'sfx/voice/odznaka2.mp3', 'vendor/three.module.min.js', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png', 'favicon.svg', 'favicon-32.png',
  'fonts/nunito-latin-wght-normal.woff2', 'fonts/nunito-latin-ext-wght-normal.woff2',
  ...EX.flatMap((id) => [`img/${id}-0.jpg`, `img/${id}-1.jpg`])];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.includes('/api/') || url.pathname.includes('/start') || url.pathname.includes('/video/') || e.request.headers.has('range')) return;
  e.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const key = e.request.mode === 'navigate' ? './' : e.request;
      const cached = await cache.match(key);
      const fresh = fetch(e.request).then((res) => {
        if (res.ok) cache.put(key, res.clone());
        return res;
      }).catch(() => cached);
      return cached || fresh;
    })
  );
});
