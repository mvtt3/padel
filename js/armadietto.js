// L'armadietto, come quello nuovo di PitchEye: il personaggio in mezzo, le parti ai lati, sotto i pezzi che hai. Si prova tutto e si salva alla fine.
import * as K from "./skin.js";
import { io, salvaGiocatore } from "./dati.js";
import { stemma } from "./negozio.js";
import { calma, stelle } from "./moto.js";
import { tocco } from "./telefono.js";
import { suona } from "./suoni.js";
import { e, icona, bt } from "./ui.js";
let app; export const collega = (a) => { app = a; };
const SX = ["testa", "maglia", "sotto", "scarpe"], DX = ["capo", "pala", "polso", "schiena"], GRADO = { comune: 0, raro: 1, epico: 2, leggendario: 3 };
const IC = { testa: "palla", maglia: "maglia", sotto: "corti", scarpe: "scarpa", pala: "pala", capo: "corona", polso: "polsino", schiena: "scudo" };
const A = { bozza: null, parte: "testa", davanti: null, su: 0, molla: false, vai: null };
const uguali = (a, b) => K.PARTI.every((p) => (a[p.id] || null) === (b[p.id] || null));
const adesso = () => A.bozza || K.vestito(io());
export const sporco = () => !!A.bozza && !uguali(A.bozza, K.vestito(io()));
export const azzera = (tutto) => { A.bozza = null; A.davanti = null; if (tutto) A.parte = "testa"; };
const miei = (parte) => K.PEZZI.filter((p) => p.parte === parte && K.possiede(io(), p));
const apri = (parte) => { A.parte = parte; A.davanti = adesso()[parte]; };
export const vaiA = (parte) => { azzera(); apri(parte); };

