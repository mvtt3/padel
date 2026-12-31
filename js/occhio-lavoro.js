// Gira a parte, cosi' il telefono resta fluido: trova il campo e dice dove sono i giocatori. Niente parte verso internet.
import { trovaCampo, proietta, aTerra, buona, regge } from "./campo.js";
let rete = null, ort = null; const N = 416;

function mediana(fogli, W, H) {
  const n = W * H, k = fogli.length, o = new Uint8Array(n * 3), v = new Uint8Array(k);
  for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) {
    for (let j = 0; j < k; j++) { const x = fogli[j][i * 4 + c]; let h = j - 1; while (h >= 0 && v[h] > x) { v[h + 1] = v[h]; h--; } v[h + 1] = x; }
    o[i * 3 + c] = v[k >> 1];
  }
  return o;
}
async function accendi(base) {
  if (rete) return rete;
  ort = await import(new URL("ort.js", base).href); ort = ort.default?.InferenceSession ? ort.default : ort;
  ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = base; ort.env.wasm.proxy = false;
  return (rete = await ort.InferenceSession.create(new URL("giocatori.onnx", base).href, { executionProviders: ["wasm"] }));
}
const GR = []; for (const s of [8, 16, 32]) for (let y = 0; y < N / s; y++) for (let x = 0; x < N / s; x++) GR.push(x, y, s);
// rgba 416x416 -> riquadri delle persone [x0, y0, x1, y1, voto]
async function persone(px, soglia) {
  const f = new Float32Array(3 * N * N); for (let i = 0; i < N * N; i++) { f[i] = px[i * 4 + 2]; f[N * N + i] = px[i * 4 + 1]; f[2 * N * N + i] = px[i * 4]; }
  const r = await rete.run({ [rete.inputNames[0]]: new ort.Tensor("float32", f, [1, 3, N, N]) }), o = r[rete.outputNames[0]].data, b = [];
  for (let i = 0, j = 0; i < GR.length / 3; i++, j += 85) { const s = o[j + 4] * o[j + 5]; if (s < soglia) continue; const q = GR[i * 3 + 2], x = (o[j] + GR[i * 3]) * q, y = (o[j + 1] + GR[i * 3 + 1]) * q, w = Math.exp(o[j + 2]) * q, h = Math.exp(o[j + 3]) * q; b.push([x - w / 2, y - h / 2, x + w / 2, y + h / 2, s]); }
  b.sort((x, y) => y[4] - x[4]); const t = [];
  for (const x of b) if (t.every((y) => { const w = Math.min(x[2], y[2]) - Math.max(x[0], y[0]), h = Math.min(x[3], y[3]) - Math.max(x[1], y[1]); return w <= 0 || h <= 0 || (w * h) / ((x[2] - x[0]) * (x[3] - x[1]) + (y[2] - y[0]) * (y[3] - y[1]) - w * h) < 0.5; })) t.push(x);
  return t;
}
// Il colore della maglia: il petto, senza la testa e le braccia. E quello dei pantaloncini: con due maglie uguali sono loro a dire chi e' chi
const tinta = (px, b, y0, y1, x0, x1) => {
  const w = b[2] - b[0], h = b[3] - b[1], l = [[], [], []];
  for (let y = b[1] + h * y0; y < b[1] + h * y1; y += Math.max(1, h * 0.03)) for (let x = b[0] + w * x0; x < b[0] + w * x1; x += Math.max(1, w * 0.05)) { const i = 4 * (Math.round(y) * N + Math.round(x)); if (i < 0 || i + 2 >= px.length || x < 0 || x >= N) continue; for (let k = 0; k < 3; k++) l[k].push(px[i + k]); }
  return l.map((a) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0);
};
const petto = (px, b) => tinta(px, b, 0.2, 0.45, 0.32, 0.68), gambe = (px, b) => tinta(px, b, 0.5, 0.62, 0.3, 0.7);
const dodici = (c) => (c[0] >> 4) * 256 + (c[1] >> 4) * 16 + (c[2] >> 4), PANTA = 1 << 24; // maglia nei dodici bit bassi, pantaloncini nei dodici sopra: chi legge solo la maglia non si accorge di niente
// Nella striscia oltre la rete finisce anche il busto di chi sta vicino: se un riquadro e' quasi tutto dentro a uno vicino, e' lui, non un avversario
const suo = (q, vicini) => vicini.some((v) => { const w = Math.min(q[2], v[2]) - Math.max(q[0], v[0]), h = Math.min(q[3], v[3]) - Math.max(q[1], v[1]); return w > 0 && h > 0 && w * h > 0.6 * (q[2] - q[0]) * (q[3] - q[1]); });
// Un fotogramma: i due vicini e i due lontani, in decimetri, col colore della maglia. geo = come sono stati ritagliati
async function guarda({ vicino, lontano, geo, cam, W, H }) {
  const trovati = [], vicini = [], metti = (b, px, bb) => {
    const u = (b[0] + b[2]) / 2; let p = aTerra(cam, u, b[3], W, H);
    if (b[3] > H - 4) { const q = aTerra(cam, u, b[1], W, H, 1.75); if (q && q[1] > -0.8 && q[1] < 8 && Math.abs(cam.z - 1.75) > 0.25) p = q; else p = p && [p[0], Math.max(0.3, Math.min(p[1], 2.5))]; }
    if (!p || p[0] < -0.4 || p[0] > 10.4 || p[1] < -0.8 || p[1] > 20.3) return; trovati.push({ x: p[0], y: p[1], s: b[4], u, c: petto(px, bb), g: b[3] > H - 4 ? null : gambe(px, bb), fuori: b[3] > H - 4 });
  };
  for (const b of await persone(vicino, 0.3)) { const k = geo.kv, q = [b[0] / k, b[1] / k, b[2] / k, b[3] / k, b[4]]; const p = aTerra(cam, (q[0] + q[2]) / 2, q[3], W, H); if (q[3] > H - 4 || (p && p[1] < 10)) { vicini.push(q); metti(q, vicino, b); } }
  const L = []; for (const b of await persone(lontano, 0.25)) { const sotto = (b[1] + b[3]) / 2 > geo.meta, y0 = sotto ? geo.meta : 0, x0 = sotto ? geo.x1 : geo.x0; L.push([[b[0] / geo.kl + x0, Math.max(0, b[1] - y0) / geo.kl + geo.y0, b[2] / geo.kl + x0, Math.min(geo.alta, b[3] - y0) / geo.kl + geo.y0, b[4]], b]); }
  const tenuti = []; for (const [q, b] of L) { if (suo(q, vicini) || tenuti.some((t) => Math.abs(t[0] + t[2] - q[0] - q[2]) < 0.5 * (t[2] - t[0] + q[2] - q[0]))) continue; const p = aTerra(cam, (q[0] + q[2]) / 2, q[3], W, H); if (p && p[1] >= 10) { tenuti.push(q); metti(q, lontano, b); } }
  const due = (l) => l.sort((a, b) => b.s - a.s).slice(0, 2);
  return [...due(trovati.filter((p) => p.y < 10)), ...due(trovati.filter((p) => p.y >= 10))].map((p) => [Math.round(Math.max(0, Math.min(10, p.x)) * 10), Math.round(Math.max(0, Math.min(20, p.y)) * 10), dodici(p.c) + (p.g ? PANTA + dodici(p.g) * 4096 : 0)]);
}
// La foto per dire chi gioca: dove sono i quattro giocatori e che colore hanno addosso. In percento, cosi' vale a ogni misura
async function foto({ vicino, lontano, geo, cam, W, H, kv }) {
  const T = [], vicini = [], metti = (q, px, b, dietro) => T.push({ x0: q[0] / W, y0: q[1] / H, x1: q[2] / W, y1: q[3] / H, dietro, s: b[4], c: petto(px, b) });
  if (!cam) { // senza le righe si prendono i due piu' grandi, che sono dalla parte del telefono
    const l = (await persone(vicino, 0.35)).map((b) => [[b[0] / kv, b[1] / kv, b[2] / kv, b[3] / kv], b]).sort((a, b) => b[0][3] - b[0][1] - (a[0][3] - a[0][1])), alto = l[0] ? l[0][0][3] - l[0][0][1] : 0;
    for (const [q, b] of l.slice(0, 2)) if (alto > H * 0.16 && q[3] - q[1] > alto * 0.45) metti(q, vicino, b, false);
    return T;
  }
  const y = (q) => aTerra(cam, (q[0] + q[2]) / 2, q[3], W, H), dentro = (p, a, b) => p && p[0] > -0.5 && p[0] < 10.5 && p[1] >= a && p[1] < b;
  const V = [], z = geo.kv; for (const b of await persone(vicino, 0.2)) { const q = [b[0] / z, b[1] / z, b[2] / z, b[3] / z]; if (b[4] >= 0.3 && (q[3] > H - 4 || dentro(y(q), -1, 10))) { vicini.push(q); metti(q, vicino, b, false); } else V.push([q, b]); }
  // Oltre la rete ci sono anche gli spettatori dietro il vetro, e la rete copre i piedi di chi gioca: si danno tutti, col punto a terra. Chi gioca lo decide occhio.js guardando chi si muove
  const F = [], doppio = (q) => F.find(({ q: t }) => Math.abs(t[0] + t[2] - q[0] - q[2]) < 0.5 * (t[2] - t[0] + q[2] - q[0]));
  for (const b of await persone(lontano, 0.25)) { const sotto = (b[1] + b[3]) / 2 > geo.meta, y0 = sotto ? geo.meta : 0, x0 = sotto ? geo.x1 : geo.x0, q = [b[0] / geo.kl + x0, Math.max(0, b[1] - y0) / geo.kl + geo.y0, b[2] / geo.kl + x0, Math.min(geo.alta, b[3] - y0) / geo.kl + geo.y0]; if (!suo(q, vicini) && !doppio(q)) F.push({ q, px: lontano, b }); }
  for (const [q, b] of V) { if (suo(q, vicini)) continue; const d = doppio(q); if (!d) F.push({ q, px: vicino, b }); else if (q[3] > d.q[3]) d.q = [d.q[0], d.q[1], d.q[2], q[3]]; }
  const forse = F.map(({ q, px, b }) => ({ q, px, b, p: y(q) })).filter(({ p }) => p && p[0] > -1.2 && p[0] < 11.2 && p[1] >= 10 && p[1] < 24.5).map(({ q, px, b, p }) => ({ x0: q[0] / W, y0: q[1] / H, x1: q[2] / W, y1: q[3] / H, dietro: true, s: b[4], c: petto(px, b), p }));
  return [...T.sort((a, b) => b.s - a.s).slice(0, 2).sort((a, b) => a.x0 - b.x0), ...forse];
}
self.onmessage = async ({ data: d }) => {
  try {
    if (d.op === "campo") { const fogli = d.fogli.map((x) => new Uint8ClampedArray(x)), v = mediana(fogli, d.W, d.H), cam = trovaCampo(v, d.W, d.H), k = fogli.length; let parti = null;
      // se qualcuno ha urtato il telefono, tutto insieme le righe sono sdoppiate: si guarda un terzo di video alla volta
      if (k >= 12 && fogli.length) { const terzi = [0, 1, 2].map((i) => mediana(fogli.slice(Math.floor((i * k) / 3), Math.ceil(((i + 1) * k) / 3) + (i < 2 ? 1 : 0)), d.W, d.H)); if (!cam || !buona(cam) || terzi.some((x) => !regge(cam, x, d.W, d.H))) { parti = terzi.map((x) => { const c = trovaCampo(x, d.W, d.H); return c && buona(c) ? c : null; }); if (!parti.some(Boolean)) parti = null; } }
      // quanta luce c'e' nella parte bassa, dove sta il campo
      let luce = 0, n = 0; for (let i = Math.floor(d.W * d.H * 0.4) * 3; i < v.length; i += 97) { luce += v[i]; n++; }
      return self.postMessage({ id: d.id, cam, parti, luce: Math.round(luce / n) }); }
    if (d.op === "accendi") { await accendi(d.base); return self.postMessage({ id: d.id, ok: true }); }
    if (d.op === "foto") return self.postMessage({ id: d.id, chi: await foto({ ...d, vicino: new Uint8ClampedArray(d.vicino), lontano: d.lontano && new Uint8ClampedArray(d.lontano) }) });
    if (d.op === "guarda") return self.postMessage({ id: d.id, chi: await guarda({ ...d, vicino: new Uint8ClampedArray(d.vicino), lontano: new Uint8ClampedArray(d.lontano) }) });
  } catch (x) { self.postMessage({ id: d.id, errore: String(x?.message || x) }); }
};
