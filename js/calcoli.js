// I numeri dietro ai grafici. Solo conti, niente schermate: si provano da soli e valgono uguale su ogni telefono.
// Tutto nasce da cose gia' lette dal video (posizioni, scambi, turni di servizio, game): non costa niente in piu'.
import * as St from "./stat.js";
import { mappa, colpiDi, pareggia } from "./mappe.js";
export { pareggia };
import { coppiaDi } from "./regole.js";

export const somma = (l) => l.reduce((a, b) => a + b, 0), media = (l) => (l.length ? somma(l) / l.length : null);
export const perc = (a, b) => (b ? Math.round((100 * a) / b) : null);
export const compagno = (g) => [1, 0, 3, 2][g];
export const LINEA = 6.95; // la linea del servizio, in metri dalla rete

// Una partita vista da chi guarda: g = il suo posto
const letti = new WeakMap();
export function leggi(m0, g) {
  const q = letti.get(m0); if (q?.g === g) return q;
  const m = pareggia(m0), tab = St.tabellino(m), P = tab.passi, io = coppiaDi(g), loro = io === "A" ? "B" : "A", co = compagno(g);
  // chi ha vinto il game di ogni punto si sa sempre, anche quando i singoli punti sono ricostruiti
  const game = []; let da = 0;
  P.forEach((p, i) => { if (p.evento.game) { game.push({ n: game.length + 1, punti: P.slice(da, i + 1), v: p.evento.game, mio: p.evento.game === io, serve: p.battitore, coppia: p.serve, tb: !!p.tb, set: p.set }); da = i + 1; } });
  let a = 0, b = 0, set = 1; for (const x of game) { if (x.set !== set) { a = b = 0; set = x.set; } x.mio ? a++ : b++; x.fatto = [a, b]; x.brk = !x.tb && x.coppia !== x.v; }
  const chi = new Map(game.flatMap((x) => x.punti.map((p) => [p, x])));
  const L = { m, g, co, io, loro, tab, P, game, di: (p) => chi.get(p), colpi: P.some((p) => p.chi != null && p.come !== "non si vede") };
  L.quando = { tutto: () => true, servizio: (p) => p.serve === io, risposta: (p) => p.serve !== io, vinti: (p) => chi.get(p)?.mio === true, persi: (p) => chi.get(p)?.mio === false };
  const memo = {}; L.mp = (q) => (memo[q] ??= mappa(m, tab, q === "tutto" ? null : L.quando[q]));
  letti.set(m0, L); return L;
}
// Ogni istante visto nel video: da quanto e' cominciato lo scambio e dove sono le due coppie, in metri dalla rete e da sinistra
export function istanti(L) {
  if (L._ist) return L._ist; const out = [];
  for (const s of L.m.tracce || []) { const p = L.P.find((q) => s[0] >= q.t - 0.5 && s[0] <= q.fine + 0.5); if (!p) continue; const v = [], l = []; for (let i = 1; i + 2 < s.length; i += 3) (s[i + 1] < 100 ? v : l).push({ d: Math.abs(100 - s[i + 1]) / 10, x: (s[i + 1] < 100 ? s[i] : 100 - s[i]) / 10 }); const A = p.vicini === "A" ? v : l, B = p.vicini === "A" ? l : v; out.push({ t: s[0], s: s[0] - p.t, p, noi: L.io === "A" ? A : B, loro: L.io === "A" ? B : A }); }
  return (L._ist = out);
}
const quali = (L, q) => istanti(L).filter((x) => L.quando[q](x.p));

