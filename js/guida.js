// Come funzionano i numeri, la privacy e i termini. Scritte in parole semplici, una riga alla volta.
import * as St from "./stat.js";
import { car, io, conf } from "./dati.js";
import { icona, intesta, barra, bt } from "./ui.js";
import { minuti } from "./guida-numeri.js";
let app; export const collega = (a) => { app = a; };
const POSTA = "pitcheyeinfo@gmail.com", AGG = "30 dicembre 2026", scrivi = `<a href="mailto:${POSTA}" style="color:var(--campo2);font-weight:700">${POSTA}</a>`;
const voce = (t, righe, aperta) => `<details class="regola" ${aperta ? "open" : ""}><summary><span>${t}</span>${icona("giu")}</summary>${righe.map((x) => (Array.isArray(x) ? `<ul>${x.map((y) => `<li>${y}</li>`).join("")}</ul>` : `<p>${x}</p>`)).join("")}</details>`;
const altre = (qui) => `<div class="pila" style="gap:10px">${[["guida", "grafico", "Come funzionano i numeri"], ["privacy", "scudo", "Privacy"], ["termini", "libro", "Termini"]].filter(([k]) => k !== qui).map(([k, i, t]) => `<a class="carta riga porta" href="#${k}"><i class="bollo">${icona(i)}</i><span class="f1"><b>${t}</b></span>${icona("avanti", "p")}</a>`).join("")}</div>`;

