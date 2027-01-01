// Statistiche, classifica, medaglie, pass e sfide. Solo funzioni pure: nessuna schermata, nessun database.
import { coppiaDi, rigioca, risultato, ordineServizio } from "./regole.js";

export const COLPI = ["servizio", "risposta", "volee", "smash", "bandeja", "vibora", "pallonetto", "fondo", "uscita parete", "contropared", "non si vede"];
export const NOME_COLPO = { servizio: "Servizio", risposta: "Risposta", volee: "Volée", smash: "Smash", bandeja: "Bandeja", vibora: "Víbora", pallonetto: "Pallonetto", fondo: "Da fondo", "uscita parete": "Uscita di parete", contropared: "Contropared", "non si vede": "Non si vede" };

// Nell'uno contro uno il compagno non c'e': il suo posto e' "-"
export const NESSUNO = "-";
export const inCampo = (m) => m.giocatori.map((_, i) => i).filter((i) => m.giocatori[i] !== NESSUNO);
const ordinati = (m) => (m.punti || []).filter((p) => p.v);

// Rimette in fila una partita: ogni punto con chi serviva, il punteggio e la situazione
export function sviluppa(m) {
  const punti = ordinati(m);
  const r = rigioca(m.regole, m.ordine || ordineServizio(), m.vicini || "A", punti.map((p) => p.v));
  const passi = r.passi.map((q, i) => ({ ...punti[i], ...q, vince: punti[i].v }));
  return { passi, stato: r.stato, risultato: risultato(r.stato), vinta: r.stato.vinta || inTesta(r.stato) };
}
function inTesta(s) {
  const set = s.set.reduce((n, x) => n + (x[0] > x[1] ? 1 : -1), 0);
  const g = set || s.game[0] - s.game[1] || s.punti[0] - s.punti[1];
  return g > 0 ? "A" : g < 0 ? "B" : null;
}

const vuote = () => ({ partite: 0, vinte: 0, punti: 0, puntiVinti: 0, vincenti: 0, errori: 0, serviti: 0, servitiVinti: 0, risposti: 0, rispostiVinti: 0, gameServizio: 0, gameTenuti: 0, breakAvute: 0, breakFatte: 0, break: 0, breakContro: 0, breakSalvate: 0, qAvute: 0, qFatte: 0, qContro: 0, qSalvate: 0, qSerie: 0, stime: 0, decisivi: 0, decisiviVinti: 0, ace: 0, doppiFalli: 0, set: 0, setVinti: 0, game: 0, gameVinti: 0, durata: 0, scambi: 0, lungo: 0, serie: 0, colpi: {}, sbagli: {}, mvp: 0, voto: 0, senzaNome: 0 });

