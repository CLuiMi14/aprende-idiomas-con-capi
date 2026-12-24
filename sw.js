// CapyLearn: funciona sin conexión.
// - Archivos propios (app y ejercicios): se pide a internet (así los cambios llegan solos) pero solo se espera 3 s; si no hay conexión o es muy lenta, se usa la copia guardada.
// - Autorreparación: cada vez que la app abre con internet, se revisa que estén todos los archivos guardados y se vuelven a bajar los que falten.
// - Solo se borran cachés propios (prefijo capylearn-): otras apps del mismo sitio no se tocan.
// - Si cambias este archivo o la estructura de la app, sube el número de CACHE para limpiar copias viejas.
const CACHE = 'capylearn-v11';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/helpers.js', 'js/app.js', 'guardar.js', 'mantenimiento.js','actualizacion.js','luilab-firma.js', 'mant-config.js', 'content/manifest.js',
  'manifest.webmanifest', 'favicon.ico', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/apple-touch-icon.png',
  'fonts/nunito-400.ttf', 'fonts/nunito-600.ttf', 'fonts/nunito-800.ttf'];

let CONTENT = [];
try {
  importScripts('content/manifest.js');
  const M = self.CAPY_MANIFEST.idiomas;
  Object.keys(M).forEach(l => { CONTENT.push('content/' + l + '/placement.js'); M[l].niveles.forEach(n => CONTENT.push('content/' + l + '/' + n.toLowerCase() + '.js')); });
} catch (err) {}

// Baja de nuevo lo que falte en el caché (si el navegador lo borró o una descarga falló).
async function ensure() {
  const c = await caches.open(CACHE);
  const falta = [];
  for (const u of SHELL.concat(CONTENT)) if (!(await c.match(u))) falta.push(u);
  await Promise.allSettled(falta.map(u => c.add(new Request(u, { cache: 'reload' }))));
}

let lenta = false; // true si la última espera a internet se agotó: las siguientes esperan poco
const OFFLINE_HTML = '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><body style="font-family:sans-serif;background:#fff8ee;color:#333;padding:32px;text-align:center"><h2>🌿 CapyLearn</h2><p>Aún no se guardó todo en este teléfono.</p><p>Abre la app <b>una vez con internet</b> y espera unos segundos: después funcionará sin conexión.</p>';

self.addEventListener('install', e => {
  e.waitUntil((async () => {
    const c = await caches.open(CACHE);
    await c.addAll(SHELL.map(u => new Request(u, { cache: 'reload' })));
    // Contenido: cada archivo por separado; si uno falla, no se cae todo (ensure() lo repara después).
    await Promise.allSettled(CONTENT.map(u => c.add(new Request(u, { cache: 'reload' }))));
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
    const hit = await c.match(req, { ignoreSearch: true });
    const net = fetch(req, { cache: 'no-cache' }).then(res => { lenta = false; if (res.ok) c.put(req, res.clone()); return res; });
    if (req.mode === 'navigate') e.waitUntil(net.then(() => ensure()).catch(() => {}));
    try {
      if (!hit) return await net;
      // Con copia guardada: espera a internet solo 3 s (evita quedarse pegado con Wi-Fi sin datos).
      return await Promise.race([net, new Promise(ok => setTimeout(() => { lenta = true; ok(hit); }, lenta ? 400 : 3000))]);
    } catch (err) {
      if (hit) return hit;
      if (req.mode === 'navigate') { const idx = await c.match('index.html'); if (idx) return idx; return new Response(OFFLINE_HTML, { status: 503, headers: { 'content-type': 'text/html; charset=utf-8' } }); }
      return new Response('Sin conexión', { status: 503, statusText: 'Sin conexión' });
    }
  })());
});
// Aviso de actualización: permite activar de inmediato una versión nueva que esté esperando.
self.addEventListener('message',e=>{if(e.data&&e.data.type==='SKIP_WAITING')self.skipWaiting()});
