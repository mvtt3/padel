// L'armadietto, come quello nuovo di PitchEye: il personaggio in mezzo, le parti ai lati, sotto i pezzi che hai. Si prova tutto e si salva alla fine.
import * as K from "./skin.js";
import { io, salvaGiocatore } from "./dati.js";
import { stemma, fascia, raggi } from "./negozio.js";
import { calma, stelle } from "./moto.js";
import { tocco } from "./telefono.js";
import { suona } from "./suoni.js";
import { e, icona, bt } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const SX = ["testa", "pelle", "maglia", "sotto", "scarpe"], DX = ["capo", "viso", "polso", "schiena"], GRADO = { comune: 0, raro: 1, epico: 2, leggendario: 3 };
const IC = { testa: "palla", pelle: "utente", maglia: "maglia", sotto: "corti", scarpe: "scarpa", pala: "pala", capo: "corona", viso: "occhiali", polso: "polsino", schiena: "scudo", skin: "gruccia" };
const A = { bozza: null, parte: "testa", davanti: null, su: 0, molla: false, vai: null, pala: null };
const tinta = (v, id) => { const p = id && K.pezzo(id); return p?.tinte ? v.tinte?.[id] || p.tinte[0] : null; };
const uguali = (a, b) => K.PARTI.every((p) => (a[p.id] || null) === (b[p.id] || null) && tinta(a, a[p.id]) === tinta(b, b[p.id]));
const adesso = () => A.bozza || K.vestito(io());
export const sporco = () => !!A.bozza && !uguali(A.bozza, K.vestito(io()));
export const azzera = (tutto) => { A.bozza = null; A.davanti = null; A.pala = null; if (tutto) A.parte = "testa"; };
const miei = (parte) => K.PEZZI.filter((p) => p.parte === parte && K.possiede(io(), p));
const intere = () => K.COMPLETI.filter((c) => K.pezziDi(c.id).every((p) => K.possiede(io(), p))).sort((a, b) => GRADO[b.rarita] - GRADO[a.rarita]);
const apri = (parte) => { A.parte = parte; A.davanti = adesso()[parte]; };
export const vaiA = (parte) => { azzera(); apri(parte); };
const colori = (v) => { const p = v[A.parte] && K.pezzo(v[A.parte]); return p?.tinte ? `<div class="arm-c" role="radiogroup" aria-label="Colore">${p.tinte.map((c, i) => `<button role="radio" aria-checked="${tinta(v, p.id) === c}" aria-label="Colore ${i + 1}" style="--t:${c}" data-f="armTinta:${c}"></button>`).join("")}</div>` : ""; };
const casella = (p, v) => { const on = v[A.parte] === p.id, alto = GRADO[p.rarita] > 1; return `<button class="arm-z ${p.rarita} ${alto ? "luccica" : ""} ${on ? "on" : ""}" aria-pressed="${on}" aria-label="${e(p.nome)}, ${K.RARITA[p.rarita]}" data-f="armMetti:${p.id}">${alto ? raggi("tr", p.rarita === "leggendario") : ""}${p.tinte ? K.anteprima(p, tinta(v, p.id)) : K.pigro(p)}${p.livello != null ? `<i class="dal-pass">${icona("corona", "p")}</i>` : ""}${stemma(p.rarita, 20)}${on ? `<i class="spunta">${icona("ok", "p")}</i>` : ""}</button>`; };

