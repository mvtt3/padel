// "Il tuo mese": il riepilogo a storie dei primi giorni del mese, uguale a quello di PitchEye. Esce da solo una volta, poi si riapre dalla carta in home.
// Si tocca a destra per andare avanti e a sinistra per tornare, si tiene premuto per fermare, e quasi tutto quello che si vede si puo' toccare
import * as Co from "./conto-mese.js";
import { S, io, car, gio, mappaDi } from "./dati.js";
import { personaggio } from "./skin.js";
import { foglio as foglioFigura } from "./figura.js";
import { immagine } from "./campo-vista.js";
import { perc } from "./stat.js";
import { e, icona, avatar } from "./ui.js";
import { calma } from "./moto.js";
import { suona } from "./suoni.js";
import { tocco, guscio, chiedi, barraScura, condividi } from "./telefono.js";
import { leggi, scrivi } from "./ricordo.js";
import { buio } from "./tema.js";
let app; export const collega = (a) => { app = a; };
const { mese, grande, virgola } = Co, TIENI = 260, AUTO = 8500, LEGGI = 6000;
// per ogni persona su questo telefono, l'ultimo mese gia' visto
const CHIAVE = "padel-mese", segno = (w) => `${w.anno}-${w.mese + 1}`, letti = () => { try { return JSON.parse(leggi(CHIAVE)) || {}; } catch { return {}; } };
let memo = null, M = null;
// Il riepilogo da mostrare oggi, o null. Si rifa' solo se cambiano le partite o la persona
export function ilMese() {
  const t = Co.daRaccontare(); if (!t || !io()) return null; const c = car()[S.mio.io];
  if (memo?.c !== c || memo.k !== `${t.anno}-${t.mese}`) memo = { c, k: `${t.anno}-${t.mese}`, w: Co.riepilogo(c, t, mappaDi) };
  return memo.w;
}
export const aperto = () => !!M;
const nome = (id) => gio(id).nome, ord = (i, piu = "") => `style="--i:${i}${piu ? `;${piu}` : ""}"`, pers = (g, o = {}) => personaggio(g?.skin, o), visto = (w) => letti()[S.mio.io] === segno(w);
const nomi = (l) => l.map(nome).map(e).join(", ").replace(/, ([^,]*)$/, " e $1");

// ---------- la carta in home ----------
export function carta() {
  const w = ilMese(); if (!w) return ""; const n = w.partite.length;
  return `<button class="eroe-m ms-blu" data-f="meseApri" aria-label="Riepilogo del mese, il tuo ${mese(w.mese)}"><span class="rg" aria-hidden="true"></span><span class="riga"><span class="tonda">${icona("calendario")}</span><span class="f1"><small>Riepilogo del mese</small><b class="gr">Il tuo ${mese(w.mese)}</b></span>${icona("avanti")}</span><span class="riga tra pie"><span><i></i>${n} partite, ${w.vinte} ${w.vinte === 1 ? "vinta" : "vinte"}</span><span>Fino al ${Co.GIORNI} ${mese(w.mese + 1)}</span></span></button>`;
}
// Esce da solo una volta per mese, dopo l'animazione d'apertura e solo se non c'e' gia' altro davanti
export function esce(libero) {
  const w = ilMese(); if (!w || visto(w)) return;
  const via = () => setTimeout(() => { if (!M && libero()) apri(); }, 450);
  if (document.documentElement.hasAttribute("data-apre")) addEventListener("apertura-finita", via, { once: true }); else via();
}

// ---------- pezzi comuni ----------
const cap = (t, i = 0) => `<p class="ms-cap ms-in" ${ord(i)}>${t}</p>`, tit = (t, i = 1) => `<h2 class="ms-t ms-in" ${ord(i)}>${t}</h2>`, dice = (t) => `<p class="ms-dice">${t}</p>`;
const su = (v, d = 0, dopo = "") => `<span class="tb" data-su="${v}" data-d="${d}">${virgola(v, d)}</span>${dopo}`;
const delta = (d, t, i = 3) => `<span class="ms-d ${d >= 0 ? "su" : "giu"} ms-in" ${ord(i)}>${d ? icona("su", d > 0 ? "" : "ms-gi") : ""}${t}</span>`, segnato = (d, k = 0) => `${d > 0 ? "+" : d < 0 ? "-" : ""}${virgola(Math.abs(d), k)}`;
const SALTA = [{ transform: "none", easing: "ease-out" }, { transform: "scale(1.07,.9)", offset: 0.16, easing: "cubic-bezier(.2,.7,.3,1)" }, { transform: "translateY(-16%) scale(.95,1.06)", offset: 0.48, easing: "cubic-bezier(.6,0,.8,.4)" }, { transform: "scale(1.06,.92)", offset: 0.78, easing: "ease-out" }, { transform: "none" }];
const TREMA = [{ transform: "none" }, { transform: "translateX(-7px) rotate(-4deg)", offset: 0.2 }, { transform: "translateX(6px) rotate(3deg)", offset: 0.4 }, { transform: "translateX(-4px) rotate(-2deg)", offset: 0.6 }, { transform: "translateX(2px)", offset: 0.8 }, { transform: "none" }];
const salta = (g, o) => `<button class="ms-salta" data-m="salta" aria-label="Fai saltare il personaggio">${pers(g, o)}</button>`, eroe = (g, o) => `<div class="ms-ero"><span>${salta(g, o)}</span></div>`;
const riga3 = (k, l, su) => `<div class="ms-seg ms-in" ${ord(1)}><i style="width:calc((100% - 8px)/${l.length});transform:translateX(${l.findIndex(([x]) => x === su) * 100}%)"></i>${l.map(([x, n]) => `<button class="${x === su ? "su" : ""}" aria-pressed="${x === su}" data-m="${k}:${x}">${n}</button>`).join("")}</div>`;
const mesi = (w, prima, ora) => `<div class="ms-mesi">${[[w.mese - 1, prima], [w.mese, ora]].map(([m, v], i) => `<div><span>${grande(mese(m))}</span><span><i class="ms-su" style="width:${v}%;--i:${i + 1}"></i></span><b>${v}%</b></div>`).join("")}</div>`;
const posa = (el, h) => { const t = document.createElement("template"); t.innerHTML = h; el.replaceWith(t.content.firstElementChild); };

