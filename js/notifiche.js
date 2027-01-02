// Le notifiche sul telefono, un interruttore solo: nel browser e sull'iPhone passano dal browser, nell'app Android da Firebase
import { leggi, scrivi } from "./ricordo.js";
import { chiama, conServer } from "./store.js";
import { guscio, chiedi, daSchermata, iphone, tocco } from "./telefono.js";
import { daSolo } from "./dati.js";
import { bt, icona } from "./ui.js";

let app; export const collega = (a) => { app = a; };
const SEGNO = "padel-push", cap = globalThis.Capacitor, plugin = () => !!cap?.isPluginAvailable?.("PushNotifications");
let nativo = ""; // il permesso dell'app Android si chiede al telefono, non si legge subito
// casa = iPhone con Safari: arrivano solo mettendo l'app nella schermata Home
export function stato() {
  if (!conServer) return "no"; const accese = !!leggi(SEGNO);
  if (guscio) return !plugin() ? "vecchia" : nativo === "denied" ? "bloccate" : accese ? "accese" : "spente";
  if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) return iphone() && !daSchermata() ? "casa" : "no";
  return Notification.permission === "denied" ? "bloccate" : Notification.permission === "granted" && accese ? "accese" : "spente";
}
export const TESTO = { accese: "Attive anche ad app chiusa", spente: "Per partite, proposte e analisi", bloccate: "Bloccate. Attivale dalle impostazioni del telefono", casa: "Per riceverle, aggiungi l'app alla schermata Home", vecchia: "Disponibili con la prossima versione dell'app", no: "Non disponibili su questo browser" };

const da64 = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
async function iscrizione(nuova) {
  const reg = await navigator.serviceWorker.ready; let s = await reg.pushManager.getSubscription();
  if (!s && !nuova) return null;
  if (!s) { const { pubblica } = await chiama("telefono"); if (!pubblica) throw { message: "Notifiche non ancora disponibili" }; s = await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: da64(pubblica) }); }
  const j = s.toJSON(); return { tipo: "web", indirizzo: j.endpoint, p256dh: j.keys.p256dh, auth: j.keys.auth };
}
const gettone = () => new Promise((ok) => { const t = setTimeout(() => ok(null), 10000), fine = (v) => { clearTimeout(t); ok(v); }; try { cap.addListener("PushNotifications", "registration", (x) => fine(x.value)); cap.addListener("PushNotifications", "registrationError", () => fine(null)); chiedi("PushNotifications", "register").catch(() => fine(null)); } catch { fine(null); } });
async function accendi() {
  if (guscio) { const r = await chiedi("PushNotifications", "requestPermissions"); nativo = r?.receive; if (nativo !== "granted") return false; const t = await gettone(); if (!t) throw { message: "Attivazione non riuscita. Riprova" }; await chiama("telefono", { acceso: { tipo: "fcm", indirizzo: t }, prova: true }); scrivi(SEGNO, t); return true; }
  if ((await Notification.requestPermission()) !== "granted") return false;
  const t = await iscrizione(true); await chiama("telefono", { acceso: t, prova: true }); scrivi(SEGNO, t.indirizzo); return true;
}
export async function spegni() { const v = leggi(SEGNO); scrivi(SEGNO, null); if (!guscio) await navigator.serviceWorker.ready.then((r) => r.pushManager.getSubscription()).then((s) => s?.unsubscribe()).catch(() => {}); else chiedi("PushNotifications", "unregister").catch(() => {}); if (v) await chiama("telefono", { spento: v }).catch(() => {}); }
// All'avvio: se il telefono ha cambiato indirizzo, il server deve saperlo
export async function rinfresca() {
  if (!guscio && "serviceWorker" in navigator) navigator.serviceWorker.addEventListener("message", (x) => { if (typeof x.data?.vai === "string") location.hash = x.data.vai; });
  if (guscio && plugin()) { cap.addListener("PushNotifications", "pushNotificationActionPerformed", (x) => { const v = x?.notification?.data?.va; if (v) location.hash = v; }); nativo = (await chiedi("PushNotifications", "checkPermissions").catch(() => null))?.receive || ""; }
  if (stato() !== "accese") return; const v = leggi(SEGNO);
  try { const t = guscio ? { tipo: "fcm", indirizzo: await gettone() } : await iscrizione(true); if (!t?.indirizzo) return; if (t.indirizzo !== v) { await chiama("telefono", { acceso: t, spento: v }); scrivi(SEGNO, t.indirizzo); } else await chiama("telefono", { acceso: t }); } catch {}
}
// L'interruttore delle impostazioni
export const riga = () => { const s = stato(), si = s === "accese", puo = si || s === "spente"; return `<button class="im-r" ${puo ? `role="switch" aria-checked="${si}" data-f="noLeva"` : "disabled"}><i class="q" style="--q:#e5412d">${icona("campana")}</i><span class="f1"><b>Notifiche sul telefono</b><small class="lunga">${TESTO[s]}</small></span>${puo ? `<i class="leva" aria-hidden="true"></i>` : ""}</button>`; };
// Una volta, nella home di chi gioca in gruppo
export function invito() {
  if (stato() !== "spente" || daSolo() || leggi("padel-push-no")) return "";
  return `<section class="carta riga no-i"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2)">${icona("campana")}</i><span class="f1"><b>Notifiche</b><small>Partite, proposte e analisi</small></span><button class="bt s v" data-f="noAccendi">Attiva</button><button class="no-x" data-f="noDopo" aria-label="Chiudi">${icona("chiudi", "p")}</button></section>`;
}
const prova = async (f) => { try { return await f(); } catch (x) { app.nota(x?.message && !/[A-Z][a-z]+Error/.test(x.name || "") ? x.message : "Attivazione non riuscita. Riprova"); return false; } };
export const azioni = {
  async noAccendi() { tocco(); const ok = await prova(accendi); if (ok) app.nota("Notifiche attivate"); else if (stato() === "bloccate") app.nota("Notifiche bloccate dalle impostazioni del telefono"); const q = document.querySelector(".no-t"); if (q) q.innerHTML = riga(); app.disegna(); return ok; },
  async noLeva() { if (stato() === "accese") { await spegni(); app.nota("Notifiche disattivate"); } else await azioni.noAccendi(); const q = document.querySelector(".no-t"); if (q) q.innerHTML = riga(); app.disegna(); },
  noDopo() { scrivi("padel-push-no", String(Date.now())); app.disegna(); },
};
// Mentre l'analisi e' in fila: si puo' chiudere l'app
export const aspettando = () => { return stato() === "spente" ? bt("Attiva la notifica di fine analisi", "noAccendi", "largo", "campana") : ""; };
