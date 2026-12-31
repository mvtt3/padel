// Le impostazioni, come su PitchEye: il giocatore, l'aspetto, le preferenze, la lega, l'account e le informazioni.
import { S, lega, io, car, capo, daSolo, admin, spazi, salvaGiocatore, salvaMio, cambiaSpazio, esci, eliminaLega, TIPI } from "./dati.js";
import { tema, scegliTema, buio } from "./tema.js";
import { suoni, scegliSuoni, suona } from "./suoni.js";
import { leggi, scrivi, togli } from "./ricordo.js";
import { guscio, vibra, scegliVibra, chiedi, barraScura, tocco, daSchermata } from "./telefono.js";
import { personaggio } from "./skin.js";
import { aggiorna } from "./aggiorna.js";
import { e, bt, icona, intesta, scelte } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const $ = (id) => document.getElementById(id);
const testa = (t, x = "") => `<div class="riga tra"><h2>${t}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${x}`;
const LATI = [["destra", "Destra"], ["sinistra", "Sinistra"], ["tutti", "Tutti e due"]], MANI = [["destra", "Destra"], ["sinistra", "Sinistra"]], nome = (l, k, no = "Scegli") => l.find((x) => x[0] === k)?.[1] || no;
// Animazioni: di suo decide l'app guardando se il telefono fatica. Chi sceglie a mano ha ragione lui
export const animazioni = () => leggi("padel-animazioni");
export function applicaAnimazioni() { const a = animazioni(), c = document.documentElement.classList; c.toggle("ferme", a === "no"); if (a === "si") c.remove("lento"); }
const link = (ic, t, s, f, va = "", tono = "") => `<${va ? "a" : "button"} class="im-r ${tono}" ${va ? `href="#${va}"` : ""} ${f ? `data-f="${f}"` : ""}><i class="q">${icona(ic)}</i><span class="f1"><b>${t}</b>${s ? `<small>${s}</small>` : ""}</span>${icona("avanti", "p")}</${va ? "a" : "button"}>`;
const leva = (ic, t, s, f, si) => `<button class="im-r" role="switch" aria-checked="${si}" data-f="${f}"><i class="q">${icona(ic)}</i><span class="f1"><b>${t}</b><small>${s}</small></span><i class="leva" aria-hidden="true"></i></button>`;
const gruppo = (t, r) => `<section class="im-g"><span class="lab">${t}</span><div class="carta">${r.filter(Boolean).join("")}</div></section>`;
const accesi = () => TIPI.filter(([k]) => !S.mio.spenti?.[k]).length;
export function versione() { const v = document.querySelector('meta[name="versione"]')?.content || ""; const m = /^(\d{4})(\d\d)(\d\d)(\d\d)(\d\d)$/.exec(v); return m ? `${Number(m[3])}/${Number(m[2])}/${m[1]}, ${m[4]}:${m[5]}` : "di prova"; }

