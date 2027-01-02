// Le impostazioni, come su PitchEye: il giocatore, l'aspetto, le preferenze, la lega, l'account e le informazioni.
import { S, lega, io, car, capo, daSolo, admin, spazi, salvaGiocatore, salvaMio, cambiaSpazio, esci, eliminaLega, TIPI } from "./dati.js";
import { segno, tipoDi } from "./segni.js";
import { tema, scegliTema, buio } from "./tema.js";
import { suoni, scegliSuoni, suona } from "./suoni.js";
import { leggi, scrivi, togli } from "./ricordo.js";
import { guscio, vibra, scegliVibra, chiedi, barraScura, tocco, daSchermata } from "./telefono.js";
import { rigaVideo } from "./arrivo.js";
import { righe as righeAccesso, legati } from "./accesso.js";
import { personaggio, vestito, pezzo, anteprima } from "./skin.js";
import { strati, COLORI, tintaDi, luminoso } from "./muovi.js";
import { aggiorna } from "./aggiorna.js";
import { vaiA } from "./armadietto.js";
import { riga as rigaNotifiche, spegni as spegniNotifiche, stato as statoNotifiche } from "./notifiche.js"; import { butta as buttaVideo } from "./scorta.js";
import { rigaPiano } from "./piano.js";
import { e, bt, icona, intesta, scelte } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const $ = (id) => document.getElementById(id);
const testa = (t, x = "") => `<div class="riga tra"><h2>${t}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${x}`;
const LATI = [["destra", "Destra"], ["sinistra", "Sinistra"], ["tutti", "Entrambi"]], MANI = [["destra", "Destra"], ["sinistra", "Sinistra"]], nome = (l, k, no = "Scegli") => l.find((x) => x[0] === k)?.[1] || no;
// Animazioni: di suo decide l'app guardando se il telefono fatica. Chi sceglie a mano ha ragione lui
export const animazioni = () => leggi("padel-animazioni");
export function applicaAnimazioni() { const a = animazioni(), c = document.documentElement.classList; c.toggle("ferme", a === "no"); if (a === "si") c.remove("lento"); }
// ogni riga ha il suo colore, cosi' si trova a colpo d'occhio
const QC = { volume: "#3d8bd9", musica: "#d9478f", vibra: "#f0782a", scintille: "#8557ec", campana: "#e5412d", gente: "#1597a6", condividi: "#2e9e5b", scambia: "#3d6af0", telefono: "#1597a6", pannello: "#3a322a", grafico: "#7d9604", bilancia: "#f0782a", scudo: "#2e9e5b", libro: "#3d8bd9", scrivi: "#d9478f" };
const q = (ic) => `<i class="q" ${QC[ic] ? `style="--q:${QC[ic]}"` : ""}>${icona(ic)}</i>`;
const link = (ic, t, s, f, va = "", tono = "") => `<${va ? "a" : "button"} class="im-r ${tono}" ${va ? `href="#${va}"` : ""} ${f ? `data-f="${f}"` : ""}>${ic === "@" ? segno(tipoDi(lega()), "mez") : q(ic)}<span class="f1"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${icona("avanti", "p")}</${va ? "a" : "button"}>`;
const leva = (ic, t, s, f, si) => `<button class="im-r" role="switch" aria-checked="${si}" data-f="${f}">${q(ic)}<span class="f1"><b>${t}</b><small>${s}</small></span><i class="leva" aria-hidden="true"></i></button>`;
const gruppo = (t, r) => `<section class="im-g"><span class="lab">${t}</span><div class="carta">${r.filter(Boolean).join("")}</div></section>`;
const accesi = () => TIPI.filter(([k]) => !S.mio.spenti?.[k]).length;
export function versione() { const v = document.querySelector('meta[name="versione"]')?.content || ""; const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(v); return m ? `${Number(m[3])}/${Number(m[2])}/${m[1]}, ${m[4]}:${m[5]}` : "di prova"; }