// ---------- le schede ----------
const SCHEDE = {
  inizio: { tono: "notte", nome: "Inizio", vale: () => true, html: (w) => `<div class="ms-fondo ms-ap"><span class="righe"></span><span class="luce"></span><svg class="ms-trac" viewBox="0 0 360 260" fill="none" stroke="#fffaf029" stroke-width="2"><path pathLength="1" d="M30 20h300v220H30z"/><path pathLength="1" d="M77 20v220"/><path pathLength="1" d="M283 20v220"/><path pathLength="1" d="M77 130h206"/><path pathLength="1" d="M180 10v240" stroke="#fffaf04d" stroke-width="3"/><circle pathLength="1" cx="232" cy="92" r="7" stroke="#c6e01ecc"/></svg><span class="orb"></span></div><div class="ms-pers">${eroe(io())}</div><div class="ms-c giu">${cap(`${grande(mese(w.mese))} ${w.anno}`, 2)}${tit("Il tuo mese in campo", 3)}<p class="ms-sotto ms-in" ${ord(4)}>Partite, compagni, rivali e numeri</p><button class="ms-via ms-in" ${ord(5)} data-m="avanti">Guarda il riepilogo</button></div>` },

  partite: { tono: "carta", nome: "Partite", vale: () => true, html(w) {
    const d = w.partite.length - w.scorse, p = mese(w.mese - 1), primo = (new Date(w.anno, w.mese, 1).getDay() + 6) % 7, quanti = new Date(w.anno, w.mese + 1, 0).getDate(), G = new Map(); for (const g of w.partite) G.set(g.giorno, [...(G.get(g.giorno) || []), g]); M.giorni = G; M.giorno ??= (w.meglio || w.partite.at(-1)).giorno;
    return `<div class="ms-c">${cap("Partite")}<div class="ms-gr ms-in" ${ord(1, "margin-top:10px")}><b style="font-size:64px">${su(w.partite.length)}</b><p>giocate a ${mese(w.mese)}<br><span class="ms-m">${!w.scorse ? `Nessuna a ${p}` : d > 0 ? `${d} in più di ${p}` : d < 0 ? `${-d} in meno di ${p}` : `Come a ${p}`}</span></p></div>
    <div class="ms-vp" aria-label="${w.vinte} vinte, ${w.perse} perse">${w.vinte ? `<i class="ms-su" style="flex:${w.vinte};--i:2"></i>` : ""}${w.perse ? `<i class="ms-su p" style="flex:${w.perse};--i:3"></i>` : ""}</div>
    <div class="ms-cal ms-in" ${ord(3)}><header><b>${grande(mese(w.mese))}</b><span><span><i></i></span>Vinte<span class="p"><i></i></span>Perse</span></header><div class="ms-gio">${["L", "M", "M", "G", "V", "S", "D"].map((x) => `<small>${x}</small>`).join("")}${"<span></span>".repeat(primo)}${Array.from({ length: quanti }, (_, i) => { const g = G.get(i + 1); return g ? `<button class="${g.filter((x) => x.vinta).length * 2 >= g.length ? "v" : ""} ${i + 1 === M.giorno ? "su" : ""}" data-m="giorno:${i + 1}" aria-label="${i + 1} ${mese(w.mese)}, ${g.length === 1 ? "1 partita" : `${g.length} partite`}">${i + 1}${g.length > 1 ? `<em>${g.length}</em>` : ""}</button>` : `<span>${i + 1}</span>`; }).join("")}</div></div>${giornata()}${dice("Tocca un giorno per rivedere le partite")}</div>`;
  } },

  servizio: { tono: "notte", nome: "Servizio e risposta", vale: (w) => w.n && w.n.batte[1] >= 10 && w.n.risponde[1] >= 10, html: (w) => { M.parte ??= "batte"; return `<div class="ms-c">${cap("Servizio e risposta")}${riga3("parte", [["batte", "Al servizio"], ["risponde", "In risposta"]], M.parte)}${parte(w)}<div class="ms-camp ms-in" ${ord(3)} data-ia>${campoServizio(w)}</div>${dice("Tocca una metà del campo")}</div>`; } },

  campo: { tono: "blu", nome: "Dove giochi", vale: (w) => !!w.campo, html: (w) => { M.zona ??= String(w.campo.quota.indexOf(Math.max(...w.campo.quota))); return `<div class="ms-c">${cap("Dove giochi")}${riga3("zona", ZONE.map(([n], i) => [String(i), n]), M.zona)}${zona(w)}<div class="ms-camp ms-in" ${ord(3)} data-ia>${campoMio(w)}</div>${dice("Tocca una zona del campo")}</div>`; } },

  andamento: { tono: "carta", nome: "Andamento", vale: (w) => w.partite.filter((g) => g.r.punti).length >= 2, html: (w) => { M.voce ??= "voto"; return `<div class="ms-c">${cap("Andamento")}<div class="ms-voci ms-in" ${ord(1)}>${VOCI.map(([k, n]) => `<button class="${k === M.voce ? "su" : ""}" aria-pressed="${k === M.voce}" data-m="voce:${k}">${n}</button>`).join("")}</div>${andato(w)}<div class="ms-gra ms-in" ${ord(4)} data-ia>${grafico(w)}</div></div>`; }, vivo: (w) => traccia(w) },

  compagni: { tono: "lime", nome: "Compagni", vale: (w) => w.compagni.length > 0, html: (w) => { M.con ??= w.compagni[0].id; return `<div class="ms-fondo"><span class="ms-raggi f" style="left:50%;top:22%;width:560px;height:560px;margin-left:-280px"></span></div><div class="ms-c">${cap("Compagni")}${tit("Con chi vinci di più")}<div class="ms-due-p ms-in" ${ord(2)}>${eroe(io())}<div class="ms-chi-p" style="height:100%">${salta(gio(M.con))}</div><em>+</em></div>${insieme(w)}<p class="ms-cap ms-in" ${ord(4, "margin-top:16px;opacity:.75")}>Scegli un compagno</p><div class="ms-teste ms-in" ${ord(5)}>${w.compagni.map((x) => `<button class="${x.id === M.con ? "su" : ""}" aria-pressed="${x.id === M.con}" data-m="con:${x.id}">${avatar(gio(x.id))}<span>${e(nome(x.id))}</span><small class="tb">${perc(x.v, x.p)}%</small></button>`).join("")}</div></div>`; } },

  rivali: { tono: "notte", nome: "Avversari", vale: (w) => w.rivali.length > 0, html: (w) => { const r = w.rivali[0], n = e(nome(r.id)); return `<div class="ms-fondo"><span class="ms-rosso"></span><span class="ms-parola">${`${n} `.repeat(3)}</span></div><div class="ms-c">${cap("Avversari")}${tit("La tua bestia nera")}<div class="ms-due-p ms-in" ${ord(2, "height:min(40cqh,88cqw)")}><div style="height:100%"><button class="ms-salta" data-m="ko" aria-label="Personaggio dell'avversario">${pers(gio(r.id), { volto: stordito })}</button></div><span class="ms-fum">Rivincita a ${mese(w.mese + 1)}</span></div><div class="ms-gr ms-in" ${ord(3, "margin-top:12px")}><b style="font-size:52px;color:#ff6a55">${r.s} su ${r.p}</b></div><p class="ms-sotto ms-in" ${ord(3, "font-weight:600")}>Partite perse contro ${n}</p>${dice("Tocca il personaggio")}</div>`; } },

  meglio: { tono: "blu", nome: "La partita del mese", vale: (w) => !!w.meglio, html(w) {
    const b = w.meglio, d = grande(new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" }).format(b.quando)), set = b.set.length ? b.set.slice(0, 3) : [[0, 0]];
    return `<div class="ms-fondo"><svg class="ms-trac" viewBox="0 0 300 220" preserveAspectRatio="xMidYMin slice" fill="none" stroke="#ffffff38" stroke-width="2.5" style="position:absolute;left:0;right:0;top:16%;width:100%;height:52%"><path pathLength="1" d="M22 6h256v208H22z"/><path pathLength="1" d="M22 110h256" stroke-width="4"/><path pathLength="1" d="M22 50h256"/><path pathLength="1" d="M22 170h256"/><path pathLength="1" d="M150 50v120"/></svg></div><div class="ms-c">${cap("La partita del mese")}${tit(d)}<div class="ms-pm ms-in" ${ord(2)}><span class="ms-raggi" aria-hidden="true"></span><div>${b.mvp ? `<span class="ms-cor">${icona("corona")}</span>` : ""}${salta(io())}</div></div>
    <div class="ms-tab ms-notte ms-in" ${ord(3)}><div><div class="f1"><span class="ms-et"><span class="${b.vinta ? "v" : ""}">${b.vinta === null ? "Pari" : b.vinta ? "Vinta" : "Persa"}</span>${b.mvp ? `<span class="m">${icona("corona")}MVP</span>` : ""}</span><b>${b.compagni.length ? `Con ${nomi(b.compagni)}` : "Uno contro uno"}</b><small>Contro ${nomi(b.avversari)}</small></div><span class="ms-set" data-n="${set.length}">${set.map(([x, y]) => `<span>${x}<em>-</em>${y}</span>`).join("")}</span></div>
    <div class="ms-tre"><div><b>${su(b.r.voto, 1)}</b><small>voto</small></div><div><b>${su(b.r.puntiVinti)}</b><small>punti vinti</small></div><div><b>${su(b.r.gameVinti)}</b><small>game vinti</small></div></div></div></div>`;
  } },

  ovr: { tono: "notte", nome: "Overall", vale: (w) => w.ovr != null, html(w) {
    const d = w.ovrPrima == null ? null : w.ovr - w.ovrPrima, l = (v) => Math.max(4, ((v - 50) / 49) * 100);
    return `<div class="ms-fondo"><span class="ms-raggi" style="right:-128px;top:-96px;width:384px;height:384px;opacity:.4"></span></div><div class="ms-c">${cap("Overall")}<div class="ms-gr ms-ovr ms-in" ${ord(1, "margin-top:8px")}><b>${su(w.ovr)}</b><div>${d == null ? "" : `<p>da ${w.ovrPrima} a ${w.ovr}</p>${delta(d, d ? `${segnato(d)} in un mese` : "Come il mese precedente", 2)}`}</div></div>
    <div class="ms-att ms-in" ${ord(2)}>${w.voci.map((v, i) => { const q = v.prima == null ? 0 : v.dopo - v.prima; return `<button data-m="att:${v.id}" aria-expanded="false"><span class="r"><span>${v.nome}</span><span>${q ? `<em class="${q > 0 ? "p" : ""}">${segnato(q)}</em>` : ""}<b>${v.dopo}</b></span></span><span class="b">${v.prima == null ? "" : `<i style="width:${l(v.prima)}%"></i>`}<i class="${q < 0 ? "g" : "o"} ms-su" style="width:${l(v.dopo)}%;--i:${3 + i}"></i></span><span class="d"><span><span>${e(Co.perche(v.id, w))}</span></span></span></button>`; }).join("")}</div>${dice("Tocca una voce per vedere cosa è cambiato")}</div>`;
  } },

  card: { tono: "carta", nome: "La tua card", vale: () => true, html: (w) => { M.tema ??= "notte"; return `<div class="ms-c">${cap(`Il tuo ${mese(w.mese)} in una card`)}${poster(w)}<div class="ms-pal ms-in" ${ord(3)}>${TEMI.map((t) => `<button class="${t.id === M.tema ? "su" : ""}" style="background:${t.punto}" aria-label="Colore della card, ${t.nome}" aria-pressed="${t.id === M.tema}" data-m="tema:${t.id}"></button>`).join("")}</div><div class="ms-due ms-in" ${ord(4)}><button data-m="chiudi">Torna all'app</button><button class="v" data-m="manda">${icona("condividi")}Condividi</button></div></div>`; }, vivo: (w) => prepara(w) },
};

// un giorno del calendario
function giornata() {
  const l = M.giorni.get(M.giorno) || [], p = l.reduce((n, g) => n + g.r.puntiVinti, 0), c = l.filter((g) => g.r.punti), v = c.length ? c.reduce((n, g) => n + g.r.voto, 0) / c.length : null, con = [...new Set(l.flatMap((g) => g.compagni))]; if (!l.length) return `<div class="ms-gior" hidden></div>`;
  return `<div class="ms-gior ms-notte ms-cambia"><small>${grande(new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" }).format(l[0].quando))}</small><div class="ms-ris">${l.slice(0, 3).map((g) => `<span class="${g.mvp ? "m" : g.vinta ? "v" : ""}">${g.mvp ? icona("corona") : ""}${g.set.slice(0, 3).map((s) => s.join("-")).join("  ") || "0-0"}</span>`).join("")}</div>${v == null ? "" : `<b>${p} punti vinti, voto ${virgola(v)}</b>`}${con.length ? `<div class="ms-con">${con.slice(0, 6).map((id) => avatar(gio(id), "pi")).join("")}</div>` : ""}</div>`;
}
// servizio e risposta
const NOMI_P = { batte: "servizio vostro", risponde: "servizio loro" }, SOLI = { batte: "servizio tuo", risponde: "servizio avversario" };
function parte(w) {
  const [v, n] = w.n[M.parte], q = perc(v, n), era = w.nPrima?.[M.parte]?.[1] >= 10 ? perc(...w.nPrima[M.parte]) : null;
  return `<div class="ms-parte ms-cambia"><div class="ms-gr" style="margin-top:12px"><b style="font-size:72px">${su(q, 0, "%")}</b><p>${v} punti su ${n}<br>in tutto ${perc(...w.n.tutti)}%</p></div>${era == null ? "" : `${delta(q - era, q === era ? `Come a ${mese(w.mese - 1)}` : `${segnato(q - era)} rispetto a ${mese(w.mese - 1)}`, 1)}${mesi(w, era, q)}`}</div>`;
}
const CALDO = (q, buono, medio) => (q >= buono ? "#3fbf6f" : q >= medio ? "#f0b429" : "#e5484d");
function campoServizio(w) {
  const q = { batte: perc(...w.n.batte), risponde: perc(...w.n.risponde) }, c = { batte: CALDO(q.batte, 55, 47), risponde: CALDO(q.risponde, 45, 38) }, me = M.parte, soli = w.partite.every((g) => !g.compagni.length), R = { batte: [22, 122, 256, 100], risponde: [22, 10, 256, 100] };
  const meta = (k, y) => `<rect data-z="parte:${k}" x="${R[k][0]}" y="${R[k][1]}" width="256" height="100" fill="${c[k]}" fill-opacity="${me === k ? 0.5 : 0.16}" role="button" aria-label="${k === "batte" ? "Al servizio" : "In risposta"}, ${q[k]}%"/>`;
  const testo = (k, y) => `<g pointer-events="none" text-anchor="middle" opacity="${me === k ? 1 : 0.6}"><text x="150" y="${y}" font-weight="700" font-size="${me === k ? 28 : 22}" fill="#fffaf0" stroke="#1d1a16" stroke-opacity=".55" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${q[k]}%</text><text x="150" y="${y + 16}" font-size="12" font-weight="600" fill="#fffaf0d9" stroke="#1d1a16" stroke-opacity=".55" stroke-width="4" stroke-linejoin="round" paint-order="stroke">${soli ? SOLI[k] : NOMI_P[k]}</text></g>`;
  return `<svg viewBox="0 0 300 232" role="group" aria-label="Punti vinti al servizio e in risposta"><defs><linearGradient id="ms-p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2b231c"/><stop offset="1" stop-color="#15110d"/></linearGradient><radialGradient id="ms-l" cx=".5" cy=".5" r=".6"><stop offset="0" stop-color="#c6e01e" stop-opacity=".3"/><stop offset="1" stop-color="#c6e01e" stop-opacity="0"/></radialGradient></defs><path d="M0 0h300v232H0z" fill="url(#ms-p)"/><path d="M0 0h300v232H0z" fill="url(#ms-l)"/>${meta("risponde")}${meta("batte")}
  <g fill="none" stroke="#ffffff47" stroke-width="1.750" pointer-events="none"><path d="M22 10h256v212H22zM22 40h256M22 192h256M150 40v70M150 122v70"/><path d="M18 62V6h56M282 62V6h-56M18 170v56h56M282 170v56h-56" stroke="#9fc3d8" stroke-opacity=".6" stroke-width="3.500" stroke-linecap="round"/></g>
  <g pointer-events="none"><path d="M14 116h272" stroke="#fffaf0" stroke-width="3.500" stroke-linecap="round"/><path d="M14 120h272" stroke="#fffaf0" stroke-opacity=".3" stroke-width="5" stroke-dasharray="2 4"/></g><rect x="${R[me][0]}" y="${R[me][1]}" width="256" height="100" rx="2" fill="none" stroke="#ffc531" stroke-width="2.500" pointer-events="none"/>${testo("risponde", 72)}${testo("batte", 164)}<circle class="ms-palla" r="6" fill="#d8ef2c" stroke="#1d1a16" stroke-width="1.500" cx="0" cy="0" opacity="0" pointer-events="none"/></svg>`;
}
// la pallina parte da chi serve e rimbalza dall'altra parte
function servi() { const b = M.el.querySelector(".ms-palla"); if (!b || calma()) return; const s = M.parte === "batte" ? [[214, 214], [176, 124, 1.5], [104, 54], [72, 22]] : [[86, 18], [124, 108, 1.5], [196, 178], [228, 210]]; b.animate(s.map(([x, y, k = 1], i) => ({ transform: `translate(${x}px,${y}px) scale(${k})`, opacity: i === 3 ? 0 : 1, offset: [0, 0.42, 0.78, 1][i] })), { duration: 900, delay: 260, easing: "linear" }); }
// dove gioca
const ZONE = [["A rete", "del tempo a rete", 0, 50], ["A metà", "del tempo a metà campo", 50, 70], ["In fondo", "del tempo in fondo", 70, 100]];
function zona(w) {
  const i = +M.zona, q = w.campo.quota[i], era = w.campoPrima?.quota[i] ?? null, [n, v] = w.campo.v[i];
  return `<div class="ms-zona ms-cambia"><div class="ms-gr" style="margin-top:12px"><b style="font-size:72px">${su(q, 0, "%")}</b><p>${ZONE[i][1]}${n >= 15 ? `<br>da lì vinci ${w.campo.st ? "circa il" : "il"} ${perc(v, n)}%` : ""}</p></div>${era == null ? "" : delta(q - era, q === era ? `Come a ${mese(w.mese - 1)}` : `${segnato(q - era)} rispetto a ${mese(w.mese - 1)}`, 1)}</div>`;
}
function campoMio(w) {
  const X = 34, L = 232, A = 232, Y = (d) => 14 + (d * A) / 100, me = +M.zona;
  return `<svg viewBox="0 0 300 262" role="group" aria-label="Posizione durante gli scambi"><path d="M0 0h300v262H0z" fill="#16307f"/><rect x="${X}" y="14" width="${L}" height="${A}" fill="#2450c9"/><image href="${immagine(w.campo.g)}" x="${X}" y="14" width="${L}" height="${A}" preserveAspectRatio="none" opacity=".9" pointer-events="none"/>${ZONE.map(([n, , a, b], i) => `<rect data-z="zona:${i}" x="${X}" y="${Y(a)}" width="${L}" height="${Y(b) - Y(a)}" fill="#0b1a4a" fill-opacity="${i === me ? 0 : 0.5}" role="button" aria-label="${n}, ${w.campo.quota[i]}%"/>`).join("")}
  <g fill="none" stroke="#ffffff80" stroke-width="1.750" pointer-events="none"><path d="M${X} 14h${L}v${A}h-${L}zM${X} ${Y(69.5)}h${L}M150 14V${Y(71.5)}"/><path d="M${X - 4} ${Y(60)}V${Y(100) + 4}H${X + L + 4}V${Y(60)}" stroke="#bfe0f2" stroke-opacity=".7" stroke-width="3.500" stroke-linecap="round"/></g><path d="M${X - 8} 14h${L + 16}" stroke="#fffaf0" stroke-width="4" stroke-linecap="round" pointer-events="none"/><rect x="${X}" y="${Y(ZONE[me][2])}" width="${L}" height="${Y(ZONE[me][3]) - Y(ZONE[me][2])}" rx="2" fill="none" stroke="#ffc531" stroke-width="2.500" pointer-events="none"/>
  ${ZONE.map(([n, , a, b], i) => `<g pointer-events="none" text-anchor="middle" opacity="${i === me ? 1 : 0.75}"><text x="150" y="${(Y(a) + Y(b)) / 2 + 6}" font-weight="800" font-size="${i === me ? 25 : 18}" fill="#fff" stroke="#0b1a4a" stroke-width="5" stroke-linejoin="round" paint-order="stroke">${w.campo.quota[i]}%</text></g>`).join("")}</svg>`;
}
// andamento partita per partita
const VOCI = [["voto", "Voto", "di voto medio", 1, ""], ["punti", "Punti", "dei punti vinti", 0, "%"], ["servizio", "Servizio", "dei punti al servizio", 0, "%"], ["risposta", "Risposta", "dei punti in risposta", 0, "%"]];
const valore = (g, k) => (k === "voto" ? g.r.voto : k === "punti" ? perc(g.r.puntiVinti, g.r.punti) : perc(...(k === "servizio" ? g.batte : g.risponde)));
function andato(w) {
  const [k, , t, d, s] = VOCI.find(([x]) => x === M.voce), ora = w.n[k], era = w.nPrima?.[k] ?? null, q = era == null ? 0 : Math.round((ora - era) * 10 ** d) / 10 ** d;
  return `<div class="ms-andato ms-cambia"><div class="ms-gr" style="margin-top:10px"><b style="font-size:60px">${su(ora, d, s)}</b><p class="ms-m">${t}</p></div>${era == null ? "" : delta(q, q ? `${segnato(q, d)} rispetto a ${mese(w.mese - 1)}` : `Come a ${mese(w.mese - 1)}`, 0)}</div>`;
}
const grafico = (w) => { const [k, , , d, s] = VOCI.find(([x]) => x === M.voce), era = w.nPrima?.[k] ?? null; return `${era == null ? "" : `<small><i></i>Media di ${mese(w.mese - 1)}, ${virgola(era, d)}${s}</small>`}<div><svg></svg></div><p>Tocca un punto</p>`; };
function traccia(w, scelto = null) {
  const svg = M.el.querySelector(".ms-gra svg"); if (!svg) return; const { width: W, height: H } = svg.parentElement.getBoundingClientRect(), [k, , , d, s] = VOCI.find(([x]) => x === M.voce), l = w.partite.map((g) => [g, g.r.punti ? valore(g, k) : null]).filter(([, v]) => v != null), v = l.map((x) => x[1]), era = w.nPrima?.[k] ?? null; if (W < 20 || !v.length) return;
  const tutti = era == null ? v : [...v, era], alto = Math.max(...tutti), basso = Math.min(...tutti), sp = Math.max(alto - basso, k === "voto" ? 1 : 10) * 0.22, P = 16, x = (i) => (v.length < 2 ? W / 2 : P + (i * (W - 2 * P)) / (v.length - 1)), y = (n) => H - 10 - ((n - basso + sp) / (alto - basso + 2 * sp)) * (H - 30), pt = v.map((n, i) => [x(i), y(n)]);
  const linea = pt.map(([a, b], i) => { if (!i) return `M${a} ${b}`; const [c, f] = pt[i - 1], m = (c + a) / 2; return `C${m} ${f} ${m} ${b} ${a} ${b}`; }).join(""), nuovo = scelto == null;
  svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.innerHTML = `${era == null ? "" : `<path d="M${P} ${y(era)}H${W - P}" stroke="var(--lieve)" stroke-width="1.5"/>`}<path d="${linea}L${x(v.length - 1)} ${H}L${x(0)} ${H}z" fill="var(--campo)" fill-opacity=".16"/><path class="${nuovo ? "lin" : ""}" pathLength="1" d="${linea}" fill="none" stroke="var(--campo2)" stroke-width="3" stroke-linecap="round"/>${pt.map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="${i === scelto ? 7 : 4.5}" fill="${i === scelto ? "var(--campo)" : "var(--carta)"}" stroke="var(--campo2)" stroke-width="2.5"/>`).join("")}${nuovo ? "" : `<text x="${Math.max(26, Math.min(W - 26, pt[scelto][0]))}" y="${Math.max(13, pt[scelto][1] - 13)}" text-anchor="middle" font-size="14" font-weight="700" fill="var(--testo)">${virgola(v[scelto], d)}${s}</text>`}`;
  const g = nuovo ? null : l[scelto][0]; M.el.querySelector(".ms-gra p").textContent = g ? `${g.giorno} ${mese(w.mese)}, ${g.vinta === null ? "pari" : g.vinta ? "vinta" : "persa"} ${g.set.slice(0, 3).map((z) => z.join("-")).join(" ")}` : "Tocca un punto";
  svg.onclick = (ev) => { const r = svg.getBoundingClientRect(), i = Math.round(((ev.clientX - r.left - P) / (r.width - 2 * P)) * (v.length - 1)); tocco(); traccia(w, Math.max(0, Math.min(v.length - 1, i))); };
}
// insieme a un compagno
function insieme(w) { const x = w.compagni.find((y) => y.id === M.con); return `<div class="ms-tes ms-insieme"><div class="ms-pop" ${ord(0)}><b>${x.v} su ${x.p}</b><small>vinte insieme</small></div><div class="ms-pop" ${ord(1)}><b>${perc(x.v, x.p)}%</b><small>${x === w.compagni[0] ? "la coppia top" : "di vittorie"}</small></div><div class="ms-pop" ${ord(2)}><b>${x.punti[1] ? `${perc(...x.punti)}%` : x.p}</b><small>${x.punti[1] ? "punti insieme" : "partite"}</small></div></div>`; }
// gli occhi a X di chi va al tappeto
const OCCHI = "M332 312L338 314L346 316L354 317L358 318L364 318L371 319L379 320L383 327L385 333L387 339L388 345L388 352L388 360L388 369L387 376L386 384L384 391L382 397L380 403L377 409L374 414L370 419L366 422L362 426L356 428L348 424L342 421L336 418L330 416L324 414L318 412L312 411L307 408L303 398L304 392L308 386L312 381L315 375L318 369L320 362L323 356L324 349L326 343L327 336L327 329L327 322L327 316L326 312ZM472 312L471 316L471 322L471 329L471 336L472 343L474 349L475 356L478 362L480 369L483 375L486 381L490 386L494 392L495 398L491 408L486 411L480 412L474 414L468 416L462 418L456 421L450 424L442 428L436 426L432 422L428 418L424 413L420 407L417 401L415 394L413 387L411 380L410 374L410 368L410 360L410 352L410 345L411 339L413 333L415 327L419 320L427 319L434 318L440 318L444 317L452 316L460 314L466 312Z";
const stordito = (c, u) => `<g class="ko-g" transform="translate(399 611) scale(.7) translate(-399 -611)"><clipPath id="${u}ko"><path d="${OCCHI}"/></clipPath><rect x="296" y="305" width="206" height="128" clip-path="url(#${u}ko)" fill="${c}"/><path d="M325 345l40 50M365 345l-40 50M433 345l40 50M473 345l-40 50" stroke="#141010" stroke-width="13" stroke-linecap="round" fill="none"/></g>`;

// ---------- la card da mandare: un disegno solo, che la pagina mostra e che diventa un'immagine identica da 1080 x 1350 ----------
const TEMI = [
  { id: "notte", nome: "Notte", punto: "#231d18", ink: "#fff8ee", riq: "#ffffff12", bol: "#ffffff1f", lin: "#ffffff1a", ang: 160, st: [[0, "#231d18"], [1, "#120f0c"]] },
  { id: "lime", nome: "Lime", punto: "#c6e01e", ink: "#1d1a16", riq: "#ffffff66", bol: "#ffffff66", lin: "#1d1a161f", ang: 150, st: [[0, "#e4f46a"], [0.45, "#c6e01e"], [1, "#9cbb0b"]], lucida: true },
  { id: "blu", nome: "Blu", punto: "#2d5be3", ink: "#ffffff", riq: "#00000033", bol: "#00000033", lin: "#ffffff29", ang: 160, st: [[0, "#5b80ec"], [0.5, "#2d5be3"], [1, "#1c398f"]] },
];
const W = 360, H = 450, MAR = 22, LATO = 168, FIG = { x: 16, y: 62, w: 144, h: 212 }, largo = (t, s, k) => t.length * s * k, entra = (t, s, m, k) => Math.min(s, m / (t.length * k));
function disegno(w) {
  const g = io(), o = [{ c: [W - 6, 34, 128] }, { c: [W - 6, 34, 78] }], t = (x, y, s, p, txt, m = {}) => o.push({ t: txt, x, y, s, p, a: 1, sp: 0, ...m }), quando = `${mese(w.mese)} ${w.anno}`.toUpperCase();
  t(MAR, 23, 14, 800, "PitchEye Padel", { sp: -0.025 }); const q = largo(quando, 10.5, 0.68) + 22; o.push({ r: [W - MAR - q, 17, q, 26, 13], f: "bol" }); t(W - MAR - q / 2, 25, 10.5, 700, quando, { cen: true, sp: 0.08 });
  const max = W - MAR - LATO, s = entra(g.nome, 34, max, 0.6); let y = w.ovr == null ? 122 : 92; t(LATO, y, s, 800, g.nome, { sp: -0.025 }); y += s + 9;
  const righe = []; let r = ""; for (const p of Co.motto(w).split(" ")) { const n = r ? `${r} ${p}` : p; if (r && largo(n, 13.5, 0.54) > max) { righe.push(r); r = p; } else r = n; } righe.push(r); for (const x of righe.slice(0, 3)) { t(LATO, y, 13.5, 600, x, { a: 0.8 }); y += 18; }
  if (w.ovr != null) { y += 14; const n = String(w.ovr); t(LATO, y, 54, 800, n, { sp: -0.035 }); const d = LATO + largo(n, 54, 0.58) + 10, q2 = w.ovrPrima == null ? 0 : w.ovr - w.ovrPrima; t(d, y + 8, 11, 700, "OVR", { a: 0.7, sp: 0.1 }); if (q2) t(d, y + 27, 15, 800, segnato(q2)); }
  const T = Co.tessere(w, nome), su_ = 286, alt = H - MAR - su_, lar = W - 2 * MAR, n = Math.ceil(T.length / 3), cw = lar / 3, ch = alt / n; o.push({ r: [MAR, su_, lar, alt, 18], f: "riq" });
  T.forEach(([v, l], i) => { const x = MAR + (i % 3) * cw + 14, m = su_ + Math.floor(i / 3) * ch + ch / 2, b = entra(v, 22, cw - 24, 0.6); t(x, m - 21 + (22 - b) / 2, b, 700, v, { sp: -0.02 }); t(x, m + 6, 12, 600, l, { a: 0.7 }); });
  for (let c = 1; c < 3; c++) o.push({ r: [MAR + c * cw, su_ + 12, 1, alt - 24, 0], f: "lin" }); for (let k = 1; k < n; k++) o.push({ r: [MAR + 12, su_ + k * ch, lar - 24, 1, 0], f: "lin" }); return o;
}
const u = (n) => `${(n / 3.6).toFixed(3)}cqw`, temaOra = () => TEMI.find((t) => t.id === M.tema), sfondo = (t) => `linear-gradient(${t.ang}deg,${t.st.map(([a, c]) => `${c} ${a * 100}%`).join(",")})`;
function poster(w) {
  const t = temaOra();
  return `<div class="ms-pos ms-in ${t.lucida ? "lucida" : ""}" style="--i:1;background:${sfondo(t)};color:${t.ink}" role="img" aria-label="${e(`${io().nome}, ${mese(w.mese)} ${w.anno}. ${Co.motto(w)}`)}">${disegno(w).map((x) => (x.t != null ? `<span style="left:${u(x.x)};top:${u(x.y)};font-size:${u(x.s)};font-weight:${x.p};letter-spacing:${x.sp}em;opacity:${x.a}${x.cen ? ";transform:translateX(-50%)" : ""}">${e(x.t)}</span>` : x.c ? `<span style="left:${u(x.c[0])};top:${u(x.c[1])};width:${u(x.c[2] * 2)};height:${u(x.c[2] * 2)};transform:translate(-50%,-50%);border-radius:50%;border:${u(2)} solid;opacity:.14"></span>` : `<span style="left:${u(x.r[0])};top:${u(x.r[1])};width:${u(x.r[2])};height:${u(x.r[3])};border-radius:${u(x.r[4])};background:${t[x.f]}"></span>`)).join("")}<span class="fig" style="left:${u(FIG.x)};top:${u(FIG.y)};width:${u(FIG.w)};height:${u(FIG.h)}">${salta(io())}</span></div>`;
}
function figura() {
  foglioFigura(); const s = M.el.querySelector(".ms-pos .pg"); if (!s) return null; const c = s.cloneNode(true), b = s.viewBox.baseVal, d = document.createElementNS("http://www.w3.org/2000/svg", "defs"); d.innerHTML = document.getElementById("figura")?.innerHTML || ""; c.prepend(d); c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); c.setAttribute("width", b.width); c.setAttribute("height", b.height); c.removeAttribute("class");
  return new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(c))}`; });
}
export async function immagineCard(w) {
  const t = temaOra(), fam = getComputedStyle(document.body).fontFamily, font = (p, s) => `${p} ${s}px ${fam}`, per = await figura(); await Promise.all([600, 700, 800].map((p) => document.fonts.load(font(p, 20)))).catch(() => null);
  const c = Object.assign(document.createElement("canvas"), { width: W * 3, height: H * 3 }), x = c.getContext("2d"); if (!x) return null; x.scale(3, 3); const r = (t.ang * Math.PI) / 180, dx = Math.sin(r), dy = -Math.cos(r), m = (Math.abs(W * dx) + Math.abs(H * dy)) / 2, g = x.createLinearGradient(W / 2 - dx * m, H / 2 - dy * m, W / 2 + dx * m, H / 2 + dy * m); for (const [a, k] of t.st) g.addColorStop(a, k); x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (const o of disegno(w)) {
    x.globalAlpha = 1;
    if (o.c) { x.globalAlpha = 0.14; x.strokeStyle = t.ink; x.lineWidth = 2; x.beginPath(); x.arc(o.c[0], o.c[1], o.c[2] - 1, 0, 7); x.stroke(); }
    else if (o.r) { x.fillStyle = t[o.f]; x.beginPath(); x.roundRect ? x.roundRect(...o.r) : x.rect(...o.r.slice(0, 4)); x.fill(); }
    else { x.globalAlpha = o.a; x.fillStyle = t.ink; x.font = font(o.p, o.s); x.textAlign = o.cen ? "center" : "left"; x.letterSpacing = `${o.sp * o.s}px`; x.fillText(o.t, o.x, o.y + o.s * 0.84); }
  }
  x.globalAlpha = 1; if (per) { const k = Math.min(FIG.w / per.width, FIG.h / per.height), a = per.width * k, b = per.height * k; x.drawImage(per, FIG.x + (FIG.w - a) / 2, FIG.y + FIG.h - b, a, b); }
  return new Promise((ok) => c.toBlob(ok, "image/png"));
}
// L'immagine si prepara appena si vede la card: il telefono lascia condividere solo se si parte subito dal tocco
function prepara(w) { const giro = (M.giro = (M.giro || 0) + 1); M.file = null; setTimeout(async () => { if (giro !== M?.giro) return; const b = await immagineCard(w).catch(() => null); if (b && giro === M?.giro) M.file = new File([b], `pitcheye-padel-${mese(w.mese)}.png`, { type: "image/png" }); }, 450); }
async function manda(w) {
  suona("success"); const f = M.file, t = `Il mio ${mese(w.mese)} su PitchEye Padel\n${Co.tessere(w, nome).map(([v, l]) => `${v} ${l}`).join(", ")}`;
  if (f && !guscio && navigator.canShare?.({ files: [f] })) return void navigator.share({ files: [f] }).catch(() => {});
  if (f && guscio) try { const dati = await new Promise((ok) => { const r = new FileReader(); r.onload = () => ok(String(r.result).split(",")[1]); r.readAsDataURL(f); }), { uri } = await chiedi("Filesystem", "writeFile", { path: f.name, data: dati, directory: "CACHE" }); return void chiedi("Share", "share", { files: [uri] }).catch(() => {}); } catch {}
  if (f && !guscio && !navigator.share) { const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(f), download: f.name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); return app.nota("Immagine scaricata"); }
  if (await condividi(t)) return; navigator.clipboard?.writeText(t).then(() => app.nota("Testo copiato"), () => {});
}

