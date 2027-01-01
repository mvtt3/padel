// L'attesa di un video che si apre: la pallina gira in mezzo allo schermo e si legge cosa sta succedendo. Mai una schermata ferma senza spiegazioni.
// La pallina la muove la scheda grafica, quindi gira anche mentre il telefono e' impegnato
import { PALLINA } from "./gesti.js";
const $ = (x) => document.getElementById(x);
export function attesa(testo, sotto = "", tocca = null) {
  let x = $("prende"); if (!x) { x = Object.assign(document.createElement("div"), { id: "prende", innerHTML: `${PALLINA}<b></b><small></small>` }); x.setAttribute("role", "status"); document.body.append(x); }
  x.querySelector("b").textContent = testo; x.querySelector("small").textContent = sotto; x.onclick = tocca; return x;
}
export const basta = () => $("prende")?.remove();
// Lascia al telefono il tempo di far vedere l'attesa, prima di cominciare un lavoro pesante
export const respiro = () => new Promise((ok) => requestAnimationFrame(() => setTimeout(ok, 40)));
// Un lavoro che a volte e' immediato e a volte no: l'attesa si vede solo se dura
export async function conAttesa(lavoro, testo, sotto = "") { const t = setTimeout(() => attesa(testo, sotto), 180); try { return await lavoro(); } finally { clearTimeout(t); basta(); } }
