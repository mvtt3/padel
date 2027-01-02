// Regole del punteggio: FIP Rules of Padel, edizione in vigore dal 1 gennaio 2026.
// Giocatori 0 e 1 = coppia A, 2 e 3 = coppia B.

export const CONFIG = {
  parita: "oro", // vantaggi | oro | star (regola 1, opzioni 1, 3 e 2)
  gameSet: 6, // 6, oppure 4 per il mini set
  setVinti: 2, // 2 = al meglio dei tre, 1 = set unico
  terzo: "normale", // normale | tb7 | super10 (metodi alternativi 1b e 1c)
  cambio: "auto", // regola | mai | auto
};

export const altra = (c) => (c === "A" ? "B" : "A");
export const coppiaDi = (g) => (g < 2 ? "A" : "B");
const compagno = (g) => g ^ 1;

// Ordine di servizio: primo a servire, primo degli avversari, poi i compagni (regola 6.8)
export function ordineServizio(primo = 0, secondo = null) {
  const s = secondo ?? (primo < 2 ? 2 : 0);
  return [primo, s, compagno(primo), compagno(s)];
}

// Uno contro uno: si batte un game a testa. I posti dei compagni, 1 e 3, restano vuoti
// Le coppie si alternano come dice il video, quale dei due batte per primo lo dice chi carica
export const conBatte = (o, batte) => { if (!Array.isArray(batte) || !o) return o; const a = o[0] < 2 ? batte[0] : batte[1], b = o[1] < 2 ? batte[0] : batte[1]; return [a, b, compagno(a), compagno(b)]; };
export const ordineSingolo = (primo = 0) => (primo < 2 ? [0, 2, 0, 2] : [2, 0, 2, 0]);
export function inizia(cfg = {}, ordine = ordineServizio(), vicini = "A") {
  const c = { ...CONFIG, ...cfg };
  return { cfg: c, ordine, vicini, set: [], game: [0, 0], punti: [0, 0], parita: 0, tb: 0, giro: 0, giroSet: 0, vinta: null };
}

const vantaggio = (p, meta) => Math.max(p[0], p[1]) >= meta && Math.abs(p[0] - p[1]) >= 2;
const setVinti = (s, i) => s.set.filter((x) => x[i] > x[1 - i]).length;

export function battitore(s) {
  const passo = s.tb ? Math.floor((s.punti[0] + s.punti[1] + 1) / 2) : 0;
  return s.ordine[(s.giro + passo) % 4];
}

// Il punto secco: oro sul primo 40 pari, star sul terzo
export function decisivo(s) {
  if (s.tb || s.punti[0] !== s.punti[1] || s.punti[0] < 3) return false;
  return s.cfg.parita === "oro" || (s.cfg.parita === "star" && s.parita >= 3);
}

export function latoServizio(s) {
  if (decisivo(s)) return null; // sceglie chi risponde
  return (s.punti[0] + s.punti[1]) % 2 ? "sinistra" : "destra";
}

function vinceGame(s, i) {
  const p = [...s.punti];
  p[i]++;
  if (s.tb) return vantaggio(p, s.tb);
  if (decisivo(s)) return true;
  return vantaggio(p, 4);
}

function vinceSet(s, i) {
  if (!vinceGame(s, i)) return false;
  const g = [...s.game];
  g[i]++;
  return !!s.tb || vantaggio(g, s.cfg.gameSet);
}

const vincePartita = (s, i) => vinceSet(s, i) && setVinti(s, i) + 1 >= s.cfg.setVinti;

export function situazione(s) {
  const b = battitore(s);
  const cs = coppiaDi(b);
  const palle = ["A", "B"].map((c, i) => ({ game: vinceGame(s, i), set: vinceSet(s, i), partita: vincePartita(s, i) }));
  const risposta = cs === "A" ? 1 : 0;
  return {
    battitore: b,
    serve: cs,
    lato: latoServizio(s),
    vicini: s.vicini,
    decisivo: decisivo(s),
    palla: { A: palle[0], B: palle[1] },
    pallaBreak: !s.tb && palle[risposta].game,
    set: s.set.length + 1,
    game: [...s.game],
    punti: [...s.punti],
    tb: !!s.tb,
    ...(s.tb ? { tbA: s.tb } : {}), // a quanto finisce: 7, o 10 il super tie-break
    chiamata: chiamata(s),
  };
}

