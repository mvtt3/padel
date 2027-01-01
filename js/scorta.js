// Le clip da rivedere, tenute sul telefono. Appena la partita e' letta si ritaglia la fine degli scambi incerti, piccola e leggera: cosi' il video lungo si puo' cancellare e non va scelto di nuovo.
// Resta tutto su questo dispositivo. Quando la partita non ha piu' niente da rivedere le clip si buttano da sole
const LARGO = 848, AL_SEC = 15, BIT = 1e6, PRIMA = 4.5, DOPO = 2.4, GIORNI = 60, LIBERI = 250e6;
const CODEC = ["avc1.42E01F", "avc1.42001F", "avc1.4D401F", "avc1.640028"];

// ---------- il cassetto ----------
let db = null; const apri = () => (db ??= new Promise((ok) => { try { const r = indexedDB.open("padel-clip", 1); r.onupgradeneeded = () => { r.result.createObjectStore("clip"); r.result.createObjectStore("stato"); }; r.onsuccess = () => ok(r.result); r.onerror = r.onblocked = () => ok(null); } catch { ok(null); } }));
const fai = async (dove, come, f) => { const d = await apri(); if (!d) return null; return new Promise((ok) => { try { const t = d.transaction(dove, come), r = f(t.objectStore(dove)); t.oncomplete = () => ok(r?.result ?? true); t.onerror = t.onabort = () => ok(null); } catch { ok(null); } }); };
const di = (id) => IDBKeyRange.bound([id], [id, []]);

// ---------- un mp4 piccolo, scritto a mano ----------
const testo = (s) => [...s].map((c) => c.charCodeAt(0)), n32 = (...l) => l.flatMap((n) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255]), n16 = (...l) => l.flatMap((n) => [(n >> 8) & 255, n & 255]), zeri = (n) => Array(n).fill(0);
const unisci = (pezzi) => { const l = pezzi.map((p) => (p instanceof Uint8Array ? p : Uint8Array.from(p))), o = new Uint8Array(l.reduce((n, p) => n + p.length, 0)); let i = 0; for (const p of l) { o.set(p, i); i += p.length; } return o; };
const scatola = (nome, ...dentro) => { const d = unisci(dentro); return unisci([n32(d.length + 8), testo(nome), d]); }, MATRICE = n32(65536, 0, 0, 0, 65536, 0, 0, 0, 0x40000000);
// foto = [{ dati, chiave }], tutte lunghe uguali
export function mp4({ w, h, avcC, foto, alSec = AL_SEC }) {
  const k = 1000, passo = k / alSec, n = foto.length, scala = 600 * alSec, uno = 600, tot = n * uno, ms = Math.round(n * passo);
  const avc1 = scatola("avc1", zeri(6), n16(1), zeri(16), n16(w, h), n32(0x480000, 0x480000, 0), n16(1), zeri(32), n16(24, 65535), scatola("avcC", avcC));
  const moov = (da) => scatola("moov", scatola("mvhd", n32(0, 0, 0, k, ms, 65536), n16(256), zeri(10), MATRICE, zeri(24), n32(2)), scatola("trak", scatola("tkhd", n32(3, 0, 0, 1, 0, ms, 0, 0), n16(0, 0, 0, 0), MATRICE, n32(w * 65536, h * 65536)), scatola("mdia", scatola("mdhd", n32(0, 0, 0, scala, tot), n16(0x55c4, 0)), scatola("hdlr", n32(0, 0), testo("vide"), zeri(12), testo("video"), [0]),
    scatola("minf", scatola("vmhd", n32(1), zeri(8)), scatola("dinf", scatola("dref", n32(0, 1), scatola("url ", n32(1)))), scatola("stbl", scatola("stsd", n32(0, 1), avc1), scatola("stts", n32(0, 1, n, uno)), scatola("stss", n32(0, foto.filter((f) => f.chiave).length, ...foto.flatMap((f, i) => (f.chiave ? [i + 1] : [])))), scatola("stsc", n32(0, 1, 1, n, 1)), scatola("stsz", n32(0, 0, n, ...foto.map((f) => f.dati.length))), scatola("stco", n32(0, 1, da)))))));
  const ftyp = scatola("ftyp", testo("isom"), n32(512), testo("isomavc1mp41")), lungo = moov(0).length, peso = foto.reduce((t, f) => t + f.dati.length, 0);
  return unisci([ftyp, moov(ftyp.length + lungo + 8), n32(peso + 8), testo("mdat"), ...foto.map((f) => f.dati)]);
}

