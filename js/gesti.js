// I gesti del telefono: tirare giu' per aggiornare, scorrere di lato per cambiare scheda (subito, senza spostare la pagina), tirare giu' un foglio per chiuderlo.
import { tocco } from "./telefono.js";

const FERMI = "input,textarea,select,video,canvas,[role=slider],[data-fermo]";
function occupato(el) { for (let p = el; p && p !== document.body; p = p.parentElement) { if (p.matches?.(FERMI) || (p.scrollWidth > p.clientWidth + 8 && /auto|scroll/.test(getComputedStyle(p).overflowX))) return true; } return false; }
const SOGLIA = 74;

// vicina(verso) = cosa fare andando a quella scheda, o null. tira() = si puo' aggiornare qui. aggiorna() = la promessa. chiudi() = via il foglio
export function gesti({ vicina, tira, aggiorna, chiudi, marchio }) {
  const palla = Object.assign(document.createElement("div"), { id: "tira", innerHTML: marchio }); palla.setAttribute("aria-hidden", "true"); document.body.append(palla);
  let g = null, gira = false;
  const mostra = (d) => { palla.style.transition = d ? "none" : ""; palla.style.transform = `translate3d(-50%,${d ? Math.min(d, 110) : 0}px,0) rotate(${d * 3}deg)`; palla.style.opacity = d ? Math.min(1, d / 50) : 0; };

  document.addEventListener("touchstart", (e) => {
    if (e.touches.length !== 1 || gira) { if (g?.modo) fine(true); g = null; return; }
    const t = e.touches[0], f = e.target.closest?.(".foglio");
    g = { x: t.clientX, y: t.clientY, quando: e.timeStamp, el: e.target, foglio: f, modo: null, dx: 0, dy: 0, bordo: t.clientX < 22 || t.clientX > innerWidth - 22 };
  }, { passive: true });

  document.addEventListener("touchmove", (e) => {
    if (!g || e.touches.length !== 1) return;
    const t = e.touches[0]; g.dx = t.clientX - g.x; g.dy = t.clientY - g.y;
    if (g.modo === null) {
      const ax = Math.abs(g.dx), ay = Math.abs(g.dy); if (ax < 9 && ay < 9) return;
      if (g.foglio) g.modo = g.dy > ay * 0.9 && ay > ax * 1.5 && g.foglio.scrollTop <= 0 && !g.el.closest(FERMI) ? "foglio" : "no";
      else if (document.querySelector(".velo")) g.modo = "no";
      else if (ax > ay * 1.4) { g.verso = g.dx < 0 ? 1 : -1; g.va = g.bordo || occupato(g.el) ? null : vicina(g.verso); g.modo = g.va ? "lato" : "no"; }
      else g.modo = g.dy > 0 && scrollY <= 0 && ay > ax * 1.4 && !g.el.closest(FERMI) && tira() ? "tira" : "no";
    }
    if (g.modo === "no") return;
    if (e.cancelable) e.preventDefault();
    if (g.modo === "lato") { if (g.dx * -g.verso > Math.min(64, innerWidth * 0.16)) { const v = g.va; g.modo = "no"; tocco(); v(); } }
    else if (g.modo === "tira") mostra(Math.max(0, g.dy * 0.55));
    else { g.foglio.style.transition = "none"; g.foglio.style.transform = `translateY(${Math.max(0, g.dy)}px)`; }
  }, { passive: false });

  async function fine(annulla) {
    const q = g; g = null; if (!q?.modo || q.modo === "no") return;
    const svelto = performance.now() - q.quando < 280 || 0;
    if (q.modo === "foglio") { if (!annulla && (q.dy > 110 || (svelto && q.dy > 45))) return chiudi(); q.foglio.style.transition = "transform .18s"; q.foglio.style.transform = ""; return; }
    if (q.modo === "tira") {
      if (annulla || q.dy * 0.55 < SOGLIA) return mostra(0);
      gira = true; tocco(); palla.classList.add("gira"); palla.style.transition = "transform .18s"; palla.style.transform = "translate3d(-50%,70px,0)"; palla.style.opacity = 1;
      try { await Promise.all([aggiorna(), new Promise((ok) => setTimeout(ok, 600))]); } catch {} finally { gira = false; palla.classList.remove("gira"); mostra(0); }
      return;
    }
  }
  document.addEventListener("touchend", () => fine(false), { passive: true });
  document.addEventListener("touchcancel", () => fine(true), { passive: true });
}
