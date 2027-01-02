// I due simboli che dicono di cosa si parla: Single player e' una figurina verde acqua, Lega sono due figurine viola, uguali e affiancate. Mai una sopra l'altra.
// Sempre gli stessi, ovunque: chi li ha visti una volta capisce senza leggere.
const figura = (x, r, l, su, giu) => `<circle cx="${x}" cy="${su}" r="${r}"/><path d="M${x - l} ${giu - 1.6}V${giu - l * 0.35}A${l} ${l} 0 0 1 ${x + l} ${giu - l * 0.35}V${giu - 1.6}A1.600 1.600 0 0 1 ${x + l - 1.6} ${giu}H${x - l + 1.6}A1.600 1.600 0 0 1 ${x - l} ${giu - 1.6}Z"/>`;
const FIGURE = { solo: figura(16, 5.4, 7.6, 9.6, 26.5), lega: figura(9.3, 4.2, 5.8, 11.2, 24.6) + figura(22.7, 4.2, 5.8, 11.2, 24.6) };
export const segno = (t, c = "") => `<span class="sg ${t} ${c}"><svg viewBox="0 0 32 32" aria-hidden="true"><g fill="var(--sf0,#fff)">${FIGURE[t]}</g></svg></span>`;
export const tipoDi = (l) => (l?.tipo === "solo" ? "solo" : "lega");
// Il nome della lega in alto: in una riga se ci sta, se no in due righe lunghe uguali, cosi' il riquadro non resta mezzo vuoto
const ht = (x) => String(x).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
export function nomeCorto(nome) {
  const p = String(nome).trim().split(/\s+/); if (nome.length <= 11 || p.length < 2) return `<span class="troncata">${ht(nome)}</span>`;
  const tagli = p.slice(1).map((_, i) => [p.slice(0, i + 1).join(" "), p.slice(i + 1).join(" ")]).sort((a, b) => Math.max(a[0].length, a[1].length) - Math.max(b[0].length, b[1].length)), [a, b] = tagli[0];
  return `<span class="troncata due-r ${nome.length > 18 ? "pi" : ""}">${ht(a)} <br class="ac">${ht(b)}</span>`;
}
