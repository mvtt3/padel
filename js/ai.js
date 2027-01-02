// L'analisi: trova i punti, legge i finali, sente l'arbitro, rilegge i dubbi. Riprende da dove si era fermata.
import { arbitra, partenze, solidita, coppiaDi, altra, segmenta, soloTieBreak } from "./regole.js";
import { COLPI } from "./stat.js";
import { mmss, secondi } from "./video.js";

// costo: dollari per milione di token letti e scritti. via: da dove si puo' chiamare
export const MODELLI = [
  { id: "claude-haiku-5-5", nome: "Haiku", costo: [0.1, 0.5], via: ["claude", "anthropic"] },
  { id: "claude-sonnet-5-6", nome: "Sonnet", costo: [2, 10], via: ["claude", "anthropic", "gateway"], gateway: "claude_sonnet_5_6" },
  { id: "claude-opus-5-6", nome: "Opus", costo: [4, 20], via: ["claude", "anthropic", "gateway"], gateway: "claude_opus_5_6" },
  { id: "claude-fable-5-2", nome: "Fable", costo: [8, 40], via: ["anthropic"] },
  { id: "gemini-3-8-flash", nome: "Gemini Flash", costo: [1.5, 7.5], via: ["gateway"], gateway: "gemini_3_8_flash" },
  { id: "gpt-6-luna", nome: "GPT Luna", costo: [0.1, 0.5], via: ["gateway"], gateway: "gpt_6_luna" },
  { id: "gpt-6-3-astra", nome: "GPT Astra", costo: [8, 40], via: ["gateway"], gateway: "gpt_6_3_astra" },
];
export const modello = (id) => MODELLI.find((m) => m.id === id);
export const SFORZI = [{ id: "low", nome: "Veloce" }, { id: "medium", nome: "Normale" }, { id: "high", nome: "Attento" }];
const PENSA = { low: 500, medium: 2100, high: 5500 }, PENSA_OPUS = { low: 1300, medium: 2600, high: 5500 }; // token di ragionamento per chiamata, stima. Opus misurato il 1 gennaio 2027 sui pezzi da nove minuti

const tokImg = (i) => Math.ceil(i.w / 28) * Math.ceil(i.h / 28);

function chi(m) {
  const g = m.nomi.map((n, i) => `${i + 1} = ${n}${m.maglie[i] ? `, maglia ${m.maglie[i]}` : ""}`);
  if (m.singolo) return `Si gioca uno contro uno, in campo ci sono solo due persone. Coppia A: solo il giocatore ${g[0]}. Coppia B: solo il giocatore ${g[2]}.`;
  return `Coppia A: giocatori ${g[0]}; ${g[1]}. Coppia B: giocatori ${g[2]}; ${g[3]}.`;
}
// Un set amatoriale con le pause sta in 45 minuti: un video piu' lungo costa di piu' e vale per due o per tre
// I piani si contano in minuti di video al mese, cosi' un video intero e un set alla volta valgono uguale.
// La prima partita la offriamo noi, poi un set al mese. prima = minuti gia' caricati nei mesi passati. Una partita sono 90 minuti
export const PIANO = { inizio: 135, gratis: 45, pro: 720, proSolo: 450, omaggio: 90 }, PARTITA = 90;
// Le partite comprate una alla volta: non scadono, si toccano solo finiti i minuti del mese, e se l'ultimo video sfora di poco va bene lo stesso
export const SFORO = 10;
export const conto = (video, lim, extra, da) => { const min = (v) => Math.max(0, minutiDi(v) - (v.extra || 0)), usati = video.filter((v) => v.quando >= da).reduce((n, v) => n + min(v), 0), mese = Math.max(0, lim - usati), comprati = Math.max(0, (extra || 0) - video.reduce((n, v) => n + (v.extra || 0), 0)); return { usati, mese, comprati, resta: mese + comprati, sforo: comprati ? SFORO : 0 }; };
// Di ogni video nuovo, quanti minuti escono dalle partite comprate
export const assegna = (nuovi, q) => { let m = q.mese, c = q.comprati; return nuovi.map((v) => { const n = minutiDi(v), x = Math.min(c, Math.max(0, n - m)); m = Math.max(0, m - n); c -= x; return x ? { ...v, extra: x } : v; }); };
// omaggio = chi sta in una Lega Pro, nel suo spazio da solo, ha una partita intera al mese al posto del set. Con Solo Pro si sommano
export const limite = (piano, tipo, conf, prima, omaggio) => { const c = { ...PIANO, ...conf }, o = omaggio && tipo === "solo" ? c.omaggio : 0; return piano === "prova" ? Infinity : piano === "pro" ? (tipo === "solo" ? c.proSolo + o : c.pro) : Math.max(c.inizio - prima, c.gratis, o); };
export const minutiDi = (v) => Math.max(1, Math.round((v?.durata || 0) / 60));
const BASE = (m) => `Partita di padel amatoriale ripresa da un telefono ${m.ripresa === "terra" ? "appoggiato per terra dietro il vetro di fondo" : "fissato sul vetro di fondo"}.
${chi(m)}
VICINI = la coppia che in quel momento è dalla parte del telefono, LONTANI = quella oltre la rete. Le coppie possono cambiare campo tra un game e l'altro: riconoscile dalle maglie.${m.figure ? `
La prima immagine mostra, ritagliati all'inizio, i giocatori che hanno la maglia uguale, ognuno col suo numero: distinguili da pantaloncini, scarpe, capelli, cappellino, barba e corporatura, e ricorda che di solito ognuno resta dalla sua parte, destra o sinistra. Le immagini descritte sotto vengono dopo quella.` : ""}`;

