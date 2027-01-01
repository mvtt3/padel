// Copia un video nello spazio dell'app, un pezzo alla volta e fuori dalla schermata. Serve finche' la partita non e' finita, poi si butta
const cartella = async () => (await navigator.storage.getDirectory()).getDirectoryHandle("copie", { create: true }); let basta = false;
self.onmessage = async ({ data }) => {
  if (data.op === "basta") { basta = true; return; } const { nome, file } = data; let h = null; const male = async (x) => { try { h?.close(); } catch {} h = null; await cartella().then((c) => c.removeEntry(nome)).catch(() => {}); self.postMessage({ nome, errore: x }); };
  try {
    h = await (await (await cartella()).getFileHandle(nome, { create: true })).createSyncAccessHandle(); h.truncate(0); let p = 0, detto = 0;
    while (p < file.size) { if (basta) return male("basta"); const b = new Uint8Array(await file.slice(p, p + 6e6).arrayBuffer()); if (!b.length || h.write(b, { at: p }) < b.length) return male("spazio"); p += b.length; const k = Math.floor((100 * p) / file.size); if (k > detto) { detto = k; self.postMessage({ nome, perc: k }); } }
    h.flush(); h.close(); h = null; self.postMessage({ nome, fatto: true, peso: p });
  } catch (x) { await male(String(x?.name || x)); }
};