// null = da chiedere, "boh" = nessuno lo sa, [0 o 1, 2 o 3] = chi dei due batte per primo. Le partite di prima non ce l'hanno e restano com'erano
export const nonSaChiBatte = (m) => m.batte === null || m.batte === "boh";
export function tabellino(m) {
  const { passi, stato, vinta } = sviluppa(m);
  const t = m.giocatori.map(vuote);
  const serie = { A: 0, B: 0 };
  const dentro = (c) => (c === "A" ? [0, 1] : [2, 3]);
  let inizioGame = null;
  passi.forEach((p, i) => {
    const durata = p.fine > p.t ? p.fine - p.t : 0;
    serie[p.vince]++;
    serie[p.vince === "A" ? "B" : "A"] = 0;
    if (!p.tb && (i === 0 || passi[i - 1].evento.game)) inizioGame = p.battitore;
    for (let g = 0; g < 4; g++) {
      const c = coppiaDi(g), r = t[g], v = p.vince === c;
      r.punti++;
      r.puntiVinti += v;
      r.serie = Math.max(r.serie, serie[c]);
      if (durata) { r.durata += durata; r.scambi++; r.lungo = Math.max(r.lungo, durata); }
      if (p.serve === c) { if (p.battitore === g) { r.serviti++; r.servitiVinti += v; } } else { r.risposti++; r.rispostiVinti += v; }
      if (p.decisivo) { r.decisivi++; r.decisiviVinti += v; }
      if (p.pallaBreak) {
        if (p.serve === c) { r.breakContro++; r.breakSalvate += v; } else { r.breakAvute++; r.breakFatte += v; }
      }
      if (p.evento.game) { r.game++; r.gameVinti += p.evento.game === c; if (!p.tb && p.serve !== c) r.break += p.evento.game === c; }
      if (p.evento.set) { r.set++; r.setVinti += p.evento.set === c; }
    }
    if (p.evento.game && !p.tb && inizioGame != null) { t[inizioGame].gameServizio++; t[inizioGame].gameTenuti += p.evento.game === coppiaDi(inizioGame); }
    // un finale di cui non si sa chi: pesa meta' per uno sul voto della coppia, cosi' nessuno ci guadagna
    if (p.chi == null && p.come !== "non si vede") { const q = dentro(p.come === "vincente" ? p.vince : p.vince === "A" ? "B" : "A").filter((g) => m.giocatori[g] !== NESSUNO); for (const g of q) t[g].senzaNome += (p.come === "vincente" ? 1 : -1) / q.length; }
    if (p.chi != null) {
      const r = t[p.chi];
      const colpo = p.colpo || "non si vede";
      if (p.come === "vincente") { r.vincenti++; r.colpi[colpo] = (r.colpi[colpo] || 0) + 1; if (colpo === "servizio") r.ace++; }
      if (p.come === "errore") { r.errori++; r.sbagli[colpo] = (r.sbagli[colpo] || 0) + 1; if (colpo === "servizio") r.doppiFalli++; }
    }
  });
  // Dove l'ordine dentro il game e' ricostruito, quello che dipende dall'ordine e' una stima: sta a parte (q...), si fa vedere segnato e non fa vincere badge.
  // Misurato il 1 gennaio su 8 set veri senza nessuna clip: palle break con 0,9 di scarto su 3, punti di fila 0,8 su 5. Punti, servizio, risposta, break e turni restano giusti o a uno di scarto: quelli non sono stime
  const stimati = passi.filter((p) => p.stima).length;
  t.forEach((r) => { r.qAvute = r.breakAvute; r.qFatte = r.breakFatte; r.qContro = r.breakContro; r.qSalvate = r.breakSalvate; r.qSerie = r.serie; r.stime = +(stimati > 0); });
  if (stimati) t.forEach((r) => { r.serie = r.breakAvute = r.breakFatte = r.breakContro = r.breakSalvate = 0; });
  t.forEach((r, g) => {
    const v = vinta === coppiaDi(g);
    r.partite = 1; r.vinte = +v;
    r.voto = voto(r, v);
  });
  const mvp = passi.length && stimati <= passi.length / 3 ? t.map((r, g) => [r.voto, g]).filter(([, g]) => m.giocatori[g] !== NESSUNO).sort((a, b) => b[0] - a[0])[0][1] : null;
  if (mvp != null) t[mvp].mvp = 1;
  const squadre = ["A", "B"].map((c) => ({ ...somma(dentro(c).map((g) => t[g])), vincenti: passi.filter((p) => p.come === "vincente" && p.vince === c).length, errori: passi.filter((p) => p.come === "errore" && p.vince !== c).length }));
  if (nonSaChiBatte(m)) { t.forEach((r) => { r.serviti = r.servitiVinti = r.gameServizio = r.gameTenuti = 0; }); for (const p of passi) p.battitore = null; }
  return { giocatori: t, mvp, stimati, passi, stato, vinta, risultato: risultato(stato), squadre, anonimi: passi.filter((p) => p.chi == null && p.come !== "non si vede").length, nascosti: passi.filter((p) => p.come === "non si vede" && !p.stima && (p.visto || !p.ultimo)).length };
}

// Voto da 4 a 10: rendimento sui punti, saldo vincenti-errori, punti pesanti, vittoria
export function voto(r, vinta) {
  if (!r.punti) return 0;
  const k = Math.min(1, r.punti / 30);
  const saldo = (r.vincenti - r.errori + r.senzaNome) / r.punti;
  const resa = r.puntiVinti / r.punti - 0.5;
  const caldi = r.decisivi + r.qAvute + r.qContro; // con le palle break stimate sbaglia di 0,1. Lasciandole fuori sbagliava di 0,23
  const freddo = caldi ? (r.decisiviVinti + r.qFatte + r.qSalvate) / caldi - 0.5 : 0;
  const x = 6 + k * (saldo * 9 + resa * 5 + freddo * 1.2) + (vinta ? 0.5 : -0.2);
  return Math.round(Math.max(4, Math.min(10, x)) * 10) / 10;
}

export function somma(lista) {
  const r = vuote();
  for (const x of lista) for (const k in r) {
    if (k === "colpi" || k === "sbagli") for (const c in x[k]) r[k][c] = (r[k][c] || 0) + x[k][c];
    else if (k === "lungo" || k === "serie" || k === "qSerie") r[k] = Math.max(r[k], x[k]);
    else r[k] += x[k];
  }
  return r;
}
// Il risultato letto dalla parte di chi guarda: chi ha vinto legge i suoi game per primi
export const visto = (r, c) => (c === "B" ? String(r).replace(/(\d+)-(\d+)/g, "$2-$1") : r);
export const perc = (a, b) => (b ? Math.round((100 * a) / b) : null);

