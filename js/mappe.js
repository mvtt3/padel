// Dalle posizioni viste nel video alle mappe di ognuno. Solo conti, niente schermate.
// Un campione e' [secondo, x, y, colore, x, y, colore, ...] in decimetri: y 0 = vetro dalla parte del telefono, 100 = rete.
// Le mappe sono sempre viste da chi gioca: la sua rete in alto, il suo vetro in basso. x da sinistra a destra, d = distanza dalla rete.
import { NESSUNO, sviluppa } from "./stat.js";
import { aTerra, camAl } from "./campo.js";

export const ZONE = [{ id: "rete", nome: "A rete", fino: 50 }, { id: "meta", nome: "A metà campo", corto: "A metà", fino: 70 }, { id: "fondo", nome: "In fondo", fino: 101 }];
// A rete = entro 5 metri. Misurato su piu' campi: chi aspetta la palla a rete sta quasi sempre fra 3 e 5 metri, chi difende oltre i 7. Con il taglio a 4 mezza rete finiva a meta' campo
export const RETE = 5, zona = (d) => (d < RETE * 10 ? 0 : d < 70 ? 1 : 2);
const RGB = { bianca: [235, 235, 235], nera: [38, 38, 42], grigia: [140, 144, 150], blu: [35, 65, 165], azzurra: [105, 185, 230], verde: [35, 145, 80], lime: [190, 220, 55], gialla: [240, 205, 60], arancione: [235, 125, 45], rossa: [195, 50, 45], bordeaux: [110, 30, 50], rosa: [235, 150, 185], viola: [120, 65, 180], marrone: [115, 80, 55] };
// luce e tinta separate: la stessa maglia lontana e' piu' scura, ma la tinta resta
const lab = ([r, g, b]) => { const l = (r + g + b) / 3 + 1; return [l * 0.45, (r - g) * (1.2 * 100) / (l + 60), ((r + g) / 2 - b) * (1.2 * 100) / (l + 60)]; };
const dist = (a, b) => { const x = a[0] - b[0], y = a[1] - b[1], z = a[2] - b[2]; return Math.sqrt(x * x + y * y + z * z); };
const TINTE = []; const colore = (c) => (TINTE[c] ??= lab([((c >> 8) & 15) * 17, ((c >> 4) & 15) * 17, (c & 15) * 17]));

