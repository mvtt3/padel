// Togli le stime. Poche clip corte: si tocca chi ha vinto lo scambio, gli altri vengono da soli, e alla fine nessun numero di quella partita e' piu' una stima.
// Si va game per game. Chi ha vinto i game non cambia mai: e' gia' stato confermato
import { giochi, avanti as laProssima, rispondi, rimaste, incerti, quanteClip, scritta, senza } from "./precisi.js";
import { V, haVideo } from "./motore.js"; import * as SC from "./scorta.js";
import { S, partita, puoToccare, salvaPartita, gio, nomiDi, tab, mappaDi, mieTutte, NESSUNO } from "./dati.js";
import { chiedivideo, riapriVideo, apriDaSolo } from "./carica.js";
import { finta } from "./finta.js";
import { ripresa } from "./ripresa.js";
import { stelle } from "./moto.js"; import { lati } from "./campo.js";
import { suona } from "./suoni.js";
import { tocco } from "./telefono.js";
import { PALLINA } from "./gesti.js"; import { zoomabile } from "./zoom.js";
import { leggi, scrivi } from "./ricordo.js"; import { conAttesa } from "./attesa.js";
import { e, bt, icona, avatar, durata, quando, circa } from "./ui.js";
let app; export const collega = (a) => { app = a; SC.quandoCambia(aggiornaCarta); a.guardaClip = () => !!$(".cl-gioca:not(.vista)"); // si ritaglia anche mentre si guardano, nei momenti in cui la clip si sta gia' ripetendo
  a.clipPronta = () => (pronto(app.dove().slice(8)) ? azioni.clVia() : app.disegna()); a.occupa = (si, male) => { const r = $(".cl-via"), t = r?.querySelector(".cl-i .bt"), f = $("#cl-file"); if (!r || !t) return; r.classList.toggle("cl-apre", si); t.lastChild.textContent = si ? "Apertura del video..." : "Scegli il video"; if (f) { f.classList.toggle("male", !!male); if (male) { suona("error"); f.querySelector("strong").textContent = /partita/.test(male) ? "Il video non è quello della partita" : /^Il file /.test(male) ? male.split(".")[0] : "Formato del video non supportato"; } } }; };
const $ = (s) => document.querySelector(s), SEC = 8, VISTO = "padel-stime-visto";
// Nella lega di esempio il video non c'e': le clip sono disegnate, per poter provare lo stesso
const disegnate = () => globalThis.CLIP_DISEGNATE === true;
// Senza il video vanno bene le clip messe da parte sul telefono, se ci sono tutte quelle che servono
const salvate = (id) => { const c = SC.pronte(id), m = partita(id); if (!m) return false; const G = Q?.id === id ? Q.G : giochi(copia(m), tab(m).passi, true); if (G.length && !rimaste(G, salta)) return true; return !!c?.size && G.every((g) => incerti(g, salta).every((p) => c.has(p.t))); }, pronto = (id) => disegnate() || haVideo(id) || salvate(id);
let Q = null, demo = null, demoT = 0;
const copia = (x) => structuredClone(x), tempo = (n) => { const m = Math.round((n * SEC) / 60); return m < 2 ? (n * SEC < 75 ? "1 minuto" : "2 minuti") : `${m} minuti`; };
// Quante clip servono per questa partita: si conta una volta sola
const conte = new WeakMap(); function circaClip(m) { if (!conte.has(m)) { let n = 1; try { n = quanteClip(giochi(copia(m), tab(m).passi, true)); } catch (x) { console.warn("clip", x); n = Math.round(tab(m).stimati * 0.7); } conte.set(m, Math.max(1, n)); } return conte.get(m); }
const sipuo = (m) => puoToccare(m) && !m.punti.some((p) => p.dubbio);

