// Dal video ai fotogrammi, tutto nel telefono: il video non viene mai caricato da nessuna parte.
import { Lettore } from "./lettore.js";
const MAX_PIXEL = 1.15e6; // per i finali
const LATO = 2576, TESSERE = 4784; // l'immagine piu' grande che Claude guarda senza rimpicciolirla: lato in pixel e quadratini da 28
export const mmss = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;
// Per chi legge: oltre l'ora si scrivono le ore
export const orario = (s) => (s < 3600 ? mmss(s) : `${Math.floor(s / 3600)}:${String(Math.floor((s % 3600) / 60)).padStart(2, "0")}:${String(Math.floor(s % 60)).padStart(2, "0")}`);
export const secondi = (t) => String(t).trim().split(":").reduce((n, x) => n * 60 + Number(x), 0);

const aspetta = (el, ev, ms, msg) => new Promise((ok, no) => {
  const fine = (f) => (x) => { clearTimeout(t); el.removeEventListener(ev, bene); el.removeEventListener("error", male); f(x); };
  const bene = fine(ok), male = fine(() => no(new Error(msg)));
  const t = setTimeout(() => male(), ms);
  el.addEventListener(ev, bene); el.addEventListener("error", male);
});

// Il lettore veloce si usa solo se da' le stesse immagini del video vero. Se e' il video vero che non si muove, o da' solo nero, si crede al lettore
async function stesse(s, l) {
  const c = Object.assign(document.createElement("canvas"), { width: 48, height: 27 }), g = c.getContext("2d", { willReadFrequently: true }), px = (v) => { g.clearRect(0, 0, 48, 27); g.drawImage(v, 0, 0, 48, 27); return g.getImageData(0, 0, 48, 27).data; };
  const luce = (d) => { let n = 0; for (let i = 0; i < d.length; i += 4) n += d[i] + d[i + 1] + d[i + 2]; return n / (d.length / 4) / 3; };
  for (const t of [Math.min(4, s.durata * 0.3), s.durata * 0.7]) {
    let mio = null; const manca = await l.scorri([t], (_, v) => { mio = v.videoWidth === s.w && v.videoHeight === s.h ? px(v) : null; }); if (manca.length || !mio) return false;
    try { await s.vaiVideo(t); } catch { return "solo"; }
    const suo = px(s.el); if (luce(suo) < 3 && luce(mio) > 12) return "solo"; let d = 0; for (let i = 0; i < suo.length; i++) d += Math.abs(suo[i] - mio[i]); if (d / suo.length > 12) return false;
  }
  return true;
}
const GUASTO = "Formato del video non supportato da questo browser. Su iPhone attiva Impostazioni, Fotocamera, Formati, Più compatibile, oppure usa un altro browser.";
export class Sorgente {
  // gemello = lo stesso video gia' aperto da un'altra parte: il lettore c'e' gia' e si sa se va bene. Il video del browser allora si accende solo se serve: sul telefono pesa
  static async apri(file, gemello) {
    const s = new Sorgente(); s.file = file; s.url = URL.createObjectURL(file);
    if (gemello?.lettore && !gemello.lettore.guasto) { const { w, h, durata, lettore, solo } = gemello; return Object.assign(s, { w, h, durata, lettore, solo }); }
    // Due strade insieme, il video del browser e il nostro lettore: ne basta una. Se il nostro legge bene, l'altro lo si aspetta solo qualche secondo
    const nostro = gemello ? Promise.resolve(null) : Lettore.apri(file).then(async (l) => (l && (await l.prova()) ? l : null)).catch((x) => { console.warn("lettore", x?.message || x); return null; });
    const suo = s.accendi().then(() => true, (x) => { console.warn("video", x?.message || x); return false; });
    const va = await Promise.race([suo, nostro.then((l) => (l ? new Promise((ok) => setTimeout(() => ok(false), 7000)) : suo))]), l = await nostro;
    if (!va && !l) { s.chiudi(); throw new Error(GUASTO); }
    const uguali = l && va ? await stesse(s, l).catch(() => false) : "solo"; if (l && uguali) s.lettore = l;
    if (l && uguali === "solo") { s.spegniVideo(); s.solo = true; s.w = l.w; s.h = l.h; s.durata = l.durata; await s.vai(Math.min(1, s.durata / 2), 1.1); }
    return s;
  }
  // Il video del browser
  async accendi() {
    const v = (this.el = document.createElement("video")); this.v ??= v; v.muted = true; v.playsInline = true; v.preload = "auto"; v.src = this.url; v.load();
    await aspetta(v, "loadedmetadata", 30000, GUASTO); if (!v.videoWidth) throw new Error(GUASTO);
    this.w ??= v.videoWidth; this.h ??= v.videoHeight; this.durata ??= v.duration; await this.vaiVideo(Math.min(1, this.durata / 2));
  }
  spegniVideo() { const v = this.el; if (!v) return; if (this.v === v) this.v = null; this.el = null; v.removeAttribute("src"); v.load(); }
  // Chi mette in pausa si aspetta che si fermi li': si guarda a ogni fotogramma, non alla fine del foglio
  fermo() { if (this.stop?.aborted) throw { code: "cancelled" }; }
  // Sposta il video all'istante t: poi this.v e' quello da disegnare. largo = quanto si puo' sbagliare per fare prima
  async vai(t, largo = 0) {
    this.fermo();
    const x = Math.max(0, Math.min(this.durata - 0.05, t));
    if (this.lettore && !this.lettore.guasto) { let f = null; await this.lettore.scorri([x], (_, v) => { f = v.clone ? Object.assign(v.clone(), { videoWidth: v.videoWidth, videoHeight: v.videoHeight }) : v; }, largo); if (f) { if (this.v !== f) this.lascia(); this.v = f; return; } }
    await this.vaiVideo(t); this.lascia(); this.v = this.el;
  }
  lascia() { if (this.v && this.v !== this.el) this.v.close?.(); }
  // Passa tanti istanti di fila: fai(i, fotogramma) disegna subito
  async scorri(tempi, fai, largo = 0) {
    this.fermo(); const suo = fai; fai = (i, v) => { this.fermo(); suo(i, v); };
    let resta = tempi.map((_, i) => i); if (this.lettore && !this.lettore.guasto) resta = await this.lettore.scorri(tempi, fai, largo);
    for (const i of resta) { this.fermo(); await this.vaiVideo(tempi[i]); fai(i, this.el); }
  }
  // Fino a che punto ci si accontenta del fotogramma intero piu' vicino: i telefoni ne mettono uno al secondo
  get largo() { const p = this.lettore?.passo ?? 9; return p <= 1.05 ? 0.55 : 0.2; }
  async vaiVideo(t) {
    const x = Math.max(0, Math.min(this.durata - 0.05, t)), msg = `Lettura del video interrotta al minuto ${mmss(x)}`; if (this.solo) throw new Error(msg); if (!this.el) await this.accendi(); const v = this.el; if (!v) throw new Error(msg);
    if (Math.abs(v.currentTime - x) < 0.004 && v.readyState >= 2) return;
    // certi iPhone non preparano le immagini finche' il video non parte: se tarda gli si da' una spinta
    const p = aspetta(v, "seeked", 20000, msg), spinta = setTimeout(() => v.play().then(() => v.pause(), () => {}), 2500);
    v.currentTime = x;
    try { await p; } finally { clearTimeout(spinta); }
  }
  chiudi() { this.lascia(); this.v = null; this.spegniVideo(); URL.revokeObjectURL(this.url); }

