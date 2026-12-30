import * as St from "./stat.js";
import * as K from "./skin.js";
import { apri } from "./store.js";
import { tocco, guscio, barraScura, tastoIndietro } from "./telefono.js";
import { TEMI, tema, scegliTema, buio } from "./tema.js";
import { aggiorna, conferma as tieniVersione, NUOVA } from "./aggiorna.js";
import { gesti } from "./gesti.js";
import { S, COLL, arriva, lega, gio, io, partita, scrive, admin, puoToccare, capo, car, cambiato, tab, salvaPartita, salvaGiocatore, salvaMio, salvaUscita, togli, avvisa, nuovoId, TIPI, mieiAvvisi, daLeggere, passDi, premi, chiavePremio, preso, riscatta, daRiscattare, legaDaCodice, cercaLega, videoDi, nomiDi, NESSUNO, daSolo, spazi, mieTutte, caricaAltrove, mappaDi } from "./dati.js";
import { V, J, SVEGLIA, rigiudica, ritira, inFila } from "./motore.js";
import * as U from "./carica.js";
import * as L from "./lega.js";
import * as M from "./mano.js";
import * as Ge from "./gestionale.js";
import * as Pr from "./progressi.js";
import * as N from "./negozio.js";
import { cartaMappa, VM } from "./campo-vista.js";
import { colpiDi } from "./mappe.js";
import { REGOLE, FONTE, campoMisure } from "./regolamento.js";
import { biglietto, campoAlto, raggi } from "./scena.js";
import { e, num, quando, quandoOra, avatar, bt, barra, scelte, chips, icona, intesta, marchio, campo, segnapunti, confronto, andamento, linea } from "./ui.js";

const $ = (id) => document.getElementById(id);
const F = { voce: "forza", scheda: "riassunto", stagione: "pass", parte: "testa", prova: null, uscita: null };
const perc = St.perc;
const dove = () => decodeURIComponent(location.hash.slice(1)) || "home";
const vai = (x) => { if (dove() === x) disegna(); else location.hash = x; };