// ---------- il ritaglio ----------
// Solo il campo, se il telefono era lontano: i giocatori si vedono piu' grandi. area = percentuali { su, giu, sx, dx }
export function quadro(w, h, area) {
  const sx = (w * (area?.sx ?? 0)) / 100, L = (w * ((area?.dx ?? 100) - (area?.sx ?? 0))) / 100; if (L > w * 0.9 || h > w) return { x: 0, y: 0, w, h };
  const H = Math.min(h, (L * h) / w), m = (h * ((area.su ?? 0) + (area.giu ?? 100))) / 200; return { x: sx, y: Math.max(0, Math.min(h - H, m - H / 2)), w: L, h: H };
}
const pari = (n) => Math.max(16, Math.round(n / 16) * 16);
async function comeScrivo(w, h) { if (typeof VideoEncoder === "undefined" || typeof VideoFrame === "undefined") return null; for (const codec of CODEC) { const c = { codec, width: w, height: h, bitrate: BIT, framerate: AL_SEC, latencyMode: "realtime", avc: { format: "avc" } }; if ((await VideoEncoder.isConfigSupported(c).catch(() => ({}))).supported) return c; } return null; }
// Un pezzo di video, da a b secondi: torna { blob, dura } o null
export async function taglia(lettore, da, a, area) {
  const q = quadro(lettore.w, lettore.h, area), stretto = q.h > q.w, W = pari(stretto ? (LARGO * 9) / 16 : Math.min(LARGO, q.w)), H = pari((W * q.h) / q.w), cfg = await comeScrivo(W, H); if (!cfg) return null;
  const n = Math.max(1, Math.round((a - da) * AL_SEC)), tempi = Array.from({ length: n }, (_, i) => da + i / AL_SEC).filter((t) => t >= 0 && t < lettore.durata - 0.02), foto = []; let avcC = null, male = null, i = 0;
  const enc = new VideoEncoder({ error: (x) => { male = x; }, output: (c, meta) => { const d = new Uint8Array(c.byteLength); c.copyTo(d); foto.push({ dati: d, chiave: c.type === "key" }); const x = meta?.decoderConfig?.description; if (x) avcC = new Uint8Array(x.buffer ? x.buffer.slice(x.byteOffset, x.byteOffset + x.byteLength) : x); } });
  try {
    enc.configure(cfg); const c = typeof OffscreenCanvas === "undefined" ? Object.assign(document.createElement("canvas"), { width: W, height: H }) : new OffscreenCanvas(W, H), g = c.getContext("2d", { alpha: false }); g.imageSmoothingQuality = "medium"; const us = Math.round(1e6 / AL_SEC);
    const manca = await lettore.scorri(tempi, (_, v) => { if (male) throw male; g.drawImage(v, q.x, q.y, q.w, q.h, 0, 0, W, H); const f = new VideoFrame(c, { timestamp: i * us, duration: us }); enc.encode(f, { keyFrame: i % (AL_SEC * 2) === 0 }); f.close(); i++; }); if (male || manca.length > tempi.length / 4) throw male || new Error("mancano");
    await enc.flush(); if (male || !avcC || foto.length < 5) throw male || new Error("vuota"); return { blob: new Blob([mp4({ w: W, h: H, avcC, foto })], { type: "video/mp4" }), dura: foto.length / AL_SEC };
  } catch (x) { if (x?.code === "cancelled") throw x; console.warn("clip", x?.message || x); return null; } finally { if (enc.state !== "closed") enc.close(); }
}

