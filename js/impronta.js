// L'impronta di un video: serve a riconoscere lo stesso video caricato due volte, anche con un altro nome o passato da WhatsApp
const esa = (b) => [...new Uint8Array(b)].map((x) => x.toString(16).padStart(2, "0")).join("");
// tre fotogrammi ridotti a 9x8 grigi: per ogni punto, se quello accanto e' piu' chiaro. 16 cifre a fotogramma
function occhiata(v) { const c = Object.assign(document.createElement("canvas"), { width: 9, height: 8 }), g = c.getContext("2d", { willReadFrequently: true }); g.imageSmoothingQuality = "high"; g.drawImage(v, 0, 0, 9, 8); const d = g.getImageData(0, 0, 9, 8).data, l = (i) => d[i * 4] * 3 + d[i * 4 + 1] * 6 + d[i * 4 + 2]; let s = ""; for (let y = 0; y < 8; y++) { let n = 0; for (let x = 0; x < 8; x++) n = n * 2 + (l(y * 9 + x) < l(y * 9 + x + 1) ? 1 : 0); s += n.toString(16).padStart(2, "0"); } return s; }
export async function impronta(p) {
  const f = p.file, n = Math.min(65536, f.size), pezzi = [0, Math.floor(f.size / 2), Math.max(0, f.size - n)].map((a) => f.slice(a, a + n)), o = { v: [] };
  try { const b = await new Blob([...pezzi, String(f.size)]).arrayBuffer(); if (globalThis.crypto?.subtle) o.h = esa(await crypto.subtle.digest("SHA-256", b)).slice(0, 24); } catch {}
  for (const k of [0.21, 0.5, 0.79]) { await p.vai(p.durata * k); o.v.push(occhiata(p.v)); }
  return o;
}
const diversi = (a, b) => { let n = 0; for (let i = 0; i < 16; i += 2) for (let x = parseInt(a.slice(i, i + 2), 16) ^ parseInt(b.slice(i, i + 2), 16); x; x &= x - 1) n++; return n; };
// Di sicuro un altro video, anche se dura uguale. Nel dubbio dice di no: lo stesso video passato da WhatsApp o dall'iPhone cambia un po'. Due video a caso si staccano di circa 96
export const altroVideo = (a, b) => a?.firma?.v?.length === 3 && b?.firma?.v?.length === 3 && !(a.firma.h && a.firma.h === b.firma.h) && a.firma.v.reduce((n, x, i) => n + diversi(x, b.firma.v[i]), 0) > 62;
// a e b: { durata, firma }
export function stessoVideo(a, b) {
  if (!a?.firma || !b?.firma) return !!a?.w && a.w === b?.w && a.h === b.h && a.durata > 60 && Math.abs(a.durata - b.durata) < 0.02; if (a.firma.h && a.firma.h === b.firma.h) return true;
  if (Math.abs(a.durata - b.durata) > 1.2 || a.firma.v.length !== 3 || b.firma.v.length !== 3) return false;
  return a.firma.v.reduce((n, x, i) => n + diversi(x, b.firma.v[i]), 0) <= 24;
}
