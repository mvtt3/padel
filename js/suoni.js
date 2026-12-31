// I suoni di PitchEye: piccoli effetti quando si tocca e una musica leggera di sottofondo. Tutto si spegne dalle impostazioni.
import { casa } from "./store.js";
import { leggi, scrivi } from "./ricordo.js";
const BASE = new URL("audio/", casa || new URL("..", import.meta.url)).href, CHIAVE = "padel-suoni";
const PEZZI = { tap: [0.05, 0.3443], tick: [0.5943, 0.0831], nav: [0.8773, 0.6501], select: [1.7274, 0.8834], open: [2.8108, 1.3295], close: [4.3403, 0.9843], on: [5.5247, 0.747], off: [6.4716, 0.6325], success: [7.3041, 1.7629], error: [9.267, 0.7599], reward: [10.2269, 2.7131], play: [13.14, 0.442], notify: [13.782, 1.3284], back: [15.3104, 0.6184] };
const FORTE = { tick: 0.7, notify: 0.8 }, GIRO = 53.333333, MUSICA = 0.12, EFFETTI = 0.55;
const salvate = () => { const p = { musica: true, effetti: true }; try { return { ...p, ...JSON.parse(leggi(CHIAVE) || "{}") }; } catch { return p; } };
let pref = salvate();
// Appena si sa cosa era stato scelto davvero (vedi ricordo.js)
export function riprendiSuoni() { pref = salvate(); if (!pref.musica) ferma(); }
export const suoni = () => pref;
export function scegliSuoni(k, si) { pref = { ...pref, [k]: si }; const x = scrivi(CHIAVE, JSON.stringify(pref)); if (k === "musica") si ? avvia() : ferma(); return x; }
let ctx = null, fx = null, letto = null, foglio = null, inArrivo = null, canzone = null, cArrivo = null, daDove = 0, nodo = null, basso = false, dietro = false, voci = 0, riposo = 0, dopo = 0; const ultimi = new Map();
async function prendi(l) { for (const f of l) try { const r = await fetch(BASE + f); if (r.ok) return await ctx.decodeAudioData(await r.arrayBuffer()); } catch {} return null; }
function contesto() {
  if (ctx) return ctx; const A = globalThis.AudioContext || globalThis.webkitAudioContext; if (!A) return null; try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch {}
  try { ctx = new A({ sampleRate: 24000, latencyHint: "interactive" }); } catch { ctx = new A(); }
  fx = ctx.createGain(); fx.gain.value = EFFETTI; fx.connect(ctx.destination); letto = ctx.createGain(); letto.gain.value = 0; letto.connect(ctx.destination); return ctx;
}
const effetti = () => (inArrivo ??= prendi(["sfx.mp3"]).then((b) => { foglio = b; }));
const musica = () => (cArrivo ??= prendi(["music.webm"]).then(async (b) => { if (b) return (canzone = b); canzone = await prendi(["music-x2.mp3"]); daDove = canzone ? GIRO / 2 : 0; }));
const livello = () => (pref.musica && !basso && !dietro ? MUSICA : 0);
function sfuma(a, s) { if (!ctx) return; const t = ctx.currentTime; letto.gain.cancelScheduledValues(t); letto.gain.setValueAtTime(letto.gain.value, t); letto.gain.linearRampToValueAtTime(a, t + s); }
function dormi() { clearTimeout(riposo); if (!nodo) riposo = setTimeout(() => { if (!nodo && !voci) ctx?.suspend(); }, 4000); }
async function avvia() {
  if (!pref.musica || !contesto()) return; await musica(); if (!canzone || nodo || !pref.musica) return; if (ctx.state !== "running") await ctx.resume().catch(() => {});
  nodo = ctx.createBufferSource(); nodo.buffer = canzone; nodo.loop = true; nodo.loopStart = daDove; nodo.loopEnd = daDove + (daDove ? GIRO : canzone.duration); nodo.connect(letto); nodo.start(0, daDove + Math.random() * GIRO * 0.5); sfuma(livello(), 2.5);
}
function ferma() { const n = nodo; if (!n) return; nodo = null; sfuma(0, 0.6); n.stop(ctx.currentTime + 0.65); dormi(); }
export function suona(k) {
  clearTimeout(dopo); if (!pref.effetti || dietro || !contesto()) return; if (!foglio) return void effetti();
  const ora = performance.now(); if (ora - (ultimi.get(k) || 0) < (k === "tick" ? 35 : 70) || voci > 6) return; ultimi.set(k, ora); if (ctx.state !== "running") ctx.resume().catch(() => {});
  const [a, d] = PEZZI[k], s = ctx.createBufferSource(); s.buffer = foglio; if (FORTE[k]) { const g = ctx.createGain(); g.gain.value = FORTE[k]; s.connect(g).connect(fx); } else s.connect(fx); voci++; s.onended = () => { voci--; dormi(); }; s.start(0, a, d);
}
// Il suono giusto per quello che si tocca. Aspetta un attimo: se succede qualcosa di piu' importante suona quello
function quale(x) {
  if (x.closest("[aria-hidden=true]")) return null; if (x.matches(":disabled,[aria-disabled=true]")) return "error"; const r = x.getAttribute("role"), et = (x.getAttribute("aria-label") || x.textContent || "").trim().toLowerCase();
  if (r === "switch") return x.getAttribute("aria-checked") === "true" ? "off" : "on"; if (x.closest("nav,.segm,.chips,.due-v") || r === "tab" || r === "radio") return "nav";
  if (/^indietro|^torna/.test(et)) return "back"; if (/^(chiudi|annulla)/.test(et)) return "close"; return x.matches("a[href]") ? "select" : "tap";
}
export function ascolta() {
  const via = () => { if (!contesto()) return; if (ctx.state !== "running") ctx.resume().catch(() => {}); effetti(); avvia(); }; addEventListener("pointerdown", via, { once: true, capture: true }); addEventListener("keydown", via, { once: true, capture: true });
  document.addEventListener("click", (ev) => { const x = ev.isTrusted && ev.target.closest?.("button,a[href],label.bt,label.aggiungi,[role=switch],summary"); if (!x) return; const k = quale(x); if (!k) return; clearTimeout(dopo); dopo = setTimeout(() => suona(k), 30); }, true);
  const cambia = (via) => { dietro = via; if (!ctx) return; if (via) { sfuma(0, 0.3); setTimeout(() => dietro && ctx.suspend(), 350); } else { ctx.resume().catch(() => {}); sfuma(livello(), 1.2); } };
  document.addEventListener("visibilitychange", () => cambia(document.hidden)); try { if (globalThis.Capacitor?.isNativePlatform?.()) Capacitor.addListener("App", "appStateChange", (x) => cambia(!x.isActive)); } catch {}
  const forte = () => { const f = [...document.querySelectorAll("video,audio")].some((m) => !m.paused && !m.muted && m.volume > 0); if (f !== basso) { basso = f; sfuma(livello(), f ? 0.4 : 1.6); } }; for (const t of ["play", "pause", "ended", "volumechange", "emptied"]) document.addEventListener(t, forte, true);
}
