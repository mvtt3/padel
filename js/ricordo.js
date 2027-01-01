// Le cose piccole da non perdere: chi sei su questo telefono, quello che deve ancora partire, le impostazioni.
// localStorage scrive su disco con calma, anche dopo un minuto: se nel frattempo l'app si chiude, quello che si e' scelto sparisce.
// Qui si scrive anche in IndexedDB, che arriva subito su disco, e quando l'app riparte vale quello.
const CHIAVI = ["padel-chiave", "padel-coda", "padel-suoni", "padel-vibra", "padel-animazioni", "padel-tema", "padel-novita", "padel-installa", "padel-consigli", "padel-video", "padel-registrate", "padel-reg-visto", "padel-mese", "padel-stime-visto"];
const qui = { leggi(k) { try { return localStorage.getItem(k); } catch { return null; } }, scrivi(k, v) { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v); return true; } catch { return false; } } };
let base = null; const toccate = new Set();
const apri = () => (base ??= new Promise((ok) => {
  try { const r = indexedDB.open("padel-ricordo", 1); r.onupgradeneeded = () => r.result.createObjectStore("x"); r.onsuccess = () => { r.result.onversionchange = () => { r.result.close(); base = null; }; ok(r.result); }; r.onerror = r.onblocked = () => ok(null); } catch { ok(null); }
}));
async function incidi(coppie) { const db = await apri(); if (!db) return false; try { const t = db.transaction("x", "readwrite"), s = t.objectStore("x"); for (const [k, v] of coppie) s.put(v ?? null, k); t.commit?.(); return await new Promise((ok) => { t.oncomplete = () => ok(true); t.onerror = t.onabort = () => ok(false); }); } catch { base = null; return false; } }
export const leggi = (k) => qui.leggi(k);
export function scrivi(k, v) { toccate.add(k); const si = qui.scrivi(k, v); return Promise.all([si, incidi([[k, v]])]).then((r) => r.some(Boolean)); }
export const togli = (k) => scrivi(k, null);
const attesa = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);
// Pronto quando le due copie sono d'accordo. Chi non ha ancora un'identita' aspetta di piu': farne una nuova vorrebbe dire perdere la vecchia
export const pronto = (async () => {
  if (!globalThis.indexedDB || !globalThis.localStorage) return false;
  const l = await attesa((async () => { const db = await apri(); if (!db) return null; return new Promise((ok) => { try { const s = db.transaction("x").objectStore("x"), v = {}; let n = CHIAVI.length; for (const k of CHIAVI) { const r = s.get(k); r.onsuccess = () => { v[k] = r.result; if (!--n) ok(v); }; r.onerror = () => ok(null); } } catch { ok(null); } }); })(), qui.leggi("padel-chiave") ? 1500 : 6000);
  if (!l) return false; const mancano = [];
  for (const k of CHIAVI) { if (toccate.has(k)) continue; const v = qui.leggi(k); if (l[k] === undefined) { if (v != null) mancano.push([k, v]); } else if (l[k] !== v) qui.scrivi(k, l[k]); }
  if (mancano.length) await attesa(incidi(mancano), 1500); return true;
})();
