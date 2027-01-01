import { CORPO_MAGLIA, foglio } from "./figura.js";
import { N, G, g as gp, cer, cuo, ret, t as tr, p as pi, spec, racchetta } from "./atelier.js";
import { COMPLETI } from "./completi.js";
import { RIQUADRI } from "./riquadri.js";
import { RACCHETTE } from "./racchette.js";
// Il personaggio: testa di pallina, guanti, pala. Tutto disegnato qui, nessuna immagine esterna.
export const PARTI = [
  { id: "testa", nome: "Testa" },
  { id: "pelle", nome: "Pelle" },
  { id: "maglia", nome: "Maglia" },
  { id: "sotto", nome: "Sotto" },
  { id: "scarpe", nome: "Scarpe" },
  { id: "pala", nome: "Racchetta", piu: "Racchette", vuota: true },
  { id: "capo", nome: "Capo", vuota: true },
  { id: "viso", nome: "Viso", vuota: true },
  { id: "polso", nome: "Polso", vuota: true },
  { id: "schiena", nome: "Schiena", vuota: true },
];
export const RARITA = { comune: "Comune", raro: "Raro", epico: "Epico", leggendario: "Leggendario" };

const P = (id, parte, nome, rarita, dove, d) => ({ id, parte, nome, rarita, ...dove, d });
const base = { base: true }, libero = { libero: true }, costa = (prezzo) => ({ prezzo }), pass = (livello, premium = false) => ({ livello, premium });
export const PEZZI = [
  P("t-classica", "testa", "Pallina", "comune", base, { c: "#dcec3a", o: "#a9bd1c", s: "#fbfff0" }),
  P("t-arancio", "testa", "Allenamento", "comune", libero, { c: "#ff9a3d", o: "#d96f14", s: "#fff4e6" }),
  P("t-rosa", "testa", "Bubble", "raro", costa(220), { c: "#ff8fc0", o: "#d95d94", s: "#fff0f7" }),
  P("t-notte", "testa", "Notturna", "raro", pass(6), { c: "#2f5be0", o: "#1a3aa8", s: "#dcec3a" }),
  P("t-ghiaccio", "testa", "Ghiaccio", "epico", costa(450), { c: "#c9f1ff", o: "#7cc7e6", s: "#ffffff", t: "ghiaccio" }),
  P("t-anguria", "testa", "Anguria", "epico", pass(15), { c: "#3fae4a", o: "#25803a", s: "#c8f2a8", t: "anguria" }),
  P("t-lava", "testa", "Lava", "leggendario", pass(28, true), { c: "#38201c", o: "#1f100e", s: "#ff7a1a", t: "lava" }),
  P("t-oro", "testa", "Pallina d'oro", "leggendario", pass(30), { c: "#ffd23c", o: "#c98f00", s: "#fff6cf", t: "oro" }),
  P("t-menta", "testa", "Menta", "raro", costa(220), { c: "#8fe3c0", o: "#4fb58d", s: "#f0fff8" }),
  P("t-ombra", "testa", "Ombra", "epico", costa(420), { c: "#2a2d36", o: "#14161b", s: "#dcec3a" }),
  P("t-cometa", "testa", "Cometa", "leggendario", costa(750), { c: "#2b1d5c", o: "#170f38", s: "#8fd6ff", t: "lava" }),

  P("m-blu", "maglia", "Blu campo", "comune", base, { c: "#1c55dc", o: "#1240ad", b: "#ffffff" }),
  P("m-bianca", "maglia", "Bianca", "comune", libero, { c: "#ffffff", o: "#d5dae4", b: "#1c55dc" }),
  P("m-verde", "maglia", "Verde vetro", "comune", libero, { c: "#1f8f86", o: "#146a64", b: "#e9fbf7" }),
  P("m-nera", "maglia", "Nera", "comune", libero, { c: "#2a2d36", o: "#17191f", b: "#dcec3a" }),
  P("m-righe", "maglia", "Righe", "raro", costa(240), { c: "#ffffff", o: "#d5dae4", b: "#e23d3d", t: "righe", k: "#e23d3d" }),
  P("m-banda", "maglia", "Banda", "raro", pass(3), { c: "#e23d3d", o: "#b02727", b: "#ffffff", t: "banda", k: "#ffffff" }),
  P("m-campo", "maglia", "Il campo", "epico", pass(12), { c: "#1c55dc", o: "#1240ad", b: "#ffffff", t: "campo", k: "#ffffff" }),
  P("m-rete", "maglia", "Rete metallica", "epico", costa(480), { c: "#2a2d36", o: "#17191f", b: "#9aa4b8", t: "rete", k: "#8d97ab" }),
  P("m-onda", "maglia", "Onda", "epico", pass(20, true), { c: "#18b3c7", o: "#0f8494", b: "#ffffff", t: "onda", k: "#0b5f86" }),
  P("m-fulmine", "maglia", "Por tres", "leggendario", pass(25), { c: "#17191f", o: "#0a0b0e", b: "#dcec3a", t: "fulmine", k: "#dcec3a" }),
  P("m-gialla", "maglia", "Gialla", "comune", costa(100), { c: "#ffd23c", o: "#c98f00", b: "#17191f" }),
  P("m-viola", "maglia", "Viola", "comune", costa(100), { c: "#7647f0", o: "#5326cf", b: "#ffffff" }),
  P("m-bandav", "maglia", "Banda vetro", "raro", costa(240), { c: "#1f8f86", o: "#146a64", b: "#ffffff", t: "banda", k: "#dcec3a" }),
  P("m-tramonto", "maglia", "Tramonto", "epico", costa(460), { c: "#ff8a3d", o: "#d9661c", b: "#ffffff", t: "onda", k: "#e2405f" }),
  P("m-scossa", "maglia", "Scossa", "leggendario", costa(700), { c: "#1c55dc", o: "#1240ad", b: "#ffffff", t: "fulmine", k: "#ffd23c" }),

  P("s-neri", "sotto", "Pantaloncini neri", "comune", base, { c: "#2a2d36", o: "#17191f" }),
  P("s-bianchi", "sotto", "Pantaloncini bianchi", "comune", libero, { c: "#ffffff", o: "#d5dae4" }),
  P("s-gonna", "sotto", "Gonna", "comune", libero, { c: "#1c55dc", o: "#1240ad", f: "gonna" }),
  P("s-gonnab", "sotto", "Gonna bianca", "raro", pass(8), { c: "#ffffff", o: "#d5dae4", f: "gonna" }),
  P("s-sabbia", "sotto", "Pantaloncini sabbia", "raro", costa(200), { c: "#e4c58d", o: "#b8955a" }),
  P("s-lime", "sotto", "Pantaloncini lime", "epico", pass(18, true), { c: "#dcec3a", o: "#a9bd1c" }),
  P("s-rossi", "sotto", "Pantaloncini rossi", "comune", costa(100), { c: "#e23d3d", o: "#a32323" }),
  P("s-gonnav", "sotto", "Gonna viola", "raro", costa(200), { c: "#7647f0", o: "#5326cf", f: "gonna" }),

  P("c-bianche", "scarpe", "Bianche", "comune", base, { c: "#ffffff", o: "#d5dae4", k: "#1c55dc" }),
  P("c-nere", "scarpe", "Nere", "comune", libero, { c: "#2a2d36", o: "#17191f", k: "#ffffff" }),
  P("c-lime", "scarpe", "Lime", "raro", costa(220), { c: "#dcec3a", o: "#a9bd1c", k: "#17191f" }),
  P("c-terra", "scarpe", "Terra", "raro", pass(10), { c: "#e2713a", o: "#b04f1f", k: "#ffffff" }),
  P("c-oro", "scarpe", "Oro", "leggendario", pass(27, true), { c: "#ffd23c", o: "#c98f00", k: "#17191f" }),
  P("c-rosse", "scarpe", "Rosse", "comune", costa(120), { c: "#e23d3d", o: "#a32323", k: "#ffffff" }),
  P("c-ghiaccio", "scarpe", "Ghiaccio", "epico", costa(420), { c: "#c9f1ff", o: "#7cc7e6", k: "#2f5be0" }),

  P("p-tonda", "pala", "Tonda", "comune", base, { f: "tonda", c: "#e23d3d", o: "#a32323", k: "#ffffff" }),
  P("p-goccia", "pala", "Goccia", "comune", libero, { f: "goccia", c: "#1c55dc", o: "#1240ad", k: "#ffffff" }),
  P("p-diamante", "pala", "Diamante", "raro", costa(300), { f: "diamante", c: "#17191f", o: "#050608", k: "#dcec3a" }),
  P("p-turchese", "pala", "Goccia turchese", "raro", pass(5), { f: "goccia", c: "#18b3c7", o: "#0f8494", k: "#ffffff" }),
  P("p-carbonio", "pala", "Carbonio", "epico", pass(22), { f: "diamante", c: "#3a3f4b", o: "#1e2128", k: "#ff7a1a", t: "carbonio" }),
  P("p-legno", "pala", "Tagliere", "epico", costa(500), { f: "tonda", c: "#c98d4e", o: "#8f5d2a", k: "#5a3716", t: "legno" }),
  P("p-sole", "pala", "Sole", "leggendario", pass(30, true), { f: "diamante", c: "#ffd23c", o: "#c98f00", k: "#e2571a", t: "sole" }),
  P("p-rosa", "pala", "Tonda rosa", "raro", costa(240), { f: "tonda", c: "#ff8fc0", o: "#d95d94", k: "#ffffff" }),
  P("p-lime", "pala", "Carbonio lime", "epico", costa(460), { f: "goccia", c: "#c6e01e", o: "#8aa10b", k: "#17191f", t: "carbonio" }),
  P("p-fuoco", "pala", "Fuoco", "leggendario", costa(800), { f: "diamante", c: "#e23d3d", o: "#a32323", k: "#ffd23c", t: "sole" }),

  P("k-fascia", "capo", "Fascia", "comune", libero, { f: "fascia", c: "#ffffff", o: "#d5dae4" }),
  P("k-cappello", "capo", "Cappellino al contrario", "comune", libero, { f: "cappello", c: "#17191f", o: "#050608" }),
  P("k-fasciar", "capo", "Fascia rossa", "raro", pass(2), { f: "fascia", c: "#e23d3d", o: "#a32323" }),
  P("k-visiera", "capo", "Visiera", "raro", costa(240), { f: "visiera", c: "#1c55dc", o: "#1240ad" }),
  P("k-occhiali", "viso", "Occhiali da sole", "epico", pass(16, true), { f: "occhiali", c: "#17191f", o: "#3f7be8" }),
  P("k-corona", "capo", "Corona", "leggendario", costa(800), { f: "corona", c: "#ffd23c", o: "#c98f00" }),
  P("k-fasciab", "capo", "Fascia blu", "comune", costa(100), { f: "fascia", c: "#1c55dc", o: "#1240ad" }),
  P("k-cappellol", "capo", "Cappellino lime", "raro", costa(220), { f: "cappello", c: "#c6e01e", o: "#8aa10b" }),
  P("k-specchio", "viso", "Occhiali a specchio", "epico", costa(450), { f: "occhiali", c: "#e2571a", o: "#ffd23c" }),

  P("w-bianco", "polso", "Polsino", "comune", libero, { c: "#ffffff", o: "#d5dae4" }),
  P("w-lime", "polso", "Polsino lime", "comune", pass(1), { c: "#dcec3a", o: "#a9bd1c" }),
  P("w-rosso", "polso", "Polsino rosso", "comune", costa(100), { c: "#e23d3d", o: "#a32323" }),
  P("w-blu", "polso", "Polsino blu", "comune", costa(80), { c: "#1c55dc", o: "#1240ad" }),
  P("w-oro", "polso", "Polsino d'oro", "epico", costa(400), { c: "#ffd23c", o: "#c98f00" }),
  P("b-pelle", "pelle", "La tua pelle", "comune", base, { c: "#ffffff" }),
  P("b-corallo", "pelle", "Corallo", "comune", costa(1), { c: "#ff9f9a" }),
  P("b-aliena", "pelle", "Aliena", "raro", costa(1), { c: "#8fe37a" }),
  P("b-ghiaccio", "pelle", "Di ghiaccio", "raro", costa(1), { c: "#a9e6ff" }),
  P("b-oro", "pelle", "Dorata", "epico", costa(1), { c: "#ffcf4a" }),
  P("b-notte", "pelle", "Mezzanotte", "epico", costa(1), { c: "#4a4fa8" }),

  P("v-tondi", "viso", "Occhiali tondi", "comune", libero, { v: `${tr("M181 418Q230 396 292 430M617 418Q568 396 506 430", N, 14)}${tr("M377 430Q399 416 421 430", N, 14)}${pi(cer(334, 442, 50), "#dff6ff", 0.45)}${pi(cer(464, 442, 50), "#dff6ff", 0.45)}${tr(cer(334, 442, 50), N, 17)}${tr(cer(464, 442, 50), N, 17)}${tr(cer(334, 442, 50), "#ffd23c", 6)}${tr(cer(464, 442, 50), "#ffd23c", 6)}` }),
  P("v-cerotto", "viso", "Cerotto", "comune", costa(1), { v: `<g transform="translate(505 535) rotate(-24)">${gp(ret(-52, -19, 104, 38, 18), "#f3c79a", pi(ret(-18, -19, 36, 38), "#e2a873"), { w: 7 })}${[-8, 8].map((x) => [-7, 7].map((y) => pi(cer(x, y, 3), "#a86f3e")).join("")).join("")}</g>` }),
  P("v-baffi", "viso", "Baffoni", "raro", costa(1), { v: gp("M399 516Q360 494 322 512Q296 526 262 506Q268 560 322 562Q372 562 399 536Q426 562 476 562Q530 560 536 506Q502 526 476 512Q438 494 399 516Z", "#5a3217", tr("M330 530Q352 520 376 532M468 530Q446 520 422 532", "#8a5128", 7), { w: 9, dx: 9, dy: 8 }) }),
  P("v-gioco", "viso", "Occhiali da gioco", "raro", costa(1), { v: `${tr("M182 420Q220 410 262 418M616 420Q578 410 536 418", N, 34)}${tr("M186 420Q222 411 262 418M612 420Q576 411 536 418", "#c6e01e", 18)}${G("M262 396Q399 366 536 396Q548 470 486 496Q430 508 399 470Q368 508 312 496Q250 470 262 396Z", "#bfeaff", pi("M280 400L350 384L306 492L272 470Z", "#fff", 0.55), { w: 15, om: 0 })}${tr("M262 396Q399 366 536 396Q548 470 486 496Q430 508 399 470Q368 508 312 496Q250 470 262 396Z", "#c6e01e", 6)}` }),
  P("v-cuori", "viso", "Occhiali a cuore", "epico", costa(1), { v: `${tr("M181 420Q226 404 276 428M617 420Q572 404 522 428M385 436H413", N, 15)}${gp(cuo(330, 440, 58), "#ff4f7a", pi("M282 404L316 396L300 470Z", "#fff", 0.4), { w: 12 })}${gp(cuo(468, 440, 58), "#ff4f7a", pi("M420 404L454 396L438 470Z", "#fff", 0.4), { w: 12 })}` }),
];
// Come in PitchEye, certi pezzi si colorano: cinque tinte, il pezzo ricorda la sua (skin.tinte)
const TINTE = {
  "b-pelle": ["#ffffff", "#f8d8ba", "#dca36b", "#925a37", "#54331f"], "k-fascia": ["#ffffff", "#c6e01e", "#ff8a2c", "#ff8fc0", "#2a2d36"], "k-cappello": ["#17191f", "#ffffff", "#1f8f86", "#ff8a2c", "#7a4fe0"], "w-bianco": ["#ffffff", "#ff8a2c", "#ff8fc0", "#18b3c7", "#2a2d36"],
  "s-gonna": ["#1c55dc", "#2a2d36", "#ff8a2c", "#ff8fc0", "#1f8f86"], "c-bianche": ["#ffffff", "#ffd23c", "#ff8a2c", "#ff8fc0", "#8fe3c0"], "p-tonda": ["#e23d3d", "#ff8a2c", "#3fae4a", "#7a4fe0", "#ffffff"], "p-goccia": ["#1c55dc", "#e23d3d", "#c6e01e", "#ff8a2c", "#2a2d36"],
};
for (const p of PEZZI) if (TINTE[p.id]) p.tinte = TINTE[p.id];
const scuro = (c, k = 0.74) => `#${[1, 3, 5].map((i) => Math.round(parseInt(c.slice(i, i + 2), 16) * k).toString(16).padStart(2, "0")).join("")}`;
const colora = (p, c) => { if (!c || !p.tinte?.includes(c) || c === p.d.c) return p.d; return { ...p.d, c, o: scuro(c), ...(p.d.k && c === "#ffffff" ? { k: p.d.c } : {}) }; };
for (const [id, nome, rarita, d] of RACCHETTE) PEZZI.push({ id, parte: "pala", nome, rarita, prezzo: 1, d });
// I completi dell'atelier: un tema, un pezzo per parte. L'id del pezzo e' tema-parte
for (const c of COMPLETI) for (const [parte, [nome, d, x]] of Object.entries(c.pezzi)) PEZZI.push({ id: `${c.id}-${parte}`, parte, nome, rarita: c.rarita, completo: c.id, d, ...x });
// I prezzi sono quelli di PitchEye: dipendono dalla fascia e dalla parte
export const PREZZI = { comune: { testa: 50, pelle: 30, viso: 30, maglia: 50, sotto: 40, scarpe: 50, pala: 50, capo: 40, polso: 25, schiena: 40 }, raro: { testa: 70, pelle: 40, viso: 45, maglia: 70, sotto: 55, scarpe: 70, pala: 70, capo: 55, polso: 35, schiena: 55 }, epico: { testa: 100, pelle: 60, viso: 60, maglia: 100, sotto: 80, scarpe: 100, pala: 100, capo: 80, polso: 50, schiena: 80 }, leggendario: { testa: 150, pelle: 90, viso: 90, maglia: 150, sotto: 120, scarpe: 150, pala: 150, capo: 120, polso: 75, schiena: 120 } };
for (const p of PEZZI) { p.prima = { nome: p.nome, rarita: p.rarita, libero: !!p.libero }; p.prezzo = p.base || p.libero ? null : PREZZI[p.rarita][p.parte]; }
for (const c of COMPLETI) c.prima = { nome: c.nome, rarita: c.rarita };
// Quello che si e' deciso dal gestionale vale piu' di quello scritto qui: nome, fascia, prezzo, dove si trova
let cambi = "";
export function applica(R) {
  const k = JSON.stringify([R?.pezzi || {}, R?.completi || {}]); if (k === cambi) return; cambi = k;
  for (const c of COMPLETI) { const x = R?.completi?.[c.id] || {}; c.nome = x.nome || c.prima.nome; c.rarita = PREZZI[x.rarita] ? x.rarita : c.prima.rarita; c.sconto = x.sconto >= 0 ? Number(x.sconto) : undefined; }
  for (const p of PEZZI) { const x = R?.pezzi?.[p.id] || {}; p.nome = x.nome || p.prima.nome; p.rarita = PREZZI[x.rarita] ? x.rarita : p.prima.rarita; p.via = x.via || null; p.libero = x.via ? x.via === "gratis" : p.prima.libero; p.prezzo = p.base || p.libero ? null : Number(x.prezzo) > 0 ? Number(x.prezzo) : PREZZI[p.rarita][p.parte]; }
}
export const completo = (id) => COMPLETI.find((c) => c.id === id);
export const pezziDi = (id) => PEZZI.filter((p) => p.completo === id);
export const addosso = (id, sopra = {}) => ({ ...sopra, ...Object.fromEntries(pezziDi(id).map((p) => [p.parte, p.id])) });
export { COMPLETI };
const PER_ID = Object.fromEntries(PEZZI.map((p) => [p.id, p]));
export const pezzo = (id) => PER_ID[id];
export const BASE = Object.fromEntries(PARTI.map((p) => [p.id, PEZZI.find((x) => x.parte === p.id && x.base)?.id ?? null]));
export const gratis = (p) => !!(p.base || p.libero);
export const possiede = (g, p) => gratis(p) || (g.pezzi || []).includes(p.id);
// Cosa ha addosso davvero: i pezzi che non esistono piu' tornano quelli di base, gli occhiali di una volta passano dal capo al viso
export const vestito = (g) => { const v = { ...BASE, ...(g?.skin || {}) }, t = v.tinte || {}; delete v.tinte; if (PER_ID[v.capo]?.parte === "viso") { v.viso = v.capo; v.capo = null; } for (const k in v) if (v[k] === undefined || (v[k] && !PER_ID[v[k]])) v[k] = BASE[k] ?? null; v.tinte = t; return v; };

