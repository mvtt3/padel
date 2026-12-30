// I progressi di chi guarda: le partite migliori, dove sbaglia di piu', dove rende in campo. Vale da soli e in lega.
import * as St from "./stat.js";
import { S, gio, io, daSolo, spazi, mieTutte, caricaAltrove, NESSUNO, mappaDi, scrive } from "./dati.js";
import { sommaMappe } from "./mappe.js";
import { cartaMappa, consiglio, rigaConsiglio } from "./campo-vista.js";
import { e, num, quando, barra, chips, icona, intesta, linea, bt } from "./ui.js";
import { raggi } from "./scena.js";
let app; export const collega = (a) => { app = a; };
const F = { dove: "tutte" }, perc = St.perc;

export const barreColpi = (r) => { const l = St.perColpo(r), max = Math.max(1, ...l.flatMap((c) => [c.bene, c.male])); return l.map((c) => `<div class="colpo"><div class="riga tra"><span class="n" style="color:var(--no);font-size:17px;min-width:28px">${c.male}</span><b>${c.nome}</b><span class="n" style="color:var(--ok);font-size:17px;min-width:28px;text-align:right">${c.bene}</span></div><span class="bi" aria-hidden="true"><i style="--v:${c.male / max}"></i><i style="--v:${c.bene / max}"></i></span></div>`).join(""); };
export const quadro = (nome, [n, v], testo = "") => { const p = n >= 5 ? perc(v, n) : null; return `<div><b class="n">${p == null ? "-" : `${p}%`}</b><span>${nome}${testo ? `, ${testo}` : ""}</span>${barra(p || 0, 100, nome)}<span>${n < 5 ? "Ancora pochi punti" : `${v} su ${n}`}</span></div>`; };
export const quadriMomenti = (o) => `<div class="quadri">${St.DURATE.map((d, i) => quadro(d.nome, o.durate[i], d.testo)).join("")}${quadro("Primo punto del game", o.primo)}${quadro("Quando sei sotto nel game", o.sotto)}${quadro("Punti che pesano", o.pesanti, "break e 40 pari")}</div>`;

