// Le statistiche che scegli tu: cosa, chi e quando. Il campo in 3D si adatta e si gira col dito. Qui anche il racconto della partita.
import { NESSUNO, perc } from "./stat.js";
import { coppiaDi } from "./regole.js";
import { ZONE, mappa, colpiDi } from "./mappe.js";
import { dallAlto, tono } from "./campo-vista.js";
import { campo as tela3 } from "./campo3d.js";
import { e, num, icona, avatar, circa, sti } from "./ui.js";
let app; export const collega = (a) => { app = a; };
export const X = { stat: "stai", chi: null, quando: "tutto", vista: "tre", giro: 0.3 };
const OK = "#3fbf6f", NO = "#ff5d57", CREMA = "#fffaf0", BLU = "#5f8dff", ARA = "#ff8b3d", LIME = "#c6e01e";

// ---------- cosa si puo' scegliere ----------
export const STATS = [
  { id: "stai", gr: "Dove in campo", nome: "Tempo in campo", ic: "campo", dice: "Dove sta durante gli scambi" },
  { id: "fine", gr: "Dove in campo", nome: "Fine dello scambio", ic: "bersaglio", dice: "Dov'è quando il punto finisce" },
  { id: "vinci", gr: "Dove in campo", nome: "Punti vinti per zona", ic: "coppa", dice: "Da dove vince di più" },
  { id: "colpi", gr: "Dove in campo", nome: "Vincenti ed errori", ic: "smash", dice: "Verdi i vincenti, rossi gli errori" },
  { id: "game", gr: "A confronto", nome: "Game vinti", ic: "coppa", coppia: true, dice: "Quanti ne ha presi ogni coppia" },
  { id: "punti", gr: "A confronto", nome: "Punti vinti", ic: "palla", coppia: true, dice: "Quanti ne ha vinti ogni coppia" },
  { id: "servizio", gr: "A confronto", nome: "Punti al servizio", ic: "fulmine", dice: "Vinti quando batte lui" },
  { id: "turni", gr: "A confronto", nome: "Turni di servizio", ic: "scudo", dice: "Game vinti quando batte lui" },
  { id: "rete", gr: "A confronto", nome: "Tempo a rete", ic: "rete", dice: "Quanto sta vicino alla rete" },
  { id: "dist", gr: "A confronto", nome: "Distanza dalla rete", ic: "campo", dice: "In media, in metri" },
  { id: "corsa", gr: "A confronto", nome: "Quanto si muove", ic: "scarpa", dice: "Metri al minuto" },
  { id: "vincenti", gr: "A confronto", nome: "Vincenti", ic: "smash", dice: "Punti chiusi" },
  { id: "errori", gr: "A confronto", nome: "Errori", ic: "attento", dice: "Punti regalati" },
  { id: "voto", gr: "A confronto", nome: "Voto", ic: "stella", dice: "Da 4 a 10" },
];
const QUANDO = [["tutto", "Sempre"], ["servizio", "Quando serve"], ["risposta", "Quando risponde"], ["gvinti", "Nei game vinti"], ["gpersi", "Nei game persi"], ["corti", "Scambi corti"], ["lunghi", "Scambi lunghi"]];
const QSPIEGA = { servizio: "Batte la sua coppia", risposta: "Battono gli altri", corti: "Fino a 6 secondi", lunghi: "Più di 12 secondi" };
// chi ha vinto il game di ogni punto
const giochi = new WeakMap();
function vg(passi) { if (giochi.has(passi)) return giochi.get(passi); const o = new Map(); let da = 0; passi.forEach((p, i) => { if (p.evento.game) { for (let k = da; k <= i; k++) o.set(passi[k], p.evento.game); da = i + 1; } }); giochi.set(passi, o); return o; }
function vale(q, p, c, passi) {
  if (q === "tutto") return true; if (q === "servizio") return p.serve === c; if (q === "risposta") return p.serve !== c;
  if (q === "gvinti" || q === "gpersi") { const v = vg(passi).get(p); return !!v && (v === c) === (q === "gvinti"); }
  const d = p.fine - p.t; if (q === "corti") return d > 0 && d <= 6; if (q === "lunghi") return d > 12;
  return q.startsWith("set") ? p.set === Number(q.slice(3)) : true;
}
const nomiQuando = (passi) => { const n = Math.max(1, ...passi.map((p) => p.set || 1)); return [QUANDO[0], ...(n > 1 ? Array.from({ length: n }, (_, i) => [`set${i + 1}`, `Set ${i + 1}`]) : []), ...QUANDO.slice(1)]; };
// I conti di uno sui punti scelti
export function conta(passi, g, q) {
  const c = coppiaDi(g), o = { punti: 0, vinti: 0, serviti: 0, servitiVinti: 0, turni: 0, tenuti: 0, vincenti: 0, errori: 0, game: 0, gameVinti: 0 };
  for (const p of passi) {
    if (!vale(q, p, c, passi)) continue; const v = p.vince === c;
    o.punti++; o.vinti += v; if (p.battitore === g) { o.serviti++; o.servitiVinti += v; }
    if (p.evento.game) { o.game++; o.gameVinti += p.evento.game === c; if (!p.tb && p.battitore === g) { o.turni++; o.tenuti += p.evento.game === c; } }
    if (p.chi === g) { o.vincenti += p.come === "vincente"; o.errori += p.come === "errore"; }
  }
  return o;
}
// ---------- i dati della scelta ----------
// D = { m, t, chi: posti veri, mp(q, g): mappa filtrata, nome(g), g4: giocatori } preparato da chi chiama
export function prepara(m, t, mpTutta, gio, mioPosto) {
  const chi = [0, 1, 2, 3].filter((g) => m.giocatori[g] !== NESSUNO), memo = new Map(), crudi = !!m.tracce?.length;
  return { passi: t.passi, chi, mio: mioPosto, crudi, singolo: !!m.singolo, tutta: mpTutta, colpi: t.passi.some((p) => p.chi != null && p.come !== "non si vede"), stimati: t.stimati, id: m.id, voto: (g) => t.giocatori[g].voto, votabile: true, gioc: (g) => gio(m.giocatori[g]),
    mp(q, g) { if (!mpTutta || q === "tutto" || !crudi) return mpTutta; const k = `${q}-${coppiaDi(g)}`; if (!memo.has(k)) memo.set(k, mappa(m, t, (p) => vale(q, p, coppiaDi(g), t.passi))); return memo.get(k); } };
}
// Per dire dove si vince servono almeno due zone con quattro punti di cui si sa chi li ha vinti. Con meno zone si passa da sei a tre
const MINIMO = 4, piene = (l) => (l || []).filter(([n]) => n >= MINIMO).length;
const zone = (mp, g) => { if (!mp) return null; const s = mp.v6?.[g], t = mp.v?.[g]; return piene(s) >= 4 ? { sei: true, l: s } : piene(t) >= 2 ? { sei: false, l: t } : null; };
const possibili = (D) => STATS.filter((s) => (D.solo && s.gr !== "Dove in campo" ? false : s.gr === "Dove in campo" ? !!D.tutta && (s.id !== "colpi" || D.colpi) && (s.id !== "fine" || D.tutta.gf) && (s.id !== "vinci" || D.chi.some((g) => zone(D.tutta, g))) : s.id === "rete" ? !!D.tutta : s.id === "dist" ? !!D.tutta?.dr : s.id === "corsa" ? !!D.tutta?.corsa && D.chi.some((g) => D.tutta.corsa[g][1] >= 30) : s.id === "vincenti" || s.id === "errori" ? D.colpi : s.id === "voto" ? D.votabile : true));
const quandi = (D, s) => (s.gr === "Dove in campo" || s.id === "rete" || s.id === "dist" || s.id === "corsa") && !D.crudi ? [QUANDO[0]] : s.id === "voto" ? [QUANDO[0]] : s.id === "game" ? nomiQuando(D.passi).filter(([k]) => !/^g|corti|lunghi/.test(k)) : s.id === "turni" || s.id === "servizio" ? nomiQuando(D.passi).filter(([k]) => k !== "servizio" && k !== "risposta" && !(s.id === "turni" && /corti|lunghi|^g/.test(k))) : nomiQuando(D.passi);
// Cosa e' una stima, e perche': chi ha vinto lo scambio quando conta quali scambi si guardano, i metri fatti, chi e' chi con la maglia uguale. Nei game interi i punti vinti tornano, quelli non sono stime
const perche = (D, { s, q }, k) => (s.id === "vinci" || ((s.id === "punti" || s.id === "servizio") && (q === "corti" || q === "lunghi"))) && D.stimati ? `scambi:${D.id || ""}` : s.id === "corsa" ? "metri" : D.tutta?.inc && (s.gr === "Dove in campo" || s.id === "rete" || s.id === "dist") && (k == null || D.tutta.inc.includes(k < 2 ? "A" : "B")) ? "maglie" : "";
function scelta(D) {
  const l = possibili(D); if (!l.length) return null; const s = l.find((x) => x.id === X.stat) || l[0], g = D.chi.includes(X.chi) ? X.chi : D.chi.includes(D.mio) ? D.mio : D.chi[0], qq = quandi(D, s).filter(([k]) => s.id !== "vinci" || k === "tutto" || zone(D.mp(k, g), g)), q = qq.some(([k]) => k === X.quando) ? X.quando : "tutto"; return { s, g, q, qq, l };
}
// valore di ognuno per la statistica scelta: v da 0 a 1 per l'altezza, txt da scrivere
function valore(D, s, g, q) {
  const k = conta(D.passi, g, q), mp = D.tutta && D.mp(q, g), pz = (a, b, min = 1) => (b >= min ? { v: a / b, txt: `${Math.round((100 * a) / b)}%`, sotto: `${a} su ${b}` } : null), z = mp && mp.z[g], tot = z ? z.reduce((a, b) => a + b, 0) : 0;
  switch (s.id) {
    case "game": return k.game ? { v: k.gameVinti / Math.max(1, k.game), txt: String(k.gameVinti), sotto: `su ${k.game}` } : null;
    case "punti": return pz(k.vinti, k.punti);
    case "servizio": return pz(k.servitiVinti, k.serviti);
    case "turni": return k.turni ? { v: k.tenuti / k.turni, txt: `${k.tenuti} su ${k.turni}`, sotto: "tenuti" } : null;
    case "stai": case "rete": return tot >= 4 ? { v: z[0] / tot, txt: `${Math.round((100 * z[0]) / tot)}%`, sotto: "a rete" } : null;
    case "fine": { const f = mp?.gf?.[g], n = f ? f.reduce((a, b) => a + b, 0) : 0, r = f ? f.slice(0, 50).reduce((a, b) => a + b, 0) : 0; return n >= 3 ? { v: r / n, txt: `${Math.round((100 * r) / n)}%`, sotto: "a rete" } : null; }
    case "vinci": { const w = mp.v[g], n = w.reduce((a, b) => a + b[0], 0), v = w.reduce((a, b) => a + b[1], 0); return pz(v, n, 3); }
    case "colpi": return k.vincenti + k.errori ? { v: k.vincenti / (k.vincenti + k.errori), txt: `${k.vincenti} e ${k.errori}`, sotto: "vincenti, errori" } : null;
    case "dist": { const d = mp?.dr?.[g]; return d?.[1] >= 4 ? { v: 1 - d[0] / d[1] / 100, txt: `${num(d[0] / d[1] / 10, 1)} m`, sotto: "dalla rete", meno: true } : null; }
    case "corsa": { const c = mp?.corsa?.[g]; if (!(c?.[1] >= 40)) return null; const x = (60 * c[0]) / c[1]; return { v: Math.min(1, x / 90), txt: `${Math.round(x)} m`, sotto: "al minuto" }; }
    case "vincenti": return { v: k.vincenti / Math.max(1, ...D.chi.map((i) => conta(D.passi, i, q).vincenti)), txt: String(k.vincenti), sotto: k.vincenti === 1 ? "vincente" : "vincenti" };
    case "errori": return { v: k.errori / Math.max(1, ...D.chi.map((i) => conta(D.passi, i, q).errori)), txt: String(k.errori), sotto: k.errori === 1 ? "errore" : "errori", meno: true };
    case "voto": return { v: (D.voto(g) - 3) / 7, txt: num(D.voto(g), 1), sotto: "voto" };
  }
  return null;
}

