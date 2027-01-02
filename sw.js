// Prefijo propio: al actualizar solo se borran las cachés de ESTA app.
// Otras PWA del mismo dominio (marceoviedo1980.github.io) no se tocan.
const CACHE_PREFIX = 'farmacheck-lp-';
const CACHE = CACHE_PREFIX + 'v125-online-only';
const LEGACY = /^farmacia-v\d+$/; // nombres antiguos de esta misma app

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Sin conexión a internet</title>
  <style>
    body {
      margin: 0;
      min-height: 100vh;
      display: grid;
      place-items: center;
      padding: 20px;
      background: #f2f3f4;
      color: #1c2833;
      font-family: system-ui, 'Segoe UI', Arial, sans-serif;
      box-sizing: border-box;
    }
    .card {
      max-width: 420px;
      width: 100%;
      padding: 28px 24px;
      background: #ffffff;
      border: 1px solid #d5dbdb;
      border-radius: 12px;
      box-shadow: 0 2px 12px rgba(0, 0, 0, 0.12);
      text-align: center;
    }
    h1 { margin: 0 0 10px; font-size: 21px; color: #1a5276; }
    p { margin: 0 0 18px; color: #717d7e; font-size: 15px; line-height: 1.5; }
    button {
      padding: 12px 22px;
      border: 0;
      border-radius: 10px;
      background: #1a5276;
      color: #ffffff;
      font-size: 15px;
      font-weight: 600;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <main class="card">
    <h1>Sin conexión a internet</h1>
    <p>Esta aplicación requiere conexión a internet para funcionar. Conéctate a una red e inténtalo nuevamente.</p>
    <button type="button" onclick="location.reload()">Reintentar</button>
  </main>
</body>
</html>`;

self.addEventListener('install', () => {
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith(CACHE_PREFIX) || LEGACY.test(k))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (e.request.mode === 'navigate') {
    e.respondWith(
      fetch(e.request.url, { cache: 'no-store' }).catch(
        () =>
          new Response(OFFLINE_HTML, {
            status: 503,
            statusText: 'Service Unavailable',
            headers: { 'Content-Type': 'text/html; charset=utf-8' }
          })
      )
    );
    return;
  }

  e.respondWith(
    fetch(e.request.url, { cache: 'no-store' }).catch(() => Response.error())
  );
});
