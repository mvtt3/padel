// Guarda l'immagine della fotocamera e dice se il campo c'e' tutto. Sta da parte per non rallentare la schermata.
import { trovaCampo, regge } from "./campo.js";
import { giudica, righe } from "./inquadra.js";
self.onmessage = ({ data: { id, W, H, buf, cam } }) => {
  try {
    const d = new Uint8ClampedArray(buf), v = new Uint8ClampedArray(W * H * 3); for (let i = 0, j = 0; i < d.length; i += 4) { v[j++] = d[i]; v[j++] = d[i + 1]; v[j++] = d[i + 2]; }
    let luce = 0, n = 0; for (let i = Math.floor(W * H * 0.4) * 3; i < v.length; i += 97) { luce += v[i]; n++; } luce /= n;
    if (cam) return self.postMessage({ id, tiene: regge(cam, v, W, H) });
    const c = luce < 26 ? null : trovaCampo(v, W, H, true), g = giudica(c, W, H, luce); self.postMessage({ id, ...g, cam: g.stato === "cerco" ? null : c, righe: g.stato === "cerco" ? null : righe(c, W, H) });
  } catch (x) { self.postMessage({ id, errore: String(x?.message || x) }); }
};