// ---------- i passaggi ----------
const TX = { rete: [190, 470, 780, 390], goccia: [430, 560, 760, 150], rimbalzo: [320, 360, 740], persiane: [260, 390, 800] }, GIRO = Object.keys(TX), COLORE = { notte: "var(--notte2)", carta: "var(--bg)", lime: "#c6e01e", blu: "#2d5be3" };
const MAGLIA = `<svg viewBox="0 0 248 96"><path d="${Array.from({ length: 17 }, (_, i) => `M${12 + i * 14} 9V74`).join("")}M7 22H241M7 35H241M7 48H241M7 61H241" fill="none" stroke="#8d7f68" stroke-width="2.2" stroke-linecap="round" opacity=".8"/></svg>`;
function scena(k, c) {
  const b = pers(io(), { vista: "testa" }), s = `style="--c:${c}"`, filo = c === "var(--notte2)" || c === "#2d5be3" ? "#fff8ee" : "#1d1a16";
  if (k === "rete") return `<div class="ms-tx" ${s}><div class="meta su"><span class="rete a"><svg viewBox="0 0 248 12"><path d="M4 12V-4M244 12V-4" stroke="${filo}" stroke-width="8" stroke-linecap="round"/><path d="M6 12V6.500H242V12z" fill="#fffaf0"/></svg></span></div><div class="meta giu"><span class="anello"></span><span class="cade">${b}</span><span class="rete b"><span class="mag">${MAGLIA}</span><svg viewBox="0 0 248 96"><path d="M4 0V92M244 0V92" stroke="${filo}" stroke-width="8" stroke-linecap="round"/><path d="M6 0V6H242V0z" fill="#fffaf0"/><path d="M6 7H242" stroke="${filo}" stroke-width="3" stroke-linecap="round"/></svg></span></div></div>`;
  if (k === "goccia") return `<div class="ms-tx" ${s}><span class="cer p"></span><span class="cer"></span><span class="goc">${b}</span></div>`;
  if (k === "rimbalzo") return `<div class="ms-tx" ${s}><div class="pan"><span class="rot"><span>${b}</span></span></div></div>`;
  return `<div class="ms-tx" ${s}><div class="per">${[0, 1, 2, 3, 4, 5].map((i) => `<i style="--i:${i}"></i>`).join("")}</div><svg class="ste" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l2.400 7.600L22 12l-7.600 2.400L12 22l-2.400-7.600L2 12l7.600-2.400z"/></svg></div>`;
}

