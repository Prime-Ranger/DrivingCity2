importScripts('https://jsdelivr.net');

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));

self.addEventListener('fetch', (event) => {
  if (!event.request.url.endsWith('.br')) return;
  event.respondWith((async () => {
    const res = await fetch(event.request);
    const buf = new Uint8Array(await res.arrayBuffer());
    const brotli = await brotliDecWasm;
    const out = brotli.decompress(buf);
    const type = event.request.url.endsWith('.js.br') ? 'application/javascript'
               : event.request.url.endsWith('.wasm.br') ? 'application/wasm'
               : 'application/octet-stream';
    return new Response(out, { headers: { 'Content-Type': type } });
  })());
});