// ---------- i posti da cui si entra ----------
// Il video serve ancora? Si dice alla fine, quando la partita e' pronta
const mega = (b) => `${Math.max(1, Math.round(b / 1e6))} MB`;
function dentroCarta(m) {
  const s = SC.stato(m.id), lavora = m.stato === "analisi", n = lavora ? 1 : tab(m).stimati; if (!s?.letto) { void SC.guarda(m.id); return ""; }
  const [ic, t, d, k] = s.copia === "va" ? ["film", "Conserva il video", `Copia in corso, ${s.perc || 0}%`, "va"] : !s.finito && n && !m.fissata && s.copia === "si" ? ["ok", "Puoi eliminare il video", "Una copia è salvata nell'app", "si"] : lavora ? ["film", "Conserva il video", "Serve fino alla fine dell'analisi", ""] : !n || m.fissata ? ["ok", "Puoi eliminare il video", "Non serve più a questa partita", "si"] : s.finito ? ["ok", "Puoi eliminare il video", `Clip salvate nell'app, ${mega(s.byte)}`, "si"] : s.corre ? ["film", "Conserva il video", `Salvataggio delle clip, ${s.fatte} di ${s.n}`, "va"] : ["film", "Conserva il video", "Serve per rivedere i punti", ""];
  return `<i class="${k}">${icona(ic)}</i><span class="f1"><b>${t}</b><small>${d}</small></span>${k === "va" ? `<em style="--v:${s.copia === "va" ? s.perc || 0 : Math.round((100 * s.fatte) / Math.max(1, s.n))}"></em>` : ""}`;
}
export const cartaVideo = (m, prima = false) => (!m || disegnate() || !puoToccare(m) || !m.video?.length || (!prima && !m.punti.some((p) => p.serve)) ? "" : `<div class="tieni-v" data-scorta="${m.id}">${dentroCarta(m)}</div>`);
function aggiornaCarta(id) { for (const x of document.querySelectorAll(`[data-scorta="${CSS.escape(id)}"]`)) { const m = partita(id); if (m) x.innerHTML = dentroCarta(m); } }
export function invito(m) {
  const n = m && sipuo(m) ? tab(m).stimati : 0; if (!n) return ""; const k = circaClip(m);
  return `<button class="tic blu cl-inv" data-f="clApri:${m.id}"><span class="riga"><i class="cl-play">${icona("play")}</i><span class="f1"><h2>Togli le stime</h2><small>Circa ${k} clip, ${tempo(k)}</small></span>${icona("avanti")}</span></button>`;
}
const PERCHE = { scambi: ["Questo numero dipende dal vincitore di ogni scambio, che dal video non è sempre riconoscibile.", "Punti, game, turni di servizio e break non sono stime."] };
const riga = (m, t) => `<button class="carta riga porta" data-f="clApri:${m.id}"><i class="bollo">${icona("play")}</i><span class="f1"><b>${quando(m.quando)}</b><small>${t.stimati} stime, circa ${tempo(circaClip(m))}</small></span>${icona("avanti", "p")}</button>`;
function foglioStima(x) {
  const [k, id] = x.split(":"), [a, b] = PERCHE[k] || PERCHE.scambi, m = id && partita(id), t = m && k === "scambi" ? tab(m) : null, r = t && ripresa(m, mappaDi(m, t)), vai = t ? invito(m) : "";
  // fuori da una partita il numero le mette insieme tutte: si sceglie quale sistemare, la piu' recente prima
  const altre = k === "scambi" && !m ? mieTutte().filter((y) => y.dove === S.mio.lega && y.tab.stimati && sipuo(y.m)).slice(-3).reverse() : [];
  const chi = t?.stimati && !vai ? `<p class="m">${m.punti.some((p) => p.dubbio) ? "Per togliere le stime, completa prima le domande sui game." : `Le stime può toglierle chi ha caricato il video${m.da ? `, ${e(gio(m.da).nome)}` : ""}.`}</p>` : "";
  app.foglio(`<div class="pila fo-st"><span class="sti gran"><i class="ci">≈</i> stima</span><h2>Perché è una stima?</h2><p>${a}${t?.stimati ? ` In questa partita ${t.stimati === 1 ? "è stimato 1 scambio" : `sono stimati ${t.stimati} scambi`} su ${t.passi.length}.` : ""}</p><p class="m">${b}</p>${vai}${chi}${altre.length ? `<h3>Partite con stime</h3>${altre.map((y) => riga(y.m, y.tab)).join("")}` : ""}${r ? `<div class="carta riga rip"><i class="bollo">${icona(r.bene ? "ok" : "video")}</i><span class="f1"><b>${r.titolo}</b><small>${r.testo}</small></span></div>` : ""}${bt(vai || altre.length ? "Non ora" : "Chiudi", "chiudi+", vai || altre.length ? "largo" : "v largo")}</div>`);
}

