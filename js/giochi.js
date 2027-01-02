// Chi ha vinto i game: l'app lo propone, chi carica corregge. Senza guardare chi chiude lo scambio (dal video si sbaglia troppo) si usano tre cose sicure:
// di solito vince il game chi batte, il risultato del set dice quanti ne ha vinti ognuno, e il set non puo' essere finito prima dell'ultimo game
export function finisceSet(vinti, g = 6) {
  let a = 0, b = 0;
  for (let k = 0; k < vinti.length; k++) { const v = vinti[k]; if (v !== "A" && v !== "B") return null; v === "A" ? a++ : b++; const su = Math.max(a, b), giu = Math.min(a, b); if ((su >= g && su - giu >= 2) || su === g + 1) return { n: k + 1, conto: `${su}-${giu}`, ultimo: k === vinti.length - 1 }; }
  return null;
}
// Quanto spingono gli scambi visti nel video: lista = per ogni scambio del game la probabilita' che l'abbia vinto la prima coppia (0,5 = non si sa). Si sommano tutte le strade
// che fanno finire il game proprio a quel punto, e si vede se tornano meglio con il game alla prima coppia (positivo) o all'altra
export function spinta(lista, { parita = "oro", tb = false } = {}) {
  const n = lista.length, fino = tb ? 7 : 4, secco = tb ? 0 : parita === "oro" ? 7 : parita === "star" ? 11 : 0; if (!n) return 0; let f = new Map([["0,0", 1]]), fine = { A: 0, B: 0 };
  for (let i = 0; i < n; i++) { const g = new Map(); for (const [k, x] of f) { const [a, b] = k.split(",").map(Number); for (const v of ["A", "B"]) { const c = a + (v === "A"), d = b + (v === "B"), y = x * (v === "A" ? lista[i] : 1 - lista[i]) * 2, finito = Math.max(c, d) >= fino && (Math.abs(c - d) >= 2 || c + d === secco); if (finito) { if (i === n - 1) fine[v] += y; } else { const h = `${c},${d}`; g.set(h, (g.get(h) || 0) + y); } } } f = g; }
  return fine.A && fine.B ? Math.max(-6, Math.min(6, Math.log(fine.A / fine.B))) : 0;
}
// Quanto conta battere, dai punti che dura il game: misurato su 22 set veri. Quattro punti: 39 su 44 a chi batte. Sei: 37 su 54. Ai vantaggi: 32 su 53
const PESO = { 4: 2, 5: 1.6, 6: 0.8 }, peso = (n) => PESO[Math.max(4, n)] ?? 0.45;
// l = i game del set in ordine: { batte: "A" | "B" | null, n: punti, v: chi l'ha vinto se si sa gia', spinta: quanto gli scambi visti pendono per la coppia A }. W = chi ha vinto il set, persi = quanti dei game ancora da dire sono dell'altro
export function proponi(l, { W = null, persi = null, g = 6, aperto = false } = {}) {
  const liberi = l.map((x, i) => i).filter((i) => !l[i].v); if (!liberi.length || liberi.length > 13) return null;
  const v = l.map((x) => x.v || null), altro = W === "A" ? "B" : "A"; let meglio = null, quanto = -1e9;
  for (let k = 0; k < 1 << liberi.length; k++) {
    if (W && persi != null) { let b = 0; for (let x = k; x; x &= x - 1) b++; if ((altro === "B" ? b : liberi.length - b) !== persi) continue; } // solo le strade col conto giusto
    let s = 0, n = 0; for (let j = 0; j < liberi.length; j++) { const i = liberi[j], c = (k >> j) & 1 ? "B" : "A", x = l[i]; v[i] = c; if (W && c === altro) n++; if (x.batte && i < 2 * g) s += c === x.batte ? peso(x.n) : 0; else if (!x.batte) s += 0.01 * (c === "A"); if (x.spinta && c === "A") s += x.spinta; }
    if (s <= quanto || (W && persi != null && n !== persi) || (W && !aperto && v[v.length - 1] !== W)) continue;
    const f = finisceSet(v, g); if (f && !f.ultimo) continue; if (W && persi != null && (aperto ? f : !f)) continue; quanto = s; meglio = [...v];
  }
  return meglio;
}