const NERO = "#141010";
let conta = 0;
foglio();
// i disegni nati piccoli si ingrandiscono: la linea nera resta dello stesso spessore
const fine = (s, k) => s.replace(/stroke-width="([\d.]+)"/g, (_, w) => `stroke-width="${+(w * k).toFixed(2)}"`);

const PALLA = "M399 44C571 44 711 168 711 326.500S571 609 399 609 87 485 87 326.5 227 44 399 44Z", CUCITURE = "M142 70C246 180 246 470 142 584M656 70C552 180 552 470 656 584";
function palla(d, u) {
  const t = {
    ghiaccio: `<path d="M300 90l60 46-22 48M470 84l-34 58 52 34M330 560l44-52 60 34" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/>`,
    anguria: `<path d="M290 40q-90 260 0 580M399 30v590M508 40q90 260 0 580" fill="none" stroke="#1c6b2c" stroke-width="40" stroke-linecap="round"/>`,
    lava: `<path d="M150 210l110-40 60-90 70 60 90-70 60 100 120 30M230 540l90-60 80 50 90-40 90 60" fill="none" stroke="#ff7a1a" stroke-width="24" stroke-linejoin="round" stroke-linecap="round"/><path d="M150 210l110-40 60-90 70 60 90-70 60 100 120 30M230 540l90-60 80 50 90-40 90 60" fill="none" stroke="#ffd23c" stroke-width="8" stroke-linejoin="round"/>`,
    oro: `<path d="M262 122q50-40 120-48" fill="none" stroke="#fff" stroke-width="22" stroke-linecap="round" opacity=".9"/>`,
  }[d.t] || "";
  if (d.x || d.die || d.dav) return ricca(d, u);
  return `<g transform="translate(399 611) scale(.7) translate(-399 -611)"><clipPath id="${u}h"><path d="${PALLA}"/></clipPath><path d="${PALLA}" fill="${d.c}"/><g clip-path="url(#${u}h)"><path d="M87 326q40 210 312 214t312-214v300H87z" fill="${d.o}"/>${t}<path d="M268 262Q399 312 530 262 520 290 508 296 502 330 508 356L516 380Q530 392 538 405H494L399 424 304 405H260Q268 392 282 380L290 356Q296 330 290 296 278 290 268 262Z" fill="#000" opacity=".2"/><path d="${CUCITURE}" fill="none" stroke="${NERO}" stroke-width="44"/><path d="${CUCITURE}" fill="none" stroke="${d.s}" stroke-width="25"/></g><use href="#fg-occhi"/><path d="${PALLA}" fill="none" stroke="${NERO}" stroke-width="13"/></g>`;
}