// ---------- la macchina delle storie ----------
const $ = (s) => M.el.querySelector(s);
function salgono(r) { if (calma()) return; for (const x of r.querySelectorAll("[data-su]")) { const v = +x.dataset.su, d = +x.dataset.d, t0 = performance.now(), passo = (t) => { if (!x.isConnected) return; const k = Math.min(1, Math.max(0, (t - t0) / 800)); x.textContent = virgola(v * (1 - (1 - k) ** 4), d); if (k < 1) requestAnimationFrame(passo); }; x.textContent = virgola(0, d); requestAnimationFrame(passo); } }
function inchiostro(t) { $(".ms-alto").className = `ms-alto ms-i-${t}`; barraScura(t === "notte" || t === "blu" || buio()); }
function mostra(n, come = "") {
  const k = M.l[n], s = SCHEDE[k]; M.n = n; M.visita++; M.ferma = false; clearTimeout(M.tt);
  const v = document.createElement("div"); v.className = `ms-s ms-${s.tono} ${come}`; v.innerHTML = s.html(M.w); $(".ms-s").replaceWith(v); M.el.className = `ms ms-${s.tono}`; M.el.setAttribute("aria-label", `Il tuo ${mese(M.w.mese)}, ${s.nome}`); inchiostro(s.tono);
  $(".ms-barre").style.opacity = n ? 1 : 0; $(".ms-barre").innerHTML = M.l.slice(1).map((_, i) => `<span class="${i + 1 < n || (i + 1 === n && n === M.l.length - 1) ? "fatta" : i + 1 === n ? "corre" : ""}"><i></i></span>`).join("");
  M.passati = 0; M.da = performance.now(); $(".ms-x").hidden = n === M.l.length - 1; app.stringi(M.el); salgono(v); ferma(); try { s.vivo?.(M.w); if (k === "servizio") servi(); } catch {}
}
// Il tempo di una scheda lo conta un orologio vero, mai la fine di un'animazione: con le animazioni spente (risparmio batteria) finirebbe subito e si arriverebbe all'ultima senza vedere niente
function orologio(t) {
  if (!M || M.via) return; const dt = Math.min(100, Math.max(0, t - (M.t0 ?? t))); M.t0 = t; requestAnimationFrame(orologio); if (!M.n || M.n === M.l.length - 1 || M.ferma || M.tx) return;
  M.passati += dt; const i = $(".ms-barre .corre i"); if (i) i.style.transform = `scaleX(${Math.min(1, M.passati / AUTO)})`; if (M.passati >= AUTO) vai(M.n + 1);
}
const ferma = () => M.el.classList.toggle("ferma", !!(M.ferma || M.tx));
function finisci() { if (!M.tx) return; const t = M.tx; M.tx = null; t.t.forEach(clearTimeout); if (M.n !== t.a) mostra(t.a, "posa"); t.el.remove(); ferma(); }
function vai(m) {
  const n = Math.max(M.n ? 1 : 0, Math.min(M.l.length - 1, m)); finisci(); if (n === M.n) return; if (n < M.n || calma()) return mostra(n, n < M.n ? "torna" : "");
  const k = GIRO[(n - 1) % GIRO.length], [tono, su_, fine, vib] = TX[k], s = SCHEDE[M.l[n]], d = document.createElement("template"); d.innerHTML = scena(k, COLORE[s.tono]); const el = d.content.firstElementChild; $(".ms-alto").before(el);
  M.tx = { a: n, el, t: [setTimeout(() => inchiostro(s.tono), tono), setTimeout(() => mostra(n, "posa"), su_), setTimeout(finisci, fine), ...(vib ? [setTimeout(() => tocco("MEDIUM"), vib)] : [])] }; ferma();
}
// Chi tocca qualcosa ha sei secondi per leggerlo, poi il tempo riparte da solo da dov'era. Niente scritte: non piacevano a Matteo
function esplora() { if (!M.n || M.n === M.l.length - 1) return; M.ferma = true; ferma(); clearTimeout(M.tt); const q = M; M.tt = setTimeout(() => { if (M !== q || M.giu?.lungo) return; M.ferma = false; ferma(); }, LEGGI); }
const AZIONI_M = {
  avanti: () => vai(1), chiudi: () => (M.n === M.l.length - 1 && performance.now() - M.da < 500 ? 0 : chiudi()), manda: () => (performance.now() - M.da < 500 ? 0 : manda(M.w)),
  salta(_, b) { tocco("MEDIUM"); suona("play"); if (!b.getAnimations().some((a) => a.id === "salto") && !calma()) b.animate(SALTA, { duration: 640, id: "salto" }); },
  ko(_, b) { tocco("HEAVY"); suona("play"); const s = b.querySelector(".pg"), f = $(".ms-fum"); s.classList.add("ko"); f.classList.add("si"); clearTimeout(M.kt); M.kt = setTimeout(() => { s.classList.remove("ko"); f.classList.remove("si"); }, 1400); if (!b.getAnimations().length && !calma()) b.animate(TREMA, { duration: 520 }); },
  giorno(g, b) { M.giorno = +g; $(".ms-gio .su")?.classList.remove("su"); b.classList.add("su"); posa($(".ms-gior"), giornata()); },
  parte(k) { M.parte = k; segna("parte", k); posa($(".ms-parte"), parte(M.w)); $(".ms-camp").innerHTML = campoServizio(M.w); salgono($(".ms-parte")); servi(); },
  zona(k) { M.zona = k; segna("zona", k); posa($(".ms-zona"), zona(M.w)); $(".ms-camp").innerHTML = campoMio(M.w); salgono($(".ms-zona")); },
  voce(k, b) { M.voce = k; $(".ms-voci .su")?.classList.remove("su"); b.classList.add("su"); b.scrollIntoView({ inline: "center", block: "nearest", behavior: calma() ? "auto" : "smooth" }); posa($(".ms-andato"), andato(M.w)); $(".ms-gra").innerHTML = grafico(M.w); salgono($(".ms-andato")); traccia(M.w); },
  con(id, b) { M.con = id; $(".ms-teste .su")?.classList.remove("su"); b.classList.add("su"); const p = $(".ms-chi-p"); p.innerHTML = salta(gio(id)); p.classList.remove("ms-cambia"); void p.offsetWidth; p.classList.add("ms-cambia"); posa($(".ms-insieme"), insieme(M.w)); },
  att(_, b) { const si = b.classList.contains("su"); for (const x of M.el.querySelectorAll(".ms-att .su")) { x.classList.remove("su"); x.setAttribute("aria-expanded", "false"); } if (!si) { b.classList.add("su"); b.setAttribute("aria-expanded", "true"); } },
  tema(k, b) { M.tema = k; $(".ms-pal .su")?.classList.remove("su"); b.classList.add("su"); posa($(".ms-pos"), poster(M.w)); $(".ms-pos").classList.remove("ms-in"); prepara(M.w); },
};
function segna(k, v) { const l = [...M.el.querySelectorAll(".ms-seg button")], i = l.findIndex((b) => b.dataset.m === `${k}:${v}`); l.forEach((b, j) => { b.classList.toggle("su", j === i); b.setAttribute("aria-pressed", j === i); }); $(".ms-seg>i").style.transform = `translateX(${i * 100}%)`; }

