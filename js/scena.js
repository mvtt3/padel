// Le parti che danno vita alle schermate: i biglietti colorati, le icone che fluttuano, il campo visto dall'alto
import { icona } from "./icone.js";

const POSTI = [[-20, 74, 76, 0.24, -16, -8, 10, 11, -3], [9, 91, 18, 0.5, 14, -6, 8, 7, 0], [50, 88, 28, 0.13, 10, -6, 10, 8, -2], [82, 40, 30, 0.16, -12, 8, 8, 10, -6], [90, 72, 16, 0.4, 20, 6, 6, 6.5, -4], [-9, 40, 17, 0.32, -8, -6, 6, 9, -5], [70, -6, 48, 0.15, 16, 8, 10, 12, -8]];
export const deriva = (nomi) => `<span class="deriva" aria-hidden="true">${POSTI.map(([t, l, g, o, r, x, y, s, d], i) => `<i style="top:${t}%;left:${l}%;opacity:${o};--x:${x}px;--y:${y}px;--s:${s}s;--d:${d}s">${icona(nomi[i % nomi.length]).replace("<svg", `<svg style="width:${g}px;height:${g}px;rotate:${r}deg"`)}</i>`).join("")}</span>`;
export const raggi = `<span class="raggi" aria-hidden="true"></span>`;

// Un biglietto: tono blu, lime, corallo, viola, acqua. Se porta da qualche parte e' un link intero
export function biglietto({ tono = "blu", ic, sopra = "", titolo, testo = "", va = "", f = "", tasto = "", tastoIc = "", derive = [ic], dentro = "", lato = "", conRaggi = false }) {
  const t = va || f ? "a" : "section";
  return `<${t} class="tic ${tono}" ${va || f ? `href="#${va}"` : ""} ${f ? `data-f="${f}"` : ""}>${conRaggi ? raggi : deriva(derive)}<span class="riga"><i class="bollo">${icona(ic)}</i><span class="f1">${sopra ? `<small>${sopra}</small>` : ""}<h2>${titolo}</h2></span>${lato}</span>${testo ? `<p>${testo}</p>` : ""}${dentro}${tasto ? `<span class="bt">${tastoIc ? icona(tastoIc) : ""}${tasto}</span>` : ""}</${t}>`;
}

// Il campo da padel visto dall'alto: vetri, rete, linee del servizio
export const campoAlto = `<svg class="linee" viewBox="0 0 360 260" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M30 20h300v220H30z" fill="#c6e01e" fill-opacity=".1" stroke="none"/><g stroke-opacity=".2"><path d="M30 20h300v220H30z"/><path d="M77 20v220M283 20v220M77 130h206"/></g><path d="M180 12v236" stroke-width="3" stroke-opacity=".4"/><path d="M180 12v236" stroke-width="9" stroke-opacity=".1" stroke-dasharray="2 5"/><g stroke-width="5" stroke-opacity=".14"><path d="M26 16h64M26 16v228M26 244h64M334 16h-64M334 16v228M334 244h-64"/></g></svg>`;
