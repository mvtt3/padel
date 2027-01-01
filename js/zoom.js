// Guardare da vicino un video: due dita per ingrandire, un dito per spostarsi, due tocchi per andare e tornare. Col computer la rotella e il trascinamento.
// Il punto sotto le dita resta sotto le dita. st = { z, x, y }, resta com'e' anche quando cambia la clip: il telefono che riprende e' fermo
export const MAX = 6;
export function dentro(st, W, H) { st.z = Math.max(1, Math.min(MAX, st.z)); st.x = Math.min(0, Math.max(W * (1 - st.z), st.x)); st.y = Math.min(0, Math.max(H * (1 - st.z), st.y)); return st; }
export function attorno(st, k, px, py) { const z = Math.max(1, Math.min(MAX, st.z * k)), r = z / st.z; st.x = px - (px - st.x) * r; st.y = py - (py - st.y) * r; st.z = z; return st; }
export function zoomabile(box, el, st, cambia = () => {}) {
  const P = new Map(); let d0 = 0, m0 = null, mosso = 0, ultimo = null, t; const metti = (liscio) => { dentro(st, box.clientWidth, box.clientHeight); el.style.transition = liscio ? "transform .28s cubic-bezier(.2,.8,.2,1)" : "none"; el.style.transform = `translate(${st.x}px,${st.y}px) scale(${st.z})`; box.classList.toggle("vicino", st.z > 1.02); cambia(st); };
  const qui = (e) => { const r = box.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }, due = () => { const [a, b] = [...P.values()]; return [Math.hypot(a[0] - b[0], a[1] - b[1]), [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]]; }, base = () => { if (P.size === 2) [d0, m0] = due(); else if (P.size === 1) m0 = [...P.values()][0]; };
  box.onpointerdown = (e) => { if (e.target.closest("button")) return; P.set(e.pointerId, qui(e)); if (P.size === 1) mosso = 0; try { box.setPointerCapture(e.pointerId); } catch {} base(); };
  box.onpointermove = (e) => {
    if (!P.has(e.pointerId)) return; const p = qui(e), v = P.get(e.pointerId); mosso += Math.hypot(p[0] - v[0], p[1] - v[1]); P.set(e.pointerId, p);
    if (P.size === 2) { const [d, m] = due(); if (d0 > 0) attorno(st, d / d0, m0[0], m0[1]); st.x += m[0] - m0[0]; st.y += m[1] - m0[1]; d0 = d; m0 = m; metti(); } else if (P.size === 1 && st.z > 1) { st.x += p[0] - m0[0]; st.y += p[1] - m0[1]; m0 = p; metti(); }
  };
  const su = (e) => {
    if (!P.delete(e.pointerId)) return; base(); if (P.size || e.type === "pointercancel" || mosso > 9) return; const p = qui(e), ora = performance.now();
    if (ultimo && ora - ultimo.t < 320 && Math.hypot(p[0] - ultimo.p[0], p[1] - ultimo.p[1]) < 34) { ultimo = null; if (st.z > 1.02) Object.assign(st, { z: 1, x: 0, y: 0 }); else attorno(st, 2.6, p[0], p[1]); return metti(true); } ultimo = { t: ora, p };
  };
  box.onpointerup = box.onpointercancel = su; box.addEventListener("wheel", (e) => { e.preventDefault(); attorno(st, Math.exp(-e.deltaY * (e.ctrlKey ? 0.01 : 0.0018)), ...qui(e)); metti(); }, { passive: false });
  clearTimeout(t); metti(); return { intero() { Object.assign(st, { z: 1, x: 0, y: 0 }); metti(true); }, metti };
}