// ---------- i pezzi della schermata ----------
const COPPIA = (c) => (c === "A" ? "a" : "b"), volti = (m, c) => `<span class="volti">${(c === "A" ? [0, 1] : [2, 3]).filter((i) => m.giocatori[i] !== NESSUNO).map((i) => avatar(gio(m.giocatori[i]))).join("")}</span>`;
// Un bottone vero per coppia: le facce, i nomi, da che parte stanno in questa clip, e la scritta che dice cosa succede a toccarlo. La stessa coppia sta sempre dalla stessa parte
const tastoCoppia = (m, c, lontani, vero = true) => { const n = nomiDi(m, c); return `<${vero ? "button" : "span"} class="cl-c ${COPPIA(c)}" ${vero ? `data-f="clVince:${c}" aria-label="Ha vinto ${e(n.join(" e "))}"` : ""}><em>${icona("su", lontani ? "p" : "p sotto")}${lontani ? "Oltre la rete" : "Davanti"}</em>${volti(m, c)}<span class="cl-nn">${n.map((x) => `<b class="troncata">${e(x)}</b>`).join("")}</span><u aria-hidden="true">${icona("ok")}</u><i class="cl-mano">${icona("mano")}</i></${vero ? "button" : "span"}>`; };
const dueLati = () => { const vic = Q.ora.g.vicini || "A"; return [vic === "A" ? "B" : "A", vic]; };
const testa = () => `<header class="cl-h"><button class="tondo" data-f="clFine" aria-label="Chiudi. Le risposte restano salvate">${icona("chiudi")}</button><span class="cl-t"><b>${Q.ora.g.aperto ? "Ultimo game" : `Game ${Q.ora.g.n} di ${Q.G.filter((g) => !g.aperto).length}`}</b><small>${Q.resta === 1 ? "1 stima rimasta" : `${Q.resta} stime rimaste`}</small></span><button class="tondo" data-f="clAnnulla" aria-label="Annulla l'ultima risposta" ${Q.fatte.length ? "" : "disabled"}>${icona("annulla")}</button></header>`;
const barre = () => `<div class="cl-g" aria-hidden="true">${Q.G.map((g) => { const n = Q.ini.get(g.n) || 0, r = n ? 1 - rimaste([g], salta) / n : 1; return `<i class="${g.n === Q.ora?.g.n ? "qui" : ""}"><s style="width:${Math.round(100 * r)}%"></s></i>`; }).join("")}</div>`;
const mouse = () => matchMedia("(hover:hover) and (pointer:fine)").matches;
const domanda = () => `<div class="cl-d"><h1>Chi ha vinto il punto?</h1><p>${Q.fatte.length === 1 ? (mouse() ? "Usa la rotella per ingrandire il video" : "Usa due dita per ingrandire il video") : Q.detto || "Guarda la fine dello scambio e scegli la coppia"}</p></div>`;
const attrezzi = () => `<div class="cl-a">${[haVideo(Q.id) ? ["clPrima", "annulla", "Inizia prima", Q.prima] : ["clPrima", "cambia", "Rivedi", false], ["clLento", "orologio", "Rallenta", lento], ["clBoh", "aiuto", "Non si vede", false], ["clNon", "chiudi", "Non è un punto", false]].map(([f, i, t, su]) => `<button data-f="${f}" class="${su ? "on" : ""}">${icona(i)}<span>${t}</span></button>`).join("")}</div>`;
const salta = (p) => !!Q?.no.has(p.t);

