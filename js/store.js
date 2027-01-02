// I dati: condivisi nel database della pagina, oppure solo su questo dispositivo se il database non c'e'.
import { leggi, scrivi, pronto } from "./ricordo.js";
const attesa = (p, ms) => Promise.race([p, new Promise((ok) => setTimeout(() => ok(null), ms))]);
export const usa = (nome, ms = 12000) => (SERVER ? Promise.resolve(nome === "sample" ? lettore : null) : globalThis.claude?.use ? attesa(globalThis.claude.use(nome).catch(() => null), ms) : Promise.resolve(null));

function locale() {
  const K = "pitcheye-padel";
  let tutto;
  try { tutto = JSON.parse(localStorage.getItem(K)) || {}; } catch { tutto = {}; }
  const ascolti = {};
  const scrivi = () => { try { localStorage.setItem(K, JSON.stringify(tutto)); } catch {} };
  const avvisa = (c) => (ascolti[c] || []).forEach((f) => f(Object.entries(tutto[c] || {}).map(([id, d]) => ({ id, ...structuredClone(d) }))));
  return {
    modo: "locale", scrive: true, uid: null, capo: true,
    ascolta(c, f) { (ascolti[c] ??= []).push(f); queueMicrotask(() => avvisa(c)); },
    async salva(c, id, d) { (tutto[c] ??= {})[id] = JSON.parse(JSON.stringify(d)); scrivi(); avvisa(c); },
    async cancella(c, id) { delete tutto[c]?.[id]; scrivi(); avvisa(c); },
    async mio(d) { if (d === undefined) return structuredClone(tutto.mio || {}); tutto.mio = d; scrivi(); },
  };
}