// Prima di spendere: il video si puo' guardare? Di base si', i telefoni di tutti riprendono cosi' cosi'
export const OCCHIO = "claude-haiku-5-5";
export const domandaScheda = () => `Le nove immagini in questo foglio sono prese lungo un video che dovrebbe essere una partita di padel tra amici, ripresa da un telefono fermo dietro il campo. Un altro programma lo guarderà per contare gli scambi. Decidi se si può guardare.
Di base la risposta è "bene". I video veri sono ripresi con telefoni economici, al chiuso o la sera, col soffitto in vista, i giocatori lontani piccoli e quelli vicini in parte tagliati, vetri, riflessi e pali davanti, i campi accanto, qualche immagine mossa o con una mano davanti all'inizio o alla fine: tutto questo è normale e non va segnalato.
Guarda queste cose, una per una, e conta solo quello che vale per quasi tutte le immagini:
- campo: si vedono la rete e tutte e due le metà campo, da un lato all'altro? "tutto" se sì, anche se qualche giocatore vicino esce dall'immagine. "in parte" se manca una metà, un lato intero o la rete. "no" se il campo non c'è
- vicino: guarda la metà campo dalla parte del telefono, sotto la rete. Quando i suoi giocatori stanno in fondo, pronti a battere o a rispondere, si vedono? "si" se si vedono almeno dalle ginocchia in su. "no" se il bordo basso dell'immagine taglia il campo poco sotto la rete, e di chi sta in fondo si vedono solo testa e spalle o niente
- luce: "ok", oppure "buio" se le persone si distinguono a fatica, "bruciata" se è quasi tutto bianco
- fuoco: "ok", oppure "sfocato" se non si riconoscono i giocatori, "sgranato" se si vedono i quadrettoni
- dritto: false se la linea della rete o il pavimento sono inclinati di più di 15 gradi
- fermo: guarda la rete, i pali e le linee, mai le persone. false solo se in almeno tre immagini la rete è in un punto diverso. Giocatori grandi vicino al telefono, o fermi a parlare davanti, non c'entrano: resta true
- libero: false solo se un oggetto fermo o una mano copre una grossa parte del campo in quasi tutte le immagini. I giocatori che passano vicino al telefono, con braccia e racchette grandi o tagliate, sono normali: resta true
- riquadro: il rettangolo che contiene in tutte le immagini il pavimento del campo e i giocatori interi, senza cielo, soffitto e luci. In percentuale di una singola immagine: su, giu, sinistra, destra (0 è in alto e a sinistra)
Esito: "impossibile" se non è una partita di padel, se campo è "no" o se le immagini sono nere o illeggibili. "difetti" se almeno una cosa della lista non va. Altrimenti "bene".
Rispondi solo con un array JSON con un oggetto: [{"campo":"tutto"|"in parte"|"no","vicino":"si"|"no","luce":"ok"|"buio"|"bruciata","fuoco":"ok"|"sfocato"|"sgranato","dritto":true|false,"fermo":true|false,"libero":true|false,"riquadro":[su,giu,sinistra,destra],"esito":"bene"|"difetti"|"impossibile","difetti":["cosa non va, massimo 8 parole, italiano semplice"],"consiglio":"come riprendere meglio la prossima volta, massimo 14 parole"}]
Se l'esito è "bene" lascia difetti vuoto e consiglio "".`;
// Un occhio veloce puo' sbagliarsi: due giocatori grandi davanti al telefono li ha presi per un cambio di inquadratura. Se il telefono ha trovato da solo le linee del campo
// lungo tutto il video, la ripresa e' ferma, dritta e si vede: i difetti detti dall'AI non fermano piu' niente. Resta fermo solo un video che non e' padel
export const ferma = (l) => { const sk = l?.scheda, c = Object.values(l?.camere || {}); return !!sk && sk.esito !== "bene" && !sk.ok && !(sk.esito === "difetti" && c.length > 0 && c.every(Boolean)); };
export function pulisceScheda(r) {
  const x = Array.isArray(r) ? r[0] : r, esito = uno(x?.esito, ["bene", "difetti", "impossibile"]); if (!esito) throw { code: "invalid_json" };
  const difetti = (Array.isArray(x.difetti) ? x.difetti : []).map((d) => String(d).trim().slice(0, 90)).filter(Boolean).slice(0, 4);
  let q = (Array.isArray(x.riquadro) ? x.riquadro : []).map(Number); if (q.every((n) => n <= 1.01)) q = q.map((n) => n * 100); const buono = q.length === 4 && q.every((n) => n >= 0 && n <= 100) && q[1] - q[0] >= 20 && q[3] - q[2] >= 30;
  // Un campo tagliato non ferma l'analisi: nelle prove i punti si trovano lo stesso. Si avvisa per buio, sfocato, storto, mosso o coperto
  const detti = ["luce", "fuoco", "dritto", "fermo", "libero"].some((k) => k in x), grave = !detti || ["buio", "bruciata"].includes(x.luce) || ["sfocato", "sgranato"].includes(x.fuoco) || [x.dritto, x.fermo, x.libero].includes(false);
  return { ...(buono ? { riquadro: { su: Math.max(0, q[0] - 8), giu: Math.min(100, q[1] + 6), sx: Math.max(0, q[2] - 5), dx: Math.min(100, q[3] + 5) } } : {}), esito: esito === "difetti" && (!difetti.length || !grave) ? "bene" : esito, difetti, consiglio: String(x.consiglio || "").trim().slice(0, 140),
    cosa: [["buio", ["buio", "bruciata"].includes(x.luce)], ["sfocato", ["sfocato", "sgranato"].includes(x.fuoco)], ["storto", x.dritto === false], ["mosso", x.fermo === false], ["coperto", x.libero === false], ["tagliato", x.campo === "in parte" || x.vicino === "no"]].filter(([, si]) => si).map(([k]) => k) };
}

// corta = la risposta a righe, senza ripetere i nomi dei campi: stesse letture, un sesto di spesa in meno (1 gennaio 2027, 542 scambi)
export const domandaPunti = (m, da, a, corta = false, rado = false, riguarda = false) => `${BASE(m)}
Le immagini sono fogli di fotogrammi in ordine di lettura (da sinistra a destra, poi la riga sotto), ${rado ? "due ogni tre secondi (guarda l'orario)" : "uno al secondo"}, dal minuto ${mmss(da)} al ${mmss(a)}. L'orario giallo in alto a sinistra di ogni fotogramma è il tempo del video.
Trova tutti gli scambi giocati. Uno scambio comincia quando qualcuno batte: chi batte sta dietro, vicino al fondo del suo campo, fa rimbalzare la palla e la colpisce sotto la vita, mentre ${m.singolo ? "l'altro è fermo in attesa dall'altra parte" : "gli altri tre sono fermi in attesa, uno di loro a rete"}. Finisce quando la palla muore e tutti smettono di correre, camminano, raccolgono la palla o tornano al posto. Un giocatore può uscire dalla porta e rigiocarla da fuori: lo scambio continua.
La palla è piccola e spesso non si vede: non ti serve, guarda come si muovono i giocatori. Tra uno scambio e l'altro di solito passano da 8 a 40 secondi. In un game batte sempre la stessa persona, un punto da destra e uno da sinistra. Due battute di fila dallo stesso lato, a pochi secondi, sono prima e seconda palla: segna solo la seconda.
Questo è un primo passaggio: i tempi vanno bene anche con 2 secondi di errore e un controllo dopo toglie gli sbagli, quindi segna anche gli scambi di cui sei solo abbastanza sicuro. Non segnare il riscaldamento, i palleggi, i momenti in cui camminano, parlano, si passano o raccolgono le palle, il cambio campo. ${corta && da > 1 ? "Se il primo scambio è già in corso segnalo lo stesso, con l'inizio uguale al primo orario." : "Se il primo scambio è già in corso lascialo fuori."} Se le immagini finiscono mentre si gioca ancora, segna lo stesso l'ultimo scambio con la fine uguale all'ultimo orario${corta ? "" : ' e aggiungi "aperto":true'}.
${corta ? `Rispondi solo con un array JSON di array, uno per scambio, nell'ordine e senza i nomi dei campi: ["inizio","fine",serve,lato,coppia,sicurezza,vince,certo]. Esempio: [["0:12","0:25","v","d","A",90,"l",60],["0:41","0:47","v","s","A",80,"v",75]]
serve e vince: "v" = vicini, "l" = lontani. lato: "d" = destra, "s" = sinistra. coppia = la coppia vicina, "A" o "B". null se non si sa. ${da > 1 ? `Un nono valore c'è solo in due casi: "prima" se lo scambio era già in corso nel primo fotogramma, "aperto" se nell'ultimo non è ancora finito.` : `Solo se nell'ultimo fotogramma lo scambio non è ancora finito aggiungi un nono valore, "aperto".`}` : `Rispondi solo con un array JSON, un oggetto per scambio: {"inizio":"m:ss","fine":"m:ss","serve":"vicini"|"lontani"|null,"lato":"destra"|"sinistra"|null,"coppia_vicina":"A"|"B"|null,"sicurezza":0-100,"vince":"vicini"|"lontani","certo":0-100}`}
serve = chi batte, lato = lato del campo da cui parte la battuta, visto da chi batte. vince = chi ha vinto lo scambio, certo = quanto ne sei sicuro, 50 se tiri a indovinare: guarda gli ultimi secondi e quelli subito dopo. Chi perde si ferma a guardare la palla che gli passa o gli muore dietro, allarga le braccia, abbassa la testa, va a raccoglierla sotto la rete dopo averla messa lì. Chi vince si gira subito, si dà il cinque, torna al posto. Se non c'è nessuno scambio rispondi [].${riguarda ? `
In questo tratto c'è un dubbio: a una prima occhiata sembrava un solo scambio lunghissimo. Può esserlo davvero, ma spesso sono due, tre o quattro punti uno dopo l'altro. Scorri i fotogrammi uno per uno. Ogni volta che la corsa si spegne, tutti tornano al loro posto e qualcuno dal fondo si prepara a battere mentre il compagno è già a rete, lì è cominciato un punto nuovo, anche se la pausa è stata di pochi secondi. Se invece continuano a correre e a spostarsi senza mai rimettersi in posizione di battuta è uno scambio solo: non dividerlo.` : corta ? `
Se il video è montato, cioè senza pause tra un punto e l'altro, tra due fotogrammi vicini i giocatori saltano di colpo da un posto all'altro del campo (per esempio i vicini passano da rete a fondo campo, o cambia chi sta davanti): quello è uno stacco, lì finisce uno scambio e ne comincia subito un altro. Guarda uno stacco per uno stacco: uno scambio che supera i 40 secondi quasi sempre ne contiene due o tre.` : ""}`;

