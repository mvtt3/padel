// Dal video alle statistiche, per chi gioca: carica, chi gioca, analisi, domande, pubblica.
import * as No from "./notifiche.js";
import { chiGioca as creaScelta } from "./chigioca.js";
import { deriva } from "./scena.js";
import * as R from "./regole.js";
import * as St from "./stat.js";
import * as A from "./ai.js";
import { tocco, acceso } from "./telefono.js";
import { segnaVideo, cartaInterrotto, rigaIphone, foglioIphone } from "./arrivo.js";
import { finisceSet, proponi, spinta } from "./giochi.js";
import { Unita, mmss, orario, secondi } from "./video.js";
import { V, J, SVEGLIA, apriFile, tieni, riapri, lavora, riprendi, rigiudica, trovaTagli, manca, haVideo, mancano, inFila, tieniClip, configDi } from "./motore.js";
import { S, gio, io, partita, scrive, puoToccare, puoCaricare, admin, lega, quota, partiteSingole, conf, salvaPartita, togli, salvaGiocatore, nuovoGiocatore, nuovoOspite, nuovoId, nomiDi, NESSUNO, daSolo, pubblica, tab, videoDi, domandeDi, daDividere } from "./dati.js";
import { quotaRiga, foglioPieno, cambiaRegola, nonAdmin } from "./lega.js";
import { foglioPro, foglioPartite } from "./piano.js";
import { conferma, disPartite } from "./negozio.js";
import { segno, tipoDi } from "./segni.js";
import { attesa, basta, respiro, conAttesa } from "./attesa.js";
import { REGOLE } from "./regolamento.js";
import { Occhio } from "./occhio.js";
import { impronta, stessoVideo } from "./impronta.js";
import { registrate, ancoraQui, prendi } from "./registra.js";
import { cartaVideo } from "./clip.js"; import * as SC from "./scorta.js";
import { sfondo } from "./telefono.js";
import { e, bt, scelte, icona, intesta, avatar, barra, durata, quando, quandoOra, segnapunti } from "./ui.js";

