// Lo stato dell'app: la lega di chi guarda, piu' tutto il resto per il gestionale.
import { minutiDi, limite as limiteDi, conto, PIANO, PARTITA } from "./ai.js";
import * as St from "./stat.js";
import { CONFIG } from "./regole.js";
import { PEZZI, applica } from "./skin.js";
import * as Ve from "./vetrina.js";
import { nuovoId } from "./store.js";
import { mappa, unisci } from "./mappe.js";
export { nuovoId };

export const COLL = ["leghe", "giocatori", "partite", "avvisi", "uscite", "config", "letture", "verifiche"];
const DI_LEGA = ["giocatori", "partite", "avvisi", "uscite"];
export const S = { store: null, tutti: Object.fromEntries(COLL.map((c) => [c, []])), giocatori: [], partite: [], avvisi: [], uscite: [], mio: {}, arrivati: {}, lento: false };

let memo = null;
export const cambiato = () => { memo = null; for (const c of DI_LEGA) S[c] = S.tutti[c].filter((x) => x.lega === S.mio.lega); S.ospiti = S.giocatori.filter((g) => g.ospite); S.giocatori = S.giocatori.filter((g) => !g.ospite); };
export function arriva(c, righe) { S.tutti[c] = righe; cambiato(); }
export const lega = () => S.tutti.leghe.find((l) => l.id === S.mio.lega) || null;
// Nell'uno contro uno il posto del compagno resta vuoto. Un ospite gioca una partita e non entra in classifica
export const NESSUNO = St.NESSUNO;
export const daSolo = () => lega()?.tipo === "solo";
export const spazi = () => (S.store?.spazi || []).map((x) => (x.tipo === "solo" ? { ...x, nome: "Single player" } : x));
const altroNome = (id) => { const a = S.altrove?.find((x) => x.nomi[id]); return a && { id, nome: a.nomi[id], altrove: true }; };
export const gio = (id) => (id === NESSUNO ? { id, nome: "", nessuno: true } : S.tutti.giocatori.find((g) => g.id === id) || altroNome(id) || { id, nome: "Giocatore rimosso" });
// I nomi di una coppia. Uno contro uno: uno solo
export const nomiDi = (m, c) => (c === "A" ? [0, 1] : [2, 3]).filter((i) => m.giocatori[i] !== NESSUNO).map((i) => gio(m.giocatori[i]).nome);
export const io = () => S.giocatori.find((g) => g.id === S.mio.io) || null;
export const partita = (id) => S.tutti.partite.find((m) => m.id === id);
export const scrive = () => !!S.store?.scrive;
export const admin = () => !!lega()?.admin?.includes(S.mio.io);
// Nelle leghe i video li carica solo l'admin, da soli chiunque
export const puoCaricare = () => scrive() && (daSolo() || admin());
export const puoToccare = (m) => scrive() && (admin() || m.da === S.mio.io);
export function car() { return (memo ??= St.carriera(S.partite, S.giocatori)); }
const fatti = new WeakMap(); // i conti di una partita salvata non cambiano: si fanno una volta sola
export const tab = (m) => { if (partita(m.id) !== m) return St.tabellino(m); let t = fatti.get(m); if (!t) fatti.set(m, (t = St.tabellino(m))); return t; };

