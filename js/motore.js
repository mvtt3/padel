// Il lavoro dietro le quinte: apre i video, fa partire l'analisi, tiene il punteggio in ordine.
import { assesta } from "./precisi.js";
import { sviluppa } from "./stat.js";
import { conBatte } from "./regole.js";
import { battitori, correggi } from "./mappe.js";
import { Occhio } from "./occhio.js"; import { lati } from "./campo.js";
import * as A from "./ai.js";
import { racconta } from "./arrivo.js";
import { Sorgente, Unita } from "./video.js";
import * as SC from "./scorta.js"; import { altroVideo, impronta } from "./impronta.js";
import { usa } from "./store.js";
import { acceso, permessoAvvisi, avvisoTelefono, lavoroSfondo, fineSfondo } from "./telefono.js";
import { S, gio, partita, salvaPartita, salvaLettura, nuovoId, avvisa, videoDi, conf, domandeDi, daDividere } from "./dati.js"; import { tagliaSet } from "./regole.js";

export const V = { sorgente: null, partita: null }; // i video aperti adesso
export const J = { attivo: false, id: null }; // l'analisi in corso
export const SVEGLIA = { cambia: () => {}, fatto: () => {}, prima: async () => {} }; // chi disegna si aggancia qui

const TUTTE = [
  { id: "opus-chiedi", nome: "Opus trova, chi vince lo chiede", testo: "Taglia gli scambi e chi carica tocca chi ha vinto", s: { trova: "claude-opus-5-6", legge: "", dubbi: "" } },
  { id: "fable-chiedi", nome: "Fable trova, chi vince lo chiede", testo: "Costa il doppio di Opus", s: { trova: "claude-fable-5-2", legge: "", dubbi: "" } },
  { id: "chiedi", nome: "Sonnet trova, chi vince lo chiede", testo: "Taglia gli scambi e chi carica tocca chi ha vinto", s: { trova: "claude-sonnet-5-6", legge: "", dubbi: "" } },
  { id: "sonnet", nome: "Sonnet", testo: "Trova e legge da solo", s: { trova: "claude-sonnet-5-6", legge: "claude-sonnet-5-6", dubbi: "" } },
  { id: "sonnet-haiku", nome: "Sonnet trova, Haiku legge", testo: "Legge spendendo poco", s: { trova: "claude-sonnet-5-6", legge: "claude-haiku-5-5", dubbi: "" } },
  { id: "sonnet-opus", nome: "Sonnet, dubbi a Opus", testo: "Più attenta sui punti difficili", s: { trova: "claude-sonnet-5-6", legge: "claude-sonnet-5-6", dubbi: "claude-opus-5-6" } },
  { id: "opus", nome: "Sonnet trova, Opus legge", testo: "La più attenta tra i Claude", s: { trova: "claude-sonnet-5-6", legge: "claude-opus-5-6", dubbi: "" } },
  { id: "haiku", nome: "Haiku", testo: "La più economica, inventa molti scambi", s: { trova: "claude-haiku-5-5", legge: "claude-haiku-5-5", dubbi: "" } },
  { id: "luna", nome: "GPT Luna", testo: "La più economica di OpenAI", s: { trova: "gpt-6-luna", legge: "gpt-6-luna", dubbi: "" } },
  { id: "gemini", nome: "Gemini Flash", testo: "Veloce, di Google", s: { trova: "gemini-3-8-flash", legge: "gemini-3-8-flash", dubbi: "" } },
  { id: "gemini-sonnet", nome: "Gemini Flash e Sonnet", testo: "Flash trova i punti, Sonnet li legge", s: { trova: "gemini-3-8-flash", legge: "claude-sonnet-5-6", dubbi: "" } },
  { id: "astra", nome: "GPT Astra", testo: "La più cara", s: { trova: "gemini-3-8-flash", legge: "gpt-6-3-astra", dubbi: "" } },
];
// Solo quelle che da qui si possono usare davvero
export const ricette = () => { const vie = S.store?.motori ? S.store.motori : ["claude"], ok = (id) => !id || A.modello(id).via.some((v) => vie.includes(v)); const l = TUTTE.filter((r) => Object.values(r.s).every(ok)); return l.length ? l : TUTTE.slice(0, 6); };
export const ricetta = (id) => TUTTE.find((r) => r.id === id);
export const ricettaDi = (s) => TUTTE.find((r) => ["trova", "legge", "dubbi"].every((k) => (r.s[k] || "") === (s?.[k] || "")));
export const nomeRicetta = (s) => ricettaDi(s)?.nome || (s ? `${A.modello(s.legge)?.nome || s.legge}${s.dubbi ? `, dubbi a ${A.modello(s.dubbi)?.nome || s.dubbi}` : ""}` : "A mano");