// ---------- le schermate ----------
export function precisi(id) {
  const m = partita(id); if (!m || !puoToccare(m)) return null;
  if (Q?.id !== id) Q = null; if (Q?.finita) return fine(m); if (!Q && (!tab(m).stimati || asciuga(m))) return niente(m);
  if (!sipuo(m)) return `<div class="clpt cl-fine"><div class="cl-fi"><h1>Domande da completare</h1><p>Per togliere le stime, indica prima chi ha vinto i game.</p></div>${bt("Rispondi alle domande", `clVai:domande-${id}`, "v g largo")}</div>`;
  if (!pronto(id) || (!Q && leggi(VISTO) !== "si")) return inizio(m);
  if (!Q) comincia(m); if (!Q.ora) return fine(m); return gioca(m);
}
function inizio(m) {
  const n = Q ? quanteClip(Q.G, salta) : circaClip(m), serve = !pronto(m.id), tutti = (m.video || []).filter((x) => x.durata), v = V.partita === m.id && V.sorgente ? tutti.filter((_, i) => !V.sorgente.parti[i]) : tutti, uno = v.length === 1;
  const passi = [["Guarda la clip", "Gli ultimi secondi dello scambio"], ["Scegli chi ha vinto", "Con il pulsante della coppia, sotto il video"], ["Le stime vengono sostituite", "Con i dati reali della partita"]];
  return `<div class="clpt cl-via"><header class="cl-h"><button class="tondo" data-f="clEsci" aria-label="Chiudi">${icona("chiudi")}</button><span class="cl-t"></span><span class="tondo finto"></span></header>
  <div class="cl-demo" aria-hidden="true"><div class="cl-v"><canvas id="cl-finta"></canvas></div><div class="cl-r">${tastoCoppia(m, "A", false, false)}${tastoCoppia(m, "B", true, false)}</div></div>
  <div class="cl-i"><h1>Togli le stime</h1><ol>${passi.map(([a, b], i) => `<li><b>${i + 1}</b><span><strong>${a}</strong><small>${b}</small></span></li>`).join("")}</ol>
  <div class="cl-pie">${serve ? `<div class="cl-file" id="cl-file"><i>${icona("video")}</i><span><strong>${v.length < tutti.length && v.length ? `Manca il video del set ${v.map((x) => tutti.indexOf(x) + 1).join(" e ")}` : "Serve il video della partita"}</strong><small>${v.length ? `${uno ? "Lo stesso" : `Gli stessi ${v.length}`} di ${quando(m.quando)}, ${uno ? durata(v[0].durata) : v.map((x) => durata(x.durata)).join(", ")}` : "Lo stesso file caricato per l'analisi"}</small></span></div>${chiedivideo(m.id, uno || !v.length ? "Scegli il video" : "Scegli i video", "clip", "v g")}<p class="cl-n">Senza il video, questi numeri restano stime</p>` : `${bt(Q ? "Continua" : "Inizia", "clVia", "v g largo", "play")}<p class="cl-n">Circa ${n} clip, ${tempo(n)}. Puoi interrompere e riprendere</p>`}</div></div></div>`;
}
const gioca = (m) => { const [lon] = dueLati(); return `<div class="clpt cl-gioca ${disegnate() ? "finte" : ""}">${testa()}${barre()}<div class="cl-v ${disegnate() ? "" : "carica"}" data-fermo><div class="cl-x">${disegnate() ? `<canvas id="cl-finta"></canvas>` : `<video id="cl-0" muted playsinline></video><video id="cl-1" muted playsinline></video>`}</div><div class="cl-car" role="status" aria-label="Caricamento della clip">${PALLINA}</div><span class="cl-b"><i id="cl-p"></i></span><button class="cl-uno" data-f="clIntero">${icona("cerca", "p")}Intero</button></div>${domanda()}<div class="cl-r">${tastoCoppia(m, "A", lon === "A")}${tastoCoppia(m, "B", lon === "B")}</div>${attrezzi()}</div>`; };
const niente = (m) => `<div class="clpt cl-fine"><div class="cl-fi"><i class="cl-ok">${icona("ok")}</i><h1>Nessuna stima</h1><p>Le statistiche di questa partita sono complete.</p></div>${bt("Vedi statistiche", `clNumeri:${m.id}`, "v g largo")}</div>`;
// I numeri che erano stime, per far vedere prima e dopo
const DUE = [["Palle break", (t, i) => t.squadre[i].qAvute / 2], ["Punti di fila", (t, i) => t.squadre[i].qSerie], ["Scambi corti", (t, i) => t.passi.filter((p) => p.fine > p.t && p.fine - p.t <= 6 && p.vince === "AB"[i]).length], ["Scambi lunghi", (t, i) => t.passi.filter((p) => p.fine - p.t > 12 && p.vince === "AB"[i]).length]];
const foto = (m) => { const t = tab(m); return DUE.map(([, f]) => [f(t, 0), f(t, 1)]); };
function fine(m) {
  const ora = foto(m), tutte = !Q.resta, io = m.giocatori.indexOf(S.mio.io), ord = io >= 2 ? [1, 0] : [0, 1], boh = Q.no.size;
  return `<div class="clpt cl-fine"><div class="cl-fi"><i class="cl-ok" ${tutte ? 'id="cl-ok"' : ""}>${icona("ok")}</i><h1>${tutte ? "Stime tolte" : Q.detti === 1 ? "1 clip salvata" : `${Q.detti} clip salvate`}</h1><p>${tutte ? `${Q.detti === 1 ? "1 clip rivista" : `${Q.detti} clip riviste`}. Le statistiche sono complete.${boh ? ` ${boh === 1 ? "1 scambio non riconoscibile è stato assegnato" : `${boh} scambi non riconoscibili sono stati assegnati`} in base al punteggio.` : ""}` : `Risposte salvate. ${quanteClip(Q.G, salta) === 1 ? "Resta 1 clip" : `Restano circa ${quanteClip(Q.G, salta)} clip`}.`}</p>
  ${tutte ? `<div class="cl-pd"><span></span>${ord.map((i) => volti(m, "AB"[i])).join("")}${DUE.map(([n], k) => `<b>${n}</b>${ord.map((i) => `<span class="n"><s>≈${Q.foto[k][i]}</s>${ora[k][i]}</span>`).join("")}`).join("")}</div>` : ""}</div>
  <div class="cl-fb">${tutte ? bt("Vedi statistiche", `clNumeri:${m.id}`, "v g largo") : bt("Continua", "clRiprendi", "v g largo", "play") + bt("Esci", "clEsci", "largo")}</div></div>`;
}

