// Entrare con Google o con Apple, come su PitchEye. Si va da loro, si sceglie il conto e si torna qui con un foglietto firmato: lo controlla il server.
// A noi arriva solo un codice che riconosce la persona: niente email, niente nome, niente contatti. Chi non vuole un conto gioca lo stesso.
import { casa, conServer } from "./store.js";
import { guscio } from "./telefono.js";
import { leggi } from "./ricordo.js";
import { S, io, cambiato } from "./dati.js";
import { e, bt, icona } from "./ui.js";
import { marchio } from "./skin.js";
let app; export const collega = (a) => { app = a; };
export const NOMI = { apple: "Apple", google: "Google" };
export const attivi = () => (conServer ? Object.keys(NOMI).filter((k) => S.store?.accessi?.[k]) : []);
export const legati = () => S.store?.legati || [];
const PACCHETTO = "online.pitcheye.padel";

// ---------- il ritorno ----------
// Il foglietto sta nell'indirizzo: si prende e si toglie subito, cosi' non resta nella cronologia
const pesca = (t) => { const p = new URLSearchParams(t), foglio = p.get("id_token") || p.get("ga"), stato = p.get("state") || p.get("gs") || ""; return foglio || p.get("error") ? { foglio, con: stato.split(".")[0], dove: stato.split(".")[1], errore: p.get("error") } : null; };
export const ritorno = (() => {
  const l = globalThis.location; if (!l) return null; const x = pesca(l.hash.replace(/^#/, "")) || pesca(l.search); if (!x) return null;
  history.replaceState(null, "", l.pathname + "#home"); return NOMI[x.con] ? x : null;
})();
// L'app Android apre Google nel browser vero, perche' dentro le app Google non lo permette: il browser la riapre con questo tasto
export const perApp = () => (ritorno?.dove === "app" && !guscio ? `<div class="ben ben-ok"><div class="basso"><span class="marchio">${marchio}PitchEye Padel</span><h2>${ritorno.foglio ? "Accesso riuscito" : "Accesso annullato"}</h2><p>${ritorno.foglio ? "Torna nell'app per completare l'accesso." : "Per accedere, torna nell'app e riprova."}</p><a class="bt v largo" href="intent://${new URL(casa).host}${new URL(casa).pathname}?${ritorno.foglio ? `ga=${encodeURIComponent(ritorno.foglio)}` : "error=no"}&amp;gs=${ritorno.con}#Intent;scheme=https;package=${PACCHETTO};end">Torna nell'app</a></div></div>` : "");
export const daLink = (u) => { const x = pesca(new URL(u).search); if (!x || !NOMI[x.con]) return false; finisci(x).catch(() => {}); return true; };

// ---------- andare ----------
// Il numero che lega il foglietto a questo telefono: un foglietto chiesto da un altro qui non vale
async function numero() { const k = JSON.parse(leggi("padel-chiave")), b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`padel:accesso:${k}`)); return [...new Uint8Array(b)].slice(0, 14).map((x) => x.toString(16).padStart(2, "0")).join(""); }
export async function indirizzo(con) {
  const p = { client_id: S.store.accessi[con], redirect_uri: casa, nonce: await numero(), state: `${con}.${guscio ? "app" : "web"}` };
  return con === "google" ? `https://accounts.google.com/o/oauth2/v2/auth?${new URLSearchParams({ ...p, response_type: "id_token", scope: "openid", prompt: "select_account" })}` : `https://appleid.apple.com/auth/authorize?${new URLSearchParams({ ...p, response_type: "code id_token", response_mode: "fragment" }).toString().replace(/\+/g, "%20")}`;
}

// ---------- tornati ----------
export async function finisci(x = ritorno, unisci = false) {
  if (!x?.con) return; if (!x.foglio) return app.nota(x.errore === "access_denied" || x.errore === "user_cancelled_authorize" || x.errore === "no" ? "Accesso annullato" : `${NOMI[x.con]} non risponde. Riprova tra poco`);
  let r; try { r = await S.store.accedi(x.con, x.foglio, unisci); } catch (y) { return app.nota(y?.message || "Accesso non riuscito. Riprova tra poco"); }
  if (r.esito === "scegli") { sospeso = x; return app.foglio(`<h2>Account già collegato</h2><p>Questo account ${NOMI[x.con]} è collegato al giocatore <b>${e(r.la || "di un altro telefono")}</b>. Su questo telefono giochi come <b>${e(r.qui)}</b>.</p><p class="m">Se cambi giocatore, le leghe di questo telefono restano tue.</p><div class="riga">${bt(`Resta ${e(r.qui)}`, "chiudi", "f1")}${bt(`Passa a ${e(r.la || "quello")}`, "accUnisci", "v f1")}</div>`); }
  if (r.mio) S.mio = r.mio; cambiato(); app.chiudi(); app.vai("home"); app.disegna();
  app.nota(r.esito === "entrato" ? (io() ? `Ciao ${io().nome}` : "Accesso riuscito") : `Collegato con ${NOMI[x.con]}`);
}
let sospeso = null;