// Due pezzi vicini dallo stesso lato sono lo stesso punto, o una prima palla sbagliata e la seconda. Se si batte da due lati diversi sono due punti, anche a pochi secondi:
// chi gioca svelto riparte subito. Se invece e' uno scambio solo letto in due pezzi, se ne accorge l'arbitro dal conto del game
// Un video gia' montato non ha le pause tra un punto e l'altro: li' uno scambio subito dopo l'altro e' un punto nuovo, non lo stesso
export const serrato = (punti) => { const g = punti.slice(1).map((p, i) => p.t - punti[i].fine).sort((a, b) => a - b); return g.length >= 5 && g[g.length >> 1] < 6; }; // nelle partite intere la pausa di mezzo va da 7 secondi in su, nei montaggi sta sotto 5
export function ricuci(punti) {
  const r = [], montato = serrato(punti);
  for (const p of punti) { const u = r.at(-1), g = u ? p.t - u.fine : 99, altro = p.lato && u?.lato && p.lato !== u.lato; if (u && (montato ? g <= 1 && !altro && p.serve === u.serve : g <= 1 || (!altro && g <= (p.lato ? 5.5 : 6.5)))) { u.fine = Math.max(u.fine, p.fine); u.serve ||= p.serve; u.lato ||= p.lato; if (p.w) { u.w = p.w; u.wc = p.wc; } } else r.push({ ...p }); }
  return r;
}

// Uno scambio cosi' lungo e' raro: misurato su 20 partite, tra 40 e 65 secondi una volta su due sono piu' punti attaccati, oltre i 65 sempre. Si riguarda solo quel tratto, da vicino
export const LUNGO = 36;
export const sospetti = (punti, da, a) => punti.filter((p) => p.fine - p.t >= LUNGO).sort((p, q) => q.fine - q.t - (p.fine - p.t)).slice(0, 8).map((p) => ({ t: p.t, fine: p.fine, da: Math.max(da, Math.floor(p.t) - 7), a: Math.min(a, Math.ceil(p.fine) + 12) })).sort((p, q) => p.t - q.t);
// Al posto dello scambio lunghissimo vanno i punti che ci stavano dentro. Se anche da vicino e' uno solo resta com'era
export function dividi(punti, lunghi) {
  return punti.flatMap((p, i) => {
    const x = lunghi?.find((y) => y.t === p.t && y.fine === p.fine && y.punti), poi = punti[i + 1], prima = punti[i - 1]; if (!x) return [p];
    const l = x.punti.filter((q) => q.t < p.fine - 1 && q.fine > p.t + 1 && (!poi || q.t < poi.t - 2) && (!prima || q.fine > prima.fine + 1)).sort((q, r) => q.t - r.t); return l.length > 1 ? l.map((q) => ({ ...q, fine: poi ? Math.min(q.fine, poi.t - 0.5) : q.fine, serve: q.serve || p.serve, chiVicino: q.chiVicino || p.chiVicino })) : [p];
  });
}

export const domandaFinali = (m, punti, fitto) => `${BASE(m)}
Ogni punto è mostrato con ${fitto ? "4" : "2"} immagini di 8 fotogrammi l'una, in ordine: la fine dello scambio (4 fotogrammi al secondo), poi le reazioni${fitto ? ", poi gli ultimi due secondi più fitti (8 al secondo)" : ""}. Punti, nell'ordine delle immagini:
${punti.map((p, i) => `${i + 1}) finisce verso ${mmss(p.fine)}, servono i ${p.serve || "(non si sa)"}`).join("\n")}
Per ogni punto decidi chi lo vince. Guarda dove va la palla dopo l'ultimo colpo, chi non ci arriva, da che parte viene raccolta, quale coppia si dà il cinque (a volte lo fa anche chi ha perso).
Regole: il punto è perso se la palla rimbalza due volte nel proprio campo, se il colpo finisce in rete, se tocca vetro o rete metallica degli avversari senza prima rimbalzare per terra, se tocca un giocatore. Dopo il rimbalzo la palla può toccare i vetri ed è ancora buona.
Rispondi solo con un array JSON, un oggetto per punto e nello stesso ordine: {"n":1,"nota":"massimo 12 parole","vince":"vicini"|"lontani","coppia_vicina":"A"|"B"|null,"come":"vincente"|"errore"|"non si vede","giocatore":1-4|null,"colpo":${COLPI.map((c) => `"${c}"`).join("|")},"sicurezza":0-100}
come = "vincente" se gli avversari non riescono a rimandarla, "errore" se l'ultimo colpo finisce in rete o fuori. giocatore = chi ha fatto il vincente o l'errore, null se non lo distingui con certezza dal compagno. sicurezza = quanto sei sicuro di chi vince, sotto 70 se tiri a indovinare.`;

const uno = (v, lista) => (lista.includes(v) ? v : null);
// Una riga della risposta corta torna un oggetto come gli altri
const SIGLE = { v: "vicini", l: "lontani", d: "destra", s: "sinistra" };
export const allarga = (p) => (Array.isArray(p) ? { inizio: p[0], fine: p[1], serve: SIGLE[p[2]] ?? p[2], lato: SIGLE[p[3]] ?? p[3], coppia_vicina: p[4], sicurezza: p[5], vince: SIGLE[p[6]] ?? p[6], certo: p[7], ...(p[8] === true || p[8] === "aperto" ? { aperto: true } : p[8] === "prima" ? { iniziato: true } : {}) } : p);
// ultima = l'ultimo pezzo del video: li' lo scambio ancora aperto conta, perche' spesso si smette di registrare proprio sull'ultimo punto. Negli altri pezzi
// resta segnato "aperto", e quello gia' in corso all'inizio "iniziato": li mette insieme unisci
export function puliscePunti(r, da, a, ultima = true) {
  if (!Array.isArray(r)) throw { code: "invalid_json" };
  return r.map(allarga).filter((p) => p?.iniziato !== true || da > 1).map((p) => ({ t: secondi(p?.inizio), fine: secondi(p?.fine), serve: uno(p?.serve, ["vicini", "lontani"]), lato: uno(p?.lato, ["destra", "sinistra"]), nuovo: p?.nuovo_game === true, chiVicino: uno(p?.coppia_vicina, ["A", "B"]), ...(p?.sicurezza != null && Number(p.sicurezza) < 45 ? { forse: true } : {}), ...(uno(p?.vince, ["vicini", "lontani"]) ? { w: p.vince, wc: Math.max(0, Math.min(100, Math.round(Number(p.certo)) || 50)) } : {}), ...(p?.aperto === true && !ultima ? { aperto: true } : {}), ...(p?.iniziato === true ? { iniziato: true } : {}) }))
    .filter((p) => p.t >= da - 2 && p.fine > p.t && p.fine <= a + (ultima ? 3 : 30) && p.fine - p.t < 180);
}
export function pulisceFinali(r, quanti) {
  if (!Array.isArray(r)) throw { code: "invalid_json" };
  return Array.from({ length: quanti }, (_, i) => {
    const x = r.find((y) => Number(y?.n) === i + 1) ?? (r.length === quanti ? r[i] : null);
    const vince = uno(x?.vince, ["vicini", "lontani"]);
    if (!vince) return null;
    const g = Number(x.giocatore);
    return { vince, chiVicino: uno(x.coppia_vicina, ["A", "B"]), come: uno(x.come, ["vincente", "errore"]) || "non si vede", chi: g >= 1 && g <= 4 ? g - 1 : null, colpo: uno(x.colpo, COLPI) || "non si vede", sic: Math.max(0, Math.min(100, Number(x.sicurezza) || 50)), nota: String(x.nota || "").slice(0, 140) };
  });
}
// I pezzi di video si sovrappongono. Vicino al bordo una lettura e' meno buona (uno scambio e' tagliato, o quattro diventano uno): di ogni sovrapposizione
// si tiene la prima meta' dal pezzo prima e la seconda da quello dopo, tagliando dove nessuno dei due vede uno scambio in corso
// Uno scambio piu' lungo della sovrapposizione resta a cavallo: il pezzo prima ne vede l'inizio, quello dopo la fine. Si rimette intero, prima si perdeva
export function ricongiungi(gruppi, pezzi = null) {
  const G = gruppi.map((g) => g.map((p) => ({ ...p })).sort((a, b) => a.t - b.t));
  G.forEach((g, i) => {
    const poi = G[i + 1], o = g.findLast((p) => p.aperto), s = poi?.find((p) => p.iniziato); if (!poi) return;
    const da = pezzi ? pezzi[i + 1][0] : s?.t ?? poi[0]?.t ?? 1e9;
    if (o && (o.t < da - 1 || (s && s.fine > o.t))) { const intero = poi.find((p) => !p.iniziato && Math.abs(p.t - o.t) < 4); if (!intero) { if (s && s.fine > o.t) { o.fine = Math.max(o.fine, s.fine); if (s.w) { o.w = s.w; o.wc = s.wc; } else { delete o.w; delete o.wc; } } else { delete o.w; delete o.wc; } delete o.aperto; } }
  });
  return G.map((g) => g.filter((p) => !p.aperto && !p.iniziato));
}
export function unisci(gruppi, pezzi = null) {
  gruppi = ricongiungi(gruppi, pezzi);
  const tagli = [-1e9]; if (pezzi) for (let i = 1; i < pezzi.length; i++) {
    const da = pezzi[i][0], a = Math.min(pezzi[i - 1][1], pezzi[i][1]), m = (da + a) / 2, inCorso = (t) => [...gruppi[i - 1], ...gruppi[i]].filter((p) => t > p.t - 1.5 && t < p.fine + 1).length;
    let meglio = m, w = 1e9; for (let t = da + 1; t < a; t += 1) { const c = inCorso(t) * 40 + Math.abs(t - m); if (c < w) { w = c; meglio = t; } } tagli.push(Math.max(meglio, tagli.at(-1)));
  }
  const vicini = gruppi.some(serrato) ? 2.5 : 6, r = [], libero = (p) => r.every((q) => Math.abs(q.t - p.t) >= vicini && !(p.t < q.fine - 1 && p.fine > q.t + 1)), suo = (p, i) => !pezzi || (p.t >= tagli[i] && p.t < (tagli[i + 1] ?? 1e9));
  // prima quelli letti bene, poi quelli che ha visto solo l'altro pezzo
  for (const giro of [true, false]) gruppi.forEach((g, i) => { for (const p of [...g].sort((a, b) => a.t - b.t)) if (suo(p, i) === giro && libero(p)) r.push({ ...p }); });
  return r.sort((a, b) => a.t - b.t);
}