export function apri() {
  const w = ilMese(); if (!w || M) return !!M;
  const el = Object.assign(document.createElement("div"), { className: "ms ms-notte" }); el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.tabIndex = -1;
  el.innerHTML = `<div class="ms-s"></div><div class="ms-alto"><div class="ms-barre"></div><div class="ms-chi">${pers(io(), { vista: "testa" })}<b>Il tuo ${mese(w.mese)}</b><button class="ms-x" data-m="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div></div>`;
  M = { w, el, l: [], n: 0, visita: 0, ferma: false, tx: null, giu: null }; M.l = Object.keys(SCHEDE).filter((k) => { try { return SCHEDE[k].vale(w) && !!SCHEDE[k].html(w); } catch { return false; } }); if (M.l.length < 3 || M.l[0] !== "inizio") { M = null; return false; } document.body.append(el); document.body.style.overflow = "hidden"; mostra(0); requestAnimationFrame(orologio); el.focus({ preventScroll: true }); suona("open"); tocco("MEDIUM");
  const suPulsante = (t) => t.closest("button,[data-ia],[data-z],.ms-teste,.ms-voci");
  el.addEventListener("pointerdown", (ev) => { if (suPulsante(ev.target)) { M.giu = null; return; } M.giu = { x: ev.clientX, y: ev.clientY, lungo: false }; clearTimeout(M.th); M.th = setTimeout(() => { if (M?.giu && M.n > 0 && M.n < M.l.length - 1) { M.giu.lungo = true; M.ferma = true; ferma(); } }, TIENI); });
  el.addEventListener("pointerup", (ev) => {
    clearTimeout(M.th); const p = M.giu; M.giu = null; if (ev.target.closest(".ms-x")) return; if (M.tx) return finisci(); if (suPulsante(ev.target)) return esplora(); if (!p) return; if (p.lungo) { M.ferma = false; return ferma(); } if (!M.n) return;
    const r = el.getBoundingClientRect(), sw = ev.clientX - p.x, indietro = Math.abs(sw) > 50 && Math.abs(sw) > Math.abs(ev.clientY - p.y) * 1.4 ? sw > 0 : p.x - r.left < r.width * 0.3; if (M.n === M.l.length - 1 && !indietro) return; vai(M.n + (indietro ? -1 : 1));
  });
  el.addEventListener("pointercancel", () => { clearTimeout(M?.th); if (M?.giu?.lungo) { M.ferma = false; ferma(); } if (M) M.giu = null; });
  el.addEventListener("click", (ev) => { ev.stopPropagation(); if (!M) return; const z = ev.target.closest("[data-z]"), b = z || ev.target.closest("[data-m]"); if (!b) return; if (z) tocco(); const [f, ...a] = (z ? z.dataset.z : b.dataset.m).split(":"); AZIONI_M[f]?.(a.join(":"), b); });
  for (const t of ["touchstart", "touchmove", "touchend"]) el.addEventListener(t, (ev) => ev.stopPropagation(), { passive: true });
  addEventListener("keydown", tasti); return true;
}
const tasti = (ev) => { if (!M) return; if (ev.key === "Escape") { ev.stopPropagation(); chiudi(); } else if (ev.key === "ArrowRight") vai(M.n + 1); else if (ev.key === "ArrowLeft" && M.n > 1) vai(M.n - 1); };
// true se c'era qualcosa da chiudere: serve al tasto indietro del telefono
export function chiudi() {
  if (!M) return false; if (M.via) return true; M.via = true; for (const t of [M.tt, M.th, M.kt, ...(M.tx?.t || [])]) clearTimeout(t); M.tx?.el.remove(); M.giro = -1; const el = M.el, w = M.w; scrivi(CHIAVE, JSON.stringify({ ...letti(), [S.mio.io]: segno(w) })); suona("close"); removeEventListener("keydown", tasti); el.classList.add("via"); document.body.style.overflow = ""; barraScura(buio());
  setTimeout(() => { el.remove(); M = null; app.chiusoMese?.(); }, calma() ? 0 : 320); return true;
}
export const azioni = { meseApri() { if (!apri()) app.nota(`Il riepilogo è disponibile dal 1 al ${Co.GIORNI} del mese`); } };
