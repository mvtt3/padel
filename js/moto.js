// I movimenti di PitchEye: la moneta che vola nel conto, i numeri che salgono, le stelle. Tutto fermo se il telefono chiede calma.
import { moneta } from "./negozio.js";
import { tocco } from "./telefono.js";
import { suona } from "./suoni.js";
export const calma = () => document.documentElement.classList.contains("ferme") || matchMedia("(prefers-reduced-motion:reduce)").matches;
const it = (n) => Number(n).toLocaleString("it-IT"), centro = (b) => ({ x: b.left + b.width / 2, y: b.top + b.height / 2 }), sta = (b) => b && b.width > 0 && b.top >= 0 && b.top + b.height <= innerHeight, aspetta = (ms) => new Promise((ok) => setTimeout(ok, ms));
let strato = null;
function sopra() { if (strato?.isConnected) return strato; strato = document.createElement("div"); strato.setAttribute("aria-hidden", "true"); strato.className = "volo"; document.body.append(strato); return strato; }
const pezzo = (h, st) => { const x = document.createElement("span"); x.innerHTML = h; Object.assign(x.style, { position: "absolute", left: "0", top: "0" }, st); sopra().append(x); return x; };
const stella = (w, c) => `<svg viewBox="-10 -10 20 20" width="${w}" height="${w}" style="display:block"><path d="M0-10C1 -2 2 -1 10 0C2 1 1 2 0 10C-1 2 -2 1 -10 0C-2 -1 -1 -2 0-10Z" fill="${c}"/></svg>`;
export function stelle(p, raggio = 90, n = 12, colori = ["#fff3c4", "#ffd86a"]) {
  if (calma()) return; for (let i = 0; i < n; i++) { const a = ((i + Math.random() * 0.6) / n) * Math.PI * 2, r = raggio * (0.55 + Math.random() * 0.45), dx = Math.cos(a) * r, dy = Math.sin(a) * r, w = i % 3 ? 13 : 20, s = pezzo(stella(w, colori[i % colori.length]), { left: `${p.x - w / 2}px`, top: `${p.y - w / 2}px` });
    s.animate([{ transform: "scale(0)", opacity: 1 }, { transform: `translate(${dx * 0.7}px,${dy * 0.7}px) scale(1) rotate(60deg)`, opacity: 1, offset: 0.45 }, { transform: `translate(${dx}px,${dy}px) scale(0) rotate(120deg)`, opacity: 0 }], { duration: 560 + Math.random() * 260, easing: "cubic-bezier(.2,.7,.3,1)" }).onfinish = () => s.remove(); }
}
// Le monete escono da dove si e' toccato, si allargano e volano nel conto in alto, che sale una moneta alla volta
export async function volaMonete(quante, da, prima) {
  if (!(quante > 0)) return; await aspetta(60);
  let meta = [...document.querySelectorAll("[data-gettoni]")].find((x) => x.getClientRects().length), finta = null;
  const alto = meta?.getBoundingClientRect(); if (!meta || alto.top < 4) { finta = document.createElement("span"); finta.className = "saldo vola-c"; finta.innerHTML = `${moneta(26)}<b class="n" data-monete>${it(prima)}</b>`; document.body.append(finta); if (!calma()) finta.animate([{ transform: "translateY(-80px)" }, { transform: "none" }], { duration: 260, easing: "cubic-bezier(.2,.8,.2,1)" }); meta = finta; await aspetta(calma() ? 0 : 200); }
  const conti = [...document.querySelectorAll("[data-monete]")], scrivi = (n) => conti.forEach((c) => (c.textContent = it(n))), segno = meta.querySelector(".mon") || meta, arrivo = centro(segno.getBoundingClientRect()), M = meta.getBoundingClientRect();
  const fine = () => { scrivi(prima + quante); suona("success"); tocco("MEDIUM"); const su = pezzo(`+${it(quante)}`, { left: `${Math.min(innerWidth - 46, M.left + M.width / 2)}px`, top: `${M.bottom + 6}px` }); su.className = "piu-m"; su.animate([{ opacity: 0, transform: "translate(-50%,8px) scale(.8)" }, { opacity: 1, transform: "translate(-50%,0) scale(1)", offset: 0.25 }, { opacity: 1, transform: "translate(-50%,-2px)", offset: 0.7 }, { opacity: 0, transform: "translate(-50%,-14px)" }], { duration: 1300, easing: "ease-out" }).onfinish = () => su.remove(); if (finta) setTimeout(() => { finta.animate([{ transform: "none" }, { transform: "translateY(-80px)" }], { duration: 260, easing: "ease-in", fill: "forwards" }).onfinish = () => finta.remove(); }, 1100); };
  if (calma()) return fine();
  const via = sta(da) ? centro(da) : { x: innerWidth / 2, y: innerHeight / 2 }, n = Math.min(18, Math.max(6, Math.round(6 + quante * 0.1))), T = 28; let giu = 0; scrivi(prima); stelle(via, 70, 10);
  await new Promise((ok) => { for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, r = 30 + Math.random() * 42, p0 = { x: via.x + (Math.random() - 0.5) * 12, y: via.y + (Math.random() - 0.5) * 8 }, p1 = { x: p0.x + Math.cos(a) * r, y: p0.y + Math.sin(a) * r * 0.8 - 10 }, d = { x: arrivo.x - p1.x, y: arrivo.y - p1.y }, l = Math.hypot(d.x, d.y) || 1, lato = (i % 2 ? 1 : -1) * (30 + Math.random() * 60), c = { x: p1.x + d.x * 0.4 - (d.y / l) * lato, y: p1.y + d.y * 0.4 + (d.x / l) * lato }, pausa = i * 42, tot = 240 + pausa + 470, g = (Math.random() - 0.5) * 50;
    const tf = (p, s, q) => `translate3d(${(p.x - T / 2).toFixed(1)}px,${(p.y - T / 2).toFixed(1)}px,0) rotate(${q.toFixed(1)}deg) scale(${s.toFixed(3)})`, f = [{ offset: 0, transform: tf(p0, 0.3, 0), opacity: 0, easing: "cubic-bezier(.2,.9,.3,1.2)" }, { offset: 240 / tot, transform: tf(p1, 1, g), opacity: 1, easing: "ease-in-out" }]; if (pausa) f.push({ offset: (240 + pausa) / tot, transform: tf({ x: p1.x, y: p1.y - 4 }, 1, g), opacity: 1 });
    for (let s = 1; s <= 7; s++) { const u = Math.pow(s / 7, 1.7), q = 1 - u; f.push({ offset: Math.min(1, (240 + pausa + (470 * s) / 7) / tot), transform: tf({ x: q * q * p1.x + 2 * q * u * c.x + u * u * arrivo.x, y: q * q * p1.y + 2 * q * u * c.y + u * u * arrivo.y }, 1 - 0.42 * u, g * (1 - u)), opacity: 1 }); }
    const m = pezzo(moneta(T), { opacity: "0", willChange: "transform,opacity" }); m.animate(f, { duration: tot, delay: i * 10, easing: "linear", fill: "both" }).onfinish = () => { m.remove(); giu++; scrivi(prima + Math.round((quante * giu) / n)); segno.animate([{ transform: "scale(1)" }, { transform: "scale(1.22)" }, { transform: "scale(1)" }], { duration: 170, easing: "ease-out" }); if (giu % 2) suona("tick"); if (giu % 3 === 0) tocco(); if (giu === n) { stelle(arrivo, 46, 8); fine(); ok(); } };
  } });
}
