// I gesti del telefono: tirare giu' per aggiornare, scorrere di lato per cambiare scheda, tirare giu' un foglio per chiuderlo.
// Di lato la scheda cambia subito, appena il gesto e' chiaro e col dito ancora giu': niente frecce e niente attese. Deve essere dritto: chi gira il 3D, tocca un grafico o scorre in giu' un po' storto resta dov'e'
import { tocco } from "./telefono.js";
import { suona } from "./suoni.js";

const FERMI = "input,textarea,select,video,canvas,[role=slider],[data-fermo],.campo3,.mappa,.giostra,.palco,.pop,.esplora,.andata";
// lungo = quanto basta mentre si tira. Chi da' un colpetto veloce puo' farlo piu' corto, e conta quando alza il dito
export const LATO = { lungo: (w) => Math.max(52, Math.min(84, w * 0.16)), dritto: 2, colpo: 30, svelto: 0.28, tempo: 900 };
export const deciso = ({ dx, dy, ms, via = false }, w) => { const a = Math.abs(dx); return a >= Math.abs(dy) * LATO.dritto && ms <= LATO.tempo && (a >= LATO.lungo(w) || (via && a >= LATO.colpo && a / Math.max(1, ms) >= LATO.svelto)); };
function occupato(el) { for (let p = el; p && p !== document.body; p = p.parentElement) { if (p.matches?.(FERMI) || (p.scrollWidth > p.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(p).overflowX))) return true; } return false; }
// Con una finestra aperta il dito muove solo quello che sta dentro la finestra, mai la pagina sotto
const scorre = (el, giu) => { for (let p = el; p && p !== document.body; p = p.parentElement) { if (p.matches?.("input,textarea,select")) return true; const s = getComputedStyle(p); if (giu ? p.scrollHeight > p.clientHeight + 1 && /auto|scroll/.test(s.overflowY) : p.scrollWidth > p.clientWidth + 1 && /auto|scroll/.test(s.overflowX)) return true; if (p.classList?.contains("velo")) break; } return false; };
// Tirare giu' e' uguale a PitchEye: la pagina scende con il dito, la pallina spunta dall'alto e gira, si ferma a 60 mentre carica e torna su. Niente scritte
const TIRA = { max: 128, basta: 74, fermo: 60, molla: "cubic-bezier(.2,.9,.3,1.12)" };
export const quantoGiu = (dy) => TIRA.max * (1 - Math.exp(-Math.max(0, dy) / 210));
export const PALLINA = '<span><i><svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="21.5" fill="#d8ef2c" stroke="#1d1a16" stroke-width="3"/><path d="M8.600 9.500Q21 24 8.600 38.500M39.400 9.500Q27 24 39.400 38.500" fill="none" stroke="#fff" stroke-width="3.600"/></svg></i></span>';

// vicina(verso) = cosa fare andando a quella scheda, o null. tira() = si puo' aggiornare qui. aggiorna() = la promessa. chiudi() = via il foglio
export function gesti({ vicina, tira, aggiorna, chiudi }) {
  const palla = Object.assign(document.createElement("div"), { id: "tira", innerHTML: PALLINA }); palla.setAttribute("aria-hidden", "true"); document.body.append(palla);
  let g = null, gira = false;
  const giro = palla.querySelector("i"), pagina = document.getElementById("app"); let giu = 0;
  const mostra = (d, piano) => {
    giu = d; pagina.style.transition = piano ? `transform .32s ${TIRA.molla}` : "none"; pagina.style.transform = d ? `translate3d(0,${d}px,0)` : ""; document.body.classList.toggle("tirata", d > 0);
    palla.style.transition = piano ? `transform .32s ${TIRA.molla},opacity .2s` : "none"; palla.style.transform = `translate3d(-50%,${d - 50}px,0)`; palla.style.opacity = d > 6 ? 1 : 0; if (!gira) giro.style.transform = `rotate(${d * 3}deg) scale(${0.6 + Math.min(1, d / TIRA.basta) * 0.4})`;
  };

  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || gira) { if (g?.modo) fine(true); g = null; return; }
    const t = e.touches[0], f = e.target.closest?.(".foglio");
    g = { x: t.clientX, y: t.clientY, quando: e.timeStamp, el: e.target, foglio: f, modo: null, dx: 0, dy: 0, bordo: t.clientX < 22 || t.clientX > innerWidth - 22 };
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!g || e.touches.length !== 1) return;
    const t = e.touches[0]; g.dx = t.clientX - g.x; g.dy = t.clientY - g.y;
    if (e.cancelable && document.querySelector(".velo") && !scorre(g.el, Math.abs(g.dy) >= Math.abs(g.dx))) e.preventDefault();
    if (g.modo === null) {
      const ax = Math.abs(g.dx), ay = Math.abs(g.dy); if (ax < 12 && ay < 12) return;
      if (g.foglio) g.modo = g.dy > ay * 0.9 && ay > ax * 1.5 && g.foglio.scrollTop <= 0 && !g.el.closest(FERMI) ? "foglio" : "no";
      else if (document.querySelector(".velo")) g.modo = "no";
      else if (ax > ay * LATO.dritto) { g.verso = g.dx < 0 ? 1 : -1; g.va = g.bordo || occupato(g.el) ? null : vicina(g.verso); g.modo = g.va ? "lato" : "no"; }
      else g.modo = g.dy > 0 && scrollY <= 0 && ay > ax * 1.4 && !g.el.closest(FERMI) && tira() ? "tira" : "no";
    }
    if (g.modo === "no") return;
    if (e.cancelable) e.preventDefault();
    if (g.modo === "lato") { if (g.dx * -g.verso > 0 && deciso({ dx: g.dx, dy: g.dy, ms: e.timeStamp - g.quando }, innerWidth)) { const va = g.va; g.modo = "no"; tocco(); va(); } }
    else if (g.modo === "tira") { const d = quantoGiu(g.dy); mostra(d); if (d >= TIRA.basta && !g.pronto) { tocco(); suona("tick"); } g.pronto = d >= TIRA.basta; }
    else { g.foglio.style.transition = "none"; g.foglio.style.transform = `translateY(${Math.max(0, g.dy)}px)`; }
  }, { passive: false });

  async function fine(annulla) {
    const q = g; g = null; if (!q?.modo || q.modo === "no") return;
    if (q.modo === "lato") { if (!annulla && q.dx * -q.verso > 0 && deciso({ dx: q.dx, dy: q.dy, ms: performance.now() - q.quando, via: true }, innerWidth)) { tocco(); q.va(); } return; }
    const svelto = performance.now() - q.quando < 280 || 0;
    if (q.modo === "foglio") { if (!annulla && (q.dy > 110 || (svelto && q.dy > 45))) return chiudi(); q.foglio.style.transition = "transform .18s"; q.foglio.style.transform = ""; return; }
    if (q.modo === "tira") {
      if (annulla || giu < TIRA.basta) return mostra(0, true);
      gira = true; tocco(); suona("nav"); palla.classList.add("gira"); giro.style.transform = ""; mostra(TIRA.fermo, true);
      try { await Promise.all([aggiorna(), new Promise((ok) => setTimeout(ok, 900))]); } catch {} finally { mostra(0, true); setTimeout(() => { gira = false; palla.classList.remove("gira"); }, 320); }
      return;
    }
  }
  document.addEventListener("touchend", () => fine(false), { passive: true });
  document.addEventListener("touchcancel", () => fine(true), { passive: true });
}