// ---------- il motore ----------
function comincia(m) {
  const G = giochi(copia(m), tab(m).passi, true); Q = { id: m.id, G, no: new Set(), via: new Set(), fatte: [], detti: 0, salvati: 0, ora: null, resta: 0, prima: false, detto: "", ini: new Map(), foto: foto(m), finita: false, vero: new Map(m.punti.map((p) => [p.t, p.finto || p.v])) };
  for (const g of G) Q.ini.set(g.n, rimaste([g])); scegli(); partenza();
}
function scegli() { Q.ora = laProssima(Q.G, salta); Q.resta = rimaste(Q.G, salta); Q.prima = false; }
// Salva senza chiamare l'arbitro: il risultato confermato resta quello
const passi = (m) => tab(m).passi, finito = (q, m) => !rimaste(q.G, (p) => q.no.has(p.t)) && (!m.fissata || tab(m).stimati > 0);
async function salva() {
  const q = Q, prima = q && partita(q.id); if (!prima || (q.fatte.length === q.salvati && !finito(q, prima))) return; q.salvati = q.fatte.length;
  const m = scritta(prima, q.G, passi, (p) => q.no.has(p.t), q.via); await salvaPartita(m); if (m.fissata) void SC.butta(m.id);
}
// Ci sono ancora scambi segnati come stima, ma nessuna clip puo' dire niente di piu' (per esempio un punto fuori dall'inquadratura): il segno si toglie da solo, senza chiedere il video
const daSolo = new Set();
export function asciuga(m) {
  if (!m || m.stato !== "pubblicata" || !sipuo(m) || daSolo.has(m.id) || !tab(m).stimati) return false; const G = giochi(copia(m), tab(m).passi, true); if (!G.length || rimaste(G)) return false;
  daSolo.add(m.id); const x = scritta(m, G, passi); void salvaPartita(x).then(() => SC.butta(x.id)).catch((y) => console.warn("clip", y)).finally(() => daSolo.delete(m.id)); return true;
}
// All'avvio: le partite rimaste con un segno che nessuno puo' togliere si sistemano da sole
export const asciugaTutte = () => mieTutte().filter((y) => y.dove === S.mio.lega && y.tab.stimati).slice(-12).filter((y) => asciuga(y.m)).length;
const lampo = (f) => { const b = $(`.cl-a [data-f="${f}"]`); if (!b) return; b.classList.add("on"); setTimeout(() => b.classList.remove("on"), 320); };
const ricorda = () => { Q.fatte.push({ G: copia(Q.G), no: new Set(Q.no), via: new Set(Q.via), detto: Q.detto }); if (Q.fatte.length > 60) { Q.fatte.shift(); Q.salvati--; } };
// Dopo ogni risposta cambia solo quello che cambia: il video resta al suo posto, cosi' la clip dopo parte subito
async function dopoRisposta(chi, tasto) {
  const era = Q.resta, g = Q.ora.g.n; scegli(); const tolte = era - Q.resta, chiuso = !rimaste(Q.G.filter((x) => x.n === g), salta); Q.detto = chiuso && Q.ora ? `Game ${g} completato` : tolte > 1 ? `${tolte} stime tolte` : tolte === 1 ? "1 stima tolta" : "Risposta salvata";
  if (chiuso) suona("success"); if (Q.fatte.length - Q.salvati >= 5) salva().catch((x) => console.warn("clip", x));
  const r = $(".cl-gioca"); if (!Q.ora || !r) { Q.finita = true; await salva().catch((x) => console.warn("clip", x)); return app.disegna(); }
  const q = Q; q.aspetta = true; (chi ? r.querySelector(`.cl-c.${COPPIA(chi)}`) : r.querySelector(`.cl-a [data-f="${tasto}"]`))?.classList.add(chi ? "presa" : "on"); await new Promise((ok) => setTimeout(ok, chi ? 420 : 320)); q.aspetta = false; if (Q !== q || !Q?.ora || !$(".cl-gioca")) return; aggiorna();
}
function aggiorna() {
  const r = $(".cl-gioca"), m = partita(Q.id), t = document.createElement("template"); if (!r || !m) return app.disegna(); t.innerHTML = gioca(m); const n = t.content.firstElementChild; r.classList.remove("vista");
  for (const s of [".cl-h", ".cl-g", ".cl-d", ".cl-r", ".cl-a"]) r.querySelector(s).replaceWith(n.querySelector(s)); app.stringi?.(r); parti(); prepara();
}

