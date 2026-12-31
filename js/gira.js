// La moneta da far girare, come quella di PitchEye: ruota piano da sola, segue il dito, e se la lanci salta e fa scintille.
import { calma, stelle } from "./moto.js";
import { suona } from "./suoni.js";
import { tocco } from "./telefono.js";
const PIANO = 0.06, LANCIO = 1; // gradi al millisecondo
let angolo = 0, gira = 0, ultimo = 0;
const vive = new Set();
const fermo = () => calma() || document.documentElement.classList.contains("lento");
const volta = (a) => `rotateX(10deg) rotateY(${a.toFixed(2)}deg)`;
// Quando gira piano da sola la porta avanti la scheda grafica, e il telefono non fa niente. Appena la si tocca torna in mano nostra, dal punto dov'era
const dove = (m) => (m.an ? m.a0 + (Number(m.an.currentTime) || 0) * PIANO : m.a);
function lascia(m) { if (m.an || !m.ro.animate) return; m.a0 = m.a = m.a % 360; m.an = m.ro.animate([{ transform: volta(m.a) }, { transform: volta(m.a + 120) }, { transform: volta(m.a + 240) }, { transform: volta(m.a + 360) }], { duration: 360 / PIANO, iterations: Infinity }); }
function riprendi(m) { if (!m.an) return; m.a = dove(m) % 360; m.vel = PIANO; m.ro.style.transform = volta(m.a); m.an.cancel(); m.an = null; }
function passo(t) {
  const dt = Math.min(t - ultimo, 50); ultimo = t; gira = 0;
  for (const m of vive) {
    if (!m.el.isConnected) { angolo = m.an ? dove(m) : m.a; m.an?.cancel(); vive.delete(m); continue; }
    if (m.an) { if (!fermo()) continue; riprendi(m); }
    if (!m.dito && !fermo() && Math.abs(m.vel - PIANO) < 0.003) { lascia(m); continue; }
    if (!m.dito) { const base = fermo() ? 0 : PIANO; m.vel += (base - m.vel) * (1 - Math.exp(-dt / 700)); if (!base && Math.abs(m.vel) < 0.002) m.vel = 0; m.a += m.vel * dt; }
    if (m.dito || m.vel) m.ro.style.transform = volta(m.a % 360); angolo = m.a;
  }
  if ([...vive].some((m) => !m.an && (m.dito || m.vel))) gira = requestAnimationFrame(passo);
}
const sveglia = () => { if (!gira && vive.size && !document.hidden) { ultimo = performance.now(); gira = requestAnimationFrame(passo); } };
function salto(m, forte = true) {
  if (forte) { tocco("MEDIUM"); suona("reward"); } if (calma()) return;
  m.mon.animate([{ transform: "translateY(0)", easing: "cubic-bezier(.2,.7,.3,1)" }, { transform: "translateY(-40px)", offset: 0.42, easing: "cubic-bezier(.6,0,.8,.4)" }, { transform: "translateY(0)" }], { duration: 640 });
  m.ombra?.animate([{ transform: "scale(1)" }, { transform: "scale(.55)", opacity: 0.4, offset: 0.42 }, { transform: "scale(1)" }], { duration: 640 });
  const b = m.mon.getBoundingClientRect(); setTimeout(() => m.el.isConnected && stelle({ x: b.left + b.width / 2, y: b.top + b.height / 2 - 20 }, b.width * 0.85, 12), 140);
}
export function lancia(el) { const m = el?._m; if (!m) return; riprendi(m); m.vel = 1.2; salto(m); sveglia(); }
// Dopo ogni disegno si riattaccano quelle nuove, dallo stesso punto del giro
export function attaccaMonete() {
  for (const m of vive) if (!m.el.isConnected) { angolo = dove(m) % 360; m.an?.cancel(); vive.delete(m); }
  for (const el of document.querySelectorAll(".giostra")) {
    if (el._m) continue; const mon = el.querySelector(".mon"), ro = mon?.querySelector(".ro"); if (!ro) continue;
    const m = (el._m = { el, mon, ro, ombra: el.querySelector(".ombra-m"), a: angolo, vel: fermo() ? 0 : PIANO, dito: null, mosso: 0 }); ro.style.transform = volta(m.a % 360); vive.add(m);
    el.addEventListener("pointerdown", (ev) => { try { el.setPointerCapture(ev.pointerId); } catch {} riprendi(m); m.dito = { x: ev.clientX, t: ev.timeStamp }; m.vel = 0; m.mosso = 0; sveglia(); });
    el.addEventListener("pointermove", (ev) => { const d = m.dito; if (!d) return; const dt = Math.max(ev.timeStamp - d.t, 1), g = (ev.clientX - d.x) * 1.1; m.a += g; m.mosso += Math.abs(ev.clientX - d.x); m.vel = m.vel * 0.5 + (g / dt) * 0.5; m.dito = { x: ev.clientX, t: ev.timeStamp }; });
    const via = (ev) => { const d = m.dito; m.dito = null; if (!d) return; if (ev.type === "pointerup") { if (ev.timeStamp - d.t > 90) m.vel = 0; if (Math.abs(m.vel) > LANCIO) salto(m); } sveglia(); };
    el.addEventListener("pointerup", via); el.addEventListener("pointercancel", via);
    // un tocco secco la lancia, un trascinamento no
    el.addEventListener("click", (ev) => { ev.stopPropagation(); if (m.mosso < 8) lancia(el); });
  }
  sveglia();
}
document.addEventListener("visibilitychange", sveglia);