// ---------- l'overall ----------
// Come in PitchEye: ogni voce va da 60 a 99 su una scala fissa, sulle proprie partite. Con pochi punti si resta vicini a una media prudente
const SCALA = {
  vincere: [[0, 60], [25, 70], [40, 76], [50, 81], [60, 86], [70, 90], [80, 94], [90, 97], [100, 99]],
  punti: [[38, 60], [44, 70], [47, 76], [50, 81], [53, 86], [56, 90], [59, 94], [62, 97], [66, 99]],
  servizio: [[40, 60], [48, 70], [53, 76], [57, 81], [61, 86], [66, 90], [71, 94], [76, 97], [82, 99]],
  risposta: [[28, 60], [35, 70], [40, 76], [44, 81], [48, 86], [52, 90], [57, 94], [62, 97], [68, 99]],
  chiusura: [[15, 60], [25, 70], [33, 76], [40, 82], [47, 86], [54, 91], [60, 94], [66, 97], [75, 99]],
};
const inScala = (v, s) => { if (v <= s[0][0]) return s[0][1]; for (let i = 1; i < s.length; i++) if (v <= s[i][0]) { const [x0, y0] = s[i - 1], [x1, y1] = s[i]; return Math.round(y0 + ((v - x0) / (x1 - x0)) * (y1 - y0)); } return 99; };
const prudente = (a, b, base, peso) => (100 * (a + base * peso)) / (b + peso);
export const VOCI = [
  { id: "vincere", nome: "Vittorie", dice: "Quante partite vinci" }, { id: "punti", nome: "Punti", dice: "Quanti punti vince la tua coppia" },
  { id: "servizio", nome: "Servizio", dice: "I punti vinti quando batti tu" }, { id: "risposta", nome: "Risposta", dice: "I punti vinti quando battono gli altri" },
  { id: "chiusura", nome: "Chiusura", dice: "Più vincenti che errori" },
];
export function voci(t) {
  const v = { vincere: inScala(prudente(t.vinte, t.partite, 0.5, 6), SCALA.vincere), punti: inScala(prudente(t.puntiVinti, t.punti, 0.5, 60), SCALA.punti), servizio: t.serviti >= 4 ? inScala(prudente(t.servitiVinti, t.serviti, 0.55, 40), SCALA.servizio) : null, risposta: t.risposti >= 8 ? inScala(prudente(t.rispostiVinti, t.risposti, 0.45, 60), SCALA.risposta) : null, chiusura: t.vincenti + t.errori >= 5 ? inScala(prudente(t.vincenti, t.vincenti + t.errori, 0.4, 20), SCALA.chiusura) : null };
  return VOCI.map((x) => ({ ...x, v: v[x.id] }));
}
// Le tre voci migliori contano il doppio: chi e' forte in qualcosa non viene tirato giu' dalla voce piu' debole
export function overall(t) { if (!t.partite) return null; const l = voci(t).map((x) => x.v).filter((x) => x != null).sort((a, b) => b - a); let s = 0, p = 0; l.forEach((x, i) => { const w = i < 3 ? 2 : 1; s += x * w; p += w; }); return Math.round(s / p); }
export const overallNelTempo = (c) => c.partite.map((_, i) => overall(somma(c.partite.slice(0, i + 1).map((x) => x.r))));

// ---------- carriera ----------
export const pubblicate = (partite) => partite.filter((m) => m.stato === "pubblicata").sort((a, b) => a.quando - b.quando);

export function carriera(partite, giocatori) {
  const p = pubblicate(partite);
  const per = Object.fromEntries(giocatori.map((g) => [g.id, { id: g.id, partite: [], forza: 1000, prima: 1000, storia: [], fila: 0, filaMax: 0, coppie: {}, contro: {} }]));
  const prime = new Set();
  for (const m of p) {
    const tab = tabellino(m);
    const ids = m.giocatori, file = ids.map((id) => per[id]?.fila || 0), st = trimestre(m.quando), prima = !prime.has(st); prime.add(st);
    const f = ids.map((id) => per[id]?.forza ?? 1000), media = (x) => { const l = x.filter((g) => ids[g] !== NESSUNO); return l.reduce((n, g) => n + f[g], 0) / (l.length || 1); };
    const a = media([0, 1]), b = media([2, 3]);
    const atteso = 1 / (1 + 10 ** ((b - a) / 400));
    const esito = tab.vinta === "A" ? 1 : tab.vinta === "B" ? 0 : 0.5;
    const quota = tab.passi.length ? tab.squadre[0].puntiVinti / tab.squadre[0].punti : 0.5;
    const passo = 32 * (0.7 * (esito - atteso) + 0.3 * (quota - 0.5) * 4) * Math.min(1, 0.4 + tab.passi.length / 100);
    ids.forEach((id, g) => {
      const x = per[id]; if (!x) return;
      const c = coppiaDi(g), v = tab.vinta === c;
      x.prima = x.forza;
      x.forza = Math.round(x.forza + (c === "A" ? passo : -passo));
      x.storia.push({ id: m.id, quando: m.quando, forza: x.forza, voto: tab.giocatori[g].voto, vinta: v });
      x.partite.push({ m, tab, g, r: tab.giocatori[g], vinta: v });
      const altri = g < 2 ? [2, 3] : [0, 1], chiave = altri.map((k) => ids[k]).filter((k) => k && k !== NESSUNO).sort().join("+");
      if (v && altri.some((k) => file[k] >= 3)) x.guasta = (x.guasta || 0) + 1;
      if (v && x.persi?.has(chiave)) { x.rivincite = (x.rivincite || 0) + 1; x.persi.delete(chiave); } else if (chiave && tab.vinta && !v) (x.persi ??= new Set()).add(chiave);
      if (prima) x.apri = (x.apri || 0) + 1;
      x.fila = v ? x.fila + 1 : 0;
      x.filaMax = Math.max(x.filaMax, x.fila);
      const conta = (dove, k) => { if (!k || k === NESSUNO) return; const y = (dove[k] ??= { p: 0, v: 0 }); y.p++; y.v += v; };
      conta(x.coppie, ids[g ^ 1]);
      for (const k of g < 2 ? [2, 3] : [0, 1]) conta(x.contro, ids[k]);
    });
  }
  for (const id in per) { per[id].tot = somma(per[id].partite.map((x) => x.r)); per[id].ovr = overall(per[id].tot); }
  // chi ha chiuso il mese e la stagione da primo: serve una lega vera, almeno quattro persone che hanno giocato
  for (const [nome, chiave, min] of [["mesi", (q) => { const d = new Date(q); return `${d.getFullYear()}-${d.getMonth()}`; }, 3], ["stagioni", trimestre, 6]]) {
    const gruppi = {}, oggi = chiave(Date.now()); for (const x of Object.values(per)) for (const y of x.partite) { const k = chiave(y.m.quando); if (k !== oggi) ((gruppi[k] ??= {})[x.id] ??= []).push(y); }
    for (const g of Object.values(gruppi)) { const l = Object.entries(g); if (l.filter(([, y]) => y.length >= 2).length < 4) continue; const [id] = l.filter(([, y]) => y.length >= min).map(([k, y]) => [k, y.reduce((n, z) => n + z.r.voto, 0) / y.length, y.filter((z) => z.vinta).length]).sort((a, b) => b[1] - a[1] || b[2] - a[2])[0] || []; if (id) per[id][nome] = (per[id][nome] || 0) + 1; }
  }
  return per;
}

