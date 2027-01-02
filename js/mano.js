// Segnare i punti guardando il video. Serve a chi gioca (finiti i video della settimana) e al gestionale per la verifica da zero.
import * as R from "./regole.js";
import * as St from "./stat.js";
import { mmss } from "./video.js";
import { V, haVideo } from "./motore.js";
import { S, gio, partita, salvaPartita, salvaVerifica, nomiDi } from "./dati.js";
import { e, bt, chips, icona, scelte } from "./ui.js";

let app; export const collega = (a) => { app = a; };
export const H = { dest: "", t: null, w: null, parte: 0, vel: 1 };
const COLPI = ["smash", "volee", "bandeja", "vibora", "fondo", "uscita parete", "pallonetto", "servizio", "risposta"].filter((c) => St.COLPI.includes(c));
const mv = () => document.getElementById("mv");
const ora = () => { const v = mv(), u = V.sorgente; return v && u ? u.inizi[H.parte] + v.currentTime : 0; };
export const verificaDi = (id) => S.tutti.verifiche.find((v) => v.id === id) || { id, punti: [], finita: false };

function leggi() { const [tipo, id] = H.dest.split(":"), m = partita(id); return tipo === "verifica" ? { ...m, ordine: R.ordineServizio(m.config?.primo ?? m.ordine?.[0] ?? 0), punti: verificaDi(id).punti } : m; }
async function scrivi(punti, extra = {}) { const [tipo, id] = H.dest.split(":"); punti.sort((a, b) => a.t - b.t); if (tipo === "verifica") await salvaVerifica({ ...verificaDi(id), id, punti, quando: Date.now(), chi: S.store.uid, ...extra }); else await salvaPartita({ ...partita(id), punti, ...extra }); }

