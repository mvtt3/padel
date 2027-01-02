// Prima la rete, cosi' l'app e' sempre l'ultima versione. Senza rete si apre quella salvata.
const CASSA = "padel-5", BASE = new URL("./", self.location.href).pathname;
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

// ---------- le notifiche ----------
const SERVER = "https://mhndlcqzxsfecxdducbn.supabase.co/functions/v1/padel";
self.addEventListener("push", (e) => {
  let m = {}; try { m = e.data.json(); } catch {}
  e.waitUntil(self.registration.showNotification(m.t || "PitchEye Padel", { body: m.b || "", icon: BASE + "icone/icona-192.png", badge: BASE + "icone/badge-96.png", tag: m.k, renotify: !!m.k, data: { u: m.u || "", a: m.a || "" }, actions: m.a ? [{ action: "si", title: "Partecipo" }, { action: "no", title: "Non partecipo" }] : [] }));
});
const chiave = () => new Promise((ok) => { try { const r = indexedDB.open("padel-ricordo", 1); r.onupgradeneeded = () => r.transaction.abort(); r.onerror = () => ok(null); r.onsuccess = () => { try { const g = r.result.transaction("x").objectStore("x").get("padel-chiave"); g.onsuccess = () => { let k = null; try { k = JSON.parse(g.result); } catch {} r.result.close(); ok(k); }; g.onerror = () => ok(null); } catch { ok(null); } }; } catch { ok(null); } });
async function apri(u) { const l = await self.clients.matchAll({ type: "window", includeUncontrolled: true }), c = l.find((x) => x.url.startsWith(self.registration.scope)); if (c) { await c.focus().catch(() => {}); c.postMessage({ vai: u }); return; } await self.clients.openWindow(self.registration.scope + u); }
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const { u, a } = e.notification.data || {};
  e.waitUntil((async () => {
    if (!a || !["si", "no"].includes(e.action)) return apri(u || "#home");
    const k = await chiave(); if (!k) return apri(u);
    const r = await fetch(SERVER, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ op: "dico", chiave: k, id: a, risposta: e.action }) }).catch(() => null);
    if (!r?.ok) return apri(u);
    await self.registration.showNotification(e.action === "si" ? "Partecipazione confermata" : "Assenza registrata", { body: "Puoi modificare la risposta dall'app", icon: BASE + "icone/icona-192.png", badge: BASE + "icone/badge-96.png", tag: `u-${a}`, data: { u } });
  })());
});