export const CLASSIFICHE = [
  { id: "overall", nome: "Overall", vale: (c) => c.ovr, testo: (v) => String(v), spiega: "Quanto sei forte, da 60 a 99" },
  { id: "vittorie", nome: "Vittorie", vale: (c) => c.tot.vinte || null, testo: (v) => String(v), spiega: "Partite vinte" },
  { id: "voto", nome: "Voto", vale: (c) => (c.partite.length ? c.tot.voto / c.partite.length : null), testo: (v) => v.toFixed(1).replace(".", ","), spiega: "Media dei voti partita" },
  { id: "vincenti", nome: "Vincenti", vale: (c) => c.tot.vincenti || null, testo: (v) => String(v), spiega: "Colpi che gli avversari non hanno rimandato" },
  { id: "saldo", nome: "Saldo", vale: (c) => (c.tot.vincenti + c.tot.errori ? c.tot.vincenti - c.tot.errori : null), testo: (v) => (v > 0 ? "+" + v : String(v)), spiega: "Vincenti meno errori" },
  { id: "servizio", nome: "Servizio", vale: (c) => (c.tot.serviti >= 4 ? perc(c.tot.servitiVinti, c.tot.serviti) : null), testo: (v) => v + "%", spiega: "Punti vinti quando serve, da 4 servizi in su" },
  { id: "risposta", nome: "Risposta", vale: (c) => (c.tot.risposti >= 4 ? perc(c.tot.rispostiVinti, c.tot.risposti) : null), testo: (v) => v + "%", spiega: "Punti vinti quando servono gli altri" },
  { id: "decisivi", nome: "Punti pesanti", stima: true, vale: (c) => { const n = c.tot.decisivi + c.tot.qAvute + c.tot.qContro; return n >= 3 ? perc(c.tot.decisiviVinti + c.tot.qFatte + c.tot.qSalvate, n) : null; }, testo: (v) => v + "%", spiega: "Punti secchi, palle break giocate e salvate" },
  { id: "smash", nome: "Smash", vale: (c) => c.tot.colpi.smash || null, testo: (v) => String(v), spiega: "Vincenti di smash" },
];
export function classifica(car, voce) {
  const d = CLASSIFICHE.find((c) => c.id === voce);
  return Object.values(car).map((c) => ({ id: c.id, v: d.vale(c) })).filter((x) => x.v != null).sort((a, b) => b.v - a.v);
}
export function coppie(car, minimo = 1) {
  const viste = {};
  for (const c of Object.values(car)) for (const [altro, x] of Object.entries(c.coppie)) viste[[c.id, altro].sort().join("+")] = { ids: [c.id, altro].sort(), ...x };
  return Object.values(viste).filter((x) => x.p >= minimo).sort((a, b) => b.v / b.p - a.v / a.p || b.v - a.v);
}