// la testa dei completi: stessa pallina e stesso sguardo, con la pelle, le orecchie e le corna del tema
function ricca(d, u) {
  const base = palla({ c: d.c, o: d.o, s: d.s }, u), dentro = d.x ? `<clipPath id="${u}k"><path d="M399 215C519.400 215 617.400 301.800 617.400 411.500S519.400 609.300 399 609.300 180.600 521.100 180.600 411.500 278.600 215 399 215Z"/></clipPath>` : "";
  // la pelle va sopra al colore e sotto a sguardo e contorno: si infila dopo il primo gruppo ritagliato
  const i = base.indexOf('<g clip-path="url(#' + u + 'h)">'), j = base.indexOf(">", i) + 1;
  return `${d.die || ""}${dentro}${d.x ? base.slice(0, j) + `<g transform="translate(399 611) scale(1.428571) translate(-399 -611)">${d.x}</g>` + base.slice(j) : base}${d.dav || ""}`;
}
function maglia(d) {
  const k = d.k;
  const t = {
    righe: `<path d="M321 540v300M399 540v300M477 540v300M252 560l-62 180M546 560l62 180" stroke="${k}" stroke-width="30"/>`,
    banda: `<path d="M210 560L560 840" stroke="${k}" stroke-width="70"/>`,
    campo: `<path d="M316 640h166v142h-166zM316 711h166M399 640v36M399 746v36" fill="none" stroke="${k}" stroke-width="9"/>`,
    rete: Array.from({ length: 20 }, (_, i) => `<path d="M${-60 + i * 36} 540l300 300M${858 - i * 36} 540l-300 300" stroke="${k}" stroke-width="5" opacity=".75"/>`).join(""),
    onda: `<path d="M160 748q56-36 112 0t112 0 112 0 112 0 112 0v110H160z" fill="${k}"/><path d="M160 712q56-36 112 0t112 0 112 0 112 0 112 0" fill="none" stroke="#fff" stroke-width="11"/>`,
    fulmine: `<path d="M424 630l-74 92h44l-22 78 80-102h-48z" fill="${k}"/>`,
  }[d.t] || "";
  return `<path d="${CORPO_MAGLIA}" fill="${d.c}"/><g clip-path="url(#fg-t)">${t}${d.x || ""}<use href="#fg-maglia-ombre"/></g><use href="#fg-maglia-bordi" style="--b:${d.b}"/>${d.dav || ""}`;
}
function sotto(d) {
  if (d.v) return d.v;
  if (d.f !== "gonna") return `<use href="#fg-sotto" style="--c:${d.c}"/>`;
  const f = "M288 806H510L556 944Q399 994 242 944Z";
  return `<path d="${f}" fill="${d.c}"/><path d="M448 806h62l46 138q-40 16-84 22zM330 806l-22 156M399 806v168" fill="${d.o}" stroke="${d.o}" stroke-width="6" opacity=".75"/><path d="${f}" fill="none" stroke="${NERO}" stroke-width="8" stroke-linejoin="round"/>`;
}
const scarpa = (d) => d.v || `<g stroke="${NERO}" stroke-linejoin="round" stroke-linecap="round"><path d="M316 1094v-28c0-10 40-10 40 0v28z" fill="${d.o}" stroke-width="4.5"/><path d="M292 1078c-1 32-2 57-3 74-6 20-11 48-11 84h116c0-36-5-64-11-84-1-17-2-42-3-74-18 10-70 10-88 0z" fill="${d.c}" stroke-width="5.5"/><path d="M296 1086c-1 26-2 50-3 67-6 20-10 44-11 80h14c-1-40 0-90 4-146zM372 1088c5 50 7 96 4 145h15c-1-34-5-60-11-80-1-17-2-41-3-68z" fill="#000" fill-opacity=".22" stroke="none"/><path d="M318 1088h36v108c0 8-36 8-36 0z" fill="${d.o}" stroke="none"/><path d="M280 1212c24-22 88-22 112 0" fill="none" stroke-width="4.5"/>${[1104, 1126, 1148, 1170].map((y) => `<path d="M321 ${y}h30" stroke-width="12"/><path d="M321 ${y}h30" stroke="${d.k}" stroke-width="6.5"/>`).join("")}<path d="M281 1232h110c5 0 7 4 7 9v25c0 9-7 14-17 14h-90c-10 0-17-5-17-14v-25c0-5 2-9 7-9z" fill="#fff" stroke-width="5.5"/><path d="M281 1257h110" stroke-width="3" stroke-opacity=".3"/></g>`;
const coppia = (s) => `${s}<g transform="translate(798 0) scale(-1 1)">${s}</g>`;
const mano = `<use href="#fg-mano" transform="translate(179.17 894)"/>`;
const polsino = (d) => d.v || `<path d="M151 852q30 6 56 14l-9 40q-26-10-56-14z" fill="${d.c}" stroke="${NERO}" stroke-width="7" stroke-linejoin="round"/><path d="M147 878q28 5 54 14" fill="none" stroke="${d.o}" stroke-width="5"/>`;
export function pala(d) {
  if (d.v) return d.v;
  const t = { carbonio: Array.from({ length: 18 }, (_, i) => `<path d="M${-130 + i * 16}-210l120 200" stroke="#565d6c" stroke-width="5"/>`).join(""), legno: `<path d="M-66-150q66-16 132 0M-70-112q70-16 140 0M-60-72q60-14 120 0" fill="none" stroke="${d.k}" stroke-width="5" opacity=".6"/>`, sole: Array.from({ length: 12 }, (_, i) => `<path d="M0-112l-9-120h18z" fill="${d.k}" transform="rotate(${i * 30} 0 -112)"/>`).join("") }[d.t] || `<path d="M-90-66L90-160v-36L-90-102z" fill="${d.k}" opacity=".92"/>`;
  return racchetta(d.f, d.c, t, { m: "#2a2d36", m2: d.k === d.c ? "#fff" : d.t ? d.c : d.k });
}
// La mano chiusa sul manico: dietro il palmo, poi la racchetta, davanti il pollice e quattro dita che la stringono. Il pomolo spunta sotto, del colore del manico
const DITO = [[-52, 66, 38], [-17, 70, 38], [18, 66, 37], [51, 54, 33]];
function impugna(d) {
  const P = "var(--p,#fff)", o = { w: 8, lu: 0, om: 0.19 }, v = pala(d), m = d.m || v.match(/fill="(#[0-9a-f]{3,6})"/i)?.[1] || "#2a2d36";
  return `<g transform="translate(652 980) rotate(10)">${G("M-44-84C8-90 40-52 40-2C40 52 4 84-42 84C-92 84-118 46-118 2C-118-46-92-80-44-84Z", P, "", { ...o, dx: -20, dy: 12 })}${G("M-21 0H21V94Q21 106 9 106H-9Q-21 106-21 94Z", m, "", { w: 8, dx: 9, dy: 8, lu: 0.2 })}<g transform="translate(0 -83) scale(1.95)">${v}</g>${DITO.map(([y, x, h]) => G(ret(-38, y, x + 38, h, h / 2), P, "", { ...o, dx: -7, dy: 9 })).reverse().join("")}${G("M-104-18Q-104-66-58-80Q-20-90 22-88Q44-86 43-68Q41-50 18-50Q-14-51-34-42Q-52-32-54-8Q-60 14-82 12Q-102 8-104-18Z", P, "", { ...o, dx: -6, dy: 9 })}</g>`;
}
function capoNudo(d) {
  if (d.f === "fascia") return `<path d="M103 116q97-44 194 0l4 24q-101-42-202 0z" fill="${d.c}" stroke="${NERO}" stroke-width="8" stroke-linejoin="round"/><path d="M296 122l34-14M298 134l32 10" stroke="${NERO}" stroke-width="15" stroke-linecap="round"/><path d="M296 122l34-14M298 134l32 10" stroke="${d.c}" stroke-width="7" stroke-linecap="round"/>`;
  if (d.f === "cappello") return `<path d="M98 118Q104 34 200 34t102 84q-102-40-204 0z" fill="${d.c}" stroke="${NERO}" stroke-width="9" stroke-linejoin="round"/><path d="M168 98q32-34 64 0" fill="none" stroke="${d.o === "#050608" ? "#454b59" : d.o}" stroke-width="7"/><path d="M286 96q44 2 58 30-32 6-50-2z" fill="${d.c}" stroke="${NERO}" stroke-width="8" stroke-linejoin="round"/><circle cx="200" cy="34" r="8" fill="${NERO}"/>`;
  if (d.f === "visiera") return `<path d="M100 118q100-46 200 0l3 20q-103-42-206 0z" fill="${d.c}" stroke="${NERO}" stroke-width="8"/><path d="M96 134q104-44 208 0-20 22-104 18T96 134z" fill="${d.o}" stroke="${NERO}" stroke-width="8" stroke-linejoin="round" transform="translate(0 -8)"/>`;
  if (d.f === "occhiali") return `<path d="M108 128h184" stroke="${NERO}" stroke-width="12"/><path d="M136 124h58q2 46-28 48-30-2-30-48zM206 124h58q0 46-30 48-30-2-28-48z" fill="${d.c}" stroke="${NERO}" stroke-width="7"/><path d="M146 132l18 0-14 24zM216 132l18 0-14 24z" fill="${d.o}"/>`;
  return `<path d="M128 74l-6-62 40 28 38-44 38 44 40-28-6 62q-72-24-144 0z" fill="${d.c}" stroke="${NERO}" stroke-width="9" stroke-linejoin="round"/><path d="M134 66q66-20 132 0" fill="none" stroke="${d.o}" stroke-width="8"/><circle cx="200" cy="34" r="8" fill="#e23d3d" stroke="${NERO}" stroke-width="4"/>`;
}
const capo = (d) => d.v || `<g transform="translate(399 ${{ fascia: 376, visiera: 372, cappello: 392, occhiali: 452, corona: 396 }[d.f]}) scale(${d.f === "occhiali" ? "2.5 2.3" : "2.180 2"}) translate(-200 -146)">${fine(capoNudo(d), .5)}</g>`;

