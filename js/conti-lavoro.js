// I conti dell'arbitro, lontani dalla schermata: su un telefono lento durano secondi, e intanto l'app deve muoversi
import * as A from "./ai.js";
self.onmessage = ({ data: { n, punti, parita, cfg, foto } }) => { try { const p = A.pareggia(punti, parita, cfg.inizi, foto), g = A.giudica(p, cfg); self.postMessage({ n, punti: p, g: g && { ordine: g.ordine, vicini: g.vicini, regola: g.regola } }); } catch (e) { self.postMessage({ n, errore: String(e?.message || e) }); } };