// ---------- mettere da parte ----------
// Quali scambi vanno tenuti: quelli che non si sanno. da e fino sono secondi della partita intera
export const servono = (m) => m.punti.filter((p) => !p.aggiunto && (p.stima || p.dubbio || !p.certo)).map((p) => ({ t: p.t, da: Math.max(p.t - 0.5, p.fine - PRIMA, 0), a: p.fine + DOPO }));
const ST = new Map(), LAV = new Map(), URLS = new Map(); let avvisa = () => {}; export const quandoCambia = (f) => { avvisa = f; };
// { n: quante servono, fatte, byte, finito, corre } oppure null se per questa partita non si e' ancora guardato
export const stato = (id) => ST.get(id) || null;
const nota = (id, x) => { ST.set(id, { ...(ST.get(id) || {}), ...x }); avvisa(id); };
export async function guarda(id) { if (ST.has(id) && ST.get(id).letto) return ST.get(id); const s = await fai("stato", "readonly", (x) => x.get(id)); nota(id, { ...(s && s !== true ? { ...s, ...(s.copie?.length ? { copia: "si" } : {}) } : { n: 0, fatte: 0, byte: 0, finito: false }), ...(ST.get(id) || {}), letto: true }); return ST.get(id); }
// Si scrive solo quello che cambia: clip e copie stanno nello stesso foglietto
const scrivi = async (id, x) => { const s = await fai("stato", "readonly", (o) => o.get(id)); await fai("stato", "readwrite", (o) => o.put({ n: 0, fatte: 0, byte: 0, finito: false, ...(s && s !== true ? s : {}), ...x, quando: Date.now() }, id)); };