// Le mappe: pronte se la partita e' pubblicata, se no si fanno dalle posizioni appena lette
const mappe = new WeakMap();
// Le mappe si preparano da sole nei momenti morti, una partita per volta, cosi' Progressi si apre subito
export function scalda(puo) {
  const l = (S.partite || []).filter((m) => m.stato === "pubblicata" && !m.mappa && m.tracce?.length && !mappe.has(m)).slice(-30), dopo = (f) => (window.requestIdleCallback ? requestIdleCallback(f, { timeout: 4000 }) : setTimeout(f, 250));
  const passo = () => { if (!puo()) return void setTimeout(passo, 1200); const m = l.pop(); if (!m) return; if (partita(m.id) === m) mappaDi(m, tab(m)); dopo(passo); }; if (l.length) dopo(passo);
}
export function mappaDi(m, t = null) { if (m.mappa) return unisci(m.mappa); if (!m.tracce?.length) return null; if (!mappe.has(m)) mappe.set(m, mappa(m, t)); return mappe.get(m); }
async function metti(c, x, altro) { const l = S.tutti[c], i = l.findIndex((y) => y.id === x.id); if (i < 0) l.push(x); else l[i] = x; cambiato(); await S.store.salva(c, x.id, x, altro); return x; }
async function leva(c, id) { S.tutti[c] = S.tutti[c].filter((x) => x.id !== id); cambiato(); await S.store.cancella(c, id); }
export const salvaPartita = (m) => metti("partite", { ...m, lega: m.lega ?? S.mio.lega });
export const salvaGiocatore = (g) => metti("giocatori", { ...g, lega: g.lega ?? S.mio.lega });
export const salvaLega = (l) => metti("leghe", l);
export const salvaUscita = (u) => metti("uscite", { ...u, lega: u.lega ?? S.mio.lega });
export const salvaLettura = (x) => metti("letture", x);
export const salvaVerifica = (x) => metti("verifiche", x);
export const togli = leva;
export const salvaMio = (d) => { S.mio = { ...S.mio, ...d }; cambiato(); return S.store.mio(S.mio); };

// ---------- come funziona l'app per tutti, si cambia dal gestionale ----------
export const BASE_APP = { scelta: { trova: "claude-opus-5-6", legge: "", dubbi: "", sforzo: "medium", fila: true }, ...PIANO, prezzo: 19.99, prezzoSolo: 9.99, pacchetti: true, prezzo1: 2.99, prezzo3: 6.99, staff: [], conto: {} };
export const conf = () => ({ ...BASE_APP, ...(S.tutti.config.find((x) => x.id === "app") || {}) });
export const salvaConf = (d) => metti("config", { ...conf(), ...d, id: "app" });
export const capo = () => !!S.store && (S.store.capo || (S.store.uid && conf().staff.includes(S.store.uid)));