// ---------- home ----------
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const stessoMese = (ms, d = new Date()) => { const x = new Date(ms); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); };
const sezione = (titolo, dentro, va = "", dice = "Tutte", f = "") => `<section class="pila"><div class="riga tra"><h2>${titolo}</h2>${va ? `<a class="vai-tutte" href="#${va}" ${f ? `data-f="${f}"` : ""}>${dice}${icona("avanti", "p")}</a>` : ""}</div>${dentro}</section>`;
const conta = (v) => `<b class="n" data-conta="${v}">${v}</b>`;
function ilMese(g, c) {
  const xs = c.partite.filter((x) => stessoMese(x.m.quando)), n = xs.length, v = xs.filter((x) => x.vinta).length, voto = n ? xs.reduce((t, x) => t + x.r.voto, 0) / n : 0;
  const tre = c.partite.length ? [[n ? `${perc(v, n)}%` : "-", "Vittorie"], [c.forza, "Forza"], c.fila > 1 ? [`${icona("fiamma")}${c.fila}`, "Di fila"] : [n ? num(voto, 1) : "-", "Voto"]] : [["1", "Registra il set"], ["2", "Carica il video"], ["3", "Leggi i numeri"]];
  return `<section class="eroe">${campoAlto}<span class="alone"></span><span class="orbita"></span><a class="pupo" href="#armadietto" aria-label="Il tuo personaggio">${K.personaggio(g.skin)}</a><div class="dentro">${n ? `<small>Il tuo ${MESI[new Date().getMonth()]}</small><p class="grosso">${conta(v)}<span>${v === 1 ? "vinta" : "vinte"}<br><em>su ${n} ${n === 1 ? "giocata" : "giocate"}</em></span></p><span class="vp" aria-hidden="true">${v ? `<i style="flex:${v}"></i>` : ""}${n - v ? `<i style="flex:${n - v}${v ? "" : ";background:#ffffff4d"}"></i>` : ""}</span>` : `<h1>Ciao ${e(g.nome)}</h1><p>${c.partite.length ? "Questo mese non hai ancora giocato" : "Carica la prima partita e cominciano le statistiche"}</p>`}</div><div class="tess">${tre.map(([a, b]) => `<div><b class="n">${a}</b><span>${b}</span></div>`).join("")}</div></section>`;
}
export const cartaPass = (p, r, va = true) => biglietto({ tono: "viola", ic: "corona", sopra: e(p.st.nome), titolo: `Livello ${p.livello}`, va: va ? "stagione" : "", conRaggi: true, lato: va ? icona("avanti") : "", dentro: `<span class="strada"><b class="n">${p.livello}</b>${barra(p.dentro, p.costo || 1, "Pass")}${p.costo ? `<b class="n">${p.livello + 1}</b>` : ""}</span><span class="riga tra" style="font-size:14px;font-weight:600"><span>${r ? (r === 1 ? "1 premio da riscattare" : `${r} premi da riscattare`) : p.costo ? `${p.dentro} su ${p.costo} punti` : "Pass finito"}</span><span>${(() => { const d = Math.max(0, Math.ceil((p.st.a - Date.now()) / 864e5)); return d === 1 ? "1 giorno" : `${d} giorni`; })()}</span></span>` });
function mvpMese() {
  const l = Object.values(car()).map((c) => { const xs = c.partite.filter((x) => stessoMese(x.m.quando)); return { id: c.id, n: xs.length, v: xs.filter((x) => x.vinta).length, voto: xs.length ? xs.reduce((t, x) => t + x.r.voto, 0) / xs.length : 0 }; }).filter((x) => x.n).sort((a, b) => b.voto - a.voto || b.v - a.v)[0];
  if (!l) return "";
  const g = gio(l.id);
  return `<a class="tic oro" href="#profilo-${g.id}">${raggi}<span class="parola" aria-hidden="true">MVP</span><span class="riga" style="gap:14px">${avatar(g, "max")}<span class="f1"><small>MVP di ${MESI[new Date().getMonth()]}</small><h2 style="font-size:30px">${e(g.nome)}</h2></span></span><span class="tre"><span><b class="n">${num(l.voto, 1)}</b>Voto</span><span><b class="n">${l.n}</b>${l.n === 1 ? "Partita" : "Partite"}</span><span><b class="n">${perc(l.v, l.n)}%</b>Vinte</span></span></a>`;
}
const esito = (m) => { const t = tab(m), i = m.giocatori.indexOf(S.mio.io); return !t.vinta || i < 0 ? "" : t.vinta === (i < 2 ? "A" : "B") ? `<span class="et ok">Vinta</span>` : `<span class="et no">Persa</span>`; };
function mini(m) {
  const t = tab(m), i = m.giocatori.indexOf(S.mio.io), mia = i < 0 ? null : i < 2 ? "A" : "B", b = mia === "B", set = [...t.stato.set, ...(!t.stato.vinta && t.stato.game[0] + t.stato.game[1] ? [t.stato.game] : [])], mv = t.mvp != null ? gio(m.giocatori[t.mvp]) : null;
  const es = !t.vinta ? ["Pari", ""] : !mia ? ["Finita", ""] : t.vinta === mia ? ["Vinta", "ok"] : ["Persa", "no"];
  return `<a class="mini" href="#partita-${m.id}"><span class="riga tra"><span class="et ${es[1]}">${es[0]}</span></span><span class="ris n">${(set.length ? set : [[0, 0]]).slice(0, 3).map((x) => `<span>${x[+b]}<em>-</em>${x[+!b]}</span>`).join("")}</span><span class="m">${quando(m.quando)}</span>${mv ? `<span class="mv">${avatar(mv, "pi")}<span class="f1"><small>MVP</small><span class="troncata" style="display:block">${e(mv.nome)}</span></span></span>` : `<span class="mv">${m.giocatori.map((x, k) => `<span style="${k ? "margin-left:-14px" : ""}">${avatar(gio(x), "pi")}</span>`).join("")}</span>`}</a>`;
}
const sfidina = (s) => `<a class="sfi ${s.rarita}" href="#stagione" data-f="tabStagione:sfide"><span class="riga tra"><span class="et oro">${N.moneta(18)}+${s.premio}</span>${s.fatta ? icona("ok") : ""}</span><b class="t">${e(s.testo)}</b><span class="pila" style="gap:6px">${barra(s.v, s.meta, s.testo)}<span class="m">${num(s.v, s.v % 1 ? 1 : 0)} su ${s.meta}</span></span></a>`;
const FATTI = REGOLE.flatMap(([, , r]) => r).filter((t) => t.length > 40 && t.length < 130);
function home() {
  const g = io(), c = car()[g.id], pub = St.pubblicate(S.partite), aperte = mieAperte(), p = passDi(g), r = daRiscattare(g), rec = [...pub].reverse().slice(0, 8);
  const us = S.uscite.filter((u) => u.quando > Date.now() - 36e5).sort((a, b) => a.quando - b.quando)[0], sf = St.sfide(c);
  const carica = biglietto({ tono: "lime", ic: "film", sopra: pub.length ? "Avete giocato?" : "Si comincia da qui", titolo: "Carica una partita", testo: "Un video per set, i numeri arrivano da soli.", va: "carica", tasto: "Scegli i video", tastoIc: "carica", derive: ["palla", "video", "rete", "stella"] });
  const amici = biglietto({ tono: "acqua", ic: "gente", sopra: S.giocatori.length === 1 ? "Sei da solo nella lega" : `Siete in ${S.giocatori.length}`, titolo: "Porta gli amici", testo: "Manda il codice nel gruppo, o aggiungi tu i loro nomi.", va: "lega", tasto: "Apri la lega", derive: ["gente", "palla", "stella"] });
  const prossima = us ? sezione("Prossima partita", cartaUscita(us), "organizza", "Organizza") : scrive() ? `<button class="carta riga" data-f="proponi" style="width:100%"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2)">${icona("calendario")}</i><span class="f1"><b style="font-size:17px">Quando si gioca?</b><br><span class="m">Proponi un giorno, gli altri rispondono qui</span></span>${icona("avanti")}</button>` : "";
  return `<header class="testa"><button class="lega-p" data-f="spazi" aria-label="${e(lega().nome)}, cambia lega">${marchio}<span class="troncata">${e(lega().nome)}</span>${icona("giu", "p")}</button><a class="shop-b" href="#negozio" aria-label="Shop, hai ${g.gettoni || 0} gettoni">${N.moneta(38, "salta-m")}</a>${campana()}<a href="#profilo" aria-label="Il tuo profilo" style="border-radius:50%">${avatar(g)}</a></header><main>
  ${L.cartaInstalla()}${NUOVA.apk ? `<section class="carta riga">${icona("scarica")}<span class="f1"><b>C'è una nuova app da scaricare</b><br><span class="m">Si installa sopra a questa, non perdi niente</span></span><a class="bt s v" href="${L.APK}" target="_blank" rel="noopener">Scarica</a></section>` : ""}
  <div class="due"><div class="col">${aperte.length ? `<section class="pila">${bigliettoAperta(aperte[0])}${aperte.slice(1, 4).map(rigaAperta).join("")}</section>` : ""}${ilMese(g, c)}${aperte.length || !scrive() ? "" : S.giocatori.length < 4 && !daSolo() ? amici : carica}${us ? prossima : ""}${cartaPass(p, r)}</div>
  <div class="col">${daSolo() ? "" : us ? "" : prossima}${daSolo() ? (c.partite.length ? biglietto({ tono: "acqua", ic: "grafico", sopra: "Solo per te", titolo: "I tuoi progressi", testo: "Le partite migliori, dove sbagli di più e le mappe del campo.", va: "progressi", lato: icona("avanti"), derive: ["grafico", "palla", "stella"] }) : "") : mvpMese()}${rec.length ? sezione("Ultime partite", `<div class="fila">${rec.map(mini).join("")}</div>`, "partite") : ""}
  ${sezione("Sfide della settimana", `<div class="fila">${sf.map(sfidina).join("")}</div>`, "stagione", "Vedi", "tabStagione:sfide")}
  ${biglietto({ tono: "acqua", ic: "bilancia", sopra: "La regola del giorno", titolo: "Lo sapevi?", testo: FATTI[Math.floor(Date.now() / 864e5) % FATTI.length], va: "regole", lato: icona("avanti"), derive: ["bilancia", "rete", "palla", "libro"] })}</div></div></main>`;
}
const campana = () => { const n = daLeggere(); return `<button class="tondo" data-f="avvisi" aria-label="Avvisi${n ? `, ${n} da leggere` : ""}">${icona("campana")}${n ? `<b>${n}</b>` : ""}</button>`; };
const mieAperte = () => S.partite.filter((m) => m.stato !== "pubblicata" && puoToccare(m)).sort((a, b) => b.quando - a.quando);
const dub = (m) => m.punti.filter((p) => p.dubbio).length;
const statoDi = (m) => { const n = dub(m), corre = J.attivo && !J.prova && J.id === m.id; return m.stato === "analisi" ? (corre || inFila(m.lavoro) ? ["In analisi", "cam"] : ["Analisi ferma", "no"]) : n ? [n === 1 ? "1 domanda" : `${n} domande`, "oro"] : m.punti.length ? ["Da pubblicare", "oro"] : ["Da segnare", "oro"]; };
const vaDi = (m) => (m.stato === "analisi" ? `analisi-${m.id}` : m.punti.length ? `domande-${m.id}` : `mano-${m.id}`);
const rigaAperta = (m) => { const [t, c] = statoDi(m); return `<a class="carta riga" href="#${vaDi(m)}" style="text-decoration:none;color:inherit"><span class="riga" style="gap:0">${m.giocatori.map((g, i) => `<span style="${i ? "margin-left:-8px" : ""}">${avatar(gio(g), "pi")}</span>`).join("")}</span><span class="f1 m">${quando(m.quando)}</span><span class="et ${c}">${t}</span></a>`; };
function bigliettoAperta(m) {
  const n = dub(m), corre = J.attivo && !J.prova && J.id === m.id, chi = m.giocatori.map((g) => e(gio(g).nome)).filter(Boolean).join(", ");
  const [t, x, b, ic] = m.stato === "analisi" ? (inFila(m.lavoro) || (corre && J.stato?.fase === "attesa") ? ["Il video è arrivato", "Puoi chiudere l'app, il risultato di solito è pronto entro un'ora", "Guarda", "orologio"] : corre ? ["Analisi in corso", "Tieni aperta l'app finché finisce", "Guarda a che punto è", "orologio"] : ["Analisi ferma", "Si riparte da dove era arrivata", "Riprendi", "play"]) : n ? [n === 1 ? "Rispondi a una domanda" : `Rispondi a ${n} domande`, "Un tocco per ogni game, poi la partita è pronta", "Rispondi", "aiuto"] : m.punti.length ? ["Partita pronta", "Pubblicala e la lega vede le statistiche", "Pubblica", "stella"] : ["Segna i punti", "Guarda il video e tocca chi vince", "Inizia", "mano"];
  return biglietto({ tono: "corallo", ic, sopra: chi, titolo: t, testo: `${x}.`, va: vaDi(m), tasto: b, derive: ["palla", ic, "stella", "video"] });
}
const rigaGio = (g, pos, v, sotto = "") => `<a class="el" href="#profilo-${g.id}"><span class="pos n">${pos}</span>${avatar(g)}<span class="f1"><b>${e(g.nome)}</b>${sotto ? `<br><span class="m">${sotto}</span>` : ""}</span><b class="n" style="font-size:20px">${v}</b></a>`;

// ---------- partite ----------
function partite() {
  const pub = St.pubblicate(S.partite).reverse(), ap = mieAperte();
  return intesta("Partite", null, campana()) + `<main>${ap.length ? `<section class="pila"><h2>Da finire</h2>${ap.map(rigaAperta).join("")}</section>` : ""}${pub.length ? `<section class="pila">${pub.map((m) => segnapunti(m, tab(m), gio, { extra: esito(m) })).join("")}</section>` : `<div class="carta vuoto">${K.personaggio({ testa: "t-classica" })}<h2>Nessuna partita</h2><p class="m">Registrate la prossima dal vetro di fondo e caricatela qui.</p>${scrive() ? `<a class="bt v" href="#carica">${icona("carica")}Carica i video</a>` : ""}</div>`}</main>`;
}
const coppiaNomi = (m, c) => nomiDi(m, c).map(e).join(" e ");
function partitaVista(id) {
  const m = partita(id); if (!m) return null;
  if (m.stato === "analisi") return U.analisi(id);
  const t = tab(m), [a, b] = t.squadre, s = F.scheda, mia = puoToccare(m);
  const corpo = { riassunto, mappe: mappeVista, punti: puntiVista, giocatori: tabella }[s];
  return intesta("Partita", "partite", mia ? `<button class="tondo" data-f="altroPartita:${id}" aria-label="Altre azioni">${icona("ruota")}</button>` : "") + `<main>${segnapunti(m, t, gio, { link: false, gran: true, extra: m.stato !== "pubblicata" ? `<span class="et oro">Da pubblicare</span>` : "" })}
  ${m.stato !== "pubblicata" && mia && t.passi.length ? `${biglietto({ tono: "corallo", ic: dub(m) ? "aiuto" : "stella", sopra: dub(m) ? "Servono per il risultato" : "Per ora la vedi solo tu", titolo: dub(m) ? (dub(m) === 1 ? "Rispondi a una domanda" : `Rispondi a ${dub(m)} domande`) : "Partita pronta", va: `domande-${id}`, tasto: dub(m) ? "Rispondi" : "Pubblica", derive: ["palla", "stella", "rete"] })}` : ""}
  ${t.passi.length ? `${chips("scheda", [{ id: "riassunto", nome: "Riassunto" }, { id: "mappe", nome: "Mappe" }, { id: "giocatori", nome: "Giocatori" }, { id: "punti", nome: "Punto per punto" }], s)}${corpo(m, t, a, b)}` : `<div class="carta vuoto"><p>Nessun punto ancora segnato.</p>${mia ? `<a class="bt v" href="#mano-${id}">${icona("mano")}Segna i punti</a>` : ""}</div>`}</main>`;
}
function riassunto(m, t, a, b) {
  const g = t.mvp, r = t.giocatori[g], P = (x, y) => perc(x, y);
  return `<div class="due"><div class="col"><section class="carta"><div class="riga tra" style="margin-bottom:6px"><b class="f1" style="color:var(--a2)">${coppiaNomi(m, "A")}</b><b class="f1" style="color:var(--terra);text-align:right">${coppiaNomi(m, "B")}</b></div>${confronto("Punti vinti", a.puntiVinti / 2, b.puntiVinti / 2)}${t.stimati && !(a.vincenti + b.vincenti + a.errori + b.errori) ? "" : confronto("Vincenti", a.vincenti, b.vincenti) + confronto("Errori", a.errori, b.errori)}${confronto("Punti vinti al servizio", P(a.servitiVinti, a.serviti), P(b.servitiVinti, b.serviti), "%")}${confronto("Punti vinti in risposta", P(a.rispostiVinti, a.risposti), P(b.rispostiVinti, b.risposti), "%")}${t.stimati ? "" : confronto("Palle break giocate", a.breakAvute / 2, b.breakAvute / 2)}${confronto("Break fatti", a.break / 2, b.break / 2)}${a.decisivi ? confronto("Punti secchi vinti", a.decisiviVinti / 2, b.decisiviVinti / 2) : ""}${t.stimati ? "" : confronto("Punti di fila", a.serie, b.serie)}</section></div>
  <div class="col">${g != null ? `<a class="carta riga" href="#profilo-${m.giocatori[g]}" style="background:var(--oro2);text-decoration:none;color:inherit">${avatar(gio(m.giocatori[g]), "gr", true)}<span class="f1"><span class="m">MVP</span><br><b class="d" style="font-size:22px">${e(gio(m.giocatori[g]).nome)}</b><br><span class="m">${r.vincenti} vincenti, ${r.errori} errori</span></span><b class="n" style="font-size:38px">${num(r.voto, 1)}</b></a>` : ""}
  <section class="carta pila"><h3>Andamento</h3>${andamento(t.passi)}<p class="m">Sopra la linea è avanti ${coppiaNomi(m, "A")}, sotto ${coppiaNomi(m, "B")}. Le righe verticali sono i game.</p></section>
  ${a.scambi ? `<section class="carta riga tra"><span><span class="m">Scambio medio</span><br><b class="n" style="font-size:24px">${Math.round(a.durata / a.scambi)} s</b></span><span><span class="m">Più lungo</span><br><b class="n" style="font-size:24px">${Math.round(a.lungo)} s</b></span><span><span class="m">Punti</span><br><b class="n" style="font-size:24px">${t.passi.length}</b></span></section>` : ""}${scambi(t, m)}</div></div>`;
}
// Chi vince gli scambi corti e chi quelli lunghi
function scambi(t, m) { const A = St.momenti([{ tab: t, g: 0 }]), r = St.DURATE.map((d, i) => { const [n, v] = A.durate[i]; return n >= 3 ? confronto(`${d.nome}, ${n}`, v, n - v) : ""; }).join(""), [n, v] = A.primo; return r ? `<section class="carta"><h3 style="margin-bottom:4px">Chi vince gli scambi</h3>${r}${n >= 3 ? confronto(`Primo punto del game, ${n}`, v, n - v) : ""}</section>` : ""; }
// Le mappe di una partita: dove stava ognuno, dove vinceva, da dove chiudeva
function mappeVista(m, t) {
  const mp = mappaDi(m, t), chi = [0, 1, 2, 3].filter((g) => m.giocatori[g] !== NESSUNO);
  if (!mp) return `<div class="carta vuoto">${icona("palla")}<h3>Qui non ci sono mappe</h3><p class="m">${videoDi(m).some((v) => v.quando) ? "In questo video non si vedono abbastanza bene le linee e la rete, quindi non mi fido dei metri. La prossima volta prova a far vedere tutto il campo." : "Le mappe si fanno quando il video viene analizzato."}</p></div>`;
  if (!chi.includes(VM.chi)) VM.chi = Math.max(0, m.giocatori.indexOf(S.mio.io)); const g = chi.includes(VM.chi) ? VM.chi : chi[0], c = g < 2 ? "A" : "B", inc = mp.inc.includes(c), mio = m.giocatori[g] === S.mio.io;
  const due = (a, b, k) => { const n = a.reduce((x, y) => x + y, 0), q = b.reduce((x, y) => x + y, 0); return [n ? Math.round((100 * a[k]) / n) : null, q ? Math.round((100 * b[k]) / q) : null]; }, largo = (x) => (x[1] ? Math.round(x[0] / x[1]) / 10 : null), f = (x) => (x[0] >= 5 ? perc(x[1], x[0]) : null);
  const coppie = !m.singolo && (mp.largo.A[1] || mp.largo.B[1]);
  return `${chips("mpChi", chi.map((k) => ({ id: k, nome: gio(m.giocatori[k]).nome })), g)}${inc ? `<p class="et oro" style="white-space:normal;padding:12px">${coppiaNomi(m, c)} hanno la maglia uguale: la mappa è della coppia, chi sta a sinistra e chi a destra.</p>` : ""}<div class="due"><div class="col">${cartaMappa({ g: mp.g[g], z: mp.z[g], v: mp.v[g], colpi: colpiDi(mp, t.passi, g) }, { titolo: inc ? (g % 2 ? "Chi sta a destra" : "Chi sta a sinistra") : e(gio(m.giocatori[g]).nome), altri: !mio })}</div>
  <div class="col">${coppie ? `<section class="carta"><div class="riga tra" style="margin-bottom:6px"><b class="f1" style="color:var(--a2)">${coppiaNomi(m, "A")}</b><b class="f1" style="color:var(--terra);text-align:right">${coppiaNomi(m, "B")}</b></div>${confronto("Tempo a rete tutti e due", ...due(mp.ins.A, mp.ins.B, 0), "%")}${confronto("Tempo divisi", ...due(mp.ins.A, mp.ins.B, 1), "%")}${confronto("Tempo in fondo tutti e due", ...due(mp.ins.A, mp.ins.B, 2), "%")}${confronto("Metri tra i due compagni", largo(mp.largo.A), largo(mp.largo.B), "", 1)}${confronto("Punti vinti a rete insieme", f(mp.form.A[0]), f(mp.form.B[0]), "%")}${confronto("Punti vinti in fondo insieme", f(mp.form.A[2]), f(mp.form.B[2]), "%")}</section>` : ""}<p class="m">Le posizioni sono misurate dal video durante gli scambi, ${mp.n} momenti in tutto. L'errore tipico è di qualche decina di centimetri.</p></div></div>`;
}
const COL = [["voto", "Voto", (r) => r.voto, (v) => num(v, 1)], ["vincenti", "Vincenti", (r) => r.vincenti], ["errori", "Errori", (r) => -r.errori, (v) => -v], ["saldo", "Saldo", (r) => r.vincenti - r.errori, (v) => (v > 0 ? "+" + v : v)]];
const COL2 = [["Al servizio", (r) => perc(r.servitiVinti, r.serviti), "%"], ["In risposta", (r) => perc(r.rispostiVinti, r.risposti), "%"], ["Turni tenuti", (r) => (r.gameServizio ? `${r.gameTenuti}/${r.gameServizio}` : null), ""]];
function tabella(m, t) {
  const nome = (i) => `<a href="#profilo-${m.giocatori[i]}" style="color:inherit;text-decoration:none" class="riga">${avatar(gio(m.giocatori[i]), "pi", t.mvp === i)}<b>${e(gio(m.giocatori[i]).nome)}</b></a>`, G = t.giocatori;
  const righe = (cols) => G.map((r, i) => m.giocatori[i] === NESSUNO ? "" : `<tr><td>${nome(i)}</td>${cols(r)}</tr>`).join("");
  return `<section class="carta"><div class="tab"><table><thead><tr><th></th>${COL.map((c) => `<th>${c[1]}</th>`).join("")}</tr></thead><tbody>${righe((r) => COL.map(([k, , f, w]) => { const v = f(r), top = Math.max(...G.filter((_, k) => m.giocatori[k] !== NESSUNO).map(f)); return `<td class="${v === top && !(k === "errori" && t.anonimi) ? "top" : ""}">${(w || String)(v)}</td>`; }).join(""))}</tbody></table></div></section>
  <section class="carta"><h3>Servizio e risposta</h3><div class="tab"><table><thead><tr><th></th>${COL2.map((c) => `<th>${c[0]}</th>`).join("")}</tr></thead><tbody>${righe((r) => COL2.map(([, f, s]) => { const v = f(r); return `<td>${v == null ? "-" : v + s}</td>`; }).join(""))}</tbody></table></div></section>
  ${t.anonimi || t.nascosti ? `<p class="m">${[t.anonimi ? `${t.anonimi === 1 ? "Un finale è contato" : `${t.anonimi} finali sono contati`} alla coppia, perché non si vede chi ha giocato la palla` : "", t.nascosti ? `${t.nascosti === 1 ? "un punto ha" : `${t.nascosti} punti hanno`} il finale nascosto` : ""].filter(Boolean).join(", ").replace(/^u/, "U")}. Si sistemano da Punto per punto.</p>` : ""}<section class="carta pila"><h3>Come chiudono e come sbagliano</h3>${G.map((r, i) => { if (m.giocatori[i] === NESSUNO) return ""; const l = (o) => Object.entries(o).filter(([k]) => k !== "non si vede").sort((x, y) => y[1] - x[1]).slice(0, 3).map(([k, n]) => `${St.NOME_COLPO[k].toLowerCase()} ${n}`).join(", ") || "niente di chiaro"; return `<div class="riga">${avatar(gio(m.giocatori[i]), "pi")}<span class="f1"><b>${e(gio(m.giocatori[i]).nome)}</b><br><span class="m">Vincenti ${l(r.colpi)}. Errori ${l(r.sbagli)}.</span></span></div>`; }).join("")}</section>`;
}
function puntiVista(m, t) {
  let set = 1, h = "", g = 0;
  const come = (p) => { const c = p.chi != null ? e(gio(m.giocatori[p.chi]).nome) : "", k = p.colpo && p.colpo !== "non si vede" ? St.NOME_COLPO[p.colpo].toLowerCase() : ""; return p.come === "errore" && p.colpo === "servizio" ? `Doppio fallo${c ? ` di ${c}` : ""}` : p.come === "vincente" ? `Vincente${c ? ` di ${c}` : ""}${k ? `, ${k}` : ""}` : p.come === "errore" ? `Errore${c ? ` di ${c}` : ""}${k ? `, ${k}` : ""}` : "Finale non chiaro"; };
  t.passi.forEach((p, i) => {
    if (i === 0 || t.passi[i - 1].evento.game) { g = i; h += `${i ? "</section>" : ""}<section class="carta"><div class="giochi"><h3>${p.tb ? "Tie-break" : `Game ${p.game[0] + p.game[1] + 1}`}${p.set > 1 || t.stato.set.length ? `, set ${p.set}` : ""}</h3><span class="m">${p.tb ? "" : `Serve ${e(gio(m.giocatori[p.battitore]).nome)}`}</span></div>`; }
    const mia = puoToccare(m), T = mia ? "button" : "div";
    if (p.stima) { h += `<${T} class="pt" style="--lato:transparent" ${mia ? `data-f="punto:${m.id}:${m.punti.findIndex((x) => x.t === p.t)}"` : ""}><span class="lato" style="background:var(--linea)"></span><span>${p.aggiunto ? "Un punto che nel video non si vede" : `Scambio di ${Math.max(1, Math.round(p.fine - p.t))} secondi`}<br><span class="m">${p.aggiunto ? "Lo dice il conto del game" : "Non rivisto"}</span></span><span class="n"></span></${T}>`; return; }
    h += `<${T} class="pt ${p.vince === "B" ? "b" : ""}" ${mia ? `data-f="punto:${m.id}:${m.punti.findIndex((x) => x.t === p.t)}"` : ""}><span class="lato"></span><span><b>${coppiaNomi(m, p.vince)}</b>${p.dubbio ? ` <span class="et oro">Dubbio</span>` : ""}${p.pallaBreak && p.vince !== p.serve ? ` <span class="et cam">Break</span>` : ""}<br><span class="m">${come(p)}</span></span><span class="n">${p.evento.game ? `${p.dopo.set.length > p.set - 1 && p.evento.set ? p.dopo.set.at(-1).slice(0, 2).join("-") : p.dopo.game.join("-")}` : e(U.chiama(m, { chiamata: chiamaBreve(p.dopo) }))}</span></${T}>`;
  });
  return `${puoToccare(m) ? `<p class="m">${t.stimati ? "I totali sono giusti. Per i punti non rivisti si sa la durata, non chi li ha vinti: toccane uno per dirlo." : "Tocca un punto per rivederlo o correggerlo."}</p>` : ""}${h}</section>${puoToccare(m) ? bt("Aggiungi un punto", `nuovoPunto:${m.id}:${Math.round(m.punti.at(-1).fine + 5)}`, "largo", "piu") : ""}`;
}
import { chiamata } from "./regole.js";
const chiamaBreve = (s) => { const c = chiamata(s); return c.startsWith("Vantaggio") ? "Vantaggio" : c === "Punto de oro" || c === "Star point" ? "40-40" : c; };