// Chi vince, detto di passaggio mentre si cercano gli scambi (w, sicuro wc): vale poco preso da solo, ma sommato su tutto il game aiuta.
// Misurato su tre set veri: sotto 60 indovina 40 volte su 75, fra 60 e 70 42 su 59, da 70 in su 28 su 33
export const svelta = (c) => (c >= 65 ? 0.78 : c >= 60 ? 0.66 : 0.54);
export const fiducia = (sic) => Math.min(0.95, 0.5 + Math.max(0, sic - 40) * 0.0082);

// Prima di chiedere si mettono in ordine i game: si uniscono gli scambi divisi in due, si tolgono le prime palle sbagliate, si rimettono i punti che il video non fa vedere.
// Quello che si toglie senza una prova chiara si chiede, una domanda sola a game. Le letture dell'AI restano da parte in "letto", cosi' dopo ogni risposta si rifa' il conto da capo
// Uno scambio letto bene che non torna coi conti e' quasi sempre un punto vero (7 volte su 7 nelle partite di prova): si tiene senza chiedere. Si chiede solo se era incerto gia' in lettura
export function pareggia(tutti, parita, inizi = [0], foto = null, terzo = "normale") { return daChiSiParte(pareggiaGame(tutti, parita, inizi, terzo), inizi, foto); }
// Chi era vicino al telefono all'inizio. La prima coppia e' quella vicina nella foto, ma la foto puo' essere di dopo un cambio campo.
// Le maglie dicono chi c'era davvero in ogni game: se nel game della foto non tornano, sono state date alla coppia sbagliata e si girano
function daChiSiParte(r, inizi, foto) {
  const opposta = (x) => (x === "A" ? "B" : "A"), punti = r.filter((p) => p.t < (inizi[1] ?? 1e9) - 0.5 && !p.sospetto); for (const p of r) delete p.parte;
  if (!punti.length || !punti.some((p) => p.serve)) return r;
  const colori = punti.some((p) => p.chiVicino), game = []; for (const p of punti) { if (!game.length || p.nuovo === true) game.push({ da: p.t, a: p.fine, vicina: null }); const g = game.at(-1); g.a = p.fine; g.vicina ??= p.chiVicino ?? null; }
  if (!colori) game.forEach((g, k) => (g.vicina = Math.ceil(k / 2) % 2 ? "B" : "A")); let gira = false;
  if (foto != null) { const k = game.findIndex((g) => foto >= g.da - 3 && foto <= g.a + 2), dopo = game.findIndex((g) => g.da > foto), vicini = k >= 0 ? [game[k]] : dopo > 0 ? [game[dopo - 1], game[dopo]] : [game[dopo === 0 ? 0 : game.length - 1]]; gira = !vicini.some((g) => g.vicina === "A"); }
  if (gira && colori) for (const p of r) if (p.chiVicino) { p.letto ??= { serve: p.serve ?? null, lato: p.lato ?? null, chiVicino: p.chiVicino }; p.chiVicino = opposta(p.chiVicino); }
  punti[0].parte = gira ? opposta(game[0].vicina || "A") : game[0].vicina || "A"; return r;
}
function pareggiaGame(tutti, parita, inizi = [0], terzo = "normale") {
  let r = tutti; for (let giro = 0; giro < 8; giro++) { r = metti(r, parita, inizi, terzo); const s = r.filter((p) => p.sospetto && !p.forse && p.serve && p.lato && p.fine - p.t >= 3); if (!s.length) break; for (const p of s) { delete p.sospetto; p.confermato = true; } }
  return r;
}
function metti(tutti, parita, inizi, terzo) {
  const veri = tutti.filter((p) => !p.aggiunto).map(({ sospetto, letto, soloTb, ...x }) => ({ ...x, ...letto })), noti = veri.filter((p) => p.serve).length;
  if (!noti || noti < veri.length / 2) return tutti;
  if (!inizi.length) inizi = [0];
  const pezzi = inizi.map((da, k) => veri.filter((p) => p.t >= (k ? da - 0.5 : -1) && p.t < (inizi[k + 1] ?? 1e9) - 0.5)).filter((x) => x.length);
  return pezzi.flatMap((punti, quale) => {
    const quanti = punti.find((p) => p.finitoSet && p.quanti)?.quanti ?? null; const nelTb = punti.find((p) => p.finitoSet && p.quantiTb), detto = nelTb && soloTieBreak(punti, terzo === "tb7" ? 7 : 10, nelTb.quantiTb); // set non finito, ma si sa a quanto erano: i game interi devono essere quelli, piu' forse uno lasciato a meta'
    const parz = punti.find((p) => p.setNo && p.parz)?.parz, interi = parz ? parz.split("-").reduce((n, x) => n + Number(x), 0) : 0, chiudo = (v) => punti.map((p, i) => (i === punti.length - 1 ? { ...p, finito: v } : p)), pari = interi ? segmenta(chiudo(true), parita, interi) : null, mezzo = parz ? segmenta(chiudo(false), parita, interi + 1) : null, tenuto = !pari ? mezzo : !mezzo || pari.costo <= mezzo.costo + 0.5 ? pari : mezzo;
    let S = detto || tenuto || segmenta(punti, parita, quanti), secco = detto ? (terzo === "tb7" ? 7 : 10) : 0; if (!S) return punti; const colori = punti.some((p) => p.chiVicino), r = [];
    // Tutti vestiti uguali: le coppie lette dalle maglie litigano con chi batte e col cambio campo. Allora valgono solo le regole, e all'inizio vicino al telefono c'e' la prima coppia
    if (colori && !detto && !tenuto && punti.length >= 12 && S.costo > 6) { const Z = segmenta(punti.map((p) => ({ ...p, chiVicino: null })), parita, quanti); if (Z && S.costo - Z.costo > Math.max(6, 0.15 * punti.length)) S = Z; }
    // Il terzo video puo' essere un tie-break solo, a 10 o a 7. Le regole scelte dicono cosa aspettarsi, ma se chi batte racconta altro vince il video
    if (quale === 2 && !detto && !tenuto && quanti == null && punti.length <= 44) { const storto = (meta) => (terzo === "tb7" ? (meta === 10 ? 3 : 0) : meta === 7 ? (terzo === "super10" ? 3 : 0.5) : 0), T = [10, 7].map((meta) => ({ meta, x: soloTieBreak(punti, meta) })).filter((y) => y.x).sort((a, b) => a.x.costo + storto(a.meta) - b.x.costo - storto(b.meta))[0]; if (T && T.x.costo < S.costo + (terzo === "normale" ? -4 : 8)) { S = T.x; secco = T.meta; } }
    S.game.forEach((g, n) => {
      const messo = (t, k) => r.push({ t, fine: t, serve: g.di(k).serve, lato: g.di(k).lato, aggiunto: true, stima: true, ...(k === 1 ? { nuovo: true } : {}) }); let chiesto = g.punti.some((x) => punti[x.i].confermato), k0 = 0;
      for (const x of g.punti) {
        const p = punti[x.i], u = r.at(-1);
        if (x.via) { if (x.prezzo <= 1.8 || chiesto) { if (u && !u.aggiunto && x.i && p.t - punti[x.i - 1].fine <= 6.5 && u.t === punti[x.i - 1].t) u.fine = Math.max(u.fine, p.fine); } else { chiesto = true; r.push({ ...p, sospetto: true, serve: g.serve }); } continue; }
        const prec = x.i ? punti[x.i - 1].fine : Math.max(0, p.t - 40); for (let z = 0; z < x.prima; z++) messo(prec + (p.t - prec) * (z + 1) / (x.prima + 1), x.k - x.prima + z);
        const y = g.di(x.k), q = { ...p, serve: y.serve, lato: y.lato, nuovo: x.k === 1 }; if (colori) q.chiVicino = y.vicina;
        if (["serve", "lato", "chiVicino"].some((c) => (p[c] ?? null) !== (q[c] ?? null))) q.letto = { serve: p.serve ?? null, lato: p.lato ?? null, chiVicino: p.chiVicino ?? null };
        r.push(q); k0 = x.k;
      }
      // se manca l'ultimo, si mette prima di quello che si vede: le risposte di chi carica restano attaccate a uno scambio vero
      if (g.dopo && k0) { const u = r.pop(), da = r.at(-1)?.fine ?? Math.max(0, u.t - 30); for (let z = 0; z < g.dopo; z++) messo(da + (u.t - da) * (z + 1) / (g.dopo + 1), k0 + z); const y = g.di(k0 + g.dopo); r.push({ ...u, nuovo: false, serve: y.serve, lato: y.lato, ...(colori ? { chiVicino: y.vicina } : {}) }); }
    });
    if (secco && r.length) r[0].soloTb = secco; if (tenuto && r.length) r.at(-1).finito = tenuto === pari;
    return r;
  }).sort((a, b) => a.t - b.t);
}

