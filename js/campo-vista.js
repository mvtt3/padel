// Il campo disegnato: dall'alto con le zone calde, oppure in 3D con le colonne. Solo SVG fermo, leggero anche sui telefoni economici.
import { e, num, chips, icona } from "./ui.js";
import { ZONE, zona } from "./mappe.js";
import { proietta } from "./campo.js";

const CREMA = "#fffaf0", LIME = "#c6e01e", OK = "#3fbf6f", NO = "#e5484d", MEZZO = "#f0b429";
const caldo = (k) => { const S = [[0, [92, 112, 0]], [0.35, [160, 190, 10]], [0.7, [226, 240, 70]], [1, [255, 250, 200]]]; let i = 1; while (i < S.length - 1 && k > S[i][0]) i++; const [a, A] = S[i - 1], [b, B] = S[i], t = Math.max(0, Math.min(1, (k - a) / (b - a))); return A.map((x, j) => Math.round(x + (B[j] - x) * t)); };
// la griglia di un metro diventa morbida: ogni casella sfuma nelle vicine
function morbida(g, n = 40) {
  const o = new Float32Array(n * n), s = 0.62; let max = 0;
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const X = ((x + 0.5) * 10) / n - 0.5, Y = ((y + 0.5) * 10) / n - 0.5; let v = 0; for (let j = Math.max(0, Math.floor(Y) - 1); j <= Math.min(9, Math.floor(Y) + 2); j++) for (let i = Math.max(0, Math.floor(X) - 1); i <= Math.min(9, Math.floor(X) + 2); i++) if (g[j * 10 + i]) v += g[j * 10 + i] * Math.exp(-((X - i) ** 2 + (Y - j) ** 2) / (2 * s * s)); o[y * n + x] = v; if (v > max) max = v; }
  return { o, n, max };
}
const memo = new Map();
function immagine(g) {
  const k = g.join(","); if (memo.has(k)) return memo.get(k);
  const { o, n, max } = morbida(g), c = document.createElement("canvas"); c.width = c.height = n; const q = c.getContext("2d"), d = q.createImageData(n, n);
  for (let i = 0; i < n * n; i++) { const v = max ? o[i] / max : 0, [r, gg, b] = caldo(v); d.data.set([r, gg, b, Math.round(255 * Math.min(0.92, Math.max(0, v - 0.04) * 1.5))], i * 4); }
  q.putImageData(d, 0, 0); const u = c.toDataURL(); if (memo.size > 40) memo.clear(); memo.set(k, u); return u;
}
const tono = (v, n) => (v == null || n < 5 ? "#ffffff" : v >= 55 ? OK : v >= 45 ? MEZZO : NO);
const pc = (a, b) => (b ? Math.round((100 * a) / b) : null);