const nomi = (m, c) => nomiDi(m, c).map(e).join(" e "), pila = (m, c) => `<span class="np">${nomiDi(m, c).map((n) => `<span>${e(n)}</span>`).join("")}</span>`;
function lato() {
  const m = leggi(), ver = H.dest.startsWith("verifica"), { passi, stato, risultato } = St.sviluppa(m), q = R.situazione(stato), n = m.punti.length;
  const chiamata = q.chiamata.replace("Vantaggio A", `Vantaggio ${gio(m.giocatori[0]).nome}`).replace("Vantaggio B", `Vantaggio ${gio(m.giocatori[2]).nome}`);
  const come = H.w && `<section class="carta pila"><div class="riga tra"><h3>Punto a ${nomi(m, H.w.v)}</h3><button class="et" data-f="mnIndietro">Modifica</button></div><span class="lab" style="margin:0">Esito del punto</span><div class="scelte c2">${m.giocatori.map((g, i) => { const w = R.coppiaDi(i) === H.w.v; return `<button class="sc ${H.w.chi === i ? "on" : ""}" data-f="mnChi:${i}">${e(gio(g).nome)}<small>${w ? "Vincente" : "Errore"}</small></button>`; }).join("")}</div><span class="lab" style="margin:0">Colpo</span>${chips("mnColpo", COLPI.map((c) => ({ id: c, nome: St.NOME_COLPO[c] })), H.w.colpo)}<div class="riga">${bt("Non si vede", "mnSalva:x", "f1")}${bt("Salva punto", "mnSalva", "v f1", "ok", H.w.chi == null ? "disabled" : "")}</div></section>`;
  return `<div class="seg"><div class="riga tra"><b class="n" style="font-size:28px">${risultato}</b><b class="n" style="font-size:24px;white-space:normal">${e(chiamata)}</b></div><span class="m">${stato.vinta ? "Partita finita" : `Al servizio ${e(gio(m.giocatori[q.battitore]).nome)}${q.lato ? ` da ${q.lato}` : ""}`}</span></div>
  ${come || `${bt(H.t != null ? `Servizio a ${mmss(H.t)}` : "Segna il servizio", "mnServizio", `largo ${H.t != null ? "g" : ""}`, "palla")}<div class="scelte c2"><button class="grande" data-f="mnVince:A">${pila(m, "A")}</button><button class="grande b" data-f="mnVince:B">${pila(m, "B")}</button></div><p class="m">Tocca al momento del servizio. A fine scambio tocca la coppia che vince il punto.</p>`}
  ${ver ? `<p class="m"><kbd>Spazio</kbd> ferma, <kbd>S</kbd> servizio, <kbd>1</kbd> e <kbd>2</kbd> vincitori, frecce per spostarsi</p>` : ""}
  <section class="carta"><div class="riga tra"><h3>${n === 1 ? "1 punto segnato" : `${n} punti segnati`}</h3>${n ? `<button class="et" data-f="mnTogli:${n - 1}">${icona("annulla", "p")}Annulla ultimo</button>` : ""}</div>${m.punti.map((p, i) => [p, i]).slice(-(ver ? 400 : 6)).reverse().slice(0, ver ? 60 : 6).map(([p, i]) => `<div class="pt ${p.v === "B" ? "b" : ""}"><span class="lato"></span><button data-f="mnVai:${p.t}"><b>${nomi(m, p.v)}</b><br><span class="m">${p.come === "non si vede" ? "Esito non visibile" : `${p.come === "vincente" ? "Vincente" : "Errore"} di ${e(gio(m.giocatori[p.chi])?.nome)}${p.colpo && p.colpo !== "non si vede" ? `, ${St.NOME_COLPO[p.colpo].toLowerCase()}` : ""}`}</span></button><span class="riga"><span class="n">${mmss(p.t)}</span><button class="tondo" style="box-shadow:none;width:36px;height:36px" data-f="mnTogli:${i}" aria-label="Elimina il punto">${icona("cestino", "p")}</button></span></div>`).join("")}</section>`;
}
export function vista(dest, chiedi) {
  if (H.dest !== dest) Object.assign(H, { dest, t: null, w: null, parte: 0 });
  const id = dest.split(":")[1], u = haVideo(id) ? V.sorgente : null, d = u?.durate || [];
  return `<div class="due"><div class="col">${u ? `<div class="zona"><video id="mv" playsinline muted controls></video></div><div class="riga wrap" style="justify-content:center"><button class="tondo" data-f="mnSalto:-5" aria-label="Indietro 5 secondi">${icona("meno5")}</button><button class="tondo" data-f="mnPlay" aria-label="Riproduci o metti in pausa">${icona("play")}</button><button class="tondo" data-f="mnSalto:5" aria-label="Avanti 5 secondi">${icona("piu5")}</button><button class="chip" id="mn-vel" data-f="mnVel">Velocità ${H.vel}x</button></div>${d.length > 1 ? chips("mnParte", d.map((_, i) => ({ id: i, nome: `Set ${i + 1}` })).filter((_, i) => u.parti[i]), H.parte) : ""}` : chiedi}</div><div class="col" id="mn-lato">${lato()}</div></div>`;
}
const aggiorna = () => { const x = document.getElementById("mn-lato"); if (x) x.innerHTML = lato(); };
export function attacca() {
  const v = mv(), u = V.sorgente; if (!v || !u) return;
  if (!u.parti[H.parte]) H.parte = u.parti.findIndex(Boolean);
  v.src = u.parti[H.parte].url; v.playbackRate = H.vel; v.defaultPlaybackRate = H.vel;
  const ult = leggi().punti.at(-1)?.fine; if (ult != null && u.dove(ult).i === H.parte) v.currentTime = u.dove(ult).t;
}
const vaiA = (t) => { const v = mv(), u = V.sorgente; if (!v) return; const d = u.dove(t); if (!d.parte) return; if (d.i !== H.parte) { H.parte = d.i; v.src = d.parte.url; v.playbackRate = H.vel; } v.currentTime = d.t; };
export const azioni = {
  mnPlay() { const v = mv(); if (v) v.paused ? v.play() : v.pause(); },
  mnSalto(s) { const v = mv(); if (v) v.currentTime += Number(s); },
  mnVel() { const l = [1, 1.5, 2, 0.5]; H.vel = l[(l.indexOf(H.vel) + 1) % 4]; const v = mv(); if (v) v.playbackRate = H.vel; document.getElementById("mn-vel").textContent = `Velocità ${String(H.vel).replace(".", ",")}x`; },
  mnParte(i) { H.parte = Number(i); app.disegna(); },
  mnVai(t) { vaiA(Math.max(0, Number(t) - 1)); mv()?.play().catch(() => {}); },
  mnServizio() { if (!mv()) return app.nota("Apri il video per segnare i punti"); H.t = ora(); if (mv().paused) mv().play().catch(() => {}); aggiorna(); },
  mnVince(v) { if (!mv()) return app.nota("Apri il video per segnare i punti"); const f = ora(), prima = leggi().punti.filter((p) => p.t < f).at(-1); mv().pause(); H.w = { t: H.t ?? Math.max((prima?.fine ?? -1) + 1, f - 8), fine: f, v, chi: null, colpo: "non si vede" }; if (H.w.t >= f) H.w.t = Math.max(0, f - 2); aggiorna(); },
  mnIndietro() { H.w = null; aggiorna(); },
  mnChi(i) { H.w.chi = Number(i); aggiorna(); },
  mnColpo(c) { H.w.colpo = H.w.colpo === c ? "non si vede" : c; aggiorna(); },
  async mnSalva(x) { const w = H.w, no = x === "x", p = { t: w.t, fine: w.fine, v: w.v, come: no ? "non si vede" : R.coppiaDi(w.chi) === w.v ? "vincente" : "errore", chi: no ? null : w.chi, colpo: no ? "non si vede" : w.colpo, certo: w.v }; if (!no) p.chiCerto = true; H.w = null; H.t = null; await scrivi([...leggi().punti, p]); aggiorna(); mv()?.play().catch(() => {}); },
  async mnTogli(i) { const p = [...leggi().punti]; p.splice(Number(i), 1); await scrivi(p); aggiorna(); },
};
export function tasto(ev) {
  if (!mv() || /INPUT|TEXTAREA|SELECT/.test(ev.target.tagName)) return false;
  const k = { " ": "mnPlay", s: "mnServizio", 1: "mnVince:A", 2: "mnVince:B", ArrowLeft: "mnSalto:-5", ArrowRight: "mnSalto:5" }[ev.key.length === 1 ? ev.key.toLowerCase() : ev.key];
  if (!k) return false; const [f, a = ""] = k.split(":"); azioni[f](a); return true;
}
