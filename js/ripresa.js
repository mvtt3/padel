// Com'era la ripresa, detto con una frase sola e la cosa da cambiare la prossima volta. Serve a spiegare perche' una partita ha stime meno precise di un'altra.
// Misurato il 1 gennaio su 15 video: col telefono sopra 1,5 metri l'AI indovina chi vince lo scambio il 71% delle volte, sotto 1 metro il 58%, per terra il 50%. L'altezza la misura gia' il telefono, dalle righe del campo
export const BASSO = 1.2, BENE = 1.5;
export const altezza = (m) => { const z = Object.values(m?.camere || {}).map((c) => c?.z).filter((x) => x > 0); return z.length ? Math.min(...z) : null; };
export const bassa = (m) => { const z = altezza(m); return z != null && z < BASSO; };
const FRASI = {
  buio: ["Luce insufficiente", "Con più luce l'analisi è più precisa"], sfocato: ["Immagine sfocata", "Pulisci l'obiettivo prima di registrare"], mosso: ["Ripresa non stabile", "Usa un cavalletto"],
  storto: ["Telefono inclinato", "Usa un cavalletto e tienilo dritto"], coperto: ["Campo parzialmente coperto", "Evita ostacoli davanti al telefono"], tagliato: ["Campo non inquadrato per intero", "Arretra o usa lo zoom 0,5x"],
  campo: ["Campo poco visibile", "Telefono dritto e fermo, dietro il vetro"], maglie: ["Maglie dei compagni uguali", "Con maglie diverse i dati sono separati"],
};
// m.ripresa.cosa = i difetti visti all'inizio dell'analisi, inc = le coppie con la maglia uguale. null = partita senza video analizzato
export function ripresa(m, mp = null) {
  if (!(m?.video || []).some((v) => v?.quando)) return null;
  const z = altezza(m), cosa = m.ripresa?.cosa || [], k = ["buio", "sfocato", "mosso"].find((x) => cosa.includes(x)), dice = (x) => ({ k: x, bene: false, titolo: FRASI[x][0], testo: FRASI[x][1] });
  if (k) return dice(k);
  if (z != null && z < BASSO) return { k: "basso", bene: false, titolo: `Telefono basso, a ${z.toFixed(1).replace(".", ",")} metri`, testo: "Consigliati almeno 1,5 metri" };
  const q = ["storto", "coperto", "tagliato"].find((x) => cosa.includes(x)); if (q) return dice(q);
  if (z == null && !m.tracce?.length) return dice("campo");
  if (mp?.inc) return dice("maglie");
  return { k: "bene", bene: true, titolo: "Ripresa corretta", testo: z != null && z < BENE ? "Una posizione più alta migliora i dati" : "Per dati più completi rivedi le clip" };
}
