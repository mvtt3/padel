// Cosa c'e' in vendita e cosa danno i pass. Le regole sono quelle di PitchEye: una vetrina dura sette giorni, il pass ha trenta livelli e due file di premi.
// Se dal gestionale si e' deciso qualcosa vale quello (R = config.skin), altrimenti la vetrina gira da sola ogni lunedi'. Solo conti, niente schermate.
import { PEZZI, COMPLETI, pezzo, pezziDi } from "./skin.js";
import { lunedi, stagione } from "./stat.js";
const GIORNO = 864e5;
export const giornoDi = (ms = Date.now()) => new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Rome", year: "numeric", month: "2-digit", day: "2-digit" }).format(ms);
export const piuGiorni = (g, n) => new Date(Date.parse(`${g}T12:00:00Z`) + n * GIORNO).toISOString().slice(0, 10);
// mezzanotte italiana di quel giorno
export const inizioDi = (g) => { let t = Date.parse(`${g}T00:00:00Z`) - 36e5; for (const d of [0, -36e5]) if (giornoDi(t + d) === g && giornoDi(t + d - 1) !== g) return t + d; return t; };

// ---------- il pass ----------
export const LIVELLI = 30, DOPPIONE = 25;
// I completi di ogni stagione: [gratis, premium, premium]. L'anno dopo si riparte dal gestionale o da quelli scritti qui
const STAGIONI = { 1: ["neve", "aurora", "banchisa"], 2: ["serra", "incanto", "sottobosco"], 3: ["alveare", "pinna", "onda"], 4: ["radura", "mezzanotte", "nebbia"] };
const ORDINE = ["polso", "scarpe", "sotto", "schiena", "maglia", "pala", "capo", "testa"];
const GRATIS = [1, 5, 10, 15, 20, 25, 28, 30], PREMIUM = [1, 4, 8, 12, 16, 20, 25, 30], PREMIUM2 = [2, 6, 10, 14, 18, 22, 26, 28];
const vecchia = (id) => id < "2027-1";
export const completiDi = (id, R) => { const t = R?.pass?.[id]; if (t) { const n = {}; for (const x of [...(t.base || []), ...(t.premium || [])]) { const c = x?.p && pezzo(x.p)?.completo; if (c) n[c] = (n[c] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([c]) => c); } return vecchia(id) ? [] : STAGIONI[id.split("-")[1]] || []; };
// Una pista e' una lista di trenta premi: { p: id del pezzo }, { g: gettoni } oppure { s: 1 } per la sorpresa
export function pistaDi(id, R) {
  const t = R?.pass?.[id]; if (t?.base?.length === LIVELLI && t?.premium?.length === LIVELLI) return t;
  if (!vecchia(id)) return riempi(completiDi(id, R));
  const { base, premium } = monete((l) => l === 13 || l === 23 || l % 5 === 0);
  for (const p of PEZZI) if (p.livello != null) (p.premium ? premium : base)[p.livello - 1] = { p: p.id };
  return { base, premium };
}
// Gettoni e sorprese di PitchEye: 20 e poi 5 in piu' ogni dieci livelli, 40 e poi 10 nel Premium
const monete = (sorpresa) => { const base = [], premium = [], n = (l) => Math.floor(l / 10); for (let l = 1; l <= LIVELLI; l++) { base.push(sorpresa(l) ? { s: 1 } : { g: 20 + n(l) * 5 }); premium.push(l % 3 === 0 ? { s: 1 } : { g: 40 + n(l) * 10 }); } return { base, premium }; };
// Tre completi distribuiti sui livelli: il primo gratis, gli altri due nel Premium
export function riempi([a, b, c]) {
  const { base, premium } = monete((l) => l === 13 || l === 23), metti = (f, q, livelli) => ORDINE.forEach((parte, i) => { const x = pezziDi(q).find((y) => y.parte === parte); if (x) f[livelli[i] - 1] = { p: x.id }; });
  metti(base, a, GRATIS); metti(premium, c, PREMIUM2); metti(premium, b, PREMIUM); return { base, premium };
}
export const sorprese = () => PEZZI.filter((p) => !p.completo && p.prezzo && p.via !== "nascosto" && (p.rarita === "comune" || p.rarita === "raro"));
export function premi(livello, id, R) {
  const t = pistaDi(id, R), S = sorprese(), fai = (x, k) => (x?.p && pezzo(x.p) ? { pezzo: pezzo(x.p) } : x?.s && S.length ? { sorpresa: S[(livello * 5 + k) % S.length] } : { gettoni: x?.g || 20 });
  return { base: fai(t.base[livello - 1], 0), premium: fai(t.premium[livello - 1], 3) };
}
// un pezzo del pass aperto non si vende; a pass chiuso torna nello shop, tranne quello dell'ultimo livello
export const nelPass = (R, ora = Date.now()) => { const a = stagione(ora), q = stagione(a.a + GIORNO), s = new Set(); for (const x of [a.id, q.id]) { const t = pistaDi(x, R); for (const y of [...t.base, ...t.premium]) if (y.p) s.add(y.p); } return s; };

// ---------- lo shop ----------
const GRUPPI = [["leggendario", 2], ["epico", 3], ["raro", 2]];
export function vetrina(R, ora = Date.now()) {
  const oggi = giornoDi(ora), mie = (R?.shop || []).filter((d) => d.pezzi?.length && d.dal <= oggi && d.al >= oggi).sort((a, b) => a.al.localeCompare(b.al));
  if (mie.length) return mie.map((d) => ({ id: d.id, nome: d.nome, dal: inizioDi(d.dal), fino: inizioDi(piuGiorni(d.al, 1)), pezzi: d.pezzi.filter((x) => pezzo(x)) }));
  const da = lunedi(ora), w = Math.round(da / 6048e5), pass = nelPass(R, da), l = [];
  for (const [r, n] of GRUPPI) { const g = COMPLETI.filter((c) => c.rarita === r && !pezziDi(c.id).some((p) => pass.has(p.id) || p.via === "nascosto" || p.via === "gratis")); for (let i = 0; i < Math.min(n, g.length); i++) l.push(g[(w * n + i) % g.length].id); }
  return [{ id: `s${w}`, nome: "La settimana", dal: da, fino: lunedi(da + 6048e5 + 432e5), auto: true, pezzi: l.flatMap((c) => pezziDi(c).map((p) => p.id)) }];
}
export function vendita(R, ora = Date.now()) {
  const l = [], visti = new Set(), pass = nelPass(R, ora), si = (p) => p && p.prezzo && p.via !== "nascosto" && !visti.has(p.id);
  for (const v of vetrina(R, ora)) for (const id of v.pezzi) { const p = pezzo(id); if (!si(p)) continue; visti.add(id); l.push({ ...p, fino: v.fino, dal: v.dal }); }
  for (const p of PEZZI) if (si(p) && !pass.has(p.id) && (p.via === "sempre" || (!p.completo && p.via !== "shop"))) { visti.add(p.id); l.push({ ...p, fino: null }); }
  return l;
}
// I completi in vendita, dal piu' raro: chi e' appena arrivato sta davanti
const GRADO = { leggendario: 3, epico: 2, raro: 1, comune: 0 };
export function completiInVendita(l, ora = Date.now()) {
  const g = new Map(); for (const p of l) if (p.completo && p.fino) (g.get(p.completo) || g.set(p.completo, []).get(p.completo)).push(p);
  return [...g].map(([id, pezzi]) => ({ id, c: COMPLETI.find((x) => x.id === id), pezzi, fino: Math.min(...pezzi.map((p) => p.fino)), nuovo: ora - Math.max(...pezzi.map((p) => p.dal || 0)) < 3 * GIORNO })).sort((a, b) => b.nuovo - a.nuovo || GRADO[b.c.rarita] - GRADO[a.c.rarita]);
}
