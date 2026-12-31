// La stagione: pass e sfide. Stesse schermate di PitchEye, col colore della pallina da padel.
import * as St from "./stat.js";
import { volaMonete } from "./moto.js";
import { suona } from "./suoni.js";
import * as K from "./skin.js";
import * as N from "./negozio.js";
import { io, car, passDi, premi, premioVisto, chiavePremio, preso, riscatta, passPronti, passVecchi, sfidePronte, daRiscattare, salvaGiocatore, decisi } from "./dati.js";
import { completiDi, pistaDi } from "./vetrina.js";
import { e, bt, icona } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const LIV = 30, P = { vista: "pass", fila: false, addosso: false, su: null, scoppia: null };
const giorniA = (ms) => { const d = Math.max(0, Math.ceil((ms - Date.now()) / 864e5)); return d === 1 ? "1 giorno" : `${d} giorni`; };
const coriandoli = `<span class="scoppio" aria-hidden="true">${Array.from({ length: 8 }, (_, i) => `<i style="--a:${i * 45}deg;animation-delay:${(i % 3) * 30}ms"></i>`).join("")}</span>`;
const raggi = `<span class="rg" aria-hidden="true"></span>`;
const medaglia = (t = 46) => `<span class="med-p" style="--g:${t}px" aria-hidden="true"><i>${icona("rete")}</i></span>`;
const NOME = (r) => (r.pezzo ? r.pezzo.nome : r.sorpresa ? "Pezzo a sorpresa" : `${r.gettoni} gettoni`);

// ---------- il riquadro in alto, uguale in home e nella pagina ----------
const strada = (p) => `<span class="str"><b class="n">${p.livello}</b><span class="bin"><i style="width:${Math.max(4, p.costo ? (100 * p.dentro) / p.costo : 100)}%">${p.costo ? "<em></em>" : ""}</i></span>${p.costo ? `<b class="n s">${p.livello + 1}</b>` : ""}</span>`;
const sotto = (p, n) => `<span class="riga tra pie">${n ? `<span class="av-p"><i></i>${n === 1 ? "1 premio da riscattare" : `${n} premi da riscattare`}</span>` : `<span>${p.costo ? `${p.dentro} su ${p.costo} punti` : "Pista completata"}</span>`}<span class="cl">${icona("clessidra", "p")}${giorniA(p.st.a)}</span></span>`;
export const carta = (g) => { const p = passDi(g); return `<a class="eroe-p" href="#stagione" data-f="tabStagione:pass" aria-label="Pass, livello ${p.livello}">${raggi}<span class="riga">${medaglia()}<span class="f1"><small>${e(p.st.nome)}</small><b class="gr">Livello ${p.livello}</b></span>${icona("avanti")}</span>${strada(p)}${sotto(p, passPronti(g).length)}</a>`; };

