// Le skin nel gestionale: che cosa c'e' nello shop e quando, i pezzi con nome, fascia e prezzo, i premi del pass. Tutto finisce in config.skin
import * as St from "./stat.js";
import * as K from "./skin.js";
import * as V from "./vetrina.js";
import { conf, salvaConf } from "./dati.js";
import { e, bt, icona } from "./ui.js";
import { moneta, migliaia } from "./negozio.js";
import { x2 } from "./pass.js";

let app; export const collega = (a) => { app = a; };
const P = { shop: null, bozza: null, scelte: false, rar: "", cerca: "", parte: "completi", dove: "", pezzo: null, st: null, pista: "base", liv: null, tipo: null, cercaP: "", bp: null };
const R = () => conf().skin || {};
const salva = async (d) => { await salvaConf({ skin: { ...R(), ...d } }); K.applica(R()); };
const oggi = () => V.giornoDi();
const G = new Intl.DateTimeFormat("it-IT", { day: "numeric", month: "short", timeZone: "UTC" });
const giorno = (g) => G.format(new Date(`${g}T12:00:00Z`)), tra = (a, b) => `${giorno(a)} - ${giorno(b)}`;
const fase = (d) => (d.dal > oggi() ? "presto" : d.al < oggi() ? "finito" : "adesso"), FASI = { presto: "In arrivo", finito: "Finito", adesso: "Adesso" };
const RAR = Object.keys(K.RARITA), costo = (id) => K.pezziDi(id).reduce((n, p) => n + (p.prezzo || 0), 0);
const pill = (f, v, l) => `<div class="gpl" role="group">${l.map(([k, t, n]) => `<button class="${v === k ? "on" : ""}" aria-pressed="${v === k}" data-f="${f}:${k}">${t}${n != null ? `<span class="n">${n}</span>` : ""}</button>`).join("")}</div>`;
const cerca = (f, v, t) => `<label class="gce">${icona("cerca", "p")}<input type="text" id="${f}" data-i="${f}" value="${e(v)}" placeholder="${t}" aria-label="${t}" autocomplete="off"></label>`;
const rarita = (f, v) => pill(f, v, [["", "Tutte"], ...RAR.map((r) => [r, `<i class="rr ${r}"></i>${K.RARITA[r]}`])]);
const trova = (q) => { const s = q.trim().toLowerCase(); return (n) => !s || n.toLowerCase().includes(s); };

// ---------- dove sta un pezzo ----------
const stagioni = () => { const l = []; let t = Date.now(); for (let i = 0; i < 5; i++) { const s = St.stagione(t); l.push(s); t = s.a + 864e5; } return l; };
function doveNelPass(id) { for (const s of stagioni().slice(0, 2)) { const t = V.pistaDi(s.id, R()); for (const k of ["base", "premium"]) { const i = t[k].findIndex((x) => x.p === id); if (i >= 0) return { st: s, k, l: i + 1 }; } } return null; }
const DOVE = { "": "Da solo", shop: "Solo shop", sempre: "Sempre in vendita", gratis: "Gratis per tutti", nascosto: "Nascosto" };

// ---------- cornice ----------
const SCHEDE = [["shop", "Shop"], ["pezzi", "Pezzi"], ["pass", "Pass"]];
export function skin(id) {
  const v = SCHEDE.some(([k]) => k === id) ? id : "shop";
  return `<div class="riga tra wrap"><h1>Skin</h1><div class="gpl" role="navigation" aria-label="Parti delle skin">${SCHEDE.map(([k, t]) => `<a href="#gestionale-skin-${k}" class="${k === v ? "on" : ""}" ${k === v ? 'aria-current="page"' : ""}>${t}</a>`).join("")}</div></div>${{ shop, pezzi, pass }[v]()}`;
}
const strisce = (f, att, l) => `<div class="gst">${l.map((x) => `<button class="${att === x.id ? "on" : ""}" aria-pressed="${att === x.id}" data-f="${f}:${x.id}"><b>${e(x.nome)}</b><span class="m">${x.sotto}</span>${x.fase ? `<span class="et ${x.fase === "adesso" ? "ok" : ""}">${FASI[x.fase]}</span>` : ""}</button>`).join("")}</div>`;
const tessera = (f, id, on, sotto) => { const c = K.completo(id); return `<button class="gco ${c.rarita} ${on ? "on" : ""}" aria-pressed="${on}" data-f="${f}:${id}"><span class="gcp">${K.pigroC(id)}</span><b>${e(c.nome)}</b><span class="m">${sotto}</span>${on ? `<span class="fatto">${icona("ok", "p")}</span>` : ""}</button>`; };