export function guida() {
  const c = car()[io()?.id], t = c?.partite.length ? c.tot : null, l = t ? St.voci(t) : St.VOCI.map((x) => ({ ...x, v: null }));
  return intesta("I numeri", "profilo") + `<main class="guida"><section class="notte pila"><div class="riga tra"><div class="f1"><span class="m">Il tuo overall</span><h2 style="font-size:23px">${c?.ovr ? "Quanto sei forte" : "Arriva con la prima partita"}</h2></div><b class="n" style="font-size:58px;line-height:1">${c?.ovr ?? "-"}</b></div>${l.map((x) => `<div class="vo"><span class="riga tra"><b>${x.nome}</b><b class="n">${x.v ?? "-"}</b></span><small>${x.dice}</small>${barra(x.v ? Math.max(4, (100 * (x.v - 55)) / 44) : 0, 100, x.nome)}</div>`).join("")}</section>
  <div class="carta" style="padding-block:4px">${voce("L'overall", ["È un numero da 60 a 99, come nei videogiochi. Guarda solo le tue partite, non quelle degli altri.", ["Ogni voce ha una scala fissa: 81 è nella media, da 90 in su sei forte.", "Le tre voci migliori contano il doppio.", "Con poche partite resta vicino alla media: per arrivare a 90 servono i numeri, non un colpo di fortuna.", "Chiusura si accende quando dici chi ha chiuso almeno 5 punti."]], true)}
  ${voce("Il voto della partita", ["Va da 4 a 10 e si parte da 6.", ["Sale con i punti vinti e con più vincenti che errori.", "Conta come vai sul 40 pari e sulle palle break.", "Chi vince la partita ha mezzo punto in più."]])}
  ${voce("Da dove arrivano i dati", ["Tutto dal video che carichi.", ["Il telefono prende un fotogramma al secondo e trova il campo e i giocatori.", "L'analisi guarda i fotogrammi e trova ogni scambio: quando comincia, chi batte, da che parte.", "Chi batte e da che lato dicono dove finiscono i game.", "Tu confermi il risultato e chi ha vinto i game: bastano pochi tocchi."]])}
  ${voce("Quanto è preciso", minuti)}
  ${voce("Le mappe del campo", ["Le righe del campo dicono dov'è ognuno, in metri. L'errore è di qualche decina di centimetri.", ["A rete vuol dire entro 4 metri, in fondo oltre i 7.", "Se due compagni hanno la maglia uguale potrei scambiarli.", "Se le righe non si vedono la partita esce lo stesso, senza mappe."]])}
  ${voce("Quello che non sappiamo", ["Se non dici chi ha vinto ogni punto, dentro un game i punti si contano ma non si sa in che ordine. Per questo alcune statistiche restano vuote invece di essere inventate."])}</div>${altre("guida")}</main>`;
}
export function privacy() {
  return intesta("Privacy", "profilo") + `<main class="guida"><p class="m">Aggiornata il ${AGG}</p><p>Quali dati usa PitchEye Padel, perché, e cosa puoi fare tu. Come chiede il regolamento europeo (GDPR).</p><div class="carta" style="padding-block:4px">
  ${voce("Chi tratta i dati", [`Il titolare è Matteo Pepe, per il Team PitchEye. Per qualsiasi domanda scrivi a ${scrivi}.`], true)}
  ${voce("Quali dati", [["Il nome che scegli, il personaggio, i gettoni e il pass. Non chiediamo email, telefono o password.", "Le partite: risultati, statistiche, colore delle maglie, posizioni in campo, data e circolo se lo scrivi.", "I nomi degli altri giocatori, se li scrivi tu.", "Una chiave casuale salvata sul telefono, che serve a riconoscerti."], "Non raccogliamo posizione, contatti o dati sulla salute. Niente pubblicità e niente tracciamento."])}
  ${voce("Il video", ["Il video resta sul tuo telefono e non viene mai caricato.", ["Per l'analisi partono fotogrammi piccoli, uno al secondo circa, dove si vedono i giocatori.", "Insieme partono i nomi scritti nell'app e i colori delle maglie.", "Noi non salviamo i fotogrammi. Restano solo i numeri.", "Carica solo video in cui chi si vede sa di essere ripreso ed è d'accordo."]])}
  ${voce("Chi ci aiuta", [["Supabase tiene i dati su un server a Francoforte, in Germania.", "Anthropic, negli Stati Uniti, riceve i fotogrammi per l'analisi. Di norma li cancella entro 30 giorni e non li usa per addestrare i suoi modelli.", "GitHub ospita le pagine dell'app e vede l'indirizzo IP di chi le apre."], "Supabase, Anthropic e GitHub sono società americane: i dati che passano da loro possono uscire dall'Unione europea, con le garanzie previste dal GDPR."])}
  ${voce("Perché possiamo farlo", [["Per darti il servizio che chiedi: partite, statistiche e leghe.", "Con il tuo consenso: l'analisi del video, che parte solo se la avvii tu, e gli avvisi sul telefono."], "Non vendiamo i dati e non prendiamo decisioni automatiche che ti riguardano."])}
  ${voce("Chi li vede", [["Le tue partite da solo le vedi solo tu.", "In una lega le vedono i giocatori di quella lega.", "Chi ha il codice della lega può entrare: dallo solo a chi vuoi."]])}
  ${voce("Per quanto tempo", ["Finché non li cancelli.", ["Una partita si elimina dai suoi pulsanti in alto.", "Una lega si elimina da Gestisci la lega: spariscono partite e giocatori, per tutti.", `Per cancellare tutto quello che ti riguarda scrivi a ${scrivi}: lo facciamo entro 30 giorni.`]])}
  ${voce("I tuoi diritti", ["Puoi chiedere di vedere i dati, correggerli, averne una copia, cancellarli, limitarne l'uso o ritirare un consenso. Se pensi che qualcosa non vada puoi rivolgerti al Garante per la protezione dei dati personali."])}</div>${altre("privacy")}</main>`;
}
export function termini() {
  const c = conf();
  return intesta("Termini", "profilo") + `<main class="guida"><p class="m">Aggiornati il ${AGG}</p><p>Usando PitchEye Padel accetti queste regole. Sono poche e scritte semplici.</p><div class="carta" style="padding-block:4px">
  ${voce("Cos'è", ["Un'app per ricavare punteggio, statistiche e mappe dal video di una partita di padel. La pubblica Matteo Pepe per il Team PitchEye. È in sviluppo: può cambiare e può fermarsi per manutenzione."], true)}
  ${voce("Chi può usarla", [["Serve avere almeno 14 anni.", "Il tuo accesso vive sul telefono: da Impostazioni lo puoi portare su un altro.", "Il codice della tua lega fa entrare chi lo riceve."]])}
  ${voce("L'analisi del video", ["I numeri li calcola un'intelligenza artificiale e possono contenere errori. Per questo prima di pubblicare controlli tu.", ["C'è un limite di minuti al mese.", "Se il video si vede male te lo diciamo prima di iniziare.", "I numeri servono per divertirsi, non come risultato ufficiale."]])}
  ${voce("Abbonamenti e gettoni", ["Per ora non si paga niente dentro l'app. Quando arriveranno, prezzi e disdetta li vedrai nello store prima di confermare.", ["Gettoni e pezzi sono oggetti del gioco: non sono soldi e non si cambiano in denaro.", "Sotto i 18 anni per comprare serve il permesso di un genitore."]])}
  ${voce("Quello che carichi", [["I tuoi video restano tuoi.", "Carica solo video in cui chi si vede è d'accordo.", "Niente nomi offensivi e niente leghe usate per infastidire qualcuno."]])}
  ${voce("Responsabilità", ["L'app è offerta così com'è. Facciamo del nostro meglio per tenerla attiva e non perdere dati, ma non possiamo prometterlo, nei limiti consentiti dalla legge. Di quello che succede in campo rispondono i giocatori."])}
  ${voce("Modifiche e legge", [`Possiamo aggiornare questi termini: la data in alto dice a quando risalgono. Vale la legge italiana. Per domande scrivi a ${scrivi}.`])}</div>${altre("termini")}</main>`;
}
