// Mentre si registra, il video arriva a pezzi: si scrive un pezzo alla volta e, se il telefono si spegne, quello che c'e' resta.
// Un file fatto a pezzi pero' non si apre bene dappertutto. Alla fine qui si aggiunge in fondo l'indice completo e si cancellano
// i segni dei pezzi: diventa un mp4 normale, senza ricopiare niente. Funziona anche su una registrazione rimasta a meta'.
const NOME = (d, p) => String.fromCharCode(d.getUint8(p), d.getUint8(p + 1), d.getUint8(p + 2), d.getUint8(p + 3));
function* scatole(d, da, a) { for (let p = da; p + 8 <= a; ) { let l = d.getUint32(p), t = 8; if (l === 1) { l = Number(d.getBigUint64(p + 8)); t = 16; } else if (l === 0) l = a - p; if (l < t || p + l > a) return; yield { nome: NOME(d, p + 4), inizio: p, da: p + t, a: p + l }; p += l; } }
const una = (d, s, nome) => { if (s) for (const x of scatole(d, s.da, s.a)) if (x.nome === nome) return x; return null; };
const unisci = (l) => { const r = new Uint8Array(l.reduce((n, x) => n + x.length, 0)); let p = 0; for (const x of l) { r.set(x, p); p += x.length; } return r; };
const lettere = (n) => [...n].map((x) => x.charCodeAt(0));
const scatola = (nome, ...dentro) => { const c = unisci(dentro), r = new Uint8Array(8 + c.length); new DataView(r.buffer).setUint32(0, r.length); r.set(lettere(nome), 4); r.set(c, 8); return r; };
const numeri = (l) => { const r = new Uint8Array(l.length * 4), d = new DataView(r.buffer); for (let i = 0; i < l.length; i++) d.setUint32(i * 4, l[i]); return r; };