// L'arbitro mette d'accordo le letture con le regole.
// Chi vince l'ultimo punto di un game vince il game, e quanti punti ha un game si sa da chi batte: quindi si chiede solo l'ultimo.
// Gli altri punti seguono dalle regole (6 punti = 4 a 2): il totale e' sicuro, l'ordine dentro il game no, e si segna "stima"
const SICURO = 85;
export function giudica(quali, m) {
  // quello che forse non e' un punto non si conta finche' chi carica non dice di si'
  for (const p of quali) if (p.sospetto) { p.v = null; p.dubbio = true; delete p.ultimo; delete p.ultimissimo; delete p.set; delete p.stima; }
  const punti = quali.filter((p) => !p.sospetto);
  // il terzo set puo' essere un tie-break solo, oppure un set intero anche se le regole dicevano altro: conta quello che si e' giocato
  const secco = quali.find((p) => p.soloTb)?.soloTb, terzo = (m.inizi?.length || 0) < 3 ? m.regole.terzo : secco === 7 ? "tb7" : secco ? "super10" : "normale";
  if (terzo !== m.regole.terzo) m = { ...m, regole: { ...m.regole, terzo } };
  // un video e' un set: dove finisce il video, se il set e' finito, finisce il set, e prima no
  const inizi = m.inizi?.length ? m.inizi : [0], setDi = (p) => { let k = 0; while (k + 1 < inizi.length && p.t >= inizi[k + 1] - 0.5) k++; return k; }, detto = {};
  punti.forEach((p) => { if (p.finitoSet) detto[setDi(p)] = true; else if (p.setNo) detto[setDi(p)] ??= false; });
  // dove chi carica ha detto il risultato, i game sono quelli: non si rimettono in discussione
  const saputi = {}; punti.forEach((p) => { if ((p.finitoSet && (p.quanti || p.quantiTb)) || (p.setNo && p.parz)) saputi[setDi(p)] = true; });
  const oss = punti.map((p, i) => {
    const f = p.vince ? fiducia(p.sic) : 0.5;
    const prima = punti[i - 1];
    const cambia = !!prima && p.serve && prima.serve && p.serve !== prima.serve && (i + 1 >= punti.length || punti[i + 1].serve === p.serve);
    return { vicini: p.vince === "lontani" ? 1 - f : f, serve: p.serve, lato: p.lato, nuovo: typeof p.nuovo === "boolean" ? p.nuovo : i === 0 ? null : cambia, deciso: typeof p.nuovo === "boolean", fisso: !!saputi[setDi(p)] && typeof p.nuovo === "boolean", chiVicino: p.chiVicino, finito: p.finito ?? null, set: p.finitoSet ? true : detto[setDi(p)] != null ? false : null, certo: p.certo || (!p.vince && !p.serve && !p.stima && p.v && !p.dubbio ? p.v : null) };
  });
  const part = partenze({ primo: m.primo, vicini: punti.find((p) => p.parte)?.parte ?? m.vicini, singolo: m.singolo });
  if (m.regole.salti) { const { salti, ...r } = m.regole; m = { ...m, regole: r }; }
  let e = arbitra(oss, m.regole, part), regola = null;
  // Sul 40 pari ogni gruppo gioca a modo suo: se la battuta non cambia quando dovrebbe, la regola e' un'altra. Serve una differenza netta
  if (punti.filter((p) => p.certo || p.sic >= 85 || p.serve).length >= 8) for (const parita of ["oro", "vantaggi", "star"]) {
    if (parita === m.regole.parita) continue;
    const x = arbitra(oss, { ...m.regole, parita }, part); if (x && (!e || x.l > e.l + 7) ) { e = x; regola = parita; }
  }
  if (!e) return null; if (regola) m = { ...m, regole: { ...m.regole, parita: regola } };
  const passi = e.passi, fine = passi.length - 1, stesso = (a, b) => a.set === b.set && a.game[0] === b.game[0] && a.game[1] === b.game[1];
  let da = fine; while (da > 0 && stesso(passi[da - 1], passi[fine])) da--; // dove comincia l'ultimo game
  const ultimo = (i) => (i < fine ? !stesso(passi[i], passi[i + 1]) : i === fine && fine - da >= 1 && punti[i].finito !== false);
  const chiave = punti.map((p, i) => i).filter((i) => i <= fine && ultimo(i)), s = solidita(oss, m.regole, part, e, chiave.filter((i) => !oss[i].certo));
  // se nessuno ha ancora detto o visto chi vince, i vincitori non si deducono dai cambi campo: si chiede
  const nessuno = punti.every((p) => !p.vince && !p.certo && !p.finitoSet);
  punti.forEach((p, i) => {
    const q = passi[i], u = !!q && ultimo(i);
    p.v = q ? q.vince : null;
    const letto = p.vince && q ? (p.vince === "vicini" ? q.vicini : altra(q.vicini)) : null;
    p.corretto = !oss[i].certo && letto !== null && letto !== p.v;
    p.solido = oss[i].certo ? 100 : s[i] ?? Math.round(100 * (p.vince && !p.corretto ? fiducia(p.sic) : 0.5));
    p.dubbio = (!oss[i].certo && u && (p.solido < SICURO || nessuno));
    p.ultimo = u; p.ultimissimo = u && i === fine;
    // il risultato di un set lo conferma sempre chi carica: e' un tocco, e mette a posto tutti i game
    const coda = !!q && !oss[i].certo && !p.setNo && !p.setBoh && (i === fine || setDi(punti[i + 1]) !== setDi(p)), finiti = coda ? chiave.filter((k) => setDi(punti[k]) === setDi(p)).length : 0;
    // anche quando dopo l'ultimo game l'app vede uno scambio in piu': quasi sempre e' ancora dentro il set
    if (coda && (u ? !p.stima : finiti >= (m.regole.gameSet || 6) - 1)) p.dubbio = true;
    // quanti game ha avuto il set si sa: se e' finito, il punteggio puo' essere uno solo
    delete p.set; if (coda && p.dubbio) { const g = m.regole.gameSet || 6, n = finiti; if (n >= g - 1) p.set = n >= g && n <= 2 * g - 2 ? `${g}-${n - g}` : n === 2 * g || n === 2 * g + 1 ? `${g + 1}-${n - g - 1}` : "?"; }
    // il tie-break giocato al posto del terzo set: si chiede com'e' finito, punti compresi
    if (secco && u && p.dubbio && setDi(p) === 2 && !p.setNo && !p.setBoh && (i === fine || setDi(punti[i + 1]) !== 2)) { const k = punti.filter((x) => setDi(x) === 2).length, l = k <= 2 * secco - 2 ? k - secco : (k - 2) / 2; p.set = Number.isInteger(l) && l >= 0 ? `${k - l}-${l}` : "?"; }
    p.stima = !oss[i].certo && !p.dubbio && (p.solido < SICURO || !!p.aggiunto);
    // l'ultimo game, se non e' finito o non si sa, non ha un totale: i suoi punti non si contano finche' nessuno li dice
    if (q && i >= da && !oss[i].certo && !p.dubbio && !p.vince && (fine - da < 1 || punti[fine].finito === false)) p.v = null;
    // un vincente e' della coppia che fa il punto, un errore dell'altra: se non torna il giocatore non e' affidabile
    if (p.chi != null && p.come !== "non si vede" && !p.chiCerto && p.v && coppiaDi(p.chi) !== (p.come === "vincente" ? p.v : altra(p.v))) { p.chi = null; if (p.corretto) p.come = "non si vede"; }
  });
  // Chi ha vinto i game e' deciso. Quello che l'AI ha detto di passaggio sui singoli scambi (w) serve solo a mettere i punti nell'ordine piu' probabile dentro ogni game: non decide mai un game
  if (punti.some((p) => p.w && !p.vince)) {
    const x = arbitra(oss.map((o, i) => (punti[i].w && !punti[i].vince && !o.certo && !chiave.includes(i) ? { ...o, vicini: punti[i].w === "lontani" ? 1 - svelta(punti[i].wc) : svelta(punti[i].wc) } : chiave.includes(i) && punti[i].v ? { ...o, certo: punti[i].v } : o)), m.regole, part);
    if (x && chiave.every((i) => x.passi[i]?.vince === passi[i].vince)) punti.forEach((p, i) => { if (p.v && x.passi[i] && !oss[i].certo && !chiave.includes(i)) p.v = x.passi[i].vince; });
  }
  // quattro punti e il game e' di chi ha fatto l'ultimo: sono tutti suoi, non e' una stima
  for (const i of chiave) { if (punti[i].dubbio) continue; let k = i; while (k > 0 && stesso(passi[k - 1], passi[i])) k--; if (i - k === 3 && !passi[i].tb) for (let j = k; j <= i; j++) punti[j].stima = false; }
  return { ordine: e.stato.ordine, vicini: passi[0]?.vicini ?? "A", stato: e.stato, letti: passi.length, regola, terzo, salti: e.stato.salti || null };
}