// ---------- la lega ----------
const LETTERE = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
export function codiceNuovo(casuale = Math.random) { for (;;) { const c = Array.from({ length: 6 }, () => LETTERE[Math.floor(casuale() * LETTERE.length)]).join(""); if (!S.tutti.leghe.some((l) => l.codice === c)) return c; } }
// Nell'app installata la lega con quel codice va chiesta al server
export async function cercaLega(c) { const l = legaDaCodice(c); if (l || !S.store.cerca) return l; await S.store.cerca(c); return legaDaCodice(c); }
export const legaDaCodice = (c) => S.tutti.leghe.find((l) => l.codice === String(c).toUpperCase().replace(/[^A-Z0-9]/g, "")) || null;
export const nuovoOspite = (nome) => ({ ...nuovoGiocatore(nome, S.mio.lega), ospite: true });
export const nuovoGiocatore = (nome, l) => ({ id: nuovoId(), nome: nome.trim(), lega: l, creato: Date.now(), gettoni: 0, pezzi: [], skin: {} });
async function inUnColpo(passi, d) { const m = { ...S.mio, ...d }; await S.store.insieme([...passi, { op: "mio", dati: m }], m); S.mio = m; cambiato(); }
// Lo spazio di uno solo: stessa app, senza codice da dare in giro e senza classifica
export async function creaSolo(mioNome) { const c = spazi().find((x) => x.tipo === "solo"); return c ? cambiaSpazio(c) : creaLega("Single player", mioNome, "solo"); }
export async function cambiaSpazio(x) { S.altrove = null; await salvaMio({ lega: x.lega, io: x.io }); }
// Le partite pubblicate negli altri posti, solo per sommare i miei numeri
export async function caricaAltrove() { if (S.altrove || !S.store.mie || spazi().length < 2) return false; S.altrove = await S.store.mie().catch(() => null); return !!S.altrove?.some((a) => a.partite.length); }
// Tutte le mie partite, una lista sola in ordine di tempo: { m, tab, g, r, vinta, dove }
export function mieTutte(quali = "tutte") {
  const l = quali === "tutte" || quali === S.mio.lega ? (car()[S.mio.io]?.partite || []).map((x) => ({ ...x, dove: S.mio.lega })) : [];
  for (const a of S.altrove || []) if (quali === "tutte" || quali === a.lega) for (const m of a.partite) { const tab = St.tabellino(m), g = m.giocatori.indexOf(a.io); if (g >= 0) l.push({ m, tab, g, r: tab.giocatori[g], vinta: tab.vinta === (g < 2 ? "A" : "B"), dove: a.lega }); }
  return l.sort((x, y) => x.m.quando - y.m.quando);
}
export async function creaLega(nome, mioNome, tipo) {
  const id = nuovoId(), g = { ...nuovoGiocatore(mioNome, id), uid: S.store.uid };
  const l = { id, nome: nome.trim(), codice: codiceNuovo(), admin: [g.id], piano: "gratis", creata: Date.now(), regole: { ...CONFIG, parita: "oro", cambio: "auto" }, circolo: "", ...(tipo ? { tipo } : {}) };
  if (S.store.insieme) return inUnColpo([{ op: "salva", raccolta: "leghe", id, dati: l }, { op: "salva", raccolta: "giocatori", id: g.id, dati: g }], { lega: id, io: g.id, letti: Date.now() });
  await metti("leghe", l);
  await metti("giocatori", g);
  await salvaMio({ lega: id, io: g.id, letti: Date.now() });
}
export const liberi = (l) => S.tutti.giocatori.filter((g) => g.lega === l && !g.ospite && (!g.uid || g.uid === S.store.uid)).sort((a, b) => a.nome.localeCompare(b.nome));
export async function entra(l, g) {
  const vecchio = S.tutti.giocatori.find((x) => x.id === S.mio.io && x.id !== g.id && x.lega === l.id);
  const nuovo = !g.uid, mia = { ...g, lega: l.id, uid: S.store.uid }, d = { lega: l.id, io: g.id, letti: Date.now() };
  if (S.store.insieme) await inUnColpo([...(vecchio ? [{ op: "salva", raccolta: "giocatori", id: vecchio.id, dati: { ...vecchio, uid: null } }] : []), { op: "salva", raccolta: "giocatori", id: g.id, dati: mia, codice: l.codice }], d);
  else { if (vecchio) await metti("giocatori", { ...vecchio, uid: null }); await metti("giocatori", mia, { codice: l.codice }); await salvaMio(d); }
  if (nuovo && !vecchio) avvisa({ tipo: "lega", titolo: l.nome, testo: `${g.nome} è entrato nella lega`, va: `profilo-${g.id}`, tranne: g.id })?.catch?.(() => {});
}
export async function esci() { const g = io(); if (g) await metti("giocatori", { ...g, uid: null }); await salvaMio({ lega: null, io: null }); }
export async function eliminaLega(l) { const via = () => (S.mio.lega === l.id ? salvaMio({ lega: null, io: null }) : undefined); if (S.store.cascata) { await leva("leghe", l.id); return via(); } for (const c of DI_LEGA) for (const x of S.tutti[c].filter((y) => y.lega === l.id)) await leva(c, x.id); await leva("leghe", l.id); await via(); }

// ---------- quanti minuti di video restano questo mese ----------
export const videoDi = (m) => (Array.isArray(m.video) ? m.video : m.video ? [m.video] : []);
export const PIANI = { gratis: "Gratis", pro: "Lega Pro", prova: "Prova senza limiti" };
export const inizioMese = (ms = Date.now()) => { const d = new Date(ms); return new Date(d.getFullYear(), d.getMonth(), 1).getTime(); };
// La partita inclusa: chi sta in una Lega Pro ne ha una al mese anche nel suo spazio Solo. Il piano degli altri posti lo dice il server
export const legaDelDono = (l = lega()) => (l?.tipo === "solo" && l.piano !== "prova" ? spazi().find((x) => x.tipo !== "solo" && x.piano === "pro") || null : null);
export function quota(l = lega()) {
  const da = inizioMese(), set = S.tutti.partite.filter((m) => m.lega === l?.id).flatMap(videoDi).filter((v) => v.quando), conta = (q) => set.filter(q).reduce((n, v) => n + minutiDi(v) - (v.extra || 0), 0);
  const prima = conta((v) => v.quando < da), dono = legaDelDono(l), lim = limiteDi(l?.piano, l?.tipo, conf(), prima, !!dono);
  // I minuti di partenza contano finche' sono piu' dell'omaggio
  const regalo = !!dono && (l.piano === "pro" || conf().inizio - prima < conf().omaggio);
  const q = conto(set, lim, l?.extra, da);
  return { ...q, limite: lim, piena: !q.resta, inizio: l?.piano === "gratis" && prima < conf().inizio && !regalo, dono: regalo ? dono : null };
}