// Questi stavano tutti dalla parte della racchetta e ci finivano dietro: si mettono dall'altra spalla. Misurato con ogni racchetta: test/coperti.py
const SPECCHIO = new Set(["corsaro", "sottobosco", "cono", "frontiera", "neve", "serra", "rettilineo", "tramezzo", "pinna", "sirena"].map((x) => `${x}-schiena`));
const dietro = (p, k, id) => (!p?.[k] ? "" : SPECCHIO.has(id) ? `<g transform="translate(798 0) scale(-1 1)">${p[k]}</g>` : p[k]);

// centro = in mezzo ci sta il corpo, e la racchetta esce di lato: serve dove il personaggio sta in piedi su qualcosa
export function personaggio(skin, { vista = "intero", classe = "", titolo = "", fermo = false, centro = false, volto = null } = {}) {
  const v = vestito({ skin }), u = "s" + ++conta, d = (k) => v[k] && colora(PER_ID[v[k]], v.tinte[v[k]]);
  // cappelli alti, orecchie e mantelli chiedono un po' di spazio in piu'
  const alto = [d("capo"), d("testa")].some((x) => x?.alto || x?.f === "corona"), largo = !!d("schiena");
  let box = { intero: d("pala") ? (alto || largo ? "0 28 918 1306" : "46 146 846 1158") : alto || largo ? "0 28 798 1306" : "46 146 722 1158", busto: alto || largo ? "49 40 700 793" : "100 146 600 680", testa: alto ? "119 50 560 560" : v.capo ? "158 156 482 482" : "184 198 430 430" }[vista];
  if (centro && vista === "intero") { box = alto || largo ? "0 28 798 1306" : "38 146 722 1158"; classe += " centro"; }
  const polso = d("polso") ? polsino(d("polso")) : "";
  const corpo = `${dietro(d("schiena"), "die", v.schiena)}<use href="#fg-corpo"/>${d("sotto").sopra ? coppia(scarpa(d("scarpe"))) + sotto(d("sotto")) : sotto(d("sotto")) + coppia(scarpa(d("scarpe")))}${maglia(d("maglia"))}${dietro(d("schiena"), "dav", v.schiena)}${coppia(polso)}${mano}${d("pala") ? impugna(d("pala")) : `<g transform="translate(798 0) scale(-1 1)">${mano}</g>`}`;
  return `<svg class="pg ${classe}" viewBox="${fermo ? "50 28 850 1306" : box}" ${fermo ? 'preserveAspectRatio="xMidYMax meet" ' : ""}style="--p:${d("pelle").c}" ${titolo ? `role="img" aria-label="${titolo}"` : 'aria-hidden="true"'}>${vista === "testa" ? "" : corpo}<g class="testa">${palla(d("testa"), u)}${volto ? volto(d("testa").c, u) : ""}${d("viso") ? capo(d("viso")) : ""}${d("capo") ? capo(d("capo")) : ""}</g></svg>`;
}
// La faccia nei tondini: lo stesso disegno fatto una volta sola e tenuto come immagine. In una lista ce ne sono decine, e rifarle ogni volta rallentava il cambio di scheda
const facce = new Map(); let pezziF = null;
const conPezzi = (svg) => { // ci mette dentro i pezzi che richiama dalla pagina: un'immagine da sola non li vede
  pezziF ??= new Map(); const presi = new Set(), cerca = (t) => { for (const [, id] of t.matchAll(/#(fg-[\w-]+)/g)) if (!presi.has(id)) { if (!pezziF.has(id)) { const n = document.getElementById(id); pezziF.set(id, n ? new XMLSerializer().serializeToString(n) : ""); } presi.add(id); cerca(pezziF.get(id)); } }; cerca(svg);
  return svg.replace(/^<svg [^>]*?viewBox="([^"]+)"[^>]*?style="([^"]*)"[^>]*>/, (_, v, s) => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="176" height="176" viewBox="${v}" style="${s}"><defs>${[...presi].map((id) => pezziF.get(id)).join("")}</defs>`);
};
export function faccia(skin) {
  const intera = () => personaggio(skin, { vista: "testa" }); if (typeof document === "undefined" || !document.getElementById?.("figura") || !globalThis.Blob || faccia.no) return intera();
  const k = JSON.stringify(vestito({ skin })); let x = facce.get(k);
  if (!x) { if (facce.size > 300) facce.clear(); const im = new Image(); im.src = URL.createObjectURL(new Blob([conPezzi(intera())], { type: "image/svg+xml" })); facce.set(k, x = { im, intera }); }
  return `<img class="pg" alt="" aria-hidden="true" decoding="sync" src="${x.im.src}">`;
}
// Se da qualche parte le immagini cosi' non si possono aprire, si torna al disegno intero
if (typeof document !== "undefined") document.addEventListener?.("error", (ev) => { const t = ev.target; if (t?.tagName !== "IMG" || !t.src.startsWith("blob:")) return; for (const x of facce.values()) if (x.im.src === t.src) { faccia.no = true; t.outerHTML = x.intera(); return; } }, true);
export function anteprima(p, tinta) {
  const u = "a" + ++conta, d = colora(p, tinta);
  const c = { testa: ["166 180 466 466", () => palla(d, u)], maglia: ["166 470 466 430", () => maglia(d)], sotto: ["229 730 340 320", () => sotto(d)], scarpe: ["226 1046 220 246", () => scarpa(d)], pala: ["-92 -196 184 262", () => pala(d)], capo: [{ fascia: "150 170 540 200", cappello: "150 150 520 280", visiera: "150 220 500 180", corona: "250 160 300 190" }[d.f], () => capo(d)], viso: [d.f ? "160 370 480 180" : { "v-cerotto": "430 460 150 150", "v-baffi": "240 440 318 174" }[p.id] || "160 340 478 190", () => capo(d)], pelle: ["70 556 658 512", () => `<g style="--p:${d.c}"><use href="#fg-corpo"/>${coppia(mano)}</g>`], polso: ["130 838 92 82", () => polsino(d)], schiena: ["60 520 678 700", () => dietro(d, "die", p.id) + dietro(d, "dav", p.id)] }[p.parte];
  if (p.completo) c[0] = RIQUADRI[p.id] || "0 0 798 1328"; else if (p.parte === "pala") c[0] = d.v ? "-108 -224 216 286" : "-104 -210 208 272";
  return `<svg class="pz" viewBox="${c[0]}" aria-hidden="true">${c[1]()}</svg>`;
}
// Il marchio: la pallina da vicino, con lo sguardo di PitchEye. Lo stesso disegno fa l'icona sul telefono
export const marchio = `<svg viewBox="0 0 512 512" aria-hidden="true"><clipPath id="mk"><circle cx="256" cy="256" r="244"/></clipPath><g clip-path="url(#mk)"><path d="M-160-160H672V672H-160z" fill="#d8ef2c"/><path d="M-160-160H672V70Q256 -46 -160 70Z" fill="#eafa7c"/><path d="M-160 672H672V390Q256 586 -160 390Z" fill="#b3cc18"/><path d="M-150 -104C26 40 56 140 56 256S26 472 -150 616" fill="none" stroke="#eafa7c" stroke-width="72" /><path d="M662 -104C486 40 456 140 456 256S486 472 662 616" fill="none" stroke="#eafa7c" stroke-width="72" /><path d="M74 152Q256 206 438 152Q428 178 410 192Q400 240 408 282L418 312Q436 330 446 347H384L256 372L128 347H66Q76 330 94 312L104 282Q112 240 102 192Q84 178 74 152Z" fill="#000" opacity=".2"/><g transform="translate(256 256) scale(1.3838) translate(-399 -341)"><use href="#fg-occhi"/></g><path d="M-150 -104C26 40 56 140 56 256S26 472 -150 616" fill="none" stroke="#141010" stroke-width="54" /><path d="M662 -104C486 40 456 140 456 256S486 472 662 616" fill="none" stroke="#141010" stroke-width="54" /><path d="M-150 -104C26 40 56 140 56 256S26 472 -150 616" fill="none" stroke="#fff" stroke-width="31" /><path d="M662 -104C486 40 456 140 456 256S486 472 662 616" fill="none" stroke="#fff" stroke-width="31" /><path d="M-150 -104C26 40 56 140 56 256S26 472 -150 616" fill="none" stroke="#d5d8dc" stroke-width="8" transform="translate(-11 0)"/><path d="M662 -104C486 40 456 140 456 256S486 472 662 616" fill="none" stroke="#d5d8dc" stroke-width="8" transform="translate(11 0)"/></g><circle cx="256" cy="256" r="244" fill="none" stroke="#141010" stroke-width="22"/></svg>`;

// ---------- i disegni che si fanno solo quando servono ----------
// Con centinaia di pezzi disegnarli tutti insieme blocca i telefoni lenti: qui c'e' il posto, il disegno arriva quando sta per vedersi
const pronti = new Map(), fai = (k) => { if (!pronti.has(k)) { if (pronti.size > 160) pronti.clear(); const [t, id] = k.split(":"); pronti.set(k, t === "c" ? personaggio(addosso(id)) : anteprima(PER_ID[id])); } return pronti.get(k); };
export const pigro = (p) => `<span class="pgr" data-pg="p:${p.id}" role="presentation"></span>`;
export const pigroC = (id) => `<span class="pgr" data-pg="c:${id}" role="presentation"></span>`;
const riempi = (x) => { x.innerHTML = fai(x.dataset.pg); x.removeAttribute("data-pg"); };
let guarda = null;
export function disegnaPigri(r = document) {
  const l = r.querySelectorAll("[data-pg]"); if (!l.length) return; if (!globalThis.IntersectionObserver) return l.forEach(riempi);
  guarda ??= new IntersectionObserver((v) => v.forEach((x) => { if (x.isIntersecting) { guarda.unobserve(x.target); if (x.target.dataset.pg) riempi(x.target); } }), { rootMargin: "260px 120px" });
  // quelli gia' visibili si fanno subito, senza lampi bianchi
  let n = 0; for (const x of l) { const b = x.getBoundingClientRect(); if (b.top < innerHeight + 40 && b.bottom > -40 && b.left < innerWidth && b.right > 0 && n++ < 24) riempi(x); else guarda.observe(x); }
}