// ---------- la pista ----------
function sorpresa(p, ferma) { return `<span class="sorp">${p ? K.anteprima(p) : ""}${[["12%", "8%", 0.34, 0], ["58%", "0%", 0.46, -0.9], ["40%", "48%", 0.3, -1.7]].map(([x, y, t, d]) => `<i style="left:${x};top:${y};--t:${t};animation-delay:${d}s${ferma ? ";animation:none" : ""}">?</i>`).join("")}</span>`; }
const disegno = (r, ferma) => (r.pezzo ? K.pigro(r.pezzo) : r.sorpresa ? sorpresa(r.sorpresa, ferma) : N.moneta(76));
function premio(g, p, l, pr) {
  const r = premioVisto(g, p.st, l, pr), chiuso = pr && !p.premium, fatto = preso(g, chiavePremio(p.st, l, pr)), pronto = !chiuso && !fatto && l <= p.livello, spento = fatto || chiuso, k = `${l}${pr ? "p" : ""}`;
  return `<button class="premio-p ${spento ? "spento" : ""} ${chiuso ? "chiuso" : ""} ${P.scoppia?.has(k) ? "salta" : ""}" data-f="premio:${l}:${+pr}" aria-label="${e(NOME(r))}, livello ${l}${pr ? ", premium" : ""}${chiuso ? ", bloccato" : fatto ? ", già riscattato" : pronto ? ", da riscattare" : ""}">${P.scoppia?.has(k) ? coriandoli : ""}<span class="ar ${r.pezzo ? "gr" : ""}" style="animation-delay:-${((l * 0.53) % 3.2).toFixed(2)}s">${disegno(r, spento)}</span>${r.pezzo ? `<span class="as">${N.stemma(r.pezzo.rarita, 20)}</span>` : ""}${pr ? `<span class="bs">${icona(chiuso ? "lucchetto" : "corona")}</span>` : ""}${fatto ? `<span class="bd">${icona("ok")}</span>` : ""}${pronto ? `<span class="ad"><i></i></span>` : ""}</button>`;
}
const pista = (g, p) => `<ol class="pista">${Array.from({ length: LIV }, (_, i) => i + 1).map((l) => { const qui = l === p.livello || (!p.livello && l === 1); return `<li class="${Math.abs(l - Math.max(1, p.livello)) > 4 ? "lontano" : ""}"><span class="sx">${premio(g, p, l, true)}</span><span class="bin-v ${l <= p.livello ? "su" : ""} ${l < p.livello ? "giu" : ""} ${l === 1 ? "primo" : ""} ${l === LIV ? "fine" : ""}"><b class="n ${qui ? "qui" : l < p.livello ? "ok" : ""}" ${qui ? 'id="qui"' : ""}>${l}</b></span><span class="dx">${premio(g, p, l, false)}</span></li>`; }).join("")}</ol>`;
const pass = (g, p) => { const n = passPronti(g).length, v = passVecchi(g).length; return `<section class="eroe-p">${raggi}<span class="riga">${medaglia()}<span class="f1"><small>${e(p.st.nome)}</small><b class="gr">Livello ${p.livello}</b></span><button class="tn" data-f="passPunti" aria-label="Come si fanno i punti">${icona("info")}</button></span>${strada(p)}${sotto(p, 0)}${n ? `<button class="bt chiaro largo luccica" data-f="passTutti">${n === 1 ? "Riscatta 1 premio" : `Riscatta ${n} premi`}</button>${v ? `<small class="scorsa">${v === n ? "Sono" : `${v} sono`} della stagione scorsa</small>` : ""}` : ""}</section>${nelPass(p.st)}${pista(g, p)}<div class="vai-liv" id="vai-liv" hidden><button data-f="passQui">${icona("su", "p")}Livello ${Math.max(1, p.livello)}</button></div>`; };

// I completi che si vincono in questa stagione
const nelPass = (st) => { const l = completiDi(st.id, decisi()); return l.length ? `<section class="pila"><h2>Nel pass</h2><div class="fila cmpf">${l.map((id) => { const c = K.completo(id); return `<button class="cmp ${c.rarita}" data-f="passCompleto:${id}" aria-label="${e(c.nome)}">${raggi}<span class="cmp-p">${K.pigroC(id)}</span><span class="cmp-t"><b class="d">${e(c.nome)}</b><small>${pistaDi(st.id, decisi()).base.some((x) => x.p && K.pezzo(x.p)?.completo === id) ? "Gratis" : "Premium"}</small></span></button>`; }).join("")}</div></section>` : ""; };
function foglioCompletoPass(id) {
  const st = St.stagione(), c = K.completo(id), t = pistaDi(st.id, decisi()), col = N.FASCE[c.rarita], dove = K.pezziDi(id).map((p) => { const b = t.base.findIndex((x) => x.p === p.id), q = t.premium.findIndex((x) => x.p === p.id); return { p, l: b >= 0 ? b + 1 : q + 1, pr: b < 0 }; }).filter((x) => x.l).sort((a, b) => a.l - b.l), g = io();
  app.foglio(`<div class="pop cmp-s"><span class="alo-s" style="background:radial-gradient(circle,${col[1]}99,${col[2]}33 45%,transparent 70%)"></span><button class="tondo bd-x" data-f="chiudi" aria-label="Chiudi">${icona("chiudi", "p")}</button><div class="cor"><small class="et-p">${dove.some((x) => !x.pr) ? "Pass" : "Pass Premium"}</small><h2>${e(c.nome)}</h2>${N.fascia(c.rarita)}<span class="cmp-g">${K.personaggio(K.addosso(id))}</span><div class="cmp-l">${dove.map(({ p, l }) => `<span class="${K.possiede(g, p) ? "mio" : ""}">${K.anteprima(p)}<span class="tuo">${K.possiede(g, p) ? icona("ok", "p") : `Liv. ${l}`}</span></span>`).join("")}</div>${bt("Ho capito", "chiudi", "v largo")}</div></div>`, "notte-f");
}