// ---------- il campo in 3D (lo disegna campo3d.js) ----------
// Dalla scelta alla scena: collina per il tempo, blocchi per zone e confronti, spilli per i colpi
const GRIGIO = "#77716a", D3 = [[0, 5], [5, 7], [7, 10]];
function scena(D, { s, g, q }) {
  const mp = D.tutta && D.mp(q, g);
  if (s.id === "stai" || s.id === "fine") { const h = mp ? (s.id === "stai" ? mp.g : mp.gf)[g] : []; return { vuota: !h.some(Boolean), tre: { mia: h, tinta: g === D.mio || D.solo ? "lime" : g < 2 ? "blu" : "terra" } }; }
  if (s.id === "vinci") {
    const z = zone(mp, g), l = z?.l || [], sei = !!z?.sei, B = l.map(([n, v], i) => { const [d0, d1] = D3[sei ? i >> 1 : i], x0 = sei ? (i % 2) * 5 : 0, poco = n < MINIMO; return { x0: x0 + 0.2, x1: x0 + (sei ? 4.8 : 9.8), y0: 10 - d1 + 0.2, y1: 10 - d0 - 0.2, h: poco ? 0.08 : 0.2 + (3.2 * v) / n, c: poco ? GRIGIO : tono(Math.round((100 * v) / n), 9), t: poco ? "-" : circa(`${Math.round((100 * v) / n)}%`, !!perche(D, { s, q }, g)) }; });
    return { vuota: !l.length, tre: { blocchi: B, etichette: B.map((b, i) => ({ id: `z${i}`, html: `<b>${b.t}</b>`, p: [(b.x0 + b.x1) / 2, (b.y0 + b.y1) / 2, 1], blocco: i, su: 0.2, classe: "bl" })) } };
  }
  if (s.id === "colpi") { const l = D.solo ? mp?.lista || [] : D.colpi ? colpiDi(D.tutta, D.passi.filter((p) => vale(q, p, coppiaDi(g), D.passi)), g) : []; return { vuota: !l.length, tre: { colpi: l } }; }
  const posti = s.coppia ? [D.chi[0], D.chi.find((x) => x >= 2)] : D.chi, dove = posti.length === 2 ? [[5, 3.4], [5, 16.6]] : [[2.5, 3.6], [7.5, 3.6], [7.5, 16.4], [2.5, 16.4]], r = s.coppia ? 1.6 : 1.3, V = posti.map((k) => valore(D, s, k, q));
  const B = posti.map((k, i) => ({ x0: dove[i][0] - r, x1: dove[i][0] + r, y0: dove[i][1] - r, y1: dove[i][1] + r, h: V[i] ? 0.3 + 3.5 * V[i].v : 0.1, c: !V[i] ? GRIGIO : k === g && !s.coppia ? LIME : k < 2 ? BLU : ARA }));
  return { tre: { blocchi: B, etichette: posti.map((k, i) => ({ id: `q${k}`, html: `<b>${circa(V[i]?.txt || "-", !!perche(D, { s, q }, k))}</b><small>${e(taglia((s.coppia ? (k < 2 ? D.coppie[0] : D.coppie[1]) : D.gioc(k).nome).replace(/Avversario /g, "Avv. "), s.coppia ? 18 : 11))}</small>`, p: [...dove[i], 1], blocco: i, su: 0.35, classe: "bl" })) } };
}
export const taglia = (t, n) => (String(t).length > n ? `${String(t).slice(0, n - 1).trimEnd()}…` : String(t));

