// I progressi di chi guarda: le partite migliori, dove sbaglia di piu', dove rende in campo. Vale da soli e in lega.
import * as St from "./stat.js";
import { S, gio, io, daSolo, spazi, mieTutte, caricaAltrove, NESSUNO, mappaDi, puoCaricare } from "./dati.js";
import { sommaMappe } from "./mappe.js";
import { consiglio, rigaConsiglio } from "./campo-vista.js";
import * as Ex from "./esplora.js";
import { cartaProgressi } from "./grafici.js";
import { e, num, quando, barra, chips, icona, intesta, linea, bt, nulla, circa, sti } from "./ui.js";
import { raggi } from "./scena.js";
let app; export const collega = (a) => { app = a; };
const F = { dove: "tutte" }, perc = St.perc;

export const barreColpi = (r) => { const l = St.perColpo(r), max = Math.max(1, ...l.flatMap((c) => [c.bene, c.male])); return l.map((c) => `<div class="colpo"><div class="riga tra"><span class="n" style="color:var(--no);font-size:17px;min-width:28px">${c.male}</span><b>${c.nome}</b><span class="n" style="color:var(--ok);font-size:17px;min-width:28px;text-align:right">${c.bene}</span></div><span class="bi" aria-hidden="true"><i style="--v:${c.male / max}"></i><i style="--v:${c.bene / max}"></i></span></div>`).join(""); };
// [quanti, vinti, quanti sono stime]: con una stima su dieci o meno il numero non si sposta, e non si segna. sola = la scritta "stima" sta gia' nel titolo
const incerta = ([n, , st]) => n >= 5 && st > n / 10;
export const quadro = (nome, c, testo = "", sola = false) => { const [n, v] = c, p = n >= 5 ? perc(v, n) : null, st = incerta(c); return `<div><b class="n">${p == null ? "-" : circa(`${p}%`, st)}${sti("scambi", st && !sola)}</b><span>${nome}</span>${testo ? `<small>${testo[0].toUpperCase() + testo.slice(1)}</small>` : ""}${barra(p || 0, 100, nome)}<span>${n < 5 ? "Ancora pochi punti" : `${v} su ${n}`}</span></div>`; };
export const quadriMomenti = (o) => `<div class="quadri">${St.DURATE.map((d, i) => quadro(`Scambi ${d.nome.toLowerCase()}`, o.durate[i], d.testo, true)).join("")}${quadro("Primo punto", o.primo, "", true)}${quadro("Quando sei sotto", o.sotto, "", true)}${quadro("Punti che pesano", o.pesanti, "break e 40 pari", true)}</div>`;