export const durataTot = (m) => videoDi(m).reduce((n, v) => n + v.durata, 0);
// Dove comincia ogni set: ogni video e' un set, tranne i video gia' divisi, dove contano i tagli
const inizi = (m) => { const v = videoDi(m).reduce((r, x) => [...r, r.at(-1) + x.durata], [0]).slice(0, -1); return m.divisa ? [0, ...(m.tagli || []), ...v.slice(m.divisa)] : v; };
export const configDi = (m) => ({ ...m.config, area: m.config?.area || { su: 0, giu: 100, sx: 0, dx: 100 }, nomi: m.giocatori.map((g) => gio(g).nome), maglie: m.maglie, singolo: !!m.singolo, regole: m.regole, figure: m.figure, inizi: inizi(m) });
export const asciutto = (p) => { const x = { t: p.t, fine: p.fine, v: p.v, come: p.come || "non si vede", chi: p.chi ?? null, colpo: p.colpo || "non si vede" }; for (const k of ["serve", "lato", "nuovo", "chiVicino", "w", "wc", "vince", "sic", "nota", "corretto", "dubbio", "certo", "chiCerto", "riletto", "forse", "stima", "finito", "ultimo", "ultimissimo", "visto", "sospetto", "confermato", "aggiunto", "boh", "set", "setNo", "setBoh", "finitoSet", "quanti", "quantiTb", "parz", "letto", "parte", "soloTb"]) if (p[k] != null && p[k] !== false && p[k] !== "") x[k] = p[k]; return x; };

// L'arbitro ripassa tutti i punti ogni volta che qualcosa cambia. Non in una partita fissata: li' chi guardava le clip ha gia' detto tutto, e rifare i conti da capo sposterebbe game gia' confermati
// Un video che non e' l'ultimo e ha troppo pochi game per un set intero: il set continua nel video dopo. Allora si chiede com'e' andata tutta la partita
function setSpezzato(m) { if (m.stato === "pubblicata" || m.punti.some((p) => p.certo)) return; const v = videoDi(m), g = (m.regole?.gameSet || 6) - 1; let da = 0; for (const x of v.slice(0, -1)) { const a = da + x.durata, qui = m.punti.filter((p) => p.t >= da - 0.5 && p.t < a - 0.5); if (qui.length && !qui.some((p) => p.finitoSet || p.setNo) && qui.filter((p) => p.ultimo).length < g) { m.spezzata = true; return; } da = a; } }
const segna = (m, g) => { if (g) { m.ordine = conBatte(g.ordine, m.batte); m.vicini = g.vicini; if (g.regola) { m.regole = { ...m.regole, parita: g.regola }; m.regolaVista = true; } if (g.terzo && g.terzo !== m.regole?.terzo) m.regole = { ...m.regole, terzo: g.terzo }; if (g.salti) m.regole = { ...m.regole, salti: g.salti }; else if (m.regole?.salti) { const { salti, ...r } = m.regole; m.regole = r; } } if (g && !m.divisa) setSpezzato(m); m.punti = m.punti.map(asciutto); try { assesta(m, sviluppa(m).passi); } catch (e) { console.warn("precisi", e); } return m; };
// Chi dei due batte lo si capisce dal video. Quello che non e' chiaro si chiede, facendo vedere la clip
export function chiBatteDaSe(m, battute = []) {
  if (m.batte !== null || m.singolo) return m; let b = null; try { b = battitori({ ...m, tracce: [...(m.tracce || []), ...battute].sort((x, y) => x[0] - y[0]) }); } catch (e) { console.warn("battuta", e); } if (!b) return m; m.batteVoti = [b.A.voti, b.A.su, b.B.voti, b.B.su];
  if (b.A.g != null && b.B.g != null) { m.batte = [b.A.g, b.B.g]; m.ordine = conBatte(m.ordine, m.batte); m.batteVisto = true; delete m.batteSo; } else m.batteSo = { ...(b.A.g != null ? { A: b.A.g } : {}), ...(b.B.g != null ? { B: b.B.g } : {}) };
  return m;
}
// Quale coppia e' vicina e da che lato si batte: dove il telefono ha visto bene le posizioni, corregge quello che ha letto l'AI
export function lettiMeglio(m, punti, tracce) { if (m.singolo || !tracce?.length) return punti; try { return correggi({ ...m, punti, tracce: [...tracce].sort((x, y) => x[0] - y[0]) }); } catch (e) { console.warn("letture", e); return punti; } }
export function sistema(m) {
  if (daDividere(m)) return segna(m, null);
  let g = null; if (!m.fissata && m.punti.some((p) => p.serve || p.vince)) { m.punti = A.pareggia(m.punti, m.regole?.parita, configDi(m).inizi, m.config?.foto ?? null, m.regole?.terzo); g = A.giudica(m.punti, configDi(m)); }
  return segna(m, g);
}
// Lo stesso conto fuori dalla schermata. Se il telefono non ce la fa si fa qui, come prima
const conti = { w: null, n: 0, attese: new Map() };
const lavoraConti = (x) => { if (!conti.w) { conti.w = new Worker(new URL("./conti-lavoro.js", import.meta.url), { type: "module" }); conti.w.onmessage = ({ data }) => { conti.attese.get(data.n)?.(data); conti.attese.delete(data.n); }; conti.w.onerror = () => { for (const f of conti.attese.values()) f({ errore: "spento" }); conti.attese.clear(); conti.w = null; }; }
  const n = ++conti.n; return new Promise((ok) => { const fine = setTimeout(() => ok({ errore: "lento" }), 25000); conti.attese.set(n, (d) => { clearTimeout(fine); ok(d); }); conti.w.postMessage({ ...x, n }); }); };
