// Dal video alle statistiche, per chi gioca: carica, chi gioca, analisi, domande, pubblica.
import { deriva } from "./scena.js";
import * as R from "./regole.js";
import * as St from "./stat.js";
import * as A from "./ai.js";
import { Unita, mmss, secondi } from "./video.js";
import { V, J, apriFile, tieni, riapri, lavora, riprendi, rigiudica, manca, haVideo, mancano, inFila } from "./motore.js";
import { S, gio, io, partita, scrive, puoToccare, admin, lega, quota, conf, salvaPartita, togli, salvaGiocatore, nuovoGiocatore, nuovoOspite, nuovoId, nomiDi, NESSUNO, daSolo, pubblica, tab, videoDi } from "./dati.js";
import { quotaRiga, foglioPieno, sceglieRegole, cambiaRegola, regoleInBreve } from "./lega.js";
import { REGOLE } from "./regolamento.js";
import { Occhio } from "./occhio.js";
import { e, bt, scelte, chips, icona, intesta, avatar, barra, durata, quando, segnapunti } from "./ui.js";

let app; export const collega = (a) => { app = a; };
let C = null; // il caricamento che si sta compilando
const $ = (id) => document.getElementById(id);
const locale = (ms) => { const d = new Date(ms); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const nuovo = (a = null) => ({ a, passo: 0, parti: [], errore: "", apre: "", giocatori: [null, null, null, null], maglie: ["", "", "", ""], primo: null, quando: null, circolo: lega()?.circolo || "", ripresa: lega()?.ripresa || "vetro", regole: { ...R.CONFIG, ...lega()?.regole }, det: false, istante: 0, figure: null, senzaFigure: false, singolo: false });
const POSTI = () => (C.singolo ? [0, 2] : [0, 1, 2, 3]), tuttiMessi = () => POSTI().every((i) => C.giocatori[i]), tutteMaglie = () => POSTI().every((i) => C.maglie[i]);
export const PASSI = ["Carica", "Analisi", "Domande", "Pubblica"];
export const fasi = (n) => `<div class="fasi">${PASSI.map((p, i) => `<span class="${i < n ? "ok" : i === n ? "ora" : ""}">${p}</span>`).join("")}</div>`;

export const TINTE = [["bianca", "#ffffff"], ["nera", "#1b1d22"], ["grigia", "#9aa0a8"], ["blu", "#1d3fae"], ["azzurra", "#6cc3f0"], ["verde", "#1f9d55"], ["lime", "#c8e83a"], ["gialla", "#ffd23c"], ["arancione", "#ff8a2a"], ["rossa", "#d8322a"], ["bordeaux", "#7c1f33"], ["rosa", "#ff9fc4"], ["viola", "#7d3fc4"], ["marrone", "#7a5230"]];
const tinta = (n) => TINTE.find((t) => t[0] === n)?.[1];

// ---------- 1. i video ----------
const CONSIGLI = [["gira", "Telefono in orizzontale", "Se il campo non ci sta tutto, prova 0,5x"], ["telefono", "Appoggiato e fermo", "Sul vetro di fondo è l'ideale, va bene anche per terra"], ["film", "Un video per ogni set", "Ne hai uno solo lungo? Caricalo lo stesso"], ["video", "La qualità che hai", "Se puoi scegliere metti 1080p, se no va bene così"], ["condividi", "Il video originale", "Dopo WhatsApp si legge un po' meno, ma si può usare"]];
// Il telefono che inquadra tutto il campo: si capisce prima di leggere
const INQUADRA = `<svg viewBox="0 0 176 104" aria-hidden="true"><rect x="3" y="3" width="170" height="98" rx="17" fill="#0d1836"/><rect x="13" y="10" width="150" height="84" rx="9" fill="#9cc3ff"/><path d="M13 58L60 36h56l47 22v27q0 9-9 9H22q-9 0-9-9z" fill="#1f62ff"/><path d="M60 36V18h56v18M60 36L13 58M116 36l47 22M13 24l47-6M163 24l-47-6" fill="none" stroke="#fff" stroke-opacity=".75" stroke-width="2"/><path d="M27 74h122M88 74V42M50 41h76" fill="none" stroke="#fff" stroke-width="2.6"/><path d="M39 47h98" stroke="#0d1836" stroke-width="3"/><g stroke="#0d1836" stroke-width="2"><circle cx="58" cy="66" r="6.5" fill="#d9f42a"/><circle cx="119" cy="64" r="6.5" fill="#d9f42a"/><circle cx="74" cy="38" r="3.6" fill="#ff8a2a"/><circle cx="103" cy="38" r="3.6" fill="#ff8a2a"/></g></svg>`;
export function carica() {
  if (!scrive()) return intesta("Carica") + `<main><div class="carta vuoto">${icona("lucchetto")}<p>Per caricare serve un invito. Chiedilo a chi ti ha mandato il link.</p></div></main>`;
  C ??= nuovo();
  return intesta(C.passo ? "Chi gioca" : "Carica", null, C.parti.length || C.a ? `<button class="tondo" data-f="annullaCarica" aria-label="Annulla">${icona("chiudi")}</button>` : "") + `<main>${fasi(0)}${C.passo ? chiGioca() : video()}</main>`;
}
// Com'e' il video, detto subito e senza bloccare niente
const esitoVideo = (p) => (C?.mano ? "" : !p.esame ? `<span class="et" style="margin-top:6px"><i class="girino"></i>Guardo se si vede bene</span>` : p.esame.note.length ? `<button class="et oro" style="margin-top:6px" data-f="notaVideo:${C.parti.indexOf(p)}">${icona("attento", "p")}${e(p.esame.note[0][0])}</button>` : `<span class="et ok" style="margin-top:6px">${icona("ok", "p")}Si vede bene</span>`);
async function esamina(c) { for (const p of c.parti) { if (p.esame || c.mano) continue; const r = await Occhio.esamina(p); p.esame = r; const i = C?.parti.indexOf(p); if (C === c && i >= 0) { const x = $(`esame-${i}`); if (x) x.innerHTML = esitoVideo(p); } } }
const accesa = () => !S.store?.motori || S.store.motori.includes("anthropic") || !!S.store.gateway;
const scegli = (t, c = "") => `<label class="bt ${c}" for="f-video" tabindex="0">${icona("carica")}${t}</label><input id="f-video" type="file" accept="video/*" multiple hidden data-c="video">`;
function video() {
  const m = C.a && partita(C.a), set = m ? videoDi(m).length : 0, recenti = m ? [] : S.partite.filter((x) => puoToccare(x) && Date.now() - x.quando < 3 * 864e5 && x.stato !== "analisi" && videoDi(x).length && videoDi(x).length < 3 && !tab(x).stato.vinta).sort((a, b) => b.quando - a.quando).slice(0, 3);
  if (C.apre) return `<div class="lavora"><div class="rimb"></div><h2>${e(C.apre)}</h2><p class="m">I video restano sul tuo telefono</p></div>`;
  if (!C.parti.length) return `<section class="tic gial">${deriva(["film", "palla", "rete", "stella"])}<h2>${m ? `Aggiungi il set ${set + 1}` : "Carica i video"}</h2><p>${m ? `Continua la partita di ${m.giocatori.map((g) => e(gio(g).nome)).filter(Boolean).join(", ")}` : "Un set alla volta, oppure tutti insieme alla fine"}</p>${scegli("Scegli i video")}</section>${C.errore ? `<p class="et no" style="white-space:normal;padding:12px">${e(C.errore)}</p>` : ""}
  ${recenti.length ? `<section class="pila"><h2>Oppure aggiungi un set</h2>${recenti.map((x) => `<button class="carta riga" data-f="aggiungiSet:${x.id}"><span class="due-av riga" style="gap:0">${x.giocatori.map((g) => avatar(gio(g), "pi")).join("")}</span><span class="f1"><b>${tab(x).risultato}</b><br><span class="m">${quando(x.quando)}</span></span>${icona("piu")}</button>`).join("")}</section>` : ""}
  ${C.mano ? `<div class="carta riga">${icona("mano")}<span class="f1"><b>I punti li segni tu</b><br><span class="m">Scegli il video, poi tocchi chi vince ogni punto. Le statistiche escono uguali.</span></span></div>` : m ? "" : `<button class="carta riga" data-f="caricaMano" style="text-align:left;width:100%">${icona("mano")}<span class="f1"><b>Oppure segna tu i punti</b><br><span class="m">Gratis e senza limiti, più comodo dal computer</span></span>${icona("avanti", "p")}</button>`}
  <section class="pila"><h2>Come viene meglio</h2><p class="m">Sono consigli, non regole: va bene il telefono che hai.</p><div class="carta consigli"><div class="primo">${INQUADRA}<span><b>Fai vedere tutto il campo</b><small>È quello che aiuta di più</small></span></div>${CONSIGLI.map(([i, t, d]) => `<div class="riga"><i>${icona(i)}</i><span><b>${t}</b><small>${d}</small></span></div>`).join("")}</div><p class="m">Se il video ha qualche problema te lo diciamo prima di iniziare, e decidi tu se continuare. Alla fine rispondi a poche domande e il risultato è pronto.</p><p class="m"><b style="color:var(--testo)">Chi si vede è d'accordo?</b> Carica solo video in cui chi compare sa di essere ripreso ed è d'accordo.</p><p class="m">${quotaRiga()}</p></section>`;
  return `<section class="pila"><h2>${C.parti.length === 1 ? "1 video" : `${C.parti.length} video`}</h2><div class="carta" style="padding-block:6px">${C.parti.map((p, i) => `<div class="el vid"><canvas id="mini-${i}" width="208" height="117"></canvas><span><b>Set ${set + i + 1}</b><br><span class="m">${durata(p.durata)}</span><br><span id="esame-${i}">${esitoVideo(p)}</span></span><span class="riga">${i ? `<button class="tondo" style="box-shadow:none" data-f="suVideo:${i}" aria-label="Sposta prima">${icona("su")}</button>` : ""}<button class="tondo" style="box-shadow:none" data-f="viaVideo:${i}" aria-label="Togli">${icona("cestino")}</button></span></div>`).join("")}</div>${scegli("Aggiungi un altro set")}</section>${bt(m ? "Avvia l'analisi" : "Avanti", m ? "avvia" : "avanti", "g largo", m ? "fulmine" : "")}`;
}

// ---------- 2. chi gioca ----------
function posto(i) {
  const g = C.giocatori[i], t = C.maglie[i];
  return `<button class="posto ${g ? "" : "no"}" data-f="posto:${i}">${g ? avatar(gio(g)) : `<span class="av">${icona("piu")}</span>`}<span>${g ? e(gio(g).nome) : "Chi è?"}</span>${g ? `<small>${t ? `<span class="tinta" style="background:${tinta(t)}"></span>Maglia ${t}` : "Che maglia ha?"}</small>` : ""}</button>`;
}
// Con due maglie dello stesso colore si toccano quei giocatori nella foto, uno alla volta
const daToccare = () => (C.mano || !accesa() || C.senzaFigure || !tuttiMessi() || !tutteMaglie() ? [] : C.singolo ? [] : A.maglieUguali(C.maglie).map((u, i) => (u ? i : -1)).filter((i) => i >= 0));
const prossimo = () => daToccare().find((i) => !C.figure?.punti[i]);
function chiGioca() {
  const ok = tuttiMessi(), mag = tutteMaglie(), vuoti = POSTI().filter((i) => !C.giocatori[i]), tocca = daToccare(), ora = prossimo(), manca = ora != null;
  return `<section class="pila" id="foto"><div class="zona ${manca ? "da-toccare" : ""}"><canvas id="quadro"></canvas></div>${tocca.length ? `<div class="carta pila" style="gap:8px"><b>${manca ? `Tocca ${e(gio(C.giocatori[ora]).nome)} nella foto` : "Fatto, li ho segnati tutti"}</b><span class="m">${manca ? `È ${ora < 2 ? "dalla parte del telefono" : "dall'altra parte della rete"}. Ha la maglia uguale a un altro. Se qui non si vede bene, tocca Altro momento.` : "Serve solo a non scambiarli durante l'analisi."}</span><div class="riga wrap">${C.figure?.punti.some(Boolean) ? bt("Rifai", "rifaiFigure", "s") : ""}${manca ? bt("Salta", "saltaFigure", "s") : ""}</div></div>` : ""}<div class="riga tra"><span class="m">Guarda chi c'è all'inizio del primo set</span><button class="chip" data-f="altroMomento">Altro momento</button></div></section>
  <section class="pila">${chips("quanti", [{ id: "due", nome: "Due contro due" }, { id: "uno", nome: "Uno contro uno" }], C.singolo ? "uno" : "due")}<div class="meta b"><h3>Dall'altra parte della rete</h3><div class="scelte ${C.singolo ? "" : "c2"}">${posto(2)}${C.singolo ? "" : posto(3)}</div></div><div class="rete-l">Rete</div><div class="meta"><h3>Dalla parte del telefono</h3><div class="scelte ${C.singolo ? "" : "c2"}">${posto(0)}${C.singolo ? "" : posto(1)}</div></div>${vuoti.length && C.giocatori.includes(S.mio.io) ? bt(vuoti.length === 1 ? "L'altro non lo conosco" : "Gli altri non li conosco", "tuttiOspiti", "largo", "gente") : ""}</section>
  <details class="carta" id="det" ${C.det ? "open" : ""}><summary class="riga tra" style="cursor:pointer;list-style:none;min-height:44px"><span class="f1"><b>Dettagli</b><br><span class="m">${quando(C.quando)}${C.circolo ? `, ${e(C.circolo)}` : ""}. ${regoleInBreve(C.regole)}</span></span>${icona("giu")}</summary><div class="pila" style="gap:18px;padding-top:14px">
  <div class="scelte c2"><label><span class="lab">Quando</span><input id="c-quando" type="datetime-local" value="${locale(C.quando)}" data-c="det:quando"></label><label><span class="lab">Dove</span><input id="c-circolo" type="text" placeholder="Circolo" maxlength="40" value="${e(C.circolo)}" data-c="det:circolo"></label></div>
  <div><span class="lab">Il telefono è</span>${scelte("detRipresa", [{ id: "vetro", nome: "Sul vetro" }, { id: "terra", nome: "Per terra" }], C.ripresa, "c2")}</div>
  ${ok ? `<div><span class="lab">Chi serve per primo</span>${scelte("detPrimo", [{ id: "", nome: "Non lo so" }, ...POSTI().map((i) => ({ id: i, nome: gio(C.giocatori[i]).nome }))], C.primo ?? "", "c2")}</div>` : ""}${sceglieRegole("detRegola", C.regole)}</div></details>
  ${accesa() ? "" : `<div class="carta riga">${icona("attento")}<span class="f1"><b>L'analisi automatica non è ancora accesa</b><br><span class="m">Per ora i punti li segni tu guardando il video.</span></span></div>`}${C.mano || !accesa() ? bt("Segna i punti", "avvia", "g largo", "mano", ok ? "" : "disabled") : bt("Avvia l'analisi", "avvia", "g largo", "fulmine", ok && mag && !manca ? "" : "disabled")}${ok && !manca && (mag || C.mano || !accesa()) ? "" : manca ? `<button class="m" style="min-height:44px;text-align:center" data-f="suFoto">Tocca prima ${e(gio(C.giocatori[ora]).nome)} nella foto in alto</button>` : `<p class="m" style="text-align:center">${ok ? "Manca il colore di qualche maglia" : (C.singolo ? "Scegli chi gioca" : "Scegli tutti e quattro")}</p>`}<button class="m" style="min-height:44px;text-align:center" data-f="indietroCarica">Torna ai video</button>`;
}
// Come si chiama uno che non conosco, visto da dove gioco io
function ospite(i) { const io = C.giocatori.indexOf(S.mio.io), presi = new Set(C.giocatori.filter(Boolean).map((g) => gio(g).nome)); const base = io >= 0 && (io < 2) === (i < 2) ? ["Compagno"] : C.singolo ? ["Avversario"] : ["Avversario 1", "Avversario 2"]; return [...base, "Ospite", "Ospite 2", "Ospite 3", "Ospite 4"].find((n) => !presi.has(n)); }
function foglioPosto(i) {
  const g = C.giocatori[i];
  if (!g || C.slot === "chi") return `<h2>Chi è?</h2><div>${S.giocatori.filter((x) => !C.giocatori.includes(x.id) || x.id === g).sort((a, b) => a.nome.localeCompare(b.nome)).map((x) => `<button class="el" data-f="metti:${i}:${x.id}">${avatar(x)}<b class="f1">${e(x.nome)}</b>${x.id === S.mio.io ? `<span class="et cam">Tu</span>` : ""}</button>`).join("")}<button class="el" data-f="mettiOspite:${i}"><span class="av" style="background:var(--rialzo);display:grid;place-items:center;color:var(--muto)">${icona("tu")}</span><span class="f1"><b>Uno che non conosco</b><br><span class="m">Conta per questa partita e basta</span></span></button></div><div class="riga"><input id="nuovo-g" type="text" placeholder="${daSolo() ? "Oppure scrivi il nome" : "Non c'è? Scrivi il nome"}" aria-label="Nome nuovo" maxlength="24">${bt("Aggiungi", `mettiNuovo:${i}`, "v")}</div>${daSolo() ? "" : `<p class="m">Chi aggiungi per nome entra nella lega, chi non conosci no.</p>`}`;
  return `<div class="riga">${avatar(gio(g))}<h2 class="f1">Che maglia ha ${e(gio(g).nome)}?</h2><button class="et" data-f="cambiaChi:${i}">Cambia</button></div><div class="tinte">${TINTE.map(([n, c]) => `<button data-f="maglia:${i}:${n}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 4l6 2v5h-3v8a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1v-8H3V6l6-2a3 3 0 0 0 6 0" fill="${c}" stroke="#14171f" stroke-width="1.4" stroke-linejoin="round"/></svg>${n[0].toUpperCase() + n.slice(1)}</button>`).join("")}</div>`;
}

// ---------- 3. l'analisi ----------
const LOSAI = REGOLE.flatMap(([, , r]) => r).filter((t) => t.length > 40 && t.length < 150);
export const mostraDato = () => LOSAI[Math.floor(Date.now() / 15000) % LOSAI.length];
export const pillola = () => { if (!J.id || J.prova || app.dove().startsWith("analisi") || app.dove().startsWith("gestionale")) return ""; if (J.errore) return `<a class="et no" href="#analisi-${J.id}" style="text-decoration:none">${icona("attento", "p")}Analisi ferma</a>`; return J.attivo ? `<a class="et cam" href="#analisi-${J.id}" style="text-decoration:none">${J.stato?.fase === "attesa" ? "Analisi in arrivo" : `<span class="n">${A.percento(J.stato)}%</span>Analisi in corso`}</a>` : ""; };
export function analisi(id) {
  const m = partita(id); if (!m) return null;
  if (m.stato !== "analisi") return domande(id);
  const mio = J.id === id && !J.prova, corre = mio && J.attivo, sk = !corre && ((mio && J.lavoro?.scheda) || m.lavoro?.scheda);
  if (sk && sk.esito !== "bene" && !sk.ok) { const mai = sk.esito === "impossibile"; return intesta("Analisi", "partite") + `<main>${fasi(1)}<section class="carta pila"><h2>${mai ? "Questo video non si può analizzare" : "Questo video si vede male"}</h2>${sk.difetti.length ? `<ul class="pila" style="gap:8px;padding-left:20px">${sk.difetti.map((d) => `<li>${e(d[0].toUpperCase() + d.slice(1))}</li>`).join("")}</ul>` : `<p>${mai ? "Non riesco a vedere il campo." : ""}</p>`}<p class="m">${mai ? "Non viene contato nei minuti del mese." : "Posso analizzarlo lo stesso, ma qualche punto potrebbe mancare o essere sbagliato."}</p>${mai ? "" : bt("Analizza lo stesso", `loStesso:${id}`, "largo", "play")}${bt("Cambia video", `cambiaVideo:${id}`, "g largo", "video")}</section>${sk.consiglio ? `<div class="carta riga">${icona("video")}<p class="f1"><b>La prossima volta</b><br><span class="m">${e(sk.consiglio)}</span></p></div>` : ""}</main>`; }
  if (corre ? J.stato?.fase === "attesa" : inFila(m.lavoro) && !mio) return intesta("Analisi", "partite") + `<main>${fasi(1)}<div class="lavora"><div class="rimb"></div><h2>Il video è arrivato</h2><p>Puoi chiudere l'app e fare altro. Di solito il risultato è pronto entro un'ora: riapri e lo trovi qui.</p></div><div class="carta riga">${icona("bilancia")}<p class="f1"><b>Lo sapevi?</b><br><span class="m">${mostraDato()}</span></p></div>${bt("Elimina questa partita", `elimina:${id}`, "r largo", "cestino")}</main>`;
  const p = A.percento(corre || mio ? J.stato : null), r = corre ? manca() : null;
  return intesta("Analisi", "partite") + `<main>${fasi(1)}<div class="lavora ${corre ? "" : "fermo"}"><div class="rimb"></div><h2>${corre ? "Analisi in corso" : "Analisi ferma"}</h2>${corre || p ? `<p class="n" style="font-size:60px">${p}%</p>${barra(p, 100, "Analisi")}` : ""}${corre ? `<p class="m">${r ? `Mancano circa ${durata(r)}. ` : ""}Tieni aperta l'app finché finisce, intanto puoi girare.</p>${bt("Metti in pausa", "pausa", "s", "pausa")}` : `<p>${e(mio && J.errore ? J.errore : "Si era fermata a metà. Si riparte da dove era arrivata.")}</p>${mancano(m).length ? chiedivideo(id, videoDi(m).length > 1 ? `Riapri il video del set ${mancano(m).join(" e ")}` : "Riapri il video e riprendi", "riprendi", "g") : bt("Riprendi", `riprendi:${id}`, "g largo", "play")}`}</div>
  ${corre ? `<div class="carta riga">${icona("bilancia")}<p class="f1"><b>Lo sapevi?</b><br><span class="m">${mostraDato()}</span></p></div>` : `${bt("Elimina questa partita", `elimina:${id}`, "r largo", "cestino")}`}</main>`;
}

// ---------- 4. le domande ----------
export const chiedivideo = (id, testo = "Riapri il video per rivedere i punti", poi = "", c = "") => `<label class="bt largo ${c}" for="f-ap" tabindex="0">${icona("video")}${testo}</label><input id="f-ap" type="file" accept="video/*" multiple hidden data-c="riapri:${id}:${poi}">`;
export const riproduttore = (p) => `<div class="zona"><video id="clip" muted playsinline data-da="${Math.max(0, p.t - 1, p.fine - 9)}" data-a="${p.fine + 4}"></video></div><div class="riga" style="justify-content:center"><button class="chip" data-f="lento">Rallenta</button><button class="chip" data-f="daPrima">Fai vedere da prima</button></div>`;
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
const nomiCoppia = (m, c) => nomiDi(m, c).map(e).join(" e ");
export const chiama = (m, q) => (q ? q.chiamata.replace("Vantaggio A", `vantaggio ${gio(m.giocatori[0]).nome}`).replace("Vantaggio B", `vantaggio ${gio(m.giocatori[2]).nome}`) : "");
// i punti ancora da decidere non entrano nel conto: il passo di un punto si cerca tra quelli contati
const passoDi = (m, t, i) => (m.punti[i]?.v ? t.passi[m.punti.reduce((n, p, k) => n + (k < i && !!p.v), 0)] : undefined);
// Tutti i game in una volta: si toccano solo quelli vinti dagli altri. Se il risultato del set si sa, si sa anche quanti sono
const coppiaVolti = (m, c) => `<span class="volti">${(c === "A" ? [0, 1] : [2, 3]).map((i) => avatar(gio(m.giocatori[i]), "pi")).join("")}</span>`;
function giochi(m, t, lista) {
  const p = m.punti, fine = p.findIndex((x) => x.finitoSet && passoDi(m, t, p.indexOf(x))?.set === passoDi(m, t, lista[0])?.set), W = fine >= 0 ? p[fine].v : null;
  const tutti = p.map((_, i) => i).filter((i) => p[i].ultimo && passoDi(m, t, i) && passoDi(m, t, i).set === passoDi(m, t, lista[0])?.set), qui = lista.filter((i) => tutti.includes(i)), g = m.regole.gameSet || 6, n = tutti.length;
  const persi = W ? n - (n >= 2 * g ? g + 1 : g) - tutti.filter((i) => !qui.includes(i) && p[i].v !== W).length : null;
  return { qui, W, persi: persi != null && persi >= 0 && persi <= qui.length ? persi : null, n: Object.fromEntries(tutti.map((i, k) => [i, k + 1])) };
}
function vistaGiochi(m, t, G) {
  const id = m.id, L = G.W && G.persi != null ? (G.W === "A" ? "B" : "A") : null, sc = (i) => Z.scelte[m.punti[i].t] ?? (L ? G.W : null), fatti = L ? G.qui.filter((i) => sc(i) === L).length : G.qui.filter((i) => sc(i)).length, servono = L ? G.persi : G.qui.length, p = Z.vede != null && m.punti.find((x) => x.t === Z.vede), video = haVideo(id, m.punti[G.qui[0]].fine);
  return intesta("Domande", "partite") + `<main>${fasi(2)}<div class="pila" style="gap:6px"><h2>${L ? (servono === 1 ? "Quale game hanno vinto gli altri?" : `Quali ${servono} game hanno vinto gli altri?`) : "Chi ha vinto i game?"}</h2><p class="m">${L ? `Tocca ${servono === 1 ? "quello vinto" : "quelli vinti"} da ${nomiCoppia(m, L)}.` : "Tocca chi ha vinto ogni game."}${video ? " Se non ti ricordi, premi play e rivedi l'ultimo scambio." : ""}</p></div>${video ? (p ? riproduttore(p) : "") : chiedivideo(id, "Riapri il video se non ti ricordi")}
  <section class="carta giochi-l"><div class="gm testa-g"><span></span><span class="due-c"><b class="a">${nomiCoppia(m, "A")}</b><b class="b">${nomiCoppia(m, "B")}</b></span></div>${G.qui.map((i) => { const x = m.punti[i], v = sc(i); return `<div class="gm ${p === x ? "ora" : ""}"><span class="riga" style="gap:8px">${video ? `<button class="tondo" data-f="gmVede:${x.t}" aria-label="Rivedi la fine del game ${G.n[i]}">${icona("play")}</button>` : ""}<span><b>Game ${G.n[i]}</b><br><span class="m">${mmss(x.fine)}</span></span></span><span class="due-c">${["A", "B"].map((c) => `<button class="gs ${c.toLowerCase()} ${v === c ? "on" : ""}" data-f="gmScegli:${x.t}:${c}" aria-pressed="${v === c}" aria-label="Game ${G.n[i]} a ${nomiCoppia(m, c)}">${coppiaVolti(m, c)}</button>`).join("")}${x.ultimissimo ? `<button class="et ${v === "x" ? "on" : ""}" style="grid-column:1/-1" data-f="gmScegli:${x.t}:x" aria-pressed="${v === "x"}">Non era finito</button>` : ""}</span></div>`; }).join("")}</section>
  ${bt(fatti === servono ? "Fatto" : L ? `${fatti > servono ? "Sono troppi: " : ""}${fatti} di ${servono}` : `${fatti} di ${servono}`, `gmFatto:${id}`, fatti === servono ? "g largo" : "largo", fatti === servono ? "ok" : "", fatti === servono ? "" : "disabled")}<button class="m" style="min-height:44px;justify-self:center;text-decoration:underline" data-f="gmUno:${id}">Preferisco rivederli uno per uno</button></main>`;
}
// Il risultato del set lo sanno tutti: si propone quello contato, e se non e' quello si sceglie. Da li' l'app rimette a posto i game
function fineSet(m, p, i) {
  const id = m.id, g = m.regole.gameSet || 6, due = (f) => `<div class="scelte c2">${["A", "B"].map((c) => f(c, `grande${c === "B" ? " b" : ""}`)).join("")}</div>`, no = bt("Il set non era finito", `setNo:${id}:${i}`, "largo");
  if (p.set !== "?" && Z.altro !== p.t) return `<h2>Com'è finito il set?</h2><p class="m">Questo è l'ultimo scambio del video.</p>${due((c, k) => `<button class="${k}" data-f="setFinito:${c}:${p.t}:${id}:${p.set}">${p.set}<br>${nomiCoppia(m, c)}</button>`)}${bt("È finito in un altro modo", `setAltro:${p.t}`, "largo")}${no}`;
  const pronto = Z.vinto && Z.quanto;
  return `<h2>Com'è finito il set?</h2><p class="m">Chi l'ha vinto?</p>${due((c, k) => `<button class="${k} ${Z.vinto === c ? "on" : ""}" aria-pressed="${Z.vinto === c}" data-f="setVinto:${c}">${nomiCoppia(m, c)}</button>`)}<p class="m">Quanto è finito?</p><div class="risu">${[...Array.from({ length: g - 1 }, (_, x) => `${g}-${x}`), `${g + 1}-${g - 1}`, `${g + 1}-${g}`].map((x) => `<button class="${Z.quanto === x ? "on" : ""}" aria-pressed="${Z.quanto === x}" data-f="setQuanto:${x}">${x}</button>`).join("")}</div>${bt("Fatto", `setFinito:${Z.vinto}:${p.t}:${id}:${Z.quanto}`, pronto ? "g largo" : "largo", pronto ? "ok" : "", pronto ? "" : "disabled")}${no}`;
}
export function domande(id) {
  const m = partita(id); if (!m) return null;
  const dub = m.punti.map((p, i) => i).filter((i) => m.punti[i].dubbio), resto = dub.filter((i) => !saltati.has(`${id}-${m.punti[i].t}`)), senza = senzaAutore(m), t = tab(m), autore = !resto.length && K.autori === id && senza.length > 0, i = resto.find((k) => m.punti[k].set) ?? resto.find((k) => m.punti[k].sospetto) ?? resto[0] ?? (autore ? senza[0] : undefined);
  if (i == null) {
    const g = t.mvp;
    return intesta("Partita pronta", "partite") + `<main>${fasi(3)}${segnapunti(m, t, gio, { link: false, gran: true })}<section class="tic gial">${deriva(["coppa", "stella", "palla", "manda"])}<h2>${m.stato === "pubblicata" ? "Pubblicata" : "Tutto a posto"}</h2><p>${m.stato === "pubblicata" ? "La lega vede già le statistiche." : "Pubblicandola la lega vede le statistiche e riceve l'avviso."}</p>${m.regolaVista ? `<p class="m" style="color:inherit">Sul 40 pari avete giocato ${{ oro: "il punto secco", vantaggi: "coi vantaggi", star: "con lo star point" }[m.regole.parita] || "diversamente"}: si capisce da chi batte.</p>` : ""}${m.stato === "pubblicata" ? `<a class="bt" href="#partita-${id}">Vai alla partita</a>` : bt("Pubblica", `pubblica:${id}`, "", "manda")}</section>${g != null ? `<div class="carta riga">${avatar(gio(m.giocatori[g]), "gr", true)}<span class="f1"><span class="m">MVP</span><br><b class="d" style="font-size:20px">${e(gio(m.giocatori[g]).nome)}</b></span><b class="n" style="font-size:32px">${String(t.giocatori[g].voto).replace(".", ",")}</b></div>` : ""}<a class="bt largo" href="#partita-${id}">Guarda le statistiche</a>${senza.length ? `<section class="carta pila"><h3>Vuoi anche vincenti ed errori?</h3><p class="m">Rivedi ${senza.length === 1 ? "un punto" : `${senza.length} punti`} e di' chi li ha chiusi. Puoi fermarti quando vuoi.</p>${bt("Comincia", `autori:${id}`, "largo", "tu")}</section>` : ""}${dub.length ? bt(`Rivedi ${dub.length === 1 ? "la domanda saltata" : `le ${dub.length} domande saltate`}`, "rivedi", "largo") : ""}<a class="m" style="text-align:center;min-height:44px" href="#partita-${id}" data-f="vaiPunti">Il risultato non torna?</a></main>`;
  }
  if (!autore && Z.uno !== id && !m.punti[i].set && !resto.some((k) => m.punti[k].sospetto)) { if (Z.id !== id) Object.assign(Z, { id, scelte: {}, vede: null }); const G = giochi(m, t, resto); if (G.qui.length > 1) return vistaGiochi(m, t, G); }
  const p = m.punti[i], q = passoDi(m, t, i), scelto = autore ? (K.id === id && K.t === p.t && K.v) || (p.stima ? null : p.v) : null, altri = scelto && m.giocatori.map((g, k) => ({ k, g, w: R.coppiaDi(k) === scelto })).filter((x) => x.g !== NESSUNO).sort((a, b) => b.w - a.w);
  return intesta("Domande", "partite") + `<main>${fasi(2)}<div class="riga tra"><b>${autore ? `Ne ${senza.length === 1 ? "manca uno" : `mancano ${senza.length}`}` : resto.length === 1 ? "Ultima domanda" : `Al massimo ${resto.length} domande`}</b><span class="m">${p.set && !autore ? "Fine del set" : q && p.ultimo && !p.sospetto ? `${q.tb ? "Tie-break" : `Game ${q.game[0] + q.game[1] + 1}`}${q.set > 1 ? `, set ${q.set}` : ""}` : q && !p.stima ? `Sul ${e(chiama(m, q))}` : "Un punto"}, al minuto ${mmss(p.t)}</span></div>${haVideo(id, p.fine) ? riproduttore(p) : chiedivideo(id)}
  ${scelto && K.doppio === p.t ? `<div class="riga tra"><h2>Chi batteva?</h2><button class="et" data-f="doppio:">Torna indietro</button></div><p class="m">Ha sbagliato tutte e due le battute, quindi il punto è di ${nomiCoppia(m, scelto)}.</p><div class="scelte c2">${altri.filter((x) => !x.w).map(({ k, g }) => `<button class="sc" data-f="finisce:${id}:${i}:${k}"><span class="riga">${avatar(gio(g), "pi")}<span>${e(gio(g).nome)}</span></span></button>`).join("")}</div>`
    : scelto ? `<div class="riga tra"><h2>Com'è finito?</h2>${autore ? `<button class="et" data-f="autori:">Basta così</button>` : `<button class="et" data-f="cambiaVince">Punto a ${nomiCoppia(m, scelto)}</button>`}</div><div class="scelte c2">${altri.map(({ k, g, w }) => `<button class="sc" data-f="finisce:${id}:${i}:${k}"><span class="riga">${avatar(gio(g), "pi")}<span>${e(gio(g).nome)}<br><small>${w ? "Ha chiuso il punto" : "Ha sbagliato"}</small></span></span></button>`).join("")}</div>${q?.serve !== scelto ? bt("Due battute sbagliate", `doppio:${p.t}`, "largo") : ""}${bt("Non si capisce", `finisce:${id}:${i}:x`, "largo")}`
    : p.set && !autore ? fineSet(m, p, i)
    : p.sospetto && !autore ? `<h2>Questo è un punto?</h2><p class="m">I punti di questo game non tornano. Forse è una prima palla sbagliata, o una palla passata agli altri.</p><div class="scelte c2"><button class="grande" data-f="ePunto:${id}:${i}">È un punto</button><button class="grande b" data-f="togliPunto:${id}:${i}">Non è un punto</button></div>${bt("Lo scambio continua nella clip dopo", `unisciDopo:${id}:${i}`, "s largo")}`
    : `<h2>${autore ? "Chi ha vinto il punto?" : p.ultimissimo ? "Chi ha vinto l'ultimo game?" : "Chi ha vinto il game?"}</h2>${autore ? "" : `<p class="m">${p.ultimissimo ? "Questo è l'ultimo scambio del video." : "Questo è l'ultimo scambio del game: chi lo vince si prende il game."}</p>`}<div class="scelte c2"><button class="grande" data-f="vince:A:${p.t}:${id}">${nomiCoppia(m, "A")}</button><button class="grande b" data-f="vince:B:${p.t}:${id}">${nomiCoppia(m, "B")}</button></div>${p.ultimissimo && !autore ? bt("Il game non era finito", `nonFinito:${id}:${i}`, "largo") : ""}<div class="riga wrap">${autore ? bt("Non si capisce", `nonSo:${id}:${i}`, "s f1") + bt("Basta così", "autori:", "s f1") : bt("Salta", `salta:${id}:${i}`, "s f1")}${bt("Non è un punto", `togliPunto:${id}:${i}`, "s f1")}</div>${m.punti[i + 1] && m.punti[i + 1].t - p.fine < 40 ? bt("Lo scambio continua nella clip dopo", `unisciDopo:${id}:${i}`, "s largo") : ""}${p.forse ? `<p class="m">Qui non sono sicuro che si sia giocato un punto.</p>` : ""}`}</main>`;
}

// ---------- un punto, da correggere ----------
let bozza = null;
const COME = [{ id: "vincente", nome: "Vincente" }, { id: "errore", nome: "Errore" }, { id: "non si vede", nome: "Non si vede" }];
function foglioPunto(m, i, p) {
  const q = i != null && passoDi(m, St.sviluppa(m), i);
  return `<div class="riga tra"><h2>${i == null ? "Aggiungi un punto" : `Punto ${i + 1}`}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${i != null ? (haVideo(m.id, p.fine) ? riproduttore(p) : videoDi(m).length ? chiedivideo(m.id) : "") : ""}
  ${i == null ? `<div class="scelte c2"><label><span class="lab">Servizio al minuto</span><input id="np-t" type="text" inputmode="numeric" value="${mmss(p.t)}" data-c="npt:t"></label><label><span class="lab">Finisce al minuto</span><input id="np-f" type="text" inputmode="numeric" value="${mmss(p.fine)}" data-c="npt:fine"></label></div>` : `<p class="m">${q ? `Sul ${e(chiama(m, q))}, serve ${e(gio(m.giocatori[q.battitore]).nome)}${q.lato ? ` da ${q.lato}` : ""}` : ""}</p>`}
  <div><span class="lab">Chi lo vince</span>${scelte("ep:v", ["A", "B"].map((c) => ({ id: c, nome: nomiDi(m, c).join(" e ") })), p.v, "c2")}</div>
  <div><span class="lab">Come</span>${scelte("ep:come", COME, p.come, "c3")}</div>
  ${p.come !== "non si vede" ? `<div><span class="lab">${p.come === "errore" ? "Chi ha sbagliato" : "Chi ha chiuso"}</span>${scelte("ep:chi", m.giocatori.map((g, k) => ({ id: k, nome: gio(g).nome })).filter((x) => x.nome && (p.come === "vincente") === (R.coppiaDi(x.id) === p.v)), p.chi, "c2")}</div><div><span class="lab">Con che colpo</span><select id="ep-colpo" data-c="ep:colpo">${St.COLPI.map((c) => `<option value="${c}" ${c === p.colpo ? "selected" : ""}>${St.NOME_COLPO[c]}</option>`).join("")}</select></div>` : ""}
  <div class="riga">${i != null ? bt("Elimina", `togliDa:${m.id}:${i}`, "r", "cestino") : ""}${bt("Salva il punto", "salvaPunto", "v f1", "", p.v ? "" : "disabled")}</div>`;
}

// ---------- dopo ogni disegno ----------
async function quadro() {
  const cv = $("quadro"), u = C?.parti[0]; if (!cv || !u) return;
  try { await u.vai(C.istante); const x = $("quadro"); if (!x) return; x.width = 960; x.height = Math.round((960 * u.h) / u.w); const g = x.getContext("2d"); g.drawImage(u.v, 0, 0, x.width, x.height);
    (C.figure?.punti || []).forEach((p, i) => { if (!p || p[2] !== C.istante) return; const X = (p[0] * x.width) / 100, Y = (p[1] * x.height) / 100, t = (gio(C.giocatori[i])?.nome || "").split(" ")[0]; g.lineWidth = 5; g.strokeStyle = "#dcec3a"; g.beginPath(); g.arc(X, Y, i < 2 ? 46 : 26, 0, 7); g.stroke(); g.font = "bold 30px sans-serif"; const w = g.measureText(t).width + 18, a = Math.max(0, Math.min(x.width - w, X - w / 2)), b = Math.min(x.height - 40, Y + (i < 2 ? 54 : 34)); g.fillStyle = "#14171f"; g.fillRect(a, b, w, 38); g.fillStyle = "#dcec3a"; g.textBaseline = "middle"; g.fillText(t, a + 9, b + 20); });
    x.onclick = (ev) => { const i = prossimo(); if (i == null) return; const r = x.getBoundingClientRect(), p = [((ev.clientX - r.left) / r.width) * 100, ((ev.clientY - r.top) / r.height) * 100].map((v) => Math.round(v * 10) / 10); C.figure ??= { punti: [null, null, null, null] }; C.figure.punti[i] = [...p, C.istante]; app.disegna(); };
  } catch {}
}
async function mini() { for (let i = 0; i < (C?.parti.length || 0); i++) { const p = C.parti[i], cv = $(`mini-${i}`); if (!cv) return; try { await p.vai(Math.min(40, p.durata / 2)); const h = (208 * p.h) / p.w; $(`mini-${i}`)?.getContext("2d").drawImage(p.v, 0, (117 - h) / 2, 208, h); } catch {} } }
export function dopo() { quadro(); if ($("mini-0")) mini(); attaccaClip(); }

const MIN = 20;
export const cambi = {
  async video(_, el) {
    const f = [...el.files].sort((a, b) => a.lastModified - b.lastModified || a.name.localeCompare(b.name)); if (!f.length) return;
    const q = quota(), n = C.parti.length + f.length;
    if (!C.mano && accesa() && q.resta === 0) return app.foglio(foglioPieno());
    if (n + (C.a ? videoDi(partita(C.a)).length : 0) > 3) return app.nota("Al massimo 3 set per partita");
    C.errore = ""; C.apre = f.length === 1 ? "Apro il video" : `Apro ${f.length} video`; app.disegna();
    const mia = C;
    try { const p = await apriFile(f), corto = p.find((x) => x.durata < MIN); if (C !== mia || corto) { p.forEach((x) => x.chiudi()); if (corto) throw new Error("Il video è troppo corto"); return; } const vale = [...C.parti, ...p].reduce((t, x) => t + A.minutiDi(x), 0); if (!C.mano && accesa() && vale > q.resta) { p.forEach((x) => x.chiudi()); throw new Error(`Qui ci sono ${vale} minuti di video e questo mese ne ${q.resta === 1 ? "resta uno" : `restano ${q.resta}`}. Carica un set solo, oppure segna tu i punti.`); } C.parti.push(...p); C.quando ??= Math.min(Date.now(), ...p.map((x) => x.data || Date.now())); C.istante = Math.min(45, C.parti[0].durata / 3); } catch (x) { mia.errore = x.message; }
    mia.apre = ""; if (C === mia) { app.disegna(); if (!mia.errore && mia.parti.length) esamina(mia).catch(() => {}); }
  },
  det(k, el) { C[k] = k === "quando" ? new Date(el.value).getTime() || Date.now() : el.value.trim(); },
  async riapri(arg, el) {
    const [id, poi] = arg.split(":"), f = [...el.files], m = partita(id); if (!f.length) return;
    app.nota("Apro il video");
    try { await riapri(m, f); } catch (x) { return app.nota(x.message); }
    if (poi === "riprendi") return azioni.riprendi(id);
    if (bozza) app.foglio(foglioPunto(m, bozza.i, bozza.p)); app.disegna();
  },
  npt(k, el) { const x = secondi(el.value); if (Number.isFinite(x)) bozza.p[k] = x; },
  ep(k, el) { bozza.p[k] = el.value; },
};
export const aperto = (id, ap) => { if (id === "det" && C) C.det = ap; };
const dueParti = (a) => { const i = a.indexOf(":"); return [a.slice(0, i), a.slice(i + 1)]; };
export const azioni = {
  annullaCarica() { C?.parti.forEach((p) => p.chiudi()); C = null; app.vai("home"); },
  aggiungiSet(id) { C?.parti.forEach((p) => p.chiudi()); C = nuovo(id); app.vai("carica"); app.disegna(); },
  suVideo(i) { i = Number(i); [C.parti[i - 1], C.parti[i]] = [C.parti[i], C.parti[i - 1]]; app.disegna(); },
  viaVideo(i) { app.chiudi(); C.parti.splice(Number(i), 1)[0].chiudi(); app.disegna(); },
  caricaMano() { C?.parti.forEach((p) => p.chiudi()); C = nuovo(); C.mano = true; app.chiudi(); app.vai("carica"); app.disegna(); },
  notaVideo(i) { const n = C.parti[i].esame.note; app.foglio(`<h2>${n.length === 1 ? e(n[0][0]) : "Questo video si può migliorare"}</h2>${n.map(([t, s]) => `<div class="riga">${icona("attento")}<span class="f1">${n.length > 1 ? `<b>${e(t)}</b><br>` : ""}<span class="m">${e(s)}</span></span></div>`).join("")}<p class="m">Puoi andare avanti lo stesso, oppure scegliere un altro video.</p><div class="riga">${bt("Cambia video", `viaVideo:${i}`, "f1")}${bt("Va bene così", "chiudi", "v f1")}</div>`); },
  avanti() { C.passo = 1; app.disegna(); scrollTo(0, 0); }, indietroCarica() { C.passo = 0; app.disegna(); scrollTo(0, 0); },
  altroMomento() { const d = C.parti[0].durata; C.istante = Math.min(d - 1, Math.random() * Math.min(d, 240)); if (daToccare().length) return app.disegna(); return quadro(); },
  rifaiFigure() { C.figure = null; app.disegna(); }, saltaFigure() { C.senzaFigure = true; C.figure = null; app.disegna(); }, suFoto() { $("foto")?.scrollIntoView({ behavior: "smooth" }); },
  posto(i) { C.slot = ""; app.foglio(foglioPosto(Number(i))); }, cambiaChi(i) { C.slot = "chi"; app.foglio(foglioPosto(Number(i))); },
  metti(a) { const [i, g] = dueParti(a); if (C.giocatori[i] !== g) C.maglie[i] = ""; C.giocatori[i] = g; C.slot = ""; app.disegna(); app.foglio(foglioPosto(Number(i))); },
  async mettiNuovo(i) { const n = $("nuovo-g").value.trim(); if (!n) return app.nota("Scrivi un nome"); const g = daSolo() ? nuovoOspite(n) : nuovoGiocatore(n, S.mio.lega); await salvaGiocatore(g); azioni.metti(`${i}:${g.id}`); },
  async mettiOspite(i) { const g = nuovoOspite(ospite(Number(i))); await salvaGiocatore(g); azioni.metti(`${i}:${g.id}`); },
  async tuttiOspiti() { for (const i of POSTI().filter((k) => !C.giocatori[k])) { const g = nuovoOspite(ospite(i)); await salvaGiocatore(g); C.giocatori[i] = g.id; } app.disegna(); },
  quanti(v) { C.singolo = v === "uno"; if (C.singolo) for (const i of [1, 3]) { if (C.giocatori[i] === S.mio.io && !C.giocatori[i - 1]) C.giocatori[i - 1] = S.mio.io; C.giocatori[i] = null; C.maglie[i] = ""; } C.primo = null; C.figure = null; app.disegna(); },
  maglia(a) { const [i, t] = dueParti(a); C.maglie[i] = t; C.figure = null; C.senzaFigure = false; app.chiudi(); app.disegna(); },
  detRipresa(v) { C.ripresa = v; app.disegna(); }, detPrimo(v) { C.primo = v === "" ? null : Number(v); app.disegna(); }, detRegola(a) { C.regole = cambiaRegola(C.regole, a); app.disegna(); },
  async avvia() {
    if (!accesa()) C.mano = true;
    if (J.attivo && !C.mano) return app.nota("C'è già un'analisi in corso, aspetta che finisca");
    const nuovi = C.parti.map((p) => ({ nome: p.nome, durata: p.durata, w: p.w, h: p.h, quando: Date.now() })), c = C, l = A.nuovoLavoro(conf().scelta), gia = c.a ? videoDi(partita(c.a)).length : 0; l.camere = Object.fromEntries(c.parti.map((p, i) => [i + gia, p.esame?.cam]).filter(([, x]) => x));
    let m;
    if (c.a) {
      const vecchia = structuredClone(partita(c.a)), v = videoDi(vecchia), da = v.reduce((n, x) => n + x.durata, 0);
      l.pezzo = { da, a: da + nuovi.reduce((n, x) => n + x.durata, 0) };
      m = { ...vecchia, video: [...v, ...nuovi], config: { ...vecchia.config, area: null }, stato: "analisi" };
      tieni(m.id, new Unita([...v.map(() => null), ...c.parti], m.video.map((x) => x.durata)));
    } else {
      m = { id: nuovoId(), lega: S.mio.lega, da: S.mio.io, quando: c.quando, circolo: c.circolo, giocatori: c.singolo ? [c.giocatori[0], NESSUNO, c.giocatori[2], NESSUNO] : c.giocatori, maglie: c.maglie, ...(c.singolo ? { singolo: true } : {}), regole: c.regole, ordine: c.singolo ? R.ordineSingolo(c.primo ?? 0) : R.ordineServizio(c.primo ?? 0), vicini: "A", config: { ripresa: c.ripresa, primo: c.primo, vicini: "A" }, video: nuovi, punti: [], stato: "analisi" }; if (C.figure?.punti.some(Boolean) && daToccare().length) m.figure = C.figure;
      tieni(m.id, new Unita(c.parti));
    }
    C = null;
    if (c.mano) { m.video.forEach((v) => delete v.quando); m.stato = "domande"; m = await salvaPartita(m); return app.vai(`mano-${m.id}`); }
    m = await salvaPartita(m); app.vai(`analisi-${m.id}`); lavora(m, l);
  },
  async loStesso(id) { const m = structuredClone(partita(id)), l = (J.id === id && J.lavoro) || m.lavoro; l.scheda.ok = true; m.lavoro = l; await salvaPartita(m); azioni.riprendi(id); },
  async cambiaVideo(id) { const m = structuredClone(partita(id)), da = ((J.id === id && J.lavoro) || m.lavoro)?.pezzo?.da || 0; if (J.id === id) { J.id = null; J.errore = null; J.lavoro = null; } // un set aggiunto dopo: si toglie solo quello, il resto della partita resta
    if (da > 0) { let t = 0; m.video = videoDi(m).filter((v) => { const tiene = t < da - 1; t += v.durata; return tiene; }); m.stato = "domande"; delete m.lavoro; await salvaPartita(m); app.vai(`domande-${id}`); return app.nota("Tolto quel video, il resto è rimasto"); }
    await togli("partite", id); app.vai("carica"); app.nota("Scegli un altro video"); },
  riprendi(id) { if (J.attivo) return app.nota("C'è già un'analisi in corso"); const x = mancano(partita(id)); if (x.length) return app.disegna(), app.nota(`Manca ancora il video del set ${x.join(" e ")}`); riprendi(partita(id)); app.vai(`analisi-${id}`); },
  pausa() { J.ctl?.abort(); },
  // Nelle domande sul risultato basta un tocco. Chi ha chiuso il punto si dice solo se si vogliono le statistiche di ognuno
  async vince(a) {
    const [v, t, id] = a.split(":"); if (K.autori === id) { Object.assign(K, { id, t: Number(t), v }); return app.disegna(); }
    const m = structuredClone(partita(id)), p = m.punti.find((x) => x.t === Number(t)); if (!p) return app.disegna();
    p.v = p.certo = v; delete p.dubbio; delete p.stima; if (p.ultimissimo) p.finito = true; await rigiudica(m); app.disegna();
  },
  gmVede(t) { Z.vede = Number(t); app.disegna(); }, gmUno(id) { Z.uno = id; app.disegna(); },
  gmScegli(a) { const [t, c] = a.split(":"); Z.scelte[t] = Z.scelte[t] === c ? undefined : c; app.disegna(); },
  async gmFatto(id) {
    const m = structuredClone(partita(id)), G = giochi(m, tab(m), m.punti.map((_, i) => i).filter((i) => m.punti[i].dubbio && !saltati.has(`${id}-${m.punti[i].t}`)));
    for (const i of G.qui) { const p = m.punti[i], v = Z.scelte[p.t] ?? G.W; if (v === "x") { p.finito = false; delete p.dubbio; delete p.certo; continue; } if (!v) continue; p.v = p.certo = v; delete p.dubbio; delete p.stima; if (p.ultimissimo) p.finito = true; }
    Object.assign(Z, { id: null, scelte: {}, vede: null }); await rigiudica(m); app.disegna();
  },
  async ePunto(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].confermato = true; delete m.punti[i].sospetto; await rigiudica(m); app.disegna(); },
  async nonSo(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].visto = true; await salvaPartita(m); app.disegna(); },
  setAltro(t) { Object.assign(Z, { altro: Number(t), vinto: null, quanto: null }); app.disegna(); }, setVinto(v) { Z.vinto = v; app.disegna(); }, setQuanto(x) { Z.quanto = x; app.disegna(); },
  async setFinito(a) { const [v, t, id, quanto] = a.split(":"), m = structuredClone(partita(id)), p = m.punti.find((x) => x.t === Number(t)); if (!p) return app.disegna(); p.v = p.certo = v; p.finito = p.finitoSet = true; delete p.dubbio; const q = (quanto || "").split("-").map(Number); if (q.length === 2 && q.every((x) => x >= 0)) p.quanti = q[0] + q[1]; Object.assign(Z, { altro: null, vinto: null, quanto: null }); await rigiudica(m); app.disegna(); },
  async setNo(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].setNo = true; await rigiudica(m); app.disegna(); },
  async nonFinito(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti[i].finito = false; delete m.punti[i].dubbio; delete m.punti[i].certo; await rigiudica(m); app.disegna(); app.nota("L'ultimo game non si conta"); }, cambiaVince() { K.v = null; app.disegna(); }, doppio(t) { K.doppio = t ? Number(t) : null; app.disegna(); }, autori(id) { K.autori = id || null; app.disegna(); },
  async finisce(a) {
    const [id, i, chi] = a.split(":"), m = structuredClone(partita(id)), p = m.punti[i], k = chi === "x" ? null : Number(chi);
    p.v = p.certo = (K.id === id && K.t === p.t && K.v) || p.v; delete p.dubbio; delete p.stima; p.visto = true;
    if (k == null) { if (p.chi != null || p.corretto) { p.chi = null; p.come = "non si vede"; p.colpo = "non si vede"; } } else { const come = R.coppiaDi(k) === p.v ? "vincente" : "errore"; if (p.chi !== k || p.come !== come) p.colpo = "non si vede"; p.chi = k; p.come = come; p.chiCerto = true; if (K.doppio === p.t && come === "errore") p.colpo = "servizio"; }
    K.v = K.doppio = null; await rigiudica(m); app.disegna();
  },
  salta(a) { const [id, i] = a.split(":"); saltati.add(`${id}-${partita(id).punti[i].t}`); app.disegna(); }, rivedi() { saltati.clear(); app.disegna(); },
  async togliPunto(a) { const [id, i] = a.split(":"), m = structuredClone(partita(id)); m.punti.splice(i, 1); await rigiudica(m); app.disegna(); },
  async unisciDopo(a) { const [id, k] = a.split(":"), i = Number(k), m = structuredClone(partita(id)), [q] = m.punti.splice(i + 1, 1); m.punti[i].fine = q.fine; delete m.punti[i].forse; await rigiudica(m); app.disegna(); app.nota("Uniti: è un punto solo"); },
  async togliDa(a) { app.chiudi(); bozza = null; await azioni.togliPunto(a); app.nota("Punto eliminato"); },
  async pubblica(id) { const m = structuredClone(partita(id)); if (!tab(m).passi.length) return app.nota("Non c'è ancora nessun punto"); await pubblica(m); app.vai(`partita-${id}`); app.disegna(); app.nota("Partita pubblicata"); },
  punto(a) { const [id, i] = a.split(":"), m = partita(id); bozza = { id, i: Number(i), p: structuredClone(m.punti[i]) }; app.foglio(foglioPunto(m, bozza.i, bozza.p)); },
  nuovoPunto(a) { const [id, t] = a.split(":"); bozza = { id, i: null, p: { t: Number(t), fine: Number(t) + 8, v: null, come: "non si vede", chi: null, colpo: "non si vede" } }; app.foglio(foglioPunto(partita(id), null, bozza.p)); },
  ep(a) { const [k, v] = dueParti(a), p = bozza.p; p[k] = k === "chi" ? Number(v) : v; if (k === "v" || k === "come") p.chi = null; const y = document.querySelector(".foglio")?.scrollTop || 0; app.foglio(foglioPunto(partita(bozza.id), bozza.i, p)); document.querySelector(".foglio").scrollTop = y; },
  async salvaPunto() {
    const m = structuredClone(partita(bozza.id)), p = { ...bozza.p, certo: bozza.p.v, chiCerto: bozza.p.chi != null }; delete p.dubbio;
    if (!(p.fine > p.t)) return app.nota("La fine deve venire dopo il servizio");
    if (bozza.i == null) m.punti.push(p); else m.punti[bozza.i] = p;
    m.punti.sort((x, y) => x.t - y.t); bozza = null; app.chiudi(); await rigiudica(m); app.disegna(); app.nota("Punto salvato");
  },
  lento(_, el) { const v = $("clip"); if (!v) return; v.playbackRate = v.playbackRate < 1 ? 1 : 0.35; el.classList.toggle("on", v.playbackRate < 1); },
  daPrima() { const v = $("clip"); if (!v) return; v.dataset.da = Math.max(0, Number(v.dataset.da) - 5); v.currentTime = Math.max(0, Number(v.dataset.da) - V.sorgente.inizi[V.sorgente.dove(Number(v.dataset.da)).i]); },
};
export const invio = {};
export const chiusoFoglio = () => { bozza = null; };