// ---------- dall'alto: la mia meta' campo, la rete in alto ----------
function dallAlto(d, strato) {
  const M = 30, X = (x) => 16 + (x * 268) / 100, Y = (y) => 26 + (y * 268) / 100;
  const linee = `<g fill="none" stroke="${CREMA}" stroke-opacity=".5" stroke-width="2"><path d="M${X(0)} ${Y(69.5)}H${X(100)}M${X(50)} ${Y(0)}V${Y(71.5)}"/><rect x="${X(0)}" y="${Y(0)}" width="268" height="268" rx="3"/></g><path d="M${X(0) - 5} ${Y(0)}H${X(100) + 5}" stroke="${CREMA}" stroke-width="5" stroke-linecap="round"/><path d="M${X(0) - 3} ${Y(60)}V${Y(100) + 3}H${X(100) + 3}V${Y(60)}" fill="none" stroke="#9fc3d8" stroke-opacity=".55" stroke-width="4" stroke-linecap="round"/>`;
  let dentro = "";
  if (strato === "stai") dentro = `<image href="${immagine(d.g)}" x="${X(0)}" y="${Y(0)}" width="268" height="268" preserveAspectRatio="none"/>`;
  if (strato === "vinci") { let da = 0; dentro = ZONE.map((z, i) => { const a = Math.min(100, z.fino), [n, v] = d.v[i], p = pc(v, n), t = tono(p, n), y = Y(da), h = Y(a) - Y(da); da = a; return `<rect x="${X(0)}" y="${y}" width="268" height="${h}" fill="${t}" fill-opacity="${n < 5 ? 0.04 : 0.34}"/>${i ? `<path d="M${X(0)} ${y}H${X(100)}" stroke="${CREMA}" stroke-opacity=".28" stroke-dasharray="5 6"/>` : ""}<g text-anchor="middle" fill="${CREMA}"><text x="${X(50)}" y="${y + h / 2 + 6}" font-size="30" font-weight="800" letter-spacing="-1">${n < 5 ? "-" : `${p}%`}</text><text x="${X(50)}" y="${y + h / 2 + 24}" font-size="12.5" font-weight="600" fill-opacity=".8">${n < 5 ? `${z.nome}, pochi punti` : `${z.nome}, ${v} su ${n}`}</text></g>`; }).join(""); }
  if (strato === "colpi") dentro = d.colpi.map((c) => { const x = X(c.x), y = Y(Math.min(98, c.d)); return c.bene ? `<circle cx="${x}" cy="${y}" r="7.5" fill="${OK}" stroke="#120f0c" stroke-width="2"/>` : `<path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="#120f0c" stroke-width="7" stroke-linecap="round"/><path d="M${x - 5.5} ${y - 5.5}l11 11M${x + 5.5} ${y - 5.5}l-11 11" stroke="${NO}" stroke-width="4" stroke-linecap="round"/>`; }).join("");
  const sopra = strato === "stai" || strato === "colpi" ? "" : "";
  return `<svg viewBox="0 0 300 312" class="mappa" role="img" aria-label="Mappa del campo vista dall'alto"><text x="150" y="15" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.4" fill="${CREMA}" fill-opacity=".6">RETE</text>${strato === "vinci" ? dentro + linee : strato === "stai" ? dentro + linee : linee + dentro}${sopra}<text x="150" y="308" text-anchor="middle" font-size="11" font-weight="700" letter-spacing="1.4" fill="${CREMA}" fill-opacity=".6">VETRO</text></svg>`;
}
// ---------- in 3D: il campo intero, le mie colonne nella mia meta' ----------
const CAM = { f: 1, x: 10.6, y: -11, z: 11.5, giu: 0.62, gira: -0.3, storto: 0 };
// si allarga e si centra da sola, qualunque sia il punto di vista
const QUADRO = (() => { const P = []; for (const x of [0, 10]) for (const y of [0, 20]) for (const z of [0, 3]) P.push(proietta(CAM, x, y, z, 100, 100)); const x0 = Math.min(...P.map((p) => p[0])), x1 = Math.max(...P.map((p) => p[0])), y0 = Math.min(...P.map((p) => p[1])), y1 = Math.max(...P.map((p) => p[1])); return { x0, y0, k: 336 / (x1 - x0), h: ((y1 - y0) * 336) / (x1 - x0) }; })();
function tre(d, strato) {
  const W = 340, H = Math.round(QUADRO.h + 6), p = (x, y, z = 0) => { const q = proietta(CAM, x, y, z, 100, 100); return `${(2 + (q[0] - QUADRO.x0) * QUADRO.k).toFixed(1)} ${(3 + (q[1] - QUADRO.y0) * QUADRO.k).toFixed(1)}`; }, poli = (P, f, x = "") => `<path d="M${P.map((q) => p(...q)).join("L")}z" fill="${f}" ${x}/>`, riga = (P, w, o, c = CREMA) => `<path d="M${P.map((q) => p(...q)).join("L")}" fill="none" stroke="${c}" stroke-width="${w}" stroke-opacity="${o}" stroke-linejoin="round"/>`;
  const vetro = (P, o) => poli(P, "#9fc3d8", `fill-opacity="${o}" stroke="#cfe6f2" stroke-opacity=".4" stroke-width="1"`);
  let colonne = ""; const max = Math.max(1, ...d.g);
  // y del campo = distanza dal mio vetro: d e' dalla rete
  const alta = (i, j) => { const n = d.g[j * 10 + i]; if (strato === "stai") return n ? 0.12 + (2.6 * n) / max : 0; return 0; };
  if (strato === "stai") for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) { const h = alta(i, j); if (!h) continue; const x = i, y = 9 - j, k = d.g[j * 10 + i] / max, c = caldo(0.15 + 0.85 * k), t = (m) => `rgb(${c.map((v) => Math.round(v * m)).join(",")})`, a = 0.08; colonne += poli([[x + 1 - a, y + a, 0], [x + 1 - a, y + 1 - a, 0], [x + 1 - a, y + 1 - a, h], [x + 1 - a, y + a, h]], t(0.52)) + poli([[x + a, y + a, 0], [x + 1 - a, y + a, 0], [x + 1 - a, y + a, h], [x + a, y + a, h]], t(0.72)) + poli([[x + a, y + a, h], [x + 1 - a, y + a, h], [x + 1 - a, y + 1 - a, h], [x + a, y + 1 - a, h]], t(1)); }
  let zone = "";
  if (strato === "vinci") { let da = 0; ZONE.forEach((z, i) => { const a = Math.min(100, z.fino) / 10, [n, v] = d.v[i], q = pc(v, n); zone += poli([[0, 10 - da, 0], [10, 10 - da, 0], [10, 10 - a, 0], [0, 10 - a, 0]], tono(q, n), `fill-opacity="${n < 5 ? 0.05 : 0.45}"`); const [tx, ty] = p(5, 10 - (da + a) / 2, 0).split(" "); zone += `<text x="${tx}" y="${Number(ty) + 5}" text-anchor="middle" font-size="20" font-weight="800" fill="${CREMA}">${n < 5 ? "-" : `${q}%`}</text><text x="${tx}" y="${Number(ty) + 20}" text-anchor="middle" font-size="10.5" font-weight="600" fill="${CREMA}" fill-opacity=".8">${z.nome}</text>`; da = a; }); }
  const colpi = strato === "colpi" ? [...d.colpi].sort((a, b) => a.d - b.d).map((c) => { const [x, y] = p(c.x / 10, 10 - Math.min(98, c.d) / 10, 0).split(" ").map(Number), [, y1] = p(c.x / 10, 10 - Math.min(98, c.d) / 10, 1.1).split(" ").map(Number), f = c.bene ? OK : NO; return `<ellipse cx="${x}" cy="${y}" rx="5" ry="2.6" fill="#000" fill-opacity=".4"/><path d="M${x} ${y}V${y1}" stroke="${f}" stroke-width="2.4"/><circle cx="${x}" cy="${y1}" r="5" fill="${f}" stroke="#120f0c" stroke-width="1.4"/>`; }).join("") : "";
  const rete = Array.from({ length: 21 }, (_, i) => riga([[i / 2, 10, 0], [i / 2, 10, 0.88]], 0.6, 0.3)).join("") + [0.22, 0.44, 0.66].map((z) => riga([[0, 10, z], [10, 10, z]], 0.6, 0.3)).join("");
  return `<svg viewBox="0 0 ${W} ${H}" class="mappa" role="img" aria-label="Mappa del campo in 3D"><defs><linearGradient id="pav" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#33401a"/><stop offset="1" stop-color="#4a5c12"/></linearGradient></defs>${vetro([[0, 20, 0], [10, 20, 0], [10, 20, 3], [0, 20, 3]], 0.1)}${vetro([[0, 16, 0], [0, 20, 0], [0, 20, 3], [0, 16, 3]], 0.08)}${vetro([[10, 16, 0], [10, 20, 0], [10, 20, 3], [10, 16, 3]], 0.05)}${poli([[0, 0, 0], [10, 0, 0], [10, 20, 0], [0, 20, 0]], "url(#pav)")}${zone}${riga([[0, 0, 0], [10, 0, 0], [10, 20, 0], [0, 20, 0], [0, 0, 0]], 1.6, 0.6)}${riga([[0, 3.05, 0], [10, 3.05, 0]], 1.8, 0.75)}${riga([[0, 16.95, 0], [10, 16.95, 0]], 1.4, 0.6)}${riga([[5, 2.85, 0], [5, 17.15, 0]], 1.8, 0.7)}${rete}${riga([[0, 10, 0], [0, 10, 0.95]], 2.4, 0.9)}${riga([[10, 10, 0], [10, 10, 0.95]], 2.4, 0.9)}${riga([[0, 10, 0.92], [5, 10, 0.88], [10, 10, 0.92]], 2.6, 1)}${vetro([[0, 0, 0], [0, 4, 0], [0, 4, 3], [0, 0, 3]], 0.08)}${colonne}${colpi}${vetro([[10, 0, 0], [10, 4, 0], [10, 4, 3], [10, 0, 3]], 0.05)}${vetro([[0, 0, 0], [10, 0, 0], [10, 0, 3], [0, 0, 3]], 0.05)}</svg>`;
}