const NOMI = ["0", "15", "30", "40"];
export function chiamata(s) {
  const [a, b] = s.punti;
  if (s.tb || (a < 3 || b < 3) ) return s.tb ? `${a}-${b}` : `${NOMI[Math.min(a, 3)]}-${NOMI[Math.min(b, 3)]}`;
  if (a === b) return decisivo(s) ? (s.cfg.parita === "oro" ? "Punto de oro" : "Star point") : "40-40";
  return a > b ? "Vantaggio A" : "Vantaggio B";
}

// salto = nel set nuovo comincia a battere l'altra coppia, non quella a cui toccherebbe: tra amici succede. cfg.salti dice in quali set e' successo
export function gioca(s, vince, cambia = null, salto = null) {
  if (s.vinta) return s;
  const i = vince === "A" ? 0 : 1;
  const n = { ...s, set: s.set, game: [...s.game], punti: [...s.punti], evento: {} };
  const chiudeGame = vinceGame(s, i);
  const chiudeSet = vinceSet(s, i);
  n.punti[i]++;
  let cambio = false;
  if (!chiudeGame) {
    if (!s.tb && n.punti[0] === n.punti[1] && n.punti[0] >= 3) n.parita = s.parita + 1;
    if (s.tb && (n.punti[0] + n.punti[1]) % 6 === 0) cambio = true;
  } else {
    n.evento.game = vince;
    n.game[i]++;
    if ((n.game[0] + n.game[1]) % 2) cambio = true; // regola 5.1: dopo i game dispari
    const persi = s.tb ? Math.min(n.punti[0], n.punti[1]) : null;
    const soloTb = s.tb && s.game[0] + s.game[1] === 0;
    n.punti = [0, 0];
    n.parita = 0;
    n.tb = 0;
    n.giro = (s.giro + 1) % 4;
    if (chiudeSet) {
      n.evento.set = vince;
      const fine = soloTb ? [...s.punti] : [...n.game];
      if (soloTb) fine[i]++;
      n.set = [...s.set, s.tb && !soloTb ? [...fine, persi] : soloTb ? [...fine, "tb"] : fine];
      n.game = [0, 0];
      if (salto ?? s.cfg.salti?.includes(n.set.length)) { n.giro = (n.giro + 1) % 4; n.salti = [...(s.salti || []), n.set.length]; }
      if (setVinti(n, i) >= s.cfg.setVinti) {
        n.vinta = vince;
        n.evento.partita = vince;
      } else if (n.set.length === s.cfg.setVinti * 2 - 2 && s.cfg.setVinti > 1 && s.cfg.terzo !== "normale") {
        n.tb = s.cfg.terzo === "super10" ? 10 : 7;
      }
    } else if (n.game[0] === s.cfg.gameSet && n.game[1] === s.cfg.gameSet) n.tb = 7;
    else if (s.cfg.gameSet === 4 && n.game[0] === 4 && n.game[1] === 4) n.tb = 7;
  }
  if ((cambio || (cambia === true && n.evento.game)) && !n.vinta) {
    n.evento.cambio = true;
    const segue = cambia ?? s.cfg.cambio !== "mai";
    if (segue) n.vicini = altra(s.vicini);
  }
  return n;
}

export function rigioca(cfg, ordine, vicini, vincitori) {
  let s = inizia(cfg, ordine, vicini);
  const passi = [];
  for (const v of vincitori) {
    if (s.vinta) break;
    const prima = situazione(s);
    s = gioca(s, v);
    passi.push({ ...prima, vince: v, evento: s.evento, dopo: s });
  }
  return { stato: s, passi };
}

export function risultato(s) {
  const p = s.set.map((x) => (x[2] === "tb" ? `${x[0]}-${x[1]}` : x[2] != null ? `${x[0]}-${x[1]}(${x[2]})` : `${x[0]}-${x[1]}`));
  if (!s.vinta && (s.game[0] || s.game[1] || s.punti[0] || s.punti[1])) p.push(`${s.game[0]}-${s.game[1]}`);
  return p.join(" ") || "0-0";
}