// ---------- badge ----------
export const LIVELLI = ["Bloccato", "Bronzo", "Argento", "Oro", "Hall of Fame", "Leggenda"];
export const CATEGORIE = { carriera: "Carriera", partita: "Partita", speciali: "Speciali" };
const M = (cat, id, nome, spiega, passi, vale) => ({ cat, id, nome, spiega, passi, vale }), FATTA = [1, 3, 8, 20, 50];
const inPartita = (c, f) => Math.max(0, ...c.partite.map((x) => f(x.r, x))), quante = (c, f) => c.partite.reduce((n, x) => n + (f(x) ? 1 : 0), 0), somme = (c, f) => c.partite.reduce((n, x) => n + f(x), 0);
// Quello che si legge da una partita una volta sola: i set visti da chi guarda e gli scambi lunghi
const letti = new WeakMap();
function fatti(x) {
  let o = letti.get(x.tab); if (!o) { o = { A: [], B: [], scambi: 0, lunghi: 0, game: { A: 0, B: 0 } }; letti.set(x.tab, o);
    for (const c of ["A", "B"]) { let io = 0, loro = 0, giu = 0; for (const p of x.tab.passi) { if (!p.evento.game) continue; p.evento.game === c ? (io++, o.game[c]++) : loro++; giu = Math.max(giu, loro - io); if (p.evento.set) { o[c].push({ vinto: p.evento.set === c, io, loro, giu, tb: !!p.tb && io + loro > 8 }); io = loro = giu = 0; } } }
    for (const p of x.tab.passi) { const d = p.fine - p.t; if (d > 0) { o.scambi++; if (d >= 20) o.lunghi++; } } }
  return { set: o[x.g < 2 ? "A" : "B"], game: o.game[x.g < 2 ? "A" : "B"], scambi: o.scambi, lunghi: o.lunghi };
}
const setVinti = (c, f) => somme(c, (x) => fatti(x).set.filter((q) => q.vinto && f(q)).length), ora = (x) => new Date(x.m.quando).getHours();
const filaSettimane = (c) => { const l = [...new Set(c.partite.map((x) => Math.round(lunedi(x.m.quando) / 6048e5)))].sort((a, b) => a - b); let m = 0, k = 0; l.forEach((v, i) => { k = i && v === l[i - 1] + 1 ? k + 1 : 1; m = Math.max(m, k); }); return m; };
export const MEDAGLIE = [
  M("carriera", "campo", "Di casa", "Partite giocate", [1, 5, 15, 40, 100], (c) => c.partite.length),
  M("carriera", "vinte", "Vincente", "Partite vinte", [1, 5, 12, 30, 75], (c) => c.tot.vinte),
  M("carriera", "fila", "In fiamme", "Vittorie di fila", [2, 3, 5, 8, 12], (c) => c.filaMax),
  M("carriera", "game", "Game in tasca", "Game vinti", [10, 50, 150, 400, 1000], (c) => somme(c, (x) => fatti(x).game)),
  M("carriera", "scambi", "Palla viva", "Scambi giocati", [100, 400, 1000, 2500, 6000], (c) => somme(c, (x) => fatti(x).scambi)),
  M("carriera", "servizio", "Turno blindato", "Game di servizio tenuti", [3, 15, 50, 150, 400], (c) => c.tot.gameTenuti),
  M("carriera", "break", "Rompi servizio", "Game vinti in risposta", [2, 10, 30, 80, 200], (c) => c.tot.break),
  M("carriera", "muro", "Muro", "Palle break salvate", [2, 10, 30, 80, 200], (c) => c.tot.breakSalvate),
  M("carriera", "oro", "Sangue freddo", "Punti secchi vinti", [2, 8, 25, 70, 180], (c) => c.tot.decisiviVinti),
  M("carriera", "vincenti", "Chiudi tu", "Vincenti in carriera", [10, 50, 150, 400, 1000], (c) => c.tot.vincenti),
  M("carriera", "smash", "Por tres", "Smash vincenti", [3, 15, 50, 150, 400], (c) => c.tot.colpi.smash || 0),
  M("carriera", "rete", "Padrone della rete", "Volée, bandeja e víbora vincenti", [5, 25, 80, 200, 500], (c) => ["volee", "bandeja", "vibora"].reduce((n, k) => n + (c.tot.colpi[k] || 0), 0)),
  M("carriera", "vetro", "Amico del vetro", "Vincenti in uscita di parete", [1, 5, 15, 40, 100], (c) => (c.tot.colpi["uscita parete"] || 0) + (c.tot.colpi.contropared || 0)),
  M("carriera", "coppia", "Anima gemella", "Vittorie con lo stesso compagno", [2, 5, 12, 30, 60], (c) => Math.max(0, ...Object.values(c.coppie).map((x) => x.v))),
  M("carriera", "tutti", "Con tutti", "Compagni diversi", [2, 4, 8, 15, 30], (c) => Object.keys(c.coppie).length),
  M("carriera", "circoli", "Giramondo", "Circoli diversi", [2, 4, 7, 12, 20], (c) => new Set(c.partite.map((x) => String(x.m.circolo || "").trim().toLowerCase()).filter(Boolean)).size),
  M("partita", "mvp", "MVP della partita", "Partite da migliore in campo", FATTA, (c) => c.tot.mvp),
  M("partita", "voto8", "Serata perfetta", "Partite con voto 8 o più", FATTA, (c) => quante(c, (x) => x.r.voto >= 8)),
  M("partita", "cappotto", "Cappotto", "Set vinti 6-0", FATTA, (c) => setVinti(c, (q) => !q.loro && q.io >= 4)),
  M("partita", "rimonta", "Rimonta", "Set vinti da almeno 3 game sotto", FATTA, (c) => setVinti(c, (q) => q.giu >= 3)),
  M("partita", "tiebreak", "Nervi saldi", "Tie-break vinti", FATTA, (c) => setVinti(c, (q) => q.tb)),
  M("partita", "terzo", "Al fotofinish", "Partite vinte al terzo set", FATTA, (c) => quante(c, (x) => x.vinta && fatti(x).set.length === 3)),
  M("partita", "chiusa", "Porta chiusa", "Partite senza perdere il servizio", FATTA, (c) => quante(c, (x) => x.r.gameServizio >= 2 && x.r.gameTenuti === x.r.gameServizio)),
  M("partita", "serie", "Filotto", "Punti di fila in una partita", [5, 7, 9, 12, 16], (c) => c.tot.serie),
  M("partita", "lungo", "Maratona", "Lo scambio più lungo, in secondi", [20, 30, 45, 60, 90], (c) => Math.round(c.tot.lungo)),
  M("partita", "polmoni", "Fiato d'acciaio", "Scambi oltre i 20 secondi", [5, 25, 80, 200, 500], (c) => somme(c, (x) => fatti(x).lunghi)),
  M("partita", "pulito", "Mano pulita", "Vincenti in più degli errori in una partita", [2, 5, 9, 14, 20], (c) => inPartita(c, (r) => r.vincenti - r.errori)),
  M("speciali", "benvenuto", "Benvenuto", "Sei entrato in PitchEye Padel", [1], () => 1),
  M("speciali", "mese", "MVP del mese", "Mesi chiusi da migliore della lega", [1, 3, 6, 12, 24], (c) => c.mesi || 0),
  M("speciali", "campione", "Campione di stagione", "Stagioni chiuse da primo", [1, 2, 4, 8, 12], (c) => c.stagioni || 0),
  M("speciali", "costanza", "Ogni settimana", "Settimane di fila in campo", [2, 4, 8, 16, 30], filaSettimane),
  M("speciali", "guasta", "Guastafeste", "Vittorie contro chi ne aveva vinte 3 di fila", [1, 3, 6, 12, 25], (c) => c.guasta || 0),
  M("speciali", "rivincita", "Rivincita", "Vittorie contro chi ti aveva battuto", FATTA, (c) => c.rivincite || 0),
  M("speciali", "apri", "Apripista", "Stagioni in cui c'eri alla prima partita", [1, 3, 6, 10, 16], (c) => c.apri || 0),
  M("speciali", "notte", "Luci accese", "Partite dopo le 21", [1, 5, 15, 40, 100], (c) => quante(c, (x) => ora(x) >= 21 || ora(x) < 4)),
  M("speciali", "alba", "Prima del caffè", "Partite prima delle 10", [1, 3, 8, 20, 50], (c) => quante(c, (x) => ora(x) >= 4 && ora(x) < 10)),
];
export const medaglie = (c) => MEDAGLIE.map((d) => { const v = d.vale(c); const l = d.passi.filter((p) => v >= p).length; return { ...d, v, livello: l, prossimo: d.passi[l] ?? null }; });