// Dove finisce un set e comincia l'altro, quando sono nello stesso video
export async function trovaTagli(punti, parita, piano) { try { const r = await lavoraConti({ punti, parita, piano }); if (r.errore) throw new Error(r.errore); return r.taglio; } catch { return tagliaSet(punti, parita, piano); } }
async function sistemaFuori(m) {
  if (daDividere(m) || m.fissata || !m.punti.some((p) => p.serve || p.vince)) return segna(m, null);
  try {
    const { inizi, vicini, primo, regole, singolo } = configDi(m), r = await lavoraConti({ punti: m.punti, parita: m.regole?.parita, cfg: { inizi, vicini, primo, regole, singolo }, foto: m.config?.foto ?? null });
    if (r.errore) throw new Error(r.errore); m.punti = r.punti; return segna(m, r.g);
  } catch { return sistema(m); }
}
export const rigiudica = async (m) => salvaPartita(await sistemaFuori(m));

// ---------- i file ----------
// Una foto, un documento: si dice subito cos'e', invece di provare ad aprirlo
export const nonVideo = (f) => { const t = f.type || "", n = f.name || ""; return t.startsWith("video/") || /\.(mp4|mov|m4v|3gp|3g2|webm|mkv|avi|mts|m2ts|hevc|qt)$/i.test(n) ? "" : t.startsWith("image/") || /\.(jpe?g|png|heic|heif|webp|gif)$/i.test(n) ? "Il file è una foto. Scegli un video" : t || /\.[a-z0-9]{2,5}$/i.test(n) ? "Il file non è un video" : ""; };
export async function apriFile(files) {
  for (const f of files) { const no = nonVideo(f); if (no) throw new Error(no); }
  const parti = [];
  try { for (const f of files) { const s = await Sorgente.apri(f); s.nome = f.name; s.data = f.lastModified; parti.push(s); } } catch (x) { parti.forEach((p) => p.chiudi()); throw x; }
  return parti;
}
// I video giusti sono aperti? Senza tempo li vuole tutti, con un tempo solo quello del suo set
export const haVideo = (id, t) => V.partita === id && !!V.sorgente && (t == null ? V.sorgente.parti.every(Boolean) : !!V.sorgente.dove(t).parte);
export const tieni = (id, u) => { if (V.sorgente && V.sorgente !== u && !J.attivo) V.sorgente.chiudi(); V.sorgente = u; V.partita = id; };
// Riaprire i video di una partita: ogni file va al suo set guardando la durata
export async function riapri(m, files) {
  const parti = await apriFile(files), v = videoDi(m), miei = V.partita === m.id && !J.attivo ? V.sorgente?.parti : null, posti = v.map((_, i) => miei?.[i] || null), prima = posti.filter(Boolean).length;
  for (const p of parti) { let i = v.findIndex((x, k) => !posti[k] && Math.abs(x.durata - p.durata) <= 3); if (i >= 0 && v[i].firma) { p.firma = await impronta(p).catch(() => null); if (altroVideo(v[i], p)) i = -1; } if (i < 0) p.chiudi(); else posti[i] = p; }
  if (posti.filter(Boolean).length === prima) throw new Error("Il video non corrisponde a questa partita");
  const u = new Unita(posti, v.map((x) => x.durata)); if (miei) V.sorgente = null; tieni(m.id, u); return u;
}

