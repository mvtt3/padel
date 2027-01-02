// Chi gioca, a tutto schermo: la foto grande, si tocca un giocatore alla volta e la tendina chiede chi e'.
// L'app cerchia chi ha trovato; chi manca si tocca sulla foto, anche in un'altra foto. La bozza C resta in carica.js
import { S, gio, io, daSolo } from "./dati.js";
import { e, bt, icona, avatar } from "./ui.js";
import { nomeColore } from "./colori.js";
import { coloreDi } from "./occhio.js";
import { proietta } from "./campo.js";
import { tocco } from "./telefono.js";

const $ = (id) => document.getElementById(id), diff = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
// quanto due persone sono vestite uguali: la maglia, e i pantaloncini quando si vedono
const veste = (a, b) => (a.g && b.g ? diff(a.c, b.c) * 0.6 + diff(a.g, b.g) * 0.6 : diff(a.c, b.c));
const sopra = (a, b) => { const w = Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0), h = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); return w <= 0 || h <= 0 ? 0 : (w * h) / ((a.x1 - a.x0) * (a.y1 - a.y0) + (b.x1 - b.x0) * (b.y1 - b.y0) - w * h); };
const LATI = ["Vicino al telefono", "Oltre la rete"];

export function chiGioca({ bozza, app, nomeDi, posti }) {
  let ora = null; // chi si sta dicendo: { i, q, f, mano }
  const lati = () => (bozza().singolo ? [[0], [2]] : [[0, 1], [2, 3]]), fatto = (i) => !!(bozza().giocatori[i] || bozza().ignoti[i]);
  const mancano = () => posti().filter((i) => !fatto(i)).length, foto = () => bozza().foto[bozza().k];
  // In questa foto chi e' chi: chi e' stato detto qui e' sicuro, in un'altra foto si riconosce dalla maglia
  function riconosci(f) {
    const C = bozza(), r = new Map(), l = [...f.chi, ...C.segni.filter((s) => s?.foto === f && !f.chi.includes(s))];
    for (const i of posti()) { const s = C.segni[i]; if (fatto(i) && s?.foto === f) r.set(s, i); }
    for (const [d, P] of lati().entries()) {
      const liberi = P.filter((i) => fatto(i) && C.segni[i] && ![...r.values()].includes(i)), qui = l.filter((q) => !!q.dietro === !!d && !r.has(q)); if (!liberi.length || !qui.length) continue;
      const prova = liberi.flatMap((i) => qui.map((q) => [veste(C.segni[i], q), i, q])).sort((a, b) => a[0] - b[0]);
      for (const [n, i, q] of prova) { if (r.has(q) || [...r.values()].includes(i)) continue; const altra = Math.min(...prova.filter((x) => x[2] !== q && x[1] === i).map((x) => x[0]), ...prova.filter((x) => x[2] === q && x[1] !== i).map((x) => x[0]), 999); if (n < 60 && altra - n > 18) r.set(q, i); }
    }
    return { l, r };
  }
  function vista() {
    const C = bozza(), f = foto(), n = mancano(), vedo = f ? riconosci(f) : { l: [], r: new Map() }, liberi = vedo.l.filter((q) => !vedo.r.has(q)), io_ = C.io == null && daSolo();
    const titolo = C.cerca ? "Ricerca dei giocatori" : !n ? "Giocatori completi" : io_ ? "Chi sei nel video?" : "Chi sono i giocatori?", sotto = C.cerca ? "Richiede pochi secondi" : !n ? "Controlla e continua" : liberi.length ? (io_ ? "Tocca te nell'immagine" : n === posti().length ? "Tocca un giocatore per indicare il nome" : n === 1 ? "1 giocatore da indicare" : `${n} giocatori da indicare`) : "Tocca nell'immagine chi manca";
    const pers = vedo.l.map((q) => { const i = vedo.r.get(q), x = Math.max(0, q.x0 - 0.006), y = Math.max(0, q.y0 - 0.012); return `<button class="chie ${i == null ? "" : `ok ${i < 2 ? "a" : "b"}`}" style="left:${(x * 100).toFixed(2)}%;top:${(y * 100).toFixed(2)}%;width:${((Math.min(1, q.x1 + 0.006) - x) * 100).toFixed(2)}%;height:${((Math.min(1, q.y1 + 0.012) - y) * 100).toFixed(2)}%" data-f="cgTocca:${vedo.l.indexOf(q)}" aria-label="${i == null ? "Chi è?" : e(nomeDi(i))}"><span>${i == null ? "?" : e(i === C.io ? "Tu" : nomeDi(i).replace("Avversario ", "Avv. "))}</span></button>`; }).join("");
    const posto = (i) => { const s = C.segni[i], ok = fatto(i); return `<button class="scel-g ${ok ? "ok" : ""}" data-f="cgPosto:${i}" aria-label="${ok ? e(nomeDi(i)) : "Giocatore da indicare"}"><span class="scel-v">${ok && s ? `<canvas data-ritratto="${i}" width="112" height="112"></canvas>` : ok && C.giocatori[i] ? avatar(gio(C.giocatori[i])) : icona(ok ? "tu" : "piu")}</span><small>${ok ? e(i === C.io ? "Tu" : nomeDi(i)) : "Chi è?"}</small></button>`; };
    return `<section class="scel ${C.cerca ? "cerca" : ""}"><header><button class="tondo" data-f="annullaCarica" aria-label="Annulla">${icona("chiudi")}</button><span class="f1"><h1>${titolo}</h1><p>${sotto}</p></span><span class="scel-q" role="group" aria-label="Numero di giocatori">${[["due", "2v2"], ["uno", "1v1"]].map(([k, t]) => `<button aria-pressed="${(k === "uno") === !!C.singolo}" data-f="cgQuanti:${k}">${t}</button>`).join("")}</span></header>
    <div class="scel-f" id="scel-f"><div class="scel-i" id="scel-i">${f ? "" : `<canvas id="scel-c" width="1280" height="720"></canvas>`}${C.cerca ? "" : pers}</div>${C.cerca ? `<span class="cerco"><i class="girino"></i>Ricerca dei giocatori...</span>` : ""}</div>
    ${C.foto.length > 1 && !C.cerca ? `<div class="scel-t" aria-label="Cambia foto">${C.foto.map((x, k) => `<button class="${k === C.k ? "on" : ""}" data-f="cgFoto:${k}" aria-label="Foto ${k + 1}"><canvas data-mini="${k}" width="144" height="81"></canvas></button>`).join("")}</div>` : ""}
    <div class="scel-p">${lati().map((P, d) => `<div><span>${LATI[d]}</span><div>${P.map(posto).join("")}</div></div>`).join("")}</div>
    <footer>${n ? `<button class="bt largo" disabled>${C.cerca ? "Ricerca in corso..." : n === 1 ? "1 giocatore da indicare" : `${n} giocatori da indicare`}</button>` : bt("Continua", "cgAvanti", "g largo", "avanti")}</footer></section>`;
  }
  // ---------- la tendina ----------
  const generico = (i) => { const C = bozza(), k = C.io; return k == null || k === i ? "Salvato come Giocatore. Puoi aggiungere il nome in seguito" : `Salvato come ${(k < 2) === (i < 2) ? "Compagno" : C.singolo ? "Avversario" : `Avversario ${(i % 2) + 1}`}`; };
  function foglio() {
    const C = bozza(), { i, q, mano } = ora, ok = fatto(i), g = C.giocatori[i], altri = S.giocatori.filter((x) => x.id !== S.mio.io && (!C.giocatori.includes(x.id) || x.id === g)).sort((a, b) => a.nome.localeCompare(b.nome));
    app.foglio(`<div class="riga tra"><span class="riga">${q ? `<canvas class="scel-r" id="scel-r" width="150" height="150"></canvas>` : ""}<h2>Chi è?</h2></span><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>
    ${mano ? `<div class="segm" role="group" aria-label="Lato del campo">${LATI.map((t, d) => `<button class="${(i > 1) === !!d ? "on" : ""}" aria-pressed="${(i > 1) === !!d}" data-f="cgLato:${d}">${t}</button>`).join("")}</div>` : ""}
    <div class="cg-l">${C.io == null || C.io === i ? `<button class="cg-g io ${C.io === i ? "on" : ""}" data-f="cgIo">${avatar(io())}<b>Sono io</b></button>` : ""}${altri.map((x) => `<button class="cg-g ${x.id === g ? "on" : ""}" data-f="cgLui:${x.id}">${avatar(x)}<b>${e(x.nome)}</b></button>`).join("")}<button class="cg-g ${C.ignoti[i] ? "on" : ""}" data-f="cgBoh"><i class="av-v">?</i><b>Non lo so</b></button></div>
    <p class="m">${daSolo() ? "Oppure inserisci il nome" : "Se non è nella lega, inserisci il nome. Quando entrerà, troverà le sue partite."}</p><div class="riga"><input id="cg-n" type="text" placeholder="Nome del giocatore" aria-label="Nome del giocatore" maxlength="24" enterkeyhint="done">${bt("Aggiungi", "cgNome", "v")}</div>${ok ? bt("Rimuovi", "cgTogli", "r largo", "cestino") : ""}`);
    if (q) ritratto($("scel-r"), q);
  }
  // Il primo posto libero dalla sua parte
  function apri(q, f, mano) { const d = q.dietro ? 1 : 0, P = lati()[d], i = P.find((x) => !fatto(x)); if (i == null) return app.nota(`${d ? "Oltre la rete" : "Vicino al telefono"} i giocatori sono completi. Per cambiarne uno, tocca il nome in basso`); ora = { i, q, f, mano }; tocco(); foglio(); }
  function segna(cosa) {
    const C = bozza(), { i, q, f } = ora; cosa(C, i);
    if (q) { C.segni[i] = Object.assign(q, { foto: f }); C.maglie[i] = nomeColore(q.c, f.chi.map((x) => x.c)); }
    ora = null; app.chiudi(); tocco(); app.disegna(); if (!mancano()) { const c = C; setTimeout(() => { if (bozza() === c && !mancano() && c.scelta && !document.querySelector("#sopra .foglio")) azioni.cgAvanti(); }, 700); } else verso();
  }
  const libera = (C, i) => { if (C.io === i) C.io = null; C.giocatori[i] = null; delete C.ignoti[i]; };
  const azioni = {
    cgTocca(k) { const f = foto(), { l, r } = riconosci(f), q = l[Number(k)]; if (!q) return; const i = r.get(q); if (i == null) return apri(q, f); ora = { i, q, f }; foglio(); },
    // un posto in basso: se nella foto c'e' ancora qualcuno da quella parte si va su di lui, altrimenti si dice il nome e basta
    cgPosto(i) { i = Number(i); const C = bozza(), f = foto(); if (C.cerca) return; if (fatto(i)) { ora = { i, q: C.segni[i], f: C.segni[i]?.foto }; return foglio(); } const { l, r } = f ? riconosci(f) : { l: [], r: new Map() }, q = l.find((x) => !r.has(x) && !!x.dietro === i > 1); ora = { i, q: q || null, f }; foglio(); },
    cgFoto(k) { bozza().k = Number(k); foto().presa = true; bozza().sx = null; tocco(); app.disegna(); },
    cgLato(d) { const P = lati()[Number(d)], i = P.find((x) => !fatto(x)); if (i == null) return app.nota("Da quel lato i giocatori sono completi"); ora.i = i; ora.q.dietro = !!Number(d); foglio(); },
    cgQuanti(v) { const C = bozza(), si = v === "uno"; if (si === !!C.singolo) return; C.singolo = si; if (si) for (const i of [1, 3]) { if (fatto(i) && !fatto(i - 1)) { C.giocatori[i - 1] = C.giocatori[i]; C.segni[i - 1] = C.segni[i]; C.maglie[i - 1] = C.maglie[i]; if (C.ignoti[i]) C.ignoti[i - 1] = true; if (C.io === i) C.io = i - 1; } else if (C.io === i) C.io = null; C.giocatori[i] = null; C.segni[i] = null; C.maglie[i] = ""; delete C.ignoti[i]; } tocco(); app.disegna(); },
    cgIo() { segna((C, i) => { const era = C.giocatori.indexOf(S.mio.io); if (era >= 0 && era !== i) libera(C, era); delete C.ignoti[i]; C.giocatori[i] = S.mio.io; C.io = i; }); },
    cgLui(id) { segna((C, i) => { if (C.io === i) C.io = null; delete C.ignoti[i]; C.giocatori[i] = id; }); },
    cgBoh() { segna((C, i) => { libera(C, i); C.ignoti[i] = true; }); },
    async cgNome() { const n = $("cg-n").value.trim(); if (!n) return app.nota("Inserisci un nome"); const c = S.giocatori.find((g) => g.nome.toLowerCase() === n.toLowerCase()); if (c) return bozza().giocatori.includes(c.id) ? app.nota(`${c.nome} è già tra i giocatori`) : c.id === S.mio.io ? azioni.cgIo() : azioni.cgLui(c.id); const g = await bozza().crea(n); azioni.cgLui(g.id); },
    cgTogli() { const C = bozza(), { i } = ora; libera(C, i); C.segni[i] = null; C.maglie[i] = ""; ora = null; app.chiudi(); app.disegna(); },
    cgAvanti() { const C = bozza(); if (daSolo() && C.io == null) return app.nota("Indica chi sei. Tocca un nome in basso"); C.fuori = C.io == null; C.scelta = false; app.disegna(); scrollTo(0, 0); },
    cgIndietro() { bozza().scelta = true; bozza().sx = null; app.disegna(); },
  };
  // ---------- dopo il disegno ----------
  function ritratto(cv, q) { const I = q?.foto?.img || ora?.f?.img; if (!cv || !I?.width) return; const h = (q.y1 - q.y0) * I.height, l = Math.min(I.width, I.height, Math.max((q.x1 - q.x0) * I.width * 1.15, h * 0.72)), x = Math.max(0, Math.min(I.width - l, ((q.x0 + q.x1) / 2) * I.width - l / 2)), y = Math.max(0, Math.min(I.height - l, q.y0 * I.height - h * 0.05)), g = cv.getContext("2d"); g.imageSmoothingQuality = "high"; g.drawImage(I, x, y, l, l, 0, 0, cv.width, cv.height); }
  // La foto scorre da sola verso chi manca
  function verso(subito) { const f = foto(), s = $("scel-f"), im = $("scel-i"); if (!f || !s || !im) return; const { l, r } = riconosci(f), L = l.filter((q) => !r.has(q)), m = subito && !r.size ? l : L.length ? [L[0]] : []; if (!m.length) return; const c = m.reduce((n, q) => n + (q.x0 + q.x1) / 2, 0) / m.length, x = c * im.offsetWidth - s.clientWidth / 2; s.scrollTo({ left: x, behavior: subito ? "instant" : "smooth" }); }
  function dopo() {
    const s = $("scel-f"), C = bozza(); document.documentElement.classList.toggle("in-scel", !!s); if (!s) { for (const x of document.querySelectorAll("canvas[data-ritratto]")) ritratto(x, C?.segni[x.dataset.ritratto]); return; }
    const im = $("scel-i"), f = foto(); if (f) { f.img.className = "scel-img"; im.prepend(f.img); im.style.aspectRatio = `${f.img.width}/${f.img.height}`; } else C.anteprima?.($("scel-c"), im);
    for (const x of document.querySelectorAll("canvas[data-mini]")) { const y = C.foto[x.dataset.mini]; if (y?.img.width) x.getContext("2d").drawImage(y.img, 0, 0, x.width, x.height); } for (const x of document.querySelectorAll("canvas[data-ritratto]")) ritratto(x, C.segni[x.dataset.ritratto]);
    document.querySelector(".scel-t .on")?.scrollIntoView({ inline: "center", block: "nearest" });
    if (C.sx == null) { verso(true); C.sx = s.scrollLeft; } else s.scrollLeft = C.sx; s.onscroll = () => { C.sx = s.scrollLeft; };
    // un tocco dove l'app non ha cerchiato nessuno
    im.onclick = (ev) => {
      if (ev.target.closest(".chie") || !f || C.cerca) return; const b = im.getBoundingClientRect(), x = (ev.clientX - b.left) / b.width, y = (ev.clientY - b.top) / b.height; if (x < 0 || x > 1 || y < 0 || y > 1) return; ev.stopPropagation();
      const vic = f.tutti.filter((q) => x > q.x0 - 0.02 && x < q.x1 + 0.02 && y > q.y0 - 0.03 && y < q.y1 + 0.03).sort((p, q) => Math.abs(p.x0 + p.x1 - 2 * x) - Math.abs(q.x0 + q.x1 - 2 * x))[0]; if (vic) return apri(vic, f, true);
      // nessuno di riconosciuto li': un riquadro della misura giusta per quella distanza
      const cam = C.parti[0]?.esame?.cam, rete = (cam && proietta(cam, 5, 10, 0.3, cam.W, cam.H)?.[1] / cam.H) || 0.5, dietro = y < rete, pari = f.chi.filter((q) => !!q.dietro === dietro), h = pari.length ? pari.reduce((n, q) => n + q.y1 - q.y0, 0) / pari.length : dietro ? 0.13 : 0.42, w = (h * 0.42 * f.img.height) / f.img.width, q = { x0: Math.max(0, x - w / 2), x1: Math.min(1, x + w / 2), y0: Math.max(0, y - h * 0.4), y1: Math.min(1, y + h * 0.6), dietro, s: 0.3, mano: true }; q.c = coloreDi(f.img, q); q.g = coloreDi(f.img, q, true); apri(q, f, true);
    };
  }
  return { vista, azioni, dopo, mancano, fatto, ritratto };
}