// ---------- le sfide ----------
const gett = (n) => `<span class="et oro gt">${N.moneta(18)}${n}</span>`, presa = `<span class="pre" aria-label="Presa">${icona("ok")}</span>`;
const barr = (v, m) => `<span class="bar-s"><i style="width:${Math.min(100, (100 * v) / m)}%"></i></span>`, dec = (v) => (v % 1 ? v.toFixed(1).replace(".", ",") : v);
function settimana(g, s, serie) {
  const gioca = s.id === "gioca", fatto = preso(g, s.chiave), pronto = s.fatta && !fatto;
  return `<div class="carta sett ${fatto ? "spenta" : ""}"><span class="riga tra"><span class="tond ${gioca ? "" : "o"}">${icona(gioca ? "fiamma" : "medaglia")}</span>${fatto ? presa : gett(s.premio)}</span><span><b>${gioca ? "Settimana in campo" : "Settimana vincente"}</b><small class="m">${gioca ? "Gioca 3 partite" : "Vinci 2 partite"}</small></span>${pronto ? `<button class="bt v s largo luccica" data-f="sfida:${s.id}">Riscatta ${N.moneta(18)}${s.premio}</button>` : gioca ? `<span class="pila" style="gap:6px"><b class="n cf">${s.v}<em> / ${s.meta}</em></b>${barr(s.v, s.meta)}</span>` : `<span class="pal">${Array.from({ length: s.meta }, (_, i) => `<i class="${i < s.v ? "si" : ""}">${i < s.v ? icona("ok") : ""}</i>`).join("")}</span>`}<small class="${gioca ? "fu" : "m"}">${gioca ? `${icona("fiamma", "p")}${serie > 1 ? `${serie} settimane di fila` : serie ? "1 settimana di fila" : "Inizia la serie"}` : fatto ? "Presa questa settimana" : "Una volta a settimana"}</small></div>`;
}
const corto = (ms) => new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short" }).format(ms).replace(".", "");
function sfide(g) {
  const c = car()[g.id], l = St.sfide(c), f = St.fisse(c), n = sfidePronte(g).length;
  return `<section class="eroe-p">${raggi}<span class="riga"><span class="tn b">${icona("bersaglio")}</span><span class="f1"><small>Dal ${corto(f.da)} al ${corto(f.da + 6 * 864e5 + 36e5)}</small><b class="gr">${l.filter((s) => s.fatta).length} su ${l.length} fatte</b></span><button class="tn" data-f="sfideInfo" aria-label="Come funzionano le sfide">${icona("info")}</button></span><span class="quattro">${l.map((s) => `<span class="${s.fatta ? "si" : ""}">${N.stemma(s.rarita, 34)}${s.fatta ? `<i>${icona("ok")}</i>` : ""}</span>`).join("")}</span>${n ? `<button class="bt chiaro largo luccica" data-f="sfideTutte">${n === 1 ? "Riscatta il premio" : `Riscatta ${n} premi`}</button>` : ""}</section>
  <section class="pila"><h2>Ogni settimana</h2><div class="due-c">${settimana(g, f.gioca, f.serie)}${settimana(g, f.vinci, f.serie)}</div></section>
  <section class="pila"><h2>Sfide</h2>${l.map((s) => { const fatto = preso(g, s.chiave); return `<div class="carta riga sfr ${fatto ? "spenta" : ""}">${N.stemma(s.rarita, 46)}<span class="f1"><small class="rar ${s.rarita}">${K.RARITA[s.rarita]}</small><b>${e(s.testo)}</b>${fatto ? `<small class="m">Presa</small>` : `<span class="riga" style="gap:8px">${barr(s.v, s.meta).replace('class="bar-s"', `class="bar-s ${s.rarita}"`)}<small class="n m">${s.fatta ? "Fatta" : `${dec(s.v)} su ${s.meta}`}</small></span>`}</span>${fatto ? presa : s.fatta ? `<button class="bt v s luccica" data-f="sfida:${s.id}" aria-label="Riscatta ${s.premio} gettoni">${N.moneta(18)}${s.premio}</button>` : gett(s.premio)}</div>`; }).join("")}</section>`;
}