// ---------- L'arbitro ----------
// Mette d'accordo quello che ha visto l'AI con le regole: tra tutte le partite possibili
// sceglie la piu' probabile. Ogni osservazione pesa, nessuna comanda da sola.
//
// osservazioni: [{ vicini: 0..1 (probabilita' che il punto sia dei vicini),
//                  serve: "vicini"|"lontani"|null, lato: "destra"|"sinistra"|null,
//                  nuovo: true|false|null, chiVicino: "A"|"B"|null, certo: "A"|"B"|null }]
const L = Math.log;
const PESI = { serve: 0.93, lato: 0.92, nuovo: 0.9, chiVicino: 0.95, battitore: 0.85 };
// Lo stesso punto della partita raggiunto da due strade ha la stessa chiave. Un numero, non un testo: e' il conto che si fa piu' volte di tutti
const ORDINI = new Map(), quale = (o) => { const k = o[0] * 64 + o[1] * 16 + o[2] * 4 + o[3]; let n = ORDINI.get(k); if (n == null) ORDINI.set(k, (n = ORDINI.size)); return n; };
const chiave = (s) => { const n = ((((((((s.game[0] * 32 + s.game[1]) * 128 + s.punti[0]) * 128 + s.punti[1]) * 64 + Number(s.parita)) * 4 + Number(s.tb)) * 64 + s.giro) * 32 + quale(s.ordine)) * 2) + (s.vicini === "A" ? 0 : 1); return s.set.length ? `${n}|${s.set.map((x) => x.join(",")).join(";")}` : n; };

export function arbitra(oss, cfg, partenze, { fascio = 240 } = {}) {
  let vivi = partenze.map((p) => ({ s: inizia(cfg, p.ordine, p.vicini), l: L(p.peso ?? 1 / partenze.length), via: null }));
  for (const o of oss) {
    const prossimi = new Map();
    for (const h of vivi) {
      if (h.s.vinta) continue;
      const q = situazione(h.s);
      let base = h.l;
      const visto = (ok, p) => (base += L(ok ? p : 1 - p));
      if (o.serve) visto((o.serve === "vicini") === (q.serve === q.vicini), PESI.serve);
      if (o.lato && q.lato) visto(o.lato === q.lato, PESI.lato);
      if (o.nuovo != null) visto(o.nuovo === (q.game[0] === h.s.game[0] && h.s.punti[0] + h.s.punti[1] === 0), o.fisso ? 0.99999 : o.deciso ? 0.995 : PESI.nuovo);
      if (o.chiVicino) visto(o.chiVicino === q.vicini, PESI.chiVicino);
      if (o.battitore != null) visto(o.battitore === q.battitore, PESI.battitore);
      for (const v of ["A", "B"]) {
        let p = v === q.vicini ? o.vicini : 1 - o.vicini;
        if (o.certo) p = o.certo === v ? 0.9999 : 0.0001;
        const l = base + L(Math.min(0.9999, Math.max(0.0001, p)));
        const primo = gioca(h.s, v);
        const auto = h.s.cfg.cambio === "auto" && primo.evento.game, strade = auto && primo.evento.cambio ? [[true, 0.6], [false, 0.4]] : auto ? [[null, 0.92], [true, 0.08]] : [[null, 1]]; // un video puo' cominciare a set iniziato: il cambio campo capita anche dopo un game "pari"
        for (const [c, pc] of strade) {
          for (const [salto, ps] of primo.evento.set && !primo.vinta && !h.s.cfg.salti ? [[false, 0.93], [true, 0.07]] : [[null, 1]]) {
          const n = c === null && salto === null ? primo : gioca(h.s, v, c, salto);
          const k = chiave(n);
          const lt = l + L(pc) + L(ps) + (o.finito == null ? 0 : L(o.finito === !!n.evento.game ? 0.9999 : 0.0001)) + (o.set == null ? 0 : L(o.set === !!n.evento.set ? 0.9999 : 0.0001)); // chi carica ha detto se con questo punto finisce il game, o il set
          const c0 = prossimi.get(k);
          if (!c0 || c0.l < lt) prossimi.set(k, { s: n, l: lt, via: { prima: h.via, v, q } });
          } }
      }
    }
    if (!prossimi.size) return null;
    vivi = [...prossimi.values()].sort((x, y) => y.l - x.l).slice(0, fascio);
  }
  const m = vivi[0];
  const passi = [];
  for (let t = m.via; t; t = t.prima) passi.push({ vince: t.v, ...t.q });
  return { passi: passi.reverse(), stato: m.s, l: m.l };
}

