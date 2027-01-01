// Il mio piano: quanti minuti restano, cosa puoi fare e cosa no, e cosa cambia con un altro piano. Tutto qui, scritto in chiaro.
import { S, lega, io, admin, daSolo, scrive, puoCaricare, quota, conf, passDi, videoDi, inizioMese, tab, salvaLega } from "./dati.js";
import { minutiDi, PARTITA } from "./ai.js";
import { riparte, chiCarica } from "./lega.js";
import { visto } from "./stat.js";
import { moneta, migliaia } from "./negozio.js";
import { e, bt, icona, intesta } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const SET = PARTITA / 2, euro = (n) => `${String(n).replace(".", ",")} €`;
export const nomePiano = (l = lega()) => (l?.piano === "pro" ? (l.tipo === "solo" ? "Solo Pro" : "Lega Pro") : l?.piano === "prova" ? "Prova senza limiti" : "Piano gratis");
// Quanto ci sta, detto come lo direbbe uno che gioca: set finche' sono pochi, poi partite
export const quantoSono = (min) => { const s = Math.floor(min / SET); return s < 1 ? "meno di un set" : s === 1 ? "circa un set" : s < 4 ? `circa ${s} set` : `circa ${Math.floor(min / PARTITA)} partite`; };
const minuti = (n) => (n === 1 ? "1 minuto" : `${migliaia(n)} minuti`);
// Il cerchio che si svuota: pieno vuol dire che hai ancora tutto
const cerchio = (q, t = "") => { const r = 52, c = 2 * Math.PI * r, k = q.limite === Infinity ? 1 : q.limite ? q.resta / q.limite : 0; return `<span class="pn-o ${t}"><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="${r}"/>${k ? `<circle class="v" cx="60" cy="60" r="${r}" stroke-dasharray="${(c * k).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 60 60)"/>` : ""}</svg><b class="n">${q.limite === Infinity ? "∞" : migliaia(q.resta)}</b></span>`; };
// La riga nelle impostazioni: si legge gia' da li' quanto resta
export function rigaPiano() {
  const q = quota();
  return `<a class="carta pn-riga" href="#piano">${cerchio(q, "pic")}<span class="f1"><b>Il mio piano</b><small>${q.limite === Infinity ? "Video senza limiti" : q.resta ? (q.resta === 1 ? "Resta un minuto" : `Restano ${minuti(q.resta)}`) : `Finiti fino al ${riparte()}`}</small></span><span class="et ${lega().piano === "gratis" ? "" : "oro"}">${lega().piano === "gratis" ? "Gratis" : "Pro"}</span>${icona("avanti", "p")}</a>`;
}
const voce = (si, t, s) => `<li class="${si ? "si" : "no"}"><i>${icona(si ? "ok" : "chiudi")}</i><span><b>${t}</b><small>${s}</small></span></li>`;
// Le due liste. Solo cose vere di adesso, per questa persona e in questo posto
export function cosaPuoi() {
  const l = lega(), q = quota(), c = conf(), solo = daSolo(), carica = puoCaricare(), gratis = l.piano === "gratis", si = [], no = [];
  const pro = solo ? "Solo Pro" : "Lega Pro", tante = Math.round((solo ? c.proSolo : c.pro) / PARTITA);
  if (carica && q.limite === Infinity) si.push(["Caricare i video", "Senza limiti"]);
  else if (carica && q.resta) si.push(["Caricare i video", `Ancora ${minuti(q.resta)}`]);
  else if (carica) no.push(["Caricare altri video", `Minuti finiti, tornano il ${riparte()}`]);
  else no.push(["Caricare i video qui", `In questa lega li carica ${chiCarica()}`]);
  if (carica) si.push(["Segnare i punti a mano", "Quante partite vuoi"], ["Togliere le stime", "Le clip non usano minuti"]);
  si.push(["Vedere tutti i numeri", "Statistiche, mappe e grafici"]);
  if (!solo) si.push(["Invitare gli amici", "Quanti ne vuoi"]);
  si.push(["Sfide, badge e pass base", "Sempre gratis"]);
  if (carica && gratis && q.resta) no.push([q.inizio ? `Andare oltre i ${q.limite} minuti` : "Più di un set al mese", `Con ${pro} sono ${tante} partite`]);
  if (!passDi(io()).premium) no.push(["Premi Premium del pass", "Con il Pass Premium"]);
  return { si, no };
}
const nomi = (m) => new Intl.DateTimeFormat("it-IT", { weekday: "long", day: "numeric", month: "long" }).format(m.quando).replace(/^./, (x) => x.toUpperCase());
function usati() {
  const da = inizioMese(), l = S.partite.map((m) => ({ m, n: videoDi(m).filter((v) => v.quando >= da).reduce((n, v) => n + minutiDi(v), 0) })).filter((x) => x.n).sort((a, b) => b.m.quando - a.m.quando);
  return l.length ? `<section class="im-g"><span class="lab">Usati questo mese</span><div class="carta">${l.slice(0, 6).map(({ m, n }) => `<a class="im-r" href="#partita-${m.id}"><span class="f1"><b>${nomi(m)}</b><small>${e(tab(m).risultato ? visto(tab(m).risultato, "A") : "In lavorazione")}</small></span><b class="n">${n} min</b>${icona("avanti", "p")}</a>`).join("")}</div></section>` : "";
}
// I tre piani uno accanto all'altro. Il tuo e' acceso
function confronto() {
  const c = conf(), l = lega(), mio = l.piano === "gratis" ? 0 : daSolo() ? 1 : 2, part = (n) => Math.round(n / PARTITA), col = (i) => (i === mio && l.piano !== "prova" ? "mio" : "");
  const righe = [["Ogni mese", ["1 set", `${part(c.proSolo)} partite`, `${part(c.pro)} partite`]], ["Minuti", [c.gratis, c.proSolo, c.pro].map(migliaia)], ["Vale per", ["Tutti", "Solo te", "La lega"]], ["Tutti i numeri", ["si", "si", "si"]], ["Al mese", ["0 €", euro(c.prezzoSolo ?? 9.99), euro(c.prezzo ?? 19.99)]]];
  return `<section class="im-g"><span class="lab">I piani a confronto</span><div class="carta pn-t" role="table" aria-label="I piani a confronto"><div role="row" class="ts"><span></span>${["Gratis", "Solo Pro", "Lega Pro"].map((t, i) => `<b role="columnheader" class="${col(i)}">${col(i) ? `<small>Il tuo</small>` : ""}${t}</b>`).join("")}</div>${righe.map(([t, v]) => `<div role="row"><span role="rowheader">${t}</span>${v.map((x, i) => `<b role="cell" class="${col(i)}">${x === "si" ? icona("ok", "p") : x}</b>`).join("")}</div>`).join("")}</div><p class="m">La prima volta, gratis, hai ${minuti(c.inizio)}.</p></section>`;
}
export function piano() {
  const l = lega(), q = quota(), g = io(), gratis = l.piano === "gratis", mia = admin(), { si, no } = cosaPuoi(), fine = q.limite !== Infinity && !q.resta;
  return intesta("Il mio piano", "impostazioni") + `<main class="impo pn"><section class="pn-e ${fine ? "fine" : ""}"><span class="et ${gratis ? "" : "oro"}">${gratis ? "" : icona("corona", "p")}${nomePiano(l)}</span>${cerchio(q)}<h2>${q.limite === Infinity ? "Video senza limiti" : fine ? "Minuti finiti" : q.resta === 1 ? "Minuto rimasto" : "Minuti rimasti"}</h2><p>${q.limite === Infinity ? "Carica quanto vuoi" : fine ? `Tornano il ${riparte()}` : quantoSono(q.resta).replace(/^./, (x) => x.toUpperCase())}</p>${q.limite === Infinity ? "" : `<div class="pn-d"><span><small>Usati</small><b class="n">${migliaia(Math.min(q.usati, q.limite))} su ${migliaia(q.limite)}</b></span><span><small>${q.inizio ? "Poi ogni mese" : "Si riparte"}</small><b class="n">${q.inizio ? minuti(conf().gratis) : `Il ${riparte()}`}</b></span></div>`}${gratis && mia && scrive() ? bt(daSolo() ? "Passa a Solo Pro" : "Passa a Lega Pro", "pro", "g largo", "corona") : ""}</section>
  ${daSolo() ? "" : `<p class="m pn-l">Sono i minuti della lega, valgono per tutti</p>`}
  <div class="pn-due"><section class="im-g"><span class="lab">Cosa puoi fare</span><ul class="carta pn-c">${si.map((x) => voce(true, ...x)).join("")}</ul></section>
  ${no.length ? `<section class="im-g"><span class="lab">Cosa non puoi fare</span><ul class="carta pn-c">${no.map((x) => voce(false, ...x)).join("")}</ul></section>` : ""}</div>
  ${confronto()}${usati()}
  <section class="im-g"><span class="lab">Il resto</span><div class="carta"><a class="im-r" href="#stagione" data-f="tabStagione:pass"><i class="q" style="--q:#e09b00">${icona("corona")}</i><span class="f1"><b>Pass</b><small>${passDi(g).premium ? "Premium attivo" : "Hai quello base"}</small></span>${icona("avanti", "p")}</a><a class="im-r" href="#negozio"><span class="pn-m">${moneta(34)}</span><span class="f1"><b>Gettoni</b><small>Ne hai ${migliaia(g.gettoni || 0)}</small></span>${icona("avanti", "p")}</a>${daSolo() ? "" : `<button class="im-r" data-f="spazi"><i class="q" style="--q:#1597a6">${icona("tu")}</i><span class="f1"><b>Il tuo spazio da solo</b><small>Ha i suoi minuti, a parte</small></span>${icona("avanti", "p")}</button>`}</div></section>
  ${l.piano === "pro" && mia && scrive() ? bt("Torna al piano gratis", "pianoGratis", "largo") : ""}</main>`;
}
export const azioni = {
  pianoGratis() { app.foglio(`<h2>Torni al piano gratis?</h2><p>Avrai ${minuti(conf().gratis)} di video al mese. Partite e numeri restano tutti.</p><div class="riga">${bt("Annulla", "chiudi", "f1")}${bt("Torna gratis", "pianoGratisSi", "r f1")}</div>`); },
  async pianoGratisSi() { await salvaLega({ ...lega(), piano: "gratis" }); app.chiudi(); app.disegna(); app.nota("Sei al piano gratis"); },
};
