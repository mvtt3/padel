// Il mio piano: quanti minuti restano, cosa puoi fare e cosa no, e cosa cambia con un altro piano. Tutto qui, scritto in chiaro.
import { S, lega, io, admin, daSolo, scrive, puoCaricare, quota, conf, passDi, videoDi, inizioMese, tab, salvaLega, avvisa, spazi, legaDelDono, partiteSingole } from "./dati.js";
import { conServer } from "./store.js";
import { leggi, scrivi } from "./ricordo.js";
import { minutiDi, PARTITA } from "./ai.js";
import { riparte, chiCarica } from "./lega.js";
import { visto } from "./stat.js";
import { moneta, migliaia, raggi, singole, inArrivo, chiediPartite, comprato, disPartite, euro as prezzoDi } from "./negozio.js";
import { personaggio } from "./skin.js";
import { segno, tipoDi } from "./segni.js";
import { e, bt, icona, intesta } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const SET = PARTITA / 2, euro = (n) => `${String(n).replace(".", ",")} €`;
export const nomePiano = (l = lega()) => (l?.piano === "pro" ? (l.tipo === "solo" ? "Single Pro" : "Lega Pro") : l?.piano === "prova" ? "Prova senza limiti" : "Piano Gratis");
// Quanto ci sta, detto come lo direbbe uno che gioca: set finche' sono pochi, poi partite
export const quantoSono = (min) => { const s = Math.floor(min / SET); return min === PARTITA ? "una partita intera" : s < 1 ? "meno di un set" : s === 1 ? "circa un set" : s < 4 ? `circa ${s} set` : `circa ${Math.floor(min / PARTITA)} partite`; };
// In quante partite sta l'omaggio, detto a parole: 1 partita, 2 partite
export const omaggio = () => { const n = Math.round(conf().omaggio / PARTITA); return { n, t: n === 1 ? "1 partita" : `${n} partite` }; };
const minuti = (n) => (n === 1 ? "1 minuto" : `${migliaia(n)} minuti`);
// Il cerchio che si svuota: pieno vuol dire che hai ancora tutto
const cerchio = (q, t = "") => { const r = 52, c = 2 * Math.PI * r, k = q.limite === Infinity ? 1 : q.limite ? Math.min(1, q.resta / q.limite) : 0; return `<span class="pn-o ${t}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}"/>${k ? `<circle class="v" cx="60" cy="60" r="${r}" stroke-dasharray="${(c * k).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ""}</svg><b class="n">${q.limite === Infinity ? "∞" : migliaia(q.resta)}</b></span>`; };
// Le partite comprate, dette in partite quando tornano e in minuti quando ne e' rimasto un pezzo
const comprate = (min) => (min % PARTITA ? minuti(min) : min === PARTITA ? "1 partita acquistata" : `${min / PARTITA} partite acquistate`);
// La riga nelle impostazioni: si legge gia' da li' quanto resta
export function rigaPiano() {
  const q = quota();
  return `<a class="carta pn-riga" href="#piano">${cerchio(q, "pic")}<span class="f1"><b>${segno(tipoDi(lega()), "pic")}Il tuo piano</b><small>${q.limite === Infinity ? "Analisi senza limiti" : q.resta ? minuti(q.resta) : "Minuti esauriti"}</small></span><span class="et ${lega().piano === "gratis" ? "" : "oro"}">${lega().piano === "gratis" ? "Gratis" : "Pro"}</span>${icona("avanti", "p")}</a>`;
}
// I minuti di partenza: un regalo, una volta sola, e quelli che avanzano restano anche il mese dopo
export const regalo = (sotto = "Una sola volta, circa 3 set") => `<div class="pn-r">${icona("regalo")}<b class="n">${conf().inizio}</b><span><strong>minuti di analisi gratis</strong><small>${sotto}</small></span></div>`;
// La partita da solo che arriva con la Lega Pro: si vede nella lega, e nello spazio da solo quando la stai usando
const dono = () => `<button class="pn-r pn-dono" data-f="spazi">${icona("regalo")}<b class="n">${omaggio().n}</b><span><strong>${omaggio().n === 1 ? "partita" : "partite"} a testa</strong><small>Ogni mese in Single player</small></span>${segno("solo", "gra")}</button>`;
const donoMio = (d) => `<div class="pn-r">${icona("regalo")}<b class="n">${omaggio().n}</b><span><strong>${omaggio().n === 1 ? "partita inclusa" : "partite incluse"}</strong><small class="troncata">Con Lega Pro di ${e(d.nome)}</small></span></div>`;
const nomi = (m) => new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" }).format(m.quando).replace(/^./, (x) => x.toUpperCase());
function usati() {
  const da = inizioMese(), l = S.partite.map((m) => ({ m, n: videoDi(m).filter((v) => v.quando >= da).reduce((n, v) => n + minutiDi(v), 0) })).filter((x) => x.n).sort((a, b) => b.m.quando - a.m.quando);
  return l.length ? `<section class="im-g"><span class="lab">Usati questo mese</span><div class="carta">${l.slice(0, 6).map(({ m, n }) => `<a class="im-r" href="#partita-${m.id}"><span class="f1"><b>${nomi(m)}</b><small>${e(tab(m).risultato ? visto(tab(m).risultato, "A") : "Da completare")}</small></span><b class="n">${n} min</b>${icona("avanti", "p")}</a>`).join("")}</div></section>` : "";
}
// La tabella dei piani: uguale per tutti, con accesa la colonna di chi guarda. quali = le colonne da mostrare, 0 gratis, 1 Single Pro, 2 Lega Pro
const mioPiano = (l = lega()) => (l.piano === "gratis" ? 0 : l.piano === "prova" ? -1 : l.tipo === "solo" ? 1 : 2);
function tabella(quali, acceso, corta) {
  // Solo limiti veri: i minuti li conta il server. Una partita sono 90 minuti, un mese quattro settimane
  const c = conf(), P = [c.gratis, c.proSolo, c.pro], n = (x) => Math.floor(x / PARTITA), ci = (q) => P.map((x) => icona(n(x) >= q ? "ok" : "chiudi", n(x) >= q ? "p si" : "p no"));
  // Il regalo di partenza sta nella colonna del gratis, acceso
  const righe = [...(corta ? [] : [["All'inizio", [c.inizio, c.proSolo, c.pro].map((x, i) => (i ? `${migliaia(x)} min` : `<span class="pn-g">${migliaia(x)} min</span>`))]]), [corta ? "Ogni mese" : "Poi ogni mese", P.map((x, i) => (i ? `${n(x)} partite` : "1 set"))], ...(quali.includes(2) ? [[`${segno("solo", "pic")}Single`, [icona("chiudi", "p no"), icona("chiudi", "p no"), `<span class="pn-g">${omaggio().n} a testa</span>`]]] : []), ...(corta && quali.includes(2) ? [] : [["Partita intera", ci(1)]]), ["1 a settimana", ci(4)], ...(!corta || n(P[acceso]) >= 8 ? [["2 a settimana", ci(8)]] : []), ...(corta ? [] : [["Statistiche", [0, 1, 2].map(() => icona("ok", "p si"))]]), ["Al mese", ["0 €", euro(c.prezzoSolo ?? 9.99), euro(c.prezzo ?? 19.99)]]];
  const mio = mioPiano(), cl = (k) => (k === acceso ? "mio" : ""), riga = (t, v) => `<div role="row"><span role="rowheader">${t}</span>${quali.map((k) => `<b role="cell" class="${cl(k)}">${v[k]}</b>`).join("")}</div>`;
  return `<div class="pn-t c${quali.length}" role="table" aria-label="I piani a confronto"><div role="row" class="ts"><span></span>${quali.map((k) => `<b role="columnheader" class="${cl(k)}">${k === mio ? "<small>Attivo</small>" : ""}${k ? segno(k === 1 ? "solo" : "lega") : ""}${["Gratis", "Single Pro", "Lega Pro"][k]}</b>`).join("")}</div>${righe.map((r) => riga(...r)).join("")}</div>`;
}
// Chi non e' admin non puo' comprare per la lega: o lo chiede all'admin, o si fa fare admin e paga lui per tutti. Si dice chiaro prima, non dopo
// Per quale lega vale: chi e' in due leghe deve saperlo prima di pagare
const valePer = () => (daSolo() ? "" : `<div class="pro-n">${segno("lega", "gra")}<span><b class="troncata">Vale per ${e(lega().nome)}</b><small>Per tutti i giocatori di questa lega</small></span></div>`);
const nonAdminPro = () => (daSolo() || admin() || lega().piano !== "gratis" ? "" : `${valePer()}${bt(`Chiedila a ${chiCarica()}`, "chiediPro", "v g largo", "campana")}${bt("Paga tu l'abbonamento", "pagoIo", "largo")}`);
// La schermata che propone il Pro. finiti = ci si arriva perche' i minuti del mese sono finiti
export function foglioPro(finiti = false) {
  const c = conf(), solo = daSolo(), k = solo ? 1 : 2, n = Math.round((solo ? c.proSolo : c.pro) / PARTITA), posso = lega().piano === "gratis" && admin();
  return `<div class="pro-s"><div class="pro-e ${solo ? "solo" : ""}"><span class="spira"></span><span class="lume"></span>${raggi("gir")}<button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi", "p")}</button>
  <div class="pro-x"><small>${segno(solo ? "solo" : "lega", "pic")}${finiti ? "Minuti esauriti" : solo ? "Single Pro" : "Lega Pro"}</small><b class="n">${n}</b><strong>partite</strong><em>${solo ? "al mese" : "al mese per la lega"}</em></div><span class="pro-p">${personaggio({ ...(io()?.skin || {}), capo: "k-corona" }, { vista: "busto" })}</span></div>
  <div class="pro-c">${finiti && partiteSingole().length ? "" : tabella([0, k], k, true)}${posso ? `${finiti ? "" : valePer()}${bt(`Abbonati a ${euro((solo ? c.prezzoSolo : c.prezzo) ?? (solo ? 9.99 : 19.99))} al mese`, "proSi", "v g largo", "corona")}<p>${finiti ? `Nessun addebito in fase di prova. Rinnovo il ${riparte()}` : solo ? "Nessun addebito in fase di prova" : "Paga chi attiva. Nessun addebito in fase di prova"}</p>` : nonAdminPro()}${finiti && partiteSingole().length ? `<span class="pro-o">Senza abbonamento</span>${singole()}` : ""}${finiti ? bt("Segna i punti a mano", "caricaMano", "largo", "mano") : ""}</div></div>`;
}
// Il video dura piu' di quello che resta: si dice quanto manca, e si compra li'
export const foglioPartite = (dura, resta) => `<div class="pro-s"><div class="pro-c pro-io"><i class="pro-i">${icona("orologio")}</i><h2>Minuti insufficienti</h2><p>Il video dura ${minuti(dura)}, ${resta === 1 ? "1 disponibile" : `${resta} disponibili`}</p>${singole()}${lega().piano === "gratis" ? bt(daSolo() ? "Scopri Single Pro" : "Scopri Lega Pro", "pro", "largo", "corona") : ""}${bt("Segna i punti a mano", "caricaMano", "largo", "mano")}</div></div>`;
export function piano() {
  const l = lega(), q = quota(), g = io(), gratis = l.piano === "gratis", mia = admin(), fine = q.limite !== Infinity && !q.resta;
  return intesta("Il tuo piano", "impostazioni") + `<main class="impo pn"><button class="pn-dove" data-f="spazi">${segno(tipoDi(l))}<b class="troncata">${e(l.nome)}</b>${icona("giu", "p")}</button><section class="pn-e ${fine ? "fine" : ""}"><span class="et ${gratis ? "" : "oro"}">${gratis ? "" : icona("corona", "p")}${nomePiano(l)}</span>${q.inizio ? regalo() : q.dono ? donoMio(q.dono) : ""}${cerchio(q)}<h2>${q.limite === Infinity ? "Analisi senza limiti" : fine ? "Minuti esauriti" : q.resta === 1 ? "Minuto disponibile" : "Minuti disponibili"}</h2><p>${q.limite === Infinity ? "Nessun limite mensile" : fine ? `Rinnovo il ${riparte()}` : quantoSono(q.resta).replace(/^./, (x) => x.toUpperCase())}</p>${q.limite === Infinity ? "" : `<div class="pn-d"><span><small>Usati</small><b class="n">${migliaia(Math.min(q.usati, q.limite))} su ${migliaia(q.limite)}</b></span><span><small>${q.inizio ? "Poi ogni mese" : "Rinnovo"}</small><b class="n">${q.inizio ? minuti(legaDelDono() ? conf().omaggio : conf().gratis) : `Il ${riparte()}`}</b></span></div>`}${q.comprati ? `<div class="pn-c">${icona("video")}<span><b>${comprate(q.comprati)}</b><small>${q.mese ? "Si usano dopo i minuti del mese" : "Senza scadenza"}</small></span></div>` : ""}${gratis && mia && scrive() ? bt(daSolo() ? "Passa a Single Pro" : "Passa a Lega Pro", "pro", "g largo", "corona") : gratis && !mia && !daSolo() && scrive() ? bt("Scopri Lega Pro", "pro", "g largo", "corona") : ""}</section>
  ${daSolo() ? "" : `<p class="m pn-l">${puoCaricare() ? "Minuti condivisi da tutta la lega" : `Le partite della lega le carica ${chiCarica()}`}</p>${l.piano === "pro" ? dono() : ""}`}
  <section class="im-g"><span class="lab">Confronta i piani</span>${q.inizio || l.piano !== "gratis" ? "" : regalo()}<div class="carta">${tabella([0, 1, 2], mioPiano())}<a class="im-r" href="#piani"><i class="q" style="--q:#4f46ff">${icona("libro")}</i><span class="f1"><b>Regole dei piani</b><small>Minuti, rinnovo e disdetta</small></span>${icona("avanti", "p")}</a></div></section>${singole() && (daSolo() || mia) ? `<section class="im-g"><span class="lab">${segno(tipoDi(l), "pic")}Partite singole</span>${singole()}</section>` : ""}${usati()}
  <section class="im-g"><span class="lab">Pass e gettoni</span><div class="carta"><a class="im-r" href="#stagione" data-f="tabStagione:pass"><i class="q" style="--q:#e09b00">${icona("corona")}</i><span class="f1"><b class="sg-t">Pass${segno("solo", "pic")}</b><small>${passDi(g).premium ? "Pass Premium attivo" : "Pass Base"}</small></span>${icona("avanti", "p")}</a><a class="im-r" href="#negozio"><span class="pn-m">${moneta(34)}</span><span class="f1"><b class="sg-t">Gettoni${segno("solo", "pic")}</b><small>Saldo ${migliaia(g.gettoni || 0)}</small></span>${icona("avanti", "p")}</a>${daSolo() ? "" : `<button class="im-r" data-f="spazi">${segno("solo", "gra")}<span class="f1"><b>Single player</b><small>${l.piano === "pro" ? `${omaggio().t} al mese con Lega Pro` : "Minuti separati dalla lega"}</small></span>${icona("avanti", "p")}</button>`}</div></section>
  ${l.piano === "pro" && mia && scrive() ? bt("Passa al piano Gratis", "pianoGratis", "largo") : ""}</main>`;
}
// Una richiesta all'admin, al massimo una al giorno: chi tocca dieci volte non gli riempie il telefono
async function chiedi(cosa, titolo, testo, va) {
  const k = `padel-chiesto-${cosa}-${lega().id}`; if (Date.now() - Number(leggi(k) || 0) < 864e5) { app.chiudi(); return app.nota(`Richiesta già inviata oggi a ${chiCarica()}`); }
  await avvisa({ tipo: "lega", titolo, testo, per: lega().admin, va }); scrivi(k, String(Date.now())); app.chiudi(); app.nota(`Richiesta inviata a ${chiCarica()}`);
}
export const azioni = {
  pro() { if (lega().piano !== "gratis") return app.nota("Abbonamento già attivo"); app.foglio(foglioPro(), "notte-f"); },
  chiediPro() { return chiedi("pro", "Richiesta di Lega Pro", `${io().nome} chiede di attivare Lega Pro, ${Math.round(conf().pro / PARTITA)} partite al mese`, "piano"); },
  async compraPartite(id) {
    const p = partiteSingole().find((x) => x.id === id), l = lega(); if (!p) return; const t = p.n === 1 ? "1 partita" : `${p.n} partite`;
    if (!daSolo() && !admin()) return app.foglio(`<div class="pro-s"><div class="pro-c pro-io"><i class="pro-i">${icona("video")}</i><h2>Riservato all'admin</h2><p>L'admin acquista la partita per tutta la lega</p>${bt(`Chiedila a ${chiCarica()}`, "chiediPartita", "v g largo", "campana")}${bt("Chiudi", "chiudi", "largo")}</div></div>`, "notte-f");
    if (conServer) return inArrivo("Partite singole", `${t} a ${prezzoDi(p.prezzo)}. Acquisto disponibile con l'arrivo sugli store.`);
    chiediPartite(p, t, async () => {
      const q = lega(); await salvaLega({ ...q, extra: (q.extra || 0) + p.min }); app.disegna();
      comprato(p.n === 1 ? "1 partita aggiunta" : `${p.n} partite aggiunte`, "Senza scadenza", disPartite(p.id), bt("Carica una partita", "chiudi+", "v g largo", "video").replace("<button", '<a href="#carica"').replace("</button>", "</a>"));
    });
  },
  chiediPartita() { return chiedi("partita", "Richiesta di una partita singola", `${io().nome} chiede una partita per la lega, ${prezzoDi(conf().prezzo1)}`, "negozio"); },
  pagoIo() { app.foglio(`<div class="pro-s"><div class="pro-c pro-io"><i class="pro-i">${icona("corona")}</i><h2>Serve il ruolo di admin</h2><p>Lega Pro può attivarla solo un admin</p><p>Chi attiva paga per tutta la lega</p>${bt(`Chiedilo a ${chiCarica()}`, "chiediAdmin", "v g largo", "campana")}${bt("Indietro", "pro", "largo")}</div></div>`, "notte-f"); },
  chiediAdmin() { return chiedi("admin", "Richiesta del ruolo di admin", `${io().nome} vuole attivare Lega Pro. Tocca la matita accanto al nome, poi Nomina admin`, "lega"); },
  pianoGratis() { app.foglio(`<h2>Passare al piano Gratis?</h2><p>Il piano Gratis include ${minuti(conf().gratis)} di analisi al mese. Partite e statistiche restano salvate.</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt("Passa a Gratis", "pianoGratisSi", "r f1")}</div>`); },
  async pianoGratisSi() { await salvaLega({ ...lega(), piano: "gratis" }); app.chiudi(); app.disegna(); app.nota("Piano Gratis attivo"); },
};