// Quello che legge chi carica: cosa e' successo e cosa fare, senza gergo
const FERMA = {
  rate_limited: "Troppe analisi in poco tempo. Attendi qualche minuto e tocca Riprendi, l'analisi riprende da questo punto.",
  usage_limit: "Servizio di analisi al momento non disponibile. Più tardi tocca Riprendi, l'analisi riprende da questo punto.",
  not_granted: "Per analizzare il video serve il consenso. Ricarica la pagina, tocca Riprendi e scegli Consenti.",
  session_expired: "Sessione scaduta. Accedi di nuovo e tocca Riprendi.",
  spenta: "Analisi automatica non attiva. Puoi segnare i punti a mano.",
  quota: "Minuti di analisi esauriti per questo mese.",
  sampling_disabled: "Analisi non disponibile per questo account.",
  images_unavailable: "Questa pagina non può leggere i video. Apri PitchEye Padel dal sito o dall'app.",
  image_rejected: "Una parte del video non è leggibile. Tocca Riprendi.",
  refused: "Una parte del video non è stata analizzata. Tocca Riprendi.",
  senza_video: "Per completare l'analisi serve di nuovo il video.",
  upstream_error: "Connessione interrotta. Tocca Riprendi, l'analisi riprende da questo punto.",
  invalid_json: "Una parte dei dati non è valida. Tocca Riprendi per ripetere solo quella parte.",
  video: "Qualità del video insufficiente.",
};
export const messaggio = (e) => FERMA[e?.reason] || FERMA[e?.code] || (e instanceof Error ? e.message : FERMA.upstream_error);

