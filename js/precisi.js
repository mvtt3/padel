// Chi ha vinto ogni singolo scambio. Dal video si capisce solo in parte, ma chi ha vinto i game si sa: un game di sei scambi e' per forza 4 a 2, quindi basta rivedere
// pochi scambi scelti bene e tutti gli altri vengono da soli. Qui si calcola quanto e' sicuro ogni scambio e qual e' la clip che ne sistema di piu'.
import { bassa } from "./ripresa.js";
const altra = (c) => (c === "A" ? "B" : "A");
// Quanto vale quello che l'AI ha detto di passaggio, misurato su 433 scambi veri. Col telefono sotto 1,2 metri vale meno: a dirlo si fanno una o due clip in piu', ma alla fine sono giusti 87 scambi su 100 invece di 84
export const vale = (c, basso = false) => (basso ? (c >= 65 ? 0.62 : c >= 60 ? 0.6 : 0.54) : c >= 65 ? 0.78 : c >= 60 ? 0.66 : 0.54);
// l = per ogni scambio la probabilita' che lo vinca chi ha vinto il game. Torna la stessa cosa sapendo che il game finisce proprio li' e lo vince lui
export function strade(l, { parita = "oro", tb = false } = {}) {
  const n = l.length, fino = tb ? 7 : 4, secco = tb ? 0 : parita === "oro" ? 7 : parita === "star" ? 11 : 0, fine = (a, b) => Math.max(a, b) >= fino && (Math.abs(a - b) >= 2 || a + b === secco), F = [new Map([[0, 1]])], K = 64;
  for (let i = 0; i < n - 1; i++) { const g = new Map(); for (const [k, x] of F[i]) { const a = Math.floor(k / K), b = k % K; for (const [c, d, p] of [[a + 1, b, l[i]], [a, b + 1, 1 - l[i]]]) if (p > 0 && !fine(c, d)) g.set(c * K + d, (g.get(c * K + d) || 0) + x * p); } F.push(g); }
  const B = new Array(n); B[n - 1] = new Map(); for (const k of F[n - 1].keys()) { const a = Math.floor(k / K), b = k % K; if (a + 1 > b && fine(a + 1, b)) B[n - 1].set(k, l[n - 1] || 1e-9); }
  for (let i = n - 2; i >= 0; i--) { B[i] = new Map(); for (const k of F[i].keys()) { const x = l[i] * (B[i + 1].get(k + K) || 0) + (1 - l[i]) * (B[i + 1].get(k + 1) || 0); if (x > 0) B[i].set(k, x); } }
  const Z = B[0]?.get(0) || 0; if (!(Z > 0)) return null;
  return l.map((p, i) => { if (i === n - 1) return 1; let s = 0; for (const [k, x] of F[i]) s += x * p * (B[i + 1].get(k + K) || 0); return Math.min(1, s / Z); });
}
const somma = (M) => M.reduce((t, x) => t + Math.max(x, 1 - x), 0);
// I game della partita, con quello che si sa di ogni scambio
export function giochi(m, passi) {
  const di = new Map(m.punti.map((p) => [p.t, p])), G = [], giu = bassa(m); let g = [];
  const chiudi = (v) => {
    if (g.at(-1).x.dubbio) return void (g = []); // di questo game non si sa ancora chi l'ha vinto
    const l = g.map(({ x, q }) => { if (x.certo) return x.certo === v ? 1 : 0; const vicini = x.serve ? (x.serve === "vicini" ? q.serve : altra(q.serve)) : null; if (!x.w || !vicini) return 0.5; const suo = (x.w === "vicini" ? vicini : altra(vicini)) === v; return suo ? vale(x.wc, giu) : 1 - vale(x.wc, giu); });
    const o = { tb: !!g[0].q.tb, parita: m.regole?.parita }, M = strade(l, o); G.push({ v, o, l, M: M || l, rotto: !M, punti: g.map(({ x }) => x), vicini: g[0].x.serve ? (g[0].x.serve === "vicini" ? g[0].q.serve : altra(g[0].q.serve)) : null, n: G.length + 1 }); g = [];
  };
  for (const q of passi) { const x = di.get(q.t); if (!x) continue; g.push({ x, q }); if (q.evento.game) chiudi(q.evento.game); }
  return G;
}
// La clip che conviene rivedere adesso: quella che, qualunque sia la risposta, rende sicuri piu' scambi
export function prossima(G, salta = () => false) {
  let m = null; for (const g of G) { const E = somma(g.M), stra = (l) => (g.rotto ? l : strade(l, g.o)); g.punti.forEach((p, i) => { if (p.certo || i === g.punti.length - 1 || salta(p)) return; const x = g.M[i]; if (x < 0.04 || x > 0.96) return; let e = 0; for (const [v, k] of [[1, x], [0, 1 - x]]) { const l = [...g.l]; l[i] = v; const M = stra(l); e += k * (M ? somma(M) : E); } const guadagno = e - E; if (!m || guadagno > m.guadagno + 1e-9) m = { p, guadagno }; }); }
  return m && m.guadagno > 0.02 ? m : null;
}
// Su quanti scambi ci si puo' aspettare di aver ragione, da 0 a 1
export const precisione = (G) => { let s = 0, n = 0; for (const g of G) { s += somma(g.M); n += g.M.length; } return n ? s / n : 0; };
// Quante clip mancano circa per arrivare a una certa precisione: si prova da soli, dando per vera la risposta piu' probabile
export function quante(G, fino = 0.95, max = 40) { G = G.map((g) => ({ ...g, l: [...g.l], punti: g.punti.map((p) => ({ ...p })) })); let n = 0; while (n < max && precisione(G) < fino) { const x = prossima(G); if (!x) break; const g = G.find((y) => y.punti.includes(x.p)), i = g.punti.indexOf(x.p); x.p.certo = "x"; g.l[i] = g.M[i] >= 0.5 ? 1 : 0; g.M = (g.rotto ? null : strade(g.l, g.o)) || g.l; n++; } return n; }
// Gli scambi ormai sicuri smettono di essere una stima. Chi li ha vinti non si tocca: lo ha gia' deciso il giudice, qui si guarda solo se torna
export const SICURO = 0.955;
export function assesta(m, passi) { for (const g of giochi(m, passi)) if (!g.rotto) g.punti.forEach((p, i) => { const x = p.v === g.v ? g.M[i] : 1 - g.M[i]; if (p.stima && !p.aggiunto && x >= SICURO) delete p.stima; }); return m; }
// Se le risposte non tornano con le regole vuol dire che in quel game manca uno scambio o ce n'e' uno di troppo (rotto): li' ognuno vale per se'.
// Una risposta di chi guarda: cambia quello che si sa di tutto il game
export function rispondi(G, p, v) { const g = G.find((y) => y.punti.includes(p)), i = g.punti.indexOf(p); p.certo = v; g.l[i] = v === g.v ? 1 : 0; const M = g.rotto ? null : strade(g.l, g.o); g.rotto = !M; g.M = M || [...g.l]; return g; }
