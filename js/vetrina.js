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
// Un pass al mese: due skin a pezzi (la prima gratis, la seconda nel Premium), due racchette e due bonus x2. Da aprile sono provvisori, l'anno dopo si riparte da qui o dal gestionale
const MESI = {
  1: ["banchisa", "neve", "p-cielo", "p-cristallo"], 2: ["specchio", "coriandoli", "p-fragola", "p-vetrata"], 3: ["serra", "alveare", "p-limone", "p-sole"], 4: ["sottobosco", "radura", "p-nonno", "p-tempesta"],
  5: ["frontiera", "trono", "p-quadretti", "p-galassia"], 6: ["margherita", "arena", "p-bersaglio", "p-fuoco"], 7: ["onda", "pinna", "p-turchese", "p-cristallo"], 8: ["cono", "abisso", "p-zebra", "p-coppa"],
  9: ["lento", "provetta", "p-diamante", "p-circuito"], 10: ["nebbia", "mezzanotte", "p-arcobaleno", "p-carbonio"], 11: ["tramezzo", "silenzio", "p-cuore", "p-legno"], 12: ["fornello", "torneo", "p-cielo", "p-coppa"],
};
// queste non girano nello shop: si vincono e basta
const RISERVATE = new Set([1, 2, 3, 7].flatMap((m) => MESI[m].slice(0, 2)).concat([1, 2, 3, 4].flatMap((m) => MESI[m].slice(2))));
const ORDINE = ["polso", "scarpe", "sotto", "capo", "maglia", "schiena", "pala", "testa"];
const GRATIS = [1, 5, 9, 14, 19, 24, 28, 30], PREMIUM = [1, 4, 8, 12, 16, 20, 25, 30], RACCHETTA = [11, 10], X2 = [7, 14], SORPRESE = [[3, 16, 22, 26], [3, 6, 18, 23, 27]];
const vecchia = (id) => /^\d+-\d$/.test(id), scritte = (id) => MESI[Number(id.split("-")[1])] || [];
export const completiDi = (id, R) => { const t = R?.pass?.[id]; if (t) { const n = {}; for (const x of [...(t.base || []), ...(t.premium || [])]) { const c = x?.p && pezzo(x.p)?.completo; if (c) n[c] = (n[c] || 0) + 1; } return Object.entries(n).sort((a, b) => b[1] - a[1]).map(([c]) => c); } return vecchia(id) ? [] : scritte(id).slice(0, 2); };
export const racchetteDi = (id, R) => { const t = R?.pass?.[id]; return t ? [...(t.base || []), ...(t.premium || [])].map((x) => x?.p && pezzo(x.p)).filter((p) => p?.parte === "pala" && !p.completo).map((p) => p.id) : vecchia(id) ? [] : scritte(id).slice(2); };
// Una pista e' una lista di trenta premi: { p: id del pezzo }, { g: gettoni }, { s: 1 } la sorpresa, { x2: 1 } il bonus che raddoppia i punti
export function pistaDi(id, R) {
  const t = R?.pass?.[id]; if (t?.base?.length === LIVELLI && t?.premium?.length === LIVELLI) return t;
  if (!vecchia(id)) return riempi(scritte(id));
  const { base, premium } = monete(); for (let l = 1; l <= LIVELLI; l++) { if (l === 13 || l === 23 || l % 5 === 0) base[l - 1] = { s: 1 }; if (l % 3 === 0) premium[l - 1] = { s: 1 }; }
  for (const p of PEZZI) if (p.livello != null) (p.premium ? premium : base)[p.livello - 1] = { p: p.id };
  return { base, premium };
}
// Gettoni di PitchEye: 20 e poi 5 in piu' ogni dieci livelli, 40 e poi 10 nel Premium
const monete = () => { const base = [], premium = [], n = (l) => Math.floor(l / 10); for (let l = 1; l <= LIVELLI; l++) { base.push({ g: 20 + n(l) * 5 }); premium.push({ g: 40 + n(l) * 10 }); } return { base, premium }; };
export function riempi([a, b, ra, rb]) {
  const t = monete(), metti = (f, q, livelli) => ORDINE.forEach((parte, i) => { const x = pezziDi(q).find((y) => y.parte === parte); if (x) f[livelli[i] - 1] = { p: x.id }; });
  [t.base, t.premium].forEach((f, i) => { for (const l of SORPRESE[i]) f[l - 1] = { s: 1 }; f[X2[i] - 1] = { x2: 1 }; const r = pezzo([ra, rb][i]); if (r) f[RACCHETTA[i] - 1] = { p: r.id }; });
  metti(t.base, a, GRATIS); metti(t.premium, b, PREMIUM); return t;
}
export const sorprese = () => PEZZI.filter((p) => !p.completo && p.prezzo && p.parte !== "pala" && p.via !== "nascosto" && (p.rarita === "comune" || p.rarita === "raro"));
export function premi(livello, id, R) {
  const t = pistaDi(id, R), S = sorprese(), fai = (x, k) => (x?.p && pezzo(x.p) ? { pezzo: pezzo(x.p) } : x?.x2 ? { doppio: true } : x?.s && S.length ? { sorpresa: S[(livello * 5 + k) % S.length] } : { gettoni: x?.g || 20 });
  return { base: fai(t.base[livello - 1], 0), premium: fai(t.premium[livello - 1], 3) };
}
// quello che si vince nel pass di adesso o nel prossimo non si vende
export const nelPass = (R, ora = Date.now()) => { const a = stagione(ora), q = stagione(a.a + GIORNO), s = new Set(); for (const x of [a.id, q.id]) { const t = pistaDi(x, R); for (const y of [...t.base, ...t.premium]) if (y.p) s.add(y.p); } return s; };