// ---------- pass ----------
export const PASS = { livelli: 30, giorno: 100, partita: 20, prima: 50, tetto: 4, giorni: 4, costo: (l) => Math.round((25 + ((l - 1) * 30) / 29) / 5) * 5 };
export const puntiPer = (l) => { let s = 0; for (let i = 1; i <= l; i++) s += PASS.costo(i); return s; };
export function livelloPass(punti) {
  let l = 0;
  while (l < PASS.livelli && punti >= puntiPer(l + 1)) l++;
  return { livello: l, dentro: punti - puntiPer(l), costo: l < PASS.livelli ? PASS.costo(l + 1) : 0 };
}
// Come su PitchEye il pass conta quanto ci sei, non quanto vinci: chi gioca lo stesso giorno prende gli stessi punti
// x2 = quando si sono attivati i bonus: ognuno raddoppia la prima giornata giocata da quel giorno in poi
const mezzanotte = (ms) => new Date(ms).setHours(0, 0, 0, 0);
export function giornatePass(c, stagione, x2 = []) {
  const giorni = new Map(), settimane = {};
  for (const x of c?.partite || []) {
    if (x.m.quando < stagione.da || x.m.quando > stagione.a) continue;
    const g = mezzanotte(x.m.quando), w = lunedi(x.m.quando);
    if (!giorni.has(g)) { settimane[w] = (settimane[w] || 0) + 1; const piena = settimane[w] > PASS.giorni; giorni.set(g, { n: piena ? PASS.tetto : 0, punti: piena ? 0 : PASS.giorno + (settimane[w] === 1 ? PASS.prima : 0) }); }
    const q = giorni.get(g); if (++q.n <= PASS.tetto) q.punti += PASS.partita;
  }
  // si guardano tutte le giornate, anche degli altri mesi: un bonus gia' usato a gennaio non torna a febbraio
  const tutte = [...new Set((c?.partite || []).map((x) => mezzanotte(x.m.quando)))].sort((a, b) => a - b), doppie = new Set(); let attesa = null;
  for (const t of [...x2].sort((a, b) => a - b)) { const g = tutte.find((d) => d >= mezzanotte(t) && !doppie.has(d)); if (g != null) doppie.add(g); else attesa = t; }
  for (const [g, q] of giorni) if (doppie.has(g)) q.doppia = true;
  return { giorni, attesa };
}
export const puntiPass = (c, stagione, x2) => [...giornatePass(c, stagione, x2).giorni.values()].reduce((n, q) => n + q.punti * (q.doppia ? 2 : 1), 0);
// I trimestri contano per i badge
export const trimestre = (ora = Date.now()) => { const d = new Date(ora); return `${d.getFullYear()}-${Math.floor(d.getMonth() / 3) + 1}`; };
// Il pass dura un mese, come su PitchEye. Quello dell'autunno 2026 era ancora di tre mesi e tiene il suo nome
const PASS_NOMI = ["Sotto zero", "Carnevale", "Primi fiori", "Sole e vetro", "Maggio a rete", "Por tres", "Racchetta e mare", "Estate piena", "Si ricomincia", "Foglie in campo", "Luci accese", "Natale indoor"];
export function stagione(ora = Date.now()) {
  const d = new Date(ora), a = d.getFullYear(), m = d.getMonth();
  if (a < 2027) { const t = Math.floor(m / 3); return { id: `${a}-${t + 1}`, nome: ["Inverno indoor", "Primavera sul vetro", "Estate por tres", "Autunno di rete"][t], da: new Date(a, t * 3, 1).getTime(), a: new Date(a, t * 3 + 3, 1).getTime() - 1 }; }
  return { id: `${a}-${String(m + 1).padStart(2, "0")}`, nome: PASS_NOMI[m], da: new Date(a, m, 1).getTime(), a: new Date(a, m + 1, 1).getTime() - 1 };
}

