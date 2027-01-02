// Le partite proposte: quando, dove (anche col link di Maps), uno contro uno o due contro due, chi c'e', chi forse e chi no. Come su PitchEye
import { S, gio, io, admin, scrive, lega, salvaUscita, togli, avvisa, nuovoId } from "./dati.js";
import { e, bt, icona, intesta, avatar, nulla } from "./ui.js";
import { leggi, scrivi } from "./ricordo.js";
import { condividi, tocco } from "./telefono.js";
import { conServer, casa } from "./store.js";

let app; export const collega = (a) => { app = a; };
const $ = (id) => document.getElementById(id), ORA = 36e5;

// ---------- il posto: un nome, e se c'e' il link di Google Maps ----------
const LINK = /https?:\/\/\S+/gi, MAPS = /^https?:\/\/(maps\.app\.goo\.gl|goo\.gl\/maps|(www\.)?google\.[a-z]{2,3}(\.[a-z]{2})?\/maps|maps\.google\.[a-z]{2,3}(\.[a-z]{2})?)([/?#]|$)/i;
export function posto(t = "") { const l = String(t).match(LINK) || [], mappa = l.find((x) => MAPS.test(x)) || "", nome = l.reduce((s, x) => s.replace(x, " "), String(t)).replace(/\s+/g, " ").replace(/^[\s,;:-]+|[\s,;:-]+$/g, ""); return { nome: nome || (mappa ? "Posizione su Maps" : ""), mappa }; }
export function erroreDiPosto(t) { const l = String(t).match(LINK) || [], n = posto(t).nome; return l.length > 1 ? "Inserisci un solo link" : l.some((x) => !MAPS.test(x)) ? "Usa un link di Google Maps" : n.length < 2 ? "Inserisci il luogo" : n.length > 60 ? "Nome troppo lungo" : ""; }

// ---------- quello che serve sapere di una proposta ----------
export const postiDi = (u) => (u.formato === 1 ? 2 : 4);
const FORMATO = { 1: "1 contro 1", 2: "2 contro 2" }, formatoDi = (u) => FORMATO[u.formato === 1 ? 1 : 2];
export const mancano = (u) => Math.max(0, postiDi(u) - u.chi.length);
const mia = (u) => (u.chi.includes(S.mio.io) ? "si" : u.forse?.includes(S.mio.io) ? "forse" : u.no?.includes(S.mio.io) ? "no" : "");
const gestisco = (u) => scrive() && (u.da === S.mio.io || admin());
export const prossime = () => S.uscite.filter((u) => u.quando > Date.now() - 2 * ORA).sort((a, b) => a.quando - b.quando);
const F = (o) => (ms) => new Intl.DateTimeFormat("it-IT", o).format(ms), sett = F({ weekday: "short" }), mese = F({ month: "short" }), ora = F({ hour: "2-digit", minute: "2-digit" }), lungo = F({ weekday: "long", day: "numeric", month: "long" });
const quandoDetto = (ms) => `${lungo(ms)} alle ${ora(ms)}`, breve = (ms) => `${F({ weekday: "short", day: "numeric", month: "short" })(ms)} alle ${ora(ms)}`;
const nomi = (l) => l.map((x) => e(x === S.mio.io ? "Tu" : gio(x).nome)).join(", ");

export function cartaUscita(u, corta) {
  const p = posto(u.posto), n = postiDi(u), m = mancano(u), io_ = mia(u), d = new Date(u.quando), dentro = u.chi.slice(0, n), riserve = u.chi.slice(n), cura = !corta && gestisco(u), via = u.quando < Date.now();
  const casella = (i) => { const x = dentro[i], g = x && gio(x); return x ? `<a class="or-p" href="#profilo-${x}">${avatar(g)}<small>${x === S.mio.io ? "Tu" : e(g.nome)}</small></a>` : cura && !via ? `<button class="or-p" data-f="orPorta:${u.id}" aria-label="Aggiungi giocatore"><i class="or-v">${icona("piu")}</i><small>Libero</small></button>` : `<span class="or-p"><i class="or-v"></i><small>Libero</small></span>`; };
  const altri = [riserve.length ? `<span>Riserve: <b>${nomi(riserve)}</b></span>` : "", u.forse?.length ? `<span>Forse: <b>${nomi(u.forse)}</b></span>` : "", !corta && u.no?.length ? `<span>No: <b>${nomi(u.no)}</b></span>` : ""].filter(Boolean).join("");
  return `<section class="carta or ${m ? "" : "piena"}">${m ? "" : `<p class="or-ok">${icona("ok", "p")}${via ? "Partita in corso" : "Giocatori al completo"}</p>`}
  <div class="or-t"><span class="or-d"><small>${sett(d)}</small><b class="n">${d.getDate()}</b><small>${mese(d)}</small></span><span class="or-q"><span class="riga tra"><b class="n">${ora(d)}</b>${m ? `<span class="et cam">${m === 1 ? "1 posto libero" : `${m} posti liberi`}</span>` : ""}</span><span class="or-l">${icona("posto", "p")}<b>${e(p.nome) || "Luogo da definire"}</b></span></span></div>
  <div class="or-r"><span class="et">${formatoDi(u)}</span>${p.mappa ? `<a class="et cam or-m" href="${e(p.mappa)}" target="_blank" rel="noopener noreferrer">${icona("posto", "p")}Apri in Maps</a>` : ""}</div>
  <div class="or-g ${n === 2 ? "due-p" : ""}">${Array.from({ length: n }, (_, i) => casella(i)).join("")}</div>${altri ? `<p class="or-a">${altri}</p>` : ""}${u.nota && !corta ? `<p class="or-n">${avatar(gio(u.da), "pi")}<span>${e(u.nota)}</span></p>` : ""}
  ${scrive() && !via ? `<div class="segm or-s" role="group" aria-label="La tua risposta">${[["si", "Partecipo"], ["forse", "Forse"], ["no", "No"]].map(([k, t]) => `<button aria-pressed="${io_ === k}" class="${io_ === k ? `on ${k}` : ""}" data-f="orDico:${u.id}:${k}">${t}</button>`).join("")}</div>` : ""}
  ${corta ? "" : `<div class="or-c"><button class="bt s" data-f="orManda:${u.id}">${icona("condividi", "p")}Condividi</button>${cura ? `${via ? "" : `<button class="bt s" data-f="orSposta:${u.id}">${icona("matita", "p")}Cambia</button>`}<button class="bt s" data-f="orVia:${u.id}">${icona("cestino", "p")}Annulla</button>` : ""}</div>`}</section>`;
}
export function organizza() {
  const l = prossime();
  return intesta("Organizza", "home") + `<main>${scrive() ? bt("Proponi partita", "proponi", "g largo", "calendario") : ""}${l.map((u) => cartaUscita(u)).join("") || nulla("Nessuna partita in programma", "Proponi giorno e orario, la vede tutta la lega", "", io()?.skin)}</main>`;
}

// ---------- il foglio per proporre ----------
const B = {}; // la bozza
const GIORNI = 42, due = (n) => String(n).padStart(2, "0"), chiaveG = (d) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`;
const quandoB = () => { const [a, m, g] = B.giorno.split("-").map(Number), [h, k] = B.ora.split(":").map(Number); return new Date(a, m - 1, g, h, k).getTime(); };
const recenti = () => { let l = []; try { l = JSON.parse(leggi("padel-campi")) || []; } catch {} return [...new Set([...l, ...[...S.uscite].sort((a, b) => b.quando - a.quando).map((u) => u.posto), lega()?.circolo].filter(Boolean))].slice(0, 4); };
const manca = () => (quandoB() < Date.now() ? "Orario già passato" : erroreDiPosto(B.posto));
function foglio(tieni) {
  const oggi = new Date(), gg = Array.from({ length: GIORNI }, (_, i) => new Date(oggi.getFullYear(), oggi.getMonth(), oggi.getDate() + i)), r = recenti().filter((x) => x !== B.posto.trim()).slice(0, 3), x = document.querySelector(".or-gg")?.scrollLeft, y = document.querySelector(".foglio")?.scrollTop, err = manca(), gia = prossime().find((u) => u.id !== B.id && chiaveG(new Date(u.quando)) === B.giorno);
  app.foglio(`<div class="riga tra"><h2>${B.id ? "Modifica partita" : "Nuova partita"}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>
  <div class="or-gg" role="radiogroup" aria-label="Giorno">${gg.map((d, i) => { const k = chiaveG(d), on = k === B.giorno; return `<button role="radio" aria-checked="${on}" class="${on ? "on" : ""}" data-f="orGiorno:${k}" aria-label="${lungo(d)}"><small>${i ? sett(d) : "oggi"}</small><b class="n">${d.getDate()}</b><small>${mese(d)}</small></button>`; }).join("")}</div>
  <div class="carta or-o"><button class="tondo" data-f="orOra:-30" aria-label="Mezz'ora prima">${icona("meno")}</button><label><b class="n" id="or-ora">${B.ora}</b><small id="or-sub">${gia ? `Altra partita alle ${ora(gia.quando)}` : lungo(quandoB())}</small><input type="time" id="or-t" value="${B.ora}" step="300" aria-label="Scegli l'orario"></label><button class="tondo" data-f="orOra:30" aria-label="Mezz'ora dopo">${icona("piu")}</button></div>
  <div class="segm" role="group" aria-label="Numero di giocatori">${[2, 1].map((n) => `<button aria-pressed="${B.formato === n}" class="${B.formato === n ? "on" : ""}" data-f="orFormato:${n}">${FORMATO[n]}</button>`).join("")}</div>
  <label class="or-i">${icona("posto")}<input type="text" id="or-p" maxlength="400" placeholder="Luogo o link di Google Maps" aria-label="Luogo" enterkeyhint="done" value="${e(B.posto)}"></label>
  ${r.length ? `<div class="or-rec">${r.map((x, i) => `<button class="chip" data-f="orCampo:${i}">${e(posto(x).nome)}</button>`).join("")}</div>` : ""}
  ${B.conNota ? `<label class="or-i">${icona("scrivi")}<input type="text" id="or-n" maxlength="140" placeholder="Nota per i giocatori" aria-label="Nota" value="${e(B.nota)}"></label>` : `<button class="or-piu" data-f="orNota">${icona("piu", "p")}Aggiungi nota</button>`}
  <button class="bt g largo" id="or-via" data-f="orVai" ${err ? "disabled" : ""}>${err || (B.id ? "Salva modifiche" : "Proponi partita")}</button>`);
  B.rec = r; const s = document.querySelector(".or-gg"), sc = document.querySelector(".foglio"); if (tieni && x != null) { s.scrollLeft = x; sc.scrollTop = y; } else s.querySelector(".on")?.scrollIntoView({ inline: "center", block: "nearest" });
  const aggiorna = () => { const z = manca(), b = $("or-via"); b.disabled = !!z; b.textContent = z || (B.id ? "Salva modifiche" : "Proponi partita"); };
  $("or-p").oninput = (ev) => { B.posto = ev.target.value; aggiorna(); }; if ($("or-n")) $("or-n").oninput = (ev) => (B.nota = ev.target.value); $("or-t").onchange = (ev) => { if (!ev.target.value) return; B.ora = ev.target.value; foglio(true); };
}
const messaggio = (u) => { const p = posto(u.posto), m = mancano(u); return [`Partita di padel, ${formatoDi(u)}`, `${quandoDetto(u.quando)[0].toUpperCase()}${quandoDetto(u.quando).slice(1)}`, [p.nome, p.mappa].filter(Boolean).join(" "), m ? (m === 1 ? "1 posto libero" : `${m} posti liberi`) : "Giocatori al completo", ...(u.nota ? [u.nota] : [])].filter(Boolean).join("\n"); };
const trova = (id) => S.uscite.find((x) => x.id === id), dove = (u) => (posto(u.posto).nome ? `, ${posto(u.posto).nome}` : "");
// Quando si arriva al completo lo sa chi gioca
async function annuncia(prima, u) { if (prima && !mancano(u)) await avvisa({ tipo: "uscita", titolo: "Partita confermata, giocatori al completo", testo: `${breve(u.quando)}${dove(u)}`, per: u.chi.slice(0, postiDi(u)), va: "organizza", uscita: u.id }); }

export const azioni = {
  proponi() { const d = new Date(Date.now() + 864e5); Object.assign(B, { id: null, giorno: chiaveG(d), ora: leggi("padel-ora") || "20:00", posto: recenti()[0] || "", formato: 2, nota: "", conNota: false }); foglio(); },
  orSposta(id) { const u = trova(id); if (!u) return; const d = new Date(u.quando); Object.assign(B, { id, giorno: chiaveG(d), ora: `${due(d.getHours())}:${due(d.getMinutes())}`, posto: u.posto || "", formato: u.formato === 1 ? 1 : 2, nota: u.nota || "", conNota: !!u.nota }); foglio(); },
  orGiorno(k) { B.giorno = k; tocco(); foglio(true); }, orFormato(n) { B.formato = Number(n); tocco(); foglio(true); }, orNota() { B.conNota = true; foglio(true); $("or-n").focus(); }, orCampo(i) { B.posto = B.rec[i]; tocco(); foglio(true); },
  orOra(n) { const [h, m] = B.ora.split(":").map(Number), t = Math.min(23 * 60 + 30, Math.max(6 * 60, Math.round((h * 60 + m + Number(n)) / 30) * 30)); B.ora = `${due(Math.floor(t / 60))}:${due(t % 60)}`; tocco(); foglio(true); },
  async orVai() {
    if (manca()) return app.nota(manca()); const q = quandoB(), p = B.posto.trim().replace(/\s+/g, " "), nota = B.nota.trim();
    scrivi("padel-ora", B.ora); scrivi("padel-campi", JSON.stringify([p, ...recenti().filter((x) => x !== p)].slice(0, 4)));
    if (B.id) { const v = trova(B.id); if (!v) return app.chiudi(); const u = { ...v, quando: q, posto: p, formato: B.formato, nota }, mossa = v.quando !== q || v.posto !== p || (v.formato || 2) !== B.formato; await salvaUscita(u); if (mossa) { const per = [...u.chi, ...(u.forse || [])].filter((x) => x !== S.mio.io); if (per.length) await avvisa({ tipo: "uscita", titolo: "Partita modificata", testo: `Nuovo orario ${breve(q)}${dove(u)}`, per, va: "organizza", uscita: u.id }); } app.chiudi(); app.disegna(); return app.nota("Modifiche salvate"); }
    const u = { id: nuovoId(), quando: q, posto: p, formato: B.formato, nota, chi: [S.mio.io], forse: [], no: [], da: S.mio.io }; await salvaUscita(u);
    await avvisa({ tipo: "uscita", titolo: `${io().nome} propone una partita`, testo: `${breve(q)}${dove(u)}. Rispondi per partecipare`, tranne: S.mio.io, va: "organizza", uscita: u.id, chiede: true });
    app.chiudi(); app.vai("organizza"); app.disegna();
    app.foglio(`<div class="vuoto" style="padding:4px"><i class="bollo" style="--sf:var(--tenue);--ink:var(--campo2)">${icona("ok")}</i><h2>Partita proposta</h2><p class="m">Visibile a tutta la lega. Puoi condividerla anche fuori dall'app.</p></div>${bt("Condividi", `orManda:${u.id}`, "g largo", "condividi")}${bt("Chiudi", "chiudi", "largo")}`);
  },
  async orDico(a) { const [id, k] = a.split(":"), u = structuredClone(trova(id)); if (!u) return; const prima = mancano(u), gia = mia(u), me = S.mio.io; for (const c of ["chi", "forse", "no"]) u[c] = (u[c] || []).filter((x) => x !== me); if (gia !== k) u[k === "si" ? "chi" : k].push(me); tocco(); const s = salvaUscita(u); app.disegna(); await s; await annuncia(prima, u); app.disegna(); },
  orPorta(id) { const u = trova(id), l = S.giocatori.filter((g) => !u.chi.includes(g.id)).sort((a, b) => a.nome.localeCompare(b.nome)); app.foglio(`<div class="riga tra"><h2>Aggiungi giocatore</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${l.length ? `<div>${l.map((g) => `<button class="el" data-f="orMetti:${id}:${g.id}">${avatar(g)}<b class="f1">${e(g.nome)}</b></button>`).join("")}</div>` : `<p class="m">Tutti i giocatori della lega partecipano già</p>`}<a class="bt largo" href="#lega" data-f="chiudi+">${icona("piu")}Nuovo giocatore nella lega</a>`); },
  async orMetti(a) { const [id, g] = a.split(":"), u = structuredClone(trova(id)), prima = mancano(u); for (const c of ["forse", "no"]) u[c] = (u[c] || []).filter((x) => x !== g); if (!u.chi.includes(g)) u.chi.push(g); app.chiudi(); await salvaUscita(u); await annuncia(prima, u); app.disegna(); },
  orVia(id) { app.foglio(`<h2>Annullare la partita?</h2><p>Chi ha risposto riceve una notifica.</p><div class="riga">${bt("Indietro", "chiudi", "f1")}${bt("Annulla partita", `orViaSi:${id}`, "r f1")}</div>`); },
  async orViaSi(id) { const u = trova(id); app.chiudi(); if (!u) return; const per = [...u.chi, ...(u.forse || [])].filter((x) => x !== S.mio.io); await togli("uscite", id); if (per.length) await avvisa({ tipo: "uscita", titolo: "Partita annullata", testo: `${breve(u.quando)}${dove(u)}`, per, va: "organizza", uscita: u.id }); app.disegna(); },
  async orManda(id) { const u = trova(id); if (!u) return; const t = messaggio(u), url = `${conServer ? casa : "https://mvtt3.github.io/padel/"}#organizza`; tocco(); if (await condividi(t, url)) return; try { await navigator.clipboard.writeText(`${t}\n${url}`); app.nota("Messaggio copiato"); } catch { app.foglio(`<h2>Testo da copiare</h2><textarea rows="6" readonly>${e(`${t}\n${url}`)}</textarea>${bt("Chiudi", "chiudi", "largo")}`); } },
};
