// La carta del giocatore che si muove col telefono, come su PitchEye: il riflesso colorato scorre, la luce segue l'inclinazione e il personaggio si sposta appena.
// Con il telefono fermo segue il dito. Si muovono solo transform e opacita'
import { calma } from "./moto.js";
const stringi = (v) => Math.max(-1, Math.min(1, v)), IOS = /iPad|iPhone|iPod/.test(globalThis.navigator?.userAgent || "") || (globalThis.navigator?.platform === "MacIntel" && navigator.maxTouchPoints > 1);
// gli strati da mettere dentro la carta, dietro al resto
export const strati = `<span class="deriva d1"></span><span class="deriva d2"></span><svg class="palla-l" viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="96"/><path d="M36 28C76 66 76 134 36 172M164 28C124 66 124 134 164 172"/></svg><span class="holo-f" aria-hidden="true"><i></i></span><span class="holo-g" aria-hidden="true"><i></i></span><span class="lampo" aria-hidden="true"></span>`;
let via = null, chiesto = false, sobria = false;
export function attacca(el) {
  via?.(); via = null; if (!el || calma()) return;
  if (sobria) el.classList.add("sobria");
  const q = (s) => el.querySelector(s), foglia = q(".holo-f>i"), luce = q(".holo-g>i"), su = q(".para"), ora = { x: 0, y: 0, vx: 0, vy: 0 }, va = { x: 0, y: 0 };
  let raf = 0, prima = 0, conta = 0, somma = 0, base = null, ultimo = 0, vede = false, ascolta = false, angoli = false, g = null, da = 0, dito = false;
  const disegna = () => {
    const { x, y } = ora, m = Math.min(1, Math.hypot(x, y));
    if (foglia) { foglia.style.transform = `translate3d(${(-x * 16).toFixed(2)}%,${(-y * 16).toFixed(2)}%,0)`; foglia.style.opacity = (0.1 + m * 0.32).toFixed(3); }
    if (luce) { luce.style.transform = `translate3d(${(x * 24).toFixed(2)}%,${(-10 + y * 26).toFixed(2)}%,0)`; luce.style.opacity = (m * 0.85).toFixed(3); }
    if (su) su.style.transform = `perspective(600px) translate3d(${(-x * 7).toFixed(2)}px,${(-y * 5).toFixed(2)}px,0) rotateY(${(x * 12).toFixed(2)}deg) rotateX(${(-y * 7).toFixed(2)}deg)`;
  };
  const passo = (t) => {
    const ms = t - prima, dt = Math.min(0.033, ms / 1000 || 0.016); prima = t;
    // se il telefono fatica, i colori del riflesso si semplificano e il movimento resta
    if (ms > 0 && ms < 200 && conta < 60) { somma += ms; if (++conta === 60 && somma / 60 > 28) { sobria = true; el.classList.add("sobria"); } }
    for (const [p, v] of [["x", "vx"], ["y", "vy"]]) { ora[v] += (-150 * (ora[p] - va[p]) - 20 * ora[v]) * dt; ora[p] += ora[v] * dt; }
    disegna(); raf = Math.abs(ora.x - va.x) < 0.002 && Math.abs(ora.y - va.y) < 0.002 && Math.abs(ora.vx) < 0.01 && Math.abs(ora.vy) < 0.01 ? 0 : requestAnimationFrame(passo);
  };
  const sveglia = () => { if (!raf) { prima = performance.now(); raf = requestAnimationFrame(passo); } };
  const dritto = () => (globalThis.screen?.orientation?.angle ?? 0) === 0;
  // si misura quanto ci si sposta da come si tiene il telefono, che piano piano diventa la posizione di riposo
  const inclina = (b, c, t) => {
    if (!base || t - ultimo > 1000) base = { b, c }; const k = 1 - Math.exp(-Math.max(0, t - ultimo) / 1600); ultimo = t; base.b += (b - base.b) * k; base.c += (c - base.c) * k; if (dito) return;
    const x = stringi((c - base.c) / 18), y = stringi((b - base.b) / 18); if (Math.abs(x - va.x) < 0.02 && Math.abs(y - va.y) < 0.02) return; va.x = x; va.y = y; sveglia();
  };
  const giro = (e) => { if (e.beta == null || e.gamma == null) return; angoli = true; if (dritto()) inclina(e.beta, e.gamma, e.timeStamp || performance.now()); };
  const moto = (e) => { const a = e.accelerationIncludingGravity; if (angoli || a?.x == null || a.y == null || a.z == null) return; g = g ? { x: g.x + (a.x - g.x) * 0.2, y: g.y + (a.y - g.y) * 0.2, z: g.z + (a.z - g.z) * 0.2 } : { x: a.x, y: a.y, z: a.z }; if (performance.now() - da > 600 && dritto()) inclina((Math.atan2(g.y, g.z) * 180) / Math.PI, (Math.atan2(-g.x, Math.hypot(g.y, g.z)) * 180) / Math.PI, e.timeStamp || performance.now()); };
  const senti = (si) => { if (si === ascolta) return; ascolta = si; const f = si ? "addEventListener" : "removeEventListener"; if (si) { da = performance.now(); g = null; } globalThis[f]("deviceorientation", giro); globalThis[f]("devicemotion", moto); if (!si) { base = null; va.x = va.y = 0; } };
  const guarda = () => senti(vede && document.visibilityState === "visible"), occhio = new IntersectionObserver(([x]) => { vede = x.isIntersecting; guarda(); });
  const tocca = (e) => { const r = el.getBoundingClientRect(); dito = true; va.x = stringi(((e.clientX - r.left) / r.width - 0.5) * 1.7); va.y = stringi(((e.clientY - r.top) / r.height - 0.5) * 1.7); sveglia(); }, lascia = () => { if (!dito) return; dito = false; va.x = va.y = 0; sveglia(); };
  occhio.observe(el); document.addEventListener("visibilitychange", guarda); el.addEventListener("pointerdown", tocca, { passive: true }); el.addEventListener("pointermove", tocca, { passive: true }); for (const k of ["pointerup", "pointercancel", "pointerleave"]) el.addEventListener(k, lascia, { passive: true });
  // iPhone chiede il permesso, e solo dopo un tocco
  const chiedi = () => { if (chiesto) return; chiesto = true; for (const k of ["DeviceOrientationEvent", "DeviceMotionEvent"]) globalThis[k]?.requestPermission?.().catch?.(() => {}); };
  if (IOS && !chiesto) el.addEventListener("click", chiedi, { once: true });
  via = () => { occhio.disconnect(); document.removeEventListener("visibilitychange", guarda); senti(false); if (raf) cancelAnimationFrame(raf); raf = 0; };
}

