// CapyLearn: funciona sin conexión.
// - Archivos propios (app y ejercicios): primero se pide a internet (así los cambios llegan solos) y, si no hay conexión, se usa la copia guardada.
// - Solo se borran cachés propios (prefijo capylearn-): otras apps del mismo sitio no se tocan.
// - Si cambias este archivo o la estructura de la app, sube el número de CACHE para limpiar copias viejas.
const CACHE = 'capylearn-v2';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/helpers.js', 'js/app.js', 'content/manifest.js',
  'manifest.webmanifest', 'favicon.ico', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/nunito-400.ttf', 'fonts/nunito-600.ttf', 'fonts/nunito-800.ttf'];

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    // Contenido: cada archivo por separado; si uno falla, no se cae todo.
    let files = [];
    try {
      importScripts('content/manifest.js');
      const M = self.CAPY_MANIFEST.idiomas;
      Object.keys(M).forEach(l => { files.push('content/' + l + '/placement.js'); M[l].niveles.forEach(n => files.push('content/' + l + '/' + n.toLowerCase() + '.js')); });
    } catch (err) {}
    await Promise.allSettled(files.map(u => c.add(new Request(u, { cache: 'reload' }))));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', e => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k.startsWith('capylearn-') && k !== CACHE).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return; // otros orígenes: las maneja el navegador
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    try {
      const res = await fetch(req, { cache: 'no-cache' });
      if (res.ok) c.put(req, res.clone());
      return res;
    } catch (err) {
      const hit = await c.match(req, { ignoreSearch: true });
      if (hit) return hit;
      if (req.mode === 'navigate') { const idx = await c.match('index.html'); if (idx) return idx; }
      return new Response('Sin conexión', { status: 503, statusText: 'Sin conexión' });
    }
  })());
});