// ---------- sfide della settimana ----------
export const lunedi = (ora = Date.now()) => { const d = new Date(ora); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getTime(); };
const S = (id, testo, meta, conta, premio, rarita) => ({ id, testo, meta, conta, premio, rarita });
const tot = (k) => (xs) => xs.reduce((n, x) => n + x.r[k], 0);
const CATALOGO = [
  S("due", "Gioca 2 partite", 2, (xs) => xs.length, 5, "comune"),
  S("vinci", "Vinci una partita", 1, (xs) => xs.filter((x) => x.vinta).length, 5, "comune"),
  S("vinc8", "Fai 8 vincenti in settimana", 8, tot("vincenti"), 5, "comune"),
  S("tieni3", "Tieni 3 turni di servizio", 3, tot("gameTenuti"), 5, "comune"),
  S("smash3", "Chiudi 3 punti di smash", 3, (xs) => xs.reduce((n, x) => n + (x.r.colpi.smash || 0), 0), 10, "raro"),
  S("break3", "Vinci 3 game in risposta", 3, tot("break"), 10, "raro"),
  S("rete6", "Fai 6 vincenti a rete", 6, (xs) => xs.reduce((n, x) => n + ["volee", "bandeja", "vibora"].reduce((a, k) => a + (x.r.colpi[k] || 0), 0), 0), 10, "raro"),
  S("salva3", "Salva 3 palle break", 3, tot("breakSalvate"), 10, "raro"),
  S("saldo4", "Chiudi una partita con saldo +4", 4, (xs) => Math.max(0, ...xs.map((x) => x.r.vincenti - x.r.errori)), 20, "epico"),
  S("mvp1", "Diventa MVP di una partita", 1, tot("mvp"), 20, "epico"),
  S("fila7", "Vinci 7 punti di fila", 7, (xs) => Math.max(0, ...xs.map((x) => x.r.serie)), 20, "epico"),
  S("voto8", "Prendi un voto da 8 in su", 8, (xs) => Math.max(0, ...xs.map((x) => x.r.voto)), 30, "leggendario"),
  S("vetro2", "Fai 2 vincenti di parete", 2, (xs) => xs.reduce((n, x) => n + (x.r.colpi["uscita parete"] || 0), 0), 30, "leggendario"),
  S("tre", "Vinci 3 partite di fila", 3, (xs) => { let a = 0, b = 0; for (const x of xs) { a = x.vinta ? a + 1 : 0; b = Math.max(a, b); } return b; }, 30, "leggendario"),
];
export function sfide(c, ora = Date.now()) {
  const da = lunedi(ora), n = Math.round(da / 6048e5);
  const xs = (c?.partite || []).filter((x) => x.m.quando >= da && x.m.quando < da + 6048e5);
  return ["comune", "raro", "epico", "leggendario"].map((r, i) => {
    const l = CATALOGO.filter((s) => s.rarita === r), s = l[(n + i) % l.length], v = xs.length ? s.conta(xs) : 0;
    return { ...s, chiave: `${da}-${s.id}`, v: Math.min(v, s.meta), fatta: v >= s.meta };
  });
}

