// Service worker for the admin app (registered in production only, see components/PwaRegister.tsx).
// - Pages are always loaded from the network (they show live stock, sales and prices).
//   When the network is down, a small "You're offline" page is shown instead.
// - Next.js build files (/_next/static/, content-hashed) are cached so the app opens fast.
// Bump VERSION to drop old caches.
const VERSION = "v1";
const STATIC_CACHE = `admin-static-${VERSION}`;

const OFFLINE_HTML = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Offline</title>
<style>body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f3f4f6;font-family:system-ui,sans-serif;color:#111827}
.card{max-width:22rem;margin:1rem;padding:2rem;background:#fff;border-radius:1rem;box-shadow:0 1px 3px rgba(0,0,0,.1);text-align:center}
h1{font-size:1.25rem;margin:.5rem 0}p{color:#4b5563;margin:.25rem 0}button{margin-top:1.25rem;padding:.6rem 1.4rem;border:0;border-radius:.5rem;background:#4f46e5;color:#fff;font-weight:600;cursor:pointer}</style>
</head><body><div class="card"><div style="font-size:2.5rem">📡</div>
<h1>You're offline</h1><p>Check your internet connection and try again.</p>
<h1 lang="hi">आप ऑफ़लाइन हैं</h1><p lang="hi">अपना इंटरनेट कनेक्शन जाँचें और फिर से कोशिश करें।</p>
<button onclick="location.reload()">Try again / फिर कोशिश करें</button></div>
<script>addEventListener("online",()=>location.reload())</script></body></html>`;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((k) => k.startsWith("admin-") && k !== STATIC_CACHE).map((k) => caches.delete(k)));
      await self.clients.claim();
    })(),
  );
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // server actions, logins, uploads: never touched
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.mode === "navigate") {
    event.respondWith(
      fetch(request).catch(
        () => new Response(OFFLINE_HTML, { status: 503, headers: { "Content-Type": "text/html; charset=utf-8" } }),
      ),
    );
    return;
  }

  if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(
      (async () => {
        const cache = await caches.open(STATIC_CACHE);
        const cached = await cache.match(request);
        if (cached) return cached;
        const response = await fetch(request);
        if (response.ok) cache.put(request, response.clone());
        return response;
      })(),
    );
  }
});