export function stagione() {
  const g = io(), p = passDi(g), n = sfidePronte(g).length;
  return `<header class="testa stag"><a class="tondo" href="#home" aria-label="Indietro">${icona("indietro")}</a><h1 class="nasc">Stagione</h1><a class="saldo chiaro-s" data-gettoni href="#negozio" aria-label="Shop, hai ${g.gettoni || 0} gettoni">${N.moneta(26)}<b class="n" data-monete>${N.migliaia(g.gettoni)}</b></a></header><main class="stagione"><div class="segm" role="tablist">${[["pass", "Pass"], ["sfide", `Sfide${n ? `<i class="punto">${n}</i>` : ""}`]].map(([k, t]) => `<button role="tab" aria-selected="${P.vista === k}" class="${P.vista === k ? "on" : ""}" aria-pressed="${P.vista === k}" data-f="tabStagione:${k}">${t}</button>`).join("")}</div>${P.vista === "sfide" ? sfide(g) : pass(g, p)}</main>`;
}
// Il pulsante "Livello N" compare quando il mio livello non si vede
let occhio = null;
export function dopo() {
  occhio?.disconnect(); const q = document.getElementById("qui"), v = document.getElementById("vai-liv"); if (!q || !v || !globalThis.IntersectionObserver) return;
  occhio = new IntersectionObserver(([x]) => { v.hidden = x.isIntersecting; v.classList.toggle("giu", x.boundingClientRect.top > 0); }, { rootMargin: "-56px 0px -90px 0px" }); occhio.observe(q);
}