// ---------- il server dell'app installata ----------
const SERVER = globalThis.document?.querySelector?.('meta[name="padel-server"]')?.content || "";
const magazzino = { leggi(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } }, scrivi(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } } };
let chiave = null;
const inTesta = (k) => { try { return JSON.parse(leggi(k)); } catch { return null; } };
function laChiave() { chiave ??= inTesta("padel-chiave"); if (!chiave) { chiave = [...crypto.getRandomValues(new Uint8Array(32))].map((x) => x.toString(16).padStart(2, "0")).join(""); scrivi("padel-chiave", JSON.stringify(chiave)); } return chiave; }
function scade(ms, altro) { const c = new AbortController(); setTimeout(() => c.abort(), ms); if (altro?.aborted) c.abort(); altro?.addEventListener("abort", () => c.abort(), { once: true }); return c.signal; }
export const conServer = !!SERVER;
// Le pagine e il server possono stare in due posti diversi: l'indirizzo delle pagine lo dice "padel-casa"
const CASA = globalThis.document?.querySelector?.('meta[name="padel-casa"]')?.content || "";
export const casa = SERVER ? (CASA ? new URL(CASA, globalThis.location?.href).href : new URL("/", new URL(SERVER, globalThis.location?.href)).href) : "";
export async function chiama(op, d = {}, { ms = 25000, segnale } = {}) {
  let r;
  try { r = await fetch(SERVER, { method: "POST", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ ...d, op, chiave: laChiave() }), signal: scade(ms, segnale) }); } catch (e) { throw segnale?.aborted ? { code: "cancelled" } : { code: "rete", message: "Nessuna connessione. Riprova" }; }
  const j = await r.json().catch(() => null);
  if (!r.ok) throw { code: j?.code || (r.status >= 500 ? "upstream_error" : "richiesta"), message: j?.message || "Il server non risponde. Riprova tra poco", stato: r.status };
  return j;
}
const passa = (e) => e.code === "rete" || e.stato >= 500;
async function remoto() {
  const C = magazzino.leggi("padel-cache") || {}, R = C.docs || {}, ascolti = {}, coda = inTesta("padel-coda") || [];
  let codaScritta = JSON.stringify(coda), da = C.da || 0, mio = C.mio || {}, tutto = false, giro = null, vivo = Date.now(), timer;
  const righe = (c) => Object.entries(R[c] || {}).map(([id, d]) => ({ id, ...structuredClone(d) }));
  const avvisa = (c) => (ascolti[c] || []).forEach((f) => f(righe(c)));
  const conserva = () => { if (!tutto) magazzino.scrivi("padel-cache", { da, mio, docs: R, dentro: s.dentro, uid: s.uid, spazi: s.spazi, capo: s.capo, motori: s.motori, gateway: s.gateway, accessi: s.accessi, legati: s.legati }); const t = JSON.stringify(coda); if (t !== codaScritta) { codaScritta = t; scrivi("padel-coda", t); } };
  // `inizio` e' quando e' partita la richiesta: quello che ho cambiato io dopo vale di piu' di quello che arriva
  const tocchi = {}, tocca = (c, id) => { tocchi[`${c}/${id}`] = Date.now(); }, mioPiuNuovo = (c, id, inizio) => (tocchi[`${c}/${id}`] || 0) >= inizio;
  const metti = (docs, inizio = Infinity) => { const mossi = new Set(); for (const x of docs) { const r = (R[x.raccolta] ??= {}); if (mioPiuNuovo(x.raccolta, x.id, inizio) || coda.some((q) => q.raccolta === x.raccolta && q.id === x.id)) continue; if (x.tolto) { if (x.id in r) { delete r[x.id]; mossi.add(x.raccolta); } } else if (JSON.stringify(r[x.id]) !== JSON.stringify(x.dati)) { r[x.id] = x.dati; mossi.add(x.raccolta); } } return mossi; };
  // Le cose da mandare partono una alla volta, in ordine, e restano segnate finche' il server non le ha prese
  let svuoto = null;
  const svuota = () => (svuoto ??= (async () => {
    while (coda.length) {
      const q = coda[0]; let r = {}; try { r = await chiama(q.op, q); } catch (e) { if (passa(e)) throw e; s.rifiuto?.(e); setTimeout(() => giraOra(true).catch(() => {}), 50); }
      const i = coda.indexOf(q); if (i >= 0) coda.splice(i, 1); if (q.op === "salva") { tocca(q.raccolta, q.id); sistema(q.raccolta, q.id, q.dati, r); } conserva();
    }
  })().finally(() => { svuoto = null; }));
  const sistema = (c, id, x, r) => { if (r?.dati && JSON.stringify(r.dati) !== JSON.stringify(x) && JSON.stringify(R[c]?.[id]) === JSON.stringify(x)) { R[c][id] = r.dati; avvisa(c); } };
  const accoda = (q) => { const i = coda.findIndex((x) => x.op === q.op && x.raccolta === q.raccolta && x.id === q.id); if (i >= 0) coda.splice(i, 1); coda.push(q); conserva(); };
  // Nomi, personaggi, avvisi e inviti si vedono subito e si salvano dietro: nessuno aspetta il server
  const SUBITO = new Set(["giocatori", "avvisi", "uscite", "config"]), parti = () => svuota().then(() => (coda.length ? parti() : s.linea?.(true)), () => s.linea?.(false));
  // Una sincronizzazione alla volta. Da zero si riparte puliti, cosi' chi esce da una lega non ne tiene i dati
  function giraOra(daZero = false) {
    if (daZero) { const p = (giro || Promise.resolve()).catch(() => {}).then(() => { da = 0; giro = null; return giraOra(); }); return p; }
    return (giro ??= (async () => {
      await svuota();
      const intero = da === 0, inizio = Date.now();
      return applica(await chiama("sync", { da: intero ? 0 : Math.max(1, da - 4000), tutto }), intero, inizio);
    })().finally(() => { giro = null; }));
  }
  function applica(x, intero, inizio) {
    // Non sono piu' in lega (tolto da un admin, o passato a un altro telefono): si riparte puliti
    if (!intero && s.dentro && !x.dentro) { s.dentro = false; da = 0; mio = x.mio; setTimeout(() => giraOra().catch(() => {}), 50); }
    s.dentro = x.dentro; s.spazi = x.spazi || []; s.uid = x.uid; s.capo = x.capo; s.motori = x.motori; s.gateway = x.gateway; s.accessi = x.accessi || {}; s.legati = x.legati || [];
    const prima = new Set(Object.keys(R));
    if (intero) { const nuovi = new Set(x.docs.map((d) => `${d.raccolta}/${d.id}`)); for (const c in R) for (const id in R[c]) if (!nuovi.has(`${c}/${id}`) && !mioPiuNuovo(c, id, inizio)) delete R[c][id]; }
    const mossi = metti(x.docs, inizio); if (x.ora > da && (intero || da)) da = x.ora; if (intero && !da) da = 1;
    if (JSON.stringify(x.mio) !== JSON.stringify(mio) && !coda.length && Date.now() - mioDa > 5000) mio = x.mio;
    conserva(); for (const c of intero ? new Set([...prima, ...Object.keys(ascolti)]) : mossi) avvisa(c); if (mossi.size) vivo = Date.now(); return x;
  }
  let mioDa = 0;
  const ogni = () => { clearTimeout(timer); timer = setTimeout(async () => { if (!document.hidden) await giraOra().then(() => s.linea?.(true), () => s.linea?.(false)); ogni(); }, Date.now() - vivo < 9e4 ? 12000 : 45000); };
  for (const t of ["pointerdown", "keydown"]) addEventListener(t, () => { if (Date.now() - vivo > 45000) { vivo = Date.now(); giraOra().catch(() => {}); ogni(); } else vivo = Date.now(); }, { passive: true, capture: true });
  addEventListener("online", () => giraOra().then(() => s.linea?.(true), () => {}));
  document.addEventListener("visibilitychange", () => { if (!document.hidden) { giraOra().then(() => s.linea?.(true), () => {}); ogni(); } });
  async function manda(q) { try { if (coda.length) await svuota(); return await chiama(q.op, q); } catch (e) { if (!passa(e)) { giraOra(true).catch(() => {}); throw e; } accoda(q); s.linea?.(false); return {}; } }
  const s = {
    modo: "server", scrive: true, uid: C.uid || null, spazi: C.spazi || [], dentro: !!C.dentro, capo: !!C.capo, motori: C.motori || [], gateway: !!C.gateway, cascata: true, accessi: C.accessi || {}, legati: C.legati || [],
    ascolta(c, f) { (ascolti[c] ??= []).push(f); queueMicrotask(() => f(righe(c))); },
    async salva(c, id, d, altro = {}) { const { id: _, ...x } = JSON.parse(JSON.stringify(d)), v = R[c]?.[id]; (R[c] ??= {})[id] = x; vivo = Date.now(); tocca(c, id); const q = { op: "salva", raccolta: c, id, dati: x, ...altro }; if (SUBITO.has(c) || (c === "partite" && v && x.stato !== "analisi" && (x.video || []).length === (v.video || []).length)) { accoda(q); parti(); return; } const r = await manda(q); tocca(c, id); sistema(c, id, x, r); conserva(); },
    async cancella(c, id) { if (R[c]) delete R[c][id]; tocca(c, id); await manda({ op: "cancella", raccolta: c, id }); tocca(c, id); conserva(); },
    async mio(d) { if (d === undefined) return structuredClone(mio); const cambia = d.lega !== mio.lega; mio = structuredClone(d); mioDa = Date.now(); await manda({ op: "mio", id: "mio", dati: mio }); conserva(); if (cambia) await giraOra(true).catch(() => {}); },
    // Tutto o niente in una richiesta: se manca la rete non resta niente a meta'
    async insieme(passi, nuovoMio) { await giro?.catch(() => {}); await svuota(); const r = await chiama("insieme", { passi: [...passi.map((p) => { if (!p.dati) return p; const { id: _, ...dati } = p.dati; return { ...p, dati: p.op === "salva" ? dati : p.dati }; }), { op: "sync", da: 0, tutto }] }); mio = structuredClone(nuovoMio); mioDa = Date.now(); da = 0; applica(r.esiti.at(-1), true, Infinity); },
    async cerca(codice) { const x = await chiama("codice", { codice }); for (const c of metti(x.docs)) avvisa(c); return x.docs.find((d) => d.raccolta === "leghe").id; },
    async mie() { return (await chiama("mie")).altrove; },
    async cambio() { return (await chiama("cambio")).codice; },
    async prendi(codice) { await chiama("prendi", { codice }); mioDa = 0; await giraOra(true); return structuredClone(mio); },
    // Con Google o Apple: se quel conto ha gia' il suo giocatore questo telefono diventa suo, e si riparte dai suoi dati
    async accedi(con, foglio, unisci) { await svuota().catch(() => {}); const r = await chiama("accedi", { con, foglio, ...(unisci ? { unisci: true } : {}) }); if (r.esito !== "scegli") { mioDa = 0; await giraOra(true); } return r.esito === "entrato" ? { ...r, mio: structuredClone(mio) } : r; },
    async scollega(con) { await chiama("scollega", con ? { con } : {}); await giraOra(true); },
    async diventaCapo(codice) { await chiama("capo", { codice }); s.capo = true; await giraOra(true); },
    async guarda(v) { if (tutto === v) return; tutto = v; await giraOra(true).catch(() => {}); },
    aggiorna: () => giraOra(),
    rinfresca: () => giraOra(true).then((x) => { s.linea?.(true); return x; }),
    async invitoCapo() { return (await chiama("invitocapo")).codice; },
    annuncio: (tipo) => chiama("annuncio", { tipo }, { ms: 60000 }),
    inciampo: (x) => chiama("inciampo", x), async inciampi() { return (await chiama("inciampi")).l; },
  };
  if (!s.uid) for (;;) { try { await giraOra(); break; } catch (e) { const p = document.querySelector("#app .m"); if (p) p.textContent = e.code === "rete" ? "Nessuna connessione. Nuovo tentativo in corso..." : "Il server non risponde. Nuovo tentativo in corso..."; await new Promise((ok) => setTimeout(ok, 3000)); } } else giraOra().catch(() => s.linea?.(false));
  ogni(); return s;
}
// Chi legge i fotogrammi: stessa forma di quello delle pagine Claude, ma passa dal nostro server
const in64 = async (b) => { const u = new Uint8Array(await b.arrayBuffer()); let t = ""; for (let i = 0; i < u.length; i += 32768) t += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(t); };
async function lettore(_, o) {
  const immagini = await Promise.all(o.images.map(in64));
  for (let k = 0; ; k++) {
    try { const x = await chiama("leggi", { partita: lettore.partita, prova: lettore.prova, passo: o.compito.passo, compito: o.compito, modello: o.model, sforzo: o.effort, immagini, ...(o.fila ? { fila: true } : {}) }, { ms: 280000, segnale: o.fila ? undefined : o.signal /* un pezzo gia' partito per la fila si lascia arrivare: tagliarlo vorrebbe dire pagarlo due volte */ }); return { ...x, truncated: false, modelApplied: x.modello }; }
    catch (e) { const pieno = e.code === "rate_limited" || e.stato === 546 || e.stato === 503; /* 546: tante analisi insieme, il server di Supabase chiede di aspettare */ if (k >= (pieno ? 7 : 3) || !(passa(e) && e.code !== "spenta" || pieno)) throw e.code === "rete" ? { code: "upstream_error" } : e; await new Promise((ok) => setTimeout(ok, [2000, 8000, 20000, 30000, 45000, 60000, 60000][k] * (0.8 + Math.random() * 0.5))); if (o.signal?.aborted) throw { code: "cancelled" }; }
  }
}
// In fila a meta' prezzo: si lascia la domanda e si ritira la risposta quando e' pronta. Se la rete manca si riprova con calma
lettore.lascia = async (_, o) => { const x = await lettore(_, { ...o, fila: true }); if (!x.fila) throw { code: "upstream_error" }; return x.fila; };
lettore.ritira = async (fila, segnale) => { try { return (await chiama("ritira", { partita: lettore.partita, prova: lettore.prova, fila }, { ms: 90000, segnale })).risposte; } catch (e) { if (segnale?.aborted) throw { code: "cancelled" }; if (e.code === "rate_limited" || e.code === "upstream_error" || passa(e)) return fila.map(() => null); throw e; } };
Object.assign(lettore, { compiti: true, insieme: 3, limits: async () => ({ images: { maxCount: 7 } }) });