let app; export const collega = (a) => { app = a; };
let C = null; // il caricamento che si sta compilando
const $ = (id) => document.getElementById(id);
const locale = (ms) => { const d = new Date(ms); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const nuovo = (a = null) => ({ a, parti: [], errore: "", apre: "", giocatori: [null, null, null, null], maglie: ["", "", "", ""], segni: [null, null, null, null], io: null, fuori: false, foto: [], k: 0, cerca: false, quando: null, circolo: lega()?.circolo || "", regole: { ...R.CONFIG, ...lega()?.regole }, istante: 0, singolo: false, ignoti: {}, scelta: false, sx: null, crea: async (n) => { const g = daSolo() ? nuovoOspite(n) : nuovoGiocatore(n, S.mio.lega); await salvaGiocatore(g); return g; }, anteprima });
const POSTI = () => (C.singolo ? [0, 2] : [0, 1, 2, 3]);
// Chi non e' stato scelto: da soli si chiama Compagno o Avversario, in una lega si chiede
const finto = (i) => (C.io == null || i === C.io ? "" : (C.io < 2) === (i < 2) ? "Compagno" : C.singolo ? "Avversario" : `Avversario ${(i % 2) + 1}`);
const nomeDi = (i) => (C.giocatori[i] ? gio(C.giocatori[i]).nome : C.ignoti[i] ? finto(i) || `Giocatore ${i + 1}` : "");
const CG = creaScelta({ bozza: () => C, app: { foglio: (...a) => app.foglio(...a), chiudi: () => app.chiudi(), nota: (t) => app.nota(t), disegna: () => app.disegna() }, nomeDi: (i) => nomeDi(i), posti: () => POSTI() });
export const pieno = () => !!C?.scelta && !C.a && !C.mano && C.parti.length > 0 && !C.apre;
export const PASSI = ["Carica", "Analisi", "Domande", "Pubblica"];
export const fasi = (n) => `<div class="fasi">${PASSI.map((p, i) => `<span class="${i < n ? "ok" : i === n ? "ora" : ""}">${p}</span>`).join("")}</div>`;

export const TINTE = [["bianca", "#ffffff"], ["nera", "#1b1d22"], ["grigia", "#9aa0a8"], ["blu", "#1d3fae"], ["azzurra", "#6cc3f0"], ["verde", "#1f9d55"], ["lime", "#c8e83a"], ["gialla", "#ffd23c"], ["arancione", "#ff8a2a"], ["rossa", "#d8322a"], ["bordeaux", "#7c1f33"], ["rosa", "#ff9fc4"], ["viola", "#7d3fc4"], ["marrone", "#7a5230"]];
const tinta = (n) => TINTE.find((t) => t[0] === n)?.[1];

// ---------- 1. il video ----------
const CONSIGLI = [["campo", "Tutto il campo", "Se non entra, usa lo zoom 0,5x"], ["", "In orizzontale", "In verticale il campo è piccolo"], ["telefono", "Telefono fermo e in alto", "Oltre 1,5 metri da terra"], ["film", "Un video per set", "Va bene anche un video unico"], ["video", "Il video originale", "WhatsApp riduce la qualità"]];
// Il telefono che inquadra tutto il campo: si capisce prima di leggere
// Il telefono che si gira in orizzontale, con le due freccine di sempre
const RUOTA = `<svg class="ruota-t" viewBox="0 0 48 34" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><g class="tl"><rect x="12" y="10" width="24" height="14" rx="3.2" fill="var(--tenue)"/><path d="M32.4 15.4v3.2"/></g><path d="M7 20.5A17.5 13 0 0 1 19 4.6M19 4.6l-4.6-1.5M19 4.6l-3 3.8"/><path d="M41 13.5A17.5 13 0 0 1 29 29.4M29 29.4l4.6 1.5M29 29.4l3-3.8"/></svg>`;
const INQUADRA = `<svg viewBox="0 0 176 104" aria-hidden="true"><rect x="3" y="3" width="170" height="98" rx="17" fill="#0d1836"/><rect x="13" y="10" width="150" height="84" rx="9" fill="#9cc3ff"/><path d="M13 58L60 36h56l47 22v27q0 9-9 9H22q-9 0-9-9z" fill="#1f62ff"/><path d="M60 36V18h56v18M60 36L13 58M116 36l47 22M13 24l47-6M163 24l-47-6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><path d="M27 74h122M88 74V42M50 41h76" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M39 47h98" stroke="#0d1836" stroke-width="3"/><g stroke="#0d1836" stroke-width="2"><circle cx="58" cy="66" r="6.5" fill="#d9f42a"/><circle cx="119" cy="64" r="6.5" fill="#d9f42a"/><circle cx="74" cy="38" r="3.6" fill="#ff8a2a"/><circle cx="103" cy="38" r="3.6" fill="#ff8a2a"/></g></svg>`;
export function carica() {
  if (!scrive()) return intesta("Carica") + `<main><div class="carta vuoto">${icona("lucchetto")}<p>Per caricare una partita serve l'invito di una lega</p></div></main>`;
  if (!puoCaricare() && !C?.a) return intesta("Carica") + nonAdmin();
  C ??= nuovo(); if (C.strano && !C.parti.includes(C.strano)) C.strano = null; if (C.strano) return strano(); if (pieno()) return CG.vista();
  return intesta(C.parti.length ? "Giocatori" : C.a ? "Aggiungi set" : "Carica", null, C.parti.length || C.a || C.mano ? `<button class="tondo" data-f="annullaCarica" aria-label="Annulla">${icona("chiudi")}</button>` : "") + `<main class="carica">${fasi(0)}${C.apre ? `<div class="lavora"><div class="rimb"></div><h2>${e(C.apre)}</h2><p class="m">Il video resta sul tuo telefono</p></div>` : C.parti.length ? chiGioca() : video()}</main>`;
}
// Nessuno in campo in tutto il video: non e' una partita. Lo dice il telefono in due secondi, prima di far scegliere chi gioca e senza spendere
function strano() {
  const p = C.strano, i = C.parti.indexOf(p), tanti = C.parti.length > 1; return intesta("Carica", null, `<button class="tondo" data-f="annullaCarica" aria-label="Annulla">${icona("chiudi")}</button>`) + `<main class="carica"><section class="carta strano"><div class="strano-v"><canvas id="strano" width="640" height="360"></canvas><i>${icona("aiuto")}</i></div><h2>Nessun giocatore riconosciuto</h2><p class="m">${tanti ? `Il video ${i + 1} non sembra` : "Il video non sembra"} una partita di padel</p>${bt("Scegli un altro video", `stranoCambia:${i}`, "g largo", "video")}${bt("Continua con questo video", "stranoVale", "largo")}</section></main>`;
}
async function ritrattoStrano() { const c = $("strano"), p = C?.strano; if (!c || !p) return; try { await p.vai(p.durata * 0.4, 1.1); if (!c.isConnected) return; c.height = Math.round((c.width * p.h) / p.w); c.getContext("2d").drawImage(p.v, 0, 0, c.width, c.height); } catch {} }
// Com'e' il video, detto subito e senza bloccare niente
const esitoVideo = (p) => (C?.mano ? "" : !p.esame ? `<span class="et"><i class="girino"></i>Controllo in corso</span>` : p.esame.note.length ? `<button class="et oro" data-f="notaVideo:${C.parti.indexOf(p)}">${icona("attento", "p")}Da controllare</button>` : `<span class="et ok">${icona("ok", "p")}Video idoneo</span>`);
// Prima se il video si vede, poi chi c'e' in campo: tutto sul telefono e gratis
async function esamina(c) {
  const vivo = () => C === c, cerca = !c.a && !c.foto.length && !c.mano; if (cerca) { c.cerca = c.scelta = true; app.disegna(); }
  for (const p of [...c.parti]) {
    if (!vivo() || c.mano) return; if (!p.esame && !p.vale) { const n = await Occhio.gente(p); if (!vivo()) return; if (n && n.every((x) => !x)) { c.strano = p; c.cerca = c.scelta = false; return app.disegna(); } }
    if (!p.esame) { p.esame = await Occhio.esamina(p); const x = vivo() && $(`esame-${c.parti.indexOf(p)}`); if (x) x.innerHTML = esitoVideo(p); }
    if (cerca && p === c.parti[0] && vivo()) {
      const quanti = c.singolo ? 2 : 4; let prime = false;
      // con sei foto si sa gia' chi gioca e chi guarda: appena una ha tutti si comincia, e dopo dodici secondi si comincia comunque.
      // Le altre arrivano dopo: finche' non si tocca nessuno passa davanti la migliore, poi quella che si guarda resta li'
      const da = performance.now(), metti = (l, fine) => {
        if (!vivo() || !l.length || (prime && !fine)) return; if (!fine && l[0].chi.length < quanti && l.length < 9 && performance.now() - da < 12000) return;
        const q = c.foto[c.k], resta = prime && (c.segni.some(Boolean) || q.chi.length >= quanti || q.chi.length >= l[0].chi.length); prime = true;
        c.foto = !resta || l.includes(q) ? l : [q, ...l]; c.k = resta ? c.foto.indexOf(q) : 0; if (!resta) c.sx = null; c.foto[c.k].presa = true; c.cerca = false; app.disegna();
      };
      const l = await Occhio.foto(p, p.esame.cam, vivo, 65, metti); if (!vivo()) return; metti(l.length ? l : await scatti(p), true); if (c.cerca) { c.cerca = false; app.disegna(); }
    }
  }
}
// Se il telefono non riesce a cercare i giocatori restano tre foto, e si toccano a mano
async function scatti(p) { const l = []; for (const t of [6, 15, 30].filter((x) => x < p.durata - 1)) try { if ((await p.vai(t, 1.1)) === false) continue; const img = Object.assign(document.createElement("canvas"), { width: Math.min(1280, p.w) }); img.height = Math.round((img.width * p.h) / p.w); img.getContext("2d").drawImage(p.v, 0, 0, img.width, img.height); l.push({ t, img, chi: [], tutti: [], voto: 0 }); } catch {} return l; }
async function anteprima(cv, im) { const u = C?.parti[0]; if (!cv || !u) return; im.style.aspectRatio = `${u.w}/${u.h}`; try { await u.vai(C.istante, 1.1); if (!cv.isConnected) return; cv.height = Math.round((cv.width * u.h) / u.w); cv.getContext("2d").drawImage(u.v, 0, 0, cv.width, cv.height); } catch {} }
const accesa = () => !S.store?.motori || S.store.motori.includes("anthropic") || !!S.store.gateway;
const scegli = (t, c = "") => `<label class="bt ${c}" for="f-video" tabindex="0">${icona("carica")}${t}</label><input id="f-video" type="file" accept="video/*" multiple hidden data-c="video">`;
function video() {
  const m = C.a && partita(C.a), set = m ? videoDi(m).length : 0, recenti = m || C.mano ? [] : S.partite.filter((x) => puoToccare(x) && Date.now() - x.quando < 3 * 864e5 && x.stato !== "analisi" && videoDi(x).length && videoDi(x).length < 3 && (!tab(x).stato.vinta || x.corta)).sort((a, b) => b.quando - a.quando).slice(0, 2);
  return `<section class="tic gial prendi">${INQUADRA}<h2>${m ? `Set ${set + 1}` : C.mano ? "Segna i punti a mano" : "Carica una partita"}</h2><p>${m ? "Il set si aggiunge alla partita già caricata" : C.mano ? "Guardi il video e scegli chi vince ogni punto" : "Punteggio e statistiche dal video"}</p>${m || C.mano ? "" : `<button class="bt largo" data-f="regInizia"><i class="reg-pal"></i>Registra partita</button>`}${scegli("Scegli il video", m || C.mano ? "largo" : "largo due-b")}${C.mano ? "" : `<small class="tieni-r">${icona("film", "p")}Conserva il video fino alla fine dell'analisi</small>`}</section>${m ? "" : `<button class="pn-dove" data-f="spazi">${segno(tipoDi(lega()))}<b class="troncata">${e(lega().nome)}</b><span class="m">${quotaRiga(true)}</span>${icona("giu", "p")}</button>`}${C.errore ? `<div class="carta riga">${icona("attento")}<p class="f1">${e(C.errore)}</p></div>` : cartaInterrotto()}
  ${C.mano || m ? rigaIphone() : `${registrate()}<div class="tre-c">${[[icona("campo"), "Tutto il campo"], [RUOTA, "In orizzontale"], [icona("film"), "1 video per set"]].map(([i, t]) => `<span>${i}<b>${t}</b></span>`).join("")}</div>
  ${recenti.map((x) => `<button class="carta riga porta" data-f="aggiungiSet:${x.id}"><i class="bollo">${icona("piu")}</i><span class="f1"><b>Aggiungi set</b><small>${quando(x.quando)}, ${tab(x).risultato}</small></span>${icona("avanti", "p")}</button>`).join("")}
  <button class="carta riga porta" data-f="caricaMano"><i class="bollo">${icona("mano")}</i><span class="f1"><b>Segna i punti a mano</b><small>Non consuma minuti di analisi</small></span>${icona("avanti", "p")}</button>
  <button class="carta riga porta" data-f="consigli"><i class="bollo">${icona("info")}</i><span class="f1"><b>Consigli per il video</b><small>Come riprendere il campo</small></span>${icona("avanti", "p")}</button>
  ${rigaIphone()}`}<p class="m centro">Carica solo video con il consenso di chi è ripreso</p>`;
}

// ---------- 2. chi gioca: si sceglie a tutto schermo (chigioca.js), qui si ricontrolla e si parte ----------
function scheda(i) {
  const s = C.segni[i], io_ = C.io === i, n = nomeDi(i), chi = C.giocatori[i];
  return `<div class="gc ${io_ ? "io" : ""}"><button class="gc-f" data-f="cgPosto:${i}" aria-label="${n ? e(n) : "Chi è?"}"><span class="gc-v">${s ? `<canvas id="gc-${i}" width="320" height="180"></canvas>` : chi ? avatar(gio(chi), "gr") : icona("tu")}${io_ ? `<span class="et">Tu</span>` : ""}</span><b>${n ? e(n) : "Chi è?"}</b></button></div>`;
}
const pronto = () => (CG.mancano() ? "Indica i giocatori" : daSolo() && C.io == null ? "Indica chi sei" : "");
function chiGioca() {
  const no = C.a ? "" : pronto(), mano = C.mano || !accesa(), tasto = mano ? "Segna i punti" : "Avvia analisi";
  const vid = `<section class="carta vid-l">${C.parti.map((p, i) => `<div class="riga"><b class="f1">Set ${(C.a ? videoDi(partita(C.a)).length : 0) + i + 1}<small>${durata(p.durata)}</small></b><span id="esame-${i}">${esitoVideo(p)}</span>${i ? `<button class="tic-t" data-f="suVideo:${i}" aria-label="Sposta in alto">${icona("su")}</button>` : ""}<button class="tic-t" data-f="viaVideo:${i}" aria-label="Rimuovi">${icona("cestino")}</button></div>`).join("")}${C.parti.length + (C.a ? videoDi(partita(C.a)).length : 0) < 3 ? `<label class="riga aggiungi" for="f-video" tabindex="0">${icona("piu")}<b>Aggiungi set</b></label><input id="f-video" type="file" accept="video/*" multiple hidden data-c="video">` : ""}</section>`;
  const fuori = mano || !C.parti.some((p) => p.esame && !p.esame.cam) ? "" : `<div class="carta riga fuori-c"><i class="bollo" style="--sf:var(--oro2);--ink:var(--oro)">${icona("campo")}</i><span class="f1"><b>Campo non riconosciuto</b><small>Controlla che sia il video giusto</small></span><button class="bt s" data-f="viaVideo:${C.parti.findIndex((p) => p.esame && !p.esame.cam)}">Cambia</button></div>`;
  const fine = `<div class="attacca">${bt(no || tasto, "avvia", `${no ? "" : "g"} largo`, no ? "" : mano ? "mano" : "fulmine", no ? "disabled" : "")}</div>`;
  if (C.a) return vid + fuori + fine;
  const coppia = (t, l) => `<div class="lato-c"><span class="lab">${t}</span><div class="${C.singolo ? "" : "due-c"}">${l.map(scheda).join("")}</div></div>`, qui = C.singolo ? [0] : [0, 1], la = C.singolo ? [2] : [2, 3], mia = C.io == null ? null : C.io < 2;
  return `<div class="riga tra titolo-c"><h2>${no ? "Chi gioca?" : "Controlla i dati"}</h2>${C.foto.length ? `<button class="cambia-f" data-f="cgIndietro">${icona("cambia", "p")}Rifai</button>` : ""}</div>${fuori}
  <div class="lati">${mia === null ? coppia("Vicino al telefono", qui) + coppia("Oltre la rete", la) : coppia(C.singolo ? "Tu" : "La tua coppia", mia ? qui : la) + coppia(C.singolo ? "Il tuo avversario" : "Gli avversari", mia ? la : qui)}</div>${vid}
  <button class="carta riga porta" data-f="opzioni"><i class="bollo">${icona("ruota")}</i><span class="f1"><b>Altre opzioni</b><small>${C.singolo ? "Uno contro uno" : "Due contro due"}, ${quando(C.quando)}</small></span>${icona("avanti", "p")}</button>
  ${accesa() || C.mano ? "" : `<div class="carta riga">${icona("info")}<span class="f1"><b>Analisi non disponibile</b><small>Puoi segnare i punti a mano</small></span></div>`}${fine}`;
}
function foglioOpzioni() {
  return `<div class="riga tra"><h2>Altre opzioni</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><p class="m">Impostazioni facoltative</p><div><span class="lab">Giocatori</span>${scelte("quanti", [{ id: "due", nome: "Due contro due" }, { id: "uno", nome: "Uno contro uno" }], C.singolo ? "uno" : "due", "c2")}</div><div><span class="lab">Durata del set</span>${scelte("detRegola:gameSet", [{ id: 6, nome: "6 game" }, { id: 4, nome: "4 game" }], C.regole.gameSet, "c2")}</div><label><span class="lab">Data e ora</span><span class="fin">${icona("calendario", "p")}${quandoOra(C.quando)}<input id="c-quando" type="datetime-local" data-titolo="Data e ora della partita" max="${locale(Date.now() + 864e5)}" value="${locale(C.quando)}" data-c="det:quando"></span></label><label><span class="lab">Circolo</span><input id="c-circolo" type="text" placeholder="Nome del circolo" maxlength="40" value="${e(C.circolo)}" data-c="det:circolo"></label>${bt("Salva", "chiudi", "v largo")}`;
}
// Come sono vestiti lo dice il tocco sulla foto: in dodici bit la maglia e i pantaloncini di ognuno. Servono alle mappe e a capire chi batte
const dodici = (c) => (c ? (c[0] >> 4) * 256 + (c[1] >> 4) * 16 + (c[2] >> 4) : null), vestiti = () => { const l = [0, 1, 2, 3].map((i) => (C.segni[i]?.c ? [dodici(C.segni[i].c), dodici(C.segni[i].g)] : null)); return l.some(Boolean) ? { tinte: l } : {}; };
// Due compagni vestiti quasi uguale: il nome del colore non basta
const simili = () => { const u = A.maglieUguali(C.maglie), d = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]); for (const [i, j] of [[0, 1], [2, 3]]) if (C.segni[i]?.c && C.segni[j]?.c && d(C.segni[i].c, C.segni[j].c) < 70) u[i] = u[j] = true; return u; };
// Con due maglie simili l'analisi riceve anche il ritaglio di quei giocatori, preso dalla foto
function figure() {
  if (!C.foto.length || C.singolo || C.mano) return null; const u = simili(), punti = [0, 1, 2, 3].map((i) => { const s = C.segni[i]; if (!u[i] || !s?.foto) return null; const giu = s.y1 * 100, y = Math.max(s.y0 * 100 + 1, Math.min(giu - 1, giu - (i < 2 ? 14 : 6))); return [Math.round((s.x0 + s.x1) * 500) / 10, Math.round(y * 10) / 10, s.foto.t]; });
  return punti.some(Boolean) ? { punti } : null;
}

// ---------- 3. l'analisi ----------
const LOSAI = REGOLE.flatMap(([, , r]) => r).filter((t) => t.length > 40 && t.length < 150);
export const mostraDato = () => LOSAI[Math.floor(Date.now() / 15000) % LOSAI.length];
export const pillola = () => { if (!J.id || J.prova || app.dove().startsWith("analisi") || app.dove().startsWith("gestionale")) return ""; if (J.errore) return `<a class="et ${J.pausa ? "cam" : "no"}" href="#analisi-${J.id}" style="text-decoration:none">${icona(J.pausa ? "pausa" : "attento", "p")}${J.pausa ? "Analisi in pausa" : "Analisi interrotta"}</a>`; return J.attivo ? `<a class="et cam" href="#analisi-${J.id}" style="text-decoration:none">${J.stato?.fase === "attesa" ? "Analisi in coda" : `<span class="n">${A.percento(J.stato)}%</span>Analisi in corso`}</a>` : ""; };
// Il video serve fino alla fine: si dice mentre si aspetta. Se l'app ne ha gia' una copia si puo' cancellare subito
const tieniVideo = (m) => (videoDi(m).every((v) => ancoraQui([v.nome])) ? "" : cartaVideo(m, true));
export function analisi(id) {
  const m = partita(id); if (!m) return null;
  if (m.stato !== "analisi") return domande(id);
  const mio = J.id === id && !J.prova, corre = mio && J.attivo, lav = (mio && J.lavoro?.scheda && J.lavoro) || m.lavoro, sk = !corre && lav?.scheda;
  if (sk && A.ferma(lav)) { const mai = sk.esito === "impossibile"; return intesta("Analisi", "partite") + `<main>${fasi(1)}<section class="carta pila"><h2>${mai ? "Video non analizzabile" : "Qualità del video insufficiente"}</h2>${sk.difetti.length ? `<ul class="pila" style="gap:8px;padding-left:20px">${sk.difetti.map((d) => `<li>${e(d[0].toUpperCase() + d.slice(1))}</li>`).join("")}</ul>` : `<p>${mai ? "Il campo non è visibile." : ""}</p>`}<p class="m">${mai ? "Nessun minuto di analisi è stato consumato." : "L'analisi è possibile, ma alcuni punti potrebbero mancare o essere errati."}</p>${mai ? "" : bt("Analizza comunque", `loStesso:${id}`, "largo", "play")}${bt("Cambia video", `cambiaVideo:${id}`, "g largo", "video")}</section>${sk.consiglio ? `<div class="carta riga">${icona("video")}<p class="f1"><b>Per il prossimo video</b><br><span class="m">${e(sk.consiglio[0].toUpperCase() + sk.consiglio.slice(1))}</span></p></div>` : ""}</main>`; }
  if (corre ? J.stato?.fase === "attesa" : inFila(m.lavoro) && !mio) return intesta("Analisi", "partite") + `<main>${fasi(1)}<div class="lavora"><div class="rimb"></div><h2>Video ricevuto</h2><p>${sfondo || No.stato() === "accese" ? "Puoi chiudere l'app. Riceverai una notifica ad analisi completata" : "Puoi chiudere l'app. L'analisi richiede circa 15 minuti"}</p></div>${No.aspettando()}${tieniVideo(m)}<div class="carta riga">${icona("bilancia")}<p class="f1"><b>Dal regolamento</b><br><span class="m">${mostraDato()}</span></p></div>${bt("Elimina partita", `elimina:${id}`, "r largo", "cestino")}</main>`;
  const p = A.percento(corre || mio ? J.stato : null), r = corre ? manca() : null;
  return intesta("Analisi", "partite") + `<main>${fasi(1)}<div class="lavora ${corre ? "" : "fermo"}"><div class="rimb"></div><h2>${corre ? "Analisi in corso" : mio && J.pausa ? "Analisi in pausa" : "Analisi interrotta"}</h2>${corre || p ? `<p class="n" style="font-size:60px">${p}%</p>${barra(p, 100, "Analisi")}` : ""}${corre ? `<p class="m">${r ? `Tempo rimanente circa ${durata(r)}` : "Preparazione del video..."}</p>${bt("Metti in pausa", "pausa", "s", "pausa")}` : `<p>${e(mio && J.errore ? J.errore : "L'analisi riprende dal punto in cui si è fermata.")}</p>${mancano(m).length ? chiedivideo(id, videoDi(m).length > 1 ? `Apri il video del set ${mancano(m).join(" e ")}` : "Apri il video e riprendi", "riprendi", "g") : bt("Riprendi", `riprendi:${id}`, "g largo", "play")}`}</div>
  ${corre ? `<div class="resta-t">${icona(sfondo ? "ok" : "telefono")}<span class="f1"><b>${sfondo ? "Puoi uscire dall'app" : "Tieni aperta l'app"}</b><small>${sfondo ? "Una notifica avvisa ad analisi completata" : "Se esci, l'analisi si interrompe"}</small></span></div>${tieniVideo(m)}<div class="carta riga">${icona("bilancia")}<p class="f1"><b>Dal regolamento</b><br><span class="m">${mostraDato()}</span></p></div>` : `${bt("Elimina partita", `elimina:${id}`, "r largo", "cestino")}`}</main>`;
}

// ---------- 4. le domande ----------
// Se la partita e' stata registrata con l'app il video e' ancora qui: si riapre da solo, senza cercarlo nella galleria
const nomiVideo = (id) => videoDi(partita(id) || {}).map((v) => v.nome);
export const chiedivideo = (id, testo = "Apri video", poi = "", c = "") => ancoraQui(nomiVideo(id)) ? bt(testo, `riapriReg:${id}:${poi}`, `largo ${c}`, "video") : `<label class="bt largo ${c}" for="f-ap" tabindex="0">${icona("video")}${testo}</label><input id="f-ap" type="file" accept="video/*" multiple hidden data-c="riapri:${id}:${poi}">`;
export const riproduttore = (p, q = null) => `<div class="zona"><video id="clip" muted playsinline data-da="${q ? Math.max(0, q[0]) : Math.max(0, p.t - 1, p.fine - 9)}" data-a="${q ? q[1] : p.fine + 4}"></video></div><div class="riga" style="justify-content:center"><button class="chip" data-f="lento">Rallenta</button><button class="chip" data-f="daPrima">Inizia prima</button></div>`;
export function attaccaClip() {
  const v = $("clip"), u = V.sorgente; if (!v || !u) return;
  const d = u.dove(Number(v.dataset.da)), z = u.inizi[d.i]; if (!d.parte) return;
  const a = Number(v.dataset.a) - z;
  v.src = d.parte.url; v.currentTime = d.t; v.play().catch(() => {});
  v.ontimeupdate = () => { const da = Math.max(0, Number(v.dataset.da) - z); if (v.currentTime >= a || v.currentTime < da - 0.5) v.currentTime = da; };
  v.onended = () => { v.currentTime = Math.max(0, Number(v.dataset.da) - z); v.play().catch(() => {}); };
  v.onclick = () => (v.paused ? v.play() : v.pause());
}
const saltati = new Set(), K = { id: null, t: null, v: null, autori: null }, Z = { id: null, scelte: {}, vede: null, uno: null };
const senzaAutore = (m) => m.punti.map((p, i) => i).filter((i) => { const p = m.punti[i]; return !p.dubbio && p.v && p.chi == null && !p.visto && !p.aggiunto && (p.come !== "non si vede" || p.stima || p.ultimo); });
export const nomiCoppia = (m, c) => nomiDi(m, c).map(e).join(" e "), nomiPila = (m, c) => `<span class="np">${nomiDi(m, c).map((n) => `<span>${e(n)}</span>`).join("")}</span>`;
export const chiama = (m, q) => (q ? q.chiamata.replace("Vantaggio A", `vantaggio ${gio(m.giocatori[0]).nome}`).replace("Vantaggio B", `vantaggio ${gio(m.giocatori[2]).nome}`) : "");
// i punti ancora da decidere non entrano nel conto: il passo di un punto si cerca tra quelli contati
const passoDi = (m, t, i) => (m.punti[i]?.v ? t.passi[m.punti.reduce((n, p, k) => n + (k < i && !!p.v), 0)] : undefined);
// Tutti i game in una volta: si toccano solo quelli vinti dagli altri. Se il risultato del set si sa, si sa anche quanti sono
export const coppiaVolti = (m, c) => `<span class="volti">${(c === "A" ? [0, 1] : [2, 3]).map((i) => avatar(gio(m.giocatori[i]), "pi")).join("")}</span>`;
function giochi(m, t, lista) {
  const p = m.punti, fine = p.findIndex((x) => x.finitoSet && passoDi(m, t, p.indexOf(x))?.set === passoDi(m, t, lista[0])?.set), W = fine >= 0 ? p[fine].v : null;
  const tutti = p.map((_, i) => i).filter((i) => p[i].ultimo && passoDi(m, t, i) && passoDi(m, t, i).set === passoDi(m, t, lista[0])?.set), qui = lista.filter((i) => tutti.includes(i)), g = m.regole.gameSet || 6, n = tutti.length;
  const persi = W ? n - (n >= 2 * g ? g + 1 : g) - tutti.filter((i) => !qui.includes(i) && p[i].v !== W).length : null;
  // set non finito con il punteggio detto: si sa quanti game ha vinto ogni coppia
  const ap = W ? null : p.find((x) => x.setNo && x.parz && configDi(m).inizi.filter((y) => x.t >= y - 0.5).length === configDi(m).inizi.filter((y) => p[lista[0]].t >= y - 0.5).length);
  if (ap) { const [a, b] = ap.parz.split("-").map(Number), su = a >= b ? "A" : "B", giu = Math.min(a, b) - tutti.filter((i) => !qui.includes(i) && p[i].v !== su).length, torna = a + b === n && giu >= 0 && giu <= qui.length; return { qui, W: torna ? su : null, tutti, aperto: true, persi: torna ? giu : null, n: Object.fromEntries(tutti.map((i, k) => [i, k + 1])) }; }
  return { qui, W, tutti, persi: persi != null && persi >= 0 && persi <= qui.length ? persi : null, n: Object.fromEntries(tutti.map((i, k) => [i, k + 1])) };
}
// Chi ha vinto ogni game: prima quello toccato, poi quello proposto. Ogni correzione aggiusta anche le proposte che restano
function scelteDi(m, G) {
  let da = G.tutti[0]; while (da > 0 && !m.punti[da - 1].ultimo) da--;
  const l = G.tutti.map((i) => { const P = m.punti.slice(da, i + 1), voti = { A: 0, B: 0 }; da = i + 1; for (const x of P) if (x.serve && x.chiVicino) voti[x.serve === "vicini" ? x.chiVicino : x.chiVicino === "A" ? "B" : "A"]++; return { i, batte: voti.A === voti.B ? null : voti.A > voti.B ? "A" : "B", n: P.length, spinta: P.some((x) => x.w) ? spinta(P.map((x) => (x.w && x.chiVicino ? ((x.w === "vicini") === (x.chiVicino === "A") ? A.svelta(x.wc) : 1 - A.svelta(x.wc)) : 0.5)), { parita: m.regole.parita, tb: G.n[i] === 2 * (m.regole.gameSet || 6) + 1 }) : 0, v: G.qui.includes(i) ? Z.scelte[m.punti[i].t] : m.punti[i].v }; });
  const via = l.filter((x) => x.v === "x").map((x) => x.i), veri = l.filter((x) => x.v !== "x"), altro = G.W === "A" ? "B" : "A", restano = G.W && G.persi != null ? G.persi - veri.filter((x) => G.qui.includes(x.i) && x.v === altro).length : null;
  const p = restano < 0 ? null : proponi(veri, { W: via.length ? null : G.W, persi: via.length ? null : restano, g: m.regole.gameSet || 6, aperto: G.aperto });
  return new Map([...via.map((i) => [i, "x"]), ...veri.map((x, k) => [x.i, x.v || p?.[k] || null])]);
}
function vistaGiochi(m, t, G) {
  const id = m.id, V = scelteDi(m, G), sc = (i) => V.get(i), mio = (i) => Z.scelte[m.punti[i].t] != null, L = G.W && G.persi != null && !G.qui.some((i) => sc(i) === "x") ? (G.W === "A" ? "B" : "A") : null, fatti = L ? G.qui.filter((i) => sc(i) === L).length : G.qui.filter((i) => sc(i)).length, servono = L ? G.persi : G.qui.length, p = Z.vede != null && m.punti.find((x) => x.t === Z.vede), video = haVideo(id, m.punti[G.qui[0]].fine);
  const pieno = G.qui.every((i) => sc(i)), fs = pieno ? finisceSet(G.tutti.map((i) => (G.qui.includes(i) ? sc(i) : m.punti[i].v)), m.regole.gameSet || 6) : null, male = fs && !fs.ultimo ? fs : null, pronto = pieno && fatti === servono && !male;
  return intesta("Domande", "partite") + `<main>${fasi(2)}<div class="pila" style="gap:6px"><div class="riga tra"><h2>${pieno ? "Controlla i game" : "Chi ha vinto i game?"}</h2>${configDi(m).inizi.length > 1 ? `<span class="m">Set ${passoDi(m, t, G.tutti[0]).set}</span>` : ""}</div><p class="m">${pieno ? "Tocca un game per correggere il vincitore" : "Tocca la coppia che ha vinto"}</p></div>${video ? (p ? riproduttore(p) : "") : chiedivideo(id, "Apri il video per controllare")}
  <section class="carta giochi-l"><div class="gm testa-g"><span></span><span class="due-c"><b class="a">${nomiPila(m, "A")}</b><b class="b">${nomiPila(m, "B")}</b></span></div>${G.tutti.map((i) => { const x = m.punti[i], sa = !G.qui.includes(i), v = sa ? x.v : sc(i); if (sa) return `<div class="gm sa"><span class="riga" style="gap:8px"><i class="tondo">${icona("ok")}</i><span><b>Game ${G.n[i]}</b><br><span class="m">Confermato</span></span></span><span class="due-c">${["A", "B"].map((c) => `<span class="gs ${c.toLowerCase()} ${v === c ? "on" : ""}">${coppiaVolti(m, c)}</span>`).join("")}</span></div>`; return `<div class="gm ${p === x ? "ora" : ""}"><span class="riga" style="gap:8px">${video ? `<button class="tondo" data-f="gmVede:${x.t}" aria-label="Rivedi la fine del game ${G.n[i]}">${icona("play")}</button>` : ""}<span><b>Game ${G.n[i]}</b><br><span class="m">${orario(x.fine)}</span></span></span><span class="due-c">${["A", "B"].map((c) => `<button class="gs ${c.toLowerCase()} ${v === c ? (mio(i) ? "on" : "on forse") : ""}" data-f="gmScegli:${x.t}:${c}" aria-pressed="${v === c}" aria-label="Game ${G.n[i]} a ${nomiCoppia(m, c)}">${coppiaVolti(m, c)}</button>`).join("")}${x.ultimissimo ? `<button class="et ${v === "x" ? "on" : ""}" style="grid-column:1/-1" data-f="gmScegli:${x.t}:x" aria-pressed="${v === "x"}">Game non finito</button>` : ""}</span></div>`; }).join("")}</section>
  ${male ? `<div class="carta riga avv-g">${icona("attento")}<p class="f1"><b>Punteggio non possibile</b><br><span class="m">Il set risulta finito ${male.conto} al game ${male.n}, ma nel video ${G.tutti.length - male.n === 1 ? "c'è un altro game" : `ci sono altri ${G.tutti.length - male.n} game`}. Correggi i vincitori.</span></p></div>` : ""}
  ${bt(male ? "Controlla i game" : pronto ? "Conferma i game" : L ? `${fatti} di ${servono} vinti da loro` : `${fatti} di ${servono} confermati`, `gmFatto:${id}`, pronto ? "g largo" : "largo", pronto ? "ok" : "", pronto ? "" : "disabled")}<button class="m" style="min-height:44px;justify-self:center;text-decoration:underline" data-f="gmUno:${id}">Rivedi i game uno per uno</button></main>`;
}
// Il risultato del set lo sanno tutti: si propone quello contato, e se non e' quello si sceglie. Da li' l'app rimette a posto i game
// Set lasciato a meta': a quanto erano? I game interi si sanno, e l'app rimette a posto gli altri
function vistaAperto(m, x, f, indietro) {
  const ok = x.A != null && x.B != null && !finisceSet([..."A".repeat(x.A), ..."B".repeat(x.B)], m.regole.gameSet || 6);
  return `<h2>Qual era il punteggio?</h2><p class="m">Game vinti prima dell'interruzione</p>${["A", "B"].map((c) => `<div class="pila" style="gap:8px"><b>${nomiCoppia(m, c)}</b><div class="risu" style="grid-template-columns:repeat(7,1fr)">${[0, 1, 2, 3, 4, 5, 6].map((n) => `<button class="${x[c] === n ? "on" : ""}" aria-pressed="${x[c] === n}" data-f="apGame:${c}:${n}">${n}</button>`).join("")}</div></div>`).join("")}${bt("Conferma punteggio", `${f}:${x.A}-${x.B}`, ok ? "g largo" : "largo", ok ? "ok" : "", ok ? "" : "disabled")}${bt("Indietro", indietro, "largo")}<button class="m" style="min-height:44px;justify-self:center;text-decoration:underline" data-f="${f}">Non ricordo il punteggio</button>`;
}
// Il tie-break al posto del terzo set: questo punto ne fa parte?
const nelTie = (m, p) => { const i = configDi(m).inizi; return i.length > 2 && p.t >= i[2] - 0.5 && m.punti.some((x) => x.soloTb) && m.punti.find((x) => x.soloTb).soloTb; };
function fineSet(m, p, i) {
  const id = m.id, tie = nelTie(m, p), che = tie ? `il ${tie === 10 ? "super " : ""}tie-break` : "il set", g = m.regole.gameSet || 6, due = (f) => `<div class="scelte c2">${["A", "B"].map((c) => f(c, `grande${c === "B" ? " b" : ""}`)).join("")}</div>`, no = `${bt(p.t < configDi(m).inizi.at(-1) - 0.5 ? "Il set continua nel video dopo" : tie ? "Tie-break non finito" : "Set non finito", tie || p.t < configDi(m).inizi.at(-1) - 0.5 ? `setNo:${id}:${i}` : `setAperto:${p.t}`, "largo")}<button class="m" style="min-height:44px;justify-self:center;text-decoration:underline" data-f="setBoh:${id}:${i}">${tie ? "Non ricordo il risultato" : "Non lo so, rivedi i game"}</button>`;
  if (Z.aperto?.t === p.t) return vistaAperto(m, Z.aperto, `setNo:${id}:${i}`, "setAperto:");
  if (p.set !== "?" && Z.altro !== p.t) return `<h2>Com'è finito ${che}?</h2><p class="m">È l'ultimo scambio del video</p>${due((c, k) => `<button class="${k}" data-f="setFinito:${c}:${p.t}:${id}:${p.set}">${p.set}${nomiPila(m, c)}</button>`)}${bt("Altro risultato", `setAltro:${p.t}`, "largo")}${no}`;
  const pronto = Z.vinto && Z.quanto;
  return `<h2>Com'è finito ${che}?</h2><p class="m">Vincitori</p>${due((c, k) => `<button class="${k} ${Z.vinto === c ? "on" : ""}" aria-pressed="${Z.vinto === c}" data-f="setVinto:${c}">${nomiPila(m, c)}</button>`)}${tie ? `<div class="risu come" style="grid-template-columns:1fr 1fr">${[[10, "Super tie-break"], [7, "Tie-break a 7"]].map(([x, n]) => `<button class="${(Z.tie || tie) === x ? "on" : ""}" aria-pressed="${(Z.tie || tie) === x}" data-f="setTie:${x}">${n}</button>`).join("")}</div>` : ""}<p class="m">Risultato</p><div class="risu">${risultati(tie && (Z.tie || tie), g).map((x) => `<button class="${Z.quanto === x ? "on" : ""}" aria-pressed="${Z.quanto === x}" data-f="setQuanto:${x}">${x}</button>`).join("")}</div>${bt("Conferma risultato", `setFinito:${Z.vinto}:${p.t}:${id}:${Z.quanto}`, pronto ? "g largo" : "largo", pronto ? "ok" : "", pronto ? "" : "disabled")}${no}`;
}
// Quale dei due batte non si capisce dal video: si chiede una volta per coppia, facendo vedere la prima battuta
const B2 = { id: null, r: {} };
const primaBattuta = (m, t, c) => { let k = t.passi.findIndex((x, i) => x.serve === c && !x.tb && (!i || t.passi[i - 1].evento.game)); if (k < 0) return null; const g = []; for (let i = k; i < t.passi.length; i++) { g.push(t.passi[i]); if (t.passi[i].evento.game) break; } const q = g.find((x) => !x.aggiunto && x.t > 4) || g.find((x) => !x.aggiunto); return q && m.punti.find((p) => p.t === q.t); }; // la battuta deve vedersi: non quella tagliata dall'inizio del video
function chiBatteDi(m, t) {
  if (m.batte !== null || m.singolo || !m.punti.some((p) => p.serve)) return null; if (B2.id !== m.id) Object.assign(B2, { id: m.id, r: { ...m.batteSo } });
  const c = t.passi[0]?.serve, l = [c, c === "A" ? "B" : "A"].filter((x) => x && (x === "A" ? [0, 1] : [2, 3]).every((g) => m.giocatori[g] !== NESSUNO) && primaBattuta(m, t, x)), x = l.find((y) => B2.r[y] == null); return x ? { c: x, p: primaBattuta(m, t, x), quante: l.filter((y) => B2.r[y] == null).length } : null;
}
function vistaBatte(m, { c, p, quante }) {
  const id = m.id, g = c === "A" ? [0, 1] : [2, 3], lontani = p.serve === "lontani";
  return intesta("Domande", "partite") + `<main>${fasi(2)}<div class="riga tra"><b>${quante === 1 ? "Ultima domanda" : `${quante} domande rimaste`}</b><span class="m">${mmss(p.t)}</span></div>${haVideo(id, p.fine) ? riproduttore(p, [p.t - 3, Math.min(p.fine, p.t + 6)]) : chiedivideo(id, "Apri il video per controllare")}<div class="pila" style="gap:6px"><h2>Chi è al servizio?</h2><p class="m">${lontani ? "Oltre la rete" : "Vicino al telefono"}, in fondo al campo</p></div><div class="scelte c2">${g.map((k) => `<button class="grande ${c === "B" ? "b" : ""}" data-f="batte:${id}:${k}"><span class="batte-v">${avatar(gio(m.giocatori[k]), "gr")}</span><span class="troncata">${e(k === m.giocatori.indexOf(S.mio.io) ? "Io" : gio(m.giocatori[k]).nome)}</span></button>`).join("")}</div>${bt("Non lo so", `batteBoh:${id}`, "largo")}</main>`;
}
// ---------- piu' set nello stesso video ----------
// Il risultato di ogni set lo sanno tutti: con quello l'app trova da sola dove finisce un set e comincia l'altro, poi chi carica controlla
const Y = { id: null }, QUALE = ["primo", "secondo", "terzo"], azzeraY = (id, d) => Object.assign(Y, { id, d, quanti: 0, r: [], v: null, q: null, tie: 0, aperto: null, fine: null, k: 0 });
// I risultati possibili di un set, o del tie-break giocato al suo posto
const risultati = (tie, g) => (tie ? [...Array.from({ length: tie - 1 }, (_, x) => `${tie}-${x}`), ...[1, 2, 3, 4].map((x) => `${tie + x}-${tie + x - 2}`)] : [...Array.from({ length: g - 1 }, (_, x) => `${g}-${x}`), `${g + 1}-${g - 1}`, `${g + 1}-${g}`]), somma = (q) => q.split("-").reduce((n, y) => n + Number(y), 0);
// I set gia' sistemati nei video prima di questi
const setPrima = (m) => (m.divisa ? (m.tagli || []).length + 1 : 0);
function vistaSet(m, d) {
  if (Y.id !== m.id || Y.d?.da !== d.da || Y.d?.a !== d.a) azzeraY(m.id, d); Z.aperto = null; const id = m.id, prima = setPrima(m), max = 3 - prima, su = (testo, dx) => intesta("Domande", "partite") + `<main>${fasi(2)}<div class="riga tra"><b>${testo}</b><span class="m">${dx}</span></div>`;
  if (!Y.quanti) return su(d.video > 1 ? `${d.video} video` : "Video lungo", durata(d.durata)) + `<h2>${d.video > 1 ? "Quanti set ci sono nei video?" : "Quanti set ci sono nel video?"}</h2><p class="m">Conta anche un set non finito</p><div class="pila" style="gap:10px">${[1, 2, 3].slice(0, Math.max(1, max)).map((n) => bt(`${n} set`, `psQuanti:${id}:${n}`, "largo")).join("")}</div></main>`;
  if (Y.fine) { const t = Y.fine[Y.k], l = Y.punti, p = l[t - 1], q = QUALE[prima + Y.k]; return su(`Fine del ${q} set`, orario(p.fine)) + `${haVideo(id, p.fine) ? riproduttore(p) : chiedivideo(id, "Apri il video per controllare")}<h2>È l'ultimo scambio del ${q} set?</h2><div class="scelte c2">${bt("Scambio prima", "psSposta:-1", "s", "", t - 1 <= (Y.fine[Y.k - 1] ?? 0) ? "disabled" : "")}${bt("Scambio dopo", "psSposta:1", "s", "", t + 1 >= (Y.fine[Y.k + 1] ?? l.length) ? "disabled" : "")}</div>${bt("Conferma fine set", `psFine:${id}`, "g largo", "ok")}${bt("Cambia i risultati", `psDaCapo:${id}`, "largo")}</main>`; }
  if (Y.aperto) return su(`Set ${prima + Y.r.length + 1} di ${prima + Y.quanti}`, "") + `${vistaAperto(m, Y.aperto, `psNo:${id}`, "psAperto:")}</main>`;
  const k = Y.r.length, n = prima + k, g = m.regole.gameSet || 6, ultimo = k === Y.quanti - 1, ok = Y.v && Y.q;
  return su(`Set ${n + 1} di ${prima + Y.quanti}`, "") + `<h2>Com'è finito il ${QUALE[n]} set?</h2><p class="m">Vincitori del set</p><div class="scelte c2">${["A", "B"].map((c, i) => `<button class="grande${i ? " b" : ""} ${Y.v === c ? "on" : ""}" aria-pressed="${Y.v === c}" data-f="psVinto:${c}">${nomiPila(m, c)}</button>`).join("")}</div>${n === 2 ? `<p class="m">Terzo set giocato come</p><div class="risu come" style="grid-template-columns:repeat(auto-fit,minmax(106px,1fr))">${[[0, "Set intero"], [10, "Super tie-break"], [7, "Tie-break a 7"]].map(([x, t]) => `<button class="${Y.tie === x ? "on" : ""}" aria-pressed="${Y.tie === x}" data-f="psTie:${x}">${t}</button>`).join("")}</div>` : ""}<p class="m">${Y.tie ? "Risultato del tie-break" : "Risultato del set"}</p><div class="risu">${risultati(Y.tie, g).map((x) => `<button class="${Y.q === x ? "on" : ""}" aria-pressed="${Y.q === x}" data-f="psRisu:${x}">${x}</button>`).join("")}</div>${bt("Conferma risultato", `psAvanti:${id}`, ok ? "g largo" : "largo", ok ? "ok" : "", ok ? "" : "disabled")}${ultimo ? bt("Set non finito", Y.tie ? `psNo:${id}` : "psAperto:1", "largo") : ""}${bt("Indietro", "psIndietro", "largo")}</main>`;
}
// I video che restano diventano un tempo solo, con i set dove dicono i tagli
function dividiIn(id, tagli) { const m = structuredClone(partita(id)), { da } = daDividere(m); m.tagli = [...(m.tagli || []), ...(da ? [da] : []), ...tagli]; m.divisa = videoDi(m).length; delete m.spezzata; return m; }
async function dividi(id) {
  const m = partita(id), { da, a } = Y.d, qui = m.punti.filter((p) => !p.aggiunto && p.t >= da - 0.5 && p.t < a - 0.5).map(({ letto, sospetto, soloTb, dubbio, set, stima, ultimo, ultimissimo, nuovo, v, ...p }) => ({ ...p, v: p.certo || null, ...letto }));
  const piano = Y.r.map((x) => (x.tie ? { solo: x.tie } : { n: x.q ? somma(x.q) : null })), x = await conAttesa(() => trovaTagli(qui, m.regole.parita, piano), "Divisione dei set", "Ricerca della fine di ogni set"); if (Y.id !== id) return;
  // se i conti non tornano si parte da una divisione in parti uguali, e si corregge guardando il video
  Y.punti = qui; Y.fine = x?.tagli?.slice(1) || Y.r.slice(1).map((_, k) => Math.round((qui.length * (k + 1)) / Y.r.length)); Y.k = 0; app.disegna();
}
// Il tie-break giocato al posto del terzo set, a 10 o a 7
const nomeTb = (m, q) => (q.game[0] + q.game[1] === 0 && m.regole.terzo === "super10" ? "Super tie-break" : "Tie-break");
export function domande(id) {
  const m = partita(id); if (!m) return null; const lungo = daDividere(m); if (lungo) return vistaSet(m, lungo);
  const dub = m.punti.map((p, i) => i).filter((i) => m.punti[i].dubbio), resto = dub.filter((i) => !saltati.has(`${id}-${m.punti[i].t}`)), senza = senzaAutore(m), t = tab(m), autore = !resto.length && K.autori === id && senza.length > 0, i = resto.find((k) => m.punti[k].set) ?? resto.find((k) => m.punti[k].sospetto) ?? resto[0] ?? (autore ? senza[0] : undefined);
  if (i == null) {
    const cb = chiBatteDi(m, t); if (cb) return vistaBatte(m, cb);
    const g = t.mvp;
    return intesta("Pubblica", "partite") + `<main>${fasi(3)}${segnapunti(m, t, gio, { link: false, gran: true })}<section class="tic gial">${deriva(["coppa", "stella", "palla", "manda"])}<h2>${m.stato === "pubblicata" ? "Partita pubblicata" : "Partita da pubblicare"}</h2><p>${m.stato === "pubblicata" ? (daSolo() ? "Inclusa nelle tue statistiche" : "Visibile a tutta la lega") : daSolo() ? "Pubblicandola entra nelle tue statistiche" : "Pubblicandola diventa visibile a tutta la lega"}</p>${m.regolaVista ? `<p class="m" style="color:inherit">Regola del 40 pari rilevata dal video: ${{ oro: "punto de oro", vantaggi: "vantaggi", star: "star point" }[m.regole.parita] || "da verificare"}</p>` : ""}${m.stato === "pubblicata" ? `<a class="bt" href="#partita-${id}">Apri partita</a>` : bt("Pubblica partita", `pubblica:${id}`, "", "manda")}</section>${cartaVideo(m)}${g != null ? `<div class="carta riga">${avatar(gio(m.giocatori[g]), "gr", true)}<span class="f1"><span class="m">MVP</span><br><b class="d" style="font-size:20px">${e(gio(m.giocatori[g]).nome)}</b></span><b class="n" style="font-size:32px">${String(t.giocatori[g].voto).replace(".", ",")}</b></div>` : ""}<a class="bt largo" href="#partita-${id}">Vedi statistiche</a>${senza.length ? `<section class="carta pila"><h3>Vincenti ed errori</h3><p class="m">Facoltativo. Rivedi ${senza.length === 1 ? "1 punto" : `${senza.length} punti`} e indica chi li ha chiusi.</p>${bt("Assegna i punti", `autori:${id}`, "largo", "tu")}</section>` : ""}${dub.length ? bt(`Rivedi ${dub.length === 1 ? "la domanda saltata" : `le ${dub.length} domande saltate`}`, "rivedi", "largo") : ""}<a class="m" style="text-align:center;min-height:44px" href="#partita-${id}" data-f="vaiPunti" hidden></a>${m.punti.some((p) => p.serve) ? `<button class="m" style="min-height:44px;justify-self:center;text-decoration:underline" data-f="rifai:${id}">Correggi il risultato</button>` : ""}</main>`;
  }
  if (!autore && Z.uno !== id && !m.punti[i].set && !resto.some((k) => m.punti[k].sospetto)) { if (Z.id !== id) Object.assign(Z, { id, scelte: {}, vede: null }); const G = giochi(m, t, resto); if (G.qui.length > 1) return vistaGiochi(m, t, G); }
  // i game di un set si segnano tutti insieme: contano come una domanda sola
  const quante = Z.uno === id ? resto.length : domandeDi(m, resto);
  const p = m.punti[i], q = passoDi(m, t, i), scelto = autore ? (K.id === id && K.t === p.t && K.v) || (p.stima ? null : p.v) : null, altri = scelto && m.giocatori.map((g, k) => ({ k, g, w: R.coppiaDi(k) === scelto })).filter((x) => x.g !== NESSUNO).sort((a, b) => b.w - a.w);
  return intesta("Domande", "partite") + `<main>${fasi(2)}<div class="riga tra"><b>${autore ? senza.length === 1 ? "Ultimo punto" : `${senza.length} punti rimasti` : quante === 1 ? "Ultima domanda" : `Massimo ${quante} domande`}</b><span class="m">${p.set && !autore ? "Fine del set" : q && p.ultimo && !p.sospetto ? `${q.tb ? nomeTb(m, q) : `Game ${q.game[0] + q.game[1] + 1}`}${q.set > 1 ? `, set ${q.set}` : ""}` : q && !p.stima ? `Sul ${e(chiama(m, q))}` : "Un punto"}, ${orario(p.t)}</span></div>${haVideo(id, p.fine) ? riproduttore(p) : chiedivideo(id)}
  ${scelto && K.doppio === p.t ? `<div class="riga tra"><h2>Chi era al servizio?</h2><button class="et" data-f="doppio:">Indietro</button></div><p class="m">Doppio fallo, punto a ${nomiCoppia(m, scelto)}</p><div class="scelte c2">${altri.filter((x) => !x.w).map(({ k, g }) => `<button class="sc" data-f="finisce:${id}:${i}:${k}"><span class="riga">${avatar(gio(g), "pi")}<span>${e(gio(g).nome)}</span></span></button>`).join("")}</div>`
    : scelto ? `<div class="riga tra"><h2>Com'è finito?</h2>${autore ? `<button class="et" data-f="autori:">Termina</button>` : `<button class="et" data-f="cambiaVince">Punto a ${nomiCoppia(m, scelto)}</button>`}</div><div class="scelte c2">${altri.map(({ k, g, w }) => `<button class="sc" data-f="finisce:${id}:${i}:${k}"><span class="riga">${avatar(gio(g), "pi")}<span>${e(gio(g).nome)}<br><small>${w ? "Ha chiuso il punto" : "Ha sbagliato"}</small></span></span></button>`).join("")}</div>${q?.serve !== scelto ? bt("Doppio fallo", `doppio:${p.t}`, "largo") : ""}${bt("Non si capisce", `finisce:${id}:${i}:x`, "largo")}`
    : p.set && !autore ? fineSet(m, p, i)
    : p.sospetto && !autore ? `<h2>È un punto giocato?</h2><p class="m">Il conteggio del game non è corretto. Potrebbe essere una prima di servizio sbagliata o una palla restituita agli avversari.</p><div class="scelte c2"><button class="grande" data-f="ePunto:${id}:${i}">È un punto</button><button class="grande b" data-f="togliPunto:${id}:${i}">Non è un punto</button></div>${bt("Lo scambio continua nella clip successiva", `unisciDopo:${id}:${i}`, "s largo")}`
    : `<h2>${autore ? "Chi ha vinto il punto?" : q?.tb ? `Chi ha vinto il ${nomeTb(m, q).toLowerCase()}?` : p.ultimissimo ? "Chi ha vinto l'ultimo game?" : "Chi ha vinto il game?"}</h2>${autore ? "" : `<p class="m">${p.ultimissimo ? "È l'ultimo scambio del video" : q?.tb ? "È l'ultimo scambio del tie-break" : "È l'ultimo scambio del game"}</p>`}<div class="scelte c2"><button class="grande" data-f="vince:A:${p.t}:${id}">${nomiPila(m, "A")}</button><button class="grande b" data-f="vince:B:${p.t}:${id}">${nomiPila(m, "B")}</button></div>${p.ultimissimo && !autore ? bt(q?.tb ? "Tie-break non finito" : "Game non finito", `nonFinito:${id}:${i}`, "largo") : ""}<div class="riga wrap">${autore ? bt("Non si capisce", `nonSo:${id}:${i}`, "s f1") + bt("Termina", "autori:", "s f1") : bt("Salta", `salta:${id}:${i}`, "s f1")}${bt("Non è un punto", `togliPunto:${id}:${i}`, "s f1")}</div>${m.punti[i + 1] && m.punti[i + 1].t - p.fine < 40 ? bt("Lo scambio continua nella clip successiva", `unisciDopo:${id}:${i}`, "s largo") : ""}${p.forse ? `<p class="m">Potrebbe non essere un punto giocato</p>` : ""}`}</main>`;
}

// ---------- un punto, da correggere ----------
let bozza = null;
const COME = [{ id: "vincente", nome: "Vincente" }, { id: "errore", nome: "Errore" }, { id: "non si vede", nome: "Non si vede" }];
function foglioPunto(m, i, p) {
  const q = i != null && passoDi(m, St.sviluppa(m), i);
  return `<div class="riga tra"><h2>${i == null ? "Aggiungi punto" : `Punto ${i + 1}`}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${i != null ? (haVideo(m.id, p.fine) ? riproduttore(p) : videoDi(m).length ? chiedivideo(m.id) : "") : ""}
  ${i == null ? `<div class="scelte c2"><label><span class="lab">Inizio (minuto)</span><input id="np-t" type="text" inputmode="numeric" value="${mmss(p.t)}" data-c="npt:t"></label><label><span class="lab">Fine (minuto)</span><input id="np-f" type="text" inputmode="numeric" value="${mmss(p.fine)}" data-c="npt:fine"></label></div>` : `<p class="m">${q ? `Sul ${e(chiama(m, q))}${St.nonSaChiBatte(m) ? "" : `, al servizio ${e(gio(m.giocatori[q.battitore]).nome)}`}${q.lato ? ` da ${q.lato}` : ""}` : ""}</p>`}
  <div><span class="lab">Vincitori</span>${scelte("ep:v", ["A", "B"].map((c) => ({ id: c, nome: nomiDi(m, c).join(" e ") })), p.v, "c2")}</div>
  <div><span class="lab">Esito</span>${scelte("ep:come", COME, p.come, "c3")}</div>
  ${p.come !== "non si vede" ? `<div><span class="lab">${p.come === "errore" ? "Errore di" : "Vincente di"}</span>${scelte("ep:chi", m.giocatori.map((g, k) => ({ id: k, nome: gio(g).nome })).filter((x) => x.nome && (p.come === "vincente") === (R.coppiaDi(x.id) === p.v)), p.chi, "c2")}</div><div><span class="lab">Colpo</span><select id="ep-colpo" data-c="ep:colpo">${St.COLPI.map((c) => `<option value="${c}" ${c === p.colpo ? "selected" : ""}>${St.NOME_COLPO[c]}</option>`).join("")}</select></div>` : ""}
  <div class="riga">${i != null ? bt("Elimina", `togliDa:${m.id}:${i}`, "r", "cestino") : ""}${bt("Salva punto", "salvaPunto", "v f1", "", p.v ? "" : "disabled")}</div>`;
}

// ---------- dopo ogni disegno ----------
// Il ritratto di ognuno, dalla foto dove e' stato scelto
function ritratti() { if (C) for (const i of POSTI()) { const x = $(`gc-${i}`), q = C.segni[i], I = q?.foto?.img; if (!x || !I?.width) continue; const hh = (q.y1 - q.y0) * I.height * 1.18, ww = Math.min(I.width, (hh * x.width) / x.height), h2 = Math.min(I.height, (ww * x.height) / x.width), sx = Math.max(0, Math.min(I.width - ww, ((q.x0 + q.x1) / 2) * I.width - ww / 2)), sy = Math.max(0, Math.min(I.height - h2, ((q.y0 + q.y1) / 2) * I.height - h2 / 2)), y = x.getContext("2d"); y.imageSmoothingQuality = "high"; y.drawImage(I, sx, sy, ww, h2, 0, 0, x.width, x.height); } }
export function dopo() { const qui = app.dove(), k = qui.indexOf("-"); if (k > 0 && ["domande", "analisi", "mano"].includes(qui.slice(0, k)) && !haVideo(qui.slice(k + 1))) apriDaSolo(qui.slice(k + 1)).then((si) => { if (si && app.dove() === qui && !document.querySelector("#sopra .foglio")) app.disegna(); }); ritratti(); if (C?.strano) ritrattoStrano(); if (C) CG.dopo(); else document.documentElement.classList.remove("in-scel"); attaccaClip(); }

const MIN = 20;
// Un video conta una volta sola: se la partita c'e' gia' ci si va, invece di rifarla
const giaFatto = (x) => { if (C.parti.some((q) => stessoVideo(q, x))) return "qui"; return S.partite.find((m) => videoDi(m).some((v) => stessoVideo(v, x))) || S.tutti.partite.find((m) => videoDi(m).some((v) => stessoVideo(v, x))) || null; };
const foglioDoppio = (m) => { const qui = m === "qui", mia = !qui && m.lega === S.mio.lega; return `<div class="vuoto" style="padding:6px 0 0"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2);margin:0 auto">${icona("film")}</i><h2>${qui ? "Video già aggiunto" : "Video già analizzato"}</h2><p class="m">${qui ? "Scegli il video di un altro set" : `Partita di ${quando(m.quando)}${tab(m).risultato ? `, ${tab(m).risultato}` : ""}`}</p></div><div class="riga">${bt("Chiudi", "chiudi", "f1")}${mia ? bt("Apri partita", `apriGia:${m.id}`, "v f1") : ""}</div>`; };
export const cambi = {
  async video(_, el) {
    const f = [...el.files].sort((a, b) => a.lastModified - b.lastModified || a.name.localeCompare(b.name)); if (!f.length) return;
    const q = quota(), n = C.parti.length + f.length;
    if (!C.mano && accesa() && q.resta === 0) return lega().piano === "gratis" ? app.foglio(foglioPro(true), "notte-f") : app.foglio(foglioPieno());
    if (n + (C.a ? videoDi(partita(C.a)).length : 0) > 3) return app.nota("Una partita ha al massimo 3 set");
    segnaVideo("apro", { mb: Math.round(f.reduce((n, x) => n + x.size, 0) / 1e6) }); acceso(true); const spengo = () => { if (!J.attivo) acceso(false); };
    C.errore = ""; C.apre = f.length === 1 ? "Apertura del video..." : "Apertura dei video..."; app.disegna();
    const mia = C;
    try { const p = await apriFile(f); segnaVideo("guardo", { min: Math.round(p.reduce((n, x) => n + x.durata, 0) / 60), w: p[0].w, h: p[0].h, come: p.map((x) => (x.solo ? "lettore" : x.lettore ? "tutti e due" : "browser")).join(" ") }); const corto = p.find((x) => x.durata < MIN); if (C !== mia || corto) { p.forEach((x) => x.chiudi()); if (corto) throw new Error("Video troppo corto per l'analisi"); return; } const vale = [...C.parti, ...p].reduce((t, x) => t + A.minutiDi(x), 0); if (!C.mano && accesa() && vale > q.resta + q.sforo) { p.forEach((x) => x.chiudi()); if (partiteSingole().length) app.foglio(foglioPartite(vale, q.resta), "notte-f"); throw new Error(`Il video dura ${vale} minuti, i minuti di analisi disponibili sono ${q.resta}. Carica un solo set oppure segna i punti a mano.`); } for (const x of p) x.firma = await impronta(x).catch(() => null); if (C !== mia) return p.forEach((x) => x.chiudi());
      const doppio = p.map((x) => giaFatto(x)).find(Boolean); if (doppio) { p.forEach((x) => x.chiudi()); mia.apre = ""; app.disegna(); return app.foglio(foglioDoppio(doppio)); }
      C.parti.push(...p); C.quando ??= Math.min(Date.now(), ...p.map((x) => x.data || Date.now())); C.istante = Math.min(20, C.parti[0].durata / 3); } catch (x) { mia.errore = x.message; segnaVideo("errore", { err: String(x.message).slice(0, 80) }); }
    mia.apre = ""; if (C === mia) { app.disegna(); if (!mia.errore && mia.parti.length) return void esamina(mia).catch(() => {}).finally(() => { segnaVideo("pronto"); spengo(); }); } if (!mia.errore) segnaVideo("lasciato"); spengo();
  },
  det(k, el) { C[k] = k === "quando" ? new Date(el.value).getTime() || Date.now() : el.value.trim(); if (k === "quando" && $("c-quando")) app.foglio(foglioOpzioni()); },
  async riapri(arg, el) {
    const [id, poi] = arg.split(":"), f = [...el.files], m = partita(id); if (!f.length) return;
    attesa("Apertura del video...", "Può richiedere qualche secondo"); await respiro();
    try { await riapri(m, f); } catch (x) { basta(); if (poi === "clip") return app.occupa(false, x.message); return app.nota(x.message); }
    if (poi === "riprendi") { basta(); return azioni.riprendi(id); }
    tieniClip(id, app.guardaClip); const st = await SC.guarda(id); setTimeout(basta, 60); if (!st.finito && !st.copie && !st.copia && V.partita === id) void mettiCopia(id, V.sorgente.parti.map((p, i) => ({ i, p })).filter((x) => x.p)); if (poi === "clip") return app.clipPronta();
    if (bozza) app.foglio(foglioPunto(m, bozza.i, bozza.p)); app.disegna();
  },
  npt(k, el) { const x = secondi(el.value); if (Number.isFinite(x)) bozza.p[k] = x; },
  ep(k, el) { bozza.p[k] = el.value; },
};
// Un video appena registrato con l'app: stesso giro di quelli scelti dalla galleria
export function arriva(files) { C?.parti.forEach((p) => p.chiudi()); C = nuovo(); app.vai("carica"); app.disegna(); return cambi.video("", { files }); }
// Una copia del video resta nell'app finche' serve. Appena c'e' si legge da li': l'originale si puo' gia' cancellare
async function mettiCopia(id, l) { l = l.filter((x) => x.p.file && !ancoraQui([x.p.nome])); const f = await SC.copia(id, l.map((x) => ({ i: x.i, file: x.p.file, nome: x.p.nome }))).catch((x) => (console.warn("copia", x), null)); if (f?.length === l.length) l.forEach((x, k) => { x.p.file = f[k]; if (x.p.lettore) x.p.lettore.file = f[k]; }); }
// Il video di questa partita e' ancora qui, registrato con l'app o copiato? Allora si apre da solo, senza chiedere niente
const aprendo = new Map();
export function apriDaSolo(id) {
  const m = partita(id); if (!m || haVideo(id) || (J.attivo && J.id !== id) || !puoToccare(m) || !videoDi(m).length) return Promise.resolve(false); if (aprendo.has(id)) return aprendo.get(id);
  const p = (async () => { const nomi = nomiVideo(id), f = ancoraQui(nomi) ? await prendi(nomi) : await SC.copie(id); if (!f?.length || haVideo(id)) return false; await riapri(m, f); tieniClip(id, app.guardaClip); return true; })().catch((x) => (console.warn("da solo", x?.message || x), false)).finally(() => aprendo.delete(id)); aprendo.set(id, p); return p;
}
SVEGLIA.prima = apriDaSolo;
// Il video intero non serve piu': partita pubblicata, niente da chiedere, clip gia' salvate o stime gia' tolte
const inutile = (id, s) => { const m = partita(id); if (!m) return null; if (V.partita === id) return false; return m.stato === "pubblicata" && !m.punti.some((p) => p.dubbio) && (!!m.fissata || !tab(m).stimati || !!s.finito); };
// All'apertura si finisce quello che era rimasto a meta': le clip dell'ultima partita, poi si fa pulizia
export async function riprendiScorta() {
  const mie = S.partite.filter((m) => m.stato !== "analisi" && !m.fissata && m.da === S.mio.io && Date.now() - m.quando < 20 * 864e5 && tab(m).stimati).sort((a, b) => b.quando - a.quando).slice(0, 3);
  for (const m of mie) { const s = await SC.guarda(m.id); if (s.finito || J.attivo || V.sorgente) continue; if (await apriDaSolo(m.id)) break; }
  await SC.pulisci(inutile);
}
const dueParti = (a) => { const i = a.indexOf(":"); return [a.slice(0, i), a.slice(i + 1)]; };
// Il video trascinato sulla pagina, col computer
export const riapriVideo = (arg, files) => cambi.riapri(arg, { files: [...files].filter((f) => !f.type || f.type.startsWith("video/")) });
export const azioni = {
  annullaCarica() { C?.parti.forEach((p) => p.chiudi()); C = null; app.vai("home"); },
  aggiungiSet(id) { C?.parti.forEach((p) => p.chiudi()); C = nuovo(id); app.vai("carica"); app.disegna(); },
  suVideo(i) { i = Number(i); [C.parti[i - 1], C.parti[i]] = [C.parti[i], C.parti[i - 1]]; app.disegna(); },
  viaVideo(i) { app.chiudi(); C.parti.splice(Number(i), 1)[0].chiudi(); app.disegna(); },
  caricaMano() { C?.parti.forEach((p) => p.chiudi()); C = nuovo(); C.mano = true; app.chiudi(); app.vai("carica"); app.disegna(); },
  notaVideo(i) { const n = C.parti[i].esame.note; app.foglio(`<h2>${n.length === 1 ? e(n[0][0]) : "Qualità del video da verificare"}</h2>${n.map(([t, s]) => `${n.length > 1 ? `<h3>${e(t)}</h3>` : ""}<p class="m">${e(s)}</p>`).join("")}<p class="m">Puoi continuare con questo video o sceglierne un altro.</p><div class="riga">${bt("Cambia video", `viaVideo:${i}`, "f1")}${bt("Continua", "chiudi", "v f1")}</div>`); },
  apriGia(id) { const m = partita(id); azioni.annullaCarica(); app.chiudi(); app.vai(m.stato === "analisi" ? `analisi-${id}` : m.stato === "domande" ? `domande-${id}` : `partita-${id}`); },
  async riapriReg(arg) { await cambi.riapri(arg, { files: await prendi(nomiVideo(arg.split(":")[0])) }); },
  stranoCambia(i) { C.strano = null; C.parti.splice(Number(i), 1)[0]?.chiudi(); if (!C.parti.length) { const a = C.a; C = nuovo(a); } app.disegna(); document.getElementById("f-video")?.click(); if (C.parti.length) void esamina(C).catch(() => {}); },
  stranoVale() { C.strano.vale = true; C.strano = null; app.disegna(); void esamina(C).catch(() => {}); },
  aiutoIphone() { app.foglio(foglioIphone()); },
  consigli() { app.foglio(`<div class="riga tra"><h2>Consigli per il video</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><div class="carta consigli">${CONSIGLI.map(([i, t, d], k) => `<div class="riga ${k ? "" : "uno"}"><i>${i ? icona(i) : RUOTA}</i><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div><p class="m">Va bene qualsiasi smartphone recente. La qualità del video viene controllata prima dell'analisi.</p><p class="m">${quotaRiga()}</p>`); },
  ...CG.azioni, opzioni() { app.foglio(foglioOpzioni()); },
  quanti(v) { CG.azioni.cgQuanti(v); app.foglio(foglioOpzioni()); },
  detRegola(a) { C.regole = cambiaRegola(C.regole, a); app.foglio(foglioOpzioni()); },
  async avvia(si) {
    // Le partite comprate sono soldi: prima di usarle si chiede
    if (si !== true && !C.mano && accesa()) { const q = quota(), usa = q.comprati ? A.assegna(C.parti.map((p) => ({ durata: p.durata })), q).reduce((n, v) => n + (v.extra || 0), 0) : 0; if (usa && !(!C.a && pronto())) return conferma({ titolo: "Partite acquistate", dis: disPartite("una"), prezzo: `${usa} minuti`, dove: true, note: [q.comprati === usa ? "Nessun minuto acquistato rimanente" : `${q.comprati - usa} minuti acquistati rimanenti`], si: `Usa ${usa} minuti`, fai: () => { app.chiudi(); return azioni.avvia(true); } }); }
    if (!accesa()) C.mano = true; if (!C.a && pronto()) return;
    if (J.attivo && !C.mano) return app.nota("È già in corso un'altra analisi. Riprova al termine");
    const nuovi = C.parti.map((p) => ({ ...(p.firma ? { firma: p.firma } : {}), nome: p.nome, durata: p.durata, w: p.w, h: p.h, quando: Date.now() })), c = C, qq = quota(); if (!C.mano && qq.comprati) nuovi.splice(0, nuovi.length, ...A.assegna(nuovi, qq)); const l = A.nuovoLavoro(conf().scelta), gia = c.a ? videoDi(partita(c.a)).length : 0; l.camere = Object.fromEntries(c.parti.map((p, i) => [i + gia, p.esame?.cam]).filter(([, x]) => x));
    let m;
    if (c.a) {
      const vecchia = structuredClone(partita(c.a)), v = videoDi(vecchia), da = v.reduce((n, x) => n + x.durata, 0);
      l.pezzo = { da, a: da + nuovi.reduce((n, x) => n + x.durata, 0) };
      m = { ...vecchia, video: [...v, ...nuovi], config: { ...vecchia.config, area: null }, stato: "analisi" }; if (m.corta) { m.regole = { ...m.regole, setVinti: 2 }; delete m.corta; }
      tieni(m.id, new Unita([...v.map(() => null), ...c.parti], m.video.map((x) => x.durata)));
    } else {
      const fig = figure(), nuoviO = POSTI().filter((k) => !c.giocatori[k]).map((k) => [k, nuovoOspite(nomeDi(k))]); for (const [k, g] of nuoviO) c.giocatori[k] = g.id; await Promise.all(nuoviO.map(([, g]) => salvaGiocatore(g)));
      m = { id: nuovoId(), lega: S.mio.lega, da: S.mio.io, quando: c.quando, circolo: c.circolo, giocatori: c.singolo ? [c.giocatori[0], NESSUNO, c.giocatori[2], NESSUNO] : c.giocatori, maglie: c.maglie, ...vestiti(), ...(c.singolo ? { singolo: true } : { batte: null }), regole: c.regole, ordine: c.singolo ? R.ordineSingolo(0) : R.ordineServizio(0), vicini: "A", config: { ripresa: c.parti[0].esame?.cam?.z < 0.7 ? "terra" : "vetro", primo: null, vicini: "A", foto: Math.round((c.foto[c.k]?.t ?? c.istante ?? 0) * 10) / 10 }, video: nuovi, punti: [], stato: "analisi" }; if (fig) m.figure = fig;
      tieni(m.id, new Unita(c.parti));
    }
    C = null;
    if (c.mano) { m.video.forEach((v) => delete v.quando); m.stato = "domande"; m = await salvaPartita(m); return app.vai(`mano-${m.id}`); }
    m = await salvaPartita(m); app.vai(`analisi-${m.id}`); lavora(m, l); void mettiCopia(m.id, c.parti.map((p, i) => ({ i: i + gia, p })));
  },
  async loStesso(id) { const m = structuredClone(partita(id)), l = (J.id === id && J.lavoro) || m.lavoro; l.scheda.ok = true; m.lavoro = l; await salvaPartita(m); azioni.riprendi(id); },
  async cambiaVideo(id) { const m = structuredClone(partita(id)), da = ((J.id === id && J.lavoro) || m.lavoro)?.pezzo?.da || 0; if (J.id === id) { J.id = null; J.errore = null; J.lavoro = null; } // un set aggiunto dopo: si toglie solo quello, il resto della partita resta
    if (da > 0) { let t = 0; m.video = videoDi(m).filter((v) => { const tiene = t < da - 1; t += v.durata; return tiene; }); m.stato = "domande"; delete m.lavoro; await salvaPartita(m); app.vai(`domande-${id}`); return app.nota("Video rimosso. Gli altri set sono salvati"); }
    await togli("partite", id); app.vai("carica"); app.nota("Scegli un altro video"); },
  riprendi(id) { if (J.attivo) return app.nota("È già in corso un'altra analisi"); const x = mancano(partita(id)); if (x.length) return app.disegna(), app.nota(`Manca il video del set ${x.join(" e ")}`); riprendi(partita(id)); app.vai(`analisi-${id}`); },
  pausa() { tocco(); J.ctl?.abort(); },
  // Nelle domande sul risultato basta un tocco. Chi ha chiuso il punto si dice solo se si vogliono le statistiche di ognuno
  async vince(a) {
    const [v, t, id] = a.split(":"); if (K.autori === id) { Object.assign(K, { id, t: Number(t), v }); return app.disegna(); }
    const m = structuredClone(partita(id)), p = m.punti.find((x) => x.t === Number(t)); if (!p) return app.disegna();
    p.v = p.certo = v; delete p.dubbio; delete p.stima; if (p.ultimissimo) p.finito = true; await rigiudica(m); app.disegna();
  },
  async batte(a) {
    const [id, k] = a.split(":"), m = structuredClone(partita(id)), g = Number(k); if (B2.id !== id) Object.assign(B2, { id, r: { ...m.batteSo } }); B2.r[g < 2 ? "A" : "B"] = g; if (chiBatteDi(partita(id), tab(partita(id)))) return app.disegna();
    m.batte = [B2.r.A ?? 0, B2.r.B ?? 2]; m.ordine = R.conBatte(m.ordine, m.batte); delete m.batteSo; delete m.batteVisto; B2.id = null; await salvaPartita(m); app.disegna();
  },
  async batteBoh(id) { const m = structuredClone(partita(id)); m.batte = "boh"; B2.id = null; await salvaPartita(m); app.disegna(); },
  async chiBatte(id) { const m = structuredClone(partita(id)); m.batte = null; delete m.batteSo; delete m.batteVisto; B2.id = null; app.chiudi(); await salvaPartita(m); app.vai(`domande-${id}`); app.disegna(); },
  gmVede(t) { Z.vede = Number(t); app.disegna(); }, gmUno(id) { Z.uno = id; app.disegna(); },
  gmScegli(a, el) { const [t, c] = a.split(":"); Z.scelte[t] = Z.scelte[t] === c ? undefined : c; tocco(); for (const x of el?.parentNode.children || []) x.classList.toggle("on", x === el); el?.classList.remove("forse"); requestAnimationFrame(() => setTimeout(app.disegna)); },
  async gmFatto(id) {
    const m = structuredClone(partita(id)), G = giochi(m, tab(m), m.punti.map((_, i) => i).filter((i) => m.punti[i].dubbio && !saltati.has(`${id}-${m.punti[i].t}`)));
    // se i game dicono che il set e' finito, vale quello e non il "non era finito" di prima
    const V = scelteDi(m, G); if (finisceSet(G.tutti.map((i) => (G.qui.includes(i) ? V.get(i) : m.punti[i].v)), m.regole.gameSet || 6)?.ultimo) for (const i of G.tutti) delete m.punti[i].setNo;
    for (const i of G.qui) { const p = m.punti[i], v = V.get(i); if (v === "x") { delete m.fissata; p.finito = false; delete p.dubbio; delete p.certo; continue; } if (!v) continue; p.v = p.certo = v; delete p.dubbio; delete p.stima; if (p.ultimissimo) p.finito = true; }
    Object.assign(Z, { id: null, scelte: {}, vede: null }); await conAttesa(() => rigiudica(m), "Calcolo del punteggio"); app.disegna();
  },
  async ePunto(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].confermato = true; delete m.punti[i].sospetto; await rigiudica(m); app.disegna(); },
  async nonSo(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].visto = true; await salvaPartita(m); app.disegna(); },
  async psQuanti(a) { const [id, n] = a.split(":"); if (Number(n) > 1) { Y.quanti = Number(n); return app.disegna(); } const m = dividiIn(id, []); Y.id = null; await conAttesa(() => rigiudica(m), "Calcolo del punteggio"); app.disegna(); },
  psVinto(c) { Y.v = c; tocco(); app.disegna(); }, psRisu(x) { Y.q = x; tocco(); app.disegna(); }, psTie(x) { Y.tie = Number(x); Y.q = null; tocco(); app.disegna(); },
  async psAvanti(id) { if (!Y.v || !Y.q) return; Y.r.push({ v: Y.v, q: Y.q, tie: Y.tie }); Y.v = Y.q = null; Y.tie = 0; if (Y.r.length === Y.quanti) await dividi(id); else app.disegna(); },
  psAperto(x) { Y.aperto = x ? { A: null, B: null } : null; app.disegna(); },
  async psNo(a) { const [id, parz] = a.split(":"); Y.r.push({ v: null, q: null, tie: Y.tie, parz }); Object.assign(Y, { v: null, q: null, tie: 0, aperto: null }); await dividi(id); },
  psIndietro() { const x = Y.r.pop(); if (x) { Y.v = x.v; Y.q = x.q; Y.tie = x.tie; } else { Y.quanti = 0; Y.v = Y.q = null; Y.tie = 0; } app.disegna(); },
  psDaCapo(id) { azzeraY(id, Y.d); app.disegna(); }, psSposta(n) { Y.fine[Y.k] += Number(n); app.disegna(); },
  async psFine(id) {
    if (Y.k < Y.fine.length - 1) { Y.k++; return app.disegna(); }
    const { da, a } = Y.d, l = Y.punti, f = [0, ...Y.fine, l.length], prima = setPrima(partita(id)), m = dividiIn(id, Y.fine.map((t) => Math.round(5 * (l[t - 1].fine + l[t].t)) / 10)); m.regole = { ...m.regole, setVinti: 2 };
    Y.r.forEach((x, k) => { const p = l[f[k + 1] - 1]; if (prima + k === 2) m.regole = { ...m.regole, terzo: x.tie === 10 ? "super10" : x.tie ? "tb7" : "normale" }; if (!x.v) { p.setNo = true; if (x.parz) p.parz = x.parz; return; } p.v = p.certo = x.v; p.finito = p.finitoSet = true; p[x.tie ? "quantiTb" : "quanti"] = somma(x.q); });
    m.punti = [...m.punti.filter((p) => p.t < da - 0.5 || p.t >= a - 0.5), ...l].sort((x, y) => x.t - y.t); await conAttesa(() => rigiudica(m), "Calcolo del punteggio", "Un set alla volta"); Y.id = null; app.disegna();
  },
  setAltro(t) { Object.assign(Z, { altro: Number(t), vinto: null, quanto: null }); app.disegna(); }, setVinto(v) { Z.vinto = v; app.disegna(); }, setQuanto(x) { Z.quanto = x; app.disegna(); }, setTie(x) { Z.tie = Number(x); Z.quanto = null; app.disegna(); },
  async setFinito(a) { const [v, t, id, quanto] = a.split(":"), m = structuredClone(partita(id)), p = m.punti.find((x) => x.t === Number(t)); if (!p) return app.disegna(); p.v = p.certo = v; p.finito = p.finitoSet = true; delete p.dubbio; const q = (quanto || "").split("-").map(Number); if (q.length === 2 && q.every((x) => x >= 0)) { const tie = nelTie(m, p); p[tie ? "quantiTb" : "quanti"] = q[0] + q[1]; if (tie) m.regole = { ...m.regole, terzo: (Z.tie || tie) === 7 ? "tb7" : "super10" }; } Object.assign(Z, { altro: null, vinto: null, quanto: null, tie: null }); await conAttesa(() => rigiudica(m), "Calcolo del punteggio"); app.disegna(); },
  setAperto(t) { Z.aperto = t ? { t: Number(t), A: null, B: null } : null; app.disegna(); }, apGame(a) { const [c, n] = a.split(":"), x = Y.aperto || Z.aperto; x[c] = Number(n); tocco(); app.disegna(); },
  async setNo(a) { const [id, i, parz] = a.split(":"), m = structuredClone(partita(id)); Z.aperto = null;
    // il set non finisce con questo video e ce n'e' un altro dopo: un set e' a cavallo di due video, e si chiede com'e' andata tutta la partita
    if (m.punti[i].t < configDi(m).inizi.at(-1) - 0.5) { m.spezzata = true; for (const p of m.punti) for (const k of ["certo", "finito", "finitoSet", "quanti", "quantiTb", "setNo", "setBoh", "parz"]) if (!p.chiCerto) delete p[k]; await rigiudica(m); return app.disegna(); }
    m.punti[i].setNo = true; if (parz) m.punti[i].parz = parz; await conAttesa(() => rigiudica(m), "Calcolo del punteggio"); app.disegna(); },
  scegliMvp(id) { for (const k of [...saltati]) if (k.startsWith(`${id}-`)) saltati.delete(k); Object.assign(K, { id: null, t: null, v: null, autori: id }); app.vai(`domande-${id}`); app.disegna(); },
  async setBoh(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].setBoh = true; await rigiudica(m); app.disegna(); },
  // Rifa' le domande su chi ha vinto i game, anche a partita pubblicata. Quello che si e' detto dei singoli punti (chi l'ha chiuso) resta
  async rifai(id) {
    const m = structuredClone(partita(id)); if (m.corta) { m.regole = { ...m.regole, setVinti: 2 }; delete m.corta; } delete m.tagli; delete m.divisa; delete m.spezzata;
    delete m.fissata; for (const p of m.punti) if (p.serve || p.vince) { if (!p.chiCerto) delete p.certo; for (const k of ["boh", "stima", "finitoSet", "setNo", "setBoh", "finito", "quanti", "quantiTb", "parz", "visto"]) delete p[k]; }
    for (const k of [...saltati]) if (k.startsWith(`${id}-`)) saltati.delete(k);
    Object.assign(Z, { id: null, scelte: {}, vede: null, uno: null, altro: null, vinto: null, quanto: null }); Object.assign(K, { id: null, t: null, v: null, autori: null });
    if (m.tracce?.length) delete m.mappa; if (m.stato === "pubblicata") m.stato = "domande"; app.chiudi(); await rigiudica(m); app.vai(`domande-${id}`); app.disegna();
  },
  async nonFinito(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); delete m.fissata; m.punti[i].finito = false; delete m.punti[i].dubbio; delete m.punti[i].certo; await rigiudica(m); app.disegna(); app.nota("Ultimo game escluso dal punteggio"); }, cambiaVince() { K.v = null; app.disegna(); }, doppio(t) { K.doppio = t ? Number(t) : null; app.disegna(); }, autori(id) { K.autori = id || null; app.disegna(); },
  async finisce(a) {
    const [id, i, chi] = a.split(":"), m = structuredClone(partita(id)), p = m.punti[i], k = chi === "x" ? null : Number(chi);
    p.v = p.certo = (K.id === id && K.t === p.t && K.v) || p.v; delete p.dubbio; delete p.stima; p.visto = true;
    if (k == null) { if (p.chi != null || p.corretto) { p.chi = null; p.come = "non si vede"; p.colpo = "non si vede"; } } else { const come = R.coppiaDi(k) === p.v ? "vincente" : "errore"; if (p.chi !== k || p.come !== come) p.colpo = "non si vede"; p.chi = k; p.come = come; p.chiCerto = true; if (K.doppio === p.t && come === "errore") p.colpo = "servizio"; }
    K.v = K.doppio = null; await rigiudica(m); app.disegna();
  },
  salta(a) { const [id, i] = a.split(":"); saltati.add(`${id}-${partita(id).punti[i].t}`); app.disegna(); }, rivedi() { saltati.clear(); app.disegna(); },
  async togliPunto(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti.splice(i, 1); await rigiudica(m); app.disegna(); },
  async unisciDopo(a) { const [id, k] = a.split(":"), i = Number(k), m = structuredClone(partita(id)), [q] = m.punti.splice(i + 1, 1); m.punti[i].fine = q.fine; delete m.punti[i].forse; await rigiudica(m); app.disegna(); app.nota("Scambi uniti in un solo punto"); },
  async togliDa(a) { app.chiudi(); bozza = null; await azioni.togliPunto(a); app.nota("Punto eliminato"); },
  async pubblica(id) { const m = structuredClone(partita(id)); if (!tab(m).passi.length) return app.nota("Nessun punto da pubblicare"); const st = tab(m).stato.set, wa = st.filter((x) => x[0] > x[1]).length, wb = st.filter((x) => x[1] > x[0]).length; if (!tab(m).stato.vinta && wa !== wb && m.regole.setVinti > Math.max(wa, wb)) { m.regole = { ...m.regole, setVinti: Math.max(wa, wb) }; m.corta = true; } await pubblica(m); app.vai(`partita-${id}`); app.disegna(); app.nota("Partita pubblicata"); },
  punto(a) { const [id, i] = a.split(":"), m = partita(id); bozza = { id, i: Number(i), p: structuredClone(m.punti[i]) }; app.foglio(foglioPunto(m, bozza.i, bozza.p)); },
  nuovoPunto(a) { const [id, t] = a.split(":"); bozza = { id, i: null, p: { t: Number(t), fine: Number(t) + 8, v: null, come: "non si vede", chi: null, colpo: "non si vede" } }; app.foglio(foglioPunto(partita(id), null, bozza.p)); },
  ep(a) { const [k, v] = dueParti(a), p = bozza.p; p[k] = k === "chi" ? Number(v) : v; if (k === "v" || k === "come") p.chi = null; const y = document.querySelector(".foglio")?.scrollTop || 0; app.foglio(foglioPunto(partita(bozza.id), bozza.i, p)); document.querySelector(".foglio").scrollTop = y; },
  async salvaPunto() {
    const m = structuredClone(partita(bozza.id)), p = { ...bozza.p, certo: bozza.p.v, chiCerto: bozza.p.chi != null }; delete p.dubbio;
    if (!(p.fine > p.t)) return app.nota("La fine del punto deve essere successiva all'inizio");
    if (bozza.i == null) m.punti.push(p); else m.punti[bozza.i] = p;
    m.punti.sort((x, y) => x.t - y.t); bozza = null; app.chiudi(); await rigiudica(m); app.disegna(); app.nota("Punto salvato");
  },
  lento(_, el) { const v = $("clip"); if (!v) return; v.playbackRate = v.playbackRate < 1 ? 1 : 0.35; el.classList.toggle("on", v.playbackRate < 1); },
  daPrima() { const v = $("clip"); if (!v) return; v.dataset.da = Math.max(0, Number(v.dataset.da) - 5); v.currentTime = Math.max(0, Number(v.dataset.da) - V.sorgente.inizi[V.sorgente.dove(Number(v.dataset.da)).i]); },
};
export const invio = {};
export const chiusoFoglio = () => { bozza = null; };