// ---------- il riquadro ----------
let qui = null, girato = false;
function frase(D, { s, g, q }) {
  const n = e(D.gioc(g).nome), io = g === D.mio, V = (k) => valore(D, s, k, q), mp = D.tutta && D.mp(q, g), z = mp?.z[g], tot = z?.reduce((a, b) => a + b, 0) || 0, dice = (a, b) => (io ? a : b);
  if (s.id === "stai") { if (tot < 4) return "Qui ci sono pochi scambi da guardare"; const i = z.indexOf(Math.max(...z)); return `${dice("Stai", `${n} sta`)} soprattutto ${ZONE[i].nome.toLowerCase()}, il ${Math.round((100 * z[i]) / tot)}% del tempo`; }
  if (s.id === "fine") { const v = V(g); return v ? `Alla fine dello scambio ${dice("sei", `${n} è`)} a rete ${v.txt === "0%" ? "quasi mai" : `il ${v.txt} delle volte`}` : "Qui ci sono pochi scambi da guardare"; }
  if (s.id === "vinci") { const l = (mp?.v[g] || []).map(([a, b], i) => ({ i, a, p: a >= MINIMO ? b / a : -1 })).sort((a, b) => b.p - a.p)[0]; return l?.p >= 0 ? `${dice("Rendi", `${n} rende`)} di più ${ZONE[l.i].nome.toLowerCase()}, ${Math.round(100 * l.p)}% dei punti` : "Ancora pochi punti per dirlo"; }
  if (s.id === "colpi") { const L = D.solo && (mp?.lista || []), k = L ? { vincenti: L.filter((x) => x.bene).length, errori: L.filter((x) => !x.bene).length } : conta(D.passi, g, q); return `${dice("Hai", `${n} ha`)} fatto ${k.vincenti === 1 ? "1 vincente" : `${k.vincenti} vincenti`} e ${k.errori === 1 ? "1 errore" : `${k.errori} errori`}`; }
  const posti = s.coppia ? [D.chi[0], D.chi.find((x) => x >= 2)] : D.chi, l = posti.map((k) => ({ k, x: V(k) })).filter((x) => x.x), ord = [...l].sort((a, b) => (s.id === "errori" ? a.x.v - b.x.v : b.x.v - a.x.v)); if (l.length < 2) return s.dice;
  const chi = (k) => (s.coppia ? (k < 2 ? D.coppie[0] : D.coppie[1]) : D.gioc(k).nome); if (Math.abs(ord[0].x.v - ord[1].x.v) < 0.001) return `Pari: ${ord[0].x.txt}`;
  return `${{ dist: "Più vicino alla rete", errori: "Sbaglia meno", corsa: "Si muove di più" }[s.id] || "Meglio di tutti"}: ${e(chi(ord[0].k))}, ${ord[0].x.txt}`;
}
const menuSel = (cosa, et, v) => `<button class="sel" data-f="exApri:${cosa}" aria-haspopup="dialog"><span><small>${et}</small><b>${v}</b></span>${icona("giu", "p")}</button>`;
export function carta(D) {
  const c = scelta(D), solo = !!D.solo; if (!c) return ""; qui = { D, c }; const { s, g, q, qq } = c, sc = scena(D, c), campo = s.gr === "Dove in campo", alto = campo && X.vista === "alto", mp = D.tutta && D.mp(q, g);
  const z = campo && mp && s.id !== "colpi" ? (s.id === "fine" && mp.gf ? [mp.gf[g].slice(0, 50), mp.gf[g].slice(50, 70), mp.gf[g].slice(70)].map((x) => x.reduce((a, b) => a + b, 0)) : mp.z[g]) : null, tz = z?.reduce((a, b) => a + b, 0) || 1;
  const righe = solo ? "" : (s.coppia ? [D.chi[0], D.chi.find((x) => x >= 2)] : D.chi).map((k) => { const v = valore(D, s, k, q), nome = s.coppia ? (k < 2 ? D.coppie[0] : D.coppie[1]) : D.gioc(k).nome; return `<button class="cfr ${k === g && !s.coppia ? "on" : ""}" ${s.coppia ? "disabled" : `data-f="exChi:${k}"`} aria-pressed="${k === g}">${s.coppia ? "" : avatar(D.gioc(k), "pi")}<span class="f1"><span class="riga tra"><b class="troncata">${e(nome)}</b><span class="n">${v ? circa(v.txt, !!perche(D, c, k)) : "-"}</span></span><i class="ba"><i style="width:${v ? Math.max(3, Math.round(100 * v.v)) : 0}%;background:${k === g && !s.coppia ? LIME : k < 2 ? BLU : ARA}"></i></i></span></button>`; }).join("");
  return `<section class="notte pila esplora" id="esplora">${menuSel("stat", "Statistica", s.nome)}<div class="sel-due ${solo || !campo ? "una" : ""}">${solo || !campo ? "" : menuSel("chi", "Chi", e(D.gioc(g).nome))}${qq.length > 1 ? menuSel("quando", "Quando", qq.find(([k]) => k === q)[1]) : ""}</div>
  <p class="dico">${sc.vuota ? "Ancora pochi dati per dirlo" : frase(D, c)}${!sc.vuota && perche(D, c, campo ? g : null) ? ` ${sti(perche(D, c, campo ? g : null))}` : ""}</p>
  <div class="campo3 campo-g" id="scena" data-gira role="img" aria-label="${s.nome}, campo in 3D">${tela3() || !campo || !mp ? "" : dallAlto({ g: (s.id === "fine" ? mp.gf : mp.g)[g], v: mp.v[g], colpi: sc.tre.colpi || [] }, s.id === "fine" ? "stai" : s.id)}${sc.vuota ? `<span class="pochi">Pochi dati per questa scelta</span>` : ""}</div>
  <div class="riga tra">${campo ? `<div class="due-v" role="radiogroup" aria-label="Come si guarda">${[["tre", "3D"], ["alto", "Dall'alto"]].map(([k, n]) => `<button role="radio" aria-checked="${X.vista === k}" class="${X.vista === k ? "on" : ""}" data-f="exVista:${k}">${n}</button>`).join("")}</div>` : "<span></span>"}${girato ? "" : `<span class="gira-t" id="ex-gira">${icona("ruotad", "p")}<span>Trascina<i> per girare</i></span></span>`}</div>
  ${z ? `<div class="tre-z">${ZONE.map((x, i) => `<span><b class="n">${Math.round((100 * z[i]) / tz)}%</b>${x.nome}</span>`).join("")}</div>` : ""}${righe ? `<div class="cfr-l">${campo ? `<small>${{ stai: "Tempo a rete", fine: "A rete a fine scambio", vinci: "Punti vinti", colpi: "Vincenti ed errori" }[s.id]}</small>` : ""}${righe}</div>` : ""}</section>`;
}
// Dopo il disegno si posa il campo nel riquadro e si mostra la scelta
export function dopo() {
  const box = document.getElementById("scena"), c3 = box && qui && tela3(); if (!c3) return; const [a, z] = X.vista === "alto" && qui.c.s.gr === "Dove in campo" ? [-Math.PI / 2, 1.45] : [-0.42, 0.62], ora = `${X.vista}${qui.c.s.gr}`;
  c3.monta(box, { suGiro: () => { girato = true; document.getElementById("ex-gira")?.classList.add("sparito"); } }); if (vista3 !== ora || !c3._gia) c3.gira(a, z, !c3._gia); c3._gia = true; vista3 = ora; c3.mostra(scena(qui.D, qui.c).tre);
}
let vista3 = "";
const foglioDi = (t, l, f, att) => `<div class="riga tra"><h2>${t}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${l.map(([gr, v]) => `${gr ? `<span class="lab">${gr}</span>` : ""}<div class="opz">${v.map(([k, n, ic, d, no]) => `<button class="${String(k) === String(att) ? "on" : ""}" aria-pressed="${String(k) === String(att)}" ${no ? "disabled" : `data-f="${f}:${k}"`}>${ic || ""}<span class="f1"><b>${n}</b>${d ? `<small>${d}</small>` : ""}</span>${String(k) === String(att) ? icona("ok") : ""}</button>`).join("")}</div>`).join("")}`;
export const azioni = {
  exApri(x) {
    const { D, c } = qui; if (x === "chi") return app.foglio(foglioDi("Chi guardo?", [["", D.chi.map((k) => [k, e(D.gioc(k).nome), avatar(D.gioc(k), "pi")])]], "exChi", c.g));
    if (x === "quando") return app.foglio(foglioDi("In quali momenti?", [["", c.qq.map(([k, n]) => [k, n, "", QSPIEGA[k] || ""])]], "exQuando", c.q));
    const gr = [...new Set(c.l.map((s) => s.gr))]; app.foglio(foglioDi("Cosa vuoi vedere?", gr.map((y) => [y, STATS.filter((s) => s.gr === y && (c.l.includes(s) || (s.id === "vinci" && D.tutta))).map((s) => [s.id, s.nome, `<i class="bollo">${icona(s.ic)}</i>`, c.l.includes(s) ? s.dice : "Servono più partite", !c.l.includes(s)])]).filter(([, l]) => l.length), "exStat", c.s.id));
  },
  exStat(x) { X.stat = x; app.chiudi(); app.disegna(); }, exChi(x) { X.chi = Number(x); app.chiudi(); app.disegna(); }, exQuando(x) { X.quando = x; app.chiudi(); app.disegna(); }, exVista(x) { X.vista = x; app.disegna(); },
};

