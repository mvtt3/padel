// Il riepilogo del mese: solo conti, niente schermate. Non si salva da nessuna parte, si rifa' dalle partite ogni volta che serve.
// Le regole sono quelle di PitchEye: esce nei primi sette giorni del mese dopo, a chi ha giocato almeno tre partite
import { overall, voci, somma, perc, visto } from "./stat.js";
import { coppiaDi } from "./regole.js";
import { sommaMappe } from "./mappe.js";
export const GIORNI = 7, MINIME = 3, MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
export const mese = (n) => MESI[(n + 12) % 12], grande = (s) => s[0].toUpperCase() + s.slice(1);
// Il mese da raccontare oggi, o null se sono passati i primi sette giorni
export function daRaccontare(ora = Date.now(), giorni = GIORNI) { const d = new Date(ora); if (d.getDate() > giorni) return null; const p = new Date(d.getFullYear(), d.getMonth() - 1, 1); return { anno: p.getFullYear(), mese: p.getMonth() }; }

function partitaDi(x) {
  const c = coppiaDi(x.g), b = +(c === "B"), ids = x.m.giocatori, [qui, la] = c === "A" ? [[0, 1], [2, 3]] : [[2, 3], [0, 1]], s = x.tab.stato, veri = (l) => l.filter((i) => i !== x.g && ids[i] && ids[i] !== "-").map((i) => ids[i]);
  const set = [...s.set, ...(!s.vinta && s.game[0] + s.game[1] ? [s.game] : [])].map((y) => [y[b], y[1 - b]]), batte = [0, 0], risponde = [0, 0];
  for (const p of x.tab.passi) { const q = p.serve === c ? batte : risponde; q[1]++; q[0] += p.vince === c; }
  return { id: x.m.id, quando: x.m.quando, giorno: new Date(x.m.quando).getDate(), vinta: x.tab.vinta ? x.vinta : null, set, ris: visto(x.tab.risultato, c), r: x.r, g: x.g, m: x.m, tab: x.tab, compagni: veri(qui), avversari: veri(la), mvp: x.tab.mvp === x.g, batte, risponde };
}
const piu = (l, k) => l.reduce((a, g) => [a[0] + g[k][0], a[1] + g[k][1]], [0, 0]), tot = (l, f) => l.reduce((n, g) => n + f(g.r), 0);
function numeri(l) {
  const con = l.filter((g) => g.r.punti); if (!con.length) return null; const batte = piu(con, "batte"), risponde = piu(con, "risponde"), p = tot(con, (r) => r.punti), v = tot(con, (r) => r.puntiVinti);
  return { partite: con.length, batte, risponde, tutti: [v, p], voto: tot(con, (r) => r.voto) / con.length, punti: perc(v, p), servizio: perc(...batte), risposta: perc(...risponde), miei: [tot(con, (r) => r.servitiVinti), tot(con, (r) => r.serviti)], chiusi: [tot(con, (r) => r.vincenti), tot(con, (r) => r.errori)] };
}
// Con chi e contro chi: contano solo le persone incontrate almeno due volte
function legami(l, k) {
  const o = new Map(); for (const g of l) { if (g.vinta === null) continue; for (const id of g[k]) { const x = o.get(id) || { id, p: 0, v: 0, s: 0, punti: [0, 0] }; x.p++; g.vinta ? x.v++ : x.s++; x.punti[0] += g.r.puntiVinti; x.punti[1] += g.r.punti; o.set(id, x); } }
  return [...o.values()].filter((x) => x.p >= 2);
}
const quota = (a, b) => (b ? a / b : 0);
// Dove gioca: le mappe del mese sommate, solo dove si sa chi e' chi
const campo = (l, mappaDi) => { if (!mappaDi) return null; const s = sommaMappe(l.map((g) => ({ m: g.m, g: g.g, mp: mappaDi(g.m, g.tab), passi: [] }))), n = s ? s.z.reduce((a, b) => a + b, 0) : 0; return n >= 60 ? { g: s.g, z: s.z, v: s.v, st: s.st, n, partite: s.partite, quota: s.z.map((x) => Math.round((100 * x) / n)) } : null; };