// ---------- in campo ----------
export function zone(L, g, q) { const z = L.mp(q)?.z[g], n = z ? somma(z) : 0; return n >= 12 ? { n, z: z.map((x) => x / n) } : null; }
export function perGame(L) {
  return L.game.map((x) => { const ist = istanti(L).filter((i) => x.punti.includes(i.p)), mp = mappa(L.m, L.tab, (p) => x.punti.includes(p)), d = mp?.dr[L.g], c = mp?.dr[L.co], s = x.punti.map((p) => p.fine - p.t).filter((v) => v > 0), noi = ist.flatMap((i) => i.noi.map((y) => y.d)), loro = ist.flatMap((i) => i.loro.map((y) => y.d));
    return { ...x, dist: d?.[1] >= 5 ? d[0] / d[1] / 10 : null, distCo: c?.[1] >= 5 ? c[0] / c[1] / 10 : null, noi: media(noi), loro: media(loro), scambio: media(s), gioco: somma(s), visti: ist.length }; });
}
// ---------- la rete ----------
// In ogni istante ce l'ha la coppia piu' avanti di almeno un metro. Nel padel chi sta davanti attacca
export function comando(L, q = "tutto") {
  const r = { noi: 0, pari: 0, loro: 0, n: 0 }; for (const x of quali(L, q)) { if (!x.noi.length || !x.loro.length) continue; const d = media(x.loro.map((y) => y.d)) - media(x.noi.map((y) => y.d)); r.n++; d > 1 ? r.noi++ : d < -1 ? r.loro++ : r.pari++; }
  return r.n >= 15 ? { ...r, z: [r.noi / r.n, r.pari / r.n, r.loro / r.n] } : null;
}
export const PASSI = 6; // finestre da due secondi
export function salita(L, chi, q) {
  const b = Array.from({ length: PASSI }, () => []); for (const x of quali(L, q)) { const k = Math.floor(x.s / 2); if (k >= 0 && k < PASSI) b[k].push(...x[chi].map((y) => y.d)); }
  const r = b.map((l) => (l.length >= 6 ? media(l) : null)); return r.every((x) => x != null) ? r : null;
}
// ---------- la coppia ----------
// Avanti = tutti e due tra rete e linea del servizio, indietro = tutti e due dietro la linea, staccati = uno di qua e uno di la'
export function insieme(L, chi = "noi", q = "tutto") {
  const r = [0, 0, 0], sp = []; for (const x of quali(L, q)) { const c = x[chi]; if (c.length !== 2) continue; const n = c.filter((y) => y.d < LINEA).length; r[n === 2 ? 0 : n === 0 ? 2 : 1]++; sp.push(Math.hypot(c[0].x - c[1].x, c[0].d - c[1].d)); }
  const n = somma(r); return n >= 15 ? { n, z: r.map((v) => v / n), spazio: media(sp), sp } : null;
}
export const FASCE = [["Meno di 3 m", 0, 3], ["Da 3 a 5 m", 3, 5], ["Più di 5 m", 5, 99]];
export const fasce = (sp) => FASCE.map(([, a, b]) => sp.filter((x) => x >= a && x < b).length);
// ---------- gli scambi ----------
export const DUR = [["0-5", 0, 5], ["6-10", 5, 10], ["11-15", 10, 15], ["16-20", 15, 20], ["21-30", 20, 30], ["31+", 30, 999]];
export function scambi(L) {
  const s = L.P.map((p) => ({ p, d: p.fine - p.t, mio: L.di(p)?.mio })).filter((x) => x.d > 0);
  return { n: s.length, media: media(s.map((x) => x.d)), max: Math.max(...s.map((x) => x.d)), vinti: media(s.filter((x) => x.mio).map((x) => x.d)), persi: media(s.filter((x) => x.mio === false).map((x) => x.d)), b: DUR.map(([nome, a, b]) => { const l = s.filter((x) => x.d > a && x.d <= b); return { nome, n: l.length, mio: l.filter((x) => x.mio).length, l }; }) };
}
// ---------- il servizio ----------
export const turni = (L) => [L.g, L.co, ...(L.g < 2 ? [2, 3] : [0, 1])].map((g) => ({ g, t: L.game.filter((x) => !x.tb && x.serve === g).map((x) => ({ n: x.n, ok: coppiaDi(g) === x.v, punti: x.punti.length })) }));
// ---------- i colpi (solo se qualcuno ha segnato chi chiude) ----------
export const colpi = (L) => St.perColpo(L.tab.giocatori[L.g]);
export const TEMPI = [["Primi 4 secondi", 0, 4], ["Da 5 a 11 secondi", 4, 11], ["Dopo 11 secondi", 11, 999]];
export function sbagli(L) { const s = L.P.filter((p) => p.chi === L.g && p.come === "errore").map((p) => p.fine - p.t); return { n: s.length, b: TEMPI.map(([, a, b]) => s.filter((x) => x > a && x <= b).length) }; }
export function finali(L) { const r = { vincNoi: 0, errLoro: 0, vincLoro: 0, errNoi: 0, n: 0 }; for (const p of L.P) { if (p.come !== "vincente" && p.come !== "errore") continue; r.n++; const noi = p.vince === L.io; if (p.come === "vincente") noi ? r.vincNoi++ : r.vincLoro++; else noi ? r.errLoro++ : r.errNoi++; } return r.n >= 12 ? r : null; }
export const puntiColpi = (L, g = L.g, q = "tutto") => colpiDi(L.mp("tutto"), L.P.filter(L.quando[q]), g);

