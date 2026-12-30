// Mentre il video si prepara per l'analisi, il telefono guarda anche dove stanno i giocatori. E' gratis: lo fa da solo.
// Se il telefono e' lento salta qualche fotogramma, senza rallentare il resto. Se qualcosa non va, la partita esce lo stesso senza mappe.
import { proietta } from "./campo.js";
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
    const note = []; if (p.h > p.w) note.push(["Il video è in verticale", "Il campo resta piccolo e ai lati si perde. La prossima volta tieni il telefono in orizzontale."]);
    if (Math.min(p.w, p.h) < 700) note.push(["La qualità è bassa", "Se hai il video originale nella galleria usa quello, su WhatsApp perde dettagli."]);
    const o = new Occhio(); let cam = null, s = null; // il video si riapre a parte: quello della schermata resta libero
    try { s = await Sorgente.apri(p.file); o.apriLavoro(); cam = await o.campo(s, 0, s.durata, 0); if (o.luce != null && o.luce < 38) note.push(["È molto buio", "Con più luce i giocatori si distinguono meglio."]); if (!cam && o.luce != null) note.push(["Non vedo bene le linee del campo", "Controlla che si vedano la rete e la linea del servizio, col telefono fermo dietro il vetro di fondo. Così mancano le mappe e qualche punto può sfuggire."]); }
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
      if ((await sorgente.vai(da + ((i + 0.5) * (a - da)) / k)) === false) return;
      const v = sorgente.v; if (!c) { H = Math.round((W * v.videoHeight) / v.videoWidth / 2) * 2; c = Object.assign(document.createElement("canvas"), { width: W, height: H }); g = c.getContext("2d", { willReadFrequently: true }); }
      g.drawImage(v, 0, 0, W, H); fogli.push(g.getImageData(0, 0, W, H).data.buffer);
    }
    c.width = c.height = 0;
    const { cam, luce } = await this.chiedi({ op: "campo", fogli, W, H }, fogli, 60000).catch(() => ({}));
    this.luce = luce; if (cam && buona(cam)) this.camere[quale] = { ...cam, voci: undefined, W, H }; return this.camere[quale];
  }
  // Chiamato a ogni fotogramma gia' aperto per l'analisi
  spia(t, v, quale) {
    const cam = this.camere[quale]; if (!cam || this.occupato || this.spento) return;
    this.occupato = true;
    const { W, H } = cam, VW = v.videoWidth, VH = v.videoHeight, sx = VW / W, sy = VH / H, g = this.ga, geo = (this.geo ??= {})[quale] ??= misure(cam);
    g.fillStyle = "#727272"; g.fillRect(0, 0, N, N); g.drawImage(v, 0, 0, W * geo.kv, H * geo.kv); const vicino = g.getImageData(0, 0, N, N).data.buffer;
    g.fillRect(0, 0, N, N); for (const [x, y] of [[geo.x0, 0], [geo.x1, geo.meta]]) g.drawImage(v, x * sx, geo.y0 * sy, geo.l * sx, geo.h * sy, 0, y, geo.l * geo.kl, geo.alta); const lontano = g.getImageData(0, 0, N, N).data.buffer;
    this.chiedi({ op: "guarda", vicino, lontano, geo, cam, W, H }, [vicino, lontano]).then(({ chi }) => { if (chi.length) this.tracce.push([Math.round(t * 10) / 10, ...chi.flat()]); this.guasti = 0; }, () => { if ((this.guasti = (this.guasti || 0) + 1) > 3) this.spegni("guasti"); }).finally(() => { this.occupato = false; });
  }
  async finito() { for (let i = 0; this.occupato && i < 40; i++) await new Promise((ok) => setTimeout(ok, 100)); }
}
// Le linee si vedono abbastanza da fidarsi dei metri
export const buona = (c) => c.voci.servizio > 0.6 && c.voci.centro > 0.6 && c.voci.nastro > 0.5 && c.voci.sinistra + c.voci.destra > 0.15 && c.voto > 2.9;
// Il ritaglio della meta' lontana: larga e bassa, si taglia in due pezzi messi uno sopra l'altro cosi' i giocatori restano grandi
function misure(c) {
  const { W, H } = c, P = []; for (const x of [0, 10]) for (const y of [10, 20]) for (const z of [0, 2.3]) { const p = proietta(c, x, y, z, W, H); if (p) P.push(p); }
  const x0 = Math.max(0, Math.min(...P.map((p) => p[0])) - 6), x2 = Math.min(W, Math.max(...P.map((p) => p[0])) + 6), y0 = Math.max(0, Math.min(...P.map((p) => p[1])) - 4), y2 = Math.min(H, Math.max(...P.map((p) => p[1])) + 6);
  const w = x2 - x0, h = y2 - y0, l = w * 0.56, kl = Math.min(N / l, (N / 2 - 3) / h);
  return { kv: Math.min(N / W, N / H), x0, x1: x2 - l, y0, l, h, kl, alta: h * kl, meta: h * kl + 6 };
}
