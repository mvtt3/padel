import * as St from "./stat.js";
import * as K from "./skin.js";
import { apri } from "./store.js";
import { tocco, guscio, barraScura, tastoIndietro, sfondo, riprendiVibra, vibraApertura, acceso, iphone } from "./telefono.js";
import { segnaVideo, foglioIphone, raccontaRimasto } from "./arrivo.js";
import { pronto } from "./ricordo.js";
import { buio, applica as applicaTema } from "./tema.js";
import { aggiorna, conferma as tieniVersione, NUOVA, daRaccontare, raccontate } from "./aggiorna.js";
import { NOVITA } from "./novita.js";
import { gesti } from "./gesti.js";
import { segno, tipoDi, nomeCorto } from "./segni.js";
import { S, COLL, arriva, lega, gio, io, partita, scalda, scrive, admin, puoToccare, puoCaricare, capo, car, cambiato, tab, salvaPartita, salvaGiocatore, salvaMio, togli, avvisa, TIPI, mieiAvvisi, avvisiInsieme, daLeggere, passDi, premi, chiavePremio, preso, riscatta, daRiscattare, legaDaCodice, cercaLega, videoDi, nomiDi, NESSUNO, daSolo, spazi, mieTutte, caricaAltrove, mappaDi, decisi, domandeDi, quota } from "./dati.js";
import { V, J, SVEGLIA, rigiudica, ritira, inFila } from "./motore.js";
import * as U from "./carica.js";
import * as L from "./lega.js";
import * as Acc from "./accesso.js";
import { ascoltaLink } from "./telefono.js";
import { chiCarica } from "./lega.js";
import * as M from "./mano.js";
import * as Ge from "./gestionale.js";
import * as Pr from "./progressi.js";
import * as N from "./negozio.js";
import * as Ps from "./pass.js";
import * as Ex from "./esplora.js";
import * as Gr from "./grafici.js";
import * as Mu from "./muovi.js";
import * as Or from "./organizza.js";
import * as Rg from "./registra.js";
import * as Cl from "./clip.js"; import * as SC from "./scorta.js";
import * as Me from "./mese.js";
import * as Ru from "./ruote.js";
import * as No from "./notifiche.js";
import * as Bd from "./badge.js";
import * as Gu from "./guida.js";
import * as Im from "./impostazioni.js";
import * as Pi from "./piano.js";
import { attesa, basta } from "./attesa.js";
import * as Ar from "./armadietto.js";
import { attaccaMonete } from "./gira.js";
import { suona, ascolta, riprendiSuoni } from "./suoni.js";
import { numeriPartita } from "./numeri.js";
import { colpiDi } from "./mappe.js";
import { REGOLE, FONTE, campoMisure } from "./regolamento.js";
import { biglietto, campoAlto, raggi } from "./scena.js";
import { e, num, quando, avatar, bt, nulla, barra, scelte, chips, icona, intesta, marchio, campo, segnapunti, confronto, andamento, linea, sti } from "./ui.js";

const $ = (id) => document.getElementById(id);
const F = { voce: "overall", scheda: "riassunto", stagione: "pass", uscita: null };
const perc = St.perc;
const dove = () => decodeURIComponent(location.hash.slice(1)) || "home";
const vai = (x) => { if (dove() === x) disegna(); else location.hash = x; };
// Ogni pagina aperta ha un numero: indietro non porta mai fuori dall'app (per esempio aprendola da un link)
let giro0 = 0; const segnaPasso = () => { const n = history.state?.n; if (n == null) history.replaceState({ n: ++giro0 }, ""); else giro0 = n; };
if (globalThis.history) { giro0 = -1; segnaPasso(); }
const torna = (casa = "home") => (history.state?.n > 0 ? history.back() : vai(casa));