// ---------- classifica ----------
function classificaVista() {
  const voce = St.CLASSIFICHE.find((c) => c.id === F.voce), l = St.classifica(car(), F.voce), cop = St.coppie(car());
  const pod = [l[1], l[0], l[2]];
  return intesta("Classifica", null, campana()) + `<main>${chips("voce", St.CLASSIFICHE, F.voce)}${l.length ? `<div class="due"><section class="col">${l.length >= 3 ? `<div class="podio">${pod.map((x, i) => `<a href="#profilo-${x.id}">${x === l[0] ? `<span class="re">${icona("corona")}</span>` : ""}${K.personaggio(gio(x.id).skin)}<span class="gr"><b class="n po">${l.indexOf(x) + 1}</b><b class="troncata">${e(gio(x.id).nome)}</b><b class="n">${voce.testo(x.v)}</b></span></a>`).join("")}</div>` : ""}<div class="carta" style="padding-block:4px">${l.map((x, i) => rigaGio(gio(x.id), i + 1, voce.testo(x.v), `${car()[x.id].partite.length === 1 ? "1 partita" : `${car()[x.id].partite.length} partite`}`)).join("")}</div><p class="m">${voce.spiega}</p></section>
  <section class="pila"><h2>Le coppie</h2><div class="carta" style="padding-block:4px">${cop.map((c) => `<div class="el">${c.ids.map((id) => avatar(gio(id), "pi")).join("")}<span class="f1"><b>${c.ids.map((id) => e(gio(id).nome)).join(" e ")}</b><br><span class="m">${c.v} vinte su ${c.p}</span></span><b class="n" style="font-size:20px">${perc(c.v, c.p)}%</b></div>`).join("")}</div></section></div>` : `<div class="carta vuoto">${icona("coppa")}<p>${St.pubblicate(S.partite).length ? "Servono più dati per questa voce." : "La classifica comincia con la prima partita pubblicata."}</p></div>`}</main>`;
}