export function progressi() {
  // le partite degli altri gruppi arrivano dopo, senza far aspettare
  if (!S.altrove) caricaAltrove().then((nuove) => nuove && app.dove() === "progressi" && app.disegna());
  const posti = spazi(), l = mieTutte(F.dove), n = l.length, g = io();
  const testa = intesta("Progressi", daSolo() ? null : "profilo") , filtro = posti.length > 1 ? chips("prDove", [{ id: "tutte", nome: "Tutte" }, ...posti.map((x) => ({ id: x.lega, nome: x.nome }))], F.dove) : "";
  if (!n) return testa + `<main>${filtro}<div class="carta vuoto">${icona("grafico")}<h2>Si comincia dalla prima partita</h2><p class="m">Qui trovi le tue partite migliori, dove sbagli di più e le mappe del campo.</p>${scrive() ? `<a class="bt v" href="#carica">${icona("carica")}Carica una partita</a>` : ""}</div></main>`;
  const r = St.somma(l.map((x) => x.r)), v = l.filter((x) => x.vinta).length, voti = l.map((x) => x.r.voto), media = voti.reduce((a, b) => a + b, 0) / n, ultimi = voti.slice(-12), o = St.momenti(l);
  const mp = sommaMappe(l.map((x) => ({ m: x.m, g: x.g, mp: mappaDi(x.m, x.tab), passi: x.tab.passi }))), colpi = St.perColpo(r), peggio = [...colpi].sort((a, b) => b.male - a.male)[0], meglio = [...colpi].sort((a, b) => b.bene - a.bene)[0];
  const top = [...l].sort((a, b) => b.r.voto - a.r.voto || b.m.quando - a.m.quando).slice(0, 3), su = n >= 6 ? voti.slice(-3).reduce((a, b) => a + b, 0) / 3 - voti.slice(-6, -3).reduce((a, b) => a + b, 0) / 3 : null;
  const contro = (x) => { const c = x.g < 2 ? [2, 3] : [0, 1], nomi = c.map((k) => x.m.giocatori[k]).filter((k) => k !== NESSUNO).map((k) => gio(k).nome); return nomi.join(" e "); };
  return testa + `<main>${filtro}<div class="due"><div class="col">
  <section class="notte pila"><div class="riga tra"><span class="m">Voto medio</span>${su != null && Math.abs(su) >= 0.2 ? `<span class="et ${su > 0 ? "ok" : "no"}">${su > 0 ? "In crescita" : "In calo"}</span>` : ""}</div><div class="riga" style="align-items:end;gap:14px"><b class="n" style="font-size:64px;line-height:.9">${num(media, 1)}</b><span class="m" style="padding-bottom:4px">${n === 1 ? "su 1 partita" : `su ${n} partite`}<br>${v === 1 ? "1 vinta" : `${v} vinte`}</span></div>${ultimi.length > 1 ? linea(ultimi, Math.min(5, ...ultimi) - 0.3, Math.max(7, ...ultimi) + 0.3) : ""}<div class="tre-z"><span><b class="n">${perc(v, n)}%</b>Vittorie</span><span><b class="n">${r.vincenti}</b>Vincenti</span><span><b class="n">${r.errori}</b>Errori</span></div></section>
  ${mp ? rigaConsiglio(consiglio(mp)) + cartaMappa(mp, { titolo: mp.partite === 1 ? "In campo, su 1 partita" : `In campo, su ${mp.partite} partite` }) : ""}</div><div class="col">
  <section class="pila"><h2>Le tue partite migliori</h2><div class="carta" style="padding-block:4px">${top.map((x) => { const qui = x.dove === S.mio.lega; return `<${qui ? "a" : "div"} class="meglio" ${qui ? `href="#partita-${x.m.id}"` : ""}><b class="vt n">${num(x.r.voto, 1)}</b><span class="f1"><b>${x.vinta ? "Vinta" : "Persa"} ${e(x.g < 2 ? x.tab.risultato : gira(x.tab.risultato))}</b><br><span class="m">${contro(x) ? `Contro ${e(contro(x))}, ` : ""}${quando(x.m.quando)}</span></span>${qui ? icona("avanti", "p") : ""}</${qui ? "a" : "div"}>`; }).join("")}</div></section>
  ${colpi.length ? `<section class="pila"><h2>Dove sbagli di più</h2>${peggio?.male ? `<p class="m">${peggio.male >= 3 ? `Il colpo che ti costa di più è ${art(peggio.nome)}: ${peggio.male} errori su ${r.errori}.` : "Ancora pochi errori per dirlo con certezza."}${meglio?.bene >= 3 ? ` Quello che chiude di più è ${art(meglio.nome)}.` : ""}</p>` : ""}<div class="carta" style="padding-block:6px"><div class="riga tra m" style="padding-top:8px"><span>Errori</span><span>Vincenti</span></div>${barreColpi(r)}</div></section>` : ""}
  <section class="pila"><h2>Quando vinci i punti</h2>${quadriMomenti(o)}</section>
  <section class="pila"><h2>Servizio e risposta</h2><div class="quadri">${quadro("Punti vinti al servizio", [r.serviti, r.servitiVinti])}${quadro("Punti vinti in risposta", [r.risposti, r.rispostiVinti])}${quadro("Turni di servizio tenuti", [r.gameServizio, r.gameTenuti])}${quadro("Palle break salvate", [r.breakContro, r.breakSalvate])}</div></section></div></div></main>`;
}
const gira = (t) => String(t).replace(/(\d+)-(\d+)/g, "$2-$1");
const ART = { Servizio: "il servizio", Risposta: "la risposta", Volée: "la volée", Smash: "lo smash", Bandeja: "la bandeja", Víbora: "la víbora", Pallonetto: "il pallonetto", "Da fondo": "il colpo da fondo", "Uscita di parete": "l'uscita di parete", Contropared: "la contropared" };
const art = (n) => ART[n] || n;
export const azioni = { prDove(x) { F.dove = x; app.disegna(); } };