export function progressi() {
  // le partite degli altri gruppi arrivano dopo, senza far aspettare
  if (!S.altrove) caricaAltrove().then((nuove) => nuove && app.dove() === "progressi" && app.disegna());
  const posti = spazi(), l = mieTutte(F.dove), n = l.length, g = io();
  const testa = intesta("Progressi", daSolo() ? null : "profilo") , filtro = posti.length > 1 ? chips("prDove", [{ id: "tutte", nome: "Tutte" }, ...posti.map((x) => ({ id: x.lega, nome: x.nome }))], F.dove) : "";
  if (!n) return testa + `<main>${filtro}${nulla("Si parte da una partita", "Qui trovi le tue partite migliori, dove sbagli di più e le mappe del campo.", puoCaricare() ? `<a class="bt v" href="#carica">${icona("carica")}Carica il video</a>` : "", g?.skin)}</main>`;
  const r = St.somma(l.map((x) => x.r)), v = l.filter((x) => x.vinta).length, voti = l.map((x) => x.r.voto), media = voti.reduce((a, b) => a + b, 0) / n, ultimi = voti.slice(-12), o = St.momenti(l);
  const D = mieiDati(l), mp = D.tutta, colpi = St.perColpo(r), peggio = [...colpi].sort((a, b) => b.male - a.male)[0], meglio = [...colpi].sort((a, b) => b.bene - a.bene)[0];
  const top = [...l].sort((a, b) => b.r.voto - a.r.voto || b.m.quando - a.m.quando).slice(0, 3), su = n >= 6 ? voti.slice(-3).reduce((a, b) => a + b, 0) / 3 - voti.slice(-6, -3).reduce((a, b) => a + b, 0) / 3 : null;
  const contro = (x) => { const c = x.g < 2 ? [2, 3] : [0, 1], nomi = c.map((k) => x.m.giocatori[k]).filter((k) => k !== NESSUNO).map((k) => gio(k).nome); return nomi.join(" e "); };
  return testa + `<main>${filtro}<div class="due"><div class="col">${cartaProgressi()}
  <section class="notte pila"><div class="riga tra"><span class="m">Voto medio</span>${su != null && Math.abs(su) >= 0.2 ? `<span class="et ${su > 0 ? "ok" : "no"}">${su > 0 ? "In crescita" : "In calo"}</span>` : ""}</div><div class="riga" style="align-items:end;gap:14px"><b class="n" style="font-size:64px;line-height:.9">${num(media, 1)}</b><span class="m" style="padding-bottom:4px">${n === 1 ? "su 1 partita" : `su ${n} partite`}<br>${v === 1 ? "1 vinta" : `${v} vinte`}</span></div>${ultimi.length > 1 ? linea(ultimi, Math.min(5, ...ultimi) - 0.3, Math.max(7, ...ultimi) + 0.3) : ""}<div class="tre-z"><span><b class="n">${perc(v, n)}%</b>Vittorie</span><span><b class="n">${r.vincenti}</b>Vincenti</span><span><b class="n">${r.errori}</b>Errori</span></div></section>
  ${mp ? rigaConsiglio(consiglio(D.somma)) + Ex.carta(D) : ""}</div><div class="col">
  <section class="pila"><h2>Le tue partite migliori</h2><div class="carta" style="padding-block:4px">${top.map((x) => { const qui = x.dove === S.mio.lega; return `<${qui ? "a" : "div"} class="meglio" ${qui ? `href="#partita-${x.m.id}"` : ""}><b class="vt n">${num(x.r.voto, 1)}</b><span class="f1"><b>${x.vinta ? "Vinta" : x.tab.vinta ? "Persa" : "Pari"} ${e(x.g < 2 ? x.tab.risultato : gira(x.tab.risultato))}</b><small class="m">${quando(x.m.quando)}</small></span>${qui ? icona("avanti", "p") : ""}</${qui ? "a" : "div"}>`; }).join("")}</div></section>
  ${colpi.length ? `<section class="pila"><h2>Dove sbagli di più</h2>${peggio?.male ? `<p class="m">${peggio.male >= 3 ? `Il colpo che ti costa di più è ${art(peggio.nome)}: ${peggio.male} errori su ${r.errori}.` : "Ancora pochi errori per dirlo con certezza."}${meglio?.bene >= 3 ? ` Quello che chiude di più è ${art(meglio.nome)}.` : ""}</p>` : ""}<div class="carta" style="padding-block:6px"><div class="riga tra m" style="padding-top:8px"><span>Errori</span><span>Vincenti</span></div>${barreColpi(r)}</div></section>` : ""}
  <a class="carta riga porta" href="#numeri"><i class="bollo">${icona("grafico")}</i><span class="f1"><b>Numeri avanzati</b><small>Tutti, spiegati uno per uno</small></span>${icona("avanti", "p")}</a></div></div></main>`;
}
// Tutte le mie partite come se fossero una sola: io sono sempre il posto 0
function mieiDati(l) {
  const memo = new Map(), somma = (q) => { if (!memo.has(q)) memo.set(q, sommaMappe(l.map((x) => { const d = Ex.prepara(x.m, x.tab, mappaDi(x.m, x.tab), gio, x.g); return { m: x.m, g: x.g, mp: d.mp(q, x.g), passi: x.tab.passi }; }))); return memo.get(q); }, uno = (o) => o && { ...o, g: [o.g], gf: [o.gf], v6: [o.v6], v: [o.v], z: [o.z], dr: [o.dr], corsa: [o.corsa], lista: o.colpi }, t = somma("tutto"), io_ = io();
  return { solo: true, passi: l.flatMap((x) => x.tab.passi.map((p) => ({ ...p, set: 1 }))), chi: [0], mio: 0, crudi: l.some((x) => x.m.tracce?.length), tutta: uno(t), somma: t, colpi: !!t?.colpi.length, stimati: l.reduce((n, x) => n + x.tab.stimati, 0), voto: () => 0, votabile: false, gioc: () => io_, coppie: ["", ""], mp: (q) => uno(somma(q)) };
}
export function numeriMiei() {
  const l = mieTutte(F.dove); if (!l.length) return null; const r = St.somma(l.map((x) => x.r)), o = St.momenti(l), s = somma2(l);
  return intesta("Numeri avanzati", "progressi") + `<main><p class="m">${l.length === 1 ? "Su 1 partita" : `Su ${l.length} partite`}</p><div class="due"><div class="col"><section class="pila"><h2>Quando vinci i punti ${sti("scambi", [...o.durate, o.primo, o.sotto, o.pesanti].some(incerta))}</h2>${quadriMomenti(o)}</section></div><div class="col"><section class="pila"><h2>Servizio e risposta</h2><div class="quadri">${quadro("Punti al servizio", [r.serviti, r.servitiVinti])}${quadro("Punti in risposta", [r.risposti, r.rispostiVinti])}${quadro("Turni tenuti", [r.gameServizio, r.gameTenuti])}${quadro("Palle break salvate", [r.qContro, r.qSalvate, (r.qContro * r.stime) / l.length])}</div></section>${s}</div></div></main>`;
}
function somma2(l) { const D = mieiDati(l), t = D.somma; if (!t) return ""; const n = t.z.reduce((a, b) => a + b, 0) || 1, q = (v, nome, st = "") => `<div><b class="n">${circa(v, !!st)}${sti(st, !!st)}</b><span>${nome}</span></div>`; return `<section class="pila"><h2>In campo</h2><div class="quadri">${q(`${Math.round((100 * t.z[0]) / n)}%`, "Tempo a rete")}${q(`${Math.round((100 * t.z[2]) / n)}%`, "Tempo in fondo")}${t.dr?.[1] ? q(`${num(t.dr[0] / t.dr[1] / 10, 1)} m`, "Distanza dalla rete") : ""}${t.corsa?.[1] >= 30 ? q(`${Math.round((60 * t.corsa[0]) / t.corsa[1])} m`, "Al minuto", "metri") : ""}</div></section>`; }
const gira = (t) => String(t).replace(/(\d+)-(\d+)/g, "$2-$1");
const ART = { Servizio: "il servizio", Risposta: "la risposta", Volée: "la volée", Smash: "lo smash", Bandeja: "la bandeja", Víbora: "la víbora", Pallonetto: "il pallonetto", "Da fondo": "il colpo da fondo", "Uscita di parete": "l'uscita di parete", Contropared: "la contropared" };
const art = (n) => ART[n] || n;
export const azioni = { prDove(x) { F.dove = x; app.disegna(); } };