// c = la carriera di una persona (St.carriera), mappaDi = chi sa fare la mappa di una partita, se c'e'
export function riepilogo(c, { anno, mese: m }, mappaDi = null) {
  const da = new Date(anno, m, 1).getTime(), a = new Date(anno, m + 1, 1).getTime(), prima = new Date(anno, m - 1, 1).getTime(), nel = (x, i, f) => x.m.quando >= i && x.m.quando < f, tutte = c?.partite || [];
  const partite = tutte.filter((x) => nel(x, da, a)).map(partitaDi).sort((x, y) => x.quando - y.quando); if (partite.length < MINIME) return null;
  const scorse = tutte.filter((x) => nel(x, prima, da)).map(partitaDi), finoA = (t) => { const l = tutte.filter((x) => x.m.quando < t); return l.length ? somma(l.map((x) => x.r)) : null; }, era = finoA(da), ora = finoA(a);
  const conVoto = partite.filter((g) => g.r.punti), meglio = conVoto.length ? conVoto.reduce((x, g) => (g.r.voto > x.r.voto || (g.r.voto === x.r.voto && quota(g.r.puntiVinti, g.r.punti) > quota(x.r.puntiVinti, x.r.punti)) ? g : x)) : null;
  const vEra = era && voci(era), vinte = partite.filter((g) => g.vinta).length; let fila = 0, filaMax = 0; for (const g of partite) { fila = g.vinta ? fila + 1 : 0; filaMax = Math.max(filaMax, fila); }
  return {
    anno, mese: m, partite, vinte, perse: partite.filter((g) => g.vinta === false).length, fila: filaMax, scorse: scorse.length, scorseVinte: scorse.filter((g) => g.vinta).length,
    n: numeri(partite), nPrima: numeri(scorse), campo: campo(partite, mappaDi), campoPrima: campo(scorse, mappaDi),
    compagni: legami(partite, "compagni").sort((x, y) => y.v / y.p - x.v / x.p || y.p - x.p),
    // la bestia nera: chi ti ha battuto piu' volte, a pari sconfitte chi lo fa piu' spesso
    rivali: legami(partite, "avversari").filter((x) => x.s).sort((x, y) => y.s - x.s || y.s / y.p - x.s / x.p),
    meglio, ovrPrima: era ? overall(era) : null, ovr: overall(ora), voci: voci(ora).filter((v) => v.v != null).map((v) => ({ id: v.id, nome: v.nome, prima: vEra?.find((y) => y.id === v.id)?.v ?? null, dopo: v.v })),
  };
}
// Perche' una voce dell'overall e' cambiata
export function perche(id, w) {
  const nel = mese(w.mese), n = w.n, p = w.nPrima, dice = (nome, a, b) => (b == null ? "Nessun dato questo mese" : a == null ? `${nome} ${b}% a ${nel}` : a === b ? `${nome} ${b}%, come il mese precedente` : `${nome} dal ${a}% al ${b}%`);
  if (id === "vincere") return dice("Vittorie", perc(w.scorseVinte, w.scorse), perc(w.vinte, w.partite.length));
  if (id === "punti") return dice("Punti vinti", p?.punti, n?.punti);
  if (id === "servizio") return dice("Punti al servizio", p && perc(...p.miei), n && perc(...n.miei));
  if (id === "risposta") return dice("Punti in risposta", p?.risposta, n?.risposta);
  return n && n.chiusi[0] + n.chiusi[1] ? `${n.chiusi[0]} vincenti e ${n.chiusi[1]} errori a ${nel}` : "Nessun dato questo mese";
}
// La frase del mese: la cosa che si nota di piu'
export function motto(w) {
  const su = (k) => (w.n && w.nPrima && w.n[k] != null && w.nPrima[k] != null ? w.n[k] - w.nPrima[k] : 0), mvp = w.partite.filter((g) => g.mvp).length;
  if (su("servizio") >= 5) return "Il mese del servizio"; if (su("risposta") >= 5) return "Il mese della risposta";
  if (mvp >= 2) return `${mvp} volte MVP in un mese`; if (w.fila >= 3) return `${w.fila} vittorie di fila`;
  return w.vinte / w.partite.length >= 0.65 ? "Il mese delle vittorie" : "Un mese intero in campo";
}
export const virgola = (v, d = 1) => Number(v).toFixed(d).replace(".", ",");
export function tessere(w, nome) {
  const t = [[`${w.partite.length}`, "partite"], [`${w.vinte}`, "vinte"]]; if (w.n?.servizio != null) t.push([`${w.n.servizio}%`, "al servizio"]); if (w.n) t.push([virgola(w.n.voto), "voto"]);
  if (w.compagni[0]) t.push([nome(w.compagni[0].id), "compagno"]); if (w.meglio) t.push([virgola(w.meglio.r.voto), "voto top"]); return t;
}