// ---------- home ----------
const MESI = ["gennaio", "febbraio", "marzo", "aprile", "maggio", "giugno", "luglio", "agosto", "settembre", "ottobre", "novembre", "dicembre"];
const stessoMese = (ms, d = new Date()) => { const x = new Date(ms); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); };
const sezione = (titolo, dentro, va = "", dice = "Tutte", f = "") => `<section class="pila"><div class="riga tra"><h2>${titolo}</h2>${va ? `<a class="vai-tutte" href="#${va}" ${f ? `data-f="${f}"` : ""}>${dice}${icona("avanti", "p")}</a>` : ""}</div>${dentro}</section>`;
const conta = (v) => `<b class="n" data-conta="${v}">${v}</b>`;
function ilMese(g, c) {
  const xs = c.partite.filter((x) => stessoMese(x.m.quando)), n = xs.length, v = xs.filter((x) => x.vinta).length, voto = n ? xs.reduce((t, x) => t + x.r.voto, 0) / n : 0;
  const tre = c.partite.length ? [[n ? `${perc(v, n)}%` : "-", "Vittorie"], [c.ovr, "Overall"], c.fila > 1 ? [`<i class="accesa">${icona("fiamma")}</i>${c.fila}`, "Di fila"] : [n ? num(voto, 1) : "-", "Voto"]] : [["1", "Registra"], ["2", "Carica"], ["3", "Guarda"]];
  return `<section class="eroe">${campoAlto}<span class="alone"></span><span class="orbita"></span><a class="pupo" href="#armadietto" aria-label="Il tuo personaggio">${K.personaggio(g.skin)}</a><div class="dentro">${n ? `<small>Il tuo ${MESI[new Date().getMonth()]}</small><p class="grosso">${conta(v)}<span>${v === 1 ? "vinta" : "vinte"}<br><em>su ${n} ${n === 1 ? "giocata" : "giocate"}</em></span></p><span class="vp" aria-hidden="true">${v ? `<i style="flex:${v}"></i>` : ""}${n - v ? `<i style="flex:${n - v}${v ? "" : ";background:#ffffff4d"}"></i>` : ""}</span>` : `<h1 class="troncata"${g.nome.length > 8 ? ' style="font-size:21px"' : ""}>Ciao ${e(g.nome)}</h1><p>${c.partite.length ? `0 partite a ${MESI[new Date().getMonth()]}` : "Carica la prima partita"}</p>`}</div><div class="tess">${tre.map(([a, b]) => `<div><b class="n">${a}</b><span>${b}</span></div>`).join("")}</div></section>`;
}
const ilMvp = () => Object.values(car()).map((c) => { const xs = c.partite.filter((x) => stessoMese(x.m.quando)); return { id: c.id, n: xs.length, v: xs.filter((x) => x.vinta).length, voto: xs.length ? xs.reduce((t, x) => t + x.r.voto, 0) / xs.length : 0 }; }).filter((x) => x.n).sort((a, b) => b.voto - a.voto || b.v - a.v)[0];
function mvpMese() {
  const l = ilMvp(); if (!l) return "";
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
const FATTI = ["La rete è alta 88 cm al centro e 92 cm ai lati", "Tra un punto e l'altro passano al massimo 20 secondi", "Se la palla tocca la rete e passa, il gioco continua", "Chi viene toccato dalla palla perde il punto", "Nel tie-break si cambia campo ogni 6 punti", "Al servizio si colpisce all'altezza della vita o sotto", "La palla si può rimandare anche contro il proprio vetro", "Sul 6 pari si gioca il tie-break a 7 punti", "Il laccetto della racchetta va sempre al polso", "Il primo punto di ogni game si serve da destra", "Il campo è lungo 20 metri e largo 10", "Se il servizio tocca la rete ed è buono, si ripete"];
// Compare solo quando serve: prima "c'e' la versione nuova", poi, una volta aggiornata, cosa e' cambiato
function cartaNuova() {
  const c = NUOVA.apk || NUOVA.pagine, n = c ? NUOVA.novita : daRaccontare() ? NOVITA : null; if (!c && !n) return "";
  const punti = (n?.punti || []).slice(0, 3).map((x) => `<li>${icona("ok", "p")}<span>${e(x)}</span></li>`).join("");
  return `<section class="tic nuova ${c ? "blu" : "viola"}">${raggi}<span class="riga"><i class="bollo">${icona(c ? "scarica" : "scintille")}</i><span class="f1"><small>${c ? "Aggiornamento" : "App aggiornata"}</small><h2>${c ? "Nuova versione disponibile" : e(n.titolo)}</h2></span></span>${punti ? `<ul>${punti}</ul>` : ""}${NUOVA.apk ? `<a class="bt" href="${L.APK}" target="_blank" rel="noopener">${icona("scarica")}Scarica la nuova versione</a>` : c ? `<button class="bt" data-f="aggiornaOra">${icona("cambia")}Aggiorna ora</button>` : `<button class="bt" data-f="novitaViste">Chiudi</button>`}</section>`;
}
function home() {
  const g = io(), c = car()[g.id], pub = St.pubblicate(S.partite), aperte = mieAperte(), p = passDi(g), r = daRiscattare(g), rec = [...pub].reverse().slice(0, 8);
  const us = Or.prossime()[0], sf = St.sfide(c);
  const carica = biglietto({ tono: "lime", ic: "film", sopra: pub.length ? "Nuova partita" : quota().inizio ? `${quota().resta} minuti di analisi inclusi` : "Per iniziare", titolo: "Carica una partita", testo: "Statistiche calcolate dal video", va: "carica", tasto: "Carica video", tastoIc: "carica", derive: ["palla", "video", "rete", "stella"] });
  const amici = biglietto({ tono: "acqua", ic: "gente", sopra: S.giocatori.length === 1 ? "1 giocatore in lega" : `${S.giocatori.length} giocatori in lega`, titolo: "Invita i giocatori", testo: "Condividi il codice della lega", va: "lega", tasto: "Apri la lega", derive: ["gente", "palla", "stella"] });
  const prossima = us ? sezione("Prossima partita", Or.cartaUscita(us, true), "organizza", "Organizza") : scrive() ? `<button class="carta riga" data-f="proponi" style="width:100%"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2)">${icona("calendario")}</i><span class="f1"><b style="font-size:17px">Proponi una partita</b><br><span class="m">Scegli giorno e orario, la vede tutta la lega</span></span>${icona("avanti")}</button>` : "";
  return `<header class="testa"><button class="lega-p" data-f="spazi" aria-label="${e(lega().nome)}, cambia lega">${segno(tipoDi(lega()), "top")}${nomeCorto(lega().nome)}${icona("giu", "p")}</button><a class="shop-b" data-gettoni href="#negozio" aria-label="Shop, hai ${g.gettoni || 0} gettoni">${N.moneta(38, "salta-m")}</a>${campana()}<a href="#profilo" aria-label="Il tuo profilo" style="border-radius:50%">${avatar(g)}</a></header><main>
  ${L.cartaInstalla()}${cartaNuova()}${No.invito()}
  <div class="due"><div class="col">${aperte.length ? `<section class="pila">${bigliettoAperta(aperte[0])}${aperte.slice(1, 4).map(rigaAperta).join("")}</section>` : ""}${Me.carta()}${ilMese(g, c)}${aperte.length || !scrive() ? "" : S.giocatori.length < 4 && !daSolo() ? amici : puoCaricare() ? carica : ""}${us ? prossima : ""}${Ps.carta(g)}${Ps.cartaDoppio(g)}</div>
  <div class="col">${daSolo() ? "" : us ? "" : prossima}${daSolo() ? (c.partite.length ? biglietto({ tono: "acqua", ic: "grafico", sopra: "Le tue partite", titolo: "I tuoi progressi", testo: "Andamento, errori e mappe", va: "progressi", lato: icona("avanti"), derive: ["grafico", "palla", "stella"] }) : "") : mvpMese()}${rec.length ? sezione("Ultime partite", `<div class="fila">${rec.map(mini).join("")}</div>`, "partite") : ""}
  ${sezione("Sfide della settimana", `<div class="fila">${sf.map(sfidina).join("")}</div>`, "stagione", "Vedi tutte", "tabStagione:sfide")}
  ${biglietto({ tono: "acqua", ic: "bilancia", sopra: "Regolamento", titolo: "Regola del giorno", testo: FATTI[Math.floor(Date.now() / 864e5) % FATTI.length], va: "regole", lato: icona("avanti"), derive: ["bilancia", "rete", "palla", "libro"] })}</div></div></main>`;
}
// tanti badge in una riga sola: il primo e quanti altri
const pochi2 = (t) => { const l = t.join(", ").split(", "); return l.length > 2 ? `${l[0]} e altri ${l.length - 1}` : l.join(", "); };
const AV = { letti: 0 }, fa = (t) => { const m = (Date.now() - t) / 6e4; return m < 2 ? "adesso" : m < 60 ? `${Math.floor(m)} min` : m < 1440 ? `${Math.floor(m / 60)} ${m < 120 ? "ora" : "ore"}` : m < 2880 ? "ieri" : m < 10080 ? `${Math.floor(m / 1440)} giorni` : quando(t); };
const campana = () => { const n = daLeggere(); return `<button class="tondo" data-f="avvisi" aria-label="Notifiche${n ? `, ${n} da leggere` : ""}">${icona("campana")}${n ? `<b>${n}</b>` : ""}</button>`; };
const mieAperte = () => S.partite.filter((m) => m.stato !== "pubblicata" && puoToccare(m)).sort((a, b) => b.quando - a.quando);
const dub = (m) => domandeDi(m);
const statoDi = (m) => { const n = dub(m), corre = J.attivo && !J.prova && J.id === m.id; return m.stato === "analisi" ? (corre || inFila(m.lavoro) ? ["In analisi", "cam"] : ["Interrotta", "no"]) : n ? [n === 1 ? "1 domanda" : `${n} domande`, "oro"] : m.punti.length ? ["Da pubblicare", "oro"] : ["Da segnare", "oro"]; };
const vaDi = (m) => (m.stato === "analisi" ? `analisi-${m.id}` : m.punti.length ? `domande-${m.id}` : `mano-${m.id}`);
const rigaAperta = (m) => { const [t, c] = statoDi(m); return `<a class="carta riga" href="#${vaDi(m)}" style="text-decoration:none;color:inherit"><span class="riga" style="gap:0">${m.giocatori.map((g, i) => `<span style="${i ? "margin-left:-8px" : ""}">${avatar(gio(g), "pi")}</span>`).join("")}</span><span class="f1 m">${quando(m.quando)}</span><span class="et ${c}">${t}</span></a>`; };
function bigliettoAperta(m) {
  const n = dub(m), corre = J.attivo && !J.prova && J.id === m.id, chi = quando(m.quando);
  const [t, x, b, ic] = m.stato === "analisi" ? (inFila(m.lavoro) || (corre && J.stato?.fase === "attesa") ? ["Video ricevuto", "Analisi in corso sul server", "Vedi stato", "orologio"] : corre ? ["Analisi in corso", sfondo ? "Continua anche ad app chiusa" : "Tieni aperta l'app", "Vedi stato", "orologio"] : ["Analisi interrotta", "Riprende dal punto in cui si è fermata", "Riprendi", "play"]) : n ? [n === 1 ? "1 domanda" : `${n} domande`, "Servono per confermare il risultato", "Rispondi", "aiuto"] : m.punti.length ? ["Partita da pubblicare", "Entra nelle statistiche quando la pubblichi", "Pubblica", "stella"] : ["Punti da segnare", "Guarda il video e scegli chi vince ogni punto", "Segna i punti", "mano"];
  return biglietto({ tono: "corallo", ic, sopra: chi, titolo: t, testo: x, va: vaDi(m), tasto: b, derive: ["palla", ic, "stella", "video"] });
}
const rigaGio = (g, pos, v, sotto = "") => `<a class="el" href="#profilo-${g.id}"><span class="pos n">${pos}</span>${avatar(g)}<span class="f1"><b>${e(g.nome)}</b>${sotto ? `<br><span class="m">${sotto}</span>` : ""}</span><b class="n" style="font-size:20px">${v}</b></a>`;

// ---------- partite ----------
function partite() {
  const pub = St.pubblicate(S.partite).reverse(), ap = mieAperte();
  return intesta("Partite", null, campana()) + `<main>${puoCaricare() ? `<div class="reg-due"><button class="carta" data-f="regInizia"><i class="bollo reg-o"><i></i></i><b>Registra</b><small>Con la fotocamera</small></button><a class="carta" href="#carica"><i class="bollo">${icona("carica")}</i><b>Carica</b><small>Un video dal telefono</small></a></div>` : ""}${ap.length ? `<section class="pila"><h2>Da completare</h2>${ap.map(rigaAperta).join("")}</section>` : ""}${pub.length ? `<section class="pila">${pub.map((m) => segnapunti(m, tab(m), gio, { extra: esito(m) })).join("")}</section>` : `${nulla("Nessuna partita", puoCaricare() ? "Registra o carica un video ripreso dal fondo del campo" : `Le partite della lega le carica ${chiCarica()}`, "", io()?.skin)}`}</main>`;
}
const coppiaNomi = (m, c) => nomiDi(m, c).map(e).join(" e ");
function partitaVista(id) {
  let m = partita(id); if (!m) return null; if (Cl.asciuga(m)) m = partita(id);
  if (m.stato === "analisi") return U.analisi(id);
  const t = tab(m), [a, b] = t.squadre, s = F.scheda, mia = puoToccare(m);
  const corpo = { riassunto, esplora: esploraVista, punti: puntiVista, numeri: numeriVista }[s] || riassunto;
  return intesta("Partita", "partite", mia ? `<button class="tondo" data-f="altroPartita:${id}" aria-label="Altre azioni">${icona("ruota")}</button>` : "") + `<main>${segnapunti(m, t, gio, { link: false, gran: true, extra: m.stato !== "pubblicata" ? `<span class="et oro">Da pubblicare</span>` : "" })}
  ${m.stato !== "pubblicata" && mia && t.passi.length ? `${biglietto({ tono: "corallo", ic: dub(m) ? "aiuto" : "stella", sopra: dub(m) ? "Per confermare il risultato" : "Visibile solo a te", titolo: dub(m) ? (dub(m) === 1 ? "1 domanda" : `${dub(m)} domande`) : "Partita da pubblicare", va: `domande-${id}`, tasto: dub(m) ? "Rispondi" : "Pubblica", derive: ["palla", "stella", "rete"] })}` : ""}
  ${t.passi.length ? `<div class="segm di4" role="tablist">${[["riassunto", "Riassunto"], ["esplora", "Esplora"], ["numeri", "Numeri"], ["punti", "Punti"]].map(([k, x]) => `<button role="tab" aria-selected="${s === k}" class="${s === k ? "on" : ""}" data-f="scheda:${k}">${x}</button>`).join("")}</div>${corpo(m, t, a, b)}` : `<div class="carta vuoto"><p>Nessun punto registrato</p>${mia ? `<a class="bt v" href="#mano-${id}">${icona("mano")}Segna i punti</a>` : ""}</div>`}</main>`;
}
const D3 = (m, t) => { const x = Ex.prepara(m, t, mappaDi(m, t), gio, m.giocatori.indexOf(S.mio.io)); x.coppie = ["A", "B"].map((c) => nomiDi(m, c).join(" e ")); return x; };
// La partita in due parole: com'e' andata, chi ha giocato meglio, quattro cose da sapere
function riassunto(m, t, a, b) {
  const g = t.mvp, r = t.giocatori[g], i = m.giocatori.indexOf(S.mio.io), c = i < 0 ? t.vinta || "A" : i < 2 ? "A" : "B", x = c === "A" ? a : b, D = D3(m, t), mp = D.tutta, chi = i >= 0 ? i : null, z = chi != null && mp?.z[chi], tz = z ? z.reduce((p, q) => p + q, 0) : 0, voi = i >= 0;
  const fatti = [x.gameServizio ? ["fulmine", `${x.gameTenuti} ${x.gameTenuti === 1 ? "turno" : "turni"} di servizio su ${x.gameServizio}`, voi ? "Game vinti con il vostro servizio" : "Game vinti con il loro servizio"] : null, ["break", x.break / 2 === 1 ? "1 break" : `${x.break / 2} break`, "Game vinti in risposta"], tz >= 8 ? ["rete", `${Math.round((100 * z[0]) / tz)}% del tempo a rete`, "La tua posizione in campo"] : null, a.scambi ? ["orologio", `${Math.round(a.lungo)} secondi`, "Scambio più lungo"] : null].filter(Boolean);
  return `<div class="due"><div class="col">${Ex.andata(t.passi, i < 0 ? D.coppie.map(e) : i < 2 ? ["Voi", "Loro"] : ["Loro", "Voi"], (k) => (k === "A" ? [0, 1] : [2, 3]).map((q) => avatar(gio(m.giocatori[q]), "pi")).join(""))}
  ${g != null ? `<a class="carta riga mvp-r" href="#profilo-${m.giocatori[g]}">${avatar(gio(m.giocatori[g]), "gr", true)}<span class="f1"><small>MVP</small><b class="d troncata">${e(gio(m.giocatori[g]).nome)}</b><span class="m">${r.vincenti} vincenti, ${r.errori} errori</span></span><b class="n">${num(r.voto, 1)}</b></a>` : puoToccare(m) && m.punti.some((p) => p.v) ? `<button class="carta riga mvp-r porta" data-f="scegliMvp:${m.id}"><i class="bollo o">${icona("stella")}</i><span class="f1"><b>MVP da assegnare</b><small>Indica chi ha chiuso i punti</small></span>${icona("avanti", "p")}</button>` : ""}</div>
  <div class="col"><section class="carta fatti"><h3>In sintesi</h3>${fatti.map(([ic, p, q]) => `<div class="riga"><i class="bollo">${icona(ic)}</i><span class="f1"><b>${p}</b><small>${q}</small></span></div>`).join("")}</section>
  ${Gr.pronta(m) ? `<a class="carta riga porta" href="#grafici-${m.id}"><i class="bollo">${icona("grafico")}</i><span class="f1"><b>Grafici</b><small>Con i consigli sul tuo gioco</small></span>${icona("avanti", "p")}</a>` : ""}<button class="carta riga porta" data-f="scheda:esplora"><i class="bollo">${icona("campo")}</i><span class="f1"><b>Esplora in 3D</b><small>Posizioni e punti sul campo</small></span>${icona("avanti", "p")}</button><button class="carta riga porta" data-f="scheda:numeri"><i class="bollo">${icona("grafico")}</i><span class="f1"><b>Statistiche complete</b><small>Tutti i dati in dettaglio</small></span>${icona("avanti", "p")}</button></div></div>`;
}
const esploraVista = (m, t) => { const D = D3(m, t); return `${D.tutta ? "" : `<div class="carta riga">${icona("info")}<span class="f1"><b>Mappe non disponibili</b><small>${videoDi(m).some((v) => v.quando) ? "Nel video il campo non si vede abbastanza bene" : "Servono i dati dell'analisi del video"}</small></span></div>`}${D.tutta?.inc ? `<div class="carta riga">${icona("info")}<span class="f1"><b>Maglie simili</b><small>Dati uniti per ${["A", "B"].filter((c) => D.tutta.inc.includes(c)).map((c) => coppiaNomi(m, c)).join(", ")}</small></span></div>` : ""}${Ex.carta(D)}`; };
const numeriVista = (m, t) => numeriPartita(m, t, D3(m, t));
// I punti, un game per riquadro. L'app li ha gia' contati tutti: rivederli per dire chi ha chiuso e' in piu', quindi gli scambi stanno dietro "Rivedi"
const PV = new Set();
function puntiVista(m, t) {
  const mia = puoToccare(m), giochi = []; t.passi.forEach((p, i) => { if (!i || t.passi[i - 1].evento.game) giochi.push([]); giochi.at(-1).push(p); });
  const come = (p) => { const c = p.chi != null ? e(gio(m.giocatori[p.chi]).nome) : "", k = p.colpo && p.colpo !== "non si vede" ? St.NOME_COLPO[p.colpo].toLowerCase() : ""; return p.come === "errore" && p.colpo === "servizio" ? `Doppio fallo${c ? ` di ${c}` : ""}` : p.come === "vincente" ? `Vincente${c ? ` di ${c}` : ""}${k ? `, ${k}` : ""}` : p.come === "errore" ? `Errore${c ? ` di ${c}` : ""}${k ? `, ${k}` : ""}` : p.evento.set ? "Punto del set" : p.evento.game ? "Punto del game" : ""; };
  const qui = m.giocatori.indexOf(S.mio.io), mieiQui = qui < 0 ? null : qui < 2 ? "A" : "B", dura = (p) => Math.max(1, Math.round(p.fine - p.t)), T = mia ? "button" : "div", tocca = (p) => (mia ? `data-f="punto:${m.id}:${m.punti.findIndex((x) => x.t === p.t)}"` : "");
  const riga = (p, n) => p.stima ? `<${T} class="pt solo" ${tocca(p)}><span class="np-t">${n + 1}</span><span>${p.aggiunto ? "Fuori dall'inquadratura" : `Scambio di ${dura(p)} ${dura(p) === 1 ? "secondo" : "secondi"}`}</span>${mia ? icona("avanti", "p") : ""}</${T}>`
    : `<${T} class="pt ${p.vince === "B" ? "b" : ""}" ${tocca(p)}><span class="lato"></span><span><span class="riga pt-t"><b class="troncata">${coppiaNomi(m, p.vince)}</b>${p.dubbio ? `<span class="et oro">Dubbio</span>` : ""}${p.pallaBreak && p.vince !== p.serve ? `<span class="et cam">Break</span>` : ""}</span><span class="m troncata" style="display:block">${come(p) || `Scambio di ${dura(p)} ${dura(p) === 1 ? "secondo" : "secondi"}`}</span></span><span class="n">${p.evento.game ? `${p.dopo.set.length > p.set - 1 && p.evento.set ? p.dopo.set.at(-1).slice(0, 2).join("-") : p.dopo.game.join("-")}` : e(U.chiama(m, { chiamata: chiamaBreve(p.dopo) }))}</span></${T}>`;
  const h = giochi.map((G, k) => {
    const p = G[0], u = G.at(-1), v = u.evento.game, altra = v === "A" ? "B" : "A", n = (c) => G.filter((x) => x.vince === c).length, ap = !t.stimati || PV.has(`${m.id}${k}`), detti = G.map((x, i) => [x, i]).filter(([x]) => !x.stima && x.chi != null), lungo = Math.max(...G.map(dura));
    return `<section class="carta gioco"><div class="giochi"><span><h3>${p.tb ? "Tie-break" : `Game ${p.game[0] + p.game[1] + 1}`}${t.stato.set.length > 1 || p.set > 1 ? `, set ${p.set}` : ""}</h3>${p.tb ? "" : `<span class="m">${p.battitore != null ? `Al servizio ${e(gio(m.giocatori[p.battitore]).nome)}` : mieiQui ? (p.serve === mieiQui ? "Al servizio voi" : "Al servizio loro") : ""}</span>`}</span>${v ? `<span class="gv ${v.toLowerCase()}">${U.coppiaVolti(m, v)}<b class="n">${n(v)}-${n(altra)}</b></span>` : ""}</div>${ap ? G.map(riga).join("") : detti.map(([x, i]) => riga(x, i)).join("")}${t.stimati ? `<div class="riga tra gioco-p"><span class="m">${ap ? "Tocca uno scambio per rivederlo" : `${G.length} scambi, il più lungo ${lungo} s`}</span><button class="chip" data-f="apriGioco:${m.id}${k}" aria-expanded="${ap}">${ap ? "Chiudi" : mia ? "Rivedi" : "Vedi"}</button></div>` : ""}</section>`;
  }).join("");
  return `${t.stimati ? `<div class="carta riga"><i class="bollo" style="--sf:var(--ok2);--ink:var(--ok)">${icona("ok")}</i><span class="f1"><b>${t.passi.length} scambi riconosciuti</b><small>${mia ? "Puoi rivederli e correggerli" : "Divisi per game"}</small></span></div>` : mia ? `<p class="m">Tocca un punto per rivederlo o correggerlo</p>` : ""}${h}${mia ? bt("Aggiungi punto", `nuovoPunto:${m.id}:${Math.round(m.punti.at(-1).fine + 5)}`, "largo", "piu") : ""}`;
}
import { chiamata } from "./regole.js";
const chiamaBreve = (s) => { const c = chiamata(s); return c.startsWith("Vantaggio") ? "Vantaggio" : c === "Punto de oro" || c === "Star point" ? "40-40" : c; };

// ---------- classifica ----------
function classificaVista() {
  const voce = St.CLASSIFICHE.find((c) => c.id === F.voce), l = St.classifica(car(), F.voce), cop = St.coppie(car());
  // Il podio c'e' sempre, come su PitchEye: chi non ha ancora un numero sale sul gradino vuoto, e se nella lega siete meno di tre il posto resta da prendere
  const altri = S.giocatori.filter((g) => !g.ospite && !l.some((x) => x.id === g.id)).map((g) => ({ id: g.id, v: null })), tre = [...l, ...altri].slice(0, 3), pod = [tre[1], tre[0], tre[2]];
  return intesta("Classifica", null, campana()) + `<main>${chips("voce", St.CLASSIFICHE, F.voce)}${l.length ? `<div class="due"><section class="col">${`<div class="podio">${pod.map((x, i) => { const posto = [2, 1, 3][i]; return x ? `<a href="#profilo-${x.id}">${posto === 1 && x.v != null ? `<span class="re">${icona("corona")}</span>` : ""}${K.personaggio(gio(x.id).skin, { centro: true })}<span class="gr"><b class="n po">${posto}</b><b class="troncata">${x.id === S.mio.io ? "Tu" : e(gio(x.id).nome)}</b>${x.v != null ? `<b class="n">${voce.testo(x.v)}</b>` : `<small>Nessun dato</small>`}</span></a>` : `<${daSolo() ? "span" : "a href=\"#lega\""} class="libero" aria-label="Posto libero"><span class="pg vuoto-p">?</span><span class="gr"><b class="n po">${posto}</b><small>${daSolo() ? "Libero" : "Invita"}</small></span></${daSolo() ? "span" : "a"}>`; }).join("")}</div>`}<div class="carta" style="padding-block:4px">${l.map((x, i) => rigaGio(gio(x.id), i + 1, voce.testo(x.v), `${car()[x.id].partite.length === 1 ? "1 partita" : `${car()[x.id].partite.length} partite`}`)).join("")}</div><p class="m">${voce.spiega}${voce.stima && l.some((x) => car()[x.id].tot.stime) ? ` ${sti()}` : ""}</p></section>
  <section class="pila"><h2>Coppie</h2><div class="carta" style="padding-block:4px">${cop.map((c) => `<div class="el">${c.ids.map((id) => avatar(gio(id), "pi")).join("")}<span class="f1"><b>${c.ids.map((id) => e(gio(id).nome)).join(" e ")}</b><br><span class="m">${c.v === 1 ? "1 vinta" : `${c.v} vinte`} su ${c.p}</span></span><b class="n" style="font-size:20px">${perc(c.v, c.p)}%</b></div>`).join("")}</div></section></div>` : `${St.pubblicate(S.partite).length ? nulla("Classifica non disponibile", "Per questa voce servono più partite pubblicate") : nulla("Classifica vuota", "Si compila con la prima partita pubblicata", puoCaricare() ? `<a class="bt v" href="#carica">${icona("carica")}Carica video</a>` : "")}`}</main>`;
}

// ---------- profilo ----------
// Stessa conformazione di PitchEye: numeri e nome a sinistra, personaggio a destra davanti all'overall, quattro numeri sotto, poi le tre linguette
const PROFILO = [{ id: "panoramica", nome: "Panoramica" }, { id: "numeri", nome: "Numeri" }, { id: "compagni", nome: "Compagni" }];
const blocco = (t, h, info = "") => `<section class="blocco"><h2 class="lab">${t}${info}</h2>${h}</section>`;
function profilo(id) {
  const g = id ? S.giocatori.find((x) => x.id === id) : io(); if (!g) return null;
  const c = car()[g.id], t = c.tot, n = c.partite.length, mio = g.id === S.mio.io, tinta = Mu.tintaDi(g, K.pezzo(K.vestito(g).maglia).d.c), pc = (a, b) => (b ? `${perc(a, b)}%` : "-"), re = !daSolo() && ilMvp()?.id === g.id;
  if (F.profDi !== g.id) { F.profDi = g.id; F.prof = "panoramica"; }
  const pupo = `<span class="para">${K.personaggio(g.skin, { centro: true })}</span>`, su = n ? `${n} ${n === 1 ? "partita" : "partite"}${c.fila > 1 ? ` - ${c.fila} di fila` : ""}` : "Nessuna partita";
  return `<section class="testata" data-holo="${Mu.luminoso(tinta) ? "chiara" : "scura"}" style="--tinta:${tinta}">${Mu.strati}<div class="riga alti">${mio && !id ? "" : `<a class="tondo" href="#classifica" aria-label="Indietro">${icona("indietro")}</a>`}<span class="f1"></span>${mio ? `<a class="tondo" href="#armadietto" aria-label="Armadietto">${icona("gruccia")}</a><button class="tondo" data-f="impostazioni" aria-label="Impostazioni">${icona("ruota")}</button>` : ""}</div>
  <div class="figura-p">${n ? `<a class="ovr" href="#guida" aria-label="Overall ${c.ovr}, come funziona"><small>OVR</small><b class="n">${c.ovr}</b></a>` : ""}${mio ? `<a class="pupo" href="#armadietto" aria-label="Il tuo personaggio">${pupo}</a>` : `<span class="pupo">${pupo}</span>`}</div>
  <div class="chi"><small>${su}</small><h1 style="--ln:${Math.max(1, (g.nome || "").length / 7.2).toFixed(2)}">${e(g.nome)}</h1>${re ? `<span class="mvp-p">${icona("corona", "p")}MVP di ${MESI[new Date().getMonth()]}</span>` : ""}${Bd.anteprima(c, g)}</div>
  <div class="nume4">${[["Voto", n ? num(t.voto / n, 1) : "-"], ["Punti", pc(t.puntiVinti, t.punti)], ["Servizio", pc(t.servitiVinti, t.serviti)], ["Vittorie", pc(t.vinte, n)]].map(([a, b]) => `<span><b class="n">${b}</b>${a}</span>`).join("")}</div></section>
  <main class="prof">${chips("profTab", PROFILO, F.prof)}${{ panoramica: profPanoramica, numeri: profNumeri, compagni: profCompagni }[F.prof](c, g, mio)}</main>`;
}
function profPanoramica(c, g) {
  const n = c.partite.length, l = n > 1 ? St.overallNelTempo(c) : [];
  return `${n ? `${blocco("Attributi", `<div class="carta doti">${St.voci(c.tot).filter((x) => x.v != null).map((x) => `<div><span class="riga tra"><span>${x.nome}</span><b class="n">${x.v}</b></span>${barra(Math.max(4, (100 * (x.v - 55)) / 44), 100, x.nome)}</div>`).join("")}</div>`, `<a href="#guida" aria-label="Come si calcolano">${icona("info", "p")}</a>`)}
  ${blocco("Forma", `<div class="carta forma">${c.partite.slice(-6).map((x) => { const v = x.vinta ? "v" : x.tab.vinta ? "p" : ""; return `<a href="#partita-${x.m.id}" class="${v}" aria-label="${v === "v" ? "Vinta" : v ? "Persa" : "Pari"}">${v === "v" ? "V" : v ? "P" : "="}</a>`; }).join("")}</div>`)}
  ${l.length ? blocco("Andamento", `<section class="carta pila"><div class="riga tra"><h3>Andamento dell'overall</h3><b class="n">${l.at(-1)}</b></div>${linea(l, Math.min(...l) - 1, Math.max(...l) + 1)}</section>`) : ""}` : `<div class="carta vuoto"><p>Nessuna partita pubblicata</p></div>`}${blocco("Badge", Bd.sezione(c, g))}`;
}
function profNumeri(c, g, mio) {
  const t = c.tot, n = c.partite.length; if (!n) return `<div class="carta vuoto"><p>Le statistiche compaiono dopo la prima partita pubblicata</p></div>`;
  const best = Object.entries(t.colpi).filter(([k]) => k !== "non si vede").sort((a, b) => b[1] - a[1])[0], q = (nome, v, sotto = "") => `<div><b class="n">${v}</b><span>${nome}</span>${sotto ? `<small>${sotto}</small>` : ""}</div>`;
  return `${blocco("Partite", `<div class="quadri">${q("Giocate", n)}${q("Vinte", t.vinte)}${q("MVP", t.mvp)}${q("Set vinti", t.setVinti, `su ${t.set}`)}</div>`)}${blocco("Punti", `<div class="quadri">${Pr.quadro("Punti vinti", [t.punti, t.puntiVinti])}${Pr.quadro("Al servizio", [t.serviti, t.servitiVinti])}${Pr.quadro("In risposta", [t.risposti, t.rispostiVinti])}${Pr.quadro("Turni tenuti", [t.gameServizio, t.gameTenuti])}</div>`)}
  ${t.vincenti + t.errori ? blocco("Colpi", `<div class="quadri">${q("Vincenti", t.vincenti)}${q("Errori", t.errori)}${q("Saldo", (t.vincenti > t.errori ? "+" : "") + (t.vincenti - t.errori))}${best ? q("Colpo migliore", best[1], St.NOME_COLPO[best[0]]) : ""}</div>`) : ""}${mio && !daSolo() ? `<a class="carta riga porta" href="#progressi"><i class="bollo">${icona("grafico")}</i><span class="f1"><b>I tuoi progressi</b><small>Andamento, errori e mappe</small></span>${icona("avanti", "p")}</a>` : ""}`;
}
function profCompagni(c) {
  const riga = ([id, x]) => `<a class="el" href="#profilo-${id}">${avatar(gio(id))}<span class="f1"><b>${e(gio(id).nome)}</b><small>${x.p} ${x.p === 1 ? "partita" : "partite"}</small></span><span style="text-align:right"><b class="n" style="font-size:19px">${perc(x.v, x.p)}%</b><small>${x.v === 1 ? "1 vinta" : `${x.v} vinte`}</small></span></a>`, ordina = (o) => Object.entries(o || {}).filter(([id]) => S.giocatori.some((g) => g.id === id)).sort((a, b) => b[1].v / b[1].p - a[1].v / a[1].p || b[1].p - a[1].p), A = ordina(c.coppie), B = ordina(c.contro);
  return A.length || B.length ? `${A.length ? blocco("In coppia con", `<div class="carta" style="padding-block:4px">${A.map(riga).join("")}</div>`) : ""}${B.length ? blocco("Contro", `<div class="carta" style="padding-block:4px">${B.map(riga).join("")}</div>`) : ""}` : `<div class="carta vuoto"><p>Le statistiche con ogni compagno compaiono dopo la prima partita</p></div>`;
}

function regole() {
  return intesta("Regolamento", "home") + `<main><p>Sintesi del regolamento FIP in vigore dal 1 gennaio 2026. I punteggi dell'app seguono queste regole.</p><div class="carta">${campoMisure}<p class="m">Il servizio si esegue da dietro la linea, in diagonale</p></div><div>${REGOLE.map(([t, n, r], i) => `<details class="regola" ${i ? "" : "open"}><summary><span>${t}<br><span class="m" style="font:400 13.5px var(--t)">${n}</span></span>${icona("giu")}</summary><ul>${r.map((x) => `<li>${x}</li>`).join("")}</ul></details>`).join("")}</div><a class="bt largo" href="${FONTE}" target="_blank" rel="noopener">${icona("libro")}Apri il testo ufficiale</a></main>`;
}

// ---------- cornice ----------
const VISTE = { mese: () => { setTimeout(() => { history.replaceState(null, "", "#home"); Me.apri(); }, 0); return home(); }, home, partite, progressi: Pr.progressi, numeri: Pr.numeriMiei, grafici: Gr.grafici, grafico: Gr.grafico, consigli: Gr.consigli, guida: Gu.guida, impostazioni: Im.impostazioni, piano: Pi.piano, privacy: Gu.privacy, termini: Gu.termini, piani: Gu.piani, classifica: classificaVista, profilo, armadietto: Ar.armadietto, stagione: Ps.stagione, organizza: Or.organizza, lega: L.legaVista, regole, carica: U.carica, partita: partitaVista, analisi: U.analisi, domande: U.domande, mano: manoVista, registra: Rg.registra, precisi: Cl.precisi };
function manoVista(id) { const m = partita(id); return m && intesta("Segna i punti", `partita-${id}`, bt("Avanti", `vaiDomande:${id}`, "s v")) + `<main>${M.vista(`partita:${id}`, U.chiedivideo(id, "Apri video"))}</main>`; }
const NAVI = [["home", "Home", "casa"], ["partite", "Partite", "lista"], ["carica", "Carica", "piu"], ["classifica", "Classifica", "coppa"], ["profilo", "Profilo", "tu"]], NAV_SOLO = NAVI.map((x) => (x[0] === "classifica" ? ["progressi", "Progressi", "grafico"] : x));
const nav = () => (daSolo() ? NAV_SOLO : NAVI);
const SOTTO = { impostazioni: "profilo", piano: "profilo", guida: "profilo", privacy: "profilo", termini: "profilo", piani: "profilo", partita: "partite", analisi: "partite", domande: "partite", mano: "partite", armadietto: "profilo", stagione: "home", organizza: "home", regole: "home", lega: "home" };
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
function provaPasso() { let n = 0, t0 = 0; const f = (t) => { if (document.hidden) return; t0 ||= t; if (t - t0 < 1500) { n++; return requestAnimationFrame(f); } if (n < 1.5 * 24 && !Im.animazioni()) { if (provaPasso.gia) document.documentElement.classList.add("lento"); else { provaPasso.gia = true; n = t0 = 0; setTimeout(() => requestAnimationFrame(f), 5000); } } }; setTimeout(() => requestAnimationFrame(f), 4000); }
// i numeri grandi salgono da zero quando si entra
function contaSu() {
  if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
  for (const x of document.querySelectorAll("[data-conta]")) { const v = Number(x.dataset.conta), t0 = performance.now(); if (!(v > 1)) continue; const su = (t) => { if (!x.isConnected) return; const k = Math.min(1, (t - t0) / 650); x.textContent = Math.round(v * (1 - (1 - k) ** 3)); if (k < 1) requestAnimationFrame(su); }; x.textContent = 0; requestAnimationFrame(su); }
}
function disegna() {
  decisi();
  const [v, ...r] = dove().split("-"), id = r.join("-") || undefined, stessa = ultima === dove(), y = scrollY;
  const pezzi = (h, nudo, att) => { $("app").className = nudo ? "nudo" : ""; const aperti = [...document.querySelectorAll("#app input[type=file][data-c]")].filter((x) => !x.files.length); $("app").innerHTML = h; for (const x of aperti) { const n = $(x.id); if (n && n.dataset.c === x.dataset.c) n.replaceWith(x); } menu(nudo ? null : att); scrollTo(0, stessa ? y : 0); ultima = dove(); U.dopo(); Cl.dopo(); M.attacca(); Ex.dopo(); Gr.dopo(); K.disegnaPigri(); attaccaMonete(); stringi(); barraScura(buio() || dove() === "negozio"); guardaDecori(); if (!stessa) contaSu(); };
  S.store?.guarda?.(v === "gestionale" && S.store.capo === true);
  if (v === "gestionale") { document.title = "PitchEye Padel, gestionale"; return pezzi(Ge.gestionale(id), true); }
  const [cod, lui] = v === "unisciti" ? (id || "").split("-") : [], inv = cod ? legaDaCodice(cod) : null, l = lega();
  if (v === "unisciti" && !inv && S.store.cerca && cercata !== id) { cercata = id; cercaLega(cod || "").then(disegna, (x) => { nota(x?.message || "Codice non valido"); disegna(); }); return pezzi(`<main style="padding-top:38vh;justify-items:center"><div class="rimb"></div><p class="m">Ricerca della lega...</p></main>`); }
  if (inv && (inv.id !== l?.id || !io())) return pezzi(L.chisei(inv, lui));
  if (!l) { raccontate(); return pezzi(L.benvenuto(), true); }
  if (!io()) return pezzi(L.chisei(l));
  if (v === "negozio") return pezzi(N.negozio(), true);
  const f = VISTE[v] || home;
  let h; try { h = f(id); } catch (x) { console.error(x); h = null; }
  h ??= intesta("Pagina non trovata", "home") + `<main><div class="carta vuoto"><p>Questa pagina non è più disponibile</p><a class="bt v" href="#home">Torna alla home</a></div></main>`;
  const att = ["progressi", "numeri", "grafici", "grafico", "consigli"].includes(v) ? (daSolo() ? "progressi" : "profilo") : v === "classifica" && daSolo() ? "progressi" : SOTTO[v] || (VISTE[v] ? v : "home"), pil = U.pillola();
  if (v === "armadietto" || (v === "carica" && U.pieno()) || (v === "precisi" && h.startsWith(`<div class="cl`))) return pezzi(h, false, null);
  pezzi(`<div id="pil" style="display:flex;justify-content:center;padding:${pil ? "8px 16px 0" : "0"}">${pil}</div>` + avvertenza() + h, false, att);
  if (v === "stagione") Ps.dopo();
  Mu.attacca(document.querySelector("[data-holo]"));
  const n = daLeggere(); document.title = (n ? `(${n}) ` : "") + "PitchEye Padel";
}
const avvertenza = () => (S.store?.modo === "locale" ? `<p class="m" style="padding:10px 16px 0">Dati salvati solo su questo dispositivo</p>` : S.scollegato ? `<p class="et oro" style="margin:8px 16px 0">${icona("attento", "p")}Nessuna connessione. Le modifiche si salvano al ritorno della rete</p>` : S.lento ? `<p class="m" style="padding:10px 16px 0">Aggiornamento in corso. I dati potrebbero non essere recenti</p>` : "");
let ritorno = null;
// Nessuna scritta va a capo: se non ci sta si rimpicciolisce, e solo alla fine si taglia coi puntini
// Tutti gli elementi con le scritte. I disegni si saltano: sono nove decimi della pagina, e misurarli rallentava ogni cambio di scheda
function senzaDisegni(r) { const l = [], giu = (x) => { for (let y = x?.firstElementChild; y; y = y.nextElementSibling) { if (y.namespaceURI !== "http://www.w3.org/1999/xhtml") continue; l.push(y); if (y.firstElementChild) giu(y); } }; r.forEach(giu); return l; }
function stringi(r = document) {
  const l = []; for (const x of senzaDisegni(r === document ? [$("app"), $("sopra"), ...document.querySelectorAll(".ms")] : [r])) if (x.clientWidth > 8 && x.scrollWidth > x.clientWidth + 1 && !x.closest(".fila,.chips,.pista,.scala,.ms-fondo,.ms-voci,.ms-teste,.ms-pos") && [...x.childNodes].some((n) => (n.nodeType === 3 ? n.data.trim() : n.nodeType === 1 && /^inline$/.test(getComputedStyle(n).display) && n.textContent.trim())) && getComputedStyle(x).whiteSpace === "nowrap") l.push([x, x.clientWidth / x.scrollWidth]);
  const f = []; for (const [x, k] of l) for (const y of [x, ...x.querySelectorAll("*")]) if (!y.closest("svg") && [...y.childNodes].some((n) => n.nodeType === 3 && n.data.trim())) f.push([y, parseFloat(getComputedStyle(y).fontSize), k]);
  for (const [y, d, k] of f) y.style.fontSize = `${Math.max(d * 0.74, Math.min(d, 11.5), d * k * 0.985).toFixed(2)}px`;
  for (const [x] of l) if (x.scrollWidth > x.clientWidth + 1) x.classList.add("stretto");
}
// Se la finestra e' gia' aperta si cambia solo quello che c'e' dentro: rifarla da capo la faceva risalire dal basso, e per un attimo si vedeva la schermata sotto
function foglio(h, c = "") {
  const v = $("sopra").firstElementChild, f = v?.className === `velo ${c}` && v.firstElementChild?.classList.contains("foglio") ? v.firstElementChild : null;
  if (f) { const t = (x) => x.querySelector("h1,h2")?.textContent, prima = t(f), y = f.scrollTop; f.innerHTML = h; f.removeAttribute("style"); f.style.animation = "none"; f.scrollTop = prima === t(f) ? y : 0; }
  else { if (!v) { ritorno = document.activeElement; suona("open"); } $("sopra").innerHTML = `<div class="velo ${c}" data-f="velo0"><div class="foglio" role="dialog" aria-modal="true" tabindex="-1">${h}</div></div>`; }
  $("sopra").querySelector(".foglio").focus({ preventScroll: true }); U.attaccaClip(); attaccaMonete(); K.disegnaPigri($("sopra")); stringi($("sopra"));
}
new MutationObserver(() => document.documentElement.classList.toggle("sotto-fermo", !!$("sopra").firstElementChild)).observe($("sopra"), { childList: true });
function chiudi() { if ($("sopra").firstChild) suona("close"); U.chiusoFoglio(); const vola = Ps.chiudendo(); $("sopra").innerHTML = ""; vola?.(); ritorno?.focus?.({ preventScroll: true }); }
let tn; function nota(t) { $("nota").innerHTML = `<div>${e(t)}</div>`; clearTimeout(tn); tn = setTimeout(() => ($("nota").innerHTML = ""), 3200); }
// mentre un'analisi va avanti si aggiorna solo quello che cambia, senza ridisegnare sotto le dita
SVEGLIA.cambia = (tutto) => { const p = $("pil"); if (p) { p.innerHTML = U.pillola(); p.style.padding = p.innerHTML ? "8px 16px 0" : "0"; } const d = dove(); if (d.startsWith("analisi") || (d.startsWith("gestionale") && !d.startsWith("gestionale-verifica") && J.prova && !$("sopra").firstChild && !document.activeElement?.matches("select,input"))) disegna(); else if (tutto && !fermo()) disegna(); };
SVEGLIA.fatto = (id, prova) => { if (prova) nota("Analisi completata"); else { suona("notify"); nota("Analisi completata"); if (dove().startsWith("analisi")) vai(`domande-${id}`); } };
const app = { stringi, disegna, foglio, chiudi, nota, vai, torna, dove, arriva: U.arriva, APK: L.APK, scheda: (x) => { F.scheda = x; } };
N.foglioMoneta(); Gr.foglio();
for (const x of [U, L, M, Ge, Pr, N, Ps, Ex, Gr, Bd, Gu, Im, Pi, Ar, Or, No, Acc, Rg, Cl, Me]) x.collega(app);

const conferma = (t, p, f, et) => foglio(`<h2>${t}</h2><p>${p}</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt(et, f, "r f1", "cestino")}</div>`);
const AZIONI = {
  ...U.azioni, ...L.azioni, ...M.azioni, ...Ge.azioni, ...Pr.azioni, ...N.azioni, ...Ps.azioni, ...Ex.azioni, ...Gr.azioni, ...Bd.azioni, ...Im.azioni, ...Pi.azioni, ...Ar.azioni, ...Or.azioni, ...No.azioni, ...Acc.azioni, ...Rg.azioni, ...Cl.azioni, ...Me.azioni, chiudi, velo0: () => {},
  vaiPunti() { F.scheda = "punti"; }, vaiDomande(id) { vai(partita(id)?.punti.length ? `domande-${id}` : `partita-${id}`); },
  profTab(x) { F.prof = x; disegna(); }, scheda(x) { F.scheda = x; disegna(); }, voce(x) { F.voce = x; disegna(); },
  async ioNome() { const n = $("io-nome").value.trim(); if (!n) return nota("Inserisci il tuo nome"); await salvaGiocatore({ ...io(), nome: n }); chiudi(); disegna(); nota("Nome salvato"); },
  apriGioco(k) { PV.has(k) ? PV.delete(k) : PV.add(k); disegna(); },
  async avvisi(x) {
    const letti = x ? AV.letti : (AV.letti = S.mio.letti || 0), l = avvisiInsieme(letti), nuovi = l.filter((y) => y.nuovo), prima = l.filter((y) => !y.nuovo), pochi = x === "tutti" || prima.length <= 6 ? prima : prima.slice(0, 5);
    const riga = ({ a, altri, nuovo }) => { const m = a.tipo === "medaglia" && altri.length, t = [a, ...altri].map((y) => y.testi?.[S.mio.io] || y.testo || "").filter(Boolean); return `<a class="el avv ${nuovo ? "" : "letto"}" href="#${e(a.va || "home")}" data-f="chiudi+"><span class="av" style="display:grid;place-items:center;color:#fff">${icona({ partita: "palla", medaglia: "medaglia", uscita: "calendario", analisi: "film", lega: "gente" }[a.tipo])}</span><span class="f1"><span class="riga tra"><b class="troncata">${m ? "Pass e badge" : e(a.titolo)}</b><span class="m">${fa(a.quando)}</span></span><small class="troncata" style="display:block">${e(a.tipo === "medaglia" ? pochi2(t) : t[0] || "")}</small></span></a>`; };
    foglio(`<div class="riga tra"><h2>Notifiche</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${nuovi.length ? `<section><h3 class="lab">Nuove</h3>${nuovi.map(riga).join("")}</section>` : ""}${pochi.length ? `<section>${nuovi.length ? `<h3 class="lab">Precedenti</h3>` : ""}${pochi.map(riga).join("")}</section>` : ""}${pochi.length < prima.length ? bt(`Mostra altre ${prima.length - pochi.length}`, "avvisi:tutti", "largo") : ""}${l.length ? "" : nulla("Nessuna notifica", "Qui compaiono partite, badge e proposte di gioco", "", io()?.skin)}`);
    if (!x) { await salvaMio({ letti: Date.now() }); disegna(); }
  },
  altroPartita(id) { const m = partita(id), n = videoDi(m).length; foglio(`<h2>Partita</h2><div>${n && n < 3 && (!tab(m).stato.vinta || m.corta) ? `<button class="el" data-f="chiudiSet:${id}">${icona("piu")}<span class="f1"><b>Aggiungi set</b><br><span class="m">Con il video del set successivo</span></span></button>` : ""}<a class="el" href="#mano-${id}" data-f="chiudi+">${icona("mano")}<span class="f1"><b>Segna altri punti</b><br><span class="m">Dal video della partita</span></span></a>${m.punti.some((p) => p.serve) ? `<button class="el" data-f="rifai:${id}">${icona("coppa")}<span class="f1"><b>Correggi i game</b><small>Indica chi li ha vinti</small></span></button>${m.singolo ? "" : `<button class="el" data-f="chiBatte:${id}">${icona("fulmine")}<span class="f1"><b>Ordine di servizio</b><small>Per le statistiche al servizio</small></span></button>`}` : ""}<button class="el" data-f="regolePartita:${id}">${icona("bilancia")}<span class="f1"><b>Modifica regole</b><small>40 pari, set e tie-break</small></span></button>${admin() && !daSolo() ? L.ospitiDi(m).map(L.rigaOspite).join("") : ""}${m.stato === "pubblicata" ? `<button class="el" data-f="ritira:${id}">${icona("annulla")}<span class="f1"><b>Ritira</b><br><span class="m">Non sarà più visibile alla lega</span></span></button>` : ""}<button class="el" style="color:var(--no)" data-f="elimina:${id}">${icona("cestino")}<b class="f1">Elimina partita</b></button></div>`); },
  chiudiSet(id) { chiudi(); return U.azioni.aggiungiSet(id); },
  regolePartita(id) { const m = partita(id); foglio(`<div class="riga tra"><h2>Regole della partita</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${L.sceglieRegole(`rp:${id}`, m.regole)}<p class="m">Se modifichi le regole, il punteggio viene ricalcolato</p>`); },
  async rp(a) { const i = a.indexOf(":"), id = a.slice(0, i), m = structuredClone(partita(id)), y = document.querySelector(".foglio").scrollTop; m.regole = L.cambiaRegola(m.regole, a.slice(i + 1)); await rigiudica(m); AZIONI.regolePartita(id); document.querySelector(".foglio").scrollTop = y; disegna(); },
  async ritira(id) { const m = structuredClone(partita(id)); m.stato = "domande"; await salvaPartita(m); chiudi(); disegna(); nota("Partita ritirata"); },
  elimina(id) { conferma("Eliminare la partita?", "Punti e statistiche vengono eliminati per tutti i giocatori. L'operazione non si può annullare.", `eliminaSi:${id}`, "Elimina"); },
  async eliminaSi(id) { if (J.id === id) { J.ctl?.abort(); J.id = null; J.errore = null; } chiudi(); vai("partite"); void SC.butta(id); await togli("partite", id); for (const x of S.tutti.letture.filter((l) => l.partita === id)) await togli("letture", x.id); if (S.tutti.verifiche.some((v) => v.id === id)) await togli("verifiche", id); disegna(); nota("Partita eliminata"); },
  aggiornaOra() { nota("Aggiornamento in corso..."); setTimeout(() => NUOVA.subito?.(), 250); }, novitaViste() { raccontate(); disegna(); },
  guarda(id) { Ar.vaiA(K.pezzo(id).parte); vai("armadietto"); },
};

Ru.attacca();
const inCorso = new Set(), PESANTI = new Set(["gmFatto", "psFine", "psAvanti", "psNo", "psQuanti", "setFinito", "setNo", "setBoh", "vince", "ePunto", "nonFinito", "togliPunto", "unisciDopo", "pubblica", "avvia", "riprendi", "loStesso", "cgAvanti", "rp", "batte", "passTutti", "prendiPremio", "creaLegaSi", "entraCodiceSi", "creaSoloSi"]);
document.addEventListener("click", async (ev) => {
  const el = ev.target.closest("[data-f]"); if (!el || el.disabled) return;
  if (el.dataset.f === "velo0") { if (ev.target === el) chiudi(); return; }
  if (el.dataset.f === "chiudi+") return chiudi();
  if (el.matches(".grande,.g,.v,nav a,.sc,.tipo")) tocco();
  const i = el.dataset.f.indexOf(":"), f = i < 0 ? el.dataset.f : el.dataset.f.slice(0, i), a = i < 0 ? "" : el.dataset.f.slice(i + 1);
  // Finche' un'azione non ha finito, un secondo tocco sullo stesso pulsante non la ripete
  const k = el.dataset.f; if (inCorso.has(k)) return;
  // Il tasto risponde subito: la rotella si vede prima che il lavoro cominci, non dopo. Quelli che aprono qualcosa del telefono devono partire nel tocco stesso
  const pesa = PESANTI.has(f); if (pesa) { inCorso.add(k); el.setAttribute("aria-busy", "true"); await new Promise((ok) => requestAnimationFrame(() => setTimeout(ok))); }
  try { const p = AZIONI[f]?.(a, el, ev); if (p?.then) { inCorso.add(k); el.setAttribute("aria-busy", "true"); await p; } } catch (x) { console.error(x); nota(S.store.modo === "server" && x?.message && x?.code ? x.message : x?.code === "quota_exceeded" ? "Spazio esaurito. Elimina una partita e riprova" : x?.code ? "Salvataggio non riuscito. Controlla la connessione e riprova" : "Operazione non riuscita. Riprova"); } finally { inCorso.delete(k); if (el.isConnected) el.removeAttribute("aria-busy"); }
});
const alCambio = (el) => { const d = el.dataset?.c; if (!d) return; const i = d.indexOf(":"); [U, Ge, Gr, Rg].map((x) => x.cambi[i < 0 ? d : d.slice(0, i)]).find(Boolean)?.(i < 0 ? "" : d.slice(i + 1), el); };
// i campi di ricerca: si aggiorna la lista mentre si scrive, senza ridisegnare il campo
let cercaT; document.addEventListener("input", (ev) => { const k = ev.target.dataset?.i; if (!k) return; clearTimeout(cercaT); cercaT = setTimeout(() => Ge.cambi[k]?.("", ev.target), ev.target.dataset.subito ? 0 : 140); });
for (const t of ["input", "change"]) document.addEventListener(t, (ev) => { if ((t === "input") === (ev.target.type === "range")) alCambio(ev.target); });
// se la pagina si ridisegna mentre si sceglie il video, la scelta non deve andare persa
let inPrestito = null;
// Tornando dalla galleria il telefono ci mette qualche secondo a passare un video grande: intanto lo si dice
document.addEventListener("click", (ev) => {
  const x = ev.target; if (!x.matches?.("input[type=file][data-c]")) return; let via = false, t; const video = x.accept.startsWith("video"), dal = Date.now();
  // il campo resta in mano nostra finche' il telefono non risponde, anche se intanto la pagina si ridisegna. Lo schermo resta acceso: se si spegne, l'iPhone smette di preparare il video
  inPrestito = x; if (video) { segnaVideo("scelgo"); acceso(true); }
  const finito = () => { if (via) return; via = true; clearTimeout(t); document.removeEventListener("visibilitychange", torna); removeEventListener("focus", torna); basta(); }, torna = () => { if (via || document.hidden || $("prende")) return; clearTimeout(t); t = setTimeout(() => { if (via) return; attesa("Apertura del video...", iphone() ? "Con i video lunghi può richiedere qualche minuto" : "Può richiedere qualche secondo", finito); setTimeout(finito, iphone() ? 6e5 : 45000); }, 350); };
  document.addEventListener("visibilitychange", torna); addEventListener("focus", torna); x.addEventListener("change", finito, { once: true }); x.addEventListener("cancel", () => { finito(); if (!video) return; const sec = Math.round((Date.now() - dal) / 1000); segnaVideo("vuoto", { sec }); if (!J.attivo) acceso(false); if (iphone() && sec > 25 && !$("sopra").firstChild) foglio(foglioIphone(true)); }, { once: true });
  x.onchange = () => { finito(); if (!x.isConnected) alCambio(x); };
});
const INVIO = { ...L.invio, "nuovo-g": null };
document.addEventListener("keydown", (ev) => {
  if (ev.key === "Escape" && $("sopra").firstChild) return chiudi();
  if (ev.key === "Enter" && INVIO[ev.target.id]) { ev.preventDefault(); return document.querySelector(`[data-f="${INVIO[ev.target.id]}"]`)?.click(); }
  if ((ev.key === "Enter" || ev.key === " ") && ev.target.matches?.("label[tabindex]")) { ev.preventDefault(); return ev.target.click(); }
  if (!$("sopra").firstChild && M.tasto(ev)) ev.preventDefault();
});
addEventListener("hashchange", () => {
  segnaPasso();
  if (Rg.aperta() && dove() !== "registra" && dove() !== "carica") { history.pushState(null, "", "#registra"); return void Rg.indietro(); }
  const va = dove(); if (ultima === "armadietto" && va !== "armadietto") { if (Ar.sporco()) { history.pushState(null, "", "#armadietto"); return Ar.chiediUscita(va); } Ar.azzera(true); }
  if (!dove().startsWith("precisi")) Cl.viaClip(); chiudi(); disegna();
});

// quando i dati cambiano si ridisegna, ma non sotto le dita di chi sta scrivendo o guardando un video
const fermo = () => ["carica", "domande", "mano", "registra", "precisi"].includes(dove().split("-")[0]) || Rg.aperta() || dove().startsWith("gestionale-verifica") || $("sopra").firstChild || Me.aperto() || document.activeElement?.matches("input,select,textarea");
(async () => {
  if (Acc.perApp()) { document.documentElement.removeAttribute("data-apre"); $("app").innerHTML = Acc.perApp(); return; }
  await pronto; applicaTema(); riprendiSuoni(); riprendiVibra(); vibraApertura(); Im.applicaAnimazioni();
  const s = (S.store = await apri());
  S.mio = await s.mio();
  // L'accesso puo' cambiare da un'altra parte (un codice, un aiuto dal gestionale): la lega giusta arriva da sola, senza riaprire
  let altrove = ""; const accesso = async () => { const m = await s.mio(), k = m?.lega && S.mio.lega && m.lega !== S.mio.lega ? `${m.lega}/${m.io}` : ""; if (!k || k !== altrove) { altrove = k; return; } if (!fermo()) { altrove = ""; S.mio = m; await s.rinfresca?.().catch(() => {}); cambiato(); disegna(); } };
  s.linea = (si) => { if (si && s.modo === "server") accesso().catch(() => {}); if (S.scollegato === !si) return; S.scollegato = !si; if (!fermo()) disegna(); };
  s.rifiuto = (x) => nota(x?.message || "Salvataggio non riuscito. Riprova");
  let pronte = 0, vistiAl = Date.now();
  await new Promise((ok) => {
    setTimeout(ok, 10500);
    for (const c of COLL) s.ascolta(c, (d) => {
      if (c === "partite" && J.attivo && !J.prova) d = d.map((m) => (m.id === J.id ? partita(m.id) || m : m));
      if (c === "leghe") d = d.map((l) => (l.tipo === "solo" && l.nome !== "Single player" ? { ...l, nome: "Single player" } : l)); // i primi si chiamavano "Da solo"
      arriva(c, d); S.lento = false;
      if (c === "avvisi" && S.arrivati.avvisi) { const n = mieiAvvisi()[0]; if (n && n.quando > vistiAl) { vistiAl = n.quando; if (n.da !== S.mio.io) nota(n.testi?.[S.mio.io] || n.titolo); } }
      if (!S.arrivati[c]) { S.arrivati[c] = true; if (++pronte === COLL.length) ok(); } else if (!fermo()) disegna();
    }, () => { S.lento = true; ok(); if (!fermo()) disegna(); });
  });
  disegna(); Me.esce(() => dove() === "home" && !$("sopra").firstChild && !document.querySelector(".ben,.gest")); setTimeout(Rg.rimetti, 1200); setTimeout(raccontaRimasto, 6000);
  if (Acc.ritorno) await Acc.finisci().catch(() => {}); ascoltaLink(Acc.daLink);
  // Le pagine nuove si caricano subito dopo l'apertura, quando l'app va sullo sfondo o se tiri giu', mai sotto le dita
  tastoIndietro(() => { if (Ru.chiudi() || Me.chiudi()) return true; if (!$("sopra").firstChild) return Rg.indietro(); chiudi(); return true; }, () => dove() === "home");
  let dito = 0; addEventListener("pointerdown", () => (dito = Date.now()), { passive: true, capture: true }); addEventListener("scroll", () => (dito = Date.now()), { passive: true });
  setTimeout(() => scalda(() => !J.attivo && !document.hidden && Date.now() - dito > 700), 1800);
  let guardato = 0; const calmo = () => !J.attivo && !fermo() && (document.hidden || performance.now() < 7000);
  const cerca = (subito) => { if (!subito && Date.now() - guardato < 9e5) return; guardato = Date.now(); return aggiorna(subito ? () => !J.attivo : calmo, () => { if (dove() === "home" && !fermo()) disegna(); }).then(() => {}, (x) => console.warn("aggiornamento", x?.message || x)); };
  gesti({
    chiudi,
    vicina(verso) {
      const [v] = dove().split("-"); if (document.querySelector(".ben,.gest")) return null;
      const gruppo = { partita: "scheda:", stagione: "tabStagione:" }[v];
      if (gruppo) { const b = [...document.querySelectorAll(`#app [data-f^="${gruppo}"]`)], k = b.findIndex((x) => x.classList.contains("on") || x.getAttribute("aria-pressed") === "true" || x.getAttribute("aria-selected") === "true"), y = b[k + verso]; if (y) return () => y.click(); if (verso < 0) return () => torna(); return null; }
      const giro = nav().map(([k]) => k).filter((k) => k !== "carica"), k = giro.indexOf(dove());
      if (k >= 0) return giro[k + verso] ? () => vai(giro[k + verso]) : null;
      return verso < 0 && ["profilo", "progressi", "armadietto", "organizza", "lega", "regole", "negozio", "guida", "privacy", "termini", "piani", "numeri", "impostazioni", "piano"].includes(v) ? () => torna() : null;
    },
    tira: () => !["carica", "mano", "domande", "registra", "precisi"].includes(dove().split("-")[0]) && !dove().startsWith("gestionale-verifica"),
    async aggiorna() { try { await S.store.rinfresca?.(); disegna(); } catch (x) { nota(x?.message || "Aggiornamento non riuscito. Riprova"); } await cerca(true); },
  });
  ascolta(); No.rinfresca(); Im.applicaAnimazioni(); provaPasso(); ritira(); setInterval(ritira, 20000); setTimeout(() => { if (Cl.asciugaTutte() && !fermo()) disegna(); }, 900); setTimeout(() => U.riprendiScorta().catch((x) => console.warn("scorta", x)), 6000); document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(ritira, 1500); }); // le analisi lasciate in fila
  await tieniVersione().catch(() => {}); cerca(); document.addEventListener("visibilitychange", () => { if (!document.hidden) cerca(); });
})();