// ---------- com'e' andata, senza grafici da decifrare ----------
const N = ["", "un", "due", "tre", "quattro", "cinque", "sei", "sette", "otto"];
export function racconto(passi) {
  const set = [], pt = []; for (const p of passi) { (pt[p.set - 1] ??= { A: 0, B: 0, tb: true })[p.vince]++; if (!p.tb) pt[p.set - 1].tb = false; if (p.evento.game) (set[p.set - 1] ??= []).push({ c: p.evento.game, brk: !p.tb && p.serve !== p.evento.game, tb: !!p.tb }); }
  return set.map((l, i) => l && [l, pt[i]]).filter(Boolean).map(([l, q]) => {
    // il super tie-break al posto del terzo set si racconta a punti
    if (q.tb && l.length === 1) return { giri: [{ c: l[0].c, a: q.A, b: q.B }], W: l[0].c, a: q.A, b: q.B, dice: "Super tie-break", corto: true };
    let a = 0, b = 0; const giri = l.map((x) => { x.c === "A" ? a++ : b++; return { ...x, a, b }; }), W1 = a === b ? null : a > b ? "A" : "B", io = (x) => (W1 === "A" ? [x.a, x.b] : [x.b, x.a]); let fila = 0; for (let i = l.length - 1; i >= 0 && l[i].c === W1; i--) fila++;
    const sotto = W1 ? Math.max(0, ...giri.map((x) => io(x)[1] - io(x)[0])) : 0, avanti = W1 && giri.every((x) => io(x)[0] >= io(x)[1]), pr = giri[l.length - fila - 1], da = pr ? io(pr).join("-") : "0-0";
    const dice = !W1 ? `${a} pari` : fila >= 3 && fila < l.length ? `Da ${da}, ${N[fila] || fila} game di fila` : fila === l.length ? "Senza perdere un game" : sotto >= 2 ? "In rimonta" : avanti ? "Sempre avanti" : "Combattuto fino alla fine"; return { giri, W: W1, a, b, dice };
  });
}
export function andata(passi, coppie, volti) {
  const l = racconto(passi); if (!l.length) return "";
  return `<section class="carta pila andata"><h3>Com'è andata</h3>${l.map((s, i) => `<div class="pila" style="gap:10px"><p class="riga tra"><b>${l.length > 1 && !s.corto ? `Set ${i + 1}: ` : ""}${s.dice}</b><b class="n">${s.a}-${s.b}</b></p><div class="scala" style="--n:${s.giri.length}">${["A", "B"].map((c) => `<span class="volti">${volti(c)}</span>${s.giri.map((x) => `<i class="${x.c === c ? `si ${c.toLowerCase()} ${x.brk ? "brk" : ""}` : ""}">${x.c === c || s.corto ? (c === "A" ? x.a : x.b) : ""}</i>`).join("")}`).join("")}</div></div>`).join("")}<p class="m leg"><span><i class="a"></i><span class="troncata">${coppie[0]}</span></span><span><i class="b"></i><span class="troncata">${coppie[1]}</span></span></p>${l.some((s) => s.giri.some((x) => x.brk)) ? `<p class="m leg"><span><i class="k"></i>Vinto mentre servivano gli altri</span></p>` : ""}</section>`;
}
export { perc };