export function armadietto() {
  const g = io(); if (!g) return null;
  const v = adesso(), nota = K.PARTI.find((p) => p.id === A.parte), si = sporco(); A.davanti ??= v[A.parte];
  const l = miei(A.parte).sort((a, b) => (b.id === A.davanti) - (a.id === A.davanti) || GRADO[b.rarita] - GRADO[a.rarita]), altri = K.PEZZI.filter((p) => p.parte === A.parte && !K.possiede(g, p)), inShop = altri.filter((p) => p.prezzo != null).length, tutti = K.COMPLETI.filter((c) => K.pezziDi(c.id).every((p) => K.possiede(g, p))).sort((a, b) => GRADO[b.rarita] - GRADO[a.rarita]);
  const tasto = (id) => { const p = v[id] && K.pezzo(v[id]), n = K.PARTI.find((x) => x.id === id).nome, on = id === A.parte; return `<button role="tab" aria-selected="${on}" aria-label="${n}" class="arm-t ${p ? p.rarita : "vuoto"} ${on ? "on" : ""}" data-f="armParte:${id}">${p ? K.anteprima(p) : icona(IC[id])}</button>`; };
  return `<div class="arm"><div class="arm-su"><header><button class="tondo" data-f="armEsci" aria-label="Indietro">${icona("indietro")}</button><h1 class="nasc">Armadietto</h1><span class="f1"></span>${si ? `<button class="tondo" data-f="armAnnulla" aria-label="Annulla le modifiche">${icona("annulla")}</button>` : ""}<button class="tondo" data-f="armMescola" aria-label="Mescola">${icona("dado")}</button>${si ? bt("Salva", "armSalva", "s v") : ""}</header>
  <section class="palco"><span class="lume-a"></span><span class="lume-b"></span><div class="arm-l sx" role="tablist" aria-label="Vestiti">${SX.map(tasto).join("")}</div><div class="arm-l dx" role="tablist" aria-label="Altre parti">${DX.map(tasto).join("")}</div><span class="terra"></span><button class="arm-p ${A.molla ? "molla" : ""}" data-f="armTocca" aria-label="Scegli la parte toccando il personaggio">${K.personaggio(v)}</button></section>
  <div class="arm-h"><h2>${nota.nome}</h2><span class="cont">${l.length}</span><span class="f1"></span>${nota.vuota && v[A.parte] ? bt("Togli", "armMetti:", "s", "chiudi") : ""}</div></div>
  <section class="arm-g" aria-label="${nota.nome}">${l.map((p) => { const on = v[A.parte] === p.id; return `<button class="arm-z ${p.rarita} ${on ? "on" : ""}" aria-pressed="${on}" aria-label="${e(p.nome)}, ${K.RARITA[p.rarita]}" data-f="armMetti:${p.id}">${K.pigro(p)}${p.livello != null ? `<i class="dal-pass">${icona("corona", "p")}</i>` : ""}${stemma(p.rarita, 20)}${on ? `<i class="spunta">${icona("ok", "p")}</i>` : ""}</button>`; }).join("")}</section>
  ${altri.length ? `<a class="carta riga porta" href="${inShop ? "#negozio" : "#stagione"}"><i class="bollo">${icona(inShop ? "borsa" : "corona")}</i><span class="f1"><b>${altri.length === 1 ? "Ne manca uno" : `Ne mancano ${altri.length}`}</b><small>${inShop ? "Arrivano nello shop e nel pass" : "Si vincono col pass"}</small></span>${icona("avanti", "p")}</a>` : ""}${tutti.length ? `<section class="pila"><h2>I tuoi completi</h2><div class="fila cmpf">${tutti.map((c) => { const on = K.pezziDi(c.id).every((p) => v[p.parte] === p.id); return `<button class="cmp ${c.rarita}" aria-pressed="${on}" data-f="armCompleto:${c.id}"><span class="cmp-p">${K.pigroC(c.id)}</span><span class="cmp-t"><b class="d">${e(c.nome)}</b><small>${on ? "Lo porti" : "Indossalo"}</small></span></button>`; }).join("")}</div></section>` : ""}</div>`;
}
const ridisegna = (molla = false) => { A.molla = molla; app.disegna(); A.molla = false; };
function prova(v, bello) { A.bozza = uguali(v, K.vestito(io())) ? null : v; tocco(); ridisegna(true); if (bello && !calma()) { const b = document.querySelector(".arm-p")?.getBoundingClientRect(); if (b) stelle({ x: b.left + b.width / 2, y: b.top + b.height * 0.5 }, 130, 12); } }
async function salva() { const g = io(), v = adesso(); azzera(); const x = salvaGiocatore({ ...g, skin: { ...(g.skin || {}), ...v } }); suona("success"); app.nota("Personaggio salvato"); await x; }
// Se si esce con qualcosa di non salvato lo si chiede
export function chiediUscita(dove) {
  A.vai = dove; app.foglio(`<div class="pop esci-a"><span class="alo-s" style="right:auto;left:50%;margin-left:-160px;top:-40px;width:320px;height:320px;background:radial-gradient(circle,#c6e01e6b,#c6e01e1a 45%,transparent 68%)"></span><div class="cor"><small class="et-p">Armadietto</small><span class="pers">${K.personaggio(adesso())}</span><h2>Salvi prima di uscire?</h2><p>Se esci senza salvare, il personaggio torna com'era.</p>${bt("Salva ed esci", "armEsciSi:1", "v largo")}${bt("Esci senza salvare", "armEsciSi:", "largo")}</div></div>`, "notte-f");
}
// Dove si e' toccato il personaggio, nelle sue misure: dalla testa ai piedi, con la pala nella mano a destra
function parteIn(x, y) { const v = adesso(); if (y > 1000 && x > 500) return "pala"; if (y > 815 && y < 1000 && (x < 262 || x > 536)) return "polso"; if (v.schiena && y > 420 && y < 1050 && (x < 168 || x > 630)) return "schiena"; if (y < 610) return v.capo && y < 340 ? "capo" : "testa"; return y < 797 ? "maglia" : y < 965 ? "sotto" : "scarpe"; }
export const azioni = {
  armParte(id) { tocco(); apri(id); ridisegna(); },
  armTocca(_, el, ev) { const svg = el.querySelector(".pg"), m = svg.getScreenCTM(); if (!ev?.clientX || !m) return; const p = new DOMPoint(ev.clientX, ev.clientY).matrixTransform(m.inverse()); tocco(); apri(parteIn(p.x, p.y)); ridisegna(); },
  armMetti(id) { const v = { ...adesso() }, p = K.pezzo(id), via = !id || (v[A.parte] === id && K.PARTI.find((x) => x.id === A.parte).vuota); if (!via && v[A.parte] === id) return; v[A.parte] = via ? null : id; prova(v, !via && GRADO[p.rarita] > 1); },
  armCompleto(id) { const v = K.addosso(id, adesso()); A.davanti = v[A.parte]; prova(v, true); scrollTo({ top: 0, behavior: "smooth" }); },
  armMescola() { const v = { ...adesso() }; for (const p of K.PARTI) { const l = miei(p.id); v[p.id] = p.vuota && (!l.length || Math.random() < 0.25) ? null : l[Math.floor(Math.random() * l.length)].id; } A.davanti = v[A.parte]; prova(v, true); },
  armAnnulla() { azzera(); tocco(); ridisegna(true); },
  async armSalva() { const x = salva(); indietro(); await x; },
  armEsci() { sporco() ? chiediUscita("") : indietro(); },
  async armEsciSi(s) { const d = A.vai; const x = s ? salva() : azzera(); app.chiudi(); d ? app.vai(d) : indietro(); await x; },
};
const indietro = () => { azzera(); history.length > 1 ? history.back() : app.vai("profilo"); };