// I colori della carta, quelli di PitchEye piu' quello della pallina
export const COLORI = [["#a9c50c", "Pallina"], ["#f26a1b", "Arancione"], ["#ffc531", "Giallo"], ["#2d5be3", "Blu"], ["#e5412d", "Rosso"], ["#2e9e5b", "Verde"], ["#7c4dcc", "Viola"], ["#1597a6", "Turchese"], ["#c93b78", "Fucsia"]];
export const luminoso = (h) => { const x = /^#(..)(..)(..)$/.exec(h || ""); return !x || (0.299 * parseInt(x[1], 16) + 0.587 * parseInt(x[2], 16) + 0.114 * parseInt(x[3], 16)) / 255 > 0.62; };
// Chi non ha scelto ha il colore piu' vicino a quello della maglia
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
export function tintaDi(g, maglia) {
  if (COLORI.some(([c]) => c === g?.carta)) return g.carta; if (!/^#[0-9a-f]{6}$/i.test(maglia || "")) return COLORI[0][0];
  const m = rgb(maglia); if (Math.max(...m) - Math.min(...m) < 40) return COLORI[0][0];
  const d = (c) => rgb(c).reduce((t, x, i) => t + (x - m[i]) ** 2, 0); return COLORI.map(([c]) => c).sort((x, y) => d(x) - d(y))[0];
}
