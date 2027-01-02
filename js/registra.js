// Registrare la partita con l'app: prima tre schede che dicono come si fa, poi la fotocamera che dice se il campo si vede tutto.
// Il video resta nel telefono, leggero. Quando si ferma, parte da solo il giro di sempre: chi gioca, analisi, domande.
import { guarda } from "./scorta.js";
import { guscio, iphone, android, chiedi, tocco, acceso } from "./telefono.js";
import { leggi, scrivi } from "./ricordo.js";
import { righe } from "./inquadra.js";
import { S, puoCaricare, quota, videoDi } from "./dati.js";
import { e, bt, icona, intesta, durata, quando } from "./ui.js";
import { nonAdmin } from "./lega.js";
import { racconta } from "./arrivo.js";
let app; export const collega = (a) => { app = a; };
const $ = (id) => document.getElementById(id), K = "padel-registrate";
const TIPI = ['video/mp4;codecs="avc1.42E01E,mp4a.40.2"', 'video/mp4;codecs="avc1.4D0028,mp4a.40.2"', 'video/mp4;codecs="avc1.42E01E,opus"', "video/mp4"];
const tipo = () => (typeof MediaRecorder === "undefined" ? null : TIPI.find((t) => MediaRecorder.isTypeSupported(t)) || null);
const versione = () => Number(document.querySelector('meta[name="guscio"]')?.content || 0);
// Si puo' registrare qui dentro? L'app Android vecchia non ha il permesso della fotocamera
export const sa = () => !!navigator.mediaDevices?.getUserMedia && !!navigator.storage?.getDirectory && !!tipo();

// ---------- quelle gia' registrate ----------
let elenco = (() => { try { return JSON.parse(leggi(K) || "[]"); } catch { return []; } })();
const segna = (nome, x) => { const i = elenco.findIndex((r) => r.nome === nome); if (x == null) elenco = elenco.filter((r) => r.nome !== nome); else if (i < 0) elenco = [{ nome, ...x }, ...elenco]; else elenco[i] = { ...elenco[i], ...x }; scrivi(K, JSON.stringify(elenco)); };
const cartella = async () => (await navigator.storage.getDirectory()).getDirectoryHandle("registra", { create: true });
const file = async (nome) => (await (await cartella()).getFileHandle(nome)).getFile();
const usata = (r) => S.partite.find((m) => videoDi(m).some((v) => v.nome === r.nome)) || S.tutti.partite.find((m) => videoDi(m).some((v) => v.nome === r.nome));
let L = null, n = 0; const attese = new Map();
function lavoro(m, pezzi = []) {
  if (!L) { L = new Worker(new URL("./registra-lavoro.js", import.meta.url), { type: "module" }); L.onmessage = ({ data }) => { const a = attese.get(data.id); attese.delete(data.id); data.errore ? a?.[1](new Error(data.errore)) : a?.[0](data.esito); }; L.onerror = (x) => { x.preventDefault?.(); for (const [, no] of attese.values()) no(new Error("lavoro")); attese.clear(); L = null; }; }
  const id = ++n; return new Promise((ok, no) => { attese.set(id, [ok, no]); L.postMessage({ ...m, id }, pezzi); });
}
// All'avvio: una registrazione rimasta a meta' (telefono spento, app chiusa) si sistema da sola
export async function rimetti() {
  if (!sa()) return; try {
    const c = await cartella(), veri = new Map(); for await (const [nome, h] of c.entries()) if (h.kind === "file") veri.set(nome, h);
    for (const r of [...elenco]) if (!veri.has(r.nome)) segna(r.nome, null);
    for (const [nome, h] of veri) { if (R?.nome === nome) continue; const r = elenco.find((x) => x.nome === nome); if (r?.durata) continue; const f = await h.getFile(), x = await lavoro({ op: "recupera", nome }).catch(() => null); if (x?.durata > 5) segna(nome, { quando: r?.quando || f.lastModified, durata: Math.round(x.durata), mb: Math.round(x.misura / 1e6), amezzo: true }); else { await c.removeEntry(nome).catch(() => {}); segna(nome, null); } }
    if (elenco.length && app.dove() === "carica") app.disegna();
  } catch (x) { console.warn("registrate", x?.message || x); }
}
const peso = (mb) => (mb >= 950 ? `${(mb / 1000).toFixed(1).replace(".", ",")} GB` : `${mb} MB`);
export const registrate = () => (elenco.length ? `<section class="pila"><h2>Registrazioni</h2><div class="carta" style="padding-block:4px">${elenco.map((r) => `<button class="el" data-f="regApri:${e(r.nome)}"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2)">${icona("film")}</i><span class="f1"><b>${quando(r.quando)}</b><small>${durata(r.durata)}, ${peso(r.mb)}</small></span>${usata(r) ? `<span class="et ok">${icona("ok", "p")}Caricata</span>` : icona("avanti", "p")}</button>`).join("")}</div></section>` : "");
// I video di questa partita sono ancora qui? Allora non serve cercarli
export const ancoraQui = (nomi) => nomi.length > 0 && nomi.every((x) => elenco.some((r) => r.nome === x));
export const prendi = (nomi) => Promise.all(nomi.map(file));

