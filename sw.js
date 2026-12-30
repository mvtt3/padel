// Prima la rete, cosi' l'app e' sempre l'ultima versione. Senza rete si apre quella salvata.
const CASSA = "padel-4", BASE = new URL("./", self.location.href).pathname;
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((x) => x !== CASSA).map((x) => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), pagina = e.request.mode === "navigate" && u.pathname === BASE;
  if (e.request.method !== "GET" || u.origin !== location.origin || !(pagina || (u.pathname.startsWith(BASE) && /^(js|css|icone|caratteri|occhio)\/|\.webmanifest$/.test(u.pathname.slice(BASE.length))))) return;
  e.respondWith((async () => {
    const c = await caches.open(CASSA), chiave = pagina ? BASE : e.request, salvata = await c.match(chiave);
    if (salvata && /^(caratteri|occhio)\//.test(u.pathname.slice(BASE.length))) return salvata;
    const rete = fetch(e.request).then((r) => { if (r.ok) c.put(chiave, r.clone()); return r; });
    if (!salvata) return rete;
    return Promise.race([rete.catch(() => salvata), new Promise((ok) => setTimeout(() => ok(salvata), 4000))]);
  })());
});
