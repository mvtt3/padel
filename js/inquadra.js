// Mentre si mette il telefono: il campo si vede tutto o no, e cosa fare per sistemarlo. Una frase alla volta, la piu' importante.
import { proietta, buona, SERV, RETE, LUNGO, LARGO } from "./campo.js";
import { BASSO } from "./ripresa.js";
const FRASI = {
  cerco: "Inquadra il campo come nello schema", buio: "Luce insufficiente. Accendi le luci del campo",
  storto: "Raddrizza il telefono", stretto: "Campo incompleto. Arretra o usa 0,5x", sinistra: "Sposta l'inquadratura a sinistra", destra: "Sposta l'inquadratura a destra", alza: "Alza l'inquadratura", abbassa: "Abbassa l'inquadratura",
  basso: "Inquadratura corretta. Meglio oltre 1,5 metri", ok: "Inquadratura corretta",
};
// Quanta parte di una riga sul campo cade dentro l'immagine
function dentro(c, W, H, da, a) { let s = 0; for (let i = 0; i <= 40; i++) { const t = i / 40, p = proietta(c, da[0] + (a[0] - da[0]) * t, da[1] + (a[1] - da[1]) * t, da[2] + (a[2] - da[2]) * t, W, H); if (p && p[0] >= 0 && p[0] <= W && p[1] >= 0 && p[1] <= H) s++; } return s / 41; }
const dico = (stato, k) => ({ stato, k, dice: FRASI[k] });
export function giudica(c, W, H, luce = 99) {
  if (luce < 26) return dico("sistema", "buio");
  if (!c || !buona(c)) return dico("cerco", "cerco");
  const p = (x, y, z) => proietta(c, x, y, z, W, H), a = p(0, RETE, 0.5), b = p(LARGO, RETE, 0.5), m = p(5, SERV, 0), f = p(5, LUNGO, 3); if (!a || !b || !m || !f) return dico("cerco", "cerco");
  const sx = a[0] / W, dx = b[0] / W, serv = dentro(c, W, H, [0, SERV, 0], [LARGO, SERV, 0]);
  if (Math.abs(c.storto) > 0.11) return dico("sistema", "storto");
  if (sx < 0.015 || dx > 0.985) return dico("sistema", dx - sx > 0.86 ? "stretto" : sx < 0.015 ? "sinistra" : "destra");
  if (f[1] < -0.06 * H) return dico("sistema", "alza");
  if (m[1] > 0.97 * H) return dico("sistema", "abbassa");
  if (serv < 0.6) return dico("sistema", "stretto");
  return dico("ok", c.z < BASSO ? "basso" : "ok");
}
// Le righe del campo da disegnare sopra l'immagine, in centesimi: quello che il telefono sta vedendo
export function righe(c, W, H) {
  const q = (x, y, z = 0) => { const p = proietta(c, x, y, z, W, H); return p && [Math.round((p[0] / W) * 1000) / 10, Math.round((p[1] / H) * 1000) / 10]; }, L = [[[0, 1.2], [0, LUNGO]], [[LARGO, 1.2], [LARGO, LUNGO]], [[0, LUNGO], [LARGO, LUNGO]], [[0, SERV], [LARGO, SERV]], [[0, LUNGO - SERV], [LARGO, LUNGO - SERV]], [[5, SERV], [5, LUNGO - SERV]], [[0, RETE, 0.92], [5, RETE, 0.88], [LARGO, RETE, 0.92]]];
  return L.map((l) => l.map((x) => q(...x))).filter((l) => l.every(Boolean));
}