  // area in percentuale: { su, giu, sx, dx }
  ritaglio(area) {
    const x = (this.w * area.sx) / 100, y = (this.h * area.su) / 100;
    return [x, y, (this.w * area.dx) / 100 - x, (this.h * area.giu) / 100 - y];
  }
  async foglio(tempi, area, colonne, larg, righe) {
    const [, , w0, h0] = this.ritaglio(area), alt = Math.round((larg * h0) / w0);
    const c = document.createElement("canvas");
    c.width = larg * colonne; c.height = alt * righe;
    const g = c.getContext("2d");
    g.fillStyle = "#000"; g.fillRect(0, 0, c.width, c.height);
    g.imageSmoothingQuality = "high"; g.textBaseline = "top"; const fs = Math.max(17, Math.round(larg / 26)); g.font = `bold ${fs}px sans-serif`;
    const interi = tempi.every((x) => Number.isInteger(x)), buoni = tempi.map((_, i) => i).filter((i) => tempi[i] >= 0 && tempi[i] <= this.durata);
    await this.scorri(buoni.map((i) => tempi[i]), (k, v) => {
      const i = buoni[k], t = tempi[i], cx = (i % colonne) * larg, cy = Math.floor(i / colonne) * alt, W = v.videoWidth, H = v.videoHeight;
      if (this.guardo) this.spia?.(t, v, this.dove?.(t).i ?? 0);
      g.drawImage(v, (W * area.sx) / 100, (H * area.su) / 100, (W * (area.dx - area.sx)) / 100, (H * (area.giu - area.su)) / 100, cx, cy, larg, alt);
      const s = interi ? mmss(t) : `${mmss(t)}.${Math.floor((t % 1) * 10)}`, m = g.measureText(s).width;
      g.fillStyle = "#000"; g.fillRect(cx, cy, m + 8, fs + 5);
      g.fillStyle = "#ff0"; g.fillText(s, cx + 4, cy + 3);
    }, interi ? this.largo : 0);
    // un video sgranato o con la rete in primo piano pesa di piu': oltre un megabyte e mezzo il server lo rifiuterebbe, quindi si comprime un po'
    let blob = null; for (const q of [0.86, 0.72, 0.58, 0.45]) { blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", q)); if (!blob || blob.size <= 1.5e6) break; }
    c.width = c.height = 0;
    return { blob, w: larg * colonne, h: alt * righe };
  }
  // Misure provate su 16 set col punteggio noto: 42000 pixel a fotogramma trovano gli stessi punti di 58000 e costano il 30% in meno.
  // Col telefono basso il campo e' una striscia: sotto i 75 pixel d'altezza i giocatori diventano puntini e si perde un punto su cinque
  passoPanoramica(area) {
    const [, , w, h] = this.ritaglio(area), lontano = w / this.w < 0.85; // un campo piccolo nel quadro si manda grande come gli altri, o i giocatori diventano puntini
    const giusta = Math.max(140, Math.round(Math.min(lontano ? 322 : Math.max(290, 336 * (w / this.w)), w, Math.sqrt((42000 * w) / h)))), pieno = Math.max(giusta, Math.round(Math.min(w, (75 * w) / h)));
    // dove le figure sono alte si puo' mandare un po' piu' piccolo e si trova lo stesso, sotto gli 82 pixel di altezza no: li' i lontani sono gia' puntini
    const larg = Math.round(pieno * Math.max(0.84, Math.min(1, (82 * w) / (pieno * h))));
    const colonne = Math.max(2, Math.min(8, Math.floor(LATO / larg))), alt = Math.round((larg * h) / w);
    const righe = Math.max(2, Math.min(Math.floor(LATO / alt), Math.floor((Math.floor(TESSERE / Math.ceil((colonne * larg) / 28)) * 28) / alt), Math.floor(210 / colonne)));
    // dove le figure sono alte bastano due fotogrammi ogni tre secondi: stessi scambi su 370 (1 gennaio 2027), un terzo di immagini in meno. quanto = i secondi che riempiono righe intere
    const rado = (pieno * h) / w >= 90; if (!rado) return { larg, alt, colonne, righe, secondi: righe * colonne };
    let quanto = 3; while ((quanto * 2) % (3 * colonne)) quanto += 3;
    return { larg, alt, colonne, righe, rado, quanto, secondi: Math.floor((righe * colonne * 1.5) / quanto) * quanto };
  }
  // i fotogrammi piccoli che servono a trovare i punti. quanti = meno secondi di un foglio pieno, rado = due ogni tre secondi invece di uno al secondo
  async panoramica(da, area, quanti, rado = false) {
    const p = this.passoPanoramica(area), tempi = Array.from({ length: quanti || p.secondi }, (_, i) => i).filter((i) => !rado || i % 3 !== 2), righe = rado ? Math.ceil(tempi.length / p.colonne) : Math.min(p.righe, Math.ceil(tempi.length / p.colonne)); this.guardo = true;
    if (!rado) for (let i = tempi.length; i < righe * p.colonne; i++) tempi.push(i);
    try { return await this.foglio(tempi.slice(0, righe * p.colonne).map((i) => da + i), area, p.colonne, p.larg, righe); } finally { this.guardo = false; }
  }
  // un tratto solo, coi fotogrammi piu' grandi che ci stanno in un'immagine: serve a riguardare uno scambio troppo lungo per essere vero
  ravvicinato(da, a, area) {
    const [, , w, h] = this.ritaglio(area), n = Math.max(1, Math.round(a - da)); let larg = Math.round(Math.min(w, 620, Math.sqrt(((3.5e6 / n) * w) / h))), colonne, righe;
    for (;;) { colonne = Math.max(2, Math.min(8, Math.floor(LATO / larg))); righe = Math.ceil(n / colonne); if (righe * Math.round((larg * h) / w) <= LATO || larg < 120) break; larg = Math.round(larg * 0.94); }
    return this.foglio(Array.from({ length: n }, (_, i) => da + i), area, colonne, larg, righe);
  }
  // nove istanti sparsi, fotogramma intero: solo per capire se il video si vede
  sguardo(da, a) { return this.foglio(Array.from({ length: 9 }, (_, i) => da + ((i + 0.5) * (a - da)) / 9), { su: 0, giu: 100, sx: 0, dx: 100 }, 3, Math.min(640, this.w), 3); }
  misuraFinale(area) {
    const [, , w, h] = this.ritaglio(area);
    return Math.round(Math.min(w, Math.sqrt(MAX_PIXEL / 8 / (h / w))));
  }
  // il finale: 12 fotogrammi, 4 al secondo, attorno alla fine, poi 4 di reazioni
  async finale(fine, area) {
    const t = [...Array.from({ length: 12 }, (_, i) => fine - 2 + i * 0.25), fine + 1.5, fine + 2.5, fine + 3.5, fine + 4.5], l = this.misuraFinale(area);
    return [await this.foglio(t.slice(0, 8), area, 2, l, 4), await this.foglio(t.slice(8), area, 2, l, 4)];
  }
  // per i dubbi: gli ultimi 2 secondi, 8 fotogrammi al secondo
  async fitto(fine, area) {
    const t = Array.from({ length: 16 }, (_, i) => fine - 1.5 + i * 0.125), l = this.misuraFinale(area);
    return [await this.foglio(t.slice(0, 8), area, 2, l, 4), await this.foglio(t.slice(8), area, 2, l, 4)];
  }
  // Le figure dei giocatori, ritagliate dove sono stati toccati: servono quando le maglie sono uguali
  async figure({ punti }, nomi) {
    const L = 220, A = 440, c = document.createElement("canvas"), chi = punti.map((p, i) => [p, i]).filter(([p]) => p);
    if (!chi.length || (await this.vai(chi[0][0][2])) === false) return null;
    c.width = L * chi.length; c.height = A;
    const g = c.getContext("2d"), W = this.v.videoWidth, H = this.v.videoHeight;
    g.fillStyle = "#000"; g.fillRect(0, 0, c.width, A); g.imageSmoothingQuality = "high"; g.textBaseline = "top"; g.font = "bold 24px sans-serif";
    for (const [k, [[x, y, t], i]] of chi.entries()) { // ognuno puo' essere stato toccato in un momento diverso
      if (k && (await this.vai(t)) === false) return null;
      const h = H * (i < 2 ? 0.44 : 0.2), w = h / 2; // chi e' dalla parte del telefono e' piu' grande
      const sx = Math.max(0, Math.min(W - w, (W * x) / 100 - w / 2)), sy = Math.max(0, Math.min(H - h, (H * y) / 100 - h / 2));
      g.drawImage(this.v, sx, sy, w, h, k * L, 0, L - 4, A);
      const s = `${i + 1} ${nomi[i]}`.slice(0, 15); g.fillStyle = "#000"; g.fillRect(k * L, 0, g.measureText(s).width + 12, 32); g.fillStyle = "#ff0"; g.fillText(s, k * L + 6, 4);
    }
    const blob = await new Promise((ok) => c.toBlob(ok, "image/jpeg", 0.88)); const r = { blob, w: c.width, h: A }; c.width = c.height = 0; return r;
  }
  // Propone il ritaglio guardando dove si muove qualcosa
  async areaMossa() {
    const W = 64, H = 36, c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d", { willReadFrequently: true }), mosso = new Float32Array(W * H);
    const n = 10, da = this.durata * 0.08, passo = (this.durata * 0.84) / n;
    for (let i = 0; i < n; i++) {
      let prima = null;
      for (let k = 0; k < 3; k++) {
        await this.vai(da + i * passo + k * 0.5);
        g.drawImage(this.v, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data, l = new Float32Array(W * H);
        for (let j = 0; j < l.length; j++) l[j] = d[j * 4] * 0.3 + d[j * 4 + 1] * 0.6 + d[j * 4 + 2] * 0.1;
        if (prima) {
          const qui = l.map((x, j) => (Math.abs(x - prima[j]) > 14 ? 1 : 0)), n = qui.reduce((a, b) => a + b, 0);
          if (n < l.length * 0.3) for (let j = 0; j < l.length; j++) mosso[j] += qui[j]; // se si muove tutto e' il telefono, non il gioco
        }
        prima = l;
      }
    }
    return riquadro(mosso, W, H);
  }
}

// I video di una partita, uno per set, visti come un tempo solo. Un pezzo puo' mancare (il set di ieri, gia' letto).
export class Unita extends Sorgente {
  constructor(parti, durate) {
    super();
    this.parti = parti; this.durate = durate || parti.map((p) => p.durata);
    this.inizi = this.durate.map((_, i) => this.durate.slice(0, i).reduce((a, b) => a + b, 0));
    this.durata = this.durate.reduce((a, b) => a + b, 0);
    const p = parti.find(Boolean); this.w = p.w; this.h = p.h; this.v = p.v; this.prima = p;
  }
  dove(t) { let i = this.inizi.length - 1; while (i > 0 && t < this.inizi[i]) i--; return { i, t: t - this.inizi[i], parte: this.parti[i] }; }
  async vai(t, largo = 0) { this.fermo(); const d = this.dove(Math.max(0, Math.min(this.durata - 0.05, t))); if (!d.parte) return false; await d.parte.vai(d.t, largo); this.v = d.parte.v; return true; }
  get largo() { return Math.min(...this.parti.filter(Boolean).map((p) => p.largo)); }
  async scorri(tempi, fai, largo = 0) {
    const g = new Map(); tempi.forEach((t, k) => { const d = this.dove(Math.max(0, Math.min(this.durata - 0.05, t))); if (d.parte) (g.get(d.parte) || g.set(d.parte, []).get(d.parte)).push([k, d.t]); });
    for (const [p, l] of g) { this.fermo(); await p.scorri(l.map((x) => x[1]), (i, v) => { this.fermo(); fai(l[i][0], v); }, largo); }
  }
  chiudi() { for (const p of this.parti) p?.chiudi(); }
  async areaMossa() {
    const a = []; for (const p of this.parti) if (p) { p.stop = this.stop; try { a.push(await p.areaMossa()); } finally { p.stop = null; } }
    return { su: Math.min(...a.map((x) => x.su)), giu: Math.max(...a.map((x) => x.giu)), sx: Math.min(...a.map((x) => x.sx)), dx: Math.max(...a.map((x) => x.dx)) };
  }
}

export function riquadro(mosso, W, H) {
  const righe = Array(H).fill(0), col = Array(W).fill(0);
  mosso.forEach((v, j) => { righe[Math.floor(j / W)] += v; col[j % W] += v; });
  const tot = righe.reduce((a, b) => a + b, 0);
  if (tot < 20) return { su: 0, giu: 100, sx: 0, dx: 100 };
  const estremi = (a, q) => { let s = 0, i = 0; while (s + a[i] < tot * q) s += a[i++]; let e = 0, j = a.length - 1; while (e + a[j] < tot * q) e += a[j--]; return [i, j + 1]; };
  const [r0, r1] = estremi(righe, 0.02), [c0, c1] = estremi(col, 0.004);
  const P = (v, n) => Math.round((100 * v) / n);
  return { su: Math.max(0, P(r0, H) - 5), giu: Math.min(100, P(r1, H) + 5), sx: Math.max(0, P(c0, W) - 3), dx: Math.min(100, P(c1, W) + 3) };
}
