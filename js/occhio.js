// Mentre il video si prepara per l'analisi, il telefono guarda anche dove stanno i giocatori. E' gratis: lo fa da solo.
// Se il telefono e' lento salta qualche fotogramma, senza rallentare il resto. Se qualcosa non va, la partita esce lo stesso senza mappe.
import { proietta, buona, camAl } from "./campo.js";
import { casa } from "./store.js";
import { Sorgente } from "./video.js";
const N = 416;
export class Occhio {
  constructor() { this.attese = new Map(); this.n = 0; this.camere = {}; this.tracce = []; this.occupato = false; this.spento = false; }
  apriLavoro() {
    this.w = new Worker(new URL("./occhio-lavoro.js", import.meta.url), { type: "module" });
    this.w.onmessage = ({ data }) => { const p = this.attese.get(data.id); this.attese.delete(data.id); if (data.errore) p?.[1](new Error(data.errore)); else p?.[0](data); };
    this.w.onerror = (e) => { e.preventDefault?.(); this.spegni("lavoro"); };
  }
  async apri() {
    this.apriLavoro();
    await this.chiedi({ op: "accendi", base: new URL("occhio/", casa || new URL("..", import.meta.url)).href }, [], 60000);
    this.a = Object.assign(document.createElement("canvas"), { width: N, height: N }); this.ga = this.a.getContext("2d", { willReadFrequently: true }); this.ga.imageSmoothingQuality = "high";
    return this;
  }
  // Un'occhiata appena scelto il video: gratis e in pochi secondi, prima di spendere qualcosa
  static async esamina(p) {
    const note = []; if (p.h > p.w) note.push(["Il video è in verticale", "In verticale il campo risulta piccolo e i lati restano fuori. Per il prossimo video tieni il telefono in orizzontale."]);
    if (Math.min(p.w, p.h) < 700) note.push(["Risoluzione bassa", "Usa il video originale della galleria. I video inviati su WhatsApp perdono qualità."]);
    const o = new Occhio(); let cam = null, s = null; // il video si riapre a parte: quello della schermata resta libero
    try { s = await Sorgente.apri(p.file, p); o.apriLavoro(); cam = await o.campo(s, 0, s.durata, 0); if (o.luce != null && o.luce < 38) note.push(["Luce insufficiente", "Con poca luce i giocatori sono più difficili da riconoscere."]); if (!cam && o.luce != null) note.push(["Linee del campo poco visibili", "Nel video si devono vedere la rete e la linea di servizio, con il telefono fermo dietro il vetro di fondo. Con questo video le mappe non sono disponibili e alcuni punti potrebbero mancare."]); }
    catch (x) { console.warn("esame", x?.message || x); } finally { o.spegni("fine"); s?.chiudi(); }
    return { note, cam };
  }
  chiedi(m, pezzi = [], ms = 20000) { const id = ++this.n; return new Promise((ok, no) => { const t = setTimeout(() => { this.attese.delete(id); no(new Error("lento")); }, ms); this.attese.set(id, [(x) => { clearTimeout(t); ok(x); }, (x) => { clearTimeout(t); no(x); }]); this.w.postMessage({ ...m, id }, pezzi); }); }
  spegni(perche) { if (this.spento) return; this.spento = true; this.perche = perche; this.w?.terminate(); for (const [, no] of this.attese.values()) no(new Error("spento")); this.attese.clear(); }
  // Il campo di ogni video, da qualche momento sparso: i giocatori spariscono e restano le linee
  async campo(sorgente, da, a, quale) {
    if (this.spento || quale in this.camere) return; this.camere[quale] = null;
    const k = 13, W = 960, fogli = []; let H = 0, c = null, g = null;
    for (let i = 0; i < k; i++) {
      if ((await sorgente.vai(da + ((i + 0.5) * (a - da)) / k, 1.1)) === false) return;
      const v = sorgente.v; if (!c) { H = Math.round((W * v.videoHeight) / v.videoWidth / 2) * 2; c = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = c.getContext("2d", { willReadFrequently: true }); }
      g.drawImage(v, 0, 0, W, H); fogli.push(g.getImageData(0, 0, W, H).data.buffer);
    }
    c.width = c.height = 0;
    const { cam, luce, parti } = await this.chiedi({ op: "campo", fogli, W, H }, fogli, 90000).catch(() => ({})), pulita = (c) => ({ ...c, voci: undefined, W, H });
    this.luce = luce; const intera = cam && buona(cam) ? pulita(cam) : null;
    // telefono spostato a meta' partita: ogni terzo di video ha la sua posizione, dove non si e' trovata vale quella del terzo piu' vicino
    if (parti) { const T = parti.map((c, i) => c || parti[i - 1] || parti[i + 1] || parti[0] || parti[2]).map(pulita); this.camere[quale] = { ...(intera || T[0]), parti: T.map((c, i) => [i ? da + (i * (a - da)) / 3 : -1e9, i < 2 ? da + ((i + 1) * (a - da)) / 3 : 1e9, c]) }; }
    else if (intera) this.camere[quale] = intera;
    return this.camere[quale];
  }
  // Il fotogramma intero per chi e' vicino, e la meta' lontana ingrandita per gli altri due
  ritagli(v, cam, quale) {
    const g = this.ga, VW = v.videoWidth, VH = v.videoHeight; g.fillStyle = "#727272"; g.fillRect(0, 0, N, N);
    if (!cam) { const kv = Math.min(N / VW, N / VH); g.drawImage(v, 0, 0, VW * kv, VH * kv); return { vicino: g.getImageData(0, 0, N, N).data.buffer, lontano: null, cam: null, W: VW, H: VH, kv }; }
    const { W, H } = cam, sx = VW / W, sy = VH / H, G = (this.geo ??= new Map()), geo = G.get(cam) || G.set(cam, misure(cam)).get(cam);
    g.drawImage(v, 0, 0, W * geo.kv, H * geo.kv); const vicino = g.getImageData(0, 0, N, N).data.buffer;
    g.fillRect(0, 0, N, N); for (const [x, y] of [[geo.x0, 0], [geo.x1, geo.meta]]) g.drawImage(v, x * sx, geo.y0 * sy, geo.l * sx, geo.h * sy, 0, y, geo.l * geo.kl, geo.alta); return { vicino, lontano: g.getImageData(0, 0, N, N).data.buffer, geo, cam, W, H };
  }
  // C'e' qualcuno nel video? Sette momenti lungo tutta la durata, pochi secondi. Torna quante persone si vedono ogni volta, null se non si e' potuto guardare. Prima del campo: cercarlo dove non c'e' e' lento
  static async gente(p) {
    const o = new Occhio(), n = []; let s = null;
    try { s = await Sorgente.apri(p.file, p); await o.apri(); for (let i = 0; i < 7; i++) { if ((await s.vai(((i + 0.5) * p.durata) / 7, 1.1)) === false) break; const d = o.ritagli(s.v, null, 0), { chi } = await o.chiedi({ op: "foto", ...d }, [d.vicino]); n.push(chi.length); if (n.length === 3 && n.every((x) => x > 1)) break; } } catch (x) { console.warn("gente", x?.message || x); return null; } finally { o.spegni("fine"); s?.chiudi(); }
    return n.length > 2 ? n : null;
  }
  // Le foto dove si vedono tutti: si guardano una decina di momenti all'inizio e si tengono dalla migliore alla peggiore
  static async foto(p, cam, vai, entro = 65, ecco = null) {
    const o = new Occhio(), l = []; let s = null;
    try {
      s = await Sorgente.apri(p.file, p); await o.apri(); const fine = Math.min(p.durata - 1, entro), tc = Object.assign(document.createElement("canvas"), { width: 26, height: 26 }), tg = tc.getContext("2d", { willReadFrequently: true });
      const TEMPI = [6, 12, 3, 18, 25, 32, 40, 48, 56, 64, 9, 15, 21, 28, 36, 44, 52, 60, 1, 34, 23, 46, 30, 58].filter((x) => x < fine);
      for (const [n, t] of TEMPI.entries()) {
        if (vai && !vai()) break; if ((await s.vai(t, 1.1)) === false) break; const d = o.ritagli(s.v, camAl(cam, t), 0), { chi } = await o.chiedi({ op: "foto", ...d }, [d.vicino, d.lontano].filter(Boolean)); for (const c of chi) { c.c = addosso(tg, s.v, c); c.g = c.y1 > 0.985 ? null : addosso(tg, s.v, c, true); } const tt = s.v.timestamp != null ? s.v.timestamp / 1e6 : t, img = Object.assign(document.createElement("canvas"), { width: Math.min(1280, s.v.videoWidth) }); img.height = Math.round((img.width * s.v.videoHeight) / s.v.videoWidth); img.getContext("2d").drawImage(s.v, 0, 0, img.width, img.height);
        if (l.some((f) => Math.abs(f.t - tt) < 0.4)) continue; l.push({ t: tt, img, tutti: chi }); quattro(l);
        if (l.length > 5) ecco?.(ordina(l)); const pieni = l.filter((x) => x.chi.length >= 4); if (n >= 5 && pieni.filter((x) => x.voto > 11).length >= 4) break;
      }
      // le foto occupano memoria: si tengono le migliori
      for (const f of ordina(l).slice(8)) { if (f.presa) continue; f.img.width = f.img.height = 0; f.via = true; }
    } catch (x) { console.warn("foto", x?.message || x); } finally { o.spegni("fine"); s?.chiudi(); }
    return ordina(l);
  }
  // Chiamato a ogni fotogramma gia' aperto per l'analisi
  spia(t, v, quale) {
    const cam = camAl(this.camere[quale], t); if (!cam || this.occupato || this.spento) return;
    this.occupato = true;
    const d = this.ritagli(v, cam, quale); this.chiedi({ op: "guarda", ...d }, [d.vicino, d.lontano]).then(({ chi }) => { if (chi.length) this.tracce.push([Math.round(t * 10) / 10, ...chi.flat()]); this.guasti = 0; }, () => { if ((this.guasti = (this.guasti || 0) + 1) > 3) this.spegni("guasti"); }).finally(() => { this.occupato = false; });
  }
  // Mentre si aspetta il risultato si riguarda il video con calma, prima ogni otto secondi e poi sempre piu' fitto: piu' va avanti, piu' le mappe sono precise
  async ripassa(u, da, a, gia, ogni) {
    const visti = new Set(gia); for (const p of this.tracce) visti.add(Math.round(p[0]));
    for (const [passo, parte] of [[8, 0], [8, 4], [4, 2], [2, 1]]) for (let t = Math.ceil(da) + parte; t < a; t += passo) {
      while (u.preso && !this.chiuso && !this.spento) await new Promise((ok) => setTimeout(ok, 200)); // il video si guarda uno alla volta
      if (this.chiuso || this.spento) return; if (visti.has(t)) continue; visti.add(t); const q = u.dove(t).i, cam = this.camere[q]; if (!cam) continue;
      try { u.passo = (async () => { if ((await u.vai(t, 0.55)) === false || this.chiuso || this.spento) return; this.spia(t, u.v, q); await this.finito(200); })(); await u.passo; } catch { return; } ogni?.();
    }
  }
  // Quando gli scambi si sanno, si guarda l'inizio di qualcuno in ogni game, un attimo prima e un attimo dopo la battuta: e' li' che si vede chi batte. Prima i primi scambi di ogni game
  async battute(u, punti, gia, basta = null, entro = 60000) {
    const da = performance.now(), presi = [...gia, ...this.tracce.map((p) => p[0])]; this.chiuso = false; if (this.spento) return;
    for (const [giro, dopo] of [[0, 0.3], [1, 0.3], [0, -0.6], [1, -0.6], [2, 0.3], [3, 0.3], [2, -0.6]]) { if (basta?.()) return; let k = -1; for (const p of punti) {
      k = p.nuovo ? 0 : k + 1; const t = p.t + dopo; if (k !== giro || p.aggiunto || t < 0 || presi.some((x) => Math.abs(x - t) < 0.45)) continue; if (performance.now() - da > entro || this.spento) return;
      const q = u.dove(t).i, cam = this.camere[q]; if (!cam) continue; try { if ((await u.vai(t, 0.4)) === false) continue; presi.push(t); this.spia(t, u.v, q); await this.finito(100); } catch { return; } } }
  }
  async finito(volte = 40) { for (let i = 0; this.occupato && i < volte; i++) await new Promise((ok) => setTimeout(ok, 100)); }
}
const ordina = (l) => l.filter((f) => !f.via).sort((a, b) => (b.chi.length >= 4) - (a.chi.length >= 4) || b.voto - a.voto);
const insieme = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w <= 0 || h <= 0 ? 0 : (w * h) / ((a.x1 - a.x0) * (a.y1 - a.y0) + (b.x1 - b.x0) * (b.y1 - b.y0) - w * h); };
// Chi gioca e chi guarda: gli spettatori dietro il vetro stanno fermi, da una foto all'altra sono sempre li'. Chi e' di sicuro in campo resta comunque
export function quattro(l) {
  for (const f of l) {
    const v = f.tutti.filter((c) => !c.dietro), forse = f.tutti.filter((c) => c.dietro), altre = l.filter((g) => g !== f);
    const dietro = forse.map((c) => { const y = c.p?.[1] ?? 15, x = c.p?.[0] ?? 5, fuori = Math.max(0, -0.4 - x, x - 10.4); let k = c.s - fuori * 0.5; if (y > 19.4) { if (altre.length < 3) k -= y > 20.6 ? 9 : 0.1; else { const fermo = altre.filter((g) => g.tutti.some((d) => d.dietro && insieme(c, d) > 0.5)).length / altre.length; k -= fermo >= 0.3 ? 9 : fermo * 1.5 + Math.max(0, y - 20.6) * 0.05; } } return [k, c]; }).filter(([k]) => k > 0.1).sort((a, b) => b[0] - a[0]).slice(0, 2).map(([, c]) => c).sort((a, b) => a.x0 - b.x0);
    f.chi = [...v, ...dietro]; const intero = (c) => (c.y1 > 0.985 ? 0.6 : 1) * (c.x0 < 0.005 || c.x1 > 0.995 ? 0.5 : 1), lontani = (a) => (a.length < 2 ? 0 : Math.min(1, Math.abs(a[0].x0 + a[0].x1 - a[1].x0 - a[1].x1) / (a[0].x1 - a[0].x0 + a[1].x1 - a[1].x0)));
    // chi sta oltre la rete non deve finire dietro a uno vicino: il ritaglio mostrerebbe l'altro
    const sotto = (c) => Math.max(0, ...v.map((q) => (Math.max(0, Math.min(c.x1, q.x1) - Math.max(c.x0, q.x0)) * Math.max(0, Math.min(c.y1, q.y1) - Math.max(c.y0, q.y0))) / ((c.x1 - c.x0) * (c.y1 - c.y0) || 1)));
    f.voto = v.length * 2 + dietro.length * 2 + v.reduce((n, c) => n + c.s * intero(c), 0) + dietro.reduce((n, c) => n + c.s, 0) + lontani(v) + lontani(dietro) - 2 * dietro.reduce((n, c) => n + sotto(c), 0);
  }
  return l;
}
// Il colore della maglia preso dal video intero: il petto, e tra i colori che ci sono il piu' presente
function addosso(g, v, q, gambe = false) {
  const W = v.videoWidth, H = v.videoHeight, w = (q.x1 - q.x0) * W, h = (q.y1 - q.y0) * H, l = Math.min(w, h * 0.42), cx = ((q.x0 + q.x1) / 2) * W;
  g.drawImage(v, cx - l * 0.24, q.y0 * H + h * (gambe ? 0.5 : 0.2), l * 0.48, h * (gambe ? 0.12 : 0.24), 0, 0, 26, 26); const d = g.getImageData(0, 0, 26, 26).data, m = new Map();
  for (let i = 0; i < d.length; i += 4) { const k = (d[i] >> 5) * 64 + (d[i + 1] >> 5) * 8 + (d[i + 2] >> 5); (m.get(k) || m.set(k, []).get(k)).push(i); }
  const cima = [...m.values()].sort((a, b) => b.length - a.length)[0], c0 = [0, 1, 2].map((j) => cima.reduce((t, i) => t + d[i + j], 0) / cima.length), vicini = []; // i colori quasi uguali al piu' presente contano insieme
  for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - c0[0]) + Math.abs(d[i + 1] - c0[1]) + Math.abs(d[i + 2] - c0[2]) < 75) vicini.push(i);
  return [0, 1, 2].map((j) => Math.round(vicini.reduce((t, i) => t + d[i + j], 0) / vicini.length));
}
// Lo stesso, su una foto gia' presa
export function coloreDi(img, q, gambe = false) { const c = Object.assign(document.createElement("canvas"), { width: 26, height: 26 }); const g = c.getContext("2d", { willReadFrequently: true }); Object.defineProperties(img, { videoWidth: { value: img.width, configurable: true }, videoHeight: { value: img.height, configurable: true } }); return addosso(g, img, q, gambe); }
// Le linee si vedono abbastanza da fidarsi dei metri
// Il ritaglio della meta' lontana: larga e bassa, si taglia in due pezzi messi uno sopra l'altro cosi' i giocatori restano grandi
function misure(c) {
  const { W, H } = c, P = []; for (const x of [0, 10]) for (const y of [10, 20]) for (const z of [0, 2.3]) { const p = proietta(c, x, y, z, W, H); if (p) P.push(p); }
  const x0 = Math.max(0, Math.min(...P.map((p) => p[0])) - 6), x2 = Math.min(W, Math.max(...P.map((p) => p[0])) + 6), y0 = Math.max(0, Math.min(...P.map((p) => p[1])) - 4), y2 = Math.min(H, Math.max(...P.map((p) => p[1])) + 6);
  const w = x2 - x0, h = y2 - y0, l = w * 0.56, kl = Math.min(N / l, (N / 2 - 3) / h);
  return { kv: Math.min(N / W, N / H), x0, x1: x2 - l, y0, l, h, kl, alta: h * kl, meta: h * kl + 6 };
}
