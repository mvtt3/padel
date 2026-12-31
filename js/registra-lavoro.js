// Scrive la registrazione nel telefono, un pezzo alla volta, senza toccare la schermata. Alla fine la rende un video normale.
import { raddrizza } from "./nastro.js";
let h = null, p = 0, n = 0, coda = Promise.resolve();
const cartella = async () => (await navigator.storage.getDirectory()).getDirectoryHandle("registra", { create: true });
const prendi = async (nome) => (await (await cartella()).getFileHandle(nome, { create: true })).createSyncAccessHandle();
function sistema(x) { const r = raddrizza((da, q) => { const b = new Uint8Array(q); return b.subarray(0, x.read(b, { at: da })); }, (da, b) => { if (x.write(b, { at: da }) < b.length) throw new Error("spazio"); }, x.getSize()); if (r) { x.truncate(r.misura); x.flush(); } return r; }
const FAI = {
  async apri({ nome }) { h = await prendi(nome); h.truncate(0); p = n = 0; },
  async pezzo({ blob }) { if (!h) return; const b = new Uint8Array(await blob.arrayBuffer()); if (h.write(b, { at: p }) < b.length) throw new Error("spazio"); p += b.length; if (++n % 4 === 0) h.flush(); return { scritti: p }; },
  async chiudi() { if (!h) return null; const x = h; h = null; try { x.truncate(p); x.flush(); return sistema(x); } finally { x.close(); } },
  async recupera({ nome }) { const x = await prendi(nome); try { return sistema(x); } finally { x.close(); } },
};
self.onmessage = ({ data }) => { coda = coda.then(() => FAI[data.op](data)).then((esito) => self.postMessage({ id: data.id, esito: esito ?? null }), (x) => self.postMessage({ id: data.id, errore: String(x?.name === "QuotaExceededError" ? "spazio" : x?.message || x) })); };
