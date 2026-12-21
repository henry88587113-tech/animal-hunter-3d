// 🐾 AI 동물 헌터 3D — 최소 서비스 워커 (PWA 앱 설치 + 앱 껍데기 오프라인 캐시 · network-first)
// · GitHub Pages 하위 경로(/animal-hunter-3d/)에서도 스코프가 정확히 맞도록 모든 경로를 상대 경로로 씁니다.
// · HTML·CSS·JS(앱 껍데기)는 항상 네트워크 우선(no-cache 재검증) → 오프라인일 때만 캐시 사용.
// · 나머지 요청은 서비스 워커가 가로채지 않습니다 (항상 최신·원래 성능 그대로).
const VERSION = 'animalhunter3d-v4-2026-12-21-ctrl1';
const V = '20261221-ctrl1';
const CORE = [
  './',
  './index.html',
  `./css/style.css?v=${V}`,
  './manifest.webmanifest',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './js/vendor/xlsx.full.min.js',
  './js/vendor/three.module.min.js',
  `./js/app.js?v=${V}`,
  `./js/core/i18n.js?v=${V}`,
  `./js/core/ui.js?v=${V}`,
  `./js/core/sfx.js?v=${V}`,
  `./js/core/pwa.js?v=${V}`,
  `./js/core/tts.js?v=${V}`,
  `./js/core/neural-tts.js?v=${V}`,
  `./js/core/store.js?v=${V}`,
  `./js/core/excel.js?v=${V}`,
  `./js/core/voice.js?v=${V}`,
  `./js/core/action-queue.js?v=${V}`,
  `./js/core/control-mode.js?v=${V}`,
  `./js/core/error-reporter.js?v=${V}`,
  `./js/core/webgl-fallback.js?v=${V}`,
  `./js/data/i18n-dict.js?v=${V}`,
  `./js/data/animals.js?v=${V}`,
  `./js/three/engine.js?v=${V}`,
  `./js/three/avatar.js?v=${V}`,
  `./js/three/animals3d.js?v=${V}`,
  `./js/three/forest3d.js?v=${V}`,
  `./js/screens/common.js?v=${V}`,
  `./js/screens/home.js?v=${V}`,
  `./js/screens/play.js?v=${V}`,
  `./js/screens/dex.js?v=${V}`,
  `./js/screens/history.js?v=${V}`,
  `./js/screens/admin.js?v=${V}`,
];
const CORE_PATHS = new Set(CORE.map((p) => new URL(p, self.location.href).pathname));
const SCOPE_PATH = new URL('./', self.location.href).pathname;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSION)
      .then((cache) => Promise.all(CORE.map((u) => cache.add(new Request(u, { cache: 'reload' })).catch(() => {}))))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  const isNav = req.mode === 'navigate' && url.pathname.startsWith(SCOPE_PATH);
  const isAppCode = url.pathname.startsWith(SCOPE_PATH + 'js/') || url.pathname.startsWith(SCOPE_PATH + 'css/');
  const isCore = isNav || CORE_PATHS.has(url.pathname) || isAppCode;
  if (!isCore) return; // 나머지(이미지 등)는 서비스 워커가 가로채지 않습니다 (항상 최신·원래 성능 그대로)
  event.respondWith(
    // HTML·CSS·JS는 항상 네트워크 우선 → 최신 배포 반영, 오프라인일 때만 캐시 폴백
    fetch(req, CORE_PATHS.has(url.pathname) || isNav ? { cache: 'no-cache' } : undefined).then((res) => {
      if (res && res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)).catch(() => {}); }
      return res;
    }).catch(() => caches.match(req)
      .then((hit) => hit || caches.match(req, { ignoreSearch: true }))
      .then((hit) => hit || (isNav ? caches.match('./index.html') : undefined)))
  );
});