export function impostazioni() {
  const g = io(), l = lega(), solo = daSolo(), p = suoni(), an = animazioni() !== "no";
  return intesta("Impostazioni", "profilo") + `<main class="impo"><section class="im-eroe"><a class="im-p" href="#armadietto" aria-label="Modifica il personaggio">${personaggio(g.skin)}</a><div class="im-t"><h2>${e(g.nome)}</h2><span class="et">Overall ${car()[g.id]?.ovr ?? "-"}</span><a class="bt s" href="#armadietto">${icona("maglia", "p")}Modifica</a>${solo ? "" : `<a class="bt s vetro" href="#profilo-${g.id}">${icona("tu", "p")}Come ti vedono</a>`}</div></section>
  <section class="im-g"><span class="lab">Il tuo giocatore</span><div class="im-q">${[["imNome", "Nome", g.nome], ["imLato", "Lato del campo", nome(LATI, g.lato)], ["imMano", "Mano", nome(MANI, g.mano)]].map(([f, t, v]) => `<button data-f="${f}"><small>${t}</small><b>${e(v)}</b></button>`).join("")}<a href="#armadietto"><small>Personaggio</small><b>Armadietto</b></a></div></section>
  <section class="im-g"><span class="lab">Aspetto</span><div class="im-tema" role="radiogroup" aria-label="Tema">${[["chiaro", "Chiaro"], ["scuro", "Scuro"], ["auto", "Auto"]].map(([k, t]) => `<button role="radio" aria-checked="${tema() === k}" class="${tema() === k ? "on" : ""}" data-f="imTema:${k}"><span class="pv ${k}"><i></i><i></i><i></i></span><b>${t}</b></button>`).join("")}</div></section>
  ${gruppo("Preferenze", [leva("volume", "Suoni", "Quando tocchi i tasti", "imSuoni:effetti", p.effetti), leva("musica", "Musica", "Un sottofondo leggero", "imSuoni:musica", p.musica), leva("vibra", "Vibrazione", "Quando tocchi e vinci premi", "imVibra", vibra()), leva("scintille", "Animazioni", "Monete, medaglie e movimenti", "imAnima", an), link("campana", "Avvisi", `${accesi()} accesi su ${TIPI.length}`, "imAvvisi")])}
  ${gruppo(solo ? "Dove giochi" : "Lega", [link(solo ? "grafico" : "gente", e(l.nome), solo ? "Solo le tue partite" : admin() ? "Giocatori, nome e codice" : "Giocatori e codice", "", "lega"), solo ? "" : link("condividi", "Invita gli amici", "Con il codice", "copiaInvito"), link("scambia", "Cambia o aggiungi", spazi().length > 1 ? `Giochi in ${spazi().length} posti` : solo ? "Crea o entra in una lega" : "Un'altra lega, o da solo", "spazi"), solo ? "" : link("esci", "Esci dalla lega", "Le statistiche restano lì", "esciLega", "", "no")])}
  ${gruppo("Account", [S.store.cambio ? link("telefono", "Passa a un altro telefono", "Ti porti dietro tutto", "cambiaTelefono") : "", capo() ? link("pannello", "Gestionale", "Lo vedi solo tu", "", "gestionale") : "", link("cestino", "Elimina i miei dati", "Per sempre", "imElimina", "", "no")])}
  ${gruppo("Informazioni", [link("grafico", "Come funzionano i numeri", "Overall, voto e mappe", "", "guida"), link("bilancia", "Regolamento", "Le regole del padel", "", "regole"), link("scudo", "Privacy", "Quali dati usiamo e perché", "", "privacy"), link("libro", "Termini", "Le regole dell'app", "", "termini"), link("scrivi", "Segnala un problema", "Scrivici cosa non va", "imSegnala")])}
  <button class="im-v" data-f="imAggiorna">${icona("cambia", "p")}Aggiornata al ${versione()}</button></main>`;
}
const foglioAvvisi = () => testa("Avvisi") + `<div>${TIPI.map(([k, n]) => `<button class="im-r" role="switch" aria-checked="${!S.mio.spenti?.[k]}" data-f="spegni:${k}"><span class="f1"><b>${n}</b></span><i class="leva" aria-hidden="true"></i></button>`).join("")}</div>${guscio ? bt("Permesso del telefono", "imPermesso", "largo", "campana") : `<p class="m">Li trovi nella campanella in alto.</p>`}`;
const rimetti = () => { const y = scrollY; app.disegna(); scrollTo(0, y); };
// Si salva appena si tocca, e si vede: chi chiude subito l'app non perde niente
const salvato = (x) => x.then((si) => app.nota(si ? "Salvato" : "Su questo telefono non riesco a salvarlo"));
export const azioni = {
  impostazioni() { app.chiudi(); app.vai("impostazioni"); },
  imNome() { app.foglio(testa("Come ti chiami?", `<input id="io-nome" type="text" maxlength="24" value="${e(io().nome)}" aria-label="Nome">${bt("Salva", "ioNome", "v largo")}`)); },
  imLato() { app.foglio(testa("Da che lato giochi?", `<p class="m">Quello dove stai di solito quando rispondi.</p>${scelte("imLatoSi", LATI.map(([id, nome]) => ({ id, nome })), io().lato, "")}`)); }, async imLatoSi(v) { app.chiudi(); const x = salvaGiocatore({ ...io(), lato: v }); rimetti(); await x; },
  imMano() { app.foglio(testa("Con che mano giochi?", scelte("imManoSi", MANI.map(([id, nome]) => ({ id, nome })), io().mano, "c2"))); }, async imManoSi(v) { app.chiudi(); const x = salvaGiocatore({ ...io(), mano: v }); rimetti(); await x; },
  imTema(t) { const x = scegliTema(t); barraScura(buio()); rimetti(); salvato(x); },
  imSuoni(k) { const x = scegliSuoni(k, !suoni()[k]); rimetti(); salvato(x); }, imVibra() { const x = scegliVibra(!vibra()); if (vibra()) tocco("MEDIUM"); rimetti(); salvato(x); },
  imAnima() { const x = scrivi("padel-animazioni", animazioni() === "no" ? "si" : "no"); applicaAnimazioni(); rimetti(); salvato(x); },
  imAvvisi() { app.foglio(foglioAvvisi()); }, async spegni(k) { await salvaMio({ spenti: { ...S.mio.spenti, [k]: !S.mio.spenti?.[k] } }); app.foglio(foglioAvvisi()); app.disegna(); },
  async imPermesso() { const r = await chiedi("LocalNotifications", "requestPermissions").catch(() => null); app.nota(r?.display === "granted" ? "Avvisi accesi sul telefono" : "Accendili dalle impostazioni del telefono"); },
  imElimina() { app.foglio(testa("Elimina i miei dati", `<p>Spariscono le partite che hai da solo, il personaggio, i gettoni e il pass. Nelle leghe le partite restano, senza il tuo nome. Non si torna indietro.</p><label><span class="lab">Scrivi ELIMINA per confermare</span><input id="im-si" type="text" autocapitalize="characters" autocomplete="off" maxlength="10"></label>${bt("Elimina per sempre", "imEliminaSi", "r largo", "cestino")}`)); },
  async imEliminaSi() {
    if ($("im-si").value.trim().toUpperCase() !== "ELIMINA") return app.nota("Scrivi ELIMINA per confermare"); const l = spazi().length ? spazi() : [{ lega: S.mio.lega, io: S.mio.io }];
    for (const x of [...l]) { if (S.mio.lega !== x.lega) await cambiaSpazio(x); const q = lega(); if (!q) continue; if (q.tipo === "solo" || S.giocatori.length <= 1) { await eliminaLega(q); continue; } const g = io(); if (g) await salvaGiocatore({ ...g, nome: "Ex giocatore", skin: {}, pezzi: [], riscattati: [], gettoni: 0, vetrina: [], lato: null, mano: null }); await esci(); }
    for (const k of ["padel-animazioni", "padel-suoni", "padel-vibra", "padel-tema"]) togli(k); app.chiudi(); app.vai("home"); app.disegna(); app.nota("Dati eliminati");
  },
  imSegnala() { app.foglio(testa("Segnala un problema", `<p class="m">Cosa è successo e in quale schermata.</p><textarea id="im-testo" rows="5" maxlength="1000" aria-label="Cosa non va" placeholder="Per esempio, in classifica non vedo l'ultima partita"></textarea>${bt("Continua nella posta", "imSegnalaSi", "v largo", "manda")}`)); },
  imSegnalaSi() { const t = $("im-testo").value.trim(); if (t.length < 3) return app.nota("Scrivi cosa non va"); const m = /\(([^)]*)\)/.exec(navigator.userAgent)?.[1] || ""; app.chiudi(); location.href = `mailto:pitcheyeinfo@gmail.com?subject=${encodeURIComponent("PitchEye Padel, un problema")}&body=${encodeURIComponent(`${t}\n\nTelefono: ${m}\nApp: ${guscio ? "installata" : daSchermata() ? "schermata Home" : "sito"}, ${versione()}`)}`; },
  async imAggiorna() { app.nota("Cerco aggiornamenti"); try { const r = await aggiorna(() => true); app.nota(r === "apk" ? "C'è una nuova app da scaricare" : r === "fatto" ? "Aggiorno" : "Hai già l'ultima versione"); if (r === "apk") app.vai("home"); } catch { app.nota("Senza rete, riprova"); } },
};
export { suona };
