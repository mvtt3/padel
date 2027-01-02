// Il video che arriva dalla galleria. Si segna a che punto si e': se l'app si chiude a meta', la volta dopo lo si sa e lo si dice.
// Su iPhone un video lungo preso dalla galleria viene prima convertito dal telefono: ci mette tanto, serve spazio, e se si ferma non avvisa nessuno. Da File invece arriva subito com'e'
import { iphone } from "./telefono.js";
import { leggi, scrivi } from "./ricordo.js";
import { icona, bt } from "./ui.js";
import { S } from "./dati.js";
const K = "padel-video", ORE = 3 * 36e5; let ora = null, letto;
export function segnaVideo(passo, altro = {}) { ora = { ...(passo === "scelgo" ? {} : ora), ...altro, passo, alle: Date.now() }; letto = null; scrivi(K, JSON.stringify(ora)); const x = ora; if (passo === "errore" || (passo === "vuoto" && x.sec > 25 && iphone())) racconta(x).then((si) => { if (si) { x.detto = true; if (ora === x) scrivi(K, JSON.stringify(x)); } }); }
// Quello che era rimasto a meta' prima che l'app ripartisse
const rimasto = () => { if (letto === undefined) { try { letto = JSON.parse(leggi(K) || "null"); } catch { letto = null; } } return letto; };
export const interrotto = () => { const x = rimasto(); return !ora && x && ["apro", "guardo"].includes(x.passo) && Date.now() - x.alle < ORE ? x : null; };
// Se un video si ferma ce lo dice il telefono, senza che nessuno debba scriverci: a che punto, quanto pesa il file, che telefono e'
export async function racconta(x) { if (!S.store?.inciampo) return false; try { await S.store.inciampo({ ...x, tel: /\(([^)]*)\)/.exec(navigator.userAgent)?.[1] || "", v: document.querySelector('meta[name="versione"]')?.content || "" }); return true; } catch { return false; } }
export async function raccontaRimasto() { const x = rimasto(); if (ora || !x || x.detto || !["apro", "guardo", "errore"].includes(x.passo) || Date.now() - x.alle > 3 * 864e5) return; if (await racconta({ ...x, err: x.err || "app chiusa" }) && !ora) { x.detto = true; scrivi(K, JSON.stringify(x)); } }
// Una riga per chi ci scrive che il video non va: niente che riguardi le persone, solo com'e' il file e dove si e' fermato
export const rigaVideo = () => { const x = ora || rimasto(); if (!x) return ""; return `Ultimo video: ${x.passo}${x.sec != null ? ` dopo ${x.sec} s` : ""}${x.mb ? `, ${x.mb} MB` : ""}${x.min ? `, ${x.min} min` : ""}${x.w ? `, ${x.w}x${x.h}` : ""}${x.come ? `, ${x.come}` : ""}${x.err ? `, ${x.err}` : ""}`; };
export const cartaInterrotto = () => (interrotto() ? `<div class="carta riga">${icona("attento")}<p class="f1">L'app si è chiusa durante l'apertura del video. ${iphone() ? "Scegli il video da File." : "Riprova tenendo l'app aperta."}</p></div>` : "");
export const rigaIphone = () => (iphone() ? `<button class="carta riga porta" data-f="aiutoIphone"><i class="bollo">${icona("telefono")}</i><span class="f1"><b>Il video non si apre?</b><small>Su iPhone usa l'app File</small></span>${icona("avanti", "p")}</button>` : "");
export const foglioIphone = (fermato = false) => `<div class="riga tra"><h2>${fermato ? "Video non ricevuto" : "Il video non si apre?"}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><p>Dalla galleria, l'iPhone converte il video prima di aprirlo. Con i video lunghi l'operazione può interrompersi. Da File il video si apre subito.</p><ol class="passi-inst">${["In <b>Foto</b> apri il video, tocca <b>Condividi</b> e poi <b>Salva su File</b>", "Torna qui e tocca <b>Scegli il video</b>, poi <b>Scegli file</b>", "Seleziona il video salvato"].map((x) => `<li><span>${x}</span></li>`).join("")}</ol><p class="m">Per evitare la conversione nelle prossime partite, attiva Impostazioni, Fotocamera, Formati, Più compatibile.</p>${bt("Chiudi", "chiudi", "largo")}`;