// ---------- il video intero, per un po' ----------
// Se chi carica chiude l'app prima del risultato il video serve ancora. Invece di chiederglielo se ne tiene una copia, e si butta appena la partita e' a posto
const copieDir = async () => (await navigator.storage.getDirectory()).getDirectoryHandle("copie", { create: true }), MARGINE = 1.5e9; const INCORSO = new Map();
// parti = [{ i: quale set, file, nome }]. Torna i file copiati, o null se non c'e' posto o il telefono non sa farlo
export async function copia(id, parti) {
  const no = (x) => { if (x) console.warn("copia", x); nota(id, { copia: "no" }); return null; }; if (!parti.length) return null; await guarda(id); if (!navigator.storage?.getDirectory || typeof Worker === "undefined") return no();
  if ((await posto()) < parti.reduce((n, p) => n + p.file.size, 0) + MARGINE) return no("poco spazio"); nota(id, { copia: "va", perc: 0 }); const fatte = [];
  for (const [k, p] of parti.entries()) {
    const nome = `${id}-${p.i}`, w = new Worker(new URL("./scorta-lavoro.js", import.meta.url), { type: "module" }); INCORSO.set(id, w);
    const x = await new Promise((ok) => { w.onmessage = ({ data }) => { if (data.perc) return nota(id, { perc: Math.round((100 * k + data.perc) / parti.length) }); ok(data); }; w.onerror = (e) => { e.preventDefault?.(); ok({ errore: "lavoro" }); }; w.postMessage({ nome, file: p.file }); }); w.terminate(); INCORSO.delete(id);
    if (!x.fatto || x.peso !== p.file.size) { for (const q of fatte) await toglie(q.nome); return no(x.errore || "peso"); } fatte.push({ nome, i: p.i, peso: x.peso, orig: p.nome });
  }
  await scrivi(id, { copie: fatte }); nota(id, { copia: "si", copie: fatte }); return copie(id);
}
const toglie = async (nome) => { try { await (await copieDir()).removeEntry(nome); } catch {} };
export async function copie(id) { const s = await fai("stato", "readonly", (o) => o.get(id)); if (!s?.copie?.length) return null; try { const c = await copieDir(), l = []; for (const q of [...s.copie].sort((a, b) => a.i - b.i)) { const f = await (await c.getFileHandle(q.nome)).getFile(); if (f.size !== q.peso) return null; l.push(f); } return l; } catch { return null; } }
export async function viaCopia(id) { INCORSO.get(id)?.postMessage({ op: "basta" }); const s = await fai("stato", "readonly", (o) => o.get(id)); if (!s?.copie) return; for (const q of s.copie) await toglie(q.nome); await scrivi(id, { copie: null }); if (ST.has(id)) nota(id, { copia: null, copie: null }); }
const posto = async () => { try { const e = await navigator.storage.estimate(); return e.quota - e.usage; } catch { return Infinity; } };
// u = i video aperti (Unita). Una partita alla volta, piano piano: se serve altro si aspetta. pausa() = true mentre non e' il momento
export function metti(m, u, pausa = () => false, area = null) {
  const id = m.id; if (LAV.has(id)) return LAV.get(id).p; const l = { stop: false };
  l.p = (async () => {
    const voglio = servono(m), s = await guarda(id); if (!voglio.length || !u?.parti?.some((x) => x?.lettore && !x.lettore.guasto)) return; const chiavi = (await fai("clip", "readonly", (x) => x.getAllKeys(di(id)))) || [], gia = new Set(Array.isArray(chiavi) ? chiavi.map((k) => k[1]) : []); let byte = s.byte || 0, fatte = voglio.filter((x) => gia.has(x.t)).length, buche = 0;
    navigator.storage?.persist?.().catch?.(() => {}); nota(id, { n: voglio.length, fatte, byte, corre: true, finito: fatte === voglio.length });
    for (const x of voglio) {
      if (gia.has(x.t)) continue; while (pausa() && !l.stop) await new Promise((ok) => setTimeout(ok, 800)); if (l.stop) break; if (!(fatte % 10) && (await posto()) < LIBERI) { buche++; break; }
      const d = u.dove((x.da + x.a) / 2), z = u.inizi[d.i], q = d.parte; if (!q?.lettore || q.lettore.guasto) { buche++; continue; } if (!q.lettore.w) Object.assign(q.lettore, { w: q.w, h: q.h });
      const c = await taglia(q.lettore, Math.max(0, x.da - z), Math.min(q.durata, x.a - z), area).catch(() => null); if (!c || l.stop) { buche++; if (buche > 3) break; continue; }
      if (!(await fai("clip", "readwrite", (o) => o.put({ blob: c.blob, dura: c.dura, da: x.da }, [id, x.t])))) { buche++; break; } fatte++; byte += c.blob.size; nota(id, { fatte, byte });
    }
    const fine = !l.stop && fatte === voglio.length; nota(id, { corre: false, finito: fine }); if (!l.stop) await scrivi(id, { n: voglio.length, fatte, byte, finito: fine });
  })().catch((x) => { console.warn("scorta", x); nota(id, { corre: false }); }).finally(() => LAV.delete(id)); LAV.set(id, l); return l.p;
}
// Le clip di una partita, pronte da guardare: t -> { url, dura, da }. Si aprono una volta sola
export async function prendi(id) { if (URLS.has(id)) return URLS.get(id); const k = (await fai("clip", "readonly", (x) => x.getAllKeys(di(id)))) || [], v = (await fai("clip", "readonly", (x) => x.getAll(di(id)))) || [], m = new Map(); if (Array.isArray(k) && Array.isArray(v)) k.forEach((c, i) => v[i]?.blob && m.set(c[1], { url: URL.createObjectURL(v[i].blob), dura: v[i].dura, da: v[i].da })); URLS.set(id, m); return m; }
export const pronte = (id) => URLS.get(id) || null;
export function lascia(id) { for (const x of URLS.get(id)?.values() || []) URL.revokeObjectURL(x.url); URLS.delete(id); }
export async function butta(id) { await viaCopia(id); const l = LAV.get(id); if (l) l.stop = true; lascia(id); ST.delete(id); await fai("clip", "readwrite", (x) => x.delete(di(id))); await fai("stato", "readwrite", (x) => x.delete(id)); }
// Le dimenticate se ne vanno da sole. inutile(id) = la partita e' a posto e il video intero non serve piu', null = quella partita qui non si vede
export async function pulisci(inutile = () => null) {
  const k = (await fai("stato", "readonly", (x) => x.getAllKeys())) || [], v = (await fai("stato", "readonly", (x) => x.getAll())) || [], vive = new Set(); if (!Array.isArray(k)) return;
  for (let i = 0; i < k.length; i++) { const g = (Date.now() - (v[i]?.quando || 0)) / 864e5; if (g > GIORNI) { await butta(k[i]); continue; } if (!v[i]?.copie?.length) continue; const u = inutile(k[i], v[i]); if (u === true || (u === null && g > 14)) await viaCopia(k[i]); else for (const q of v[i].copie) vive.add(q.nome); }
  try { const c = await copieDir(); for await (const [n, h] of c.entries()) if (h.kind === "file" && !vive.has(n) && ![...INCORSO.keys()].some((id) => n.startsWith(`${id}-`))) await c.removeEntry(n).catch(() => {}); } catch {} // copie rimaste a meta'
}
