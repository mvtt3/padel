// Dalle posizioni viste nel video alle mappe di ognuno. Solo conti, niente schermate.
// Un campione e' [secondo, x, y, colore, x, y, colore, ...] in decimetri: y 0 = vetro dalla parte del telefono, 100 = rete.
// Le mappe sono sempre viste da chi gioca: la sua rete in alto, il suo vetro in basso. x da sinistra a destra, d = distanza dalla rete.
import { NESSUNO, sviluppa } from "./stat.js";
import { aTerra } from "./campo.js";

export const ZONE = [{ id: "rete", nome: "A rete", fino: 40 }, { id: "meta", nome: "A metà", fino: 70 }, { id: "fondo", nome: "In fondo", fino: 101 }];
export const zona = (d) => (d < 40 ? 0 : d < 70 ? 1 : 2);
const RGB = { bianca: [235, 235, 235], nera: [38, 38, 42], grigia: [140, 144, 150], blu: [35, 65, 165], azzurra: [105, 185, 230], verde: [35, 145, 80], lime: [190, 220, 55], gialla: [240, 205, 60], arancione: [235, 125, 45], rossa: [195, 50, 45], bordeaux: [110, 30, 50], rosa: [235, 150, 185], viola: [120, 65, 180], marrone: [115, 80, 55] };
// luce e tinta separate: la stessa maglia lontana e' piu' scura, ma la tinta resta
const lab = ([r, g, b]) => { const l = (r + g + b) / 3 + 1; return [l * 0.45, (r - g) * (1.2 * 100) / (l + 60), ((r + g) / 2 - b) * (1.2 * 100) / (l + 60)]; };
const dist = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z); };
const TINTE = []; const colore = (c) => (TINTE[c] ??= lab([((c >> 8) & 15) * 17, ((c >> 4) & 15) * 17, (c & 15) * 17]));

// Chi e' chi dentro una coppia: prima dal colore della maglia, se e' uguale da che parte sta di solito
function riconosci(m, coppia, visti) {
  const [i, j] = coppia === "A" ? [0, 1] : [2, 3];
  if (m.giocatori[i] === NESSUNO || m.giocatori[j] === NESSUNO) { const solo = m.giocatori[i] === NESSUNO ? j : i; return { sicuro: true, scegli: (p) => (p.length > 1 ? [p[0]] : p).map((x) => [solo, x]) }; }
  const a = RGB[m.maglie?.[i]], b = RGB[m.maglie?.[j]], uguali = !a || !b || m.maglie[i] === m.maglie[j];
  if (!uguali) {
    // si parte dal nome del colore e si corregge con quello che si vede davvero
    let c = [lab(a), lab(b)];
    for (let g = 0; g < 6; g++) { const s = [[0, 0, 0, 0], [0, 0, 0, 0]]; for (const p of visti) for (const [k, x] of accoppia(p, c)) { const q = colore(x.c); for (let z = 0; z < 3; z++) s[k][z] += q[z]; s[k][3]++; } c = c.map((v, k) => (s[k][3] > 8 ? v.map((y, z) => 0.25 * y + (0.75 * s[k][z]) / s[k][3]) : v)); }
    const lontani = dist(c[0], c[1]); let bene = 0, tot = 0;
    for (const p of visti) if (p.length === 2) { tot++; const q = p.map((x) => colore(x.c)), d = Math.abs(dist(q[0], c[0]) + dist(q[1], c[1]) - dist(q[0], c[1]) - dist(q[1], c[0])); if (d > lontani * 0.5) bene++; }
    if (lontani > 14 && bene >= tot * 0.55) return { sicuro: true, scegli: (p) => accoppia(p, c).map(([k, x]) => [k ? j : i, x]) };
  }
  // stessa maglia: chi e' stato toccato nella foto dice chi sta a sinistra all'inizio, e a padel la parte non si cambia dentro un set
  const f = m.figure?.punti || [], cam = m.camere?.[0], px = (k) => { const p = f[k]; if (!p || !cam) return null; const q = aTerra(cam, (p[0] * cam.W) / 100, (Math.min(99, p[1] + (k < 2 ? 14 : 6)) * cam.H) / 100, cam.W, cam.H); return q && (k < 2 ? q[0] : 10 - q[0]); };
  const pi = px(i), pj = px(j), sin = pi != null && pj != null ? pi < pj : pi != null ? pi < 5 : pj != null ? pj >= 5 : null;
  return { sicuro: sin != null, scegli: (p) => { const o = [...p].sort((x, y) => x.x - y.x); return (o.length === 2 ? [[true, o[0]], [false, o[1]]] : o.map((x) => [x.x < 50, x])).map(([s, x]) => [s === (sin ?? true) ? i : j, x]); } };
}
function accoppia(p, c) {
  const q = p.map((x) => c.map((k) => dist(colore(x.c), k)));
  if (p.length === 2) return q[0][0] + q[1][1] <= q[0][1] + q[1][0] ? [[0, p[0]], [1, p[1]]] : [[1, p[0]], [0, p[1]]];
  return p.map((x, k) => [q[k][0] <= q[k][1] ? 0 : 1, x]);
}

