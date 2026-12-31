// Quello che cambia quando l'app e' installata: schermo acceso, vibrazione, condivisione, avvisi del telefono, installazione.
import { leggi, scrivi } from "./ricordo.js";
const cap = globalThis.Capacitor;
export const guscio = !!cap?.isNativePlatform?.();
export const chiedi = (p, m, o = {}) => (guscio ? cap.nativePromise(p, m, o) : Promise.reject(new Error("web")));
export const daSchermata = () => guscio || matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
export const iphone = () => /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
export const android = () => /Android/.test(navigator.userAgent);

let sveglia = null;
export async function acceso(si) {
  if (guscio) return chiedi("KeepAwake", si ? "keepAwake" : "allowSleep").catch(() => {});
  try { if (si) sveglia = await navigator.wakeLock?.request("screen"); else { await sveglia?.release(); sveglia = null; } } catch {}
}
// tornando sull'app lo schermo acceso va richiesto di nuovo
globalThis.document?.addEventListener?.("visibilitychange", () => { if (!document.hidden && sveglia) acceso(true); });
let vib = leggi("padel-vibra") !== "no"; export const riprendiVibra = () => { vib = leggi("padel-vibra") !== "no"; };
export const vibra = () => vib; export function scegliVibra(si) { vib = si; return scrivi("padel-vibra", si ? "si" : "no"); }
export const tocco = (forza = "LIGHT") => { if (!vib) return; if (guscio) chiedi("Haptics", "impact", { style: forza }).catch(() => {}); else navigator.vibrate?.(8); };
// true = condiviso o annullato da chi guarda, false = qui non si puo', si copia
export async function condividi(testo, url) {
  if (guscio) return chiedi("Share", "share", { title: "PitchEye Padel", text: testo, url }).then(() => true, (e) => /cancel/i.test(e?.message || ""));
  if (!navigator.share) return false;
  return navigator.share({ title: "PitchEye Padel", text: testo, url }).then(() => true, (e) => e?.name === "AbortError");
}
export const permessoAvvisi = () => chiedi("LocalNotifications", "requestPermissions").catch(() => {});
// L'app si vede o e' dietro? Da dietro la pagina crede di essere ancora davanti, quindi lo dice il telefono
let davanti = true; if (guscio) try { cap.addListener("App", "appStateChange", (x) => { davanti = x.isActive; }); } catch {}
// Il lavoro in sottofondo: su Android l'app installata va avanti anche da dietro, con l'avanzamento nella tendina
export const sfondo = guscio && !!cap.isPluginAvailable?.("Sottofondo");
let acceso_ = "", ultima = 0;
export function lavoroSfondo(titolo, testo = "", perc = -1) {
  if (!sfondo) return; const k = `${titolo}|${testo}|${perc}`; if (k === acceso_ || (acceso_ && Date.now() - ultima < 900 && perc >= 0 && perc < 100 && acceso_.startsWith(titolo))) return;
  ultima = Date.now(); chiedi("Sottofondo", acceso_ ? "avanza" : "inizia", { titolo, testo, perc: Math.round(perc) }).catch(() => {}); acceso_ = k;
}
export function fineSfondo() { if (!sfondo || !acceso_) return; acceso_ = ""; chiedi("Sottofondo", "finisci").catch(() => {}); }
export function avvisoTelefono(titolo, testo) { if (guscio && (document.hidden || !davanti)) chiedi("LocalNotifications", "schedule", { notifications: [{ id: Date.now() % 2147483647, title: titolo, body: testo, smallIcon: "ic_stat_palla", iconColor: "#8fae0a" }] }).catch(() => {}); }

// Android proporrebbe la pagina web: l'app da scaricare e' un'altra, quindi il suggerimento si spegne
globalThis.addEventListener?.("beforeinstallprompt", (e) => e.preventDefault());

// Il marchio di Base44 sta fisso in basso: quando c'e' la pagina gli fa posto
if (globalThis.MutationObserver && !guscio) { const guarda = () => { const m = document.getElementById("base44-edit-badge"); document.documentElement.classList.toggle("con-base44", !!m && getComputedStyle(m).display !== "none"); }; new MutationObserver(guarda).observe(document.body, { childList: true }); guarda(); }

// Un invito toccato su WhatsApp apre l'app installata nel punto giusto. Anche chi torna da Google passa da qui
let daLink = null, primo = null; export const ascoltaLink = (f) => { daLink = f; if (primo) { const u = primo; primo = null; f(u); } };
if (guscio) {
  const va = (u) => { try { if (daLink?.(u)) return; const h = new URL(u).hash; if (h) location.hash = h; } catch {} };
  chiedi("App", "getLaunchUrl").then((x) => { if (x?.url && sessionStorage.getItem("padel-link") !== x.url) { sessionStorage.setItem("padel-link", x.url); if (!daLink) primo = x.url; va(x.url); } }, () => {});
  try { cap.addListener("App", "appUrlOpen", (x) => va(x.url)); } catch {}
}

// Le scritte della barra in alto: scure sul chiaro, chiare sullo scuro
let scura = null;
export const barraScura = (si) => { if (!guscio || scura === si) return; scura = si; chiedi("SystemBars", "setStyle", { style: si ? "DARK" : "LIGHT", bar: "StatusBar" }).catch(() => {}); };
// Il tasto indietro: prima chiude il foglio aperto, poi torna alla schermata prima, dalla casa esce
export const tastoIndietro = (chiude, inCasa) => { if (guscio) try { cap.addListener("App", "backButton", ({ canGoBack }) => { if (chiude()) return; if (inCasa() || !canGoBack) chiedi("App", "minimizeApp").catch(() => {}); else history.back(); }); } catch {} };
// L'apertura si sente anche in mano: colpi legati ai momenti dell'animazione, gli stessi di PitchEye. Partono dal tempo vero, cosi' restano a tempo anche se l'app si sveglia in ritardo
export function vibraApertura() {
  const a = globalThis.document?.getElementById("ap"); if (!a || !guscio || !vib) return; const ora = Number(a.getAnimations()[0]?.currentTime ?? 0);
  for (const [t, forza] of [[60, "LIGHT"], [240, "LIGHT"], [380, "LIGHT"], [575, "MEDIUM"], [700, "LIGHT"], [996, "LIGHT"], [1200, "HEAVY"], [1330, "MEDIUM"], [1450, "LIGHT"], [1560, "MEDIUM"]]) if (t >= ora) setTimeout(() => { if (document.documentElement.getAttribute("data-apre") === "") tocco(forza); }, t - ora);
}