// Tutte le partenze possibili quando non si sa chi serve per primo o da che parte si comincia
export function partenze({ primo = null, vicini = null, singolo = false } = {}) {
  if (singolo) return (primo == null ? [0, 2] : [primo]).flatMap((p) => (vicini ? [vicini] : ["A", "B"]).map((v) => ({ ordine: ordineSingolo(p), vicini: v })));
  const chi = primo == null ? [0, 1, 2, 3] : [primo];
  const lati = vicini ? [vicini] : ["A", "B"];
  const r = [];
  for (const p of chi) for (const s of p < 2 ? [2, 3] : [0, 1]) for (const v of lati) r.push({ ordine: ordineServizio(p, s), vicini: v });
  return r;
}

// Quanto e' solido ogni punto: di quanto scende la partita migliore se quel punto va all'altra coppia
export function solidita(oss, cfg, part, esito, quali) {
  const r = {};
  for (const i of quali) {
    const o = oss[i], q = esito.passi[i], altri = oss.map((x, k) => (k === i ? { ...x, certo: altra(q.vince) } : x));
    const pv = Math.min(0.9999, Math.max(0.0001, q.vince === q.vicini ? o.vicini : 1 - o.vicini));
    const conta = (fascio) => { const alt = arbitra(altri, cfg, part, { fascio }), lAlt = alt ? alt.l - L(0.9999) + L(1 - pv) : -Infinity; return Math.round(100 / (1 + Math.exp(lAlt - esito.l))); };
    // Con poche strade aperte la migliore si puo' perdere, e un game a testa o croce sembrava sicuro: quello che pare sicuro si ricontrolla con la ricerca larga
    r[i] = conta(60); if (r[i] >= 80) r[i] = conta(240);
  }
  return r;
}