export function impostazioni() {
  const g = io(), l = lega(), solo = daSolo(), p = suoni(), an = animazioni() !== "no";
  const v = vestito(g), tinta = tintaDi(g, pezzo(v.maglia).d.c), ovr = car()[g.id]?.ovr, pala = v.pala && pezzo(v.pala), lato = (x) => (g.lato === x || g.lato === "tutti" ? "on" : "");
  // il campo visto dall'alto, con acceso il lato dove gioca
  const campino = `<svg class="im-campo" viewBox="0 0 64 44" aria-hidden="true"><rect class="${lato("sinistra")}" x="3" y="16" width="29" height="25"/><rect class="${lato("destra")}" x="32" y="16" width="29" height="25"/><path d="M3 3H61V41H3ZM3 16H61M32 16V41"/></svg>`;
  const tasto = (c, f, t, val, dis) => `<${f ? "button" : "a"} class="im-b ${c}" ${f ? `data-f="${f}"` : `href="#armadietto"`}><span class="riga tra">${dis}<i class="mt">${icona(f ? "matita" : "avanti", "p")}</i></span><span><small>${t}</small><b>${e(val)}</b></span></${f ? "button" : "a"}>`;
  return intesta("Impostazioni", "profilo") + `<main class="impo"><section class="im-eroe" data-holo="${luminoso(tinta) ? "chiara" : "scura"}" style="--tinta:${tinta}">${strati}${ovr ? `<span class="fantasma n" aria-hidden="true">${ovr}</span>` : ""}<div class="im-t"><small>${ovr ? `Overall ${ovr}` : "La tua carta"}</small><h2 style="--ln:${Math.max(1, (g.nome || "").length / 11).toFixed(2)}">${e(g.nome)}</h2></div><a class="im-p" href="#armadietto" aria-label="Modifica il personaggio"><span class="para">${personaggio(g.skin)}</span></a><div class="im-a"><a class="bt chiaro" href="#armadietto">${icona("maglia")}Armadietto</a>${solo ? "" : `<a class="bt scuro-v" href="#profilo-${g.id}">${icona("tu")}Anteprima</a>`}</div><div class="im-c" role="radiogroup" aria-label="Colore della tua carta">${COLORI.map(([c, n]) => `<button role="radio" aria-checked="${c === tinta}" aria-label="${n}" style="--t:${c}" data-f="imCarta:${c}">${c === tinta ? icona("ok", "p") : ""}</button>`).join("")}</div></section>
  <section class="im-g"><span class="lab">Abbonamento</span>${rigaPiano()}</section>
  <section class="im-g"><span class="lab">Il tuo giocatore</span><div class="im-q">${tasto("blu", "imNome", "Nome", g.nome, `<i class="ds">${icona("tu")}</i>`)}${tasto("verde", "imLato", "Lato del campo", nome(LATI, g.lato), campino)}${tasto("aran", "imMano", "Mano", nome(MANI, g.mano), `<i class="ds ${g.mano === "sinistra" ? "" : "gi"}">${icona("mano")}</i>`)}${tasto("viola", "", "Racchetta", pala ? pala.nome : "Senza", pala ? `<span class="im-pala">${anteprima(pala, v.tinte?.[pala.id])}</span>` : `<i class="ds">${icona("pala")}</i>`).replace('href="#armadietto"', 'href="#armadietto" data-f="imPala"')}</div></section>
  <section class="im-g"><span class="lab">Aspetto</span><div class="im-tema" role="radiogroup" aria-label="Tema">${[["chiaro", "Chiaro"], ["scuro", "Scuro"], ["auto", "Auto"]].map(([k, t]) => `<button role="radio" aria-checked="${tema() === k}" class="${tema() === k ? "on" : ""}" data-f="imTema:${k}"><span class="pv ${k}"><i></i><i></i><i></i></span><b>${t}</b></button>`).join("")}</div></section>
  ${gruppo("Preferenze", [leva("volume", "Suoni", "Al tocco dei pulsanti", "imSuoni:effetti", p.effetti), leva("musica", "Musica", "Musica di sottofondo", "imSuoni:musica", p.musica), leva("vibra", "Vibrazione", "Al tocco e per i premi", "imVibra", vibra()), leva("scintille", "Animazioni", "Movimenti e premi", "imAnima", an), link("campana", "Notifiche", `${accesi()} attive su ${TIPI.length}`, "imAvvisi")])}
  ${gruppo(solo ? "Single player" : "Lega", [link("@", e(l.nome), solo ? "Solo le tue statistiche" : admin() ? "Giocatori, nome e codice" : "Giocatori e codice", "", "lega"), solo ? "" : link("condividi", "Invita giocatori", "Condividi il codice", "copiaInvito"), link("scambia", spazi().length > 1 ? "Cambia lega" : solo ? "Aggiungi una lega" : "Le tue leghe", spazi().length > 1 ? `${spazi().length} disponibili` : solo ? "Crea una lega o entra con un codice" : "Cambia, crea o aggiungi", "spazi"), solo ? "" : link("esci", "Esci dalla lega", "Le statistiche restano", "esciLega", "", "no")])}
  ${gruppo("Account", [righeAccesso(), S.store.cambio ? link("telefono", "Trasferisci su un altro telefono", "Con un codice temporaneo", "cambiaTelefono") : "", capo() ? link("pannello", "Gestionale", "Visibile solo a te", "", "gestionale") : "", link("cestino", "Elimina i miei dati", "Operazione definitiva", "imElimina", "", "no")])}
  ${gruppo("Informazioni", [link("grafico", "Calcolo dei numeri", "Overall, voto e mappe", "", "guida"), link("corona", "Regole dei piani", "Gratis, Single Pro e Lega Pro", "", "piani"), link("bilancia", "Regolamento", "Le regole del padel", "", "regole"), link("scudo", "Privacy", "Dati raccolti e diritti", "", "privacy"), link("libro", "Termini", "Condizioni d'uso", "", "termini"), link("scrivi", "Segnala un problema", "Invia un'email all'assistenza", "imSegnala")])}
  <button class="im-v" data-f="imAggiorna">${icona("cambia", "p")}Versione del ${versione()}</button></main>`;
}
const foglioAvvisi = () => testa("Notifiche") + `<div class="no-t">${rigaNotifiche()}</div><div>${TIPI.map(([k, n]) => `<button class="im-r" role="switch" aria-checked="${!S.mio.spenti?.[k]}" data-f="spegni:${k}"><span class="f1"><b>${n}</b></span><i class="leva" aria-hidden="true"></i></button>`).join("")}</div><p class="m">Le notifiche attive compaiono anche nell'app, sotto la campanella</p>`;
const rimetti = () => { const y = scrollY; app.disegna(); scrollTo(0, y); };
// Si salva appena si tocca, e si vede: chi chiude subito l'app non perde niente
const salvato = (x) => x.then((si) => app.nota(si ? "Preferenza salvata" : "Salvataggio non riuscito su questo telefono"));
export const azioni = {
  impostazioni() { app.chiudi(); app.vai("impostazioni"); },
  async imCarta(c) { const x = salvaGiocatore({ ...io(), carta: c }); tocco(); rimetti(); await x; }, imPala() { app.vai("armadietto"); vaiA("pala"); app.disegna(); },
  imNome() { app.foglio(testa("Il tuo nome", `<input id="io-nome" type="text" maxlength="24" value="${e(io().nome)}" aria-label="Nome">${bt("Salva nome", "ioNome", "v largo")}`)); },
  imLato() { app.foglio(testa("Lato del campo", `<p class="m">Il lato in cui giochi di solito in risposta</p>${scelte("imLatoSi", LATI.map(([id, nome]) => ({ id, nome })), io().lato, "")}`)); }, async imLatoSi(v) { app.chiudi(); const x = salvaGiocatore({ ...io(), lato: v }); rimetti(); await x; },
  imMano() { app.foglio(testa("Mano di gioco", scelte("imManoSi", MANI.map(([id, nome]) => ({ id, nome })), io().mano, "c2"))); }, async imManoSi(v) { app.chiudi(); const x = salvaGiocatore({ ...io(), mano: v }); rimetti(); await x; },
  imTema(t) { const x = scegliTema(t); barraScura(buio()); rimetti(); salvato(x); },
  imSuoni(k) { const x = scegliSuoni(k, !suoni()[k]); rimetti(); salvato(x); }, imVibra() { const x = scegliVibra(!vibra()); if (vibra()) tocco("MEDIUM"); rimetti(); salvato(x); },
  imAnima() { const x = scrivi("padel-animazioni", animazioni() === "no" ? "si" : "no"); applicaAnimazioni(); rimetti(); salvato(x); },
  imAvvisi() { app.foglio(foglioAvvisi()); }, async spegni(k) { await salvaMio({ spenti: { ...S.mio.spenti, [k]: !S.mio.spenti?.[k] } }); app.foglio(foglioAvvisi()); app.disegna(); },
  async imPermesso() { const r = await chiedi("LocalNotifications", "requestPermissions").catch(() => null); app.nota(r?.display === "granted" ? "Notifiche attivate" : "Attivale dalle impostazioni del telefono"); },
  imElimina() { app.foglio(testa("Elimina i miei dati", `<p>Vengono eliminati le partite in Single player, il personaggio, i gettoni e il pass. Nelle leghe le partite restano, senza il tuo nome. L'operazione non si può annullare.</p><label><span class="lab">Scrivi ELIMINA per confermare</span><input id="im-si" type="text" autocapitalize="characters" autocomplete="off" maxlength="10"></label>${bt("Elimina i miei dati", "imEliminaSi", "r largo", "cestino")}`)); },
  // se ne vanno anche le notifiche di questo telefono e le copie dei video che stanno qui
  async imEliminaSi() {
    if ($("im-si").value.trim().toUpperCase() !== "ELIMINA") return app.nota("Scrivi ELIMINA per confermare"); const l = spazi().length ? spazi() : [{ lega: S.mio.lega, io: S.mio.io }];
    if (statoNotifiche() === "accese") await spegniNotifiche().catch(() => {});
    for (const x of [...l]) { if (S.mio.lega !== x.lega) await cambiaSpazio(x); const q = lega(); if (!q) continue; for (const m of S.partite) void buttaVideo(m.id).catch(() => {}); if (q.tipo === "solo" || S.giocatori.length <= 1) { await eliminaLega(q); continue; } const g = io(); if (g) await salvaGiocatore({ ...g, nome: "Ex giocatore", skin: {}, pezzi: [], riscattati: [], gettoni: 0, vetrina: [], lato: null, mano: null }); await esci(); }
    if (legati().length) await S.store.scollega?.().catch(() => {});
    for (const k of ["padel-animazioni", "padel-suoni", "padel-vibra", "padel-tema"]) togli(k); app.chiudi(); app.vai("home"); app.disegna(); app.nota("Dati eliminati");
  },
  imSegnala() { app.foglio(testa("Segnala un problema", `<p class="m">Descrivi il problema e la schermata in cui si presenta</p><textarea id="im-testo" rows="5" maxlength="1000" aria-label="Descrizione del problema" placeholder="Es. in classifica manca l'ultima partita"></textarea>${bt("Apri l'email", "imSegnalaSi", "v largo", "manda")}`)); },
  imSegnalaSi() { const t = $("im-testo").value.trim(); if (t.length < 3) return app.nota("Descrivi il problema"); const m = /\(([^)]*)\)/.exec(navigator.userAgent)?.[1] || ""; app.chiudi(); location.href = `mailto:pitcheyeinfo@gmail.com?subject=${encodeURIComponent("PitchEye Padel, segnalazione")}&body=${encodeURIComponent(`${t}\n\nTelefono: ${m}\nApp: ${guscio ? "installata" : daSchermata() ? "schermata Home" : "sito"}, ${versione()}\n${rigaVideo()}`)}`; },
  async imAggiorna() { app.nota("Ricerca aggiornamenti..."); try { const r = await aggiorna(() => true); app.nota(r === "apk" ? "Nuova versione da scaricare" : r === "fatto" ? "Aggiornamento in corso..." : "L'app è aggiornata"); if (r === "apk") app.vai("home"); } catch { app.nota("Nessuna connessione. Riprova"); } },
};
export { suona };