// ---------- i riquadri che si aprono ----------
const LUCE = { gettoni: ["#fff1b8", "#f5b31c", "#b86a00"], sorpresa: ["#eafa7c", "#b5d311", "#5c7000"] };
export const luce = (r) => { const t = r.pezzo ? N.FASCE[r.pezzo.rarita] : LUCE[r.sorpresa ? "sorpresa" : "gettoni"]; return `background:radial-gradient(circle at 50% 42%,${t[0]},${t[1]} 56%,${t[2]})`; };
function foglioPremio() {
  const g = io(), p = passDi(g), { l, pr } = P.su, r = premioVisto(g, p.st, l, pr), k = chiavePremio(p.st, l, pr), fatto = preso(g, k), pronto = !fatto && l <= p.livello && (!pr || p.premium), meta = St.puntiPer(l), ha = r.pezzo && K.possiede(g, r.pezzo), porta = r.pezzo && g.skin?.[r.pezzo.parte] === r.pezzo.id, v = K.vestito(g);
  if (r.pezzo) v[r.pezzo.parte] = r.pezzo.id;
  app.foglio(`<div class="pop"><div class="arte" style="${luce(r)}" data-scorri="premioVai">${raggi}<span class="alone-b"></span><span class="ogg ${fatto ? "pr" : ""} ${r.pezzo && P.addosso ? "me" : ""}">${r.pezzo ? (P.addosso ? K.personaggio(v) : K.anteprima(r.pezzo)) : r.sorpresa ? sorpresa(r.sorpresa) : `<button class="giostra" aria-label="Fai girare la moneta">${N.moneta(132, "gira-m")}</button>`}</span><span class="liv">Liv. ${l}</span>${l > 1 ? `<button class="fr sx" data-f="premioVai:-1" aria-label="Premio prima">${icona("indietro")}</button>` : ""}${l < LIV ? `<button class="fr dx" data-f="premioVai:1" aria-label="Premio dopo">${icona("avanti")}</button>` : ""}${r.pezzo ? `<span class="due-v">${[["", "Pezzo"], ["1", "Addosso"]].map(([x, t]) => `<button class="${!!x === P.addosso ? "on" : ""}" data-f="premioMe:${x}">${t}</button>`).join("")}</span>` : ""}</div>
  <div class="cor"><small class="et-p">${pr ? "Pass Premium" : "Pass"}</small><h2>${e(NOME(r))}</h2>${r.pezzo ? N.fascia(r.pezzo.rarita) : ""}<p>${r.uscito ? (r.pezzo ? "Uscito dal pezzo a sorpresa" : "Il pezzo lo avevi già")  : r.pezzo ? "Un pezzo che si prende solo in questo pass, finché è aperto" : r.sorpresa ? "Un pezzo a caso tra le sorprese di questo pass. Lo scopri quando lo riscatti" : "Gettoni da spendere nello shop"}</p>
  ${fatto ? (ha && !porta ? bt("Indossalo", `indossaPremio:${r.pezzo.id}`, "v largo", "gruccia") : `<p class="gia">${icona("ok")}${porta ? "Lo indossi" : "Già riscattato"}</p>`) : pronto ? bt("Riscatta", `prendiPremio:${l}:${+pr}`, "v largo") : `<div class="mancano"><span class="riga tra"><span>${icona("lucchetto", "p")}Ti mancano ${Math.max(0, meta - p.punti)} punti</span><span class="n">${p.punti}/${meta}</span></span><span class="bar-s scura"><i style="width:${Math.min(100, (100 * p.punti) / meta)}%"></i></span></div>`}</div></div>`, "notte-f");
}
// Cosa e' uscito, dopo aver riscattato
function uscito(presi, titolo = "Pass") {
  const pezzi = presi.filter((x) => x.pezzo), oro = presi.reduce((n, x) => n + (x.gettoni || 0), 0), uno = pezzi.length === 1 && !oro ? pezzi[0].pezzo : null;
  app.foglio(`<div class="pop"><div class="arte ${pezzi.length > 1 || (pezzi.length && oro) ? "tanti" : ""}" style="${luce(uno ? { pezzo: uno } : pezzi.length ? { sorpresa: 1 } : {})}">${raggi}<span class="alone-b"></span>${coriandoli}${uno ? `<span class="ogg arriva">${K.anteprima(uno)}</span>` : `<span class="ogg-l arriva ${pezzi.length > 6 ? "molti" : ""}">${pezzi.slice(0, 15).map((x) => `<span>${K.anteprima(x.pezzo)}</span>`).join("")}${oro ? `<span class="m1">${N.moneta(pezzi.length > 6 ? 58 : pezzi.length ? 74 : 132, "via")}</span>` : ""}</span>`}</div><div class="cor"><small class="et-p">${titolo}</small><h2>${uno ? e(uno.nome) : pezzi.length ? (pezzi.length === 1 ? "1 pezzo nuovo" : `${pezzi.length} pezzi nuovi`) : `+${oro}`}</h2>${uno ? N.fascia(uno.rarita) : ""}<p>${uno ? "Lo trovi nell'armadietto" : pezzi.length ? `${pezzi.map((x) => e(x.pezzo.nome)).join(", ")}${oro ? ` e ${oro} gettoni` : ""}` : "Gettoni da spendere nello shop"}</p>${uno ? `<div class="riga">${bt("Dopo", "chiudi", "f1")}${bt("Indossalo", `indossaPremio:${uno.id}`, "v f1", "gruccia")}</div>` : bt("Bene", "chiudi", "v largo")}</div></div>`, "notte-f");
}
const scoppia = (l) => { P.scoppia = new Set(l); setTimeout(() => { P.scoppia = null; }, 900); };
async function prendi(lista, titolo, segni = []) { const prima = io().gettoni || 0, x = riscatta(io(), lista); scoppia(segni); const presi = await x; app.disegna(); const n = presi.reduce((t, q) => t + (q.gettoni || 0), 0); if (n) { P.volo = { n, prima }; document.querySelectorAll("[data-monete]").forEach((c) => (c.textContent = N.migliaia(prima))); } if (presi.length) { uscito(presi, titolo); suona("reward"); } }
// Chiudendo il riquadro le monete volano nel conto
export function chiudendo() { const v = P.volo; if (!v) return null; P.volo = null; const da = document.querySelector("#sopra .mon")?.getBoundingClientRect(); return () => volaMonete(v.n, da, v.prima); }