// Le partite che si comprano una alla volta. Si accendono e si spengono dal gestionale. In una lega solo quella da una: con quella da tre costerebbe meno della Lega Pro
export const partiteSingole = () => { const c = conf(); return !c.pacchetti ? [] : [{ id: "una", n: 1, prezzo: c.prezzo1 }, { id: "tre", n: 3, prezzo: c.prezzo3 }].slice(0, daSolo() ? 2 : 1).map((p) => ({ ...p, min: p.n * PARTITA, sconto: Math.round(100 - (100 * p.prezzo) / (p.n * c.prezzo1)) })); };

// ---------- avvisi ----------
// La lista si pulisce da sola: un mese al massimo, e di una partita proposta non serve piu' niente quando e' passata o non c'e' piu'
const GIORNO = 864e5, MESE = 30 * GIORNO;
const scaduto = (a) => { if (a.quando < Date.now() - MESE) return true; if (a.tipo !== "uscita") return false; const u = a.uscita && S.uscite.find((x) => x.id === a.uscita); return u ? u.quando < Date.now() - 2 * 36e5 : a.quando < Date.now() - (a.uscita ? 0 : 3 * GIORNO); };
export async function avvisa(a) {
  await metti("avvisi", { id: nuovoId(), quando: Date.now(), lega: S.mio.lega, da: S.mio.io, ...a });
  for (const v of [...S.avvisi].sort((p, q) => q.quando - p.quando).filter((v, i) => i >= 60 || v.quando < Date.now() - MESE)) leva("avvisi", v.id).catch(() => {});
}
export const TIPI = [["partita", "Partite pubblicate"], ["analisi", "Analisi dei tuoi video"], ["medaglia", "Badge e livelli del pass"], ["uscita", "Proposte di partita"], ["lega", "Nuovi giocatori in lega"]];
export const mieiAvvisi = () => S.avvisi.filter((a) => (!a.per || a.per.includes(S.mio.io)) && a.tranne !== S.mio.io && S.mio.spenti?.[a.tipo] !== true && !scaduto(a)).sort((a, b) => b.quando - a.quando);
// Della stessa partita proposta vale l'ultima notizia, e i badge della stessa settimana stanno in una riga
export function avvisiInsieme(letti) {
  const r = []; for (const a of mieiAvvisi()) { const nuovo = a.quando > letti, k = a.uscita ? `u${a.uscita}` : a.tipo === "medaglia" ? `m${nuovo}${St.lunedi?.(a.quando) ?? Math.floor(a.quando / (7 * GIORNO))}` : null, q = k && r.find((x) => x.k === k); if (q) { q.altri.push(a); q.nuovo ||= nuovo; } else r.push({ k, a, altri: [], nuovo }); }
  return r;
}
export const daLeggere = () => mieiAvvisi().filter((a) => a.quando > (S.mio.letti || 0)).length;

