// Prende i fotogrammi direttamente dal file, senza far scorrere il video: molto piu' veloce, e va avanti anche con l'app in sottofondo.
// Legge i video dei telefoni (mp4 e mov, H.264 e HEVC). Per tutto il resto si torna al video normale, da solo.
const NOME = (d, p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));
function* scatole(d, da, a) { // le scatole di cui e' fatto un mp4: lunghezza, nome, contenuto
  for (let p = da; p + 8 <= a; ) {
    let l = d.getUint32(p), t = 8; if (l === 1) { l = Number(d.getBigUint64(p + 8)); t = 16; } else if (l === 0) l = a - p;
    if (l < t || p + l > a) return; yield { nome: NOME(d, p + 4), da: p + t, a: p + l }; p += l;
  }
}
const una = (d, s, nome) => { if (s) for (const x of scatole(d, s.da, s.a)) if (x.nome === nome) return x; return null; };
const esa = (n, l = 2) => n.toString(16).padStart(l, "0");

function traccia(d, trak, scalaFilm) {
  const mdia = una(d, trak, "mdia"), h = una(d, mdia, "hdlr"); if (!h || NOME(d, h.da + 8) !== "vide") return null;
  const stbl = una(d, una(d, mdia, "minf"), "stbl"), T = (n) => una(d, stbl, n), md = una(d, mdia, "mdhd"), scala = d.getUint32(md.da + (d.getUint8(md.da) ? 20 : 12));
  // da che parte e' girato
  const tk = una(d, trak, "tkhd"), m = tk.da + (d.getUint8(tk.da) ? 52 : 40), a = d.getInt32(m), b = d.getInt32(m + 4), giro = a > 0 ? 0 : a < 0 ? 180 : b > 0 ? 90 : 270;
  // il tipo di video
  const sd = T("stsd"), v = [...scatole(d, sd.da + 8, sd.a)][0], dentro = { da: v.da + 78, a: v.a }; let codec = null, descr = null;
  const av = una(d, dentro, "avcC"), hv = una(d, dentro, "hvcC");
  if (av) { codec = `avc1.${esa(d.getUint8(av.da + 1))}${esa(d.getUint8(av.da + 2))}${esa(d.getUint8(av.da + 3))}`; descr = av; }
  else if (hv) {
    const x = d.getUint8(hv.da + 1), c = d.getUint32(hv.da + 2); let r = 0; for (let i = 0; i < 32; i++) if (c & (1 << i)) r |= 1 << (31 - i);
    let v6 = Array.from({ length: 6 }, (_, i) => d.getUint8(hv.da + 6 + i)); while (v6.length && !v6.at(-1)) v6.pop();
    codec = `hvc1.${["", "A", "B", "C"][x >> 6]}${x & 31}.${(r >>> 0).toString(16)}.${x & 32 ? "H" : "L"}${d.getUint8(hv.da + 12)}${v6.map((n) => "." + n.toString(16)).join("")}`; descr = hv;
  } else return null;
  // quanto dura, dove sta e quanto pesa ogni fotogramma
  const sz = T("stsz"), n = d.getUint32(sz.da + 8), fisso = d.getUint32(sz.da + 4); if (!n) return null;
  const peso = new Uint32Array(n), dove = new Float64Array(n), quando = new Float64Array(n), chiave = new Uint8Array(n);
  for (let i = 0; i < n; i++) peso[i] = fisso || d.getUint32(sz.da + 12 + i * 4);
  const co = T("stco"), co64 = T("co64"), nc = d.getUint32((co || co64).da + 4), pezzo = (i) => (co ? d.getUint32(co.da + 8 + i * 4) : Number(d.getBigUint64(co64.da + 8 + i * 8))), sc = T("stsc"), ns = d.getUint32(sc.da + 4);
  for (let r = 0, i = 0; r < ns; r++) { const q = sc.da + 8 + r * 12, primo = d.getUint32(q) - 1, per = d.getUint32(q + 4), fine = r + 1 < ns ? d.getUint32(q + 12) - 1 : nc; for (let c = primo; c < fine; c++) { let o = pezzo(c); for (let k = 0; k < per && i < n; k++, i++) { dove[i] = o; o += peso[i]; } } }
  const ts = T("stts"); let t = 0, i = 0; for (let r = 0, k = d.getUint32(ts.da + 4); r < k; r++) { const q = ts.da + 8 + r * 8, c = d.getUint32(q), l = d.getUint32(q + 4); for (let j = 0; j < c && i < n; j++, i++) { quando[i] = t; t += l; } }
  const ct = T("ctts"); if (ct) { i = 0; for (let r = 0, k = d.getUint32(ct.da + 4); r < k; r++) { const q = ct.da + 8 + r * 8, c = d.getUint32(q), l = d.getInt32(q + 4); for (let j = 0; j < c && i < n; j++, i++) quando[i] += l; } }
  const ss = T("stss"); if (ss) for (let r = 0, k = d.getUint32(ss.da + 4); r < k; r++) chiave[d.getUint32(ss.da + 8 + r * 4) - 1] = 1; else chiave.fill(1);
  // il taglio all'inizio, se c'e'
  let parte = 0; const el = una(d, una(d, trak, "edts"), "elst");
  if (el) { const uno = d.getUint8(el.da) === 1, k = d.getUint32(el.da + 4); let veri = 0; for (let r = 0; r < k; r++) { const q = el.da + 8 + r * (uno ? 20 : 12), l = uno ? Number(d.getBigUint64(q)) : d.getUint32(q), m = uno ? Number(d.getBigInt64(q + 8)) : d.getInt32(q + 4); if (m < 0) parte += l / scalaFilm; else { if (veri++) return null; parte -= m / scala; } } }
  for (let j = 0; j < n; j++) quando[j] = quando[j] / scala + parte;
  return { codec, descr: new Uint8Array(d.buffer.slice(d.byteOffset + descr.da, d.byteOffset + descr.a)), giro, n, peso, dove, quando, chiave };
}