// ---------- la clip: due video che si danno il cambio, cosi' la prossima e' gia' pronta ----------
let vivo = 0, lento = false, film = null, lente = null; const zoom = { z: 1, x: 0, y: 0 };
// Se il telefono era lontano si parte gia' stretti sul campo, come nelle clip salvate
function partenza() { Object.assign(zoom, { z: 1, x: 0, y: 0 }); if (disegnate() || !haVideo(Q.id) || !V.sorgente.inizi) return; const m = partita(Q.id), l = lati(V.sorgente.inizi.map((_, i) => m.camere?.[i])); if (!l) return; const w = innerWidth, q = SC.quadro(16, 9, { su: 0, giu: 100, ...m.config?.area, sx: l[0], dx: l[1] }), b = () => $(".cl-v"); requestAnimationFrame(() => { if (!b() || q.w > 14.5) return; const z = 16 / q.w, W = b().clientWidth || w, H = b().clientHeight; Object.assign(zoom, { z, x: (-q.x / 16) * W * z, y: (-q.y / 9) * H * z }); lente?.metti(); }); }
const tratto = (p, prima) => [Math.max(p.t - 0.5, p.fine - 4.5 - (prima ? 6 : 0), 0), p.fine + 2.4], vista = () => $(".cl-gioca")?.classList.add("vista");
function metti(v, p, prima = false) { const s = !haVideo(Q.id) && SC.pronte(Q.id)?.get(p.t); if (s) { const k = `s${p.t}`; if (v.dataset.k !== k) { v.dataset.k = k; v.src = s.url; } v.dataset.da = 0; v.dataset.a = s.dura - 0.06; return true; } if (!haVideo(Q.id)) return false; const u = V.sorgente, [da, a] = tratto(p, prima), d = u.dove(da), z = u.inizi[d.i], k = `${p.t}/${+prima}`; if (!d.parte) return false; if (v.dataset.k !== k) { v.dataset.k = k; if (v.src !== d.parte.url) v.src = d.parte.url; v.currentTime = d.t; } v.dataset.da = d.t; v.dataset.a = Math.min(a - z, d.parte.durata - 0.05); return true; }
function parti() {
  if (!Q?.ora) return; const p = Q.ora.p, b = () => $("#cl-p");
  if (disegnate()) { film?.ferma(); const c = $("#cl-finta"); if (!c) return; film = finta(c, { seme: p.t, vicina: dueLati()[1], vince: Q.vero.get(p.t) || "A", avanza: (k) => { const x = b(); if (x) x.style.width = `${100 * k}%`; }, finita: vista }); film.lento(lento); return; }
  const v = [$("#cl-0"), $("#cl-1")]; if (!v[0]) return; const box = $(".cl-v"), k = haVideo(Q.id) ? `${p.t}/${+Q.prima}` : `s${p.t}`, qui = v.find((x) => x.dataset.k === k) || v.find((x) => !x.classList.contains("su")) || v[0], altro = v.find((x) => x !== qui), giro = ++vivo;
  metti(qui, p, Q.prima); const subito = qui.readyState >= 2 && !qui.seeking && Math.abs(qui.currentTime - Number(qui.dataset.da)) < 0.35; box.classList.toggle("carica", !subito);
  // il video si fa vedere quando c'e' la prima immagine vera, prima gira la pallina: mai un riquadro grigio
  const ecco = () => { if (giro === vivo) box.classList.remove("carica"); }; if (!subito) { qui.requestVideoFrameCallback ? qui.requestVideoFrameCallback(() => (qui.seeking ? qui.requestVideoFrameCallback(ecco) : ecco())) : qui.addEventListener("playing", ecco, { once: true }); setTimeout(ecco, 7000); }
  qui.classList.add("su"); altro.classList.remove("su"); altro.pause(); qui.playbackRate = lento ? 0.5 : 1; if (qui.dataset.da && Math.abs(qui.currentTime - qui.dataset.da) > 0.3) qui.currentTime = Number(qui.dataset.da); qui.play().catch(() => {});
  // la domanda si accende quando lo scambio e' finito, non prima: chi guarda ha visto tutto
  qui.ontimeupdate = () => { if (giro !== vivo) return; const da = Number(qui.dataset.da), a = Number(qui.dataset.a); if (qui.currentTime > da + 0.12 && !qui.seeking) ecco(); if (qui.currentTime >= a - 1.7) vista(); if (qui.currentTime >= a) { qui.currentTime = da; qui.play().catch(() => {}); } const x = b(); if (x) x.style.width = `${Math.max(0, Math.min(100, (100 * (qui.currentTime - da)) / (a - da)))}%`; }; qui.onended = () => { vista(); qui.currentTime = Number(qui.dataset.da); qui.play().catch(() => {}); };
}
function prepara() { if (!Q?.ora || disegnate()) return; const fuori = [$("#cl-0"), $("#cl-1")].find((x) => x && !x.classList.contains("su")), x = fuori && laProssima(Q.G, (y) => salta(y) || y === Q.ora.p); if (x) metti(fuori, x.p); }
// La prova disegnata nella pagina iniziale: la mano tocca chi ha vinto, una volta una coppia e una volta l'altra
function mostra() {
  const c = $(".cl-via #cl-finta"); if (!c) return; const box = $(".cl-demo"), n = demoT++, vince = n % 2 ? "B" : "A"; demo?.ferma(); for (const x of box.querySelectorAll(".cl-c")) x.classList.remove("presa", "tocca");
  demo = finta(c, { seme: 3 + n * 5, vicina: "A", vince, finita: () => { const b = box.querySelector(`.cl-c.${COPPIA(vince)}`); b.classList.add("tocca"); setTimeout(() => b.classList.add("presa"), 700); setTimeout(() => { if (c.isConnected) mostra(); }, 2100); } });
}
export function dopo() {
  const qui = app.dove(); if (qui.startsWith("precisi-") && !disegnate() && !SC.pronte(qui.slice(8)) && !haVideo(qui.slice(8))) SC.prendi(qui.slice(8)).then((c) => { if (c.size && app.dove() === qui) app.disegna(); }); // pagina riaperta qui
  if (!$(".cl-via")) { demo?.ferma(); demo = null; } if (!$(".cl-gioca")) { film?.ferma(); film = null; }
  if ($(".cl-via")) { mostra(); const f = $("#cl-file"); if (f) { const r = $(".cl-via"); r.ondragover = (ev) => { ev.preventDefault(); f.classList.add("sopra"); }; r.ondragleave = () => f.classList.remove("sopra"); r.ondrop = (ev) => { ev.preventDefault(); f.classList.remove("sopra"); if (ev.dataTransfer.files.length) riapriVideo(`${app.dove().slice(8)}:clip`, ev.dataTransfer.files); }; } }
  else if ($(".cl-gioca")) { lente = zoomabile($(".cl-v"), $(".cl-x"), zoom); parti(); prepara(); }
  const ok = $("#cl-ok"); if (ok && !ok.dataset.f) { ok.dataset.f = "x"; delete ok.dataset.f; const r = ok.getBoundingClientRect(); if (Q?.finita && !Q.festa) { Q.festa = true; suona("success"); tocco("HEAVY"); setTimeout(() => stelle({ x: r.left + r.width / 2, y: r.top + r.height / 2 }, 130, 18, ["#d7ee3a", "#5f8dff", "#ff8b3d"]), 250); } }
}