// Pubblicare: la partita entra nei conti e ognuno riceve il suo avviso
export async function pubblica(m) {
  const st = St.stagione(m.quando), prima = St.carriera(S.partite, S.giocatori);
  m.stato = "pubblicata"; m.pubblicata = Date.now(); delete m.lavoro;
  for (const p of m.punti) { if (p.v) p.certo ??= p.v; delete p.dubbio; } // pubblicare vuol dire che i punti vanno bene
  if (m.tracce) { if (!mappa(m)) { delete m.tracce; delete m.camere; } else if (m.tracce.length > 320) { const l = m.tracce, k = l.length / 320; m.tracce = Array.from({ length: 320 }, (_, i) => l[Math.floor(i * k)]); } } // le posizioni restano, servono a scegliere cosa guardare
  m = await salvaPartita(m);
  const dopo = car(), t = tab(m), esito = (g) => (t.vinta ? (t.vinta === (g < 2 ? "A" : "B") ? "Vinta" : "Persa") : "Pari");
  const testi = {}, novita = {};
  m.giocatori.forEach((id, g) => {
    if (!dopo[id]) return;
    testi[id] = `${esito(g)} ${St.visto(t.risultato, g < 2 ? "A" : "B")}, voto ${t.giocatori[g].voto.toFixed(1).replace(".", ",")}${t.mvp === g ? ". MVP della partita" : ""}`;
    const pm = Object.fromEntries(St.medaglie(prima[id]).map((x) => [x.id, x.livello]));
    const nuove = St.medaglie(dopo[id]).filter((x) => x.livello > pm[x.id]).map((x) => `${x.nome} ${St.LIVELLI[x.livello]}`);
    const l0 = St.livelloPass(St.puntiPass(prima[id], st, gio(id)?.x2)).livello, l1 = St.livelloPass(St.puntiPass(dopo[id], st, gio(id)?.x2)).livello;
    const r = [...(l1 > l0 ? [`Pass, livello ${l1}`] : []), ...nuove.slice(0, 3), ...(nuove.length > 3 ? [nuove.length === 4 ? "1 altro badge" : `altri ${nuove.length - 3} badge`] : [])];
    if (r.length) novita[id] = r.join(", ");
  });
  await avvisa({ tipo: "partita", titolo: "Partita pubblicata", testo: `${m.giocatori.filter((id) => id !== NESSUNO).map((id) => gio(id).nome).join(", ")}. ${t.risultato}`, testi, va: `partita-${m.id}` });
  if (Object.keys(novita).length) await avvisa({ tipo: "medaglia", titolo: "Pass e badge", testi: novita, per: Object.keys(novita), va: "stagione" });
}

// ---------- pass, sfide, negozio ----------
export function passDi(g, st = St.stagione()) {
  const punti = St.puntiPass(car()[g.id], st, g.x2);
  return { st, punti, ...St.livelloPass(punti), premium: !!g.premium?.[st.id], doppi: g.doppi || 0, attivo: St.giornatePass(car()[g.id], st, g.x2).attesa };
}
// Le regole di pass e shop stanno in vetrina.js: qui si aggiunge solo quello che si e' deciso dal gestionale
export const decisi = () => { const R = conf().skin; applica(R); return R; };
export const premi = (livello, st = St.stagione()) => Ve.premi(livello, st.id, decisi());
export const DOPPIONE = Ve.DOPPIONE;
// Cosa si vede in una casella: se la sorpresa e' gia' stata aperta, quello che e' uscito
export function premioVisto(g, st, l, pr) { const r = premi(l, st)[pr ? "premium" : "base"], k = chiavePremio(st, l, pr), x = g.usciti?.[k]; if (r.pezzo && !preso(g, k) && (g.pezzi || []).includes(r.pezzo.id)) return { gettoni: DOPPIONE }; return !x ? r : x === "gettoni" ? { gettoni: DOPPIONE, uscito: true } : { pezzo: PEZZI.find((p) => p.id === x), uscito: true }; }
export const chiavePremio = (st, l, pr) => `${st.id}-${l}${pr ? "p" : ""}`;
export const preso = (g, k) => (g.riscattati || []).includes(k);
// Riscatta uno o piu' premi con un salvataggio solo. Dice cosa e' uscito
export function riscatta(g, lista) {
  const n = { ...g, riscattati: [...(g.riscattati || [])], pezzi: [...(g.pezzi || [])], gettoni: g.gettoni || 0, usciti: { ...g.usciti } }, presi = [];
  for (const { k, premio } of lista) {
    if (n.riscattati.includes(k)) continue; n.riscattati.push(k);
    if (premio.doppio) { n.doppi = (n.doppi || 0) + 1; presi.push({ doppio: true }); continue; }
    let { pezzo: p, gettoni } = premio, sorpresa = false;
    if (premio.sorpresa) { const liberi = Ve.sorprese().filter((x) => !n.pezzi.includes(x.id)); p = liberi[Math.floor(Math.random() * liberi.length)]; if (!p) gettoni = DOPPIONE; n.usciti[k] = p?.id || "gettoni"; sorpresa = true; }
    // il pezzo della pista che hai gia' (dalla stagione prima o dallo shop) diventa gettoni
    if (p && !sorpresa && n.pezzi.includes(p.id)) { p = null; gettoni = DOPPIONE; n.usciti[k] = "gettoni"; }
    if (p) { if (!n.pezzi.includes(p.id)) n.pezzi.push(p.id); presi.push({ pezzo: p, sorpresa }); } else { n.gettoni += gettoni; presi.push({ gettoni }); }
  }
  return presi.length ? Promise.resolve(salvaGiocatore(n)).then(() => presi) : Promise.resolve([]);
}
// Il bonus x2 si accende quando si va a giocare: la prima giornata da adesso in poi vale il doppio
export const attivaDoppio = (g) => (g.doppi > 0 && !passDi(g).attivo ? salvaGiocatore({ ...g, doppi: g.doppi - 1, x2: [...(g.x2 || []), Date.now()] }) : null);
// A stagione finita i premi non ritirati restano li' ancora un mese
export function passVecchi(g) { const st = St.stagione(), prima = St.stagione(st.da - 1); return Date.now() - st.da < 30 * 864e5 && prima.id !== st.id ? pronti(g, passDi(g, prima)) : []; }
export const passPronti = (g) => [...pronti(g, passDi(g)), ...passVecchi(g)];
function pronti(g, p) {
  const l = [];
  for (let i = 1; i <= p.livello; i++) for (const pr of p.premium ? [false, true] : [false]) { const k = chiavePremio(p.st, i, pr); if (!preso(g, k)) l.push({ k, premio: premi(i, p.st)[pr ? "premium" : "base"] }); }
  return l;
}
export function sfidePronte(g) { const c = car()[g.id], f = St.fisse(c); return [f.gioca, f.vinci, ...St.sfide(c)].filter((s) => s.fatta && !preso(g, s.chiave)).map((s) => ({ k: s.chiave, premio: { gettoni: s.premio } })); }
export const daRiscattare = (g) => passPronti(g).length + sfidePronte(g).length;
// ---------- lo shop ----------
export const vendita = (ora = Date.now()) => Ve.vendita(decisi(), ora);

