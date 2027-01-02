// Orario, giorno ed elenchi con i pannelli nostri, gli stessi di PitchEye: niente orologi, calendari o menu a tendina del telefono.
// I campi restano quelli normali della pagina: quando si toccano si apre il pannello, e alla fine il campo si comporta come se l'avessi compilato tu.
import { e, icona } from "./ui.js";
import { tocco } from "./telefono.js";
import { suona } from "./suoni.js";
const due = (n) => String(n).padStart(2, "0"), iso = (d) => `${d.getFullYear()}-${due(d.getMonth() + 1)}-${due(d.getDate())}`, F = (o) => new Intl.DateTimeFormat("it-IT", o), maiu = (s) => s[0].toUpperCase() + s.slice(1), data = (g) => { const [a, m, d] = g.split("-").map(Number); return new Date(a, m - 1, d); };
const MESE = F({ month: "long", year: "numeric" }), LUNGO = F({ weekday: "long", day: "numeric", month: "long" });
let P = null; // il pannello aperto: { campo, tipo, titolo, giorno, h, m, mese }
// Anche qui, come con ogni finestra, la pagina sotto sta ferma
const crea = () => { const b = document.body.appendChild(Object.assign(document.createElement("div"), { id: "ruote" })); new MutationObserver(() => document.documentElement.classList.toggle("ruote-su", !!b.firstElementChild)).observe(b, { childList: true }); return b; };
const box = () => document.getElementById("ruote") || crea();
export const chiudi = () => { if (!P) return false; const c = P.campo; P = null; box().innerHTML = ""; suona("close"); c?.focus?.({ preventScroll: true }); c?.blur?.(); return true; };
const nomeDi = (c) => c.dataset.titolo || c.getAttribute("aria-label") || c.closest("label")?.querySelector(".lab,span")?.textContent || c.previousElementSibling?.textContent || "";

// ---------- le ruote dell'ora ----------
const ALTO = 44, VELOCI = ["17:00", "18:00", "18:30", "19:00", "20:00", "21:00"];
const ruota = (nome, l, k) => `<div class="ru-c"><button class="ru-f" data-r="su:${k}" aria-label="${nome}, meno">${icona("giu", "p")}</button><div class="ru-l" data-k="${k}" role="listbox" aria-label="${nome}" tabindex="0">${l.map((x) => `<button role="option" data-r="${k}:${x}" data-v="${x}">${due(x)}</button>`).join("")}</div><button class="ru-f" data-r="giu:${k}" aria-label="${nome}, più">${icona("giu", "p")}</button></div>`;
const ORE = Array.from({ length: 24 }, (_, i) => i), MIN = Array.from({ length: 12 }, (_, i) => i * 5);
const lOra = () => `<p class="ru-g n" id="ru-g">${due(P.h)}:${due(P.m)}</p><div class="ru-v">${VELOCI.map((t) => `<button data-r="veloce:${t}">${t}</button>`).join("")}</div><div class="ru-due">${ruota("Ore", ORE, "h")}<b class="n">:</b>${ruota("Minuti", MIN, "m")}<i class="ru-s"></i></div>`;
function porta(k, morbido = true) { const l = box().querySelector(`.ru-l[data-k="${k}"]`); if (!l) return; const i = [...l.children].findIndex((b) => Number(b.dataset.v) === P[k]); if (Math.abs(l.scrollTop - i * ALTO) < 1) return; l.dataset.va = P[k]; l.scrollTo({ top: i * ALTO, behavior: morbido ? "smooth" : "instant" }); }
function segna() { const g = document.getElementById("ru-g"), t = `${due(P.h)}:${due(P.m)}`; if (g) g.textContent = t; for (const b of box().querySelectorAll(".ru-v button")) b.classList.toggle("on", b.textContent === t); for (const l of box().querySelectorAll(".ru-l")) for (const b of l.children) { const on = Number(b.dataset.v) === P[l.dataset.k]; b.classList.toggle("on", on); b.setAttribute("aria-selected", on); } }