// ---------- 1. come si fa ----------
const CAMPO = (d) => `<g ${d}><path d="M0 62L38 30h64l38 32v10H0z" fill="#1f62ff"/><path d="M38 30V10h64v20" fill="#cfe0ff"/><path d="M38 30V10h64v20M0 62L38 30M140 62L102 30" fill="none" stroke="#fff" stroke-width="2" stroke-opacity=".85"/><path d="M12 52h116M70 52V38M32 36h76" fill="none" stroke="#fff" stroke-width="2.4"/><path d="M22 41h96" stroke="#1d1a16" stroke-width="3"/></g>`;
const TEL = (x, y, dentro, c = "", l = 96, a = 56) => `<g transform="translate(${x} ${y})" class="${c}"><rect width="${l}" height="${a}" rx="10" fill="#1d1a16"/><svg x="6" y="5" width="${l - 12}" height="${a - 10}" viewBox="0 0 140 76" preserveAspectRatio="xMidYMid slice"><rect width="140" height="76" fill="#9cc3ff"/>${dentro}</svg></g>`;
const FIG = [
  // dietro il vetro di fondo, al centro, in alto
  `<svg viewBox="0 0 280 190" aria-hidden="true"><path d="M20 150L84 84h112l64 66v18H20z" fill="#1f62ff"/><path d="M84 84V46h112v38" fill="#cfe0ff"/><path d="M84 84V46h112v38M20 150L84 84M260 150l-64-66" fill="none" stroke="#fff" stroke-width="3" stroke-opacity=".9"/><path d="M42 130h196M140 130v-30M72 97h136" fill="none" stroke="#fff" stroke-width="3.4"/><path d="M58 108h164" stroke="#1d1a16" stroke-width="4.5"/><rect x="20" y="22" width="240" height="146" rx="6" fill="#fff" fill-opacity=".1" stroke="#fff" stroke-width="4"/><path d="M36 34l34 0M36 34l0 26" stroke="#fff" stroke-width="4" stroke-linecap="round" opacity=".9"/><g class="reg-su"><path d="M118 82h44" stroke="var(--palla)" stroke-width="5" stroke-linecap="round" stroke-dasharray="1 9"/><rect x="108" y="36" width="64" height="38" rx="8" fill="#1d1a16"/><rect x="113" y="41" width="54" height="28" rx="4" fill="#2d2721"/><circle cx="121" cy="49" r="4.6" fill="var(--palla)"/></g><path class="reg-fr" d="M190 74V42m0 0l-7 8m7-8l7 8" fill="none" stroke="var(--palla)" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>`,
  // bene e male
  `<svg viewBox="0 0 280 190" aria-hidden="true">${TEL(28, 8, CAMPO('transform="translate(12 4) scale(.83 .9)"'), "", 224, 116)}<rect x="37" y="16" width="206" height="100" rx="7" fill="none" stroke="var(--palla)" stroke-width="6" class="reg-bor"/><g transform="translate(140 122)"><circle r="17" fill="var(--palla)" stroke="var(--carta)" stroke-width="4"/><path d="M-6.500 .5l4.500 4.500 9-9.500" fill="none" stroke="#1d1a16" stroke-width="3.600" stroke-linecap="round" stroke-linejoin="round"/></g>${[[24, 'transform="translate(-70 -22) scale(1.900)"'], [108, 'transform="rotate(16 70 40) translate(10 4) scale(.85)"'], [192, 'transform="translate(-46 30) scale(.85)"']].map(([x, d]) => `${TEL(x, 146, CAMPO(d), "", 64, 38)}<g transform="translate(${x + 60} 150)"><circle r="9" fill="var(--no)" stroke="var(--carta)" stroke-width="3"/><path d="M-3 -3l6 6M3 -3l-6 6" stroke="#fff" stroke-width="2.400" stroke-linecap="round"/></g>`).join("")}</svg>`,
  // si parte e ci si ferma
  `<svg viewBox="0 0 280 190" aria-hidden="true"><path d="M44 96h192" stroke="var(--linea)" stroke-width="12" stroke-linecap="round"/><path class="reg-corre" d="M44 96h192" stroke="var(--campo)" stroke-width="12" stroke-linecap="round" pathLength="100" stroke-dasharray="100"/><g transform="translate(44 96)"><circle r="27" fill="var(--carta)" stroke="var(--testo)" stroke-width="5"/><circle r="17" fill="var(--no)"/></g><g transform="translate(236 96)"><circle r="27" fill="var(--carta)" stroke="var(--testo)" stroke-width="5"/><rect x="-11" y="-11" width="22" height="22" rx="5" fill="var(--testo)"/></g><g class="reg-palla"><circle cx="0" cy="0" r="13" fill="var(--palla)" stroke="var(--testo)" stroke-width="3"/><path d="M-9 -8q8 8 0 16M9 -8q-8 8 0 16" fill="none" stroke="#fff" stroke-width="2.600"/></g></svg>`,
];
const PASSI = [["Telefono dietro il vetro, al centro", "Fermo e oltre 1,5 metri da terra"], ["Inquadra tutto il campo", "In orizzontale, fino al bordo verde"], ["Registra tutta la partita", "Dal primo servizio all'ultimo punto"]];
let passo = 0;
export function registra() {
  if (!puoCaricare()) return intesta("Registra") + nonAdmin();
  const q = quota(), ult = passo === 2;
  return intesta("Registra", null, `<button class="tondo" data-f="regVia" aria-label="Chiudi">${icona("chiudi")}</button>`) + `<main class="reg"><section class="carta reg-c"><div class="reg-f">${FIG[passo]}</div><h2>${PASSI[passo][0]}</h2><p class="m">${PASSI[passo][1]}</p></section><div class="reg-p" role="tablist">${PASSI.map((_, i) => `<button class="${i === passo ? "on" : ""}" data-f="regPasso:${i}" aria-label="Passo ${i + 1} di 3"></button>`).join("")}</div>
  ${ult ? `<div class="carta riga">${icona("orologio")}<span class="f1"><b>${q.resta} minuti di analisi disponibili</b><small id="reg-spazio">Il video resta sul tuo telefono</small></span></div>` : ""}
  <div class="attacca riga">${ult ? bt("Apri fotocamera", "regApriCam", "g largo", "video") : `${bt("Salta", "regApriCam", "f1")}${bt("Avanti", `regPasso:${passo + 1}`, "g f1")}`}</div></main>`;
}
async function spazio() { try { const x = await navigator.storage.estimate(); return Math.max(0, (x.quota - x.usage) / 1e6); } catch { return Infinity; } }