export async function apri() {
  if (SERVER) { await pronto; return remoto(); }
  const [db, user] = await Promise.all([usa("db"), usa("user")]);
  if (!db) return locale();
  const uid = user ? await user.id().catch(() => null) : null;
  const puo = user ? await user.can("data.write").catch(() => null) : null;
  const capo = user ? await user.isOwner().catch(() => false) : false;
  const privato = uid ? db.doc(`data/users/${uid}/stato`) : null;
  let mioLocale = {};
  const code = {}; // una scrittura alla volta per documento
  const inCoda = (k, f) => (code[k] = (code[k] || Promise.resolve()).catch(() => {}).then(f));
  return {
    modo: "condiviso", scrive: puo !== false, uid, capo: capo === true,
    ascolta(c, f, guasto) {
      const t = setTimeout(() => guasto?.("lento"), 10000);
      db.collection(c).onSnapshot((s) => { if (!s.metadata.fromCache || s.docs.length) clearTimeout(t); f(s.docs.map((d) => ({ ...structuredClone(d.data()), id: d.id })), s.metadata.fromCache); }, (e) => { clearTimeout(t); guasto?.(e.code); });
    },
    salva: (c, id, d) => inCoda(`${c}/${id}`, () => { const { id: _, ...x } = d; return db.doc(`${c}/${id}`).set(JSON.parse(JSON.stringify(x))); }),
    cancella: (c, id) => inCoda(`${c}/${id}`, () => db.doc(`${c}/${id}`).delete()),
    async mio(d) {
      if (d === undefined) { if (!privato) return mioLocale; const s = await privato.get().catch(() => null); return s?.exists ? structuredClone(s.data()) : {}; }
      mioLocale = d; if (privato) await inCoda("mio", () => privato.set(JSON.parse(JSON.stringify(d)))).catch(() => {});
    },
  };
}
export const nuovoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