export const VM = { vista: "alto", strato: "stai", chi: null };
const STRATI = [{ id: "stai", nome: "Dove stai" }, { id: "vinci", nome: "Dove vinci" }, { id: "colpi", nome: "I colpi" }];
const SPIEGA = { stai: "Più è chiaro, più tempo ci passi durante gli scambi.", vinci: "I punti vinti quando lo scambio finisce e tu sei in quella zona.", colpi: "Dov'eri quando hai chiuso il punto (verde) o quando hai sbagliato (rosso)." };
// d = { g, z, v, colpi }, titolo facoltativo
export function cartaMappa(d, { titolo = "", altri = false } = {}) {
  const tot = d.z.reduce((a, b) => a + b, 0) || 1, s = VM.strato === "colpi" && !d.colpi.length ? "stai" : VM.strato;
  return `<section class="notte pila"><div class="riga tra">${titolo ? `<h3 class="f1">${titolo}</h3>` : `<h3 class="f1">In campo</h3>`}<div class="due-v" role="radiogroup" aria-label="Come si guarda">${[["alto", "Dall'alto"], ["tre", "3D"]].map(([k, n]) => `<button role="radio" aria-checked="${VM.vista === k}" class="${VM.vista === k ? "on" : ""}" data-f="mpVista:${k}">${n}</button>`).join("")}</div></div>
  ${VM.vista === "tre" ? tre(d, s) : dallAlto(d, s)}
  <div class="strati">${STRATI.filter((x) => x.id !== "colpi" || d.colpi.length).map((x) => `<button class="${s === x.id ? "on" : ""}" aria-pressed="${s === x.id}" data-f="mpStrato:${x.id}">${altri ? x.nome.replace("stai", "sta").replace("vinci", "vince") : x.nome}</button>`).join("")}</div>
  <p class="m">${altri ? SPIEGA[s].replace("ci passi", "ci passa").replace("e tu sei", "ed è").replace("Dov'eri quando hai chiuso il punto (verde) o quando hai", "Dov'era quando ha chiuso il punto (verde) o quando ha") : SPIEGA[s]}</p>
  <div class="tre-z">${ZONE.map((z, i) => `<span><b class="n">${Math.round((100 * d.z[i]) / tot)}%</b>${z.nome}</span>`).join("")}</div></section>`;
}
// Una frase che dice cosa fare, solo quando i numeri la reggono
export function consiglio(d) {
  const p = (i) => (d.v[i][0] >= 12 ? pc(d.v[i][1], d.v[i][0]) : null), r = p(0), f = p(2), tot = d.z.reduce((a, b) => a + b, 0) || 1, rete = Math.round((100 * d.z[0]) / tot);
  if (r != null && f != null && r - f >= 10) return { ic: "su", t: `A rete vinci il ${r}% dei punti, in fondo il ${f}%`, s: rete < 40 ? `Però a rete ci stai solo il ${rete}% del tempo. Dopo un pallonetto profondo, sali.` : "Continua a salire appena puoi." };
  if (r != null && f != null && f - r >= 10) return { ic: "giu", t: `In fondo vinci il ${f}% dei punti, a rete il ${r}%`, s: "A rete scegli meglio la palla: se è bassa, mettila profonda invece di chiudere." };
  const mezzo = Math.round((100 * d.z[1]) / tot); if (mezzo >= 38) return { ic: "attento", t: `Il ${mezzo}% del tempo sei a metà campo`, s: "È la zona più scomoda: la palla ti arriva sui piedi. Meglio decidere, o su a rete o giù in fondo." };
  return null;
}
export const rigaConsiglio = (c) => (c ? `<section class="carta riga">${icona(c.ic)}<span class="f1"><b>${e(c.t)}</b><br><span class="m">${e(c.s)}</span></span></section>` : "");
export { zona, num, chips };