export class Lettore {
  static async apri(file) {
    if (typeof VideoDecoder === "undefined" || typeof EncodedVideoChunk === "undefined") return null;
    let moov = null; for (let p = 0; p + 8 <= file.size; ) { const d = new DataView(await file.slice(p, p + 16).arrayBuffer()); let l = d.getUint32(0); if (l === 1) l = Number(d.getBigUint64(8)); else if (l === 0) l = file.size - p; const nome = NOME(d, 4); if (nome === "moov") { moov = new DataView(await file.slice(p, p + l).arrayBuffer()); break; } if (l < 8 || !/^[\w ]{4}$/.test(nome)) return null; p += l; }
    if (!moov) return null;
    const radice = { da: 8, a: moov.byteLength }, mv = una(moov, radice, "mvhd"), scala = moov.getUint32(mv.da + (moov.getUint8(mv.da) ? 20 : 12)), q = [...scatole(moov, radice.da, radice.a)].filter((x) => x.nome === "trak").map((x) => traccia(moov, x, scala)).filter(Boolean).sort((a, b) => b.n - a.n)[0];
    if (!q || q.n < 2) return null;
    const l = new Lettore(); Object.assign(l, q); l.file = file; l.cfg = { codec: q.codec, description: q.descr };
    if (!(await VideoDecoder.isConfigSupported(l.cfg).catch(() => ({}))).supported) return null;
    // in ordine di tempo, per trovare in fretta il fotogramma giusto
    l.ordine = Uint32Array.from({ length: q.n }, (_, i) => i).sort((a, b) => q.quando[a] - q.quando[b]); l.chiavi = []; for (let i = 0; i < q.n; i++) if (q.chiave[i]) l.chiavi.push(i);
    if (!l.chiavi.length || l.chiavi[0] !== 0) return null;
    // i telefoni mettono un fotogramma intero al secondo circa: bastano quelli, senza aprire gli altri
    const passi = l.chiavi.slice(1).map((k, i) => q.quando[k] - q.quando[l.chiavi[i]]).sort((a, b) => a - b); l.passo = passi.length ? passi[Math.floor(passi.length * 0.9)] : 1e9;
    const u = q.quando[l.ordine[q.n - 1]]; l.durata = u + Math.max(0.01, u - q.quando[l.ordine[q.n - 2]]);
    return l;
  }
  // Un fotogramma vero, per sapere se legge davvero e quanto e' grande l'immagine
  async prova(ms = 12000) {
    let m = null; const manca = await Promise.race([this.scorri([Math.min(1, this.durata / 2)], (_, v) => { m = [v.videoWidth, v.videoHeight]; }, 1.1), new Promise((ok) => setTimeout(() => ok(null), ms))]);
    if (!manca || manca.length || !m?.[0]) return false; [this.w, this.h] = m; return true;
  }
  // il fotogramma che si vede all'istante t
  a(t) { let a = 0, b = this.n - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.quando[this.ordine[m]] <= t + 0.002) a = m; else b = m - 1; } return this.ordine[a]; }
  chiaveDi(i) { let a = 0, b = this.chiavi.length - 1; while (a < b) { const m = (a + b + 1) >> 1; if (this.chiavi[m] <= i) a = m; else b = m - 1; } return a; }
  vicina(t, largo) { const k = this.chiaveDi(this.a(t)), c = [this.chiavi[k], this.chiavi[k + 1]].filter((x) => x != null).sort((x, y) => Math.abs(this.quando[x] - t) - Math.abs(this.quando[y] - t))[0]; return Math.abs(this.quando[c] - t) <= largo ? c : null; }
  // Passa i fotogrammi degli istanti chiesti, in ordine. fai(i, fotogramma) deve usarlo subito: poi si chiude. Dice quali non ha trovato
  scorri(tempi, fai, largo = 0) { const p = (this.turno || Promise.resolve()).then(() => this._scorri(tempi, fai, largo)); this.turno = p.catch(() => {}); return p; }
  async _scorri(tempi, fai, largo) {
    if (this.guasto) return tempi.map((_, i) => i);
    const voluti = new Map(), lista = tempi.map((t, i) => [t, i]).sort((x, y) => x[0] - y[0]), tratti = []; let ultimo = -1;
    for (const [t, i] of lista) {
      const s = (largo ? this.vicina(t, largo) : null) ?? this.a(t), u = Math.round(this.quando[s] * 1e6);
      voluti.has(u) ? voluti.get(u).push(i) : voluti.set(u, [i]); if (s <= ultimo) continue;
      const da = this.chiavi[this.chiaveDi(s)]; tratti.push([Math.max(da, ultimo + 1), s]); ultimo = s;
    }
    let guasto = null, sveglia = null; const avvisa = () => { sveglia?.(); sveglia = null; }, fatti = new Set();
    const dec = new VideoDecoder({ error: (x) => { guasto = x; avvisa(); }, output: (f) => { try { const q = voluti.get(Math.round(f.timestamp)); if (q && !guasto) { const g = this.dritto(f); for (const i of q) { fai(i, g); fatti.add(i); } } } catch (x) { guasto = x; } finally { f.close(); avvisa(); } } });
    try {
      dec.configure(this.cfg);
      for (const [da, a] of tratti) for (let i = da; i <= a; ) {
        let j = i, l = 0; while (j <= a && l + this.peso[j] <= 4e6 && (j === i || this.dove[j] === this.dove[j - 1] + this.peso[j - 1])) l += this.peso[j++]; if (j === i) j++; // un po' di file alla volta
        const b = new Uint8Array(await this.file.slice(this.dove[i], this.dove[j - 1] + this.peso[j - 1]).arrayBuffer());
        for (const z = this.dove[i]; i < j; i++) {
          while (dec.decodeQueueSize > 6 && !guasto) await new Promise((ok) => { sveglia = ok; dec.ondequeue = avvisa; setTimeout(ok, 400); });
          if (guasto) throw guasto; const o = this.dove[i] - z;
          dec.decode(new EncodedVideoChunk({ type: this.chiave[i] ? "key" : "delta", timestamp: Math.round(this.quando[i] * 1e6), data: b.subarray(o, o + this.peso[i]) }));
        }
      }
      await Promise.race([dec.flush(), new Promise((_, no) => setTimeout(() => no(new Error("lento")), 60000))]); if (guasto) throw guasto;
    } catch (x) { if (x?.code === "cancelled") throw x; if ((this.errori = (this.errori || 0) + 1) > 2) this.guasto = true; console.warn("lettore", x?.message || x); } finally { if (dec.state !== "closed") dec.close(); }
    return tempi.map((_, i) => i).filter((i) => !fatti.has(i));
  }
  // girato come va visto, e con le misure dove le cercano gli altri
  dritto(f) {
    const w = f.displayWidth, h = f.displayHeight; if (!this.giro) { f.videoWidth = w; f.videoHeight = h; return f; }
    const c = (this.tela ??= document.createElement("canvas")), lato = this.giro % 180 !== 0, W = lato ? h : w, H = lato ? w : h; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; }
    const g = c.getContext("2d"); g.setTransform(1, 0, 0, 1, 0, 0); g.translate(W / 2, H / 2); g.rotate((this.giro * Math.PI) / 180); g.drawImage(f, -w / 2, -h / 2, w, h); c.videoWidth = W; c.videoHeight = H; return c;
  }
}