// ---------- I game ----------
// Un video si legge a pezzi e qualche lettura e' sbagliata: uno scambio diviso in due, uno perso, chi batte letto al contrario.
// Tra tutte le partite che le regole permettono si sceglie quella che va contro meno cose viste: in ogni game batte una coppia sola,
// si comincia da destra e si alterna, dopo i game dispari si cambia campo, e un game non puo' avere un numero di punti qualsiasi.
// Ogni stranezza ha un prezzo; vince la spiegazione che costa meno.
// quanti = quanti game ha avuto il set, quando chi carica ha detto il risultato: allora devono tornare quelli, e il tredicesimo e' il tie-break
const VALIDI = { oro: (n) => n >= 4 && n <= 7, vantaggi: (n) => n >= 4 && (n < 7 || n % 2 === 0), star: (n) => [4, 5, 6, 8, 10, 11].includes(n) };
const LUNGO = 24, opposta = (x) => (x === "A" ? "B" : "A"), chiBatte = (s, v) => (s === "vicini" ? v : opposta(v));
// Al posto del terzo set si puo' giocare un tie-break solo, a 7 o a 10: un video intero con un game unico, chi batte cambia come nel tie-break
// quanti = i punti giocati in tutto, quando chi carica ha detto il risultato
export function soloTieBreak(p, meta = 10, quanti = null) { return segmenta(p, "oro", quanti, meta); }
// Piu' set nello stesso video: si sa il risultato di ognuno, quindi quanti game ha e dove c'e' il tie-break. Resta da trovare dove finisce un set e comincia l'altro.
// piano = [{ n: 10 }, { n: 13 }, { solo: 10 }], e l'ultimo puo' essere { n: null } se non e' finito. Torna l'indice del primo punto di ogni set
export function tagliaSet(p, parita, piano) { const x = segmenta(p, parita, null, 0, piano); if (!x) return null; const r = [0]; let g = 0, k = 0; for (const s of piano.slice(0, -1)) { g += s.solo ? 1 : s.n; for (; k < g; k++); r.push(Math.min(...x.game[k].punti.map((y) => y.i))); } return { tagli: r, costo: x.costo }; }
export function segmenta(p, parita = "oro", quanti = null, meta = 0, piano = null) {
  const n = p.length, pausa = p.map((x, i) => (i ? x.t - p[i - 1].fine : 0)), dura = (x) => x.fine - x.t;
  const ritmo = [...pausa.slice(1)].sort((a, b) => a - b)[n >> 1] ?? 15, montato = n > 5 && ritmo < 3.5; // senza pause: i tempi stretti non dicono piu' niente
  const diTroppo = p.map((x, i) => {
    if (x.certo || x.confermato) return 1e6; const d = p[i + 1], poi = d ? d.t - x.fine : 99;
    if (d && x.lato && x.lato === d.lato && dura(x) <= 9 && poi <= 12) return montato ? 1.7 : 0.7; // prima palla sbagliata: due battute dallo stesso lato
    const vicino = p.slice(Math.max(0, i - 4), i + 5).some((y) => y.confermato) ? 1 : 0; // li' chi carica ha gia' risposto: non si toglie un altro punto buono
    return vicino + (!i || montato || pausa[i] > 6.5 ? 3.3 : pausa[i] > 4.5 ? 1.8 : 1.4) - (x.forse ? 0.8 : 0) - (x.lato ? 0 : 0.2) - (dura(x) <= 4 ? 0.1 : 0);
  });
  const buco = Math.min(45, Math.max(26, 2.2 * ritmo + 4)); // in un buco cosi' ci sta uno scambio perso
  const manca = (i) => (pausa[i] >= 60 ? 1.7 : pausa[i] >= buco ? 2 : 3.5), peso = (k) => (k <= 4 ? 0.4 : k <= 6 ? 0 : 0.3 * ((k - 6) / 2));
  const lato = (x, k) => (x.lato && (x.lato === "destra") !== (k % 2 === 1) ? 1.9 : 0);
  // un game da i in avanti, giocato con chi batte da s e la coppia v vicina: quanto costa contarci k punti
  // gira = l'AI ha visto destra e sinistra al contrario per tutto il game: succede, soprattutto con chi batte dall'altra parte. Due battute dallo stesso lato restano un indizio anche cosi'
  const allinea = (i, s, v, fino, tieni, gira = false) => {
    let A = new Float64Array(LUNGO + 1).fill(1e9); A[0] = 0; const righe = [], vie = [];
    for (let q = i; q < Math.min(n, fino ?? i + LUNGO + 4); q++) {
      const x = p[q], B = new Float64Array(LUNGO + 1).fill(1e9), W = tieni ? new Int8Array(LUNGO + 1) : null, base = (x.serve && x.serve !== s ? 3.2 : 0) + (x.chiVicino && x.chiVicino !== v ? 1.6 : 0) + (q > i && pausa[q] >= 60 ? 0.7 : 0), m = q === i ? 3 : manca(q);
      for (let k = 0; k <= LUNGO; k++) {
        let c = A[k] + diTroppo[q], w = -1;
        if (k) for (let z = 0; z < 4 && k - 1 - z >= 0; z++) { const y = A[k - 1 - z] + z * m + lato(x, gira ? k + 1 : k) + base; if (y < c) { c = y; w = z; } }
        B[k] = c; if (W) W[k] = w;
      }
      A = B; righe.push(A); vie.push(W);
    }
    return { righe, vie };
  };
  const chiude = (A, ok, primo, ultimo) => { let m = [1e9, 0, 0]; for (let k = 1; k <= LUNGO; k++) for (let z = 0; z < 3 && z < k; z++) { const buono = ok(k), c = A[k - z] + z * 3 + peso(k) + (buono ? 0 : ultimo && !p[n - 1].finito ? 0.3 : primo && !z ? 2.5 : 1e6); if (c < m[0]) m = [c, k, z]; } return m; };
  // punti gia' detti a mano: quando uno arriva a quattro con due di scarto il game e' chiuso, e non si va oltre
  const oltre = p.map((_, i) => { const c = { A: 0, B: 0 }; for (let j = i; j < n && p[j].certo; j++) { c[p[j].certo]++; if (Math.max(c.A, c.B) >= 4 && Math.abs(c.A - c.B) >= 2) return j + 1; } return n; });
  const S = ["vicini", "lontani"], V = ["A", "B"], costi = {}, GIRA = { vicini: 1.2, lontani: 0.6 };
  for (let i = 0; i < n; i++) for (const s of S) for (const v of V) { costi[`${i}${s}${v}`] = allinea(i, s, v).righe; costi[`${i}${s}${v}g`] = allinea(i, s, v, null, false, true).righe; }
  // Il tie-break: batte uno, poi due a testa, si cambia campo ogni sei punti
  const tbFinito = (k, m) => (k >= m && k <= 2 * m - 2) || (k >= 2 * m && k % 2 === 0), TB = 40;
  const chiudeTb = (A, m, aperto) => { let r = [1e9, 0, 0]; for (let k = 1; k <= TB; k++) for (let z = 0; z < 3 && z < k; z++) { const c = A[k - z] + z * 3 + (meta && quanti ? (k === quanti ? 0 : 1e6) : tbFinito(k, m) ? 0 : aperto ? 0.6 : 1e6); if (c < r[0]) r = [c, k, z]; } return { costo: r[0], k: r[1], z: r[2] }; };
  const nelTb = (s, v, fermi) => (k) => { const vicina = !fermi && Math.floor((k - 1) / 6) % 2 ? opposta(v) : v, chi = Math.floor(k / 2) % 2 ? opposta(chiBatte(s, v)) : chiBatte(s, v); return { serve: chi === vicina ? "vicini" : "lontani", lato: k % 2 ? "destra" : "sinistra", vicina }; };
  // lo stesso tie-break serve a molte strade: si calcola una volta sola
  const gia = new Map(), tieBreak = (i, s, v, fermi) => { const h = `${i}${s}${v}${+fermi}`; let r = gia.get(h); if (!r) gia.set(h, (r = calcolaTb(i, s, v, fermi))); return r; };
  const calcolaTb = (i, s, v, fermi) => {
    const di = nelTb(s, v, fermi), E = Array.from({ length: TB + 1 }, (_, k) => (k ? di(k) : null)); let A = new Float64Array(TB + 1).fill(1e9); A[0] = 0; const vie = [], file = [];
    for (let q = i; q < n; q++) {
      const x = p[q], B = new Float64Array(TB + 1).fill(1e9), W = new Int8Array(TB + 1), m = manca(q), t = diTroppo[q];
      for (let k = 0; k <= TB; k++) {
        let c = A[k] + t, w = -1;
        if (k) { const e = E[k], base = (x.serve && x.serve !== e.serve ? 3.2 : 0) + (x.chiVicino && x.chiVicino !== e.vicina ? 1.6 : 0) + lato(x, k); for (let z = 0; z < 4 && k - 1 - z >= 0; z++) { const y = A[k - 1 - z] + z * m + base; if (y < c) { c = y; w = z; } } }
        B[k] = c; W[k] = w;
      }
      A = B; vie.push(W); if (piano) file.push(A);
    }
    return { ...chiudeTb(A, meta || 7, !p[n - 1].finito), vie, di, ...(piano ? { file } : {}) };
  };
  const esce = (s, v, j, k, z, tb, gira, i = 0) => {
    const { vie } = tb || allinea(i, s, v, j, true, gira), punti = []; let q = k - z;
    for (let r = j - 1; r >= i; r--) { const w = vie[r - i][q]; if (w < 0) punti.unshift({ i: r, via: true, prezzo: diTroppo[r] }); else { punti.unshift({ i: r, k: q, prima: w }); q -= 1 + w; } }
    return { serve: s, vicina: v, k, dopo: z, punti, ...(tb ? { tb: true } : {}), di: tb ? tb.di : (x) => ({ serve: s, lato: x % 2 ? "destra" : "sinistra", vicina: v }) };
  };
  if (meta) { let m = null; for (const s of S) for (const v of V) for (const fermi of [false, true]) { const t = tieBreak(0, s, v, fermi), c = t.costo + (fermi ? 1.2 : 0); if (!m || c < m.c) m = { c, s, v, t }; } return m && m.c < 1e5 ? { regola: null, costo: m.c, game: [esce(m.s, m.v, n, m.t.k, m.t.z, m.t, false)] } : null; }
  const meno = (a, b, p) => (b && b[0] + p < a[0] ? [b[0] + p, b[1], b[2], true] : a);
  const cerca = (conta) => { let meglio = null;
  for (const [regola, ok] of Object.entries(VALIDI)) for (const fermi of [false, true]) {
    const D = Array.from({ length: n + 1 }, () => new Map()), max = quanti ?? 13;
    const fine = {}; const game = (i, s, v, fatto) => { const h = `${i}${s}${v}`, R = costi[h], RG = costi[h + "g"], F = (fine[h] ??= []); for (let j = i + 1; j <= Math.min(oltre[i], i + R.length); j++) { const m = (F[j - i] ??= meno(chiude(R[j - i - 1], ok, i === 0, j === n), RG && chiude(RG[j - i - 1], ok, i === 0, j === n), GIRA[s])); if (m[0] < 1e5) fatto(j, m); } };
    const stato = (j, s, v, dopo, c, via, g = 1) => { const k = s + v + +dopo + (conta ? g : ""), o = D[j].get(k); if (!o || c < o.c) D[j].set(k, { s, v, dopo, c, via, g }); };
    for (const s of S) for (const v of V) game(0, s, v, (j, m) => { for (const dopo of fermi ? [false] : [true, false]) stato(j, s, v, dopo, m[0] + (regola === parita ? 0 : 3) + (fermi ? 1.2 : dopo ? 0 : 1) + (v === "B" ? 0.3 : 0), { i: 0, j, s, v, k: m[1], z: m[2], gira: m[3], prima: null }); });
    for (let i = 1; i < n; i++) for (const o of [...D[i].values()]) for (const cambia of fermi ? [false] : [true, false]) {
      if (conta && o.g >= max) continue;
      const v = cambia ? opposta(o.v) : o.v, s = chiBatte(o.s, o.v) === v ? "lontani" : "vicini", w = pausa[i];
      const c = o.c + (fermi || cambia === o.dopo ? 0 : 2.4) + (cambia ? (w < 15 ? 0.8 : w >= 45 ? -0.3 : 0) : w >= 75 ? 0.5 : 0);
      if (conta && o.g === 12) { const t = tieBreak(i, s, v, fermi); if (t.costo < 1e5) stato(n, s, v, false, c + t.costo, { i, j: n, s, v, k: t.k, z: t.z, tb: t, prima: o.via }, 13); continue; }
      game(i, s, v, (j, m) => stato(j, s, v, !cambia && !fermi, c + m[0], { i, j, s, v, k: m[1], z: m[2], gira: m[3], prima: o.via }, o.g + 1));
    }
    for (const o of D[n].values()) if ((quanti == null || !conta || o.g === quanti) && (!meglio || o.c < meglio.c - 1e-9)) meglio = { c: o.c, via: o.via, regola };
  }
  return meglio; };
  if (piano) return segui();
  // Tutta la partita in una volta. Si tiene il conto dei game: dove il piano dice che finisce un set si ricomincia da zero col cambio campo, e chi batte puo' non essere chi toccherebbe
  function segui() {
    const fini = new Map(), tb = new Map(); let g = 0; for (const s of piano) { if (s.solo) { tb.set(g, s.solo); g++; } else if (s.n) { if (s.n === 13) tb.set(g + 12, 7); g += s.n; } else g = Infinity; fini.set(g, s.solo ? 1 : s.n || 0); } const tot = g, attesi = piano.reduce((x, s) => x + (s.solo ? 2.5 : s.n || 8), 0); let meglio = null;
    for (const [regola, ok] of Object.entries(VALIDI)) for (const fermi of [false, true]) {
      const D = Array.from({ length: n + 1 }, () => new Map()), fine = {}, K = (s, v, dopo, g) => (((g * 2 + (s === "vicini" ? 1 : 0)) * 2) + (v === "A" ? 1 : 0)) * 2 + (dopo ? 1 : 0);
      const stato = (j, s, v, dopo, c, via, g) => { if (g > tot || Math.abs(g - (attesi * j) / n) > 6) return; const k = K(s, v, dopo, g), o = D[j].get(k); if (!o || c < o.c) D[j].set(k, { s, v, dopo, c, via, g }); };
      const avanti = (i, s, v, c, via, g, poi) => {
        if (tb.has(g)) { const m = tb.get(g), t = tieBreak(i, s, v, fermi); for (let j = i + 5; j <= Math.min(n, i + TB); j++) { const x = chiudeTb(t.file[j - i - 1], m, j === n && !p[n - 1].finito); if (x.costo > 1e5) continue; const fv = t.di(x.k).vicina, fs = chiBatte(s, v) === fv ? "vicini" : "lontani"; stato(j, fs, fv, poi, c + x.costo, { i, j, s, v, k: x.k, z: x.z, tb: t, prima: via }, g + 1); } return; }
        const h = `${i}${s}${v}`, Q = costi[h], RG = costi[h + "g"], F = (fine[h] ??= []);
        for (let j = i + 1; j <= Math.min(oltre[i], i + Q.length); j++) { const m = (F[j - i] ??= meno(chiude(Q[j - i - 1], ok, i === 0, j === n), chiude(RG[j - i - 1], ok, i === 0, j === n), GIRA[s])); if (m[0] < 1e5) stato(j, s, v, poi, c + m[0], { i, j, s, v, k: m[1], z: m[2], gira: m[3], prima: via }, g + 1); }
      };
      for (const s of S) for (const v of V) avanti(0, s, v, (regola === parita ? 0 : 3) + (fermi ? 1.2 : 0) + (v === "B" ? 0.3 : 0), null, 0, true);
      for (let i = 1; i < n; i++) for (const o of [...D[i].values()]) {
        if (o.g >= tot) continue; const nuovo = fini.has(o.g), attesa = nuovo ? fini.get(o.g) % 2 === 1 : o.dopo, w = pausa[i];
        for (const cambia of fermi ? [false] : [true, false]) for (const salta of nuovo ? [false, true] : [false]) {
          const v = cambia ? opposta(o.v) : o.v, tocca = salta ? chiBatte(o.s, o.v) : opposta(chiBatte(o.s, o.v)), s = tocca === v ? "vicini" : "lontani";
          avanti(i, s, v, o.c + (fermi || cambia === attesa ? 0 : 2.4) + (salta ? 2.6 : 0) + (cambia ? (w < 15 ? 0.8 : w >= 45 ? -0.3 : 0) : w >= 75 && !nuovo ? 0.5 : 0) - (nuovo ? Math.min(1, w / 60) + 4 * Math.max(0, Math.min(1, (w - 45) / 60)) : 0), o.via, o.g, nuovo || !cambia);
        }
      }
      for (const o of D[n].values()) if ((tot === Infinity ? o.g > Math.max(...[...fini.keys()].filter((x) => x < Infinity), 0) : o.g === tot) && (!meglio || o.c < meglio.c - 1e-9)) meglio = { c: o.c, via: o.via, regola };
    }
    if (!meglio) return null; const G = []; for (let x = meglio.via; x; x = x.prima) G.unshift(x);
    return { regola: meglio.regola, costo: meglio.c, game: G.map(({ i, j, s, v, k, z, tb, gira }) => esce(s, v, j, k, z, tb, gira, i)) };
  }
  const lunghi = (x) => { let g = 0; for (let y = x?.via; y; y = y.prima) g++; return g; };
  let meglio = cerca(false); const g = lunghi(meglio);
  // contare anche i game costa tempo: si fa solo se il numero non torna, o se c'e' odore di tie-break
  if (quanti != null ? g !== quanti || quanti === 13 : g >= 12) { const x = cerca(true); if (x && (quanti != null || !meglio || x.c < meglio.c + 0.5)) meglio = x; }
  if (!meglio) return null;
  const G = []; for (let x = meglio.via; x; x = x.prima) G.unshift(x);
  // si ripercorre ogni game per sapere quali punti sono di troppo e dove ne mancano
  return { regola: meglio.regola, costo: meglio.c, game: G.map(({ i, j, s, v, k, z, tb, gira }) => esce(s, v, j, k, z, tb, gira, i)) };
}