// ---------- i tre consigli ----------
// Ogni consiglio nasce da un numero della partita: se il numero non regge, non esce. peso = quanto e' grande lo scarto
export function consigli(L) {
  const l = [], P = (x) => Math.round(100 * x), z = zone(L, L.g, "tutto"), zv = zone(L, L.g, "vinti"), zp = zone(L, L.g, "persi"), i = insieme(L), cr = comando(L, "risposta"), cs = comando(L, "servizio"), sv = salita(L, "noi", "servizio"), t = turni(L), sb = sbagli(L), co = L.colpi ? colpi(L) : [], sc = scambi(L);
  if (z && z.z[1] >= 0.3) l.push({ id: "mezzo", peso: (z.z[1] - 0.3) * 3, titolo: "Evita la metà campo", ora: P(z.z[1]), meta: Math.max(25, P(z.z[1]) - 12), verso: -1, unita: "%", cosa: "Tempo a metà campo", grafico: "zone", perche: `Passi a metà campo il ${P(z.z[1])}% del tempo. Qui la palla arriva spesso sui piedi ed è difficile sia attaccare sia difendere.`, fai: ["Dopo una palla lenta e alta, sali fino a 2 o 3 metri dalla rete", "Se sei in ritardo, torna dietro la linea di servizio e usa il rimbalzo sul vetro"] });
  if (z && zv && zp && zv.z[0] - zp.z[0] >= 0.05) l.push({ id: "rete", peso: (zv.z[0] - zp.z[0]) * 5, titolo: "Gioca di più a rete", ora: P(z.z[0]), meta: Math.min(60, P(z.z[0]) + 10), verso: 1, unita: "%", cosa: "Tempo a rete", grafico: "zone", perche: `Nei game vinti sei a rete il ${P(zv.z[0])}% del tempo, in quelli persi il ${P(zp.z[0])}%.`, fai: ["Dopo il servizio avanza subito verso la rete, poi fermati in posizione", "Sali a rete insieme al compagno"] });
  if (cr && cr.z[2] - cr.z[0] >= 0.04) l.push({ id: "globo", peso: (cr.z[2] - cr.z[0]) * 3 + 0.15, titolo: "Rispondi con il pallonetto", ora: P(cr.z[0]), meta: Math.min(60, P(cr.z[0]) + 10), verso: 1, unita: "%", cosa: "Posizione in risposta", grafico: "comando", perche: `Quando servono gli avversari, siete più avanti voi per il ${P(cr.z[0])}% del tempo, loro per il ${P(cr.z[2])}%.`, fai: ["Gioca un pallonetto profondo sopra il giocatore a rete", "Quando la palla li supera, salite a rete insieme"] });
  if (i && i.z[1] >= 0.28) l.push({ id: "insieme", peso: (i.z[1] - 0.22) * 2.4, titolo: "Muovetevi insieme", ora: P(i.z[1]), meta: Math.max(15, P(i.z[1]) - 10), verso: -1, unita: "%", cosa: "Uno avanti e uno indietro", grafico: "insieme", perche: `Per il ${P(i.z[1])}% del tempo un giocatore era avanti e l'altro indietro. Questa posizione lascia libero lo spazio in diagonale tra voi.`, fai: ["Chi colpisce chiama la salita o la ritirata, il compagno lo segue", "Se il compagno arretra, arretra anche tu"] });
  if (sv && sv[0] - sv[2] < 1.2) l.push({ id: "salita", peso: 0.25 + (1.2 - (sv[0] - sv[2])) * 0.2, titolo: "Sali subito dopo il servizio", ora: +sv[2].toFixed(1), meta: +(sv[2] - 0.8).toFixed(1), verso: -1, unita: " m", cosa: "Distanza dalla rete dopo 4 secondi", grafico: "salita", perche: `Quattro secondi dopo il servizio siete ancora a ${sv[2].toFixed(1).replace(".", ",")} metri dalla rete.`, fai: ["Un servizio profondo e controllato dà più tempo per salire", "Fermati quando l'avversario colpisce la palla"] });
  const mio = t[0].t, tenuti = mio.filter((x) => x.ok).length; if (mio.length >= 2 && tenuti / mio.length <= 0.5) l.push({ id: "turni", peso: 0.55 - tenuti / mio.length / 2, titolo: "Migliora il servizio", ora: tenuti, meta: Math.min(mio.length, tenuti + 2), verso: 1, unita: ` su ${mio.length}`, cosa: "Turni tenuti", grafico: "turni", perche: `Hai vinto ${tenuti} turni su ${mio.length}.`, fai: ["Cerca una prima di servizio sicura, anche più lenta", "Alterna i servizi verso il vetro laterale e verso il centro"] });
  if (sb.n >= 6 && sb.b[0] / sb.n >= 0.3) l.push({ id: "presto", peso: (sb.b[0] / sb.n) * 1.6, titolo: "Riduci gli errori iniziali", ora: P(sb.b[0] / sb.n), meta: Math.max(15, P(sb.b[0] / sb.n) - 12), verso: -1, unita: "%", cosa: "Errori nei primi 4 secondi", grafico: "sbagli", perche: `${sb.b[0]} dei tuoi ${sb.n} errori arrivano nei primi 4 secondi dello scambio.`, fai: ["Gioca i primi due colpi al centro e alti sopra la rete", "Cerca il vincente dal terzo colpo in poi"] });
  const pg = [...co].filter((c) => c.male >= 3 && c.male > c.bene).sort((a, b) => b.male - b.bene - (a.male - a.bene))[0]; if (pg) l.push({ id: "colpo", peso: 0.3 + (pg.male - pg.bene) * 0.09, titolo: `Da migliorare: ${pg.nome.toLowerCase()}`, ora: pg.male, meta: Math.max(1, pg.male - 2), verso: -1, unita: "", cosa: `Errori, ${pg.nome.toLowerCase()}`, grafico: "colpi", perche: `${pg.male} errori e ${pg.bene} vincenti. È il colpo con cui perdi più punti.`, fai: ["Gioca questo colpo con meno forza e lontano dalle righe", "Nel riscaldamento prova 20 ripetizioni senza errori"] });
  // tre, mai due che dicono la stessa cosa
  const visti = new Set(), out = []; for (const c of l.sort((a, b) => b.peso - a.peso)) { if (out.length < 3 && !visti.has(c.grafico)) { visti.add(c.grafico); out.push(c); } } for (const c of l) if (out.length < 3 && !out.includes(c)) out.push(c);
  return out;
}
// Il numero dietro a un consiglio, per dire la partita dopo se l'obiettivo e' centrato
export function misura(L, id) {
  const P = (x) => (x == null ? null : Math.round(100 * x)); switch (id) {
    case "mezzo": return P(zone(L, L.g, "tutto")?.z[1]); case "rete": return P(zone(L, L.g, "tutto")?.z[0]); case "globo": return P(comando(L, "risposta")?.z[0]); case "insieme": return P(insieme(L)?.z[1]);
    case "salita": { const s = salita(L, "noi", "servizio"); return s ? +s[2].toFixed(1) : null; } case "turni": { const t = turni(L)[0].t; return t.length ? t.filter((x) => x.ok).length : null; } case "presto": { const s = sbagli(L); return s.n >= 6 ? P(s.b[0] / s.n) : null; } } return null;
}