// Chi e' chi dentro una coppia, da com'era vestito quando chi carica l'ha toccato: maglia e pantaloncini insieme.
// Si guarda la differenza tra i due nello stesso momento, cosi' luce, distanza e rete davanti contano per tutti e due e si tolgono da sole. Se sono quasi uguali decide da che parte stanno di solito
const PANTA = 1 << 24, veste = (c, g) => [...lab([((c >> 8) & 15) * 17, ((c >> 4) & 15) * 17, (c & 15) * 17]), ...(g == null ? [null, null, null] : lab([((g >> 8) & 15) * 17, ((g >> 4) & 15) * 17, (g & 15) * 17]))];
const vesteDi = (x) => (x.w ??= veste(x.c & 4095, x.c >= PANTA ? (x.c >> 12) & 4095 : null)), meno = (a, b) => a.map((v, k) => (v == null || b[k] == null ? null : v - b[k])), per = (a, u) => a.reduce((n, v, k) => n + (v == null || u[k] == null ? 0 : v * u[k]), 0);
const media = (l) => l[0]?.map((_, k) => { const q = l.map((v) => v[k]).filter((v) => v != null); return q.length ? q.reduce((n, v) => n + v, 0) / q.length : null; });
function dalVestito(m, i, j, visti) {
  const a = m.tinte?.[i], b = m.tinte?.[j], due = visti.filter((p) => p.length === 2); if (!a || !b || due.length < 10) return null;
  let u = meno(veste(...a), veste(...b)); const D = due.map((p) => meno(vesteDi(p[0]), vesteDi(p[1])));
  for (let g = 0; g < 8; g++) { const v = media(D.map((d) => (per(d, u) >= 0 ? d : d.map((x) => x == null ? null : -x)))); if (!v) return null; u = v; }
  const lungo = Math.sqrt(per(u, u)); if (lungo < 9) return null; u = u.map((x) => (x == null ? null : x / lungo));
  const forza = D.map((d) => per(d, u)), tipica = forza.reduce((n, x) => n + Math.abs(x), 0) / forza.length, netti = forza.filter((x) => Math.abs(x) > 0.35 * tipica).length / forza.length;
  // da che parte sta di solito il primo dei due, contando solo i momenti chiari
  let sx = 0; due.forEach((p, k) => { if (Math.abs(forza[k]) > 0.6 * tipica) sx += Math.sign(forza[k]) * Math.sign(p[1].x - p[0].x); }); const chiari = forza.filter((x) => Math.abs(x) > 0.6 * tipica).length || 1; sx /= chiari;
  // il centro di ognuno, vicino e lontano dal telefono, per quando se ne vede uno solo
  const C = {}; for (const l of [0, 1]) { const q = [[], []]; due.forEach((p, k) => { if (+!!p[0].l !== l) return; const primo = forza[k] >= 0 ? 0 : 1; q[0].push(vesteDi(p[primo])); q[1].push(vesteDi(p[1 - primo])); }); C[l] = q[0].length >= 4 ? [media(q[0]), media(q[1])] : null; }
  const chi = (p) => {
    if (p.length === 2) { const f = per(meno(vesteDi(p[0]), vesteDi(p[1])), u) / tipica + 0.55 * sx * Math.max(-1, Math.min(1, (p[1].x - p[0].x) / 30)); return f >= 0 ? [[i, p[0]], [j, p[1]]] : [[j, p[0]], [i, p[1]]]; }
    return p.map((x) => { const c = C[+!!x.l] || C[0] || C[1], v = vesteDi(x), f = c ? (per(meno(v, c[1]), u) + per(meno(v, c[0]), u)) / tipica : 0, g = f + 0.55 * sx * Math.max(-1, Math.min(1, (50 - x.x) / 20)); return [g >= 0 ? i : j, x]; });
  };
  return { sicuro: netti >= 0.6 || Math.abs(sx) > 0.7, scegli: chi, forza: tipica, netti, lato: sx };
}
// Le partite di prima, senza i vestiti: dal nome del colore della maglia, se e' uguale da che parte sta di solito
function riconosci(m, coppia, visti) {
  const [i, j] = coppia === "A" ? [0, 1] : [2, 3];
  if (m.giocatori[i] === NESSUNO || m.giocatori[j] === NESSUNO) { const solo = m.giocatori[i] === NESSUNO ? j : i; return { sicuro: true, scegli: (p) => (p.length > 1 ? [p[0]] : p).map((x) => [solo, x]) }; }
  const vestito = dalVestito(m, i, j, visti); if (vestito) return vestito;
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
  const f = m.figure?.punti || [], cam = camAl(m.camere?.[0], m.config?.foto ?? 0), px = (k) => { const p = f[k]; if (!p || !cam) return null; const q = aTerra(cam, (p[0] * cam.W) / 100, (Math.min(99, p[1] + (k < 2 ? 14 : 6)) * cam.H) / 100, cam.W, cam.H); return q && (k < 2 ? q[0] : 10 - q[0]); };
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
  for (const s of T) { const p = passi.find((q) => s[0] >= q.t - 0.5 && s[0] <= q.fine + 0.5); if (!p) continue; const v = [], l = []; for (let i = 1; i + 2 < s.length + 0; i += 3) { const y = s[i + 1]; (y < 100 ? v : l).push(y < 100 ? { x: s[i], d: 100 - y, c: s[i + 2], l: 0 } : { x: 100 - s[i], d: y - 100, c: s[i + 2], l: 1 }); } dentro.push({ t: s[0], p, [p.vicini]: v, [p.vicini === "A" ? "B" : "A"]: l }); }
  if (dentro.length < 12) return null;
  const chi = { A: riconosci(m, "A", dentro.map((s) => s.A).filter((x) => x.length)), B: riconosci(m, "B", dentro.map((s) => s.B).filter((x) => x.length)) };
  const o = { n: dentro.length, g: [0, 1, 2, 3].map(() => new Array(L * P).fill(0)), z: [0, 1, 2, 3].map(() => [0, 0, 0]), ins: { A: [0, 0, 0], B: [0, 0, 0] }, v: [0, 1, 2, 3].map(() => [[0, 0], [0, 0], [0, 0]]), gf: [0, 1, 2, 3].map(() => new Array(L * P).fill(0)), v6: [0, 1, 2, 3].map(() => Array.from({ length: 6 }, () => [0, 0])), dr: [0, 1, 2, 3].map(() => [0, 0]), corsa: [0, 1, 2, 3].map(() => [0, 0]), form: { A: [[0, 0], [0, 0], [0, 0]], B: [[0, 0], [0, 0], [0, 0]] }, stac: { A: 0, B: 0 }, av: { A: 0, B: 0 }, largo: { A: [0, 0], B: [0, 0] }, fine: {}, st: 0, inc: [chi.A.sicuro ? "" : "A", chi.B.sicuro ? "" : "B"].join("") };
  const ultimi = new Map(), prima = [null, null, null, null]; if (filtro) o.n = 0;
  for (const s of dentro) { if (filtro && !filtro(s.p)) continue; if (filtro) o.n++; for (const c of ["A", "B"]) {
    const l = chi[c].scegli(s[c]);
    for (const [g, x] of l) { o.g[g][Math.min(P - 1, Math.floor(x.d / 10)) * L + Math.min(L - 1, Math.max(0, Math.floor(x.x / 10)))]++; o.z[g][zona(x.d)]++; o.dr[g][0] += x.d; o.dr[g][1]++; const q = prima[g]; if (q && q.p === s.p && s.t - q.t <= 1.3) { o.corsa[g][0] += Math.max(0, Math.hypot(x.x - q.x, x.d - q.d) - 3) / 10; o.corsa[g][1] += s.t - q.t; } prima[g] = { t: s.t, p: s.p, x: x.x, d: x.d }; if (s.t >= s.p.fine - 3) { const u = ultimi.get(s.p) || ultimi.set(s.p, []).get(s.p); u[g] = [x.x, x.d]; } }
    if (l.length === 2) { const r = l.filter(([, x]) => zona(x.d) === 0).length, f = l.filter(([, x]) => x.d >= 60).length; o.ins[c][r === 2 ? 0 : f === 2 ? 2 : 1]++; o.stac[c] += (l[0][1].d < 69.5) !== (l[1][1].d < 69.5); o.av[c] += l[0][1].d < 69.5 && l[1][1].d < 69.5; o.largo[c][0] += Math.hypot(l[0][1].x - l[1][1].x, l[0][1].d - l[1][1].d); o.largo[c][1]++; }
  } }
  for (const [p, u] of ultimi) {
    for (const g of [0, 1, 2, 3]) if (u[g]) o.gf[g][Math.min(P - 1, Math.floor(u[g][1] / 10)) * L + Math.min(L - 1, Math.max(0, Math.floor(u[g][0] / 10)))]++;
    if (p.stima) o.st++; o.fine[Math.round(p.t)] = [0, 1, 2, 3].flatMap((g) => (u[g] ? [u[g][0], u[g][1]] : [-1, -1]));
    for (const g of [0, 1, 2, 3]) if (u[g]) { const q = o.v[g][zona(u[g][1])]; q[0]++; q[1] += p.vince === (g < 2 ? "A" : "B"); const r = o.v6[g][zona(u[g][1]) * 2 + (u[g][0] >= 50)]; r[0]++; r[1] += p.vince === (g < 2 ? "A" : "B"); }
    for (const c of ["A", "B"]) { const a = u[c === "A" ? 0 : 2], b = u[c === "A" ? 1 : 3]; if (!a || !b) continue; const q = o.form[c][a[1] < 50 && b[1] < 50 ? 0 : a[1] >= 60 && b[1] >= 60 ? 2 : 1]; q[0]++; q[1] += p.vince === c; }
  }
  return unisci(o);
}
// Due compagni con la maglia simile: non si sa chi dei due e' chi, ma dove stanno in due si sa. Le loro posizioni si sommano, e tutti e due hanno lo stesso numero, che e' vero
export function unisci(o) {
  if (!o?.inc || o.uniti) return o; const somma = (a, b) => (Array.isArray(a) ? a.map((x, i) => somma(x, b[i])) : a + b);
  for (const c of o.inc) { const [i, j] = c === "A" ? [0, 1] : [2, 3]; for (const k of ["g", "z", "v", "gf", "v6", "dr", "corsa"]) if (o[k]?.[i] && o[k][j]) { o[k][i] = somma(o[k][i], o[k][j]); o[k][j] = structuredClone(o[k][i]); } }
  o.uniti = true; return o;
}
// Quale coppia e' dalla parte del telefono in ogni scambio, dai colori di chi e' vicino meno quelli di chi e' lontano: quando girano campo la differenza si rovescia.
// Non serve sapere i colori prima: i due gruppi si trovano da soli, e il primo tocco sulla foto dice quale dei due e' la prima coppia. -> Map(inizio dello scambio -> "A" | "B"), vuota se si vestono tutti uguale
export function vicine(m) {
  const T = m.tracce, r = new Map(), t0 = m.tinte; if (!T?.length || !t0?.some(Boolean)) return r;
  const med = (l) => (l.length ? [...l].sort((a, b) => a - b)[l.length >> 1] : null), centro = (l) => (l.length ? [0, 1, 2, 3, 4, 5].map((k) => med(l.map((v) => v[k]).filter((v) => v != null))) : null), S = [];
  for (const p of m.punti) { if (p.aggiunto) continue; const v = [], l = []; for (const s of T) if (s[0] >= p.t - 1 && s[0] <= p.fine + 0.5) for (let i = 1; i + 2 < s.length; i += 3) (s[i + 1] < 100 ? v : l).push(vesteDi({ c: s[i + 2] })); const a = centro(v), b = centro(l); if (a && b) S.push({ t: p.t, d: meno(a, b), n: Math.min(v.length, l.length) }); }
  if (S.length < 12) return r;
  const coppia = (i, j) => media([t0[i], t0[j]].filter(Boolean).map((x) => veste(...x))), A = coppia(0, 1), B = coppia(2, 3); if (!A || !B) return r; const rif = meno(A, B);
  // due gruppi: si parte dal riferimento e si aggiusta su quello che si vede
  let c = [rif, rif.map((x) => (x == null ? null : -x))]; const dist2 = (d, k) => { let n = 0, q = 0; d.forEach((x, i) => { if (x != null && c[k][i] != null) { n += (x - c[k][i]) ** 2; q++; } }); return q ? n / q : 1e9; };
  for (let g = 0; g < 12; g++) { const q = [[], []]; for (const x of S) q[dist2(x.d, 0) <= dist2(x.d, 1) ? 0 : 1].push(x.d); if (q[0].length < 3 || q[1].length < 3) return r; c = q.map(media); }
  const asse = meno(c[0], c[1]), lungo = Math.sqrt(per(asse, asse)); if (lungo < 14) return r; const u = asse.map((x) => (x == null ? null : x / lungo)), mezzo = media(c); if (per(rif, u) < 0) return r; // i gruppi non somigliano a chi e' stato toccato: meglio niente
  for (const x of S) { const f = per(meno(x.d, mezzo), u) / (lungo / 2); if (Math.abs(f) > 0.3) r.set(x.t, f > 0 ? "A" : "B"); }
  return r;
}
// Da che lato parte la battuta, visto dal telefono: chi batte sta in fondo, quindi e' quello piu' lontano dalla rete nella coppia che serve. Positivo = destra, visto da lui
function latoVisto(T, p) {
  let n = 0; for (const s of T) { if (s[0] < p.t - 1 || s[0] > p.t + 1.6) continue; const q = []; for (let i = 1; i + 2 < s.length; i += 3) if ((s[i + 1] < 100) === (p.serve === "vicini")) q.push(s[i + 1] < 100 ? { x: s[i], d: 100 - s[i + 1] } : { x: 100 - s[i], d: s[i + 1] - 100 });
    q.sort((a, b) => b.d - a.d); if (q.length && q[0].d >= 62 && (q.length < 2 || q[0].d - q[1].d >= 12) && Math.abs(q[0].x - 50) >= 5) n += q[0].x > 50 ? 1 : -1; } return n;
}
// Il telefono corregge le due cose in cui l'AI si confonde: quale coppia e' vicina, e destra e sinistra di chi batte dall'altra parte (su un pezzo intero di video le puo' leggere al contrario).
// Vale solo dove il telefono dimostra di vedere bene: su certi campi e con certi vestiti si sbaglia piu' dell'AI, e allora resta quello che ha letto lei. Chi serve, vicini o lontani, l'AI non lo sbaglia quasi mai
export function correggi(m) {
  const T = m.tracce; if (!T?.length) return m.punti; const l = m.punti.map((p) => { if (p.aggiunto) return p; const { letto, ...x } = p; return { ...x, ...letto }; });
  // la coppia vicina: si gira campo poche volte in un set. Se per il telefono cambia di continuo sta tirando a indovinare, e se dice il contrario dell'AI quasi sempre ha preso le coppie al rovescio
  const w = vicine(m), noti = [...w.keys()].sort((a, b) => a - b), cambi = noti.filter((t, i) => i && w.get(t) !== w.get(noti[i - 1])).length, letti = l.filter((p) => !p.aggiunto && p.chiVicino && w.has(p.t)), pari = letti.filter((p) => p.chiVicino === w.get(p.t)).length;
  if (noti.length >= 12 && cambi <= noti.length * 0.16 && pari >= letti.length * 0.6) for (const p of l) { if (p.aggiunto) continue; const a = noti.filter((x) => x <= p.t).at(-1), b = noti.find((x) => x >= p.t); if (a != null && b != null && w.get(a) === w.get(b)) p.chiVicino = w.get(a); }
  // il lato: da vicino l'AI ci prende. Se li' il telefono e' d'accordo con lei allora vede bene, e gli si crede anche per chi batte da lontano
  const veri = l.filter((p) => !p.aggiunto && p.serve && p.lato).map((p) => ({ p, n: latoVisto(T, p) })), uguale = (x) => (x.n > 0) === (x.p.lato === "destra"), qui = veri.filter((x) => x.n && x.p.serve === "vicini");
  if (qui.length < 10 || qui.filter(uguale).length < qui.length * 0.9) return l;
  // di seguito, stessa parte e stessa coppia: e' un turno di battuta, o due dello stesso pezzo. Se il telefono vede il contrario in piu' della meta', si gira tutto
  const giri = []; for (const x of veri) { const g = giri.at(-1); if (g && g[0].p.serve === x.p.serve && g[0].p.chiVicino === x.p.chiVicino) g.push(x); else giri.push([x]); }
  for (const g of giri) { if (g[0].p.serve !== "lontani") continue; const v = g.filter((x) => x.n), si = v.filter(uguale).length, no = v.length - si; if (no > si && no >= 2) for (const { p } of g) p.lato = p.lato === "destra" ? "sinistra" : "destra"; } // dove il telefono non ha visto resta com'e': lo rimette a posto la divisione in game
  return l;
}
// Chi dei due batte per primo, visto dal telefono: quando lo scambio comincia uno dei due sta in fondo e l'altro a rete. Un voto a scambio, e i game di una coppia si alternano sempre:
// se i voti seguono quell'alternanza si sa, se no si chiede. -> { A: { g, voti, su }, B: ... }, g null = non si capisce
export function battitori(m) {
  const T = m.tracce; if (!T?.length || m.singolo) return null; const { passi } = sviluppa(m), dentro = [];
  for (const s of T) { const p = passi.find((q) => s[0] >= q.t - 1.2 && s[0] <= q.fine + 0.5); if (!p) continue; const v = [], l = []; for (let i = 1; i + 2 < s.length; i += 3) { const y = s[i + 1]; (y < 100 ? v : l).push(y < 100 ? { x: s[i], d: 100 - y, c: s[i + 2], l: 0 } : { x: 100 - s[i], d: y - 100, c: s[i + 2], l: 1 }); } dentro.push({ t: s[0], p, [p.vicini]: v, [p.vicini === "A" ? "B" : "A"]: l }); }
  const r = {}, turni = { A: -1, B: -1 }, voti = { A: [0, 0], B: [0, 0] }, chi = {}; for (const c of ["A", "B"]) { const q = riconosci(m, c, dentro.map((s) => s[c]).filter((x) => x.length)); chi[c] = q.sicuro ? q : null; }
  passi.forEach((p, i) => {
    const c = p.serve; if (!i || passi[i - 1].evento.game) turni[c] += p.tb ? 0 : 1; if (p.tb || p.aggiunto || !chi[c]) return; const primo = c === "A" ? 0 : 2; let n = 0;
    for (const s of dentro) { if (s.p !== p || s.t > p.t + 1.6) continue; const l = chi[c].scegli(s[c]); if (l.length < 2) continue; const [a, b] = l[0][1].d > l[1][1].d ? l : [l[1], l[0]]; if (a[1].d >= 62 && a[1].d - b[1].d >= 12) n += a[0] === primo ? 1 : -1; }
    if (n) voti[c][(n > 0 ? 0 : 1) ^ (turni[c] % 2)]++; // chi avrebbe battuto nel primo turno di quella coppia
  });
  for (const c of ["A", "B"]) { const [a, b] = voti[c], su = a + b, k = a >= b ? 0 : 1; r[c] = { g: su >= 6 && Math.max(a, b) / su >= 0.85 ? (c === "A" ? k : 2 + k) : null, voti: Math.max(a, b), su }; }
  return r;
}
// Le mappe di una persona su piu' partite: si sommano solo quelle dove si sa chi e' chi
export function sommaMappe(lista) {
  const o = { n: 0, partite: 0, st: 0, g: new Array(L * P).fill(0), z: [0, 0, 0], v: [[0, 0], [0, 0], [0, 0]], form: [[0, 0], [0, 0], [0, 0]], ins: [0, 0, 0], colpi: [], gf: new Array(L * P).fill(0), v6: Array.from({ length: 6 }, () => [0, 0]), dr: [0, 0], corsa: [0, 0] };
  for (const { m, g, mp, passi } of lista) {
    if (!mp || mp.inc?.includes(g < 2 ? "A" : "B")) continue; const c = g < 2 ? "A" : "B"; o.partite++; o.n += mp.n; o.st += mp.st || 0;
    mp.g[g].forEach((x, i) => (o.g[i] += x)); if (mp.gf) { mp.gf[g].forEach((x, i) => (o.gf[i] += x)); mp.v6[g].forEach(([n, v], i) => { o.v6[i][0] += n; o.v6[i][1] += v; }); for (const k of [0, 1]) { o.dr[k] += mp.dr[g][k]; o.corsa[k] += mp.corsa[g][k]; } } for (let i = 0; i < 3; i++) { o.z[i] += mp.z[g][i]; o.ins[i] += mp.ins[c][i]; for (const k of [0, 1]) { o.v[i][k] += mp.v[g][i][k]; o.form[i][k] += mp.form[c][i][k]; } }
    o.colpi.push(...colpiDi(mp, passi, g));
  }
  return o.partite ? o : null;
}
// Da dove ha chiuso e da dove ha sbagliato
export const colpiDi = (mp, passi, g) => (passi || []).filter((p) => p.chi === g && (p.come === "vincente" || p.come === "errore")).map((p) => { const f = mp.fine[Math.round(p.t)]; return f && f[g * 2] >= 0 ? { x: f[g * 2], d: f[g * 2 + 1], bene: p.come === "vincente", colpo: p.colpo } : null; }).filter(Boolean);