// leggi(da, quanti) -> Uint8Array, scrivi(da, byte). Torna { misura, durata, w, h } o null se non c'e' niente da salvare
export function raddrizza(leggi, scrivi, misura) {
  const vista = (da, n) => { const b = leggi(da, Math.min(n, misura - da)); return new DataView(b.buffer, b.byteOffset, b.byteLength); };
  let moov = null, dove = 0, T = null; const via = [], fine = [];
  for (let p = 0; p + 8 <= misura; ) {
    const d = vista(p, 16); let l = d.getUint32(0); if (l === 1) l = d.byteLength >= 16 ? Number(d.getBigUint64(8)) : 0; const nome = NOME(d, 4); if (l < 8 || p + l > misura) break;
    if (nome === "moov") { if (moov) { fine.push(p); p += l; continue; } moov = vista(p, l); dove = p; T = tracce(moov); }
    else if (nome === "moof" && T) { // vale solo se ci sono anche i suoi dati, per intero
      const q = vista(p + l, 16); if (q.byteLength < 8) break; let m = q.getUint32(0); if (m === 1) m = q.byteLength >= 16 ? Number(q.getBigUint64(8)) : 0; if (NOME(q, 4) !== "mdat" || m < 8 || p + l + m > misura) break;
      pezzo(vista(p, l), p, T); via.push(p);
    } else if (["sidx", "mfra", "styp"].includes(nome)) via.push(p);
    p += l; fine.a = p;
  }
  if (!moov) return null; const piene = [...T.values()].filter((t) => t.pesi.length); if (!piene.length) { const v = [...T.values()].find((t) => t.w); return v?.gia ? { misura, durata: v.gia, w: v.w, h: v.h, gia: true } : null; }
  const mv = una(moov, { da: 8, a: moov.byteLength }, "mvhd"), v1 = moov.getUint8(mv.da), scala = moov.getUint32(mv.da + (v1 ? 20 : 12)), inizio = Math.min(...piene.map((t) => t.primo / t.scala));
  const durata = Math.max(...piene.map((t) => t.primo / t.scala - inizio + t.lungo() / t.scala)), nuovo = scatola("moov", copia(moov, mv, (d) => (v1 ? d.setBigUint64(32, BigInt(Math.round(durata * scala))) : d.setUint32(24, Math.round(durata * scala)))), ...piene.map((t) => indice(moov, t, scala, inizio)));
  const a = fine.a; scrivi(a, nuovo); // prima l'indice nuovo, poi si tolgono i segni: se si ferma qui si puo' rifare
  const libera = Uint8Array.from(lettere("free")); scrivi(dove + 4, libera); for (const p of [...via, ...fine]) scrivi(p + 4, libera);
  const v = piene.find((t) => t.w); return { misura: a + nuovo.length, durata, w: v?.w, h: v?.h };
}
const copia = (d, s, cambia) => { const r = new Uint8Array(d.buffer.slice(d.byteOffset + s.inizio, d.byteOffset + s.a)); cambia?.(new DataView(r.buffer)); return r; };
function tracce(d) {
  const r = { da: 8, a: d.byteLength }, base = new Map(), T = new Map(), mvex = una(d, r, "mvex");
  if (mvex) for (const x of scatole(d, mvex.da, mvex.a)) if (x.nome === "trex") base.set(d.getUint32(x.da + 4), { durata: d.getUint32(x.da + 12), peso: d.getUint32(x.da + 16), segni: d.getUint32(x.da + 20) });
  for (const x of scatole(d, r.da, r.a)) if (x.nome === "trak") {
    const tk = una(d, x, "tkhd"), mdia = una(d, x, "mdia"), md = una(d, mdia, "mdhd"), hd = una(d, mdia, "hdlr"), id = d.getUint32(tk.da + (d.getUint8(tk.da) ? 20 : 12)), v = NOME(d, hd.da + 8) === "vide", m1 = d.getUint8(md.da), st = una(d, una(d, una(d, mdia, "minf"), "stbl"), "stsz"), n = st ? d.getUint32(st.da + 8) : 0, scala = d.getUint32(md.da + (m1 ? 20 : 12));
    T.set(id, { id, trak: x, scala, base: base.get(id) || { durata: 0, peso: 0, segni: 0 }, w: v ? d.getUint32(tk.a - 8) >>> 16 : 0, h: v ? d.getUint32(tk.a - 4) >>> 16 : 0, gia: n ? (m1 ? Number(d.getBigUint64(md.da + 24)) : d.getUint32(md.da + 16)) / scala : 0, primo: 0, ora: null, pesi: [], durate: [], sposta: [], chiavi: [], dove: [], quanti: [], lungo() { return this.durate.reduce((a, b) => a + b, 0); } });
  }
  return T;
}
function pezzo(d, inizio, T) {
  let coda = inizio; for (const f of scatole(d, 8, d.byteLength)) if (f.nome === "traf") {
    const h = una(d, f, "tfhd"), segni = d.getUint32(h.da) & 0xffffff, t = T.get(d.getUint32(h.da + 4)); if (!t) continue; let p = h.da + 8, base = segni & 0x20000 ? inizio : coda; const D = { ...t.base };
    if (segni & 1) { base = Number(d.getBigUint64(p)); p += 8; } if (segni & 2) p += 4; if (segni & 8) { D.durata = d.getUint32(p); p += 4; } if (segni & 16) { D.peso = d.getUint32(p); p += 4; } if (segni & 32) D.segni = d.getUint32(p);
    const td = una(d, f, "tfdt"); if (td) { const q = d.getUint8(td.da) ? Number(d.getBigUint64(td.da + 4)) : d.getUint32(td.da + 4); if (t.ora == null) t.primo = t.ora = q; else if (q > t.ora) { t.durate[t.durate.length - 1] += q - t.ora; t.ora = q; } } else t.ora ??= 0; // un buco nella registrazione: l'ultima immagine resta li' finche' non riparte
    let a = base; for (const r of scatole(d, f.da, f.a)) if (r.nome === "trun") {
      const v = d.getUint8(r.da), s = d.getUint32(r.da) & 0xffffff, n = d.getUint32(r.da + 4); let q = r.da + 8, primo = null; if (s & 1) { a = base + d.getInt32(q); q += 4; } if (s & 4) { primo = d.getUint32(q); q += 4; } if (!n) continue;
      t.dove.push(a); t.quanti.push(n);
      for (let i = 0; i < n; i++) { let u = D.durata, w = D.peso, g = i === 0 && primo != null ? primo : D.segni, c = 0; if (s & 0x100) { u = d.getUint32(q); q += 4; } if (s & 0x200) { w = d.getUint32(q); q += 4; } if (s & 0x400) { g = d.getUint32(q); q += 4; } if (s & 0x800) { c = v ? d.getInt32(q) : d.getUint32(q); q += 4; } if (!(g & 0x10000)) t.chiavi.push(t.pesi.length + 1); t.pesi.push(w); t.durate.push(u); t.sposta.push(c); t.ora += u; a += w; }
    }
    coda = a;
  }
}
const corse = (l) => { const r = []; for (const x of l) if (r.length && r[r.length - 1][1] === x) r[r.length - 1][0]++; else r.push([1, x]); return r; };
function indice(d, t, scalaFilm, inizio) {
  const mdia = una(d, t.trak, "mdia"), minf = una(d, mdia, "minf"), stbl = una(d, minf, "stbl"), tk = una(d, t.trak, "tkhd"), md = una(d, mdia, "mdhd"), lungo = t.lungo(), buco = t.primo / t.scala - inizio, film = Math.round((lungo / t.scala + buco) * scalaFilm);
  const st = corse(t.durate), ct = t.sposta.some(Boolean) ? corse(t.sposta) : null, sc = []; t.quanti.forEach((n, i) => { if (!sc.length || sc[sc.length - 1][1] !== n) sc.push([i + 1, n, 1]); });
  const grosso = t.dove.some((x) => x > 0xffffffff), co = grosso ? (() => { const r = new Uint8Array(t.dove.length * 8), v = new DataView(r.buffer); t.dove.forEach((x, i) => v.setBigUint64(i * 8, BigInt(x))); return r; })() : numeri(t.dove);
  const tabelle = scatola("stbl", copia(d, una(d, stbl, "stsd")), scatola("stts", numeri([0, st.length]), numeri(st.flat())), ...(ct ? [scatola("ctts", numeri([ct.some((x) => x[1] < 0) ? 1 << 24 : 0, ct.length]), numeri(ct.flat().map((x) => x >>> 0)))] : []), ...(t.w && t.chiavi.length < t.pesi.length ? [scatola("stss", numeri([0, t.chiavi.length]), numeri(t.chiavi))] : []), scatola("stsc", numeri([0, sc.length]), numeri(sc.flat())), scatola("stsz", numeri([0, 0, t.pesi.length]), numeri(t.pesi)), scatola(grosso ? "co64" : "stco", numeri([0, t.dove.length]), co));
  const altre = [...scatole(d, minf.da, minf.a)].filter((x) => x.nome !== "stbl").map((x) => copia(d, x)), bordi = buco > 0.001 ? [scatola("edts", scatola("elst", numeri([0, 2, Math.round(buco * scalaFilm), 0xffffffff, 0x10000, Math.round((lungo / t.scala) * scalaFilm), 0, 0x10000])))] : [];
  return scatola("trak", copia(d, tk, (v) => (v.getUint8(8) ? v.setBigUint64(36, BigInt(film)) : v.setUint32(28, film))), ...bordi, scatola("mdia", copia(d, md, (v) => (v.getUint8(8) ? v.setBigUint64(32, BigInt(lungo)) : v.setUint32(24, lungo))), copia(d, una(d, mdia, "hdlr")), scatola("minf", ...altre, tabelle)));
}