// ---------- il mese ----------
function ilMese() {
  const [a, m] = P.mese, primo = new Date(a, m, 1), vuoti = (primo.getDay() + 6) % 7, n = new Date(a, m + 1, 0).getDate(), oggi = iso(new Date()), min = P.campo.min?.slice(0, 10) || "", max = P.campo.max?.slice(0, 10) || "", fuori = (g) => (min && g < min) || (max && g > max);
  const passa = (k) => { const d = new Date(); d.setDate(d.getDate() + k); return iso(d); }, su = [["Ieri", passa(-1)], ["Oggi", oggi], ["Domani", passa(1)]].filter(([, g]) => !fuori(g));
  return `${su.length ? `<div class="ru-v tre">${su.map(([t, g]) => `<button data-r="giorno:${g}" class="${g === P.giorno ? "on" : ""}">${t}</button>`).join("")}</div>` : ""}<div class="riga tra"><button class="tondo" data-r="mese:-1" aria-label="Mese precedente">${icona("indietro", "p")}</button><b class="d">${maiu(MESE.format(primo))}</b><button class="tondo" data-r="mese:1" aria-label="Mese successivo">${icona("avanti", "p")}</button></div>
  <div class="ru-m">${["L", "M", "M", "G", "V", "S", "D"].map((x) => `<small>${x}</small>`).join("")}${"<span></span>".repeat(vuoti)}${Array.from({ length: n }, (_, i) => { const g = `${a}-${due(m + 1)}-${due(i + 1)}`; return `<button data-r="giorno:${g}" class="n ${g === P.giorno ? "on" : g === oggi ? "oggi" : ""}" ${fuori(g) ? "disabled" : ""} aria-label="${LUNGO.format(data(g))}">${i + 1}</button>`; }).join("")}</div>`;
}
const elenco = () => `<div class="ru-e" role="listbox">${[...P.campo.options].map((o, i) => `<button role="option" data-r="voce:${i}" class="${o.selected ? "on" : ""}" aria-selected="${o.selected}" ${o.disabled ? "disabled" : ""}><span class="f1">${e(o.textContent)}</span>${o.selected ? icona("ok", "p") : ""}</button>`).join("")}</div>`;
function disegna(nuovo) {
  const t = P.tipo, dt = t === "datetime-local", corpo = t === "select" ? elenco() : t === "date" ? ilMese() : dt ? `<div class="segm" role="tablist"><button class="${P.parte === "giorno" ? "on" : ""}" data-r="parte:giorno">${maiu(F({ weekday: "short", day: "numeric", month: "short" }).format(data(P.giorno)))}</button><button class="${P.parte === "ora" ? "on" : ""}" data-r="parte:ora">${due(P.h)}:${due(P.m)}</button></div>${P.parte === "giorno" ? ilMese() : lOra()}` : lOra();
  const h = `<div class="riga tra"><h2>${e(P.titolo)}</h2><button class="tondo" data-r="chiudi" aria-label="Chiudi">${icona("chiudi")}</button></div>${corpo}${t === "select" || t === "date" ? "" : `<button class="bt g largo" data-r="fatto">Conferma</button>`}`;
  const f = box().querySelector(".foglio"); if (f && !nuovo) f.innerHTML = h; else box().innerHTML = `<div class="velo" data-r="velo"><div class="foglio ru" role="dialog" aria-modal="true" aria-label="${e(P.titolo)}">${h}</div></div>`;
  if (box().querySelector(".ru-l")) { porta("h", false); porta("m", false); segna(); for (const l of box().querySelectorAll(".ru-l")) { let x; l.ontouchstart = l.onwheel = () => delete l.dataset.va; l.onscroll = () => { clearTimeout(x); const v = Number(l.children[Math.max(0, Math.min(l.children.length - 1, Math.round(l.scrollTop / ALTO)))].dataset.v), k = l.dataset.k; if (l.dataset.va) { if (Number(l.dataset.va) === v && Math.abs(l.scrollTop % ALTO) < 1) delete l.dataset.va; else { x = setTimeout(() => { delete l.dataset.va; if (P) porta(k); }, 260); return; } } if (P && P[k] !== v) { P[k] = v; tocco(); segna(); } x = setTimeout(() => P && porta(k), 140); }; l.onkeydown = (ev) => { const d = { ArrowUp: -1, ArrowDown: 1 }[ev.key]; if (d) { ev.preventDefault(); muovi(l.dataset.k, d); } }; } }
  if (nuovo && t === "select") box().querySelector(".on")?.scrollIntoView({ block: "center" });
}
const muovi = (k, d) => { const l = k === "h" ? ORE : MIN, i = l.indexOf(P[k]); P[k] = l[(i + d + l.length) % l.length]; tocco(); segna(); porta(k); };
function scrivi(v) { const c = P.campo; chiudi(); if (c.value === v) return; c.value = v; c.dispatchEvent(new Event("input", { bubbles: true })); c.dispatchEvent(new Event("change", { bubbles: true })); }
const FAI = {
  chiudi, velo: (_, ev) => { if (ev.target.dataset.r === "velo") chiudi(); }, h(v) { P.h = Number(v); tocco(); segna(); porta("h"); }, m(v) { P.m = Number(v); tocco(); segna(); porta("m"); }, su(k) { muovi(k, -1); }, giu(k) { muovi(k, 1); },
  veloce(t) { [P.h, P.m] = t.split(":").map(Number); tocco(); segna(); porta("h"); porta("m"); }, mese(d) { const x = new Date(P.mese[0], P.mese[1] + Number(d), 1); P.mese = [x.getFullYear(), x.getMonth()]; tocco(); disegna(); },
  giorno(g) { tocco("MEDIUM"); P.giorno = g; if (P.tipo === "date") return scrivi(g); P.parte = "ora"; disegna(); }, parte(x) { P.parte = x; tocco(); disegna(); }, voce(i) { tocco("MEDIUM"); scrivi(P.campo.options[Number(i)].value); },
  fatto() { const t = `${due(P.h)}:${due(P.m)}`; tocco("MEDIUM"); scrivi(P.tipo === "time" ? t : `${P.giorno}T${t}`); },
};
export function apri(campo) {
  if (campo.disabled) return; const tipo = campo.tagName === "SELECT" ? "select" : campo.type, v = campo.value || "", adesso = new Date(), [g, o] = tipo === "time" ? ["", v] : v.split("T"), [h, m] = (o || `${due(adesso.getHours())}:00`).split(":").map(Number), giorno = g || iso(adesso), d = data(giorno), tondo = Math.round(m / 5) * 5;
  P = { campo, tipo, titolo: nomeDi(campo).trim() || { time: "Scegli l'orario", select: "Scegli", date: "Scegli il giorno" }[tipo] || "Quando", giorno, h: tondo > 55 ? (h + 1) % 24 : h, m: tondo % 60, mese: [d.getFullYear(), d.getMonth()], parte: "giorno" }; document.activeElement?.blur?.(); suona("open"); disegna(true);
}
const CAMPI = 'select,input[type="time"],input[type="date"],input[type="datetime-local"]';
// Il campo vero non si apre mai: il tocco arriva a quello che ha intorno (vedi css) e da li' si capisce quale campo era
const sotto = (ev) => { const x = ev.target.closest?.(CAMPI); if (x) return x; if (!(ev.target instanceof Element) || !ev.clientX) return null; return [...(ev.target.closest("label") || ev.target).querySelectorAll(CAMPI)].find((c) => { const r = c.getBoundingClientRect(); return ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom; }) || (ev.target.closest("label")?.control?.matches?.(CAMPI) ? ev.target.closest("label").control : null); };
export function attacca() {
  addEventListener("click", (ev) => {
    if (P && box().contains(ev.target)) { ev.stopPropagation(); ev.preventDefault(); const b = ev.target.closest("[data-r]"); if (!b || b.disabled) return; const r = b.dataset.r, i = r.indexOf(":"); return void FAI[i < 0 ? r : r.slice(0, i)]?.(i < 0 ? "" : r.slice(i + 1), ev); }
    const c = sotto(ev); if (!c) return; ev.preventDefault(); ev.stopPropagation(); apri(c);
  }, true);
  // Safari sull'elenco non manda il clic: si apre quando il dito si alza, se non stava scorrendo
  let giu = null; addEventListener("touchstart", (ev) => { const t = ev.touches[0]; giu = ev.touches.length === 1 ? [t.clientX, t.clientY] : null; }, { capture: true, passive: true });
  addEventListener("touchend", (ev) => { const t = ev.changedTouches[0], da = giu; giu = null; if (!da || !t || P || Math.hypot(t.clientX - da[0], t.clientY - da[1]) > 10) return; const c = sotto({ target: ev.target, clientX: t.clientX, clientY: t.clientY }); if (!c || !ev.cancelable) return; ev.preventDefault(); ev.stopPropagation(); apri(c); }, { capture: true, passive: false });
  addEventListener("keydown", (ev) => { if (P && ev.key === "Escape") { ev.preventDefault(); ev.stopPropagation(); return void chiudi(); } if (ev.target.matches?.(CAMPI) && ["Enter", " ", "ArrowDown", "ArrowUp"].includes(ev.key)) { ev.preventDefault(); ev.stopPropagation(); apri(ev.target); } }, true);
}
