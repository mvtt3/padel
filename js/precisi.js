// Chi ha vinto ogni singolo scambio. Dal video si capisce solo in parte, ma chi ha vinto i game si sa: un game di sei scambi e' per forza 4 a 2, quindi basta rivedere
// pochi scambi scelti bene e tutti gli altri vengono da soli. Qui si calcola quanto e' sicuro ogni scambio e qual e' la clip che ne sistema di piu'.
import { bassa } from "./ripresa.js";
const altra = (c) => (c === "A" ? "B" : "A");
// Uno scambio si sa quando e' confermato e non e' piu' una stima. Le partite lette prima del 1 gennaio 2027 hanno tutti e due i segni insieme: li' vale la stima
const noto = (p) => !!p.certo && !p.stima;
// Quanto vale quello che l'AI ha detto di passaggio, misurato su 433 scambi veri. Col telefono sotto 1,2 metri vale meno: a dirlo si fanno una o due clip in piu', ma alla fine sono giusti 87 scambi su 100 invece di 84
export const vale = (c, basso = false) => (basso ? (c >= 65 ? 0.62 : c >= 60 ? 0.6 : 0.54) : c >= 65 ? 0.78 : c >= 60 ? 0.66 : 0.54);
// l = per ogni scambio la probabilita' che lo vinca chi ha vinto il game. Torna la stessa cosa sapendo che il game finisce proprio li' e lo vince lui
export function strade(l, { parita = "oro", tb = false } = {}) {
  const n = l.length, fino = tb === true ? 7 : tb || 4, secco = tb ? 0 : parita === "oro" ? 7 : parita === "star" ? 11 : 0, fine = (a, b) => Math.max(a, b) >= fino && (Math.abs(a - b) >= 2 || a + b === secco), F = [new Map([[0, 1]])], K = 64;
  for (let i = 0; i < n - 1; i++) { const g = new Map(); for (const [k, x] of F[i]) { const a = Math.floor(k / K), b = k % K; for (const [c, d, p] of [[a + 1, b, l[i]], [a, b + 1, 1 - l[i]]]) if (p > 0 && !fine(c, d)) g.set(c * K + d, (g.get(c * K + d) || 0) + x * p); } F.push(g); }
  const B = new Array(n); B[n - 1] = new Map(); for (const k of F[n - 1].keys()) { const a = Math.floor(k / K), b = k % K; if (a + 1 > b && fine(a + 1, b)) B[n - 1].set(k, l[n - 1] || 1e-9); }
  for (let i = n - 2; i >= 0; i--) { B[i] = new Map(); for (const k of F[i].keys()) { const x = l[i] * (B[i + 1].get(k + K) || 0) + (1 - l[i]) * (B[i + 1].get(k + 1) || 0); if (x > 0) B[i].set(k, x); } }
  const Z = B[0]?.get(0) || 0; if (!(Z > 0)) return null;
  return l.map((p, i) => { if (i === n - 1) return 1; let s = 0; for (const [k, x] of F[i]) s += x * p * (B[i + 1].get(k + K) || 0); return Math.min(1, s / Z); });
}
const somma = (M) => M.reduce((t, x) => t + Math.max(x, 1 - x), 0);
// I game della partita, con quello che si sa di ogni scambio. Con tutti = true ci sono anche gli scambi di un game rimasto a meta': li' ognuno vale per se'
export function giochi(m, passi, tutti = false) {
  const di = new Map(m.punti.map((p) => [p.t, p])), G = [], giu = bassa(m); let g = [];
  const chiudi = (v) => {
    if (g.at(-1).x.dubbio) return void (g = []); // di questo game non si sa ancora chi l'ha vinto
    const l = g.map(({ x, q }) => { if (noto(x)) return x.certo === v ? 1 : 0; const vicini = x.serve ? (x.serve === "vicini" ? q.serve : altra(q.serve)) : null; if (!x.w || !vicini) return 0.5; const suo = (x.w === "vicini" ? vicini : altra(vicini)) === v; return suo ? vale(x.wc, giu) : 1 - vale(x.wc, giu); });
    const o = { tb: g[0].q.tb ? g[0].q.tbA || 7 : false, parita: m.regole?.parita }, M = strade(l, o); G.push({ v, o, l, M: M || l, rotto: !M, punti: g.map(({ x }) => x), vicini: g[0].x.serve ? (g[0].x.serve === "vicini" ? g[0].q.serve : altra(g[0].q.serve)) : null, n: G.length + 1 }); g = [];
  };
  for (const q of passi) { const x = di.get(q.t); if (!x) continue; g.push({ x, q }); if (q.evento.game) chiudi(q.evento.game); }
  if (tutti && g.length) { const l = g.map(({ x, q }) => (noto(x) ? +(x.certo === "A") : !x.w || !x.serve ? 0.5 : ((x.w === "vicini") === (x.serve === "vicini") ? q.serve : altra(q.serve)) === "A" ? vale(x.wc, giu) : 1 - vale(x.wc, giu))); G.push({ v: "A", o: { tb: g[0].q.tb ? g[0].q.tbA || 7 : false, parita: m.regole?.parita }, l, M: [...l], rotto: true, aperto: true, punti: g.map(({ x }) => x), vicini: g[0].x.serve ? (g[0].x.serve === "vicini" ? g[0].q.serve : altra(g[0].q.serve)) : null, n: G.length + 1 }); }
  return G;
}
// La clip che conviene rivedere adesso: quella che, qualunque sia la risposta, rende sicuri piu' scambi
export function prossima(G, salta = () => false) {
  let m = null; for (const g of G) { const E = somma(g.M), stra = (l) => (g.rotto ? l : strade(l, g.o)); g.punti.forEach((p, i) => { if (noto(p) || p.aggiunto || i === g.punti.length - 1 || salta(p)) return; const x = g.M[i]; if (x < 0.04 || x > 0.96) return; let e = 0; for (const [v, k] of [[1, x], [0, 1 - x]]) { const l = [...g.l]; l[i] = v; const M = stra(l); e += k * (M ? somma(M) : E); } const guadagno = e - E; if (!m || guadagno > m.guadagno + 1e-9) m = { p, guadagno }; }); }
  return m && m.guadagno > 0.02 ? m : null;
}
// Su quanti scambi ci si puo' aspettare di aver ragione, da 0 a 1
export const precisione = (G) => { let s = 0, n = 0; for (const g of G) { s += somma(g.M); n += g.M.length; } return n ? s / n : 0; };
// Quante clip mancano circa per arrivare a una certa precisione: si prova da soli, dando per vera la risposta piu' probabile
export function quante(G, fino = 0.95, max = 40) { G = G.map((g) => ({ ...g, l: [...g.l], punti: g.punti.map((p) => ({ ...p })) })); let n = 0; while (n < max && precisione(G) < fino) { const x = prossima(G); if (!x) break; const g = G.find((y) => y.punti.includes(x.p)), i = g.punti.indexOf(x.p); x.p.certo = "x"; delete x.p.stima; g.l[i] = g.M[i] >= 0.5 ? 1 : 0; g.M = (g.rotto ? null : strade(g.l, g.o)) || g.l; n++; } return n; }
// Gli scambi ormai sicuri smettono di essere una stima. Chi li ha vinti non si tocca: lo ha gia' deciso il giudice, qui si guarda solo se torna
export const SICURO = 0.955;
export function assesta(m, passi) { for (const g of giochi(m, passi)) if (!g.rotto) g.punti.forEach((p, i) => { const x = p.v === g.v ? g.M[i] : 1 - g.M[i]; if (p.stima && !p.aggiunto && x >= SICURO) delete p.stima; }); return m; }
// Se le risposte non tornano con le regole vuol dire che in quel game manca uno scambio o ce n'e' uno di troppo (rotto): li' ognuno vale per se'.
// Una risposta di chi guarda: cambia quello che si sa di tutto il game
export function rispondi(G, p, v) { const g = G.find((y) => y.punti.includes(p)), i = g.punti.indexOf(p); p.certo = v; delete p.stima; g.l[i] = v === g.v ? 1 : 0; const M = g.rotto ? null : strade(g.l, g.o); g.rotto = !M; g.M = M || [...g.l]; return g; }
// ---------- togliere tutte le stime ----------
// Si va game per game, nell'ordine in cui si e' giocato: in ogni game si chiede la clip che ne sistema di piu', finche' non c'e' piu' niente di incerto. Misurato su 10 set veri: circa 20 clip a set, e gli scambi dedotti da soli sono giusti 95 volte su 100
const sicuro = (x) => Math.max(x, 1 - x) >= SICURO;
// Un punto aggiunto dall'app per far tornare il game nel video non c'e': non si puo' chiedere a nessuno, lo decidono gli altri scambi del game
export const incerti = (g, salta = () => false) => g.punti.filter((p, i) => !noto(p) && !p.aggiunto && !salta(p) && !sicuro(g.M[i]));
export const rimaste = (G, salta) => G.reduce((n, g) => n + incerti(g, salta).length, 0);
function scelta(g, salta) { const x = prossima([g], (p) => salta(p)); if (x) return x.p; const l = incerti(g, salta); return l.length ? l.reduce((a, p) => { const c = (q) => Math.max(g.M[g.punti.indexOf(q)], 1 - g.M[g.punti.indexOf(q)]); return c(p) < c(a) ? p : a; }) : null; }
// La prossima clip da far vedere, null = finito
export function avanti(G, salta = () => false) { for (const g of G) if (incerti(g, salta).length) { const p = scelta(g, salta); if (p) return { g, p }; } return null; }
// Quante clip mancano: ogni game si conta da solo, dando per vera la risposta piu' probabile
export function quanteClip(G, salta = () => false) {
  let n = 0; for (const y of G) { const g = { ...y, l: [...y.l], M: [...y.M], punti: y.punti.map((p) => ({ ...p })) }; for (let k = 0; k < 40 && incerti(g, salta).length; k++) { const p = scelta(g, salta); if (!p) break; const i = g.punti.indexOf(p); p.certo = "x"; delete p.stima; g.l[i] = g.M[i] >= 0.5 ? 1 : 0; const M = g.rotto ? null : strade(g.l, g.o); g.M = M || g.l.map((v, j) => (noto(g.punti[j]) ? v : g.M[j])); n++; } } return n;
}
// La fila di scambi piu' probabile che chiude il game proprio li' e lo da' a chi l'ha vinto: da qui non si esce, cosi' il risultato confermato non cambia mai. null = con quegli scambi il game non si puo' chiudere
export function percorso(l, { parita = "oro", tb = false } = {}) {
  const n = l.length, fino = tb === true ? 7 : tb || 4, secco = tb ? 0 : parita === "oro" ? 7 : parita === "star" ? 11 : 0, fine = (a, b) => Math.max(a, b) >= fino && (Math.abs(a - b) >= 2 || a + b === secco); let F = new Map([["0,0", { s: 0, v: [] }]]);
  for (let i = 0; i < n; i++) { const g = new Map(), q = Math.min(0.98, Math.max(0.02, l[i])); for (const [k, x] of F) { const [a, b] = k.split(",").map(Number); for (const [c, d, si] of [[a + 1, b, true], [a, b + 1, false]]) { if (i < n - 1 ? fine(c, d) : !(si && fine(c, d))) continue; const s = x.s + Math.log(si ? q : 1 - q), y = g.get(`${c},${d}`); if (!y || s > y.s) g.set(`${c},${d}`, { s, v: [...x.v, si] }); } } F = g; }
  const r = [...F.values()].sort((a, b) => b.s - a.s)[0]; return r ? r.v : null;
}
// Scrive nella partita quello che si e' capito fin qui. Chi ha vinto i game non cambia: dentro ogni game si mette la fila piu' probabile che lo chiude allo stesso modo. Dove non c'e' piu' niente di incerto lo scambio smette di essere una stima.
// boh = quelli che chi guardava non ha capito: li mette l'app. L'arbitro qui non si chiama: rifacendo i conti da capo spostava un game gia' confermato (un 6-3 diventava 5-4)
export function posa(m, G, boh = () => false) {
  const di = new Map(m.punti.map((p) => [p.t, p]));
  for (const g of G) { if (g.punti.some((p) => di.get(p.t)?.dubbio)) continue; const v = g.aperto ? null : percorso(g.l, g.o), resta = new Set(incerti(g, boh)); g.punti.forEach((q, i) => { const p = di.get(q.t); if (!p) return; if (v) p.v = v[i] ? g.v : altra(g.v); else if (g.aperto && noto(q)) p.v = q.certo; if (resta.has(q)) return; p.certo = p.v; delete p.stima; if (boh(q)) p.boh = true; }); }
  return m;
}
// La partita com'e' dopo le risposte, senza chiamare l'arbitro. Un game rimasto a meta' non deve chiudersi da solo: il risultato confermato resta quello.
// Se non c'e' piu' niente da chiedere, nessuno scambio resta segnato come stima. passi = (m) => gli scambi con il punteggio, no = quelli che non si capivano, via = quelli che non erano punti
export function scritta(prima, G, passi, no = () => false, via = new Set()) {
  const senzaVia = () => { const m = structuredClone(prima); m.punti = m.punti.filter((p) => !via.has(p.t)); return m; }, firma = (m) => passi(m).filter((p) => p.evento.game).map((p) => p.evento.game).join("");
  let m = posa(senzaVia(), G, no); if (firma(m) !== firma(prima)) { m = posa(senzaVia(), G.filter((g) => !g.aperto), no); for (const g of G) if (g.aperto) for (const p of g.punti) { const x = m.punti.find((y) => y.t === p.t); if (x?.v) { x.certo = x.v; delete x.stima; } } }
  if (!rimaste(G, no)) { m.fissata = true; for (const p of m.punti) { if (p.v) p.certo = p.v; delete p.stima; } } if (m.tracce?.length) delete m.mappa; return m;
}
// "Non era un punto": si toglie solo se il game si chiude lo stesso, con lo stesso vincitore. Torna il game nuovo, o null se quello scambio serve
export function senza(g, p) { const i = g.punti.indexOf(p); if (i < 0 || i === g.punti.length - 1) return null; const via = (l) => l.filter((_, k) => k !== i), l = via(g.l); if (g.aperto) return { ...g, l, M: via(g.M), punti: via(g.punti) }; if (!percorso(l, g.o)) return null; const M = strade(l, g.o); return { ...g, l, M: M || [...l], rotto: !M, punti: via(g.punti) }; }
