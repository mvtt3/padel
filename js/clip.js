// Punto per punto: poche clip corte, si tocca chi ha vinto lo scambio e gli altri vengono da soli. La percentuale in alto e' quella vera, misurata su partite col risultato scritto
import { giochi, prossima, precisione, quante, rispondi } from "./precisi.js";
import { V, haVideo, rigiudica } from "./motore.js";
import { S, partita, puoToccare, gio, nomiDi, tab, mappaDi, NESSUNO } from "./dati.js";
import { chiedivideo } from "./carica.js";
import { tocco } from "./telefono.js";
import { ripresa } from "./ripresa.js";
import { e, bt, icona, intesta, avatar, durata } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const $ = (id) => document.getElementById(id), META = 0.95, SEC = 6;
let Q = null;
// Il conto da solo e' un po' ottimista, perche' ogni tanto in un game manca uno scambio o ce n'e' uno di troppo. Misurato su 8 set col giro vero dell'app: 80 vale 77, 91 vale 88, 95 vale 93, 99 vale 97
const perc = (x) => Math.min(100, Math.round(100 * x * 0.97));
const salvo = (m) => { try { return giochi(m, tab(m).passi); } catch { return []; } };
// La scheda che invita: quanti ne sono giusti adesso e quante clip servono
export function invito(m) {
  if (!puoToccare(m) || m.punti.some((p) => p.dubbio) || !m.punti.some((p) => p.w)) return ""; const G = salvo(m), ora = precisione(G); if (!G.length || ora >= 0.985) return ""; const n = quante(G, ora < META - 0.01 ? META : 0.99); if (!n) return "";
  return `<button class="tic blu cl-inv" data-f="clApri:${m.id}"><span class="riga">${anello(ora)}<span class="f1"><h2>Punto per punto</h2><small>${n} clip, ${n * SEC < 90 ? "1 minuto" : `${Math.round((n * SEC) / 60)} minuti`}, poi ≈${ora < META - 0.01 ? "90%" : "97%"}</small></span>${icona("avanti")}</span></button>`;
}
const anello = (x, g = "") => `<span class="cl-an ${g}" style="--v:${perc(x)}"><b class="n">${perc(x)}<i>%</i></b></span>`;
const coppia = (m, c, dove) => `<button class="cl-c ${c === "A" ? "a" : "b"}" data-f="clVince:${c}"><span class="volti">${(c === "A" ? [0, 1] : [2, 3]).filter((i) => m.giocatori[i] !== NESSUNO).map((i) => avatar(gio(m.giocatori[i]))).join("")}</span><span class="f1"><b class="troncata">${nomiDi(m, c).map(e).join(" e ")}</b><small>${dove}</small></span></button>`;
export function precisi(id) {
  const m = partita(id); if (!m || !puoToccare(m)) return null;
  if (!haVideo(id)) return intesta("Punto per punto", `partita-${id}`) + `<main><section class="carta vuoto">${icona("video")}<p>Per rivedere gli scambi mi serve il video.</p></section>${chiedivideo(id)}</main>`;
  if (Q?.id !== id) { const G = salvo(m); Q = { id, G, no: new Set(), detti: new Map(), salvati: 0, ora: null, parte: precisione(G), meta: precisione(G) < META - 0.01 ? META : 1.01, n: quante(G, precisione(G) < META - 0.01 ? META : 0.99) }; }
  scegli(); const x = precisione(Q.G), p = Q.ora?.p, g = p && Q.G.find((y) => y.punti.includes(p));
  if (!p) return `<div class="clpt cl-fine"><div>${anello(x, "gran")}<h1>${x >= 0.985 ? "Punti sistemati" : "Molto meglio"}</h1><p>${Q.detti.size ? `Sei partito dal ${perc(Q.parte)}%. Hai visto ${Q.detti.size} clip, il resto è venuto da sé.` : "Qui non c'è altro da rivedere."}</p></div><div class="pila">${bt("Fatto", "clFine", "g largo", "ok")}${prossima(Q.G, (y) => Q.no.has(y.t)) ? bt("Continua ancora", "clAncora", "largo") : ""}</div></div>`;
  const vic = g.vicini || "A", lon = vic === "A" ? "B" : "A", fatte = Q.detti.size + Q.no.size;
  return `<div class="clpt"><header class="riga tra"><button class="tondo" data-f="clFine" aria-label="Chiudi">${icona("chiudi")}</button><span class="cl-t"><b>Chi ha vinto lo scambio?</b><small>Game ${g.n}, scambio ${g.punti.indexOf(p) + 1} di ${g.punti.length}</small></span>${anello(x)}</header>
  <div class="cl-v"><video id="cl-0" muted playsinline></video><video id="cl-1" muted playsinline></video><span class="cl-b"><i id="cl-p"></i></span></div>
  <div class="cl-s">${coppia(m, lon, "Oltre la rete")}${coppia(m, vic, "Vicini al telefono")}<div class="riga"><button class="chip f1" data-f="clPrima">Da prima</button><button class="chip f1" data-f="clLento" id="cl-l">Rallenta</button><button class="chip f1" data-f="clBoh">Non si capisce</button></div><span class="cl-q"><i style="width:${Math.round((100 * fatte) / Math.max(1, fatte + quante(Q.G, Math.min(Q.meta, 0.99))))}%"></i></span></div></div>`;
}
function scegli() { const x = precisione(Q.G); if (Q.ora && !Q.ora.p.certo && !Q.no.has(Q.ora.p.t)) return; Q.ora = x >= Q.meta ? null : prossima(Q.G, (y) => Q.no.has(y.t)); }
// ---------- la clip: due video che si danno il cambio, cosi' la prossima e' gia' pronta ----------
let vivo = 0, lento = false;
const tratto = (p, prima = 0) => [Math.max(p.t - 0.5, p.fine - 4.5 - prima, 0), p.fine + 2.4];
function metti(v, p, prima = 0) { const u = V.sorgente, [da, a] = tratto(p, prima), d = u.dove(da), z = u.inizi[d.i]; if (!d.parte) return false; if (v.dataset.k !== `${p.t}/${prima}`) { v.dataset.k = `${p.t}/${prima}`; if (v.src !== d.parte.url) v.src = d.parte.url; v.currentTime = d.t; } v.dataset.da = d.t; v.dataset.a = Math.min(a - z, d.parte.durata - 0.05); return true; }
export function dopo() {
  const v = [$("cl-0"), $("cl-1")]; if (!v[0] || !Q?.ora || !V.sorgente) return; const p = Q.ora.p, qui = v.find((x) => x.dataset.k === `${p.t}/${Q.prima || 0}`) || v[0], altro = v.find((x) => x !== qui), giro = ++vivo;
  metti(qui, p, Q.prima || 0); qui.classList.add("su"); altro.classList.remove("su"); altro.pause(); qui.playbackRate = lento ? 0.5 : 1; $("cl-l")?.classList.toggle("on", lento); qui.play().catch(() => {});
  qui.ontimeupdate = () => { if (giro !== vivo) return; const da = Number(qui.dataset.da), a = Number(qui.dataset.a); if (qui.currentTime >= a) { qui.currentTime = da; qui.play().catch(() => {}); } const b = $("cl-p"); if (b) b.style.width = `${Math.max(0, Math.min(100, (100 * (qui.currentTime - da)) / (a - da)))}%`; }; qui.onended = () => { qui.currentTime = Number(qui.dataset.da); qui.play().catch(() => {}); }; qui.onclick = () => (qui.paused ? qui.play().catch(() => {}) : qui.pause());
}
// Si cambia solo quello che cambia: i due video restano al loro posto
function avanti() {
  Q.prima = 0; const da = precisione(Q.G); scegli(); const r = document.querySelector(".clpt"); if (!Q.ora || !r) return app.disegna();
  const t = document.createElement("template"); t.innerHTML = precisi(Q.id); const n = t.content.firstElementChild; r.querySelector("header").replaceWith(n.querySelector("header")); r.querySelector(".cl-s").replaceWith(n.querySelector(".cl-s")); dopo(); prepara(); return da;
}
function prepara() { if (!Q?.ora) return; const fuori = [$("cl-0"), $("cl-1")].find((x) => x && !x.classList.contains("su")); if (!fuori) return; const x = prossima(Q.G, (y) => Q.no.has(y.t) || y === Q.ora.p); if (x) metti(fuori, x.p); }
async function salva() { if (!Q || Q.detti.size === Q.salvati) return; const q = Q, m = structuredClone(partita(q.id)); if (!m) return; q.salvati = q.detti.size; for (const [t, v] of q.detti) { const p = m.punti.find((x) => x.t === t); if (p) { p.v = p.certo = v; delete p.dubbio; delete p.stima; } } await rigiudica(m); }
// Perche' un numero ha scritto "stima", e cosa fare per renderlo preciso
const PERCHE = { scambi: ["Dipende da chi ha vinto ogni scambio, e dal video non sempre si capisce.", "Punti, game, servizio e break invece sono contati."], maglie: ["I due compagni hanno la maglia uguale: potrei averli scambiati.", "La prossima volta mettete maglie diverse e il numero è sicuro."], metri: ["Guardo dove sei una volta al secondo e unisco le posizioni.", "Gli scatti brevi possono sfuggire."] };
function foglioStima(x) {
  const [k, id] = x.split(":"), [a, b] = PERCHE[k] || PERCHE.scambi, m = id && partita(id), t = m && k === "scambi" ? tab(m) : null, r = t && ripresa(m, mappaDi(m, t)), come = k !== "scambi" ? "" : m ? `${invito(m)}${r ? `<div class="carta riga rip"><i class="bollo">${icona(r.bene ? "ok" : "video")}</i><span class="f1"><b>${r.titolo}</b><small>${r.testo}</small></span></div>` : ""}` : `<p class="m">Apri una partita e fai Punto per punto: più clip rivedi, più il numero è preciso.</p>`;
  app.foglio(`<div class="pila fo-st"><span class="sti gran"><i class="ci">≈</i> stima</span><h2>Perché è una stima?</h2><p>${a}${t?.stimati ? ` Qui ${t.stimati === 1 ? "è stimato 1 scambio" : `sono stimati ${t.stimati} scambi`} su ${t.passi.length}.` : ""}</p><p class="m">${b}</p>${come}${bt("Ho capito", "chiudi+", come && m ? "largo" : "v largo")}</div>`);
}
export const azioni = {
  stima(x) { foglioStima(x); },
  clApri(id) { Q = null; app.chiudi(); app.vai(`precisi-${id}`); },
  clVince(v) { if (!Q?.ora) return; tocco("MEDIUM"); const p = Q.ora.p; rispondi(Q.G, p, v); Q.detti.set(p.t, v); avanti(); if (Q.detti.size - Q.salvati >= 5) salva().catch((x) => console.warn("clip", x)); },
  clBoh() { if (!Q?.ora) return; Q.no.add(Q.ora.p.t); avanti(); }, clAncora() { Q.meta = 1.01; app.disegna(); },
  clPrima() { Q.prima = Q.prima ? 0 : 5; dopo(); }, clLento() { lento = !lento; dopo(); },
  async clFine() { const id = Q?.id || app.dove().slice(8); await salva(); Q = null; const m = partita(id); app.vai(m.stato === "domande" ? `domande-${id}` : `partita-${id}`); app.disegna(); },
};
export const viaClip = () => { if (Q) { salva().catch(() => {}); Q = null; } };