// ---------- lo shop ----------
// Cambia ogni lunedi'. Sempre una skin comune e una rara, due volte al mese un'epica, una volta al mese una leggendaria, e sei racchette. Sedici settimane, poi si ricomincia
const INIZIO = "2026-12-28", GIRO = ["brace", "shogun", "nilo", "cenere", "orbita", "incanto", "abisso", "aurora", "trono", "mezzanotte", "silenzio", "torneo", "corsaro", "fiordo", "arena", "palco", "provetta", "cretaceo", "rettilineo", "bullone", "radura", "sirena", "fornello", "margherita", "cono", "siesta", "nebbia", "glassa", "frontiera", "tramezzo", "sottobosco", "lento"];
const RACCHETTE = ["p-cuore", "p-galassia", "p-quadretti", "p-zebra", "p-fuoco", "p-bersaglio", "p-circuito", "p-arcobaleno", "p-coppa", "p-diamante", "p-legno", "p-rosa", "p-carbonio", "p-turchese", "p-lime"];
const posto = (l, id) => { const i = l.indexOf(id); return i < 0 ? 99 : i; };
export function settimana(R, ora = Date.now()) {
  const da = lunedi(ora), w = Math.round((Date.parse(`${giornoDi(da + 432e5)}T12:00:00Z`) - Date.parse(`${INIZIO}T12:00:00Z`)) / 6048e5), m = Math.floor(w / 4), k = ((w % 4) + 4) % 4, pass = nelPass(R, da), visti = new Set();
  // si prende quella a cui tocca; se in questo momento si vince nel pass, la prossima
  const giro = (l, i, occupata) => { for (let j = 0; j < l.length; j++) { const x = l[(((i + j) % l.length) + l.length) % l.length]; if (!visti.has(x) && !occupata(x)) { visti.add(x); return [x]; } } return []; };
  const nelP = (c) => pezziDi(c).some((p) => pass.has(p.id)), di = (r) => COMPLETI.filter((c) => c.rarita === r && !RISERVATE.has(c.id) && !pezziDi(c.id).some((p) => p.via === "nascosto" || p.via === "gratis")).sort((a, b) => posto(GIRO, a.id) - posto(GIRO, b.id)).map((c) => c.id);
  const rac = PEZZI.filter((p) => p.parte === "pala" && !p.completo && p.prezzo && !RISERVATE.has(p.id) && p.via !== "nascosto").sort((a, b) => posto(RACCHETTE, a.id) - posto(RACCHETTE, b.id)).map((p) => p.id);
  const completi = [...(k === 3 ? giro(di("leggendario"), m, nelP) : []), ...(k === 0 ? giro(di("epico"), m * 2, nelP) : k === 2 ? giro(di("epico"), m * 2 + 1, nelP) : []), ...giro(di("raro"), w, nelP), ...giro(di("comune"), w, nelP)];
  // le racchette sono sempre sei: quelle delle skin della settimana e poi le altre, a turno
  return { w, da, completi, racchette: Array.from({ length: Math.max(0, 6 - completi.length) }, (_, i) => giro(rac, w * 4 + i, (x) => pass.has(x))[0]).filter(Boolean) };
}
export function vetrina(R, ora = Date.now()) {
  const oggi = giornoDi(ora), mie = (R?.shop || []).filter((d) => d.pezzi?.length && d.dal <= oggi && d.al >= oggi).sort((a, b) => a.al.localeCompare(b.al));
  if (mie.length) return mie.map((d) => ({ id: d.id, nome: d.nome, dal: inizioDi(d.dal), fino: inizioDi(piuGiorni(d.al, 1)), pezzi: [...new Set([...d.pezzi.filter((x) => pezzo(x)), ...settimana(R, ora).racchette])] }));
  const { w, da, completi, racchette } = settimana(R, ora);
  return [{ id: `s${w}`, nome: "La settimana", dal: da, fino: lunedi(da + 6048e5 + 432e5), auto: true, pezzi: [...completi.flatMap((c) => pezziDi(c).map((p) => p.id)), ...racchette] }];
}
export function vendita(R, ora = Date.now()) {
  const l = [], visti = new Set(), pass = nelPass(R, ora), si = (p) => p && p.prezzo && p.via !== "nascosto" && !visti.has(p.id);
  for (const v of vetrina(R, ora)) for (const id of v.pezzi) { const p = pezzo(id); if (!si(p)) continue; visti.add(id); l.push({ ...p, fino: v.fino, dal: v.dal }); }
  for (const p of PEZZI) if (si(p) && !pass.has(p.id) && p.via === "sempre") { visti.add(p.id); l.push({ ...p, fino: null }); }
  return l;
}
// I bundle: la skin intera tutta insieme, quasi sempre scontata. Chi ha gia' dei pezzi paga solo quelli che mancano, con lo stesso sconto
const GRADO = { leggendario: 3, epico: 2, raro: 1, comune: 0 }, SCONTO = { comune: 10, raro: 15, epico: 20, leggendario: 25 };
export const scontoDi = (c) => c.sconto ?? SCONTO[c.rarita];
export function bundle(l, ha = () => false) {
  const g = new Map(); for (const p of l) if (p.completo && p.fino) (g.get(p.completo) || g.set(p.completo, []).get(p.completo)).push(p);
  return [...g].filter(([id, pezzi]) => pezzi.length === pezziDi(id).length).map(([id, pezzi]) => { const c = COMPLETI.find((x) => x.id === id), manca = pezzi.filter((p) => !ha(p)), pieno = manca.reduce((n, p) => n + p.prezzo, 0), sconto = manca.length > 1 ? scontoDi(c) : 0; return { id, c, pezzi, manca, pieno, sconto, prezzo: sconto ? Math.round((pieno * (100 - sconto)) / 500) * 5 : pieno, fino: Math.min(...pezzi.map((p) => p.fino)) }; }).sort((a, b) => GRADO[b.c.rarita] - GRADO[a.c.rarita]);
}