// ---------- 2. la fotocamera ----------
let R = null; export const aperta = () => !!R;
const MISURE = { grande: { w: 1920, h: 1080, bit: 4e6 }, piccola: { w: 1280, h: 720, bit: 2.2e6 } }, alMinuto = (m) => ((m.bit + 64000) * 60) / 8e6;
const gira = async (si) => { if (guscio && versione() >= 5) return chiedi("Schermo", si ? "orizzontale" : "libero").catch(() => {}); if (!android()) return; try { if (si) { if (!matchMedia("(display-mode: standalone)").matches && !document.fullscreenElement) await document.documentElement.requestFullscreen?.({ navigationUI: "hide" }); await screen.orientation.lock("landscape"); } else { screen.orientation.unlock?.(); if (document.fullscreenElement) await document.exitFullscreen(); } } catch {} };
export async function apri() {
  if (R) return; if (guscio && versione() < 5) return foglioApp(); if (!sa()) return foglioTelefono();
  document.body.insertAdjacentHTML("beforeend", `<div id="cam" class="c-cerco"><video id="cam-v" autoplay muted playsinline></video><div id="cam-q"><svg id="cam-l" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"></svg><i class="cam-b"></i></div>
  <button class="cam-t cam-x" data-f="camChiudi" aria-label="Chiudi">${icona("chiudi")}</button><p class="cam-d" id="cam-d" role="status"><i class="girino"></i><span>Apertura della fotocamera...</span></p><button class="cam-t cam-i" data-f="camAiuto" aria-label="Istruzioni">${icona("info")}</button>
  <div class="cam-c"><button class="cam-z" id="cam-z" data-f="camLargo" hidden>0,5x</button><button class="cam-r" id="cam-r" data-f="camParti" aria-label="Avvia la registrazione" disabled><i></i></button><span class="cam-s" id="cam-s"></span></div>
  <div class="cam-g"><svg viewBox="0 0 48 34" class="ruota-t" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><g class="tl"><rect x="12" y="10" width="24" height="14" rx="3.2" fill="#ffffff2e"/><path d="M32.4 15.4v3.2"/></g><path d="M7 20.500A17.500 13 0 0 1 19 4.600M19 4.600l-4.600-1.500M19 4.600l-3 3.800M41 13.500A17.500 13 0 0 1 29 29.400M29 29.400l4.600 1.500M29 29.400l3-3.800"/></svg><h2>Gira il telefono</h2><p>${iphone() || !guscio ? "Se non ruota, disattiva il blocco rotazione" : "In orizzontale si vede tutto il campo"}</p></div>
  <div class="cam-n" id="cam-n" data-f="camTocca"><span class="n" id="cam-t">0:00</span><b><i></i>Registrazione in corso</b><small id="cam-m">Tocca per vedere l'inquadratura</small></div></div>`);
  document.documentElement.classList.add("in-cam");
  R = { stato: "guardo", largo: false, vista: null, roll: 0 }; const mio = R; addEventListener("resize", posa); addEventListener("devicemotion", dritto); document.addEventListener("visibilitychange", torna);
  await gira(true); acceso(true); navigator.storage.persist?.().catch(() => {});
  const libero = await spazio(); if (R !== mio) return; mio.m = libero / alMinuto(MISURE.grande) < 100 ? MISURE.piccola : MISURE.grande; mio.minuti = Math.floor((libero * 0.95) / alMinuto(mio.m));
  try { await accendi(); } catch (x) { if (R !== mio) return; const no = x?.name === "NotAllowedError"; if (!no) racconta({ passo: "registra", err: String(x?.name || x?.message || "").slice(0, 80) }); await chiudi(); return no ? foglioPermesso() : foglioTelefono(); }
  if (R !== mio) return; $("cam-s").innerHTML = mio.minuti < 240 ? `${mio.minuti < 60 ? `${mio.minuti} min` : `${Math.floor(mio.minuti / 60)} h${mio.minuti % 60 ? ` ${mio.minuti % 60}` : ""}`}<small>di spazio</small>` : ""; $("cam-r").disabled = false; cerca();
}
async function accendi(id) {
  const mio = R, video = { ...(id ? { deviceId: { exact: id } } : { facingMode: { ideal: "environment" } }), width: { ideal: mio.m.w }, height: { ideal: mio.m.h }, frameRate: { ideal: 30, max: 30 } }; mio.flusso?.getTracks().forEach((t) => t.stop());
  let f; try { f = await navigator.mediaDevices.getUserMedia({ video, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } catch (x) { f = await navigator.mediaDevices.getUserMedia({ video }); } // senza microfono va bene lo stesso
  if (R !== mio) return f.getTracks().forEach((t) => t.stop()); mio.flusso = f; const v = $("cam-v"); v.srcObject = f; await v.play().catch(() => {}); v.onresize = posa; posa();
  // Il grandangolo: su certi telefoni e' uno zoom sotto l'uno, su altri una fotocamera a parte
  const t = f.getVideoTracks()[0], z = t.getCapabilities?.().zoom; mio.zoom = z && z.min < 0.95 ? z : null; if (!mio.id) mio.id = t.getSettings?.().deviceId;
  if (!mio.zoom && mio.ampia === undefined) { const d = (await navigator.mediaDevices.enumerateDevices().catch(() => [])).filter((x) => x.kind === "videoinput"); mio.ampia = d.find((x) => /ultra ?wide|ultra-?grandangolo|0[.,]5/i.test(x.label) && !/front|anterior/i.test(x.label))?.deviceId || null; }
  if (R === mio && $("cam-z")) { $("cam-z").hidden = !(mio.zoom || mio.ampia); $("cam-z").classList.toggle("on", mio.largo); }
}
// L'immagine non riempie sempre lo schermo: bordo e righe stanno sopra quello che si registra davvero
function posa() { const v = $("cam-v"), q = $("cam-q"); if (!v || !q || !v.videoWidth) return; const k = Math.min(v.clientWidth / v.videoWidth, v.clientHeight / v.videoHeight), w = v.videoWidth * k, h = v.videoHeight * k; Object.assign(q.style, { width: `${w}px`, height: `${h}px`, left: `${(v.clientWidth - w) / 2}px`, top: `${(v.clientHeight - h) / 2}px` }); if (R && !R.righe) disegna(sagoma(v.videoWidth, v.videoHeight), true); }
const sagoma = (W, H) => righe({ f: 0.46, x: 5, y: -1.3, z: 1.9, giu: 0.15, gira: 0, storto: 0 }, W, H).filter((_, i) => i !== 5);
function disegna(l, guida) { const s = $("cam-l"); if (!s) return; s.classList.toggle("tratti", !!guida); s.innerHTML = l.map((p) => `<path d="M${p.map((x) => x.join(" ")).join("L")}" vector-effect="non-scaling-stroke"/>`).join(""); }
function dico(stato, testo) { const c = $("cam"); if (!c) return; if (c.classList.contains(`c-${stato}`) && R.testo === testo) return; if (stato === "ok" && !c.classList.contains("c-ok")) tocco("MEDIUM"); for (const x of ["cerco", "sistema", "ok"]) c.classList.toggle(`c-${x}`, x === stato); R.testo = testo; $("cam-d").innerHTML = `${stato === "ok" ? icona("ok") : stato === "sistema" ? icona("attento") : `<i class="girino"></i>`}<span>${testo}</span>`; }
// Quanto e' storto, dal sensore del telefono dove si puo' leggere senza chiedere
const dritto = (x) => { const g = x.accelerationIncludingGravity; if (!R || g?.x == null || innerWidth < innerHeight || Math.abs(g.x) < Math.abs(g.y)) return; R.roll = R.roll * 0.8 + (Math.atan2(Math.abs(g.y), Math.abs(g.x)) * 57.3) * 0.2; };
async function cerca() {
  const mio = R, W = 960, tela = document.createElement("canvas"), w = (mio.w = new Worker(new URL("./inquadra-lavoro.js", import.meta.url), { type: "module" })); let g = null, cam = null, perse = 0, k = 0, no = 0, visto = 0;
  const chiede = (m, b) => new Promise((ok) => { const id = ++k, t = setTimeout(() => ok(null), 15000); w.onmessage = ({ data }) => { if (data.id !== id) return; clearTimeout(t); ok(data.errore ? null : data); }; w.postMessage({ ...m, id }, [b]); }); w.onerror = (x) => x.preventDefault?.();
  while (R === mio && mio.stato === "guardo") {
    const v = $("cam-v"); if (!v?.videoWidth || document.hidden || v.videoHeight > v.videoWidth) { await new Promise((ok) => setTimeout(ok, 400)); continue; }
    const H = Math.round((W * v.videoHeight) / v.videoWidth / 2) * 2; if (tela.width !== W || tela.height !== H) { tela.width = W; tela.height = H; g = tela.getContext("2d", { willReadFrequently: true }); cam = null; }
    g.drawImage(v, 0, 0, W, H); const b = g.getImageData(0, 0, W, H).data.buffer, r = await chiede({ W, H, buf: b, cam }, b); if (R !== mio || mio.stato !== "guardo") break;
    if (mio.roll > 8) { cam = null; mio.righe = null; disegna(sagoma(W, H), true); dico("sistema", "Raddrizza il telefono"); }
    else if (cam && r) { if (r.tiene) perse = 0; else if (++perse > 1) { cam = null; perse = 0; } }
    else if (r) { mio.righe = r.righe; disegna(r.righe || sagoma(W, H), !r.righe); if (r.stato === "ok") cam = r.cam; // Non lo trova: prima si aspetta un attimo, poi si dice come metterlo. Un consiglio preciso appena dato resta qualche secondo
      if (r.stato !== "cerco") { no = 0; visto = Date.now(); dico(r.stato, r.dice); } else if (++no > 2 && Date.now() - visto > 4000) dico("sistema", no > 30 ? "Campo non riconosciuto. Puoi registrare comunque" : r.dice); else if (!visto) dico("cerco", "Ricerca del campo..."); }
    await new Promise((ok) => setTimeout(ok, cam ? 900 : 250));
  }
  w.terminate(); tela.width = 0;
}

// ---------- 3. si registra ----------
const due = (x) => String(x).padStart(2, "0"), orologio = (s) => (s >= 3600 ? `${Math.floor(s / 3600)}:${due(Math.floor((s % 3600) / 60))}` : Math.floor(s / 60)) + `:${due(Math.floor(s % 60))}`;
async function parti() {
  const mio = R; if (!mio?.flusso || mio.stato !== "guardo") return; mio.stato = "parto"; $("cam-r").disabled = true; const d = new Date(); mio.quando = d.getTime(); mio.nome = `Partita ${due(d.getDate())}-${due(d.getMonth() + 1)} ${due(d.getHours())}.${due(d.getMinutes())}.${due(d.getSeconds())}.mp4`;
  try { await lavoro({ op: "apri", nome: mio.nome }); } catch { mio.stato = "guardo"; $("cam-r").disabled = false; cerca(); return app.nota("Salvataggio sul telefono non riuscito"); }
  const rec = (mio.rec = new MediaRecorder(mio.flusso, { mimeType: tipo(), videoBitsPerSecond: mio.m.bit, audioBitsPerSecond: 64000, videoKeyFrameIntervalDuration: 1000 })); mio.byte = 0;
  rec.ondataavailable = ({ data }) => { if (!data.size) return; mio.byte += data.size; lavoro({ op: "pezzo", blob: data }).catch((x) => { if (mio.guasto) return; mio.guasto = x.message === "spazio" ? "Spazio esaurito. Il video registrato finora è salvato" : "Registrazione interrotta. Il video registrato finora è salvato"; ferma(); }); };
  rec.onerror = () => { mio.guasto ??= "Registrazione interrotta. Il video registrato finora è salvato"; ferma(); }; rec.onstop = () => mio.fermato?.(); for (const t of mio.flusso.getTracks()) if (t.kind === "video") t.onended = () => { mio.guasto ??= "Fotocamera disattivata. Il video registrato finora è salvato"; ferma(); };
  rec.start(2000); mio.stato = "registro"; mio.inizio = performance.now(); segna(mio.nome, { quando: mio.quando, durata: 0, mb: 0 }); tocco("HEAVY");
  const c = $("cam"); c.classList.add("c-rec"); Object.assign($("cam-r"), { disabled: false }); $("cam-r").dataset.f = "camFerma"; $("cam-r").setAttribute("aria-label", "Ferma la registrazione"); $("cam-z").hidden = true; dico("ok", "Registrazione in corso"); mio.ore = setInterval(batti, 1000); batti(); buio(6000);
}
function batti() { if (!R?.inizio) return; const s = (performance.now() - R.inizio) / 1000, t = orologio(s); if ($("cam-t")) $("cam-t").textContent = t; if ($("cam-s")) $("cam-s").innerHTML = `<b class="n">${t}</b>`; const resta = R.minuti - s / 60; if (resta < 5 && $("cam-m")) $("cam-m").textContent = "Spazio quasi esaurito"; }
// Dopo un attimo lo schermo si fa nero: la batteria dura di piu' e nessuno tocca per sbaglio
const buio = (ms) => { clearTimeout(R.notte); R.notte = setTimeout(() => { if (R?.stato !== "registro" || $("sopra").firstChild) return; $("cam").classList.add("c-notte"); $("cam-v").pause(); }, ms); };
async function ferma() {
  const mio = R; if (!mio || mio.stato !== "registro") return; mio.stato = "chiudo"; clearInterval(mio.ore); clearTimeout(mio.notte); const c = $("cam"); c.classList.remove("c-notte"); c.classList.add("c-fine"); dico("cerco", "Salvataggio del video..."); app.chiudi();
  await new Promise((ok) => { mio.fermato = ok; setTimeout(ok, 8000); try { mio.rec.state === "inactive" ? ok() : mio.rec.stop(); } catch { ok(); } });
  const r = await lavoro({ op: "chiudi" }).catch(() => null), nome = mio.nome, guasto = mio.guasto; await chiudi();
  if (!r?.durata || r.durata < 5) { await butta(nome); app.vai("carica"); app.disegna(); return app.nota("Registrazione troppo corta, non salvata"); }
  segna(nome, { durata: Math.round(r.durata), mb: Math.round(r.misura / 1e6) }); if (guasto) app.nota(guasto); await analizza(nome);
}
const butta = async (nome) => { segna(nome, null); await (await cartella()).removeEntry(nome).catch(() => {}); };
const analizza = async (nome) => app.arriva([await file(nome)]);
async function chiudi() {
  const mio = R; if (!mio) return; R = null; clearInterval(mio.ore); clearTimeout(mio.notte); removeEventListener("resize", posa); removeEventListener("devicemotion", dritto); document.removeEventListener("visibilitychange", torna); mio.flusso?.getTracks().forEach((t) => { t.onended = null; t.stop(); }); mio.w?.terminate(); $("cam")?.remove(); document.documentElement.classList.remove("in-cam"); acceso(false); await gira(false);
}
function torna() { if (!R) return; if (document.hidden) { R.via = performance.now(); return; } acceso(true); if (R.stato === "registro" && R.via) { const s = (performance.now() - R.via) / 1000; R.via = null; if (s > 4) app.nota("Registrazione sospesa mentre l'app era in secondo piano"); } if (!$("cam").classList.contains("c-notte")) $("cam-v")?.play().catch(() => {}); }
// Il tasto indietro: chi sta registrando non deve perdere tutto con un tocco
export function indietro() { if (!R) return false; if (R.stato === "registro") azioni.camFerma(); else if (R.stato === "guardo") azioni.camChiudi(); return true; }

const fotocamera = (t, c) => `<label class="bt largo ${c}" for="f-reg" tabindex="0">${icona("video")}${t}</label><input id="f-reg" type="file" accept="video/*" capture="environment" hidden data-c="filmato">`;
const testaF = (t) => `<div class="riga tra"><h2>${t}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>`;
const foglioTelefono = () => { app.foglio(`${testaF("Usa la fotocamera del telefono")}<p>La registrazione dall'app non è disponibile su questo dispositivo. Registra con la fotocamera in orizzontale, con tutto il campo visibile, poi carica il video.</p>${fotocamera("Apri fotocamera", "g")}`); };
const foglioApp = () => { app.foglio(`${testaF("Aggiornamento necessario")}<p>La registrazione richiede l'ultima versione dell'app. In alternativa usa la fotocamera del telefono.</p><a class="bt g largo" href="${app.APK}" target="_blank" rel="noopener">${icona("scarica")}Scarica la nuova versione</a>${fotocamera("Usa la fotocamera", "")}`); };
const foglioPermesso = () => { app.foglio(`${testaF("Fotocamera non autorizzata")}<p>${guscio ? "Apri Impostazioni, App, PitchEye Padel, Autorizzazioni e consenti la fotocamera." : iphone() ? "Apri Impostazioni, App, Safari, Fotocamera e scegli Consenti. Poi riprova." : "Tocca l'icona accanto all'indirizzo, apri Autorizzazioni e consenti la fotocamera. Poi riprova."}</p>${bt("Riprova", "regApriCam", "g largo", "cambia")}${fotocamera("Usa la fotocamera del telefono", "")}`); };
export const cambi = { filmato(_, el) { const f = [...el.files]; if (!f.length) return; app.chiudi(); return app.arriva(f); } };
export const azioni = {
  regInizia() { passo = 0; if (leggi("padel-reg-visto")) { app.vai("registra"); return apri(); } app.vai("registra"); },
  regPasso(i) { passo = Number(i); app.disegna(); if (passo === 2) spazio().then((mb) => { const x = $("reg-spazio"), m = Math.floor((mb * 0.95) / alMinuto(mb / alMinuto(MISURE.grande) < 100 ? MISURE.piccola : MISURE.grande)); if (x && m < 300) x.textContent = `Spazio nel telefono per ${durata(m * 60)}`; }); },
  regVia() { passo = 0; app.vai("carica"); },
  regApriCam() { app.chiudi(); scrivi("padel-reg-visto", "si"); return apri(); },
  async camChiudi() { if (R?.stato !== "guardo") return; await chiudi(); app.vai("carica"); },
  async camAiuto() { if (R?.stato !== "guardo") return; await chiudi(); passo = 0; app.vai("registra"); app.disegna(); },
  async camLargo() { const mio = R; if (mio?.stato !== "guardo") return; mio.largo = !mio.largo; mio.righe = null; if (mio.zoom) { await mio.flusso.getVideoTracks()[0].applyConstraints({ advanced: [{ zoom: mio.largo ? mio.zoom.min : 1 }] }).catch(() => {}); $("cam-z").classList.toggle("on", mio.largo); } else await accendi(mio.largo ? mio.ampia : mio.id).catch(() => app.nota("Cambio di fotocamera non riuscito")); },
  camParti: parti,
  camTocca() { if (!R) return; $("cam").classList.remove("c-notte"); $("cam-v").play().catch(() => {}); if (R.stato === "registro") buio(8000); },
  camFerma() { if (R?.stato !== "registro") return; azioni.camTocca(); app.foglio(`<div class="vuoto" style="padding:6px 0 0"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2);margin:0 auto">${icona("palla")}</i><h2>Terminare la registrazione?</h2><p class="m">Durata ${orologio((performance.now() - R.inizio) / 1000)}</p></div><div class="riga">${bt("Continua", "chiudi", "f1")}${bt("Termina", "camFinita", "v f1")}</div>`, "su-cam"); },
  camFinita() { return ferma(); },
  regApri(nome) { const r = elenco.find((x) => x.nome === nome), m = r && usata(r); if (!r) return; app.foglio(`${testaF("Registrazione")}<p class="m">${quando(r.quando)}, ${durata(r.durata)}, ${peso(r.mb)}${r.amezzo ? ". Registrazione parziale, l'app si è chiusa durante la ripresa" : ""}</p>${m ? `<a class="bt g largo" href="#${m.stato === "pubblicata" ? "partita" : m.stato === "analisi" ? "analisi" : "domande"}-${m.id}" data-f="chiudi+">Apri partita</a>` : bt("Carica e analizza", `regAnalizza:${e(nome)}`, "g largo", "fulmine")}${bt("Salva nel telefono", `regSalva:${e(nome)}`, "largo", "scarica")}${bt("Elimina video", `regElimina:${e(nome)}`, "r largo", "cestino")}`); },
  async regAnalizza(nome) { app.chiudi(); await analizza(nome); },
  async regSalva(nome) { const f = await file(nome); if (navigator.canShare?.({ files: [f] }) && iphone()) { try { await navigator.share({ files: [f] }); return app.chiudi(); } catch (x) { if (x?.name === "AbortError") return; } } const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: nome }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); app.chiudi(); app.nota("Video salvato nei download"); },
  async regElimina(nome) { const r = elenco.find((x) => x.nome === nome), m = r && usata(r), st = m && (await guarda(m.id)), serve = m && (m.stato === "analisi" ? "L'analisi non è completa e senza il video si interrompe." : m.punti.some((p) => p.stima) && !st?.finito ? "Serve per rivedere alcuni punti. Le statistiche restano salvate." : ""); app.foglio(`<h2>${serve ? "Il video serve ancora" : "Eliminare il video?"}</h2><p>${serve || "Il video viene eliminato dal telefono. Le statistiche restano salvate."}</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt("Elimina video", `regEliminaSi:${e(nome)}`, "r f1", "cestino")}</div>`); },
  async regEliminaSi(nome) { await butta(nome); app.chiudi(); app.disegna(); app.nota("Video eliminato"); },
};
