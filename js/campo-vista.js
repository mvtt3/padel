// Il campo disegnato: dall'alto con le zone calde, oppure in 3D con le colonne. Solo SVG fermo, leggero anche sui telefoni economici.
import { e, icona, sti } from "./ui.js";
import { ZONE } from "./mappe.js";

const CREMA = "#fffaf0", LIME = "#c6e01e", OK = "#3fbf6f", NO = "#e5484d", MEZZO = "#f0b429";
export const caldo = (k) => { const S = [[0, [92, 112, 0]], [0.35, [160, 190, 10]], [0.7, [226, 240, 70]], [1, [255, 250, 200]]]; let i = 1; while (i < S.length - 1 && k > S[i][0]) i++; const [a, A] = S[i - 1], [b, B] = S[i], t = Math.max(0, Math.min(1, (k - a) / (b - a))); return A.map((x, j) => Math.round(x + (B[j] - x) * t)); };
// la griglia di un metro diventa morbida: ogni casella sfuma nelle vicine
function morbida(g, n = 40) {
  const o = new Float32Array(n * n), s = 0.62; let max = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = ((x + 0.5) * 10) / n - 0.5, Y = ((y + 0.5) * 10) / n - 0.5; let v = 0; for (let j = Math.max(0, Math.floor(Y) - 1); j <= Math.min(9, Math.floor(Y) + 2); j++) for (let i = Math.max(0, Math.floor(X) - 1); i <= Math.min(9, Math.floor(X) + 2); i++) if (g[j * 10 + i]) v += g[j * 10 + i] * Math.exp(-((X - i) ** 2 + (Y - j) ** 2) / (2 * s * s)); o[y * n + x] = v; if (v > max) max = v; }
  return { o, n, max };
}
const memo = new Map();
export function immagine(g) {
  const k = g.join(","); if (memo.has(k)) return memo.get(k);
  const { o, n, max } = morbida(g), c = document.createElement("canvas"); c.width = c.height = n; const q = c.getContext("2d"), d = q.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = max ? o[i] / max : 0, [r, gg, b] = caldo(v); d.data.set([r, gg, b, Math.round(255 * Math.min(0.92, Math.max(0, v - 0.04) * 1.5))], i * 4); }
  q.putImageData(d, 0, 0); const u = c.toDataURL(); if (memo.size > 40) memo.clear(); memo.set(k, u); return u;
}
export const tono = (v, n) => (v == null || n < 5 ? "#ffffff" : v >= 55 ? OK : v >= 45 ? MEZZO : NO);
const pc = (a, b) => (b ? Math.round((100 * a) / b) : null);

// ---------- dall'alto: la mia meta' campo, la rete in alto ----------
export function dallAlto(d, strato) {
  const M = 30, X = (x) => 16 + (x * 268) / 100, Y = (y) => 26 + (y * 268) / 100;
  const linee = `<g fill="none" stroke="${CREMA}" stroke-opacity=".5" stroke-width="2"><path d="M${X(0)} ${Y(69.5)}H${X(100)}M${X(50)} ${Y(0)}V${Y(71.5)}"/><rect x="${X(0)}" y="${Y(0)}" width="268" height="268" rx="3"/></g><path d="M${X(0) - 5} ${Y(0)}H${X(100) + 5}" stroke="${CREMA}" stroke-width="5" stroke-linecap="round"/><path d="M${X(0) - 3} ${Y(60)}V${Y(100) + 3}H${X(100) + 3}V${Y(60)}" fill="none" stroke="#9fc3d8" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`;
  let dentro = "";
  if (strato === "stai") dentro = `<image href="${immagine(d.g)}" x="${X(0)}" y="${Y(0)}" width="268" height="268" preserveAspectRatio="none"/>`;
  if (strato === "vinci") { let da = 0; dentro = ZONE.map((z, i) => { const a = Math.min(100, z.fino), [n, v] = d.v[i], p = pc(v, n), t = tono(p, n), y = Y(da), h = Y(a) - Y(da); da = a; return `<rect x="${X(0)}" y="${y}" width="268" height="${h}" fill="${t}" fill-opacity="${n < 5 ? 0.04 : 0.34}"/>${i ? `<path d="M${X(0)} ${y}H${X(100)}" stroke="${CREMA}" stroke-opacity=".28" stroke-dasharray="5 6"/>` : ""}<g text-anchor="middle" fill="${CREMA}"><text x="${X(50)}" y="${y + h / 2 + 6}" font-size="30" font-weight="800" letter-spacing="-1">${n < 5 ? "-" : `${p}%`}</text><text x="${X(50)}" y="${y + h / 2 + 24}" font-size="12.5" font-weight="600" fill-opacity=".8">${n < 5 ? `${z.nome}, pochi punti` : `${z.nome}, ${v} su ${n}`}</text></g>`; }).join(""); }
  if (strato === "colpi") dentro = d.colpi.map((c) => { const x = X(c.x), y = Y(Math.min(98, c.d)); return c.bene ? `<circle cx="${x}" cy="${y}" r="7.5" fill="${OK}" stroke="#120f0c" stroke-width="2"/>` : `<path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="#120f0c" stroke-width="7" stroke-linecap="round"/><path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="${NO}" stroke-width="4" stroke-linecap="round"/>`; }).join("");
  const sopra = strato === "stai" || strato === "colpi" ? "" : "";
  return `<svg viewBox="0 0 300 312" class="mappa" role="img" aria-label="Mappa del campo vista dall'alto"><text x="150" y="15" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.4" fill="${CREMA}" fill-opacity=".6">RETE</text>${strato === "vinci" ? dentro + linee : strato === "stai" ? dentro + linee : linee + dentro}${sopra}<text x="150" y="308" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.4" fill="${CREMA}" fill-opacity=".6">VETRO</text></svg>`;
}
// Una frase che dice cosa fare, solo quando i numeri la reggono
export function consiglio(d) {
  const p = (i) => (d.v[i][0] >= 12 ? pc(d.v[i][1], d.v[i][0]) : null), r = p(0), f = p(2), tot = d.z.reduce((a, b) => a + b, 0) || 1, rete = Math.round((100 * d.z[0]) / tot);
  if (r != null && f != null && r - f >= 10) return { st: !!d.st, ic: "su", t: "A rete vinci di più", s: `${r}% dei punti, in fondo ${f}%${rete < 40 ? ". Sali di più" : ""}` };
  if (r != null && f != null && f - r >= 10) return { st: !!d.st, ic: "giu", t: "In fondo vinci di più", s: `${f}% dei punti, a rete ${r}%` };
  const mezzo = Math.round((100 * d.z[1]) / tot); if (mezzo >= 38) return { ic: "attento", t: "Troppo a metà campo", s: `${mezzo}% del tempo, meglio avanti o indietro` };
  return null;
}
export const rigaConsiglio = (c) => (c ? `<section class="carta riga">${icona(c.ic)}<span class="f1"><b>${e(c.t)}</b><br><span class="m">${e(c.s)}</span></span>${sti("scambi", !!c.st)}</section>` : "");