// I due premi fissi di ogni settimana, e da quante settimane di fila si gioca
export function fisse(c, ora = Date.now()) {
  const da = lunedi(ora), tutte = c?.partite || [], xs = tutte.filter((x) => x.m.quando >= da && x.m.quando < da + 6048e5), sett = new Set(tutte.map((x) => lunedi(x.m.quando)));
  let w = da, serie = 0; if (!sett.has(w)) w = lunedi(w - 864e5); while (sett.has(w)) { serie++; w = lunedi(w - 864e5); }
  const una = (id, meta, v, premio) => ({ id, meta, v: Math.min(v, meta), premio, fatta: v >= meta, chiave: `${da}-${id}` });
  return { da, serie, gioca: una("gioca", 3, xs.length, 20), vinci: una("vinci", 2, xs.filter((x) => x.vinta).length, 30) };
}

// ---------- confronto dei modelli ----------
export function confronta(veri, letti) {
  const usati = new Set(), coppie = [];
  const d = [];
  veri.forEach((v, i) => letti.forEach((p, j) => { const x = Math.abs(v.t - p.t); if (x <= 12 || (p.t - 5 <= v.t && v.t <= p.fine)) d.push([x, i, j]); }));
  const pi = new Set();
  for (const [, i, j] of d.sort((a, b) => a[0] - b[0])) if (!pi.has(i) && !usati.has(j)) { pi.add(i); usati.add(j); coppie.push([i, j]); }
  const giusti = coppie.filter(([i, j]) => veri[i].v === letti[j].v).length;
  const come = coppie.filter(([i]) => veri[i].come && veri[i].come !== "non si vede");
  const chi = coppie.filter(([i]) => veri[i].chi != null);
  const sbagli = [...coppie.filter(([i, j]) => veri[i].v !== letti[j].v).map(([i, j]) => ({ tipo: "vince", vero: veri[i], letto: letti[j] })), ...veri.filter((_, i) => !pi.has(i)).map((vero) => ({ tipo: "perso", vero })), ...letti.filter((_, j) => !usati.has(j)).map((letto) => ({ tipo: "inventato", letto }))].sort((a, b) => (a.vero || a.letto).t - (b.vero || b.letto).t);
  const inv = letti.length - coppie.length;
  return { giusti, sbagli, qualita: perc(giusti, veri.length + inv), comeN: come.length, comeOk: come.filter(([i, j]) => veri[i].come === letti[j].come).length, chiN: chi.length, chiOk: chi.filter(([i, j]) => veri[i].chi === letti[j].chi).length, veri: veri.length, trovati: coppie.length, inventati: inv, vince: perc(giusti, veri.length), come: perc(come.filter(([i, j]) => veri[i].come === letti[j].come).length, come.length), chi: perc(chi.filter(([i, j]) => veri[i].chi === letti[j].chi).length, chi.length) };
}

// ---------- quello che un appassionato vuole sapere ----------
// Gli scambi per durata, chi parte bene nel game, come va quando scotta. l = [{ tab, g }]
export const DURATE = [{ nome: "Corti", testo: "fino a 6 s", fino: 6 }, { nome: "Medi", testo: "da 6 a 12 s", fino: 12 }, { nome: "Lunghi", testo: "oltre 12 s", fino: 1e9 }];
// Ogni voce e' [quanti, vinti, quanti sono stime]. Si contano tutti gli scambi: tenendo solo quelli sicuri lo sbaglio era piu' del doppio, perche' restavano quasi solo le fini dei game
export function momenti(l) {
  const z = () => [0, 0, 0], o = { durate: DURATE.map(z), primo: z(), sotto: z(), sopra: z(), pesanti: z(), set: [z(), z(), z()] }; let q = 0; const su = (k, v) => { k[0]++; k[1] += v; k[2] += q; };
  for (const { tab, g } of l) {
    const c = coppiaDi(g), i = c === "A" ? 0 : 1;
    tab.passi.forEach((p, n) => {
      const v = p.vince === c, d = p.fine - p.t; q = +!!p.stima;
      if (d > 0) su(o.durate[DURATE.findIndex((x) => d <= x.fino)], v);
      if (n === 0 || tab.passi[n - 1].evento.game) su(o.primo, v);
      if (!p.tb && p.punti) { const a = p.punti[i], b = p.punti[1 - i]; if (a < b) su(o.sotto, v); else if (a > b) su(o.sopra, v); }
      if (p.decisivo || p.pallaBreak) su(o.pesanti, v);
      if (o.set[p.set - 1]) su(o.set[p.set - 1], v);
    });
  }
  return o;
}
// Un colpo alla volta: quanti punti chiude e quanti ne regala
export function perColpo(r) {
  return COLPI.filter((c) => c !== "non si vede").map((c) => ({ id: c, nome: NOME_COLPO[c], bene: r.colpi[c] || 0, male: r.sbagli[c] || 0 })).filter((c) => c.bene + c.male).sort((a, b) => b.bene + b.male - (a.bene + a.male));
}