export function armadietto() {
  const g = io(); if (!g) return null;
  const tutte = intere(); if (A.parte === "skin" && !tutte.length) A.parte = "testa";
  const v = adesso(), rac = A.parte === "pala", skin = A.parte === "skin", nota = skin ? { nome: "Skin" } : K.PARTI.find((p) => p.id === A.parte), si = sporco(); A.davanti ??= v[A.parte];
  const l = skin ? [] : miei(A.parte).sort((a, b) => (b.id === A.davanti) - (a.id === A.davanti) || GRADO[b.rarita] - GRADO[a.rarita]), altri = K.PEZZI.filter((p) => p.parte === A.parte && !K.possiede(g, p)).length, pala = v.pala && K.pezzo(v.pala);
  const tasto = (id) => { const p = v[id] && K.pezzo(v[id]), n = id === "skin" ? "Skin complete" : K.PARTI.find((x) => x.id === id).nome, on = id === A.parte; return `<button role="tab" aria-selected="${on}" aria-label="${n}" class="arm-t ${p ? p.rarita : "vuoto"} ${on ? "on" : ""}" data-f="armParte:${id}">${p ? K.anteprima(p, tinta(v, p.id)) : icona(IC[id])}</button>`; };
  const palco = rac
    ? `<section class="palco di-rac ${pala?.rarita || "niente"}">${pala ? raggi("ps", pala.rarita === "leggendario") : ""}<span class="terra"></span><button class="arm-p ${A.molla ? "molla" : ""}" data-f="armTocca" aria-label="Il personaggio">${K.personaggio(v)}</button>${pala ? `<span class="gran-r ${A.molla ? "molla" : ""}">${K.anteprima(pala, tinta(v, pala.id))}</span><span class="nome-r"><b class="d">${e(pala.nome)}</b>${fascia(pala.rarita)}</span>` : `<span class="nome-r"><b class="d">Senza racchetta</b><small>Scegline una qui sotto</small></span>`}${colori(v)}</section>`
    : `<section class="palco ${colori(v) ? "con-c" : ""}"><span class="lume-a"></span><span class="lume-b"></span><div class="arm-l sx" role="tablist" aria-label="Vestiti">${SX.map(tasto).join("")}</div><div class="arm-l dx" role="tablist" aria-label="Altre parti">${[...(tutte.length ? ["skin"] : []), ...DX].map(tasto).join("")}</div><span class="terra"></span><button class="arm-p ${A.molla ? "molla" : ""}" data-f="armTocca" aria-label="Scegli la parte toccando il personaggio">${K.personaggio(v)}</button>${colori(v)}</section>`;
  const griglia = skin ? tutte.map((c) => { const on = K.pezziDi(c.id).every((p) => v[p.parte] === p.id); return `<button class="arm-z intera ${c.rarita} ${on ? "on" : ""}" aria-pressed="${on}" aria-label="${e(c.nome)}, ${K.RARITA[c.rarita]}" data-f="armCompleto:${c.id}">${K.pigroC(c.id)}${stemma(c.rarita, 20)}${on ? `<i class="spunta">${icona("ok", "p")}</i>` : ""}</button>`; }).join("") : l.map((p) => casella(p, v)).join("");
  return `<div class="arm"><div class="arm-su"><header><button class="tondo" data-f="armEsci" aria-label="Indietro">${icona("indietro")}</button><h1 class="nasc">Armadietto</h1><span class="f1"></span>${si ? `<button class="tondo" data-f="armAnnulla" aria-label="Annulla le modifiche">${icona("annulla")}</button>` : ""}<button class="tondo" data-f="armMescola" aria-label="Mescola">${icona("dado")}</button>${si ? bt("Salva", "armSalva", "s v") : ""}</header>
  <div class="segm" role="tablist"><button role="tab" aria-selected="${!rac}" class="${rac ? "" : "on"}" data-f="armLato:">${icona("maglia", "p")}Vestiti</button><button role="tab" aria-selected="${rac}" class="${rac ? "on" : ""}" data-f="armLato:1">${icona("pala", "p")}Racchette</button></div>
  ${palco}
  <div class="arm-h"><h2>${rac ? "Racchette" : nota.nome}</h2><span class="cont">${skin ? tutte.length : l.length}</span><span class="f1"></span>${rac ? `<button class="tiene ${pala ? "on" : ""}" role="switch" aria-checked="${!!pala}" data-f="armTieni">In mano<i></i></button>` : nota.vuota && v[A.parte] ? bt("Togli", "armMetti:", "s", "chiudi") : ""}</div></div>
  <section class="arm-g ${rac ? "di-rac" : skin ? "di-skin" : ""}" aria-label="${nota.nome}">${griglia}</section>
  ${altri && !skin ? `<a class="carta riga porta" href="#negozio"><i class="bollo">${icona("borsa")}</i><span class="f1"><b>${altri === 1 ? "Ne manca uno" : `Ne mancano ${altri}`}</b><small>Arrivano nello shop e nel pass</small></span>${icona("avanti", "p")}</a>` : ""}</div>`;
}
const ridisegna = (molla = false) => { A.molla = molla; app.disegna(); A.molla = false; };
function prova(v, bello) { A.bozza = uguali(v, K.vestito(io())) ? null : v; tocco(); ridisegna(true); if (bello && !calma()) { const b = document.querySelector(".arm-p")?.getBoundingClientRect(); if (b) stelle({ x: b.left + b.width / 2, y: b.top + b.height * 0.5 }, 130, 12); } }
async function salva() { const g = io(), v = adesso(); azzera(); const x = salvaGiocatore({ ...g, skin: { ...(g.skin || {}), ...v } }); suona("success"); app.nota("Personaggio salvato"); await x; }
// Se si esce con qualcosa di non salvato lo si chiede
export function chiediUscita(dove) {
  A.vai = dove; app.foglio(`<div class="pop esci-a"><span class="alo-s" style="right:auto;left:50%;margin-left:-160px;top:-40px;width:320px;height:320px;background:radial-gradient(circle,#c6e01e6b,#c6e01e1a 45%,transparent 68%)"></span><div class="cor"><small class="et-p">Armadietto</small><span class="pers">${K.personaggio(adesso())}</span><h2>Salvi prima di uscire?</h2><p>Se esci senza salvare, il personaggio torna com'era.</p>${bt("Salva ed esci", "armEsciSi:1", "v largo")}${bt("Esci senza salvare", "armEsciSi:", "largo")}</div></div>`, "notte-f");
}
// Dove si e' toccato il personaggio, nelle sue misure: dalla testa ai piedi, con la racchetta nella mano a destra
function parteIn(x, y) { const v = adesso(); if (v.pala ? x > 536 && y > 470 && y < 1090 && (x > 600 || y < 880) : x > 536 && y > 890 && y < 1090) return "pala"; if (y > 815 && y < 1000 && (x < 262 || x > 536)) return "polso"; if (v.schiena && y > 420 && y < 1050 && (x < 168 || x > 630)) return "schiena"; if (y > 640 && y < 1090 && (x < 262 || x > 536)) return "pelle"; if (y < 610) return v.capo && y < 340 ? "capo" : y > 390 && y < 500 && v.viso ? "viso" : "testa"; return y < 797 ? "maglia" : y < 965 ? "sotto" : "scarpe"; }
export const azioni = {
  armParte(id) { tocco(); apri(id); ridisegna(); },
  armTocca(_, el, ev) { const svg = el.querySelector(".pg"), m = svg.getScreenCTM(); if (!ev?.clientX || !m) return; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); tocco(); apri(parteIn(p.x, p.y)); ridisegna(); },
  armMetti(id) { const v = { ...adesso() }, p = K.pezzo(id), via = !id || (v[A.parte] === id && K.PARTI.find((x) => x.id === A.parte).vuota); if (!via && v[A.parte] === id) return; v[A.parte] = via ? null : id; prova(v, !via && GRADO[p.rarita] > 1); },
  armCompleto(id) { const v = K.addosso(id, adesso()); if (A.parte !== "skin") A.davanti = v[A.parte]; prova(v, true); scrollTo({ top: 0, behavior: "smooth" }); },
  armLato(x) { tocco(); apri(x ? "pala" : "testa"); ridisegna(); },
  armTinta(c) { const v = adesso(), id = v[A.parte]; if (id) prova({ ...v, tinte: { ...v.tinte, [id]: c } }); },
  // la racchetta si tiene o si posa: quella di prima torna in mano
  armTieni() { const v = { ...adesso() }; if (v.pala) { A.pala = v.pala; v.pala = null; } else v.pala = A.pala || K.vestito(io()).pala || K.BASE.pala; prova(v); },
  armMescola() { const v = { ...adesso() }; for (const p of K.PARTI) { const l = miei(p.id); v[p.id] = p.vuota && (!l.length || Math.random() < 0.25) ? null : l[Math.floor(Math.random() * l.length)].id; } A.davanti = v[A.parte]; prova(v, true); },
  armAnnulla() { azzera(); tocco(); ridisegna(true); },
  async armSalva() { const x = salva(); indietro(); await x; },
  armEsci() { sporco() ? chiediUscita("") : indietro(); },
  async armEsciSi(s) { const d = A.vai; const x = s ? salva() : azzera(); app.chiudi(); d ? app.vai(d) : indietro(); await x; },
};
const indietro = () => { azzera(); history.length > 1 ? history.back() : app.vai("profilo"); };