// ---------- come si vede ----------
const SEGNI = { google: '<path fill="currentColor" stroke="none" d="M12 2a9.96 9.96 0 0 1 6.29 2.226a1 1 0 0 1 .04 1.52l-1.51 1.362a1 1 0 0 1 -1.265 .06a6 6 0 1 0 2.103 6.836l.001 -.004h-3.66a1 1 0 0 1 -.992 -.883l-.007 -.117v-2a1 1 0 0 1 1 -1h6.945a1 1 0 0 1 .994 .89c.04 .367 .061 .737 .061 1.11c0 5.523 -4.477 10 -10 10s-10 -4.477 -10 -10s4.477 -10 10 -10z"/>', apple: '<path fill="currentColor" stroke="none" d="M15.079 5.999l.239 .012c1.43 .097 3.434 1.013 4.508 2.586a1 1 0 0 1 -.344 1.44c-.05 .028 -.372 .158 -.497 .217a4.15 4.15 0 0 0 -.722 .431c-.614 .461 -.948 1.009 -.942 1.694c.01 .885 .339 1.454 .907 1.846c.208 .143 .436 .253 .666 .33c.126 .043 .426 .116 .444 .122a1 1 0 0 1 .662 .942c0 2.621 -3.04 6.381 -5.286 6.381c-.79 0 -1.272 -.091 -1.983 -.315l-.098 -.031c-.463 -.146 -.702 -.192 -1.133 -.192c-.52 0 -.863 .06 -1.518 .237l-.197 .053c-.575 .153 -.964 .226 -1.5 .248c-2.749 0 -5.285 -5.093 -5.285 -9.072c0 -3.87 1.786 -6.92 5.286 -6.92c.297 0 .598 .045 .909 .128c.403 .107 .774 .26 1.296 .508c.787 .374 .948 .44 1.009 .44h.016c.03 -.003 .128 -.047 1.056 -.457c1.061 -.467 1.864 -.685 2.746 -.616l-.24 -.012zM14 1a1 1 0 0 1 1 1a3 3 0 0 1 -3 3a1 1 0 0 1 -1 -1a3 3 0 0 1 3 -3z"/>' };
export const segno = (con, c = "") => `<svg class="ic ${c}" viewBox="0 0 24 24" aria-hidden="true">${SEGNI[con]}</svg>`;
export const bottoni = () => attivi().map((k) => `<button class="bt largo acc-b" data-f="accEntra:${k}">${segno(k)}Continua con ${NOMI[k]}</button>`).join("");
// Nelle impostazioni: collegato o da collegare
export const righe = () => attivi().map((k) => { const si = legati().includes(k); return `<button class="im-r" data-f="${si ? "accStacca" : "accEntra"}:${k}"><i class="q" style="--q:#3a3531">${segno(k)}</i><span class="f1"><b>${si ? NOMI[k] : `Collega ${NOMI[k]}`}</b><small>${si ? "Collegato. I tuoi dati sono su ogni dispositivo" : "Per ritrovare i dati su ogni dispositivo"}</small></span>${icona(si ? "ok" : "avanti", "p")}</button>`; }).join("");
export const azioni = {
  async accEntra(con) { try { location.href = await indirizzo(con); } catch { app.nota("Accesso non riuscito. Riprova tra poco"); } },
  async accUnisci() { app.chiudi(); const x = sospeso; sospeso = null; await finisci(x, true); },
  accStacca(con) { app.foglio(`<h2>Scollegare ${NOMI[con]}?</h2><p>Su questo dispositivo l'accesso resta attivo. Su un altro dispositivo non potrai più accedere con ${NOMI[con]}.</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt("Scollega", `accStaccaSi:${con}`, "r f1")}</div>`); },
  async accStaccaSi(con) { await S.store.scollega(con); app.chiudi(); app.disegna(); app.nota(`${NOMI[con]} scollegato`); },
};