export const azioni = {
  stima(x) { foglioStima(x); },
  async clApri(id) { Q = null; if (asciuga(partita(id))) { app.chiudi(); app.disegna(); return app.nota("Stime tolte"); } if (!haVideo(id) && !disegnate()) await conAttesa(async () => { await SC.prendi(id); if (!pronto(id)) await apriDaSolo(id); }, "Preparazione delle clip..."); app.chiudi(); app.vai(`precisi-${id}`); }, clVai(x) { app.vai(x); },
  clVia() { scrivi(VISTO, "si"); const m = partita(app.dove().slice(8)); if (!Q) comincia(m); app.disegna(); },
  clVince(v) { if (!Q?.ora || Q.aspetta) return; tocco("MEDIUM"); ricorda(); rispondi(Q.G, Q.ora.p, v); Q.detti++; return dopoRisposta(v); },
  clBoh() { if (!Q?.ora || Q.aspetta) return; tocco(); ricorda(); Q.detti++; Q.no.add(Q.ora.p.t); return dopoRisposta(null, "clBoh"); },
  // prima palla, riscaldamento, palla passata: si toglie se il game torna lo stesso. Se no quello scambio ci vuole per forza, e si salta
  clNon() { if (!Q?.ora || Q.aspetta) return; tocco(); ricorda(); Q.detti++; const { g, p } = Q.ora, x = senza(g, p); if (x) { Q.via.add(p.t); Q.G = Q.G.map((y) => (y === g ? x : y)); } else Q.no.add(p.t); const f = dopoRisposta(null, "clNon"); if (!x) Q.detto = "Scambio necessario al punteggio, non rimosso"; return f; },
  clAnnulla() { if (Q?.aspetta) return; const x = Q?.fatte.pop(); if (!x) return; tocco(); Q.G = x.G; Q.no = x.no; Q.via = x.via; Q.detto = ""; Q.detti = Math.max(0, Q.detti - 1); Q.salvati = -1; scegli(); aggiorna(); },
  clPrima() { if (!Q || Q.aspetta) return; if (!haVideo(Q.id) || disegnate()) lampo("clPrima"); if (disegnate()) return film?.daCapo(); if (!haVideo(Q.id)) { const v = $(".cl-v video.su"); if (v) { v.currentTime = 0; v.play().catch(() => {}); } return; } Q.prima = !Q.prima; aggiorna(); }, clLento() { if (Q?.aspetta) return; lento = !lento; aggiorna(); }, clIntero() { lente?.intero(); },
  async clFine() { if (!Q) return azioni.clEsci(); await salva(); if (!Q.fatte.length) return azioni.clEsci(); Q.finita = true; app.disegna(); },
  clRiprendi() { Q.finita = false; scegli(); app.disegna(); },
  async clEsci() { const id = Q?.id || app.dove().slice(8); await salva(); Q = null; const m = partita(id); app.vai(m?.stato === "domande" ? `domande-${id}` : `partita-${id}`); },
  async clNumeri(id) { await salva(); Q = null; app.vai(`partita-${id}`); app.scheda("numeri"); app.disegna(); },
};
export const viaClip = () => { if (Q) { salva().catch(() => {}); Q = null; } };
// Col computer si risponde anche dalla tastiera
globalThis.document?.addEventListener?.("keydown", (ev) => {
  if (!Q?.ora || !$(".cl-gioca") || ev.ctrlKey || ev.metaKey || $("#sopra")?.firstChild) return; const [lon, vic] = dueLati(), f = { ArrowLeft: () => azioni.clVince("A"), ArrowRight: () => azioni.clVince("B"), ArrowUp: () => azioni.clVince(lon), ArrowDown: () => azioni.clVince(vic), " ": () => azioni.clPrima(), Backspace: () => azioni.clAnnulla() }[ev.key]; if (!f) return; ev.preventDefault(); f();
});