// Dall'altra parte della rete un pixel vale quasi un metro, e chi e' lontano dal telefono sembra piu' avanti di quello che e'.
// Le coppie girano campo: la differenza tra quando una coppia e' vicina e quando e' lontana si toglie a chi e' lontano.
const pari = new WeakMap();
export function pareggia(m) {
  const T = m.tracce; if (!T?.length || m._pari != null) return m; if (pari.has(m)) return pari.get(m);
  // ogni coppia si confronta con se stessa, da vicino e da lontano: senza cambi di campo non si tocca niente
  const q = { A: [[0, 0], [0, 0]], B: [[0, 0], [0, 0]] }; let k = 0, i0 = 0; const { passi } = sviluppa(m);
  for (const s of T) { while (i0 < passi.length && passi[i0].fine + 0.5 < s[0]) i0++; const p = passi[i0]; if (!p || s[0] < p.t - 0.5) continue; for (let i = 1; i + 2 < s.length; i += 3) { const lui = s[i + 1] >= 100, c = lui ? (p.vicini === "A" ? "B" : "A") : p.vicini, x = q[c]?.[+lui]; if (x) { x[0] += Math.abs(100 - s[i + 1]); x[1]++; } } }
  const d = ["A", "B"].map((c) => q[c]).filter(([v, l]) => v[1] >= 20 && l[1] >= 20).map(([v, l]) => v[0] / v[1] - l[0] / l[1]); if (d.length === 2) k = Math.max(-30, Math.min(30, (d[0] + d[1]) / 2));
  const nuova = { ...m, _pari: k, tracce: T.map((s) => s.map((x, i) => (i % 3 === 2 && x >= 100 ? 100 + Math.max(4, Math.min(99, x - 100 + k)) : x))) };
  pari.set(m, nuova); return nuova;
}
const L = 10, P = 10; // caselle di un metro
// m.tracce -> { g: 4 griglie, z: secondi per zona, ins: coppia a rete insieme / divisi / in fondo, v: punti giocati e vinti per zona, fine: dove stava ognuno alla fine di ogni punto, inc: coppie dove non si sa chi e' chi }
// filtro(p) sceglie quali scambi contare: chi e' chi si capisce comunque da tutti
export function mappa(m0, tab = null, filtro = null) {
  const m = pareggia(m0), T = m.tracce; if (!T?.length) return null;
  const passi = (tab || sviluppa(m)).passi, dentro = [];
  for (const s of T) { const p = passi.find((q) => s[0] >= q.t - 0.5 && s[0] <= q.fine + 0.5); if (!p) continue; const v = [], l = []; for (let i = 1; i + 2 < s.length + 0; i += 3) { const y = s[i + 1]; (y < 100 ? v : l).push(y < 100 ? { x: s[i], d: 100 - y, c: s[i + 2] } : { x: 100 - s[i], d: y - 100, c: s[i + 2] }); } dentro.push({ t: s[0], p, [p.vicini]: v, [p.vicini === "A" ? "B" : "A"]: l }); }
  if (dentro.length < 12) return null;
  const chi = { A: riconosci(m, "A", dentro.map((s) => s.A).filter((x) => x.length)), B: riconosci(m, "B", dentro.map((s) => s.B).filter((x) => x.length)) };
  const o = { n: dentro.length, g: [0, 1, 2, 3].map(() => new Array(L * P).fill(0)), z: [0, 1, 2, 3].map(() => [0, 0, 0]), ins: { A: [0, 0, 0], B: [0, 0, 0] }, v: [0, 1, 2, 3].map(() => [[0, 0], [0, 0], [0, 0]]), gf: [0, 1, 2, 3].map(() => new Array(L * P).fill(0)), v6: [0, 1, 2, 3].map(() => Array.from({ length: 6 }, () => [0, 0])), dr: [0, 1, 2, 3].map(() => [0, 0]), corsa: [0, 1, 2, 3].map(() => [0, 0]), form: { A: [[0, 0], [0, 0], [0, 0]], B: [[0, 0], [0, 0], [0, 0]] }, stac: { A: 0, B: 0 }, largo: { A: [0, 0], B: [0, 0] }, fine: {}, inc: [chi.A.sicuro ? "" : "A", chi.B.sicuro ? "" : "B"].join("") };
  const ultimi = new Map(), prima = [null, null, null, null]; if (filtro) o.n = 0;
  for (const s of dentro) { if (filtro && !filtro(s.p)) continue; if (filtro) o.n++; for (const c of ["A", "B"]) {
    const l = chi[c].scegli(s[c]);
    for (const [g, x] of l) { o.g[g][Math.min(P - 1, Math.floor(x.d / 10)) * L + Math.min(L - 1, Math.max(0, Math.floor(x.x / 10)))]++; o.z[g][zona(x.d)]++; o.dr[g][0] += x.d; o.dr[g][1]++; const q = prima[g]; if (q && q.p === s.p && s.t - q.t <= 1.3) { o.corsa[g][0] += Math.max(0, Math.hypot(x.x - q.x, x.d - q.d) - 3) / 10; o.corsa[g][1] += s.t - q.t; } prima[g] = { t: s.t, p: s.p, x: x.x, d: x.d }; if (s.t >= s.p.fine - 3) { const u = ultimi.get(s.p) || ultimi.set(s.p, []).get(s.p); u[g] = [x.x, x.d]; } }
    if (l.length === 2) { const r = l.filter(([, x]) => zona(x.d) === 0).length, f = l.filter(([, x]) => x.d >= 60).length; o.ins[c][r === 2 ? 0 : f === 2 ? 2 : 1]++; o.stac[c] += (l[0][1].d < 69.5) !== (l[1][1].d < 69.5); o.largo[c][0] += Math.hypot(l[0][1].x - l[1][1].x, l[0][1].d - l[1][1].d); o.largo[c][1]++; }
  } }
  for (const [p, u] of ultimi) {
    for (const g of [0, 1, 2, 3]) if (u[g]) o.gf[g][Math.min(P - 1, Math.floor(u[g][1] / 10)) * L + Math.min(L - 1, Math.max(0, Math.floor(u[g][0] / 10)))]++;
    if (p.stima) continue; o.fine[Math.round(p.t)] = [0, 1, 2, 3].flatMap((g) => (u[g] ? [u[g][0], u[g][1]] : [-1, -1]));
    for (const g of [0, 1, 2, 3]) if (u[g]) { const q = o.v[g][zona(u[g][1])]; q[0]++; q[1] += p.vince === (g < 2 ? "A" : "B"); const r = o.v6[g][zona(u[g][1]) * 2 + (u[g][0] >= 50)]; r[0]++; r[1] += p.vince === (g < 2 ? "A" : "B"); }
    for (const c of ["A", "B"]) { const a = u[c === "A" ? 0 : 2], b = u[c === "A" ? 1 : 3]; if (!a || !b) continue; const q = o.form[c][a[1] < 40 && b[1] < 40 ? 0 : a[1] >= 60 && b[1] >= 60 ? 2 : 1]; q[0]++; q[1] += p.vince === c; }
  }
  return o;
}
// Le mappe di una persona su piu' partite: si sommano solo quelle dove si sa chi e' chi
export function sommaMappe(lista) {
  const o = { n: 0, partite: 0, g: new Array(L * P).fill(0), z: [0, 0, 0], v: [[0, 0], [0, 0], [0, 0]], form: [[0, 0], [0, 0], [0, 0]], ins: [0, 0, 0], colpi: [], gf: new Array(L * P).fill(0), v6: Array.from({ length: 6 }, () => [0, 0]), dr: [0, 0], corsa: [0, 0] };
  for (const { m, g, mp, passi } of lista) {
    if (!mp || mp.inc?.includes(g < 2 ? "A" : "B")) continue; const c = g < 2 ? "A" : "B"; o.partite++; o.n += mp.n;
    mp.g[g].forEach((x, i) => (o.g[i] += x)); if (mp.gf) { mp.gf[g].forEach((x, i) => (o.gf[i] += x)); mp.v6[g].forEach(([n, v], i) => { o.v6[i][0] += n; o.v6[i][1] += v; }); for (const k of [0, 1]) { o.dr[k] += mp.dr[g][k]; o.corsa[k] += mp.corsa[g][k]; } } for (let i = 0; i < 3; i++) { o.z[i] += mp.z[g][i]; o.ins[i] += mp.ins[c][i]; for (const k of [0, 1]) { o.v[i][k] += mp.v[g][i][k]; o.form[i][k] += mp.form[c][i][k]; } }
    o.colpi.push(...colpiDi(mp, passi, g));
  }
  return o.partite ? o : null;
}
// Da dove ha chiuso e da dove ha sbagliato
export const colpiDi = (mp, passi, g) => (passi || []).filter((p) => p.chi === g && (p.come === "vincente" || p.come === "errore")).map((p) => { const f = mp.fine[Math.round(p.t)]; return f && f[g * 2] >= 0 ? { x: f[g * 2], d: f[g * 2 + 1], bene: p.come === "vincente", colpo: p.colpo } : null; }).filter(Boolean);