export const azioni = {
  tabStagione(x) { P.vista = x; app.disegna(); },
  premio(a) { const [l, pr] = a.split(":").map(Number); if (pr && !passDi(io()).premium) return N.azioni.passPremium(); P.su = { l, pr: !!pr }; P.addosso = false; foglioPremio(); },
  premioVai(d) { const l = P.su.l + Number(d); if (l < 1 || l > LIV) return; P.su.l = l; foglioPremio(); }, premioMe(x) { P.addosso = !!x; foglioPremio(); },
  prendiPremio(a) { const [l, pr] = a.split(":").map(Number), p = passDi(io()); app.chiudi(); return prendi([{ k: chiavePremio(p.st, l, !!pr), premio: premi(l, p.st)[pr ? "premium" : "base"] }], pr ? "Pass Premium" : "Pass", [`${l}${pr ? "p" : ""}`]); },
  passCompleto(id) { foglioCompletoPass(id); },
  passTutti() { const g = io(), p = passDi(g), l = passPronti(g); return prendi(l, "Pass", l.filter(({ k }) => k.startsWith(`${p.st.id}-`)).map(({ k }) => k.slice(p.st.id.length + 1))); },
  passQui() { document.getElementById("qui")?.scrollIntoView({ behavior: document.documentElement.classList.contains("lento") ? "auto" : "smooth", block: "center" }); },
  passPunti() { const R = St.PASS, r = (a, b, n) => `<li><span><b>${a}</b><small class="m">${b}</small></span><b class="n">+${n}</b></li>`; app.foglio(`<h2>Come si fanno i punti</h2><p class="m">Da ${R.costo(1)} a ${R.costo(LIV)} punti per salire di un livello</p><ul class="regp">${r("Giornata giocata", `Fino a ${R.giorni} giornate a settimana`, R.giorno)}${r("Ogni partita", `Le prime ${R.tetto} della giornata`, R.partita)}${r("Prima giornata della settimana", "La settimana parte da lunedì", R.prima)}</ul><p class="m">Il pass conta quanto ci sei, non quanto vinci. La bravura si vede in classifica, nei badge e nell'MVP.</p>${bt("Ho capito", "chiudi", "largo")}`); },
  sfideInfo() { app.foglio(`<h2>Come funzionano le sfide</h2><p>Ogni lunedì arrivano quattro sfide nuove, una per fascia, più due premi fissi che tornano ogni settimana.</p><p class="m">Contano solo le partite pubblicate della settimana. I gettoni arrivano quando tocchi Riscatta.</p>${bt("Ho capito", "chiudi", "largo")}`); },
  sfida(id) { const g = io(), c = car()[g.id], s = [...Object.values(St.fisse(c)).filter((x) => x?.id), ...St.sfide(c)].find((x) => x.id === id); return s?.fatta && prendi([{ k: s.chiave, premio: { gettoni: s.premio } }], "Sfide"); },
  sfideTutte() { return prendi(sfidePronte(io()), "Sfide"); },
  async indossaPremio(id) { const g = io(), p = K.pezzo(id); app.chiudi(); const x = salvaGiocatore({ ...g, skin: { ...(g.skin || {}), [p.parte]: id } }); app.disegna(); app.nota(`Adesso porti ${p.nome}`); await x; },
};
export const pronti = daRiscattare;