// L'ultimo array JSON valido in mezzo a quello che ha scritto il modello
export function leggiLista(x) {
  x = String(x || "");
  for (let j = x.lastIndexOf("]"); j >= 0; j = x.lastIndexOf("]", j - 1)) {
    for (let i = x.lastIndexOf("[", j); i >= 0; i = i ? x.lastIndexOf("[", i - 1) : -1) { if (!/^\[\s*[\]{[]/.test(x.slice(i, i + 40))) continue; try { const l = JSON.parse(x.slice(i, j + 1)); if (Array.isArray(l)) return l; } catch {} }
    if (j === 0) break;
  }
  return null;
}

// Il lavoro: ogni risposta arrivata resta in `lavoro`, quindi una pausa non fa ripagare niente
export function nuovoLavoro(scelta) {
  return { scelta, fase: "cerca", finestre: {}, punti: null, finali: {}, riletti: {}, chiamate: 0, letti: 0, scritti: 0, costo: 0, altri: 0, inizio: Date.now(), ms: 0 };
}

export async function analizza({ sorgente, m, lavoro, sample, avanza = () => {}, segnale, guarda = false, salva = async () => {}, dormi = (ms) => new Promise((ok) => { const x = setTimeout(ok, ms); segnale?.addEventListener("abort", () => { clearTimeout(x); ok(); }, { once: true }); }) }) {
  const lim = await sample.limits().catch(() => null);
  if (!lim?.images) throw { code: "images_unavailable" };
  const conFigure = !!m.figure?.punti?.some(Boolean);
  let maxImg = Math.max(2, Math.min(lim.images.maxCount || 4, 8) - (conFigure ? 1 : 0)), figure = null;
  const { da, a } = m.pezzo, s = lavoro.scelta; let area = m.area, vista = vistaCampo(m);
  const t0 = Date.now();
  let msPrima = lavoro.ms;
  const fermo = () => { if (segnale?.aborted) throw { code: "cancelled" }; };

  async function chiedi(testo, immagini, mod, sforzo, compito) {
    fermo();
    if (figure && compito.tipo !== "scheda") { immagini = [figure, ...immagini]; compito = { ...compito, figure: true }; }
    const r = await sample(testo, { images: immagini.map((i) => i.blob), model: mod, effort: sforzo, modelTier: mod.includes("opus") ? "complex" : mod.includes("haiku") ? "quick" : "default", signal: segnale, cache: { gcTime: 864e5 }, ...(sample.compiti ? { compito } : {}) });
    return conto(r, mod, sforzo, testo, immagini);
  }
  function conto(r, mod, sforzo, testo = "", immagini = []) {
    const letti = r.letti ?? immagini.reduce((n, i) => n + tokImg(i), 0) + testo.length / 3.4, scritti = r.scritti ?? r.text.length / 3.2 + PENSA[sforzo], c = modello(mod).costo;
    lavoro.chiamate++; lavoro.letti += Math.round(letti); lavoro.scritti += Math.round(scritti); lavoro.costo += r.costo ?? (letti * c[0] + scritti * c[1]) / 1e6; lavoro.vero = r.costo != null;
    if (r.modelApplied !== mod) lavoro.altri++;
    lavoro.ms = msPrima + Date.now() - t0;
    const l = leggiLista(r.text); if (l) return l;
    throw { code: "invalid_json" };
  }
  // due domande alla volta; al primo intoppo ci si ferma tenendo tutto quello che e' arrivato
  async function inFila(compiti, fai) {
    let k = 0, guasto = null;
    const corri = async () => { while (k < compiti.length && !guasto) { const c = compiti[k++]; try { await fai(c); } catch (e) { guasto ??= e; } } };
    await Promise.all(Array.from({ length: sample.insieme || 2 }, corri));
    if (guasto) throw guasto;
  }
  // il video si legge un pezzo alla volta
  let turno = Promise.resolve();
  const dalVideo = (f) => { const p = turno.then(() => { fermo(); if (!sorgente) throw { code: "senza_video" }; return f(); }); turno = p.catch(() => {}); return p; };

  // Uno sguardo al video, una volta sola. Se qui qualcosa va storto si va avanti: non deve mai bloccare un video buono
  if (guarda && !lavoro.scheda && !Object.keys(lavoro.finestre).length) {
    avanza({ fase: "guarda", n: 0, di: 1 });
    try { lavoro.scheda = pulisceScheda(await chiedi(domandaScheda(), [await dalVideo(() => sorgente.sguardo(da, a))], OCCHIO, "low", { passo: "scheda", tipo: "scheda" })); } catch (e) { if (e?.code === "cancelled") throw e; }
  }
  if (ferma(lavoro)) throw { code: "video" };
  // col telefono in mano si muove tutto, e il campo non si trova guardando cosa si muove: si usa quello visto a occhio, cosi' non si spende per il cielo
  const Q = lavoro.scheda?.riquadro; if (Q && m.area.giu - m.area.su > 85 && Q.giu - Q.su < 80) { area = Q; m = { ...m, area }; vista = vistaCampo(m); }
  if (conFigure && sorgente) figure = await dalVideo(() => sorgente.figure(m.figure, m.nomi)).catch((e) => { if (e?.code === "cancelled") throw e; return null; });
  m = { ...m, figure: !!figure };
  // La seconda occhiata agli scambi troppo lunghi. Se qualcosa va storto restano com'erano: non deve mai fermare un'analisi gia' riuscita
  async function riguarda() {
    lavoro.lunghi ??= sospetti(lavoro.punti, da, a); const resta = () => lavoro.lunghi.filter((x) => !x.punti && !x.salta), domanda = (x) => domandaPunti(m, x.da, x.a, true, false, true), compito = (x) => ({ passo: "trova", tipo: "punti", da: x.da, a: x.a, corta: true, riguarda: true });
    const foto = async (x) => { sorgente.preso = true; try { await sorgente.passo?.catch(() => {}); return await dalVideo(() => sorgente.ravvicinato(x.da, x.a, vista)); } finally { sorgente.preso = false; } };
    try {
      for (const x of resta()) { if (x.fila) continue; if (!sorgente) { x.salta = true; continue; } const img = await foto(x); fermo(); if (s.fila && sample.ritira) x.fila = await sample.lascia(domanda(x), { images: [img.blob], model: s.trova, effort: s.sforzo, signal: segnale, compito: compito(x) }); else x.punti = puliscePunti(await chiedi(domanda(x), [img], s.trova, s.sforzo, compito(x)), x.da, x.a, true); }
      if (resta().length) await salva();
      for (let giro = 0; resta().length && giro < 40; giro++) {
        avanza({ fase: "attesa", n: lavoro.lunghi.length - resta().length, di: lavoro.lunghi.length, riguarda: true }); const q = resta(), r = await sample.ritira(q.map((x) => x.fila), segnale); fermo();
        q.forEach((x, i) => { const y = r[i]; if (!y) return; delete x.fila; if (y.guasto) { x.salta = true; return; } try { x.punti = puliscePunti(conto(y, s.trova, s.sforzo), x.da, x.a, true); } catch { x.salta = true; } });
        if (r.some(Boolean)) await salva(); if (resta().length) { await dormi(giro < 10 ? 15000 : 40000); fermo(); }
      }
    } catch (e) { if (e?.code === "cancelled") throw e; console.warn("seconda occhiata", e?.message || e?.code || e); }
    lavoro.punti = dividi(lavoro.punti, lavoro.lunghi);
  }
  if (lavoro.fase === "cerca") {
    // pezzi tutti lunghi uguali: in un avanzo corto alla fine il modello non capisce dove si trova
    if (!lavoro.giro) { if (!sorgente) throw { code: "senza_video" }; const p = sorgente.passoPanoramica(vista); lavoro.passo = p.secondi; lavoro.largo = p.quanto ?? p.colonne; lavoro.rado = !!p.rado; lavoro.giro = giri(da, a, p, maxImg); }
    const finestre = lavoro.giro, passo = lavoro.passo, compito = (t, fin) => ({ passo: "trova", tipo: "punti", da: t, a: fin, corta: true, ...(lavoro.rado ? { rado: true } : {}) });
    const guarda1 = async (t, fin) => { const img = [], n = Math.max(1, Math.ceil((fin - t - 0.5) / passo)), q = lavoro.largo ? Math.ceil((fin - t) / n / lavoro.largo) * lavoro.largo : passo; for (let k = 0; k < n; k++) img.push(await dalVideo(() => sorgente.panoramica(t + k * q, vista, q, !!lavoro.rado))); return img; };
    const fatte = () => finestre.filter(([t]) => lavoro.finestre[t]).length;
    // A meta' prezzo: i pezzi si lasciano in fila e le risposte si ritirano dopo, anche se nel frattempo l'app si chiude
    if (s.fila && sample.ritira) {
      lavoro.fila ??= {};
      const mancano = () => finestre.filter(([t]) => !lavoro.finestre[t]), aspetto = () => mancano().filter(([t]) => lavoro.fila[t]), mandati = () => finestre.length - mancano().length + aspetto().length;
      if (mancano().some(([t]) => !lavoro.fila[t])) {
        avanza({ fase: "invia", n: mandati(), di: finestre.length });
        await inFila(mancano().filter(([t]) => !lavoro.fila[t]), async ([t, fin]) => {
          let img = await guarda1(t, fin), c = compito(t, fin); if (figure) { img = [figure, ...img]; c = { ...c, figure: true }; }
          fermo(); lavoro.fila[t] = await sample.lascia(domandaPunti(m, t, fin, true, !!lavoro.rado), { images: img.map((i) => i.blob), model: s.trova, effort: s.sforzo, signal: segnale, compito: c });
          avanza({ fase: "invia", n: mandati(), di: finestre.length });
        });
        await salva();
      }
      for (let giro = 0; aspetto().length; giro++) {
        avanza({ fase: "attesa", n: fatte(), di: finestre.length });
        const q = aspetto(), r = await sample.ritira(q.map(([t]) => lavoro.fila[t]), segnale); fermo();
        q.forEach(([t, fin], i) => { const x = r[i]; if (!x) return; delete lavoro.fila[t]; if (x.guasto) return; try { lavoro.finestre[t] = puliscePunti(conto(x, s.trova, s.sforzo), t, fin, fin === finestre.at(-1)[1]); } catch (e) { if (e?.code !== "invalid_json") throw e; } });
        if (r.some(Boolean)) await salva();
        if (aspetto().length) { await dormi(giro < 10 ? 15000 : 40000); fermo(); }
      }
    }
    avanza({ fase: "cerca", n: fatte(), di: finestre.length });
    await inFila(finestre.filter(([t]) => !lavoro.finestre[t]), async ([t, fin]) => {
      lavoro.finestre[t] = puliscePunti(await chiedi(domandaPunti(m, t, fin, true, !!lavoro.rado), await guarda1(t, fin), s.trova, s.sforzo, compito(t, fin)), t, fin, fin === finestre.at(-1)[1]);
      avanza({ fase: "cerca", n: fatte(), di: finestre.length });
    });
    lavoro.punti = unisci(finestre.map(([t]) => lavoro.finestre[t]), finestre);
    if (!lavoro.punti.length) throw new Error("Nessun punto trovato nel video. Controlla che si vedano il campo e tutti i giocatori.");
    lavoro.punti = ricuci(lavoro.punti); await riguarda(); lavoro.fase = "finali";
  }
  if (lavoro.fase === "pause") lavoro.fase = "finali"; // rimasta indietro da una versione di prima
  const punti = lavoro.punti;
  if (lavoro.fase === "finali" && !s.legge) lavoro.fase = "fatto"; // chi ha vinto lo dice chi carica, guardando le clip
  if (lavoro.fase === "finali") {
    const gruppo = Math.max(1, Math.min(3, Math.floor(maxImg / 2))), gruppi = [];
    for (let i = 0; i < punti.length; i += gruppo) gruppi.push(punti.slice(i, i + gruppo).map((_, k) => i + k));
    const letti = () => punti.filter((_, i) => i in lavoro.finali).length;
    avanza({ fase: "finali", n: letti(), di: punti.length });
    await inFila(gruppi.filter((g) => g.some((i) => !(i in lavoro.finali))), async (g) => {
      const img = [];
      for (const i of g) img.push(...(await dalVideo(() => sorgente.finale(punti[i].fine, area))));
      const r = pulisceFinali(await chiedi(domandaFinali(m, g.map((i) => punti[i])), img, s.legge, s.sforzo, { passo: "legge", tipo: "finali", punti: g.map((i) => ({ fine: punti[i].fine, serve: punti[i].serve })) }), g.length);
      g.forEach((i, k) => { lavoro.finali[i] = r[k]; });
      avanza({ fase: "finali", n: letti(), di: punti.length });
    });
    lavoro.fase = "dubbi";
  }
  const fuso = () => punti.map((p, i) => { const f = lavoro.riletti[i] || lavoro.finali[i]; return { ...p, ...(f || {}), chiVicino: f?.chiVicino || p.chiVicino, riletto: i in lavoro.riletti }; });
  let q = fuso(), g = giudica(q, m);
  if (lavoro.fase === "dubbi") {
    if (s.dubbi) {
      lavoro.daRileggere ??= q.map((p, i) => i).filter((i) => q[i].dubbio);
      const resto = lavoro.daRileggere, gruppo = Math.max(1, Math.min(2, Math.floor(maxImg / 4))), gruppi = [];
      for (let i = 0; i < resto.length; i += gruppo) gruppi.push(resto.slice(i, i + gruppo));
      const letti = () => resto.filter((i) => i in lavoro.riletti).length, fitto = maxImg >= 4;
      avanza({ fase: "dubbi", n: letti(), di: resto.length });
      await inFila(gruppi.filter((x) => x.some((i) => !(i in lavoro.riletti))), async (x) => {
        const img = [];
        for (const i of x) { img.push(...(await dalVideo(() => sorgente.finale(punti[i].fine, area)))); if (fitto) img.push(...(await dalVideo(() => sorgente.fitto(punti[i].fine, area)))); }
        const r = pulisceFinali(await chiedi(domandaFinali(m, x.map((i) => punti[i]), fitto), img, s.dubbi, s.sforzo, { passo: "dubbi", tipo: "finali", fitto, punti: x.map((i) => ({ fine: punti[i].fine, serve: punti[i].serve })) }), x.length);
        x.forEach((i, k) => { lavoro.riletti[i] = r[k] || lavoro.finali[i]; });
        avanza({ fase: "dubbi", n: letti(), di: resto.length });
      });
      q = fuso(); g = giudica(q, m);
    }
    lavoro.fase = "fatto";
  }
  lavoro.ms = msPrima + Date.now() - t0;
  return { punti: q, giudizio: g };
}

// Per trovare gli scambi il soffitto non serve: col telefono per terra il campo sta tutto in una fascia bassa
export const vistaCampo = (m) => {
  const a = m.ripresa === "terra" && m.area.giu <= 75 ? { ...m.area, su: Math.max(m.area.su, m.area.giu - 43) } : m.area, [sx, dx] = m.lati || [0, 100];
  return sx > a.sx || dx < a.dx ? { ...a, sx: Math.max(a.sx, sx), dx: Math.min(a.dx, dx) } : a;
};
// Chi ha la maglia dello stesso colore di un altro
export const maglieUguali = (l) => l.map((x, i) => !!x && l.some((y, k) => k !== i && y === x));
// Le tre fasi in una percentuale sola
export const percento = (x) => { if (!x) return 0; const [da, a] = x.riguarda ? [70, 90] : { guarda: [0, 1], invia: [1, 40], attesa: [40, 65], cerca: [1, 70], finali: [70, 92], dubbi: [92, 99] }[x.fase]; return Math.round(da + ((a - da) * x.n) / Math.max(1, x.di)); };

// Il video diviso in pezzi che si sovrappongono di 20 secondi, fino a quattro fogli e nove minuti per pezzo: i secondi guardati due volte si pagano due volte,
// e ogni pezzo in piu' ripaga la domanda e il ragionamento. Con pezzi cosi' si trovano gli stessi scambi di prima (1 gennaio 2027)
export function giri(da, a, p, maxImg = 4) {
  const T = a - da, O = 20, c = p.quanto ?? p.colonne, fogli = (l) => Math.max(1, Math.ceil((l - 0.5) / p.secondi)), max = Math.min(540, p.secondi * Math.min(maxImg, 4)), pieno = Math.max(c, Math.floor(max / fogli(max) / c) * c * fogli(max)), n = Math.max(1, Math.ceil((T - O) / (pieno - O)));
  // un pezzo finisce dove finiscono le sue immagini: se ne avanzava qualche riga, uno scambio visto li' finiva "fuori" e si perdeva
  let lungo = (T + O * (n - 1)) / n; lungo = Math.min(pieno, Math.ceil(lungo / fogli(lungo) / c) * c * fogli(lungo));
  const salto = n > 1 ? (T - lungo) / (n - 1) : 0; return Array.from({ length: n }, (_, i) => { const t = Math.round(da + i * salto); return [t, Math.min(a, t + lungo)]; });
}
// Quanto lavoro sara', prima di partire
export function preventivo({ sorgente, m, scelta }) {
  const sec = m.pezzo.a - m.pezzo.da, area = m.area, pp = sorgente.passoPanoramica(vistaCampo(m)), h = (l) => { const [, , w, y] = sorgente.ritaglio(area); return (l * y) / w; };
  const tk = (w, y) => Math.ceil(w / 28) * Math.ceil(y / 28), fogli = Math.ceil((sec / pp.secondi) * 1.05), punti = Math.max(1, Math.round(sec / 26)), l = sorgente.misuraFinale(area), tf = 2 * tk(l * 2, h(l) * 4);
  const c = (id, a, b) => { const k = modello(id).costo; return (a * k[0] + b * k[1]) / 1e6; }, e = (scelta.trova.includes("opus") ? PENSA_OPUS : PENSA)[scelta.sforzo];
  const sconto = scelta.fila && modello(scelta.trova).via.includes("anthropic") ? 0.5 : 1, nc = Math.ceil(sec / 500), nf = scelta.legge ? Math.ceil(punti / 3) : 0, nd = scelta.dubbi ? Math.ceil(punti * 0.15) : 0;
  return { punti, chiamate: nc + nf + nd, costo: sconto * c(scelta.trova, fogli * tk(pp.larg * pp.colonne, pp.alt * pp.righe) + nc * 900, nc * e + punti * 35) + (!nf ? 0 : c(scelta.legge, punti * tf + nf * 700, nf * (e + 250))) + (nd ? c(scelta.dubbi, nd * 2 * (2 * tf + 700), nd * (e + 200)) : 0), secondi: Math.round(sec * 0.35 + (nc * 40 + nf * 25 + nd * 25) / 2) };
}