// ---------- shop ----------
const elenco = () => [...(R().shop || [])].sort((a, b) => a.dal.localeCompare(b.dal));
const vuoto = () => { const u = elenco().filter((d) => d.al >= oggi()).at(-1), dal = u ? V.piuGiorni(u.al, 1) : oggi(); return { id: "", nome: `Shop del ${giorno(dal)}`, dal, al: V.piuGiorni(dal, 6), pezzi: [] }; };
const bozza = () => { const v = elenco().find((d) => d.id === P.shop) || null; if (P.bozza && P.bozza.id === (v?.id || "")) return P.bozza; return (P.bozza = structuredClone(v || vuoto())); };
function listaShop() {
  const b = bozza(), dentro = (id) => K.pezziDi(id).some((p) => b.pezzi.includes(p.id)), prova = trova(P.cerca), nelP = V.nelPass(R()), q = K.COMPLETI.filter((c) => (!P.scelte || dentro(c.id)) && (!P.rar || c.rarita === P.rar) && prova(c.nome));
  return q.length ? `<div class="ggr">${q.map((c) => tessera("gsMetti", c.id, dentro(c.id), nelP.has(`${c.id}-testa`) ? "Nel pass" : `${migliaia(costo(c.id))} gettoni`)).join("")}</div>` : `<p class="m">${P.scelte && !P.cerca && !P.rar ? "Ancora vuoto." : "Niente qui."}</p>`;
}
function shop() {
  const l = elenco(), b = bozza(), dentro = (id) => K.pezziDi(id).some((p) => b.pezzi.includes(p.id));
  const scelti = K.COMPLETI.filter((c) => dentro(c.id)), mio = l.find((d) => fase(d) === "adesso");
  const giro = Array.from({ length: 8 }, (_, i) => V.settimana(R(), Date.now() + i * 6048e5));
  return `<p class="m" style="max-width:74ch">${mio ? `Adesso nello shop c'è <b>${e(mio.nome)}</b>, fino al ${giorno(mio.al)}.` : "Adesso lo shop gira da solo ogni lunedì: sempre una comune e una rara, due epiche al mese e una leggendaria al mese. Ogni skin si compra a pezzi o intera nel bundle scontato."}</p>
  <div class="ggi">${giro.map((w, i) => `<section class="carta"><b>${i ? giorno(V.giornoDi(w.da)) : "Questa settimana"}</b><div>${w.completi.map((c) => `<span class="gco ${K.completo(c).rarita}"><span class="gcp">${K.pigroC(c)}</span><b>${e(K.completo(c).nome)}</b></span>`).join("")}</div></section>`).join("")}</div>
  ${strisce("gsShop", b.id, [{ id: "", nome: "Nuovo shop", sotto: "Scegli date e completi" }, ...l.map((d) => ({ id: d.id, nome: d.nome, sotto: tra(d.dal, d.al), fase: fase(d) }))])}
  <div class="g2 inv"><section class="carta pila gfe"><label><span class="lab">Nome</span><input type="text" id="gs-nome" value="${e(b.nome)}" maxlength="40" data-i="gsNome" data-subito="1"></label><div class="campi due"><label><span class="lab">Dal</span><input type="date" id="gs-dal" value="${b.dal}" data-c="gsDal"></label><label><span class="lab">Al, compreso</span><input type="date" id="gs-al" value="${b.al}" min="${b.dal}" data-c="gsAl"></label></div><div class="riga tra"><span class="m">Completi</span><b class="n">${scelti.length}</b></div><div class="riga tra"><span class="m">Gettoni in tutto</span><b class="n">${migliaia(scelti.reduce((n, c) => n + costo(c.id), 0))}</b></div>${bt(b.id ? "Salva" : "Metti nello shop", "gsSalva", "v largo")}${b.id ? bt("Elimina questo shop", `gsVia:${b.id}`, "largo", "cestino") : ""}</section>
  <section class="pila"><div class="riga wrap">${pill("gsScelte", P.scelte ? "1" : "", [["", "Tutti", K.COMPLETI.length], ["1", "Nello shop", scelti.length]])}${rarita("gsRar", P.rar)}${cerca("gsCerca", P.cerca, "Cerca un completo")}</div><div id="gs-lista">${listaShop()}</div></section></div>`;
}

// ---------- i pezzi ----------
function listaPezzi() {
  const c = P.parte === "completi", prova = trova(P.cerca), sta = (p) => (doveNelPass(p.id) ? "pass" : p.base || p.libero ? "gratis" : p.via || (p.completo || p.parte === "pala" ? "shop" : "sorpresa")), nome = (p) => `${p.nome} ${p.completo ? K.completo(p.completo).nome : ""}`;
  const l = c ? K.COMPLETI.filter((x) => (!P.rar || x.rarita === P.rar) && prova(x.nome) && (!P.dove || sta(K.pezziDi(x.id)[0]) === P.dove)) : K.PEZZI.filter((p) => p.parte === P.parte && (!P.rar || p.rarita === P.rar) && prova(nome(p)) && (!P.dove || sta(p) === P.dove));
  return `<p class="m">${l.length === 1 ? "1 risultato" : `${l.length} risultati`}. Tocca per cambiare nome, fascia e prezzo.</p><div class="ggr ${c ? "" : "pz"}">${l.map((x) => (c ? tessera("gsPezzo", x.id, false, `${migliaia(costo(x.id))} gettoni`) : `<button class="gco ${x.rarita}" data-f="gsPezzo:${x.id}"><span class="gcp">${K.pigro(x)}</span><b>${e(x.nome)}</b><span class="m">${x.base ? "Di base" : x.libero ? "Gratis" : doveNelPass(x.id) ? "Nel pass" : x.via === "nascosto" ? "Nascosto" : `${x.prezzo} gettoni`}</span></button>`)).join("")}</div>`;
}
function pezzi() {
  return `<div class="gsc">${pill("gsParte", P.parte, [["completi", "Completi", K.COMPLETI.length], ...K.PARTI.map((p) => [p.id, p.nome, K.PEZZI.filter((x) => x.parte === p.id).length])])}</div><div class="riga wrap">${pill("gsDove", P.dove, [["", "Ovunque"], ["shop", "Shop"], ["sorpresa", "Sorprese"], ["sempre", "Sempre"], ["pass", "Pass"], ["gratis", "Gratis"], ["nascosto", "Nascosti"]])}${rarita("gsRar", P.rar)}${cerca("gsCerca", P.cerca, "Cerca per nome")}</div><div id="gs-lista" class="pila">${listaPezzi()}</div>`;
}
function foglioPezzo(id) {
  const c = K.completo(id), p = c ? null : K.pezzo(id), x = c || p, r = (c ? R().completi?.[id] : R().pezzi?.[id]) || {}, v = c ? K.pezziDi(id) : [p], np = v.map((y) => doveNelPass(y.id)).find(Boolean), via = v[0].via || "";
  app.foglio(`<div class="riga tra"><h2>${c ? "Completo" : K.PARTI.find((y) => y.id === p.parte).nome}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><div class="gfo ${x.rarita}">${c ? K.personaggio(K.addosso(id)) : K.anteprima(p)}</div>
  <label><span class="lab">Nome</span><input type="text" id="gp-nome" maxlength="24" value="${e(x.nome)}"></label><div><span class="lab">Fascia</span><div class="gpl f" role="group" id="gp-rar">${RAR.map((k) => `<button class="${x.rarita === k ? "on" : ""}" aria-pressed="${x.rarita === k}" data-f="gsFascia:${k}"><i class="rr ${k}"></i>${K.RARITA[k]}</button>`).join("")}</div></div>
  ${c ? "" : `<label><span class="lab">Prezzo in gettoni</span><input type="number" id="gp-prezzo" min="0" inputmode="numeric" value="${r.prezzo || ""}" placeholder="${p.base ? "Di base, non si vende" : `Automatico: ${K.PREZZI[p.rarita][p.parte]}`}" ${p.base ? "disabled" : ""}></label>`}${c ? `<label><span class="lab">Sconto del bundle, in percentuale</span><input type="number" id="gp-sconto" min="0" max="80" inputmode="numeric" value="${r.sconto ?? ""}" placeholder="Automatico: ${V.scontoDi({ rarita: c.rarita })}"></label>` : ""}<label><span class="lab">Dove si trova</span><select id="gp-via" ${p?.base ? "disabled" : ""}>${Object.entries(DOVE).map(([k, t]) => `<option value="${k}" ${via === k ? "selected" : ""}>${k ? t : c || p.completo || p.parte === "pala" ? "Shop, quando tocca a lui" : "Tra le sorprese del pass"}</option>`).join("")}</select></label>${np ? `<p class="m">È nel pass ${e(np.st.nome)}, ${c ? "con i suoi pezzi" : `livello ${np.l}${np.k === "premium" ? " Premium" : ""}`}. Finché il pass è aperto non si vende.</p>` : ""}
  <div class="riga">${Object.keys(r).length || v.some((y) => R().pezzi?.[y.id]) ? bt("Com'era", `gsCome:${id}`, "f1") : ""}${bt("Salva", `gsPezzoSalva:${id}`, "v f1")}</div>`);
}

// ---------- il pass ----------
const stagione = () => stagioni().find((s) => s.id === P.st) || (stagioni()[0].id < "2027-1" ? stagioni()[1] : stagioni()[0]);
const bozzaP = () => { const s = stagione(); if (P.bp?.id === s.id) return P.bp; return (P.bp = { id: s.id, tocco: false, ...structuredClone(V.pistaDi(s.id, R())) }); };
const premio = (x) => (x.p && K.pezzo(x.p) ? { d: K.pigro(K.pezzo(x.p)), t: K.pezzo(x.p).nome, r: K.pezzo(x.p).rarita } : x.x2 ? { d: x2(44), t: "Punti doppi", r: "" } : x.s ? { d: `<span class="gso">?</span>`, t: "A sorpresa", r: "" } : { d: moneta(38), t: `${x.g} gettoni`, r: "" });
function pass() {
  const S = stagioni(), s = stagione(), b = bozzaP(), t = b[P.pista], tre = V.completiDi(s.id, { pass: { [s.id]: b } }), conta = (f) => t.filter(f).length;
  return `<p class="m" style="max-width:74ch">Trenta livelli e due file di premi, come su PitchEye. Le stagioni cambiano da sole ogni tre mesi: se non tocchi niente vale quello che vedi qui.</p>
  ${strisce("gsStag", s.id, S.map((x) => ({ id: x.id, nome: x.nome, sotto: tra(V.giornoDi(x.da), V.giornoDi(x.a)), fase: x.da <= Date.now() ? "adesso" : "" })))}
  <div class="g2 inv"><section class="carta pila gfe"><h2>${e(s.nome)}</h2><div class="gtr">${tre.slice(0, 2).map((c) => `<span class="gco ${K.completo(c).rarita}"><span class="gcp">${K.pigroC(c)}</span><b>${e(K.completo(c).nome)}</b></span>`).join("") || `<p class="m">Solo pezzi sciolti.</p>`}</div>${[["Pezzi", conta((x) => x.p)], ["Racchette", conta((x) => K.pezzo(x.p)?.parte === "pala")], ["Bonus ×2", conta((x) => x.x2)], ["A sorpresa", conta((x) => x.s)], ["Gettoni in tutto", t.reduce((n, x) => n + (x.g || 0), 0)]].map(([a, n]) => `<div class="riga tra"><span class="m">${a}</span><b class="n">${migliaia(n)}</b></div>`).join("")}${bt("Scegli le due skin", "gsTre", "largo", "gruccia")}${bt("Salva il pass", "gsPassSalva", `v largo ${b.tocco ? "" : "spento"}`)}${R().pass?.[s.id] ? bt("Torna a quello automatico", "gsPassVia", "largo") : ""}</section>
  <section class="pila">${pill("gsPista", P.pista, [["base", "Gratis"], ["premium", "Premium"]])}<div class="gli">${t.map((x, i) => { const q = premio(x); return `<button class="glv ${q.r}" data-f="gsLiv:${i + 1}" aria-label="Livello ${i + 1}, ${e(q.t)}"><span class="n">${i + 1}</span><span class="gcp">${q.d}</span><b>${e(q.t)}</b></button>`; }).join("")}</div></section></div>`;
}
function listaLivello() {
  const x = bozzaP()[P.pista][P.liv - 1], prova = trova(P.cercaP), presi = new Set([...bozzaP().base, ...bozzaP().premium].map((y) => y.p)), l = K.PEZZI.filter((p) => !p.base && !p.libero && prova(`${p.nome} ${p.completo ? K.completo(p.completo).nome : ""}`));
  return l.map((p) => `<button class="gco ${p.rarita} ${x.p === p.id ? "on" : ""}" data-f="gsLivP:${p.id}"><span class="gcp">${K.pigro(p)}</span><b>${e(p.nome)}</b><span class="m">${presi.has(p.id) ? "Già nel pass" : K.RARITA[p.rarita]}</span></button>`).join("") || `<p class="m">Niente qui.</p>`;
}
function foglioLivello(l) {
  P.liv = Number(l); const x = bozzaP()[P.pista][P.liv - 1], tipo = P.tipo ?? (x.p ? "p" : x.x2 ? "x" : x.s ? "s" : "g");
  app.foglio(`<div class="riga tra"><h2>Livello ${P.liv}${P.pista === "premium" ? ", Premium" : ""}</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${pill("gsTipo", tipo, [["g", "Gettoni"], ["p", "Pezzo"], ["s", "A sorpresa"], ["x", "×2"]])}
  ${tipo === "g" ? `<label><span class="lab">Quanti gettoni</span><input type="number" id="gl-g" min="1" inputmode="numeric" value="${x.g || (P.pista === "premium" ? 40 : 20)}"></label>${bt("Metti", "gsLivG", "v largo")}` : tipo === "s" ? `<p>Un pezzo comune o raro scelto dall'app. Chi ce l'ha già riceve ${V.DOPPIONE} gettoni.</p>${bt("Metti", "gsLivS", "v largo")}` : tipo === "x" ? `<p>Un bonus da accendere quando si va a giocare: raddoppia i punti del pass di quella giornata. Di solito due in ogni pass.</p>${bt("Metti", "gsLivX", "v largo")}` : `${cerca("gsCercaP", P.cercaP, "Cerca un pezzo o un completo")}<div id="gl-lista" class="ggr pz">${listaLivello()}</div>`}`);
}
function foglioTre() {
  const st = stagione().id, D = { pass: { [st]: bozzaP() } }, t = V.completiDi(st, D), q = V.racchetteDi(st, D), sk = (i, n) => `<label><span class="lab">${n}</span><select id="gt-${i}">${K.COMPLETI.map((c) => `<option value="${c.id}" ${t[i] === c.id ? "selected" : ""}>${e(c.nome)}, ${K.RARITA[c.rarita].toLowerCase()}</option>`).join("")}</select></label>`, ra = (i, n) => `<label><span class="lab">${n}</span><select id="gr-${i}">${K.PEZZI.filter((p) => p.parte === "pala" && !p.completo && p.prezzo).map((p) => `<option value="${p.id}" ${q[i] === p.id ? "selected" : ""}>${e(p.nome)}, ${K.RARITA[p.rarita].toLowerCase()}</option>`).join("")}</select></label>`;
  app.foglio(`<div class="riga tra"><h2>Le due skin</h2><button class="tondo" data-f="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div><p class="m">I pezzi si distribuiscono da soli sui trenta livelli, l'ultimo dà la testa. In mezzo una racchetta per fila, un ×2 per fila, sorprese e gettoni.</p>${sk(0, "Skin gratis")}${ra(0, "Racchetta gratis")}${sk(1, "Skin Premium")}${ra(1, "Racchetta Premium")}${bt("Riempi il pass", "gsTreSi", "v largo")}`);
}