// ---------- profilo ----------
const ultimeMed = (c, g) => { const m = St.medaglie(c), v = (g.vetrina || []).map((id) => m.find((x) => x.id === id)).filter((x) => x?.livello); return [...v, ...m.filter((x) => x.livello && !v.includes(x)).sort((a, b) => b.livello - a.livello)]; };
const disco = (m) => `<button class="md l${m.livello}" data-f="medaglia:${m.id}"><span class="disco">${icona(m.livello ? m.icona : "lucchetto")}</span>${e(m.nome)}<small>${St.LIVELLI[m.livello]}</small></button>`;
function profilo(id) {
  const g = id ? S.giocatori.find((x) => x.id === id) : io();
  if (!g) return null;
  const c = car()[g.id], t = c.tot, n = c.partite.length, mio = g.id === S.mio.io, med = ultimeMed(c, g);
  const comp = Object.entries(c.coppie).sort((a, b) => b[1].v / b[1].p - a[1].v / a[1].p || b[1].p - a[1].p)[0], best = Object.entries(t.colpi).filter(([k]) => k !== "non si vede").sort((a, b) => b[1] - a[1])[0];
  const pc = (a, b) => perc(a, b) ?? 0, tinta = K.pezzo(K.vestito(g).maglia).d.c, forma = c.partite.slice(-8), doti = [["Al servizio", pc(t.servitiVinti, t.serviti)], ["In risposta", pc(t.rispostiVinti, t.risposti)], ["Turni tenuti", pc(t.gameTenuti, t.gameServizio)], ["Partite vinte", pc(t.vinte, n)]];
  return `<section class="testata" style="--tinta:${chiaro(tinta) ? "#5c7000" : tinta}"><div class="riga tra">${mio && !id ? "<span></span>" : `<a class="tondo" href="#classifica" aria-label="Indietro">${icona("indietro")}</a>`}${mio ? `<button class="tondo" data-f="impostazioni" aria-label="Impostazioni">${icona("ruota")}</button>` : ""}</div>${n ? `<span class="fantasma n" aria-hidden="true">${c.forza}</span>` : ""}${mio ? `<a class="pupo" href="#armadietto" aria-label="Il tuo personaggio">${K.personaggio(g.skin)}</a>` : `<span class="pupo">${K.personaggio(g.skin)}</span>`}<div class="chi"><h1>${e(g.nome)}</h1>${n ? `<span class="et">${icona("fulmine", "p")}Forza ${c.forza}</span>` : `<span class="et">Nuovo in lega</span>`}${med.length ? `<span class="meda">${med.slice(0, 3).map((m) => `<span class="md l${m.livello}"><span class="disco">${icona(m.icona)}</span></span>`).join("")}</span>` : ""}</div><div class="nume4">${[["Partite", n], ["Vinte", t.vinte], ["Voto", n ? num(t.voto / n, 1) : "-"], ["MVP", t.mvp]].map(([a, b]) => `<span><b class="n">${b}</b>${a}</span>`).join("")}</div></section>
  <main>${mio ? `<div class="riga"><a class="bt v f1" href="#armadietto">${icona("maglia")}Armadietto</a><a class="bt f1" href="#stagione">${icona("corona")}Stagione</a></div>${daSolo() ? "" : `<a class="carta riga" href="#progressi" style="text-decoration:none;color:inherit"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2);width:42px;height:42px">${icona("grafico")}</i><span class="f1"><b>I tuoi progressi</b><br><span class="m">Dove sbagli di più, mappe e partite migliori</span></span>${icona("avanti", "p")}</a>`}` : ""}<div class="due"><div class="col">
  ${n ? `${sezione("Come gioca", `<div class="carta doti">${doti.map(([a, v]) => `<div><span class="riga tra"><span>${a}</span><b class="n">${v}%</b></span>${barra(v, 100, a)}</div>`).join("")}</div>`)}${sezione("Ultime partite", `<div class="carta forma">${forma.map((x) => `<a href="#partita-${x.m.id}" class="${x.vinta ? "v" : ""}" aria-label="${x.vinta ? "Vinta" : "Persa"}">${x.vinta ? "V" : "P"}</a>`).join("")}</div>`)}
  <section class="scelte c3">${[["Vincenti", t.vincenti], ["Errori", t.errori], ["Saldo", (t.vincenti - t.errori > 0 ? "+" : "") + (t.vincenti - t.errori)]].map(([a, v]) => `<div class="carta" style="padding:13px 15px"><b class="n" style="font-size:26px">${v}</b><br><span class="m">${a}</span></div>`).join("")}</section>` : `<div class="carta vuoto"><p>Nessuna partita pubblicata.</p></div>`}</div>
  <div class="col">${n > 1 ? `<section class="carta pila"><h3>Forza nel tempo</h3>${linea([1000, ...c.storia.map((x) => x.forza)], Math.min(990, ...c.storia.map((x) => x.forza)), Math.max(1010, ...c.storia.map((x) => x.forza)))}</section>` : ""}
  ${comp || best ? `<section class="carta pila">${comp ? `<a class="riga" href="#profilo-${comp[0]}" style="text-decoration:none;color:inherit">${avatar(gio(comp[0]))}<span class="f1"><span class="m">Compagno migliore</span><br><b>${e(gio(comp[0]).nome)}</b></span><b class="n">${comp[1].v} su ${comp[1].p}</b></a>` : ""}${best ? `<div class="riga"><span class="av" style="display:grid;place-items:center;color:#fff;background:var(--campo)">${icona("fulmine")}</span><span class="f1"><span class="m">Colpo che chiude di più</span><br><b>${St.NOME_COLPO[best[0]]}</b></span><b class="n">${best[1]}</b></div>` : ""}</section>` : ""}
  <section class="pila"><div class="riga tra"><h2>Medaglie</h2><span class="m">${med.length} su ${St.MEDAGLIE.length}</span></div><div class="carta med">${[...med, ...St.medaglie(c).filter((x) => !x.livello)].map(disco).join("")}</div></section></div></div></main>`;
}
// Una maglia troppo chiara non regge le scritte bianche
const chiaro = (h) => { const x = /^#(..)(..)(..)$/.exec(h || ""); return !x || (0.3 * parseInt(x[1], 16) + 0.59 * parseInt(x[2], 16) + 0.11 * parseInt(x[3], 16)) > 150; };
function armadietto() {
  const g = io(); if (!g) return profilo();
  const v = { ...K.vestito(g), ...(F.prova || {}) }, parte = K.PARTI.find((p) => p.id === F.parte), ord = { base: 0, comune: 1, raro: 2, epico: 3, leggendario: 4 };
  const l = K.PEZZI.filter((p) => p.parte === F.parte).sort((a, b) => K.possiede(g, b) - K.possiede(g, a) || ord[a.rarita] - ord[b.rarita]);
  const manca = Object.values(F.prova || {}).filter((id) => id && !K.possiede(g, K.pezzo(id)));
  return intesta("Armadietto", "profilo", `<a class="saldo" style="background:var(--carta);color:var(--testo);text-decoration:none;box-shadow:var(--ombra),inset 0 0 0 1px var(--filo)" href="#negozio" aria-label="Shop">${N.moneta(22)}<b class="n">${N.migliaia(g.gettoni)}</b></a>`) + `<main><div class="due"><div class="col"><button class="scena" data-f="saltella" aria-label="Fai saltare il personaggio">${K.personaggio(v)}</button>${F.prova ? `<div class="riga">${bt("Lascia stare", "provaNo", "f1")}${manca.length ? "" : bt("Indossa", "provaSi", "v f1", "ok")}</div>${manca.map((id) => { const p = K.pezzo(id); return `<div class="carta riga">${K.anteprima(p).replace('class="pz"', 'class="pz" style="width:52px;height:52px"')}<span class="f1"><b>${e(p.nome)}</b><br><span class="m">${p.prezzo ? `${p.prezzo} gettoni` : `Premio del pass, livello ${p.livello}${p.premium ? " premium" : ""}`}</span></span>${p.prezzo ? bt("Compra", `compra:${id}`, "s g", "", (g.gettoni || 0) < p.prezzo ? "disabled" : "") : `<a class="bt s" href="#stagione">Vai al pass</a>`}</div>`; }).join("")}` : ""}</div>
  <div class="col">${chips("parte", K.PARTI, F.parte)}<div class="pezzi">${parte.vuota ? `<button class="pe ${v[F.parte] ? "" : "on"}" data-f="indossa:"><span class="pz" style="display:grid;place-items:center;color:var(--muto)">${icona("chiudi")}</span>Niente</button>` : ""}${l.map((p) => { const mio = K.possiede(g, p); return `<button class="pe ${p.rarita} ${v[F.parte] === p.id ? "on" : ""} ${mio ? "" : "no"}" data-f="indossa:${p.id}">${K.anteprima(p)}${e(p.nome)}<small>${mio ? K.RARITA[p.rarita] : p.prezzo ? `${icona("gettone", "p")}${p.prezzo}` : `${icona("lucchetto", "p")}Livello ${p.livello}`}</small></button>`; }).join("")}</div></div></div></main>`;
}

// ---------- stagione: pass, sfide, negozio ----------
function stagioneVista() {
  const g = io(); if (!g) return profilo();
  const p = passDi(g);
  const casella = (l, pr) => { const r = premi(l)[pr ? "premium" : "base"]; if (!r) return `<span></span>`; const k = chiavePremio(p.st, l, pr), fatto = preso(g, k), ap = l <= p.livello && (!pr || p.premium) && !fatto; return `<button class="pe ${pr ? "pr" : ""} ${r.pezzo?.rarita || ""} ${l > p.livello || (pr && !p.premium) ? "no" : ""}" data-f="premio:${l}:${+pr}">${r.pezzo ? K.anteprima(r.pezzo) : `<span class="pz gt2">${N.moneta(46)}<b class="n">${r.gettoni}</b></span>`}<span>${r.pezzo ? e(r.pezzo.nome) : "Gettoni"}</span><small>${fatto ? `${icona("ok", "p")}Preso` : ap ? `<span class="et ok">Riscatta</span>` : pr && !p.premium ? icona("lucchetto", "p") : ""}</small></button>`; };
  const tabs = chips("tabStagione", [{ id: "pass", nome: "Pass" }, { id: "sfide", nome: "Sfide" }], F.stagione), oro = `<a class="saldo" style="background:var(--carta);color:var(--testo);text-decoration:none;box-shadow:var(--ombra),inset 0 0 0 1px var(--filo)" href="#negozio" aria-label="Shop">${N.moneta(22)}<b class="n">${N.migliaia(g.gettoni)}</b></a>`;
  const viste = {
    pass: () => `${cartaPass(p, daRiscattare(g), false)}<div class="pass" id="pass">${Array.from({ length: 30 }, (_, i) => i + 1).map((l) => `<div class="lv ${l <= p.livello ? "fatto" : ""}" data-l="${l}">${casella(l, false)}<span class="num n">${l}</span>${casella(l, true)}</div>`).join("")}</div>${p.premium ? `<p class="et oro">${icona("corona", "p")}Pass premium attivo</p>` : `<section class="tic oro">${raggi}<span class="riga"><i class="bollo">${icona("corona")}</i><span class="f1"><small>${e(p.st.nome)}</small><h2>Pass Premium</h2></span></span><p>Tutta la fila dorata, anche per i livelli che hai già fatto.</p>${bt(`Sblocca a ${N.PASS}`, "passPremium", "", "borsa")}</section>`}<div class="carta pila"><h3>Come si sale</h3>${[["Prima partita del giorno", St.PASS.giorno], ["Ogni partita, fino a 3 al giorno", St.PASS.partita], ["Partita vinta", St.PASS.vittoria], ["MVP", St.PASS.mvp]].map(([a, b]) => `<div class="riga tra"><span>${a}</span><b class="n">+${b}</b></div>`).join("")}</div>`,
    sfide: () => `<p class="m">Quattro sfide nuove ogni lunedì. Contano solo le partite pubblicate della settimana.</p>${St.sfide(car()[g.id]).map((s) => `<div class="carta pila"><div class="riga tra"><b>${e(s.testo)}</b><span class="et oro">${N.moneta(18)}${s.premio}</span></div>${barra(s.v, s.meta, s.testo)}<div class="riga tra"><span class="m">${K.RARITA[s.rarita]}, ${num(s.v, s.v % 1 ? 1 : 0)} su ${s.meta}</span>${preso(g, s.chiave) ? `<span class="et ok">${icona("ok", "p")}Presa</span>` : s.fatta ? bt("Riscatta", `sfida:${s.id}`, "s g") : ""}</div></div>`).join("")}`,
  };
  return intesta("Stagione", "home", oro) + `<main>${tabs}${viste[F.stagione]()}</main>`;
}

// ---------- organizza ----------
const cartaUscita = (u) => { const m = u.chi.includes(S.mio.io), liberi = 4 - u.chi.length; return `<div class="carta pila"><div class="riga tra"><span><b class="d" style="font-size:18px">${quandoOra(u.quando)}</b>${u.posto ? `<br><span class="m">${e(u.posto)}</span>` : ""}</span><span class="et ${liberi ? "cam" : "ok"}">${liberi ? (liberi === 1 ? "Manca uno" : `Mancano ${liberi}`) : "Siete in quattro"}</span></div><div class="riga">${[0, 1, 2, 3].map((i) => (u.chi[i] ? avatar(gio(u.chi[i])) : `<span class="av" style="background:var(--rialzo);display:grid;place-items:center;color:var(--muto)">${icona("piu")}</span>`)).join("")}</div><p class="m">${u.chi.map((x) => e(gio(x).nome)).join(", ")}</p>${scrive() ? `<div class="riga">${m || liberi ? bt(m ? "Non ci sono più" : "Ci sono", `cisono:${u.id}`, `${m ? "" : "v"} f1`, m ? "" : "ok") : ""}${u.da === S.mio.io ? `<button class="tondo" data-f="togliUscita:${u.id}" aria-label="Annulla la partita">${icona("cestino")}</button>` : ""}</div>` : ""}</div>`; };
function organizza() {
  const l = S.uscite.filter((u) => u.quando > Date.now() - 36e5).sort((a, b) => a.quando - b.quando);
  return intesta("Organizza", "home") + `<main>${scrive() ? bt("Proponi una partita", "proponi", "v largo", "calendario") : ""}${l.map(cartaUscita).join("") || `<div class="carta vuoto">${icona("calendario")}<p>Nessuna partita in programma. Proponi un giorno e gli altri rispondono qui.</p></div>`}</main>`;
}
function regole() {
  return intesta("Il regolamento", "home") + `<main><p>Il riassunto delle regole FIP in vigore dal 1 gennaio 2026. Sono le stesse che contano i punti delle vostre partite.</p><div class="carta">${campoMisure}<p class="m">Si serve da dietro la linea, in diagonale.</p></div><div>${REGOLE.map(([t, n, r], i) => `<details class="regola" ${i ? "" : "open"}><summary><span>${t}<br><span class="m" style="font:400 13.5px var(--t)">${n}</span></span>${icona("giu")}</summary><ul>${r.map((x) => `<li>${x}</li>`).join("")}</ul></details>`).join("")}</div><a class="bt largo" href="${FONTE}" target="_blank" rel="noopener">${icona("libro")}Leggi il testo ufficiale</a></main>`;
}

// ---------- cornice ----------
const VISTE = { home, partite, progressi: Pr.progressi, classifica: classificaVista, profilo, armadietto, stagione: stagioneVista, organizza, lega: L.legaVista, regole, carica: U.carica, partita: partitaVista, analisi: U.analisi, domande: U.domande, mano: manoVista };
function manoVista(id) { const m = partita(id); return m && intesta("Segna i punti", `partita-${id}`, bt("Fatto", `vaiDomande:${id}`, "s v")) + `<main>${M.vista(`partita:${id}`, U.chiedivideo(id, "Apri il video"))}</main>`; }
const NAVI = [["home", "Home", "casa"], ["partite", "Partite", "lista"], ["carica", "Carica", "piu"], ["classifica", "Classifica", "coppa"], ["profilo", "Profilo", "tu"]], NAV_SOLO = NAVI.map((x) => (x[0] === "classifica" ? ["progressi", "Progressi", "grafico"] : x));
const nav = () => (daSolo() ? NAV_SOLO : NAVI);
const SOTTO = { partita: "partite", analisi: "partite", domande: "partite", mano: "partite", armadietto: "profilo", stagione: "home", organizza: "home", regole: "home", lega: "home" };
let ultima = "", cercata = "";
function menu(att) {
  const b = $("menu"); if (att == null) return void (b.innerHTML = "");
  const NAV = nav(); if (!b.firstChild || b.dataset.solo !== String(daSolo())) b.dataset.solo = String(daSolo()), b.innerHTML = `<nav aria-label="Sezioni"><div><i class="cursore"></i>${NAV.map(([k, n, i]) => `<a href="#${k}" data-v="${k}" class="${k === "carica" ? "su" : ""}" aria-label="${n}">${k === "carica" ? `<i>${icona(i)}</i>` : icona(i)}<span>${n}</span></a>`).join("")}</div></nav>`;
  const i = NAV.findIndex(([k]) => k === att), z = b.querySelector(".cursore"); z.style.transform = `translateX(${Math.max(0, i) * 100}%)`; z.style.opacity = i < 0 ? 0 : 1;
  for (const a of b.querySelectorAll("a")) { const si = a.dataset.v === att; a.classList.toggle("on", si); si ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current"); }
}
// le decorazioni fuori dallo schermo si fermano. Se il telefono fatica, si fermano tutte
const occhio = "IntersectionObserver" in window ? new IntersectionObserver((l) => l.forEach((x) => x.target.classList.toggle("fuori", !x.isIntersecting)), { rootMargin: "80px" }) : null;
const guardaDecori = () => { occhio?.disconnect(); if (occhio) for (const x of document.querySelectorAll(".tic,.eroe,.podio,.testata")) occhio.observe(x); };
function provaPasso() { let n = 0, t0 = 0; const f = (t) => { if (document.hidden) return; t0 ||= t; if (t - t0 < 1500) { n++; return requestAnimationFrame(f); } if (n < 1.5 * 34) document.documentElement.classList.add("lento"); }; setTimeout(() => requestAnimationFrame(f), 2500); }
// i numeri grandi salgono da zero quando si entra
function contaSu() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (const x of document.querySelectorAll("[data-conta]")) { const v = Number(x.dataset.conta), t0 = performance.now(); if (!(v > 1)) continue; const su = (t) => { if (!x.isConnected) return; const k = Math.min(1, (t - t0) / 650); x.textContent = Math.round(v * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(su); }; x.textContent = 0; requestAnimationFrame(su); }
}
function disegna() {
  const [v, ...r] = dove().split("-"), id = r.join("-") || undefined, stessa = ultima === dove(), y = scrollY, px = $("pass")?.scrollLeft;
  const pezzi = (h, nudo, att) => { $("app").className = nudo ? "nudo" : ""; const aperti = [...document.querySelectorAll("#app input[type=file][data-c]")].filter((x) => !x.files.length); $("app").innerHTML = h; for (const x of aperti) { const n = $(x.id); if (n && n.dataset.c === x.dataset.c) n.replaceWith(x); } menu(nudo ? null : att); scrollTo(0, stessa ? y : 0); ultima = dove(); U.dopo(); M.attacca(); barraScura(buio() || dove() === "negozio"); guardaDecori(); if (!stessa) contaSu(); };
  S.store.guarda?.(v === "gestionale" && S.store.capo === true);
  if (v === "gestionale") { document.title = "PitchEye Padel, gestionale"; return pezzi(Ge.gestionale(id), true); }
  const inv = v === "unisciti" ? legaDaCodice(id || "") : null, l = lega();
  if (v === "unisciti" && !inv && S.store.cerca && cercata !== id) { cercata = id; cercaLega(id).then(disegna, (x) => { nota(x?.message || "Codice sbagliato"); disegna(); }); return pezzi(`<main style="padding-top:38vh;justify-items:center"><div class="rimb"></div><p class="m">Cerco la lega</p></main>`); }
  if (inv && (inv.id !== l?.id || !io())) return pezzi(L.chisei(inv));
  if (!l) return pezzi(L.benvenuto(), true);
  if (!io()) return pezzi(L.chisei(l));
  if (v === "negozio") return pezzi(N.negozio(), true);
  const f = VISTE[v] || home;
  let h; try { h = f(id); } catch (x) { console.error(x); h = null; }
  h ??= intesta("Non trovata", "home") + `<main><div class="carta vuoto"><p>Questa pagina non c'è più.</p><a class="bt v" href="#home">Torna alla home</a></div></main>`;
  const att = v === "progressi" && !daSolo() ? "profilo" : v === "classifica" && daSolo() ? "progressi" : SOTTO[v] || (VISTE[v] ? v : "home"), pil = U.pillola();
  pezzi(`<div id="pil" style="display:flex;justify-content:center;padding:${pil ? "8px 16px 0" : "0"}">${pil}</div>` + avvertenza() + h, false, att);
  const p = $("pass"); if (p) p.scrollLeft = px ?? Math.max(0, (passDi(io()).livello - 1) * 122);
  const n = daLeggere(); document.title = (n ? `(${n}) ` : "") + "PitchEye Padel";
}
const avvertenza = () => (S.store?.modo === "locale" ? `<p class="m" style="padding:10px 16px 0">I dati restano solo su questo dispositivo.</p>` : S.scollegato ? `<p class="et oro" style="margin:8px 16px 0">${icona("attento", "p")}Senza rete. Quello che fai si salva appena torna.</p>` : S.lento ? `<p class="m" style="padding:10px 16px 0">I dati non arrivano ancora. Quello che vedi può essere vecchio.</p>` : "");
let ritorno = null;
function foglio(h) { if (!$("sopra").firstChild) ritorno = document.activeElement; $("sopra").innerHTML = `<div class="velo" data-f="velo0"><div class="foglio" role="dialog" aria-modal="true" tabindex="-1">${h}</div></div>`; $("sopra").querySelector(".foglio").focus({ preventScroll: true }); U.attaccaClip(); }
function chiudi() { U.chiusoFoglio(); $("sopra").innerHTML = ""; ritorno?.focus?.({ preventScroll: true }); }
let tn; function nota(t) { $("nota").innerHTML = `<div>${e(t)}</div>`; clearTimeout(tn); tn = setTimeout(() => ($("nota").innerHTML = ""), 3200); }
// mentre un'analisi va avanti si aggiorna solo quello che cambia, senza ridisegnare sotto le dita
SVEGLIA.cambia = (tutto) => { const p = $("pil"); if (p) { p.innerHTML = U.pillola(); p.style.padding = p.innerHTML ? "8px 16px 0" : "0"; } const d = dove(); if (d.startsWith("analisi") || (d.startsWith("gestionale") && !d.startsWith("gestionale-verifica") && J.prova && !$("sopra").firstChild && !document.activeElement?.matches("select,input"))) disegna(); else if (tutto && !fermo()) disegna(); };
SVEGLIA.fatto = (id, prova) => { if (prova) nota("Lettura finita"); else { nota("Analisi finita"); if (dove().startsWith("analisi")) vai(`domande-${id}`); } };
const app = { disegna, foglio, chiudi, nota, vai, dove };
N.foglioMoneta();
for (const x of [U, L, M, Ge, Pr, N]) x.collega(app);

const conferma = (t, p, f, et) => foglio(`<h2>${t}</h2><p>${p}</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt(et, f, "r f1", "cestino")}</div>`);
const AZIONI = {
  ...U.azioni, ...L.azioni, ...M.azioni, ...Ge.azioni, ...Pr.azioni, ...N.azioni, mpVista(x) { VM.vista = x; disegna(); }, mpStrato(x) { VM.strato = x; disegna(); }, mpChi(x) { VM.chi = Number(x); disegna(); }, chiudi, velo0: () => {},
  vaiPunti() { F.scheda = "punti"; }, vaiDomande(id) { vai(partita(id)?.punti.length ? `domande-${id}` : `partita-${id}`); },
  scheda(x) { F.scheda = x; disegna(); }, voce(x) { F.voce = x; disegna(); }, parte(x) { F.parte = x; disegna(); }, tabStagione(x) { F.stagione = x; dove() === "stagione" ? disegna() : vai("stagione"); },
  impostazioni() { foglio(`<h2>Impostazioni</h2><label><span class="lab">Come ti chiami</span><span class="riga"><input id="io-nome" type="text" maxlength="24" value="${e(io().nome)}">${bt("Salva", "ioNome", "v")}</span></label><a class="el" href="#lega" data-f="chiudi+">${icona("gente")}<span class="f1"><b>${e(lega().nome)}</b><br><span class="m">La tua lega</span></span>${icona("avanti", "p")}</a>${capo() ? `<a class="el" href="#gestionale" data-f="chiudi+">${icona("pannello")}<span class="f1"><b>Gestionale</b><br><span class="m">Verifiche, modelli e spesa. Lo vedi solo tu</span></span>${icona("avanti", "p")}</a>` : ""}<div><span class="lab">Colori dell'app</span>${chips("tema", TEMI, tema())}</div><div><span class="lab">Avvisi</span>${TIPI.map(([k, n]) => `<button class="el" role="switch" aria-checked="${!S.mio.spenti?.[k]}" data-f="spegni:${k}"><span class="f1">${n}</span><span class="et ${S.mio.spenti?.[k] ? "" : "ok"}">${S.mio.spenti?.[k] ? "Spenti" : "Accesi"}</span></button>`).join("")}<p class="m">Gli avvisi arrivano dentro l'app. Ad app chiusa non arrivano ancora.</p></div>${S.store.cambio ? `<button class="el" data-f="cambiaTelefono">${icona("chiave")}<span class="f1"><b>Passa a un altro telefono</b><br><span class="m">Ti porti dietro tutto</span></span>${icona("avanti", "p")}</button>` : ""}${bt("Esci dalla lega", "esciLega", "r largo", "esci")}`); },
  async ioNome() { const n = $("io-nome").value.trim(); if (!n) return nota("Scrivi il tuo nome"); await salvaGiocatore({ ...io(), nome: n }); chiudi(); disegna(); nota("Salvato"); },
  tema(t) { scegliTema(t); barraScura(buio() || dove() === "negozio"); AZIONI.impostazioni(); },
  async spegni(k) { await salvaMio({ spenti: { ...S.mio.spenti, [k]: !S.mio.spenti?.[k] } }); AZIONI.impostazioni(); disegna(); },
  async avvisi() { const l = mieiAvvisi(), letti = S.mio.letti || 0; foglio(`<div class="riga tra"><h2>Avvisi</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><div>${l.map((a) => `<a class="el" href="#${e(a.va || "home")}" data-f="chiudi+"><span class="av" style="display:grid;place-items:center;color:#fff">${icona({ partita: "palla", medaglia: "medaglia", uscita: "calendario", analisi: "film", lega: "gente" }[a.tipo])}</span><span class="f1"><b>${e(a.titolo)}</b>${a.quando > letti ? ` <span class="et no">Nuovo</span>` : ""}<br><span class="m">${e(a.testi?.[S.mio.io] || a.testo || "")}</span></span><span class="m">${quando(a.quando)}</span></a>`).join("") || `<p class="vuoto m">Nessun avviso</p>`}</div>`); await salvaMio({ letti: Date.now() }); disegna(); },
  altroPartita(id) { const m = partita(id), n = videoDi(m).length; foglio(`<h2>Partita</h2><div>${n && n < 3 && !tab(m).stato.vinta ? `<button class="el" data-f="chiudiSet:${id}">${icona("piu")}<span class="f1"><b>Aggiungi un set</b><br><span class="m">Carica il video del set dopo</span></span></button>` : ""}<a class="el" href="#mano-${id}" data-f="chiudi+">${icona("mano")}<span class="f1"><b>Segna altri punti</b><br><span class="m">Guardando il video</span></span></a><button class="el" data-f="regolePartita:${id}">${icona("bilancia")}<span class="f1"><b>Cambia le regole</b><br><span class="m">${L.regoleInBreve(m.regole)}</span></span></button>${m.stato === "pubblicata" ? `<button class="el" data-f="ritira:${id}">${icona("annulla")}<span class="f1"><b>Ritira</b><br><span class="m">La lega non la vede più</span></span></button>` : ""}<button class="el" style="color:var(--no)" data-f="elimina:${id}">${icona("cestino")}<b class="f1">Elimina</b></button></div>`); },
  chiudiSet(id) { chiudi(); return U.azioni.aggiungiSet(id); },
  regolePartita(id) { const m = partita(id); foglio(`<div class="riga tra"><h2>Regole di questa partita</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${L.sceglieRegole(`rp:${id}`, m.regole)}<p class="m">Il punteggio si rifà da capo.</p>`); },
  async rp(a) { const i = a.indexOf(":"), id = a.slice(0, i), m = structuredClone(partita(id)), y = document.querySelector(".foglio").scrollTop; m.regole = L.cambiaRegola(m.regole, a.slice(i + 1)); await rigiudica(m); AZIONI.regolePartita(id); document.querySelector(".foglio").scrollTop = y; disegna(); },
  async ritira(id) { const m = structuredClone(partita(id)); m.stato = "domande"; await salvaPartita(m); chiudi(); disegna(); nota("Partita ritirata"); },
  elimina(id) { conferma("Eliminare la partita?", "Spariscono punti e statistiche, per tutti. Non si torna indietro.", `eliminaSi:${id}`, "Elimina"); },
  async eliminaSi(id) { if (J.id === id) { J.ctl?.abort(); J.id = null; J.errore = null; } chiudi(); vai("partite"); await togli("partite", id); for (const x of S.tutti.letture.filter((l) => l.partita === id)) await togli("letture", x.id); if (S.tutti.verifiche.some((v) => v.id === id)) await togli("verifiche", id); disegna(); nota("Partita eliminata"); },
  medaglia(id) { const g = dove().startsWith("profilo-") ? gio(dove().slice(8)) : io(), m = St.medaglie(car()[g.id]).find((x) => x.id === id), mio = g.id === S.mio.io, v = g.vetrina || []; foglio(`<div class="vuoto" style="padding:6px"><div class="md l${m.livello}" style="transform:scale(1.5);margin:22px 0 26px"><span class="disco">${icona(m.livello ? m.icona : "lucchetto")}</span></div><h2>${e(m.nome)}</h2><p>${e(m.spiega)}</p><b class="n" style="font-size:34px">${m.v}</b></div><div class="pila">${m.passi.map((p, i) => `<div class="riga"><span class="f1">${St.LIVELLI[i + 1]}</span><b class="n" style="min-width:52px;text-align:right">${p}</b>${m.v >= p ? icona("ok") : icona("lucchetto")}</div>`).join("")}</div>${mio && m.livello ? bt(v.includes(id) ? "Togli dalla vetrina" : "Metti in vetrina", `vetrina:${id}`, "largo", "stella") : ""}`); },
  async vetrina(id) { const g = io(), v = g.vetrina || []; await salvaGiocatore({ ...g, vetrina: v.includes(id) ? v.filter((x) => x !== id) : [id, ...v].slice(0, 3) }); chiudi(); disegna(); },
  async indossa(id) { const g = io(), p = id && K.pezzo(id); if (!id || K.possiede(g, p)) { F.prova = null; await salvaGiocatore({ ...g, skin: { ...(g.skin || {}), [F.parte]: id || null } }); } else F.prova = { [F.parte]: id }; disegna(); AZIONI.saltella(); },
  guarda(id) { const p = K.pezzo(id); F.parte = p.parte; F.prova = K.possiede(io(), p) ? null : { [p.parte]: id }; vai("armadietto"); },
  provaNo() { F.prova = null; disegna(); }, provaSi() { F.prova = null; disegna(); },
  async compra(id) { const g = io(), p = K.pezzo(id); if ((g.gettoni || 0) < p.prezzo) return nota("Non hai abbastanza gettoni"); F.prova = null; await salvaGiocatore({ ...g, gettoni: g.gettoni - p.prezzo, pezzi: [...(g.pezzi || []), id], skin: { ...(g.skin || {}), [p.parte]: id } }); disegna(); nota(`${p.nome} è tuo`); AZIONI.saltella(); },
  saltella() { const s = document.querySelector(".scena"); if (!s) return; s.classList.remove("toc"); void s.offsetWidth; s.classList.add("toc"); },
  async premio(a) { const [l, pr] = a.split(":").map(Number), g = io(), p = passDi(g), r = premi(l)[pr ? "premium" : "base"], k = chiavePremio(p.st, l, !!pr); if (preso(g, k)) return nota("Già preso"); if (l > p.livello) return nota(`Si sblocca al livello ${l}`); if (pr && !p.premium) return nota("Serve il pass premium"); await riscatta(g, k, r); disegna(); nota(r.pezzo ? `${r.pezzo.nome} nell'armadietto` : `${r.gettoni} gettoni in più`); },
  async premium() { const g = io(), st = passDi(g).st; await salvaGiocatore({ ...g, premium: { ...g.premium, [st.id]: true } }); disegna(); nota("Pass premium attivo"); },
  async sfida(id) { const g = io(), s = St.sfide(car()[g.id]).find((x) => x.id === id); if (s?.fatta) { await riscatta(g, s.chiave, { gettoni: s.premio }); disegna(); nota(`${s.premio} gettoni in più`); } },
  proponi() { const d = new Date(Date.now() + 864e5); d.setHours(20, 0, 0, 0); const v = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); foglio(`<h2>Quando si gioca?</h2><label><span class="lab">Giorno e ora</span><input id="u-q" type="datetime-local" value="${v}"></label><label><span class="lab">Dove</span><input id="u-p" type="text" placeholder="Circolo e campo" maxlength="60"></label>${bt("Proponi", "proponiSi", "v largo", "calendario")}`); },
  async proponiSi() { const q = new Date($("u-q").value).getTime(); if (!(q > Date.now())) return nota("Scegli un giorno futuro"); const u = { id: nuovoId(), quando: q, posto: $("u-p").value.trim(), chi: [S.mio.io], da: S.mio.io }; await salvaUscita(u); await avvisa({ tipo: "uscita", titolo: `${io().nome} vuole giocare`, testo: `${quandoOra(q)}${u.posto ? `, ${u.posto}` : ""}. Ci sei?`, va: "organizza" }); chiudi(); vai("organizza"); disegna(); },
  async cisono(id) { const u = structuredClone(S.uscite.find((x) => x.id === id)), i = u.chi.indexOf(S.mio.io); if (i >= 0) u.chi.splice(i, 1); else if (u.chi.length < 4) u.chi.push(S.mio.io); await salvaUscita(u); if (i < 0 && u.chi.length === 4) await avvisa({ tipo: "uscita", titolo: "Siete in quattro", testo: `${quandoOra(u.quando)}. ${u.chi.map((x) => gio(x).nome).join(", ")}`, va: "organizza" }); disegna(); },
  async togliUscita(id) { await togli("uscite", id); disegna(); },
};

const inCorso = new Set();
document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-f]"); if (!el || el.disabled) return;
  if (el.dataset.f === "velo0") { if (ev.target === el) chiudi(); return; }
  if (el.dataset.f === "chiudi+") return chiudi();
  if (el.matches(".grande,.g,.v,nav a,.sc,.tipo")) tocco();
  const i = el.dataset.f.indexOf(":"), f = i < 0 ? el.dataset.f : el.dataset.f.slice(0, i), a = i < 0 ? "" : el.dataset.f.slice(i + 1);
  // Finche' un'azione non ha finito, un secondo tocco sullo stesso pulsante non la ripete
  const k = el.dataset.f; if (inCorso.has(k)) return;
  try { const p = AZIONI[f]?.(a, el); if (p?.then) { inCorso.add(k); el.setAttribute("aria-busy", "true"); await p; } } catch (x) { console.error(x); nota(S.store.modo === "server" && x?.message && x?.code ? x.message : x?.code === "quota_exceeded" ? "Lo spazio è finito, elimina qualche partita" : x?.code ? "Non salvato. Controlla la connessione e riprova" : "Qualcosa è andato storto, riprova"); } finally { inCorso.delete(k); if (el.isConnected) el.removeAttribute("aria-busy"); }
});
const alCambio = (el) => { const d = el.dataset?.c; if (!d) return; const i = d.indexOf(":"); (U.cambi[i < 0 ? d : d.slice(0, i)] || Ge.cambi[i < 0 ? d : d.slice(0, i)])?.(i < 0 ? "" : d.slice(i + 1), el); };
for (const t of ["input", "change"]) document.addEventListener(t, (ev) => { if ((t === "input") === (ev.target.type === "range")) alCambio(ev.target); });
// se la pagina si ridisegna mentre si sceglie il video, la scelta non deve andare persa
document.addEventListener("click", (ev) => { const x = ev.target; if (x.matches?.("input[type=file][data-c]")) x.onchange = () => { if (!x.isConnected) alCambio(x); }; });
const INVIO = { ...L.invio, "nuovo-g": null };
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && $("sopra").firstChild) return chiudi();
  if (ev.key === "Enter" && INVIO[ev.target.id]) { ev.preventDefault(); return document.querySelector(`[data-f="${INVIO[ev.target.id]}"]`)?.click(); }
  if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("label[tabindex]")) { ev.preventDefault(); return ev.target.click(); }
  if (!$("sopra").firstChild && M.tasto(ev)) ev.preventDefault();
});
document.addEventListener("toggle", (ev) => U.aperto(ev.target.id, ev.target.open), true);
addEventListener("hashchange", () => { F.prova = dove() === "armadietto" ? F.prova : null; chiudi(); disegna(); });