// Di solito un video e' un set. Non quando e' lungo, perche' ne contiene piu' d'uno, e non quando un set e' diviso tra due video (certi telefoni spezzano la registrazione da soli).
// Allora si guardano tutti i video come uno solo e si chiede quanti set sono: senza saperlo il punteggio verrebbe di fantasia. divisa = quanti video sono gia' stati sistemati cosi'
export function daDividere(m) {
  if (m.stato !== "domande" || m.fissata || !m.punti?.some((p) => p.serve)) return null; const v = videoDi(m), nv = m.divisa || 0; if (nv >= v.length) return null;
  let t = v.slice(0, nv).reduce((n, x) => n + x.durata, 0); const da = t, parti = v.slice(nv).map((x) => { const q = { n: m.punti.filter((p) => p.t >= t - 0.5 && p.t < t + x.durata - 0.5).length, durata: x.durata }; t += x.durata; return q; });
  const uno = parti.length === 1, lungo = parti.some((x) => x.n >= (uno ? 80 : 95) || (x.n >= (uno ? 60 : 75) && x.durata >= (uno ? 3000 : 4200))), corto = parti.slice(0, -1).some((x) => x.n && x.n < 34);
  if (!m.spezzata && ((!lungo && !corto) || m.punti.some((p) => p.t >= da - 0.5 && (p.certo || p.finitoSet || p.setNo)))) return null;
  return { da, a: t, video: parti.length, durata: t - da };
}
// Quante domande vede davvero chi ha caricato: i game di un set si segnano tutti insieme e contano come una sola
export const domandeDi = (m, quali = null) => (!quali && daDividere(m) ? 1 : 0) + new Set((quali || (m.punti || []).map((_, i) => i).filter((i) => m.punti[i].dubbio)).map((k) => { const p = m.punti[k]; return p.set ? `s${k}` : p.sospetto || !p.ultimo ? `p${k}` : `g${m.punti.slice(0, k).filter((x) => x.set || x.finitoSet).length}`; })).size;
