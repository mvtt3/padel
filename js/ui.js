// Mattoni delle schermate: solo testo HTML, sempre con i dati passati da e().
import { icona } from "./icone.js";
import { personaggio, pezzo, vestito } from "./skin.js";
export { icona };
export const e = (x) => String(x ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
export const num = (v, d = 0) => (v == null ? "-" : Number(v).toFixed(d).replace(".", ","));
export const quando = (ms) => new Intl.DateTimeFormat("it-IT", { weekday: "short", day: "numeric", month: "short" }).format(ms);
export const quandoOra = (ms) => `${quando(ms)}, ${new Intl.DateTimeFormat("it-IT", { hour: "2-digit", minute: "2-digit" }).format(ms)}`;
export const durata = (s) => (s < 90 ? `${Math.max(1, Math.round(s))} secondi` : `${Math.round(s / 60)} minuti`);
export const dollari = (x) => (x < 0.01 ? "meno di 1 centesimo" : `${x.toFixed(2).replace(".", ",")} $`);

export const avatar = (g, c = "", mvp = false) => g?.nessuno ? "" : `<span class="av ${c} ${mvp ? "mvp" : ""}" style="background:${pezzo(vestito(g).maglia).d.c}">${personaggio(g?.skin, { vista: "testa" })}</span>`;
export const bt = (testo, f, c = "", ic = "", extra = "") => `<button class="bt ${c}" data-f="${e(f)}" ${extra}>${ic ? icona(ic) : ""}${testo}</button>`;
export const barra = (v, m, et = "") => `<div class="barra" role="progressbar" aria-valuenow="${Math.round(v)}" aria-valuemin="0" aria-valuemax="${Math.round(m)}" aria-label="${e(et)}"><i style="width:${m ? Math.min(100, (100 * v) / m) : 0}%"></i></div>`;
export const scelte = (nome, lista, attuale, c = "") => `<div class="scelte ${c}" role="radiogroup">${lista.map((o) => `<button class="sc ${String(o.id) === String(attuale) ? "on" : ""}" role="radio" aria-checked="${String(o.id) === String(attuale)}" data-f="${nome}:${e(o.id)}">${e(o.nome)}${o.testo ? `<small>${e(o.testo)}</small>` : ""}</button>`).join("")}</div>`;
export const chips = (nome, lista, attuale) => `<div class="chips">${lista.map((o) => `<button class="chip ${o.id === attuale ? "on" : ""}" aria-pressed="${o.id === attuale}" data-f="${nome}:${o.id}">${e(o.nome)}</button>`).join("")}</div>`;
export const intesta = (titolo, dietro, destra = "") => `<header class="testa">${dietro ? `<a class="tondo" href="#${dietro}" aria-label="Indietro">${icona("indietro")}</a>` : ""}<h1>${titolo}</h1>${destra}</header>`;
export { marchio } from "./skin.js";

// Il campo visto da dietro il vetro, la sera coi fari accesi
export const campo = () => `<svg class="campo" viewBox="0 0 720 380" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs><radialGradient id="cg1" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#c6e01e" stop-opacity=".5"/><stop offset="1" stop-color="#c6e01e" stop-opacity="0"/></radialGradient><linearGradient id="cg2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5c7000"/><stop offset="1" stop-color="#a5c40f"/></linearGradient></defs><path d="M0 0h720v380H0z" fill="#120f0c"/><path d="M0 0h720v380H0z" fill="url(#cg1)"/><g fill="#fffaf0"><path d="M190 92h340v106H190z" opacity=".07"/><path d="M210 190l44-92h16l-44 92zM384 190l44-92h8l-44 92z" opacity=".12"/><path d="M0 20l190 72v106L0 300zM720 20L530 92v106l190 102z" opacity=".05"/></g><g stroke="#fffaf0" fill="none"><path d="M190 92h340M275 92v106M360 92v106M445 92v106M190 92v106M530 92v106" stroke-width="3" opacity=".35"/><path d="M0 20l190 72M95 56v186M720 20L530 92M625 56v186" stroke-width="4" opacity=".28"/></g><path d="M190 198h340l190 102v80H0v-80z" fill="url(#cg2)"/><path d="M190 198L0 300M530 198l190 102M168 210h384M360 210v56M76 260h568" fill="none" stroke="#fffaf0" stroke-width="4"/><path d="M104 214h512v34H104z" fill="#120f0c" opacity=".6"/><path d="M104 222h512M104 231h512M104 240h512${Array.from({ length: 34 }, (_, i) => `M${112 + i * 15} 214v34`).join("")}" stroke="#fffaf0" stroke-width="1" opacity=".4"/><path d="M104 213h512" stroke="#fffaf0" stroke-width="6"/><path d="M104 206v46M616 206v46" stroke="#120f0c" stroke-width="7"/></svg>`;

const setDi = (st, i, vinto) => { const r = [...st.set, ...(!st.vinta && (st.game[0] || st.game[1] || st.punti[0] || st.punti[1]) ? [st.game] : [])]; return (r.length ? r : [[0, 0]]).map((x) => { const w = x[i] > x[1 - i] && st.set.includes(x), t = x[2] != null && x[2] !== "tb" && !w; return `<span class="n ${w ? "w" : ""}">${x[i]}${t ? `<sup>${x[2]}</sup>` : ""}</span>`; }).join(""); };
export function segnapunti(m, tab, gio, { link = true, extra = "", gran = false } = {}) {
  const nomi = (a, b) => [a, b].map((i) => e(gio(m.giocatori[i]).nome)).filter(Boolean).join("<br>");
  const riga = (a, b, i, c) => `<div class="r ${c === "B" ? "b" : ""} ${tab.vinta && tab.vinta !== c ? "perde" : ""}"><span class="due-av">${avatar(gio(m.giocatori[a]), "", tab.mvp === a)}${avatar(gio(m.giocatori[b]), "", tab.mvp === b)}</span><span class="nomi troncata">${nomi(a, b)}</span><span class="ps">${setDi(tab.stato, i)}</span></div>`;
  const t = link ? "a" : "div";
  return `<${t} class="seg ${gran ? "gran" : ""}" ${link ? `href="#partita-${m.id}"` : ""}><span class="riga tra m"><span>${quando(m.quando)}${m.circolo ? `, ${e(m.circolo)}` : ""}</span>${extra}</span>${riga(0, 1, 0, "A")}${riga(2, 3, 1, "B")}</${t}>`;
}
export function confronto(nome, a, b, suf = "", dec = 0) {
  const v = (x) => (x == null ? "-" : num(x, dec || (x % 1 ? 1 : 0)) + suf), s = (a || 0) + (b || 0);
  return `<div class="cf"><b class="n">${v(a)}</b><span class="nome">${nome}</span><b class="n">${v(b)}</b><span class="bi"><i style="flex:${s ? Math.max(a || 0, 0.02 * s) : 1}"></i><i style="flex:${s ? Math.max(b || 0, 0.02 * s) : 1}"></i></span></div>`;
}
// Andamento: differenza punti, sopra lo zero avanti A, sotto avanti B
export function andamento(passi) {
  let d = 0; const v = [0, ...passi.map((p) => (d += p.vince === "A" ? 1 : -1))];
  // nei game ricostruiti si sa dove si arriva, non come: una linea dritta
  for (let i = 0, da = 0; i < passi.length; i++) if (passi[i].evento.game || i === passi.length - 1) { if (passi.slice(da, i + 1).some((p) => p.stima)) for (let k = da + 1; k <= i; k++) v[k] = v[da] + ((v[i + 1] - v[da]) * (k - da)) / (i + 1 - da); da = i + 1; }
  const M = Math.max(3, ...v.map(Math.abs)), W = 640, H = 150, x = (i) => (i * W) / Math.max(1, v.length - 1), y = (k) => H / 2 - (k * (H / 2 - 8)) / M;
  const linea = v.map((k, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(k).toFixed(1)}`).join(""), area = `${linea}L${W} ${H / 2}L0 ${H / 2}z`;
  const game = passi.map((p, i) => (p.evento.set ? `<path d="M${x(i + 1)} 0V${H}" stroke="var(--testo)" stroke-width="2"/>` : p.evento.game ? `<path d="M${x(i + 1)} 0V${H}" stroke="var(--linea)" stroke-width="1.5"/>` : "")).join("");
  return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" role="img" aria-label="Andamento dei punti"><clipPath id="su"><path d="M0 0h${W}v${H / 2}H0z"/></clipPath><clipPath id="gi"><path d="M0 ${H / 2}h${W}v${H / 2}H0z"/></clipPath>${game}<path d="${area}" fill="var(--a)" opacity=".28" clip-path="url(#su)"/><path d="${area}" fill="var(--terra)" opacity=".3" clip-path="url(#gi)"/><path d="M0 ${H / 2}H${W}" stroke="var(--forte)" stroke-width="1.5"/><path d="${linea}" fill="none" stroke="var(--a)" stroke-width="4.5" stroke-linejoin="round" clip-path="url(#su)"/><path d="${linea}" fill="none" stroke="var(--terra)" stroke-width="4.5" stroke-linejoin="round" clip-path="url(#gi)"/></svg>`;
}
// Un numero stimato si riconosce sempre allo stesso modo: "≈" davanti al numero e la parola "stima" accanto al nome. Un tocco dice perche' (Clip, azione "stima")
export const circa = (v, si = true) => (si && v != null && v !== "-" ? `<i class="ci">≈</i>${v}` : v);
export const sti = (perche = "scambi", si = true) => (si ? `<button type="button" class="sti" data-f="stima:${perche}" aria-label="Numero stimato, tocca per sapere perché">stima</button>` : "");
// Quando non c'e' ancora niente da vedere: il personaggio, una frase e cosa fare
export const nulla = (titolo, testo = "", dopo = "", skin = { testa: "t-classica" }) => `<div class="carta vuoto">${personaggio(skin, { centro: true })}<h2>${titolo}</h2>${testo ? `<p class="m">${testo}</p>` : ""}${dopo}</div>`;
export function linea(valori, min, max) {
  const W = 320, H = 90, x = (i) => 8 + (i * (W - 16)) / Math.max(1, valori.length - 1), y = (v) => H - 10 - ((v - min) * (H - 20)) / (max - min || 1);
  return `<svg data-fermo viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;display:block" aria-hidden="true"><path d="${valori.map((v, i) => `${i ? "L" : "M"}${x(i)} ${y(v)}`).join("")}" fill="none" stroke="var(--campo)" stroke-width="4" stroke-linejoin="round"/>${valori.map((v, i) => `<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="var(--carta)" stroke="var(--campo)" stroke-width="3"/>`).join("")}</svg>`;
}