// quando i dati cambiano si ridisegna, ma non sotto le dita di chi sta scrivendo o guardando un video
const fermo = () => ["carica", "domande", "mano"].includes(dove().split("-")[0]) || dove().startsWith("gestionale-verifica") || $("sopra").firstChild || document.activeElement?.matches("input,select,textarea");
(async () => {
  const s = (S.store = await apri());
  S.mio = await s.mio();
  s.linea = (si) => { if (S.scollegato === !si) return; S.scollegato = !si; if (!fermo()) disegna(); };
  s.rifiuto = (x) => nota(x?.message || "Non salvato, riprova");
  let pronte = 0, vistiAl = Date.now();
  await new Promise((ok) => {
    setTimeout(ok, 10500);
    for (const c of COLL) s.ascolta(c, (d) => {
      if (c === "partite" && J.attivo && !J.prova) d = d.map((m) => (m.id === J.id ? partita(m.id) || m : m));
      arriva(c, d); S.lento = false;
      if (c === "avvisi" && S.arrivati.avvisi) { const n = mieiAvvisi()[0]; if (n && n.quando > vistiAl) { vistiAl = n.quando; if (n.da !== S.mio.io) nota(n.testi?.[S.mio.io] || n.titolo); } }
      if (!S.arrivati[c]) { S.arrivati[c] = true; if (++pronte === COLL.length) ok(); } else if (!fermo()) disegna();
    }, () => { S.lento = true; ok(); if (!fermo()) disegna(); });
  });
  disegna();
  // Le pagine nuove si caricano subito dopo l'apertura, quando l'app va sullo sfondo o se tiri giu', mai sotto le dita
  tastoIndietro(() => { if (!$("sopra").firstChild) return false; chiudi(); return true; }, () => dove() === "home");
  let guardato = 0; const calmo = () => !J.attivo && !fermo() && (document.hidden || performance.now() < 7000);
  const cerca = (subito) => { if (!subito && Date.now() - guardato < 9e5) return; guardato = Date.now(); return aggiorna(subito ? () => !J.attivo : calmo).then((x) => { if (x === "apk" && !fermo()) disegna(); }, (x) => console.warn("aggiornamento", x?.message || x)); };
  gesti({
    marchio, chiudi,
    vicina(verso) {
      const [v] = dove().split("-"); if (document.querySelector(".ben,.gest")) return null;
      const gruppo = { partita: "scheda:", stagione: "tabStagione:" }[v];
      if (gruppo) { const b = [...document.querySelectorAll(`#app [data-f^="${gruppo}"]`)], k = b.findIndex((x) => x.classList.contains("on") || x.getAttribute("aria-pressed") === "true" || x.getAttribute("aria-selected") === "true"), y = b[k + verso]; if (y) return () => y.click(); if (verso < 0) return () => history.back(); return null; }
      const giro = nav().map(([k]) => k).filter((k) => k !== "carica"), k = giro.indexOf(dove());
      if (k >= 0) return giro[k + verso] ? () => vai(giro[k + verso]) : null;
      return verso < 0 && ["profilo", "progressi", "armadietto", "organizza", "lega", "regole", "negozio"].includes(v) ? () => history.back() : null;
    },
    tira: () => !["carica", "mano", "domande"].includes(dove().split("-")[0]) && !dove().startsWith("gestionale-verifica"),
    async aggiorna() { try { await S.store.rinfresca?.(); disegna(); nota("Aggiornato"); } catch (x) { nota(x?.message || "Non riesco ad aggiornare, riprova"); } await cerca(true); },
  });
  provaPasso(); ritira(); setInterval(ritira, 20000); document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(ritira, 1500); }); // le analisi lasciate in fila
  await tieniVersione().catch(() => {}); cerca(); document.addEventListener("visibilitychange", () => { if (!document.hidden) cerca(); });
})();