// Le clip degli scambi incerti si mettono da parte appena il video e' aperto e la partita e' letta: dopo il video si puo' cancellare. occupato = mentre qualcuno guarda le clip si aspetta
export function tieniClip(id, occupato = () => false) {
  const m = partita(id); if (!m || m.stato === "analisi" || m.fissata || !haVideo(id) || !V.sorgente.inizi) return; const [sx, dx] = lati(V.sorgente.inizi.map((_, i) => m.camere?.[i])) || [0, 100];
  return SC.metti(m, V.sorgente, () => J.attivo || occupato(), { su: 0, giu: 100, ...m.config?.area, sx, dx });
}

// ---------- l'analisi ----------
// prova = true: la lettura serve solo al gestionale e non tocca la partita
// Le posizioni in campo le trova il telefono, mentre prepara il video. Se non ce la fa, pazienza: la partita esce senza mappe
async function guardaCampo(u, pezzo, lavoro, segnale) {
  if (typeof Worker === "undefined" || typeof OffscreenCanvas === "undefined" && !document.createElement) return null;
  const o = new Occhio(), via = () => { o.spegni("pausa"); return null; }; Object.assign(o.camere, lavoro.camere); segnale.addEventListener("abort", via, { once: true });
  try { await o.apri(); } catch (x) { console.warn("mappe", x?.message || x); o.spegni("apri"); return null; }
  for (let i = 0; i < u.inizi.length; i++) { const da = Math.max(pezzo.da, u.inizi[i]), a = Math.min(pezzo.a, u.inizi[i] + u.durate[i]); if (segnale.aborted) return via(); if (a - da > 30 && u.parti[i]) await o.campo(u, da, a, i).catch((x) => console.warn("campo", x?.message || x)); }
  if (segnale.aborted) return via(); if (!Object.values(o.camere).some(Boolean)) { o.spegni("campo"); return null; }
  lavoro.camere = { ...lavoro.camere, ...Object.fromEntries(Object.entries(o.camere).filter(([, c]) => c)) }; // dopo una pausa il campo non si cerca di nuovo
  u.spia = (t, v, i) => o.spia(t, v, i); return o;
}
export async function lavora(m, lavoro, prova = false) {
  // riprendendo si resta alla percentuale di prima
  const ctl = new AbortController(), segnale = ctl.signal, prima = J.coda; Object.assign(J, { attivo: true, id: m.id, prova, lavoro, errore: null, pausa: false, stato: J.id === m.id && J.lavoro === lavoro ? J.stato : null, ctl, via: Date.now(), viaPerc: null });
  // Con la pausa la schermata si ferma subito. Quello che era a meta' si chiude da solo in un attimo, e chi riprende lo aspetta
  const u = V.sorgente, code = [], stop = new Promise((_, no) => segnale.addEventListener("abort", () => no({ code: "cancelled" }), { once: true })), o = (p) => { code.push(p); return Promise.race([p, stop]); }; stop.catch(() => {});
  SVEGLIA.cambia(true);
  let ultimo = Date.now(), guasto = false;
  acceso(true); if (!prova) { permessoAvvisi(); lavoroSfondo("Analisi in corso", "Puoi usare altre app", 0); }
  const conserva = async () => { if (!prova && partita(m.id)) { m = { ...(partita(m.id) || m), lavoro }; await salvaPartita(m).catch(() => {}); } };
  try {
    await o(Promise.race([prima, new Promise((ok) => setTimeout(ok, 25000))])); if (u) u.stop = segnale;
    const sample = await o(usa("sample"));
    if (!sample) throw { code: "sampling_disabled" };
    if (sample.compiti) { sample.partita = m.id; sample.prova = !!prova; }
    const cfg = configDi(m), pezzo = lavoro.pezzo || { da: 0, a: durataTot(m) };
    if (!m.config?.area) { cfg.area = await o(V.sorgente.areaMossa().catch(() => cfg.area)); m = { ...m, config: { ...m.config, area: cfg.area } }; if (!prova) await salvaPartita(m); }
    const occhio = !prova && V.partita === m.id && V.sorgente && !inFila(lavoro) ? await o(guardaCampo(V.sorgente, pezzo, lavoro, segnale)) : null;
    // il ritaglio si decide una volta sola: dopo una pausa i fotogrammi nuovi devono essere uguali ai vecchi
    if (!lavoro.giro && !inFila(lavoro) && V.sorgente?.inizi) lavoro.lati = lati(V.sorgente.inizi.map((_, i) => lavoro.camere?.[i]));
    J.occhio = occhio; const raccogli = () => { if (!occhio) return; const visti = new Set((lavoro.tracce || []).map((x) => x[0])); lavoro.tracce = [...(lavoro.tracce || []), ...occhio.tracce.filter((x) => !visti.has(x[0]))].sort((x, y) => x[0] - y[0]); lavoro.camere = { ...lavoro.camere, ...Object.fromEntries(Object.entries(occhio.camere).filter(([, c]) => c)) }; occhio.tracce = []; };
    const r = await o(A.analizza({ sorgente: V.partita === m.id ? V.sorgente : null, salva: conserva, m: { ...cfg, pezzo, lati: lavoro.lati }, lavoro, sample, guarda: !prova, segnale, avanza: (x) => { if (segnale.aborted) return; if (x.fase === "attesa") { acceso(false); if (occhio && !occhio.chiuso && !occhio.ripasso) { V.sorgente && (V.sorgente.spia = null); let u = Date.now(); const metti = () => { raccogli(); return conserva(); }; occhio.ripasso = occhio.finito().then(metti).then(() => occhio.ripassa(V.sorgente, pezzo.da, pezzo.a, (lavoro.tracce || []).map((x) => Math.round(x[0])), () => { if (Date.now() - u > 45000) { u = Date.now(); metti(); } })).catch(() => {}); } } J.stato = x; const p = A.percento(x); if (!prova) lavoroSfondo(x.fase === "attesa" ? "Video ricevuto" : "Analisi in corso", x.fase === "attesa" ? "Una notifica avvisa al termine" : "Puoi usare altre app", x.fase === "attesa" ? -1 : p); J.viaPerc ??= [Date.now(), p]; SVEGLIA.cambia(); if (Date.now() - ultimo > 20000) { ultimo = Date.now(); conserva(); } } }));
    await salvaLettura({ id: nuovoId(), lega: m.lega ?? S.mio.lega, partita: m.id, quando: Date.now(), scelta: lavoro.scelta, prova: !!prova, pezzo, costo: lavoro.costo, letti: lavoro.letti, scritti: lavoro.scritti, ms: lavoro.ms, vero: !!lavoro.vero, chiamate: lavoro.chiamate, altri: lavoro.altri, punti: r.punti.map((p) => ({ t: p.t, fine: p.fine, v: p.v, come: p.come || null, chi: p.chi ?? null, dubbio: p.dubbio || undefined })) });
    // aperta su due telefoni: se l'altro ha gia' finito, qui non si tocca niente
    if (!prova && partita(m.id) && partita(m.id).stato !== "analisi") { J.attivo = false; J.id = null; acceso(false); fineSfondo(); if (occhio) { occhio.chiuso = true; occhio.spegni("fine"); } return SVEGLIA.cambia(true); }
    let battute = []; // servono solo a capire chi batte: nelle mappe conterebbero due volte l'inizio degli scambi
    if (occhio && !occhio.chiuso) { occhio.chiuso = true; if (V.sorgente) V.sorgente.spia = null; await occhio.ripasso; await occhio.finito(); raccogli(); if (!m.singolo && V.partita === m.id && V.sorgente) { // appena si e' capito chi batte in tutte e due le coppie si smette di guardare
      const bozza = await sistemaFuori({ ...structuredClone({ ...m, tracce: [] }), punti: structuredClone(r.punti) }), capito = () => { try { const b = battitori({ ...bozza, tracce: [...(lavoro.tracce || []), ...occhio.tracce].sort((x, y) => x[0] - y[0]) }); return b?.A.g != null && b.B.g != null; } catch { return false; } };
      await occhio.battute(V.sorgente, r.punti, (lavoro.tracce || []).map((q) => q[0]), capito).catch(() => {}); battute = occhio.tracce; } occhio.spegni("fine"); }
    if (!prova) {
      const x = structuredClone(partita(m.id) || m);
      const letti = lettiMeglio(x, r.punti, [...(lavoro.tracce || []), ...battute]);
      x.punti = [...(x.punti || []).filter((p) => p.t < pezzo.da - 1 || p.t > pezzo.a), ...letti].sort((a, b) => a.t - b.t);
      // delle posizioni si tengono solo quelle durante gli scambi
      if (lavoro.tracce?.length) { const dentro = (t) => r.punti.some((p) => t >= p.t - 1.5 && t <= p.fine + 0.5); x.tracce = [...(x.tracce || []).filter((q) => q[0] < pezzo.da - 1 || q[0] > pezzo.a), ...lavoro.tracce.filter((q) => dentro(q[0]))].sort((a, b) => a[0] - b[0]); x.camere = { ...x.camere, ...lavoro.camere }; }
      await sistemaFuori(x); chiBatteDaSe(x, battute); x.stato = "domande"; if (lavoro.scheda?.cosa?.length) x.ripresa = { cosa: lavoro.scheda.cosa }; delete x.lavoro;
      await salvaPartita(x);
      const n = domandeDi(x);
      await avvisa({ tipo: "analisi", titolo: "Analisi completata", testo: n ? `Rispondi a ${n === 1 ? "1 domanda" : `${n} domande`} per confermare il risultato` : "La partita è pronta da pubblicare", per: [x.da ?? S.mio.io], va: `domande-${x.id}` });
    }
    J.attivo = false; J.id = null;
    avvisoTelefono("Analisi completata", "Apri la partita per confermare il risultato");
    SVEGLIA.fatto(m.id, prova); if (!prova) tieniClip(m.id);
  } catch (err) {
    if (err?.code !== "cancelled") { console.warn("analisi", err); if (!prova && !["video", "quota"].includes(err?.code)) racconta({ passo: "analisi", err: String(err?.reason || err?.code || err?.message || "").slice(0, 80), min: Math.round(durataTot(m) / 60) }); if (!prova && err?.code !== "video") avvisoTelefono("Analisi interrotta", "Apri l'app per riprenderla"); }
    if (err?.code === "video") avvisoTelefono("Qualità del video insufficiente", "Apri l'app per scegliere come procedere");
    J.pausa = err?.code === "cancelled"; J.errore = J.pausa ? "L'analisi riprende dal punto in cui è in pausa." : A.messaggio(err); guasto = true;
  }
  J.attivo = false; if (u) u.spia = null; J.coda = Promise.allSettled(code).then(() => { if (u?.stop === segnale) u.stop = null; if (guasto && !J.attivo) return conserva(); });
  acceso(false); if (!prova) fineSfondo(); if (J.occhio) { J.occhio.chiuso = true; J.occhio.spegni("fine"); J.occhio = null; }
  SVEGLIA.cambia(true); if (guasto) await conserva();
}
// Tutto mandato: per finire non serve piu' il video, basta aspettare le risposte
export const inFila = (l) => !!l?.giro && l.fase === "cerca" && l.giro.every(([t]) => l.finestre[t] || l.fila?.[t]);
// Le analisi lasciate in fila si riprendono da sole quando si riapre l'app
let torno = false; export async function ritira() { if (J.attivo || J.errore || torno) return; const q = () => S.partite.find((x) => x.stato === "analisi" && x.da === S.mio.io && inFila(x.lavoro)); let m = q(); if (!m) return; torno = true; try { await Promise.race([SVEGLIA.prima(m.id), new Promise((ok) => setTimeout(ok, 15000))]); } catch {} torno = false; m = q(); if (m && !J.attivo) lavora(m, structuredClone(m.lavoro)); }
// Quali set mancano per continuare
export function mancano(m) { const l = (J.id === m.id && J.lavoro) || m.lavoro; if (inFila(l) && !l.scelta.legge) return []; const z = l?.pezzo || { da: 0, a: durataTot(m) }; let t = 0; return videoDi(m).map((v, i) => { const da = t; t += v.durata; return t > z.da + 1 && da < z.a - 1 && !haVideo(m.id, da + v.durata / 2) ? i + 1 : 0; }).filter(Boolean); }
export function riprendi(m) { const mia = J.id === m.id && J.lavoro; return lavora(m, mia ? J.lavoro : m.lavoro || A.nuovoLavoro(conf().scelta), mia ? J.prova : false); }
// Quanto manca, dal passo tenuto finora
export function manca() { const p = A.percento(J.stato), v = J.viaPerc; if (!J.attivo || !v || p - v[1] < 3) return null; return ((Date.now() - v[0]) / (p - v[1])) * (100 - p) / 1000; }