const lista = (id, h) => { const x = document.getElementById(id); if (x) { x.innerHTML = h; K.disegnaPigri(x); } };
const val = (id) => document.getElementById(id)?.value ?? "";
const giro = (f) => (k) => { f(k); app.disegna(); };
export const cambi = {
  gsNome(k, el) { bozza().nome = el.value; }, gsCerca(k, el) { P.cerca = el.value; lista("gs-lista", app.dove().endsWith("pezzi") ? listaPezzi() : listaShop()); }, gsCercaP(k, el) { P.cercaP = el.value; lista("gl-lista", listaLivello()); },
  gsDal(k, el) { const b = bozza(); if (!el.value) return; const n = Math.round((Date.parse(b.al) - Date.parse(b.dal)) / 864e5); if (b.nome === `Shop del ${giorno(b.dal)}`) b.nome = `Shop del ${giorno(el.value)}`; b.dal = el.value; b.al = V.piuGiorni(el.value, Math.max(0, n)); app.disegna(); },
  gsAl(k, el) { const b = bozza(); if (el.value) b.al = el.value < b.dal ? b.dal : el.value; app.disegna(); },
};
export const azioni = {
  gsShop: giro((k) => { P.shop = k || null; P.bozza = null; P.scelte = !!k; }), gsScelte: giro((k) => { P.scelte = !!k; }), gsRar: giro((k) => { P.rar = k; }), gsParte: giro((k) => { P.parte = k; }), gsDove: giro((k) => { P.dove = k; }), gsPista: giro((k) => { P.pista = k; }), gsStag: giro((k) => { P.st = k; P.bp = null; }),
  gsMetti(id) { const b = bozza(), l = K.pezziDi(id).map((p) => p.id), c = l.some((x) => b.pezzi.includes(x)); b.pezzi = c ? b.pezzi.filter((x) => !l.includes(x)) : [...b.pezzi, ...l]; app.disegna(); },
  async gsSalva() {
    const b = bozza(); if (!b.nome.trim()) return app.nota("Scrivi un nome"); if (!b.pezzi.length) return app.nota("Scegli almeno un completo");
    const altro = elenco().find((d) => d.id !== b.id && d.dal <= b.al && d.al >= b.dal); const x = { ...b, nome: b.nome.trim(), id: b.id || `s${Date.now().toString(36)}` };
    await salva({ shop: [...elenco().filter((d) => d.id !== x.id && d.al >= V.piuGiorni(oggi(), -120)), x] }); P.shop = x.id; P.bozza = null; P.scelte = true; app.disegna(); app.nota(altro ? `Salvato. Nei giorni in comune si vede insieme a ${altro.nome}` : fase(x) === "adesso" ? "È nello shop" : `Salvato, parte il ${giorno(x.dal)}`);
  },
  gsVia(id) { const d = elenco().find((x) => x.id === id); app.foglio(`<h2>Eliminare ${e(d.nome)}?</h2><p>${fase(d) === "adesso" ? "Sparisce subito dallo shop di tutti. " : ""}Chi ha già comprato un pezzo se lo tiene.</p><div class="riga">${bt("Tienilo", "chiudi", "f1")}${bt("Sì, elimina", `gsViaSi:${id}`, "r f1", "cestino")}</div>`); },
  async gsViaSi(id) { await salva({ shop: elenco().filter((d) => d.id !== id) }); P.shop = P.bozza = null; P.scelte = false; app.chiudi(); app.disegna(); app.nota("Shop eliminato"); },
  gsPezzo(id) { foglioPezzo(id); },
  gsFascia(k) { for (const b of document.querySelectorAll("#gp-rar button")) { const s = b.dataset.f === `gsFascia:${k}`; b.classList.toggle("on", s); b.setAttribute("aria-pressed", s); } const p = document.getElementById("gp-prezzo"), id = document.querySelector('[data-f^="gsPezzoSalva:"]')?.dataset.f.slice(13); if (p && K.pezzo(id)) p.placeholder = `Automatico: ${K.PREZZI[k][K.pezzo(id).parte]}`; },
  async gsPezzoSalva(id) {
    const c = K.completo(id), nome = val("gp-nome").trim(), rar = document.querySelector("#gp-rar .on")?.dataset.f.slice(9), via = val("gp-via"), pz = { ...(R().pezzi || {}) }, co = { ...(R().completi || {}) }; if (!nome) return app.nota("Scrivi un nome");
    if (c) { const sc = val("gp-sconto"); co[id] = { ...(sc !== "" ? { sconto: Math.min(80, Math.max(0, Math.round(Number(sc)) || 0)) } : {}), ...(nome !== c.prima.nome ? { nome } : {}), ...(rar !== c.prima.rarita ? { rarita: rar } : {}) }; if (!Object.keys(co[id]).length) delete co[id]; for (const p of K.pezziDi(id)) { const x = { ...(pz[p.id] || {}) }; if (rar !== p.prima.rarita) x.rarita = rar; else delete x.rarita; if (via) x.via = via; else delete x.via; if (Object.keys(x).length) pz[p.id] = x; else delete pz[p.id]; } }
    else { const p = K.pezzo(id), n = Math.round(Number(val("gp-prezzo"))), x = { ...(nome !== p.prima.nome ? { nome } : {}), ...(rar !== p.prima.rarita ? { rarita: rar } : {}), ...(n > 0 ? { prezzo: n } : {}), ...(via ? { via } : {}) }; if (Object.keys(x).length) pz[id] = x; else delete pz[id]; }
    await salva({ pezzi: pz, completi: co }); app.chiudi(); app.disegna(); app.nota("Salvato");
  },
  async gsCome(id) { const pz = { ...(R().pezzi || {}) }, co = { ...(R().completi || {}) }; delete pz[id]; delete co[id]; for (const p of K.pezziDi(id)) delete pz[p.id]; await salva({ pezzi: pz, completi: co }); app.chiudi(); app.disegna(); app.nota("Tornato com'era"); },
  gsLiv(l) { P.tipo = null; P.cercaP = ""; foglioLivello(l); }, gsTipo(k) { P.tipo = k; foglioLivello(P.liv); },
  gsLivG() { metti({ g: Math.max(1, Math.round(Number(val("gl-g"))) || 20) }); }, gsLivS() { metti({ s: 1 }); }, gsLivX() { metti({ x2: 1 }); }, gsLivP(id) { metti({ p: id }); },
  gsTre() { foglioTre(); }, gsTreSi() { const t = [val("gt-0"), val("gt-1"), val("gr-0"), val("gr-1")]; if (new Set(t).size < 4) return app.nota("Scegli skin e racchette diverse"); Object.assign(bozzaP(), V.riempi(t), { tocco: true }); app.chiudi(); app.disegna(); app.nota("Pass riempito, ora salvalo"); },
  async gsPassSalva() { const { id, base, premium, tocco } = bozzaP(); if (!tocco) return app.nota("Non hai cambiato niente"); await salva({ pass: { ...(R().pass || {}), [id]: { base, premium } } }); P.bp = null; app.disegna(); app.nota("Pass salvato"); },
  async gsPassVia() { const p = { ...(R().pass || {}) }; delete p[stagione().id]; await salva({ pass: p }); P.bp = null; app.disegna(); app.nota("Vale di nuovo quello automatico"); },
};
function metti(x) { const b = bozzaP(); b[P.pista][P.liv - 1] = x; b.tocco = true; app.chiudi(); app.disegna(); }
