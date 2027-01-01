// Uno scambio disegnato: serve a far vedere come si fa, senza bisogno di un video. Si guarda da dietro, un po' piu' in alto del telefono: cosi' si vedono bene tutte e due le coppie. Chi vince si capisce dalla palla.
import { proietta } from "./campo.js";
const CAM = { f: 0.89, x: 5, y: -8, z: 8.5, giu: 0.52, gira: 0, storto: 0 }, DURA = 6.9, COL = { A: ["#5f8dff", "#2346b4"], B: ["#ff8b3d", "#b84708"] };
const mix = (a, b, k) => a + (b - a) * k, liscio = (k) => { k = Math.max(0, Math.min(1, k)); return k * k * (3 - 2 * k); };
// La storia di uno scambio: chi colpisce, dove e quando. vicina = la coppia davanti, vince = chi fa il punto
export function storia(seme, vicina, vince) {
  let s = (Math.round(seme * 7919) % 2147483646) + 1; const caso = (a = 0, b = 1) => a + (b - a) * ((s = (s * 48271) % 2147483647) / 2147483647), qui = (c) => c === vicina, altra = vicina === "A" ? "B" : "A";
  const casa = { [vicina]: [[2.8, 4.4], [7.2, 4.4]], [altra]: [[2.8, 15.4], [7.2, 15.4]] }, rete = caso() < 0.4, n = rete ? 4 : 5, perde = vince === "A" ? "B" : "A", ultimo = rete ? perde : vince, colpi = []; // rete: chi perde la mette in rete. Se no chi vince la mette dove nessuno arriva
  for (let i = 0; i < n; i++) { const c = (n - 1 - i) % 2 ? (ultimo === "A" ? "B" : "A") : ultimo, g = i % 2 ? +(caso() < 0.5) : colpi[i - 2]?.c === c ? 1 - colpi[i - 2].g : +(caso() < 0.5), h = casa[c][g]; colpi.push({ t: 0.35 + i * 0.86, c, g, x: Math.max(1.2, Math.min(8.8, h[0] + caso(-1.3, 1.3))), y: h[1] + (qui(c) ? caso(-1.6, 1.4) : caso(-1.4, 1.6)) }); }
  const u = colpi.at(-1), fine = u.t + (rete ? 0.5 : 0.95), cade = rete ? { x: mix(u.x, 5, 0.35), y: 10 + (qui(perde) ? -0.35 : 0.35) } : { x: u.x > 5 ? caso(0.9, 1.9) : caso(8.1, 9.1), y: qui(perde) ? 2.2 : 17.8 };
  return { colpi, fine, cade, rete, vince, perde, casa, vicina };
}
// Dove sta la palla al tempo t: rimbalza una volta tra un colpo e l'altro, due volte quando il punto e' finito
function palla(S, t) {
  const C = S.colpi; if (t < C[0].t) return { x: C[0].x, y: C[0].y, z: 1 + 0.25 * Math.sin(t * 9) }; for (let i = 0; i < C.length - 1; i++) { const a = C[i], b = C[i + 1]; if (t <= b.t) { const u = (t - a.t) / (b.t - a.t), k = 0.7, z = u < k ? 1.1 * (1 - u / k) + 5 * (u / k) * (1 - u / k) : 1.1 * ((u - k) / (1 - k)) + 1.4 * ((u - k) / (1 - k)) * (1 - (u - k) / (1 - k)); return { x: mix(a.x, b.x, u), y: mix(a.y, b.y, u), z }; } }
  const u = C.at(-1), k = (t - u.t) / (S.fine - u.t); if (k <= 1) return { x: mix(u.x, S.cade.x, k), y: mix(u.y, S.cade.y, k), z: S.rete ? mix(1.1, 0.5, k) : 1.1 * (1 - k) + 5 * k * (1 - k) };
  const d = t - S.fine, v = S.rete ? 0 : Math.sign(S.cade.y - 10) * 0.9; return { x: S.cade.x, y: Math.max(0.4, Math.min(19.6, S.cade.y + v * Math.min(1.6, d))), z: S.rete ? Math.max(0, 0.5 - d * 2.2) : Math.abs(Math.sin(Math.min(d, 1.5) * 5.2)) * 0.95 * Math.max(0, 1 - d / 1.5) };
}
function posto(S, c, g, t) {
  const h = S.casa[c][g], miei = S.colpi.filter((x) => x.c === c && x.g === g); let x = h[0], y = h[1], corre = 0, colpo = 0; for (const k of miei) { const w = liscio(1 - Math.abs(t - k.t + 0.05) / 0.8); if (w > 0) { x = mix(x, k.x, w); y = mix(y, k.y, w); corre = Math.max(corre, 4 * w * (1 - w)); } if (Math.abs(t - k.t) < 0.2) colpo = 1 - Math.abs(t - k.t) / 0.2; }
  // alla fine: chi perde arriva tardi sulla palla, chi vince si da' il cinque
  const f = liscio((t - S.fine + 0.5) / 1), dopo = liscio((t - S.fine - 0.5) / 0.9);
  if (c === S.perde && !S.rete && Math.abs(h[0] - S.cade.x) < 4) { x = mix(x, mix(h[0], S.cade.x, 0.55), f); y = mix(y, mix(h[1], S.cade.y, 0.45), f); corre = Math.max(corre, 4 * f * (1 - f)); }
  if (c === S.vince) { x = mix(x, g ? 5.45 : 4.55, dopo); y = mix(y, h[1], dopo); corre = Math.max(corre, 3 * dopo * (1 - dopo)); }
  return { x, y, corre, colpo, festa: c === S.vince ? liscio((t - S.fine - 1.1) / 0.4) : 0, giu: c === S.perde ? liscio((t - S.fine - 0.3) / 0.6) : 0 };
}
// Parte da sola e si ripete. Torna { ferma, daCapo, lento(si) }
export function finta(cv, { seme = 1, vicina = "A", vince = "A", avanza = () => {}, finita = () => {} } = {}) {
  const S = storia(seme, vicina, vince), g = cv.getContext("2d"); let t = 0, prima = 0, vivo = true, passo = 1, detto = false;
  const disegna = () => {
    const r = Math.min(2, devicePixelRatio || 1), W = Math.round(cv.clientWidth * r), H = Math.round(cv.clientHeight * r); if (!W || !H) return; if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; }
    const c = { ...CAM, f: Math.min(CAM.f, (CAM.f * H * 16) / (W * 9) * 1.02) }, P = (x, y, z = 0) => proietta(c, x, y, z, W, H), via = (l, chiudi) => { g.beginPath(); l.forEach((p, i) => p && (i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]))); chiudi && g.closePath(); };
    g.fillStyle = "#151a26"; g.fillRect(0, 0, W, H); via([P(0, 20), P(10, 20), P(10, 20, 3), P(0, 20, 3)], true); g.fillStyle = "#26324d"; g.fill(); for (const x of [0, 10]) { via([P(x, 0.2), P(x, 20), P(x, 20, 3), P(x, 0.2, 3)], true); g.fillStyle = "#1e2840"; g.fill(); }
    via([P(0, 0.2), P(10, 0.2), P(10, 20), P(0, 20)], true); g.fillStyle = "#2450c9"; g.fill(); g.strokeStyle = "#ffffffb8"; g.lineWidth = Math.max(1.5, W / 420); for (const l of [[[0, 3.05], [10, 3.05]], [[0, 16.95], [10, 16.95]], [[5, 3.05], [5, 16.95]], [[0, 0.2], [0, 20], [10, 20], [10, 0.2]]]) { via(l.map((p) => P(...p))); g.stroke(); }
    const q = palla(S, t), figure = []; for (const k of ["A", "B"]) for (const i of [0, 1]) figure.push({ k, i, ...posto(S, k, i, t) });
    const rete = () => { via([P(0, 10), P(10, 10), P(10, 10, 0.92), P(0, 10, 0.92)], true); g.fillStyle = "#0b122288"; g.fill(); via([P(0, 10, 0.92), P(10, 10, 0.92)]); g.strokeStyle = "#fff"; g.lineWidth = W / 200; g.stroke(); };
    const tonda = () => { const o = P(q.x, q.y), p = P(q.x, q.y, q.z + 0.07); if (!o || !p) return; const m = Math.hypot(P(q.x, q.y, 1)[1] - o[1]), s = Math.max(W / 80, m * 0.24); g.fillStyle = "#0006"; g.beginPath(); g.ellipse(o[0], o[1], s, s * 0.4, 0, 0, 7); g.fill(); g.fillStyle = "#e2f53c"; g.strokeStyle = "#12100c"; g.lineWidth = s * 0.25; g.beginPath(); g.arc(p[0], p[1], s, 0, 7); g.fill(); g.stroke(); };
    const uno = (f) => {
      const o = P(f.x, f.y), a = P(f.x, f.y, 1); if (!o || !a) return; const m = (o[1] - a[1]) * 1.55, [col, scuro] = COL[f.k], salto = f.festa * Math.abs(Math.sin((t - S.fine) * 6)) * 0.16 * m, y = o[1] - salto, dietro = f.k === vicina; g.lineCap = "round"; g.lineJoin = "round";
      g.fillStyle = "#0005"; g.beginPath(); g.ellipse(o[0], o[1], m * 0.34, m * 0.1, 0, 0, 7); g.fill(); const p = Math.sin(t * 15 + f.i * 2) * 0.2 * f.corre; g.strokeStyle = "#12100c"; g.lineWidth = m * 0.15; for (const l of [-1, 1]) { g.beginPath(); g.moveTo(o[0] + l * m * 0.1, y - m * 0.62); g.lineTo(o[0] + l * m * (0.13 + p), y - m * 0.03); g.stroke(); }
      const testa = y - m * (1.52 - 0.14 * f.giu), mano = dietro ? 1 : -1, alza = Math.max(f.colpo, f.festa * 0.9); g.strokeStyle = scuro; g.lineWidth = m * 0.13; const gx = o[0] + mano * m * (0.42 - 0.12 * alza), gy = y - m * (0.72 + 0.72 * alza - 0.1 * f.giu); g.beginPath(); g.moveTo(o[0] + mano * m * 0.2, y - m * 1.12); g.lineTo(gx, gy); g.stroke(); g.fillStyle = "#f6eedc"; g.strokeStyle = "#12100c"; g.lineWidth = m * 0.05; g.beginPath(); g.ellipse(gx + mano * m * 0.1, gy - m * 0.16, m * 0.15, m * 0.2, mano * 0.3, 0, 7); g.fill(); g.stroke();
      g.fillStyle = col; g.strokeStyle = "#12100c"; g.lineWidth = m * 0.055; g.beginPath(); g.roundRect(o[0] - m * 0.25, y - m * 1.25, m * 0.5, m * 0.68, m * 0.16); g.fill(); g.stroke(); g.fillStyle = "#d7ee3a"; g.beginPath(); g.arc(o[0], testa, m * 0.27, 0, 7); g.fill(); g.stroke(); g.strokeStyle = "#ffffffc0"; g.lineWidth = m * 0.04; g.beginPath(); g.arc(o[0] - m * 0.34, testa, m * 0.24, -0.9, 0.9); g.stroke();
      if (!dietro) { g.fillStyle = "#12100c"; for (const l of [-1, 1]) { g.beginPath(); g.arc(o[0] + l * m * 0.09, testa - m * 0.02, m * 0.035, 0, 7); g.fill(); } }
    };
    const tutti = [...figure.map((f) => ({ y: f.y, d: () => uno(f) })), { y: 10, d: rete }, { y: q.y, d: tonda }].sort((a, b) => b.y - a.y); for (const x of tutti) x.d();
  };
  const giro = (ora) => { if (!vivo) return; const dt = prima ? Math.min(0.05, (ora - prima) / 1000) : 0; prima = ora; t += dt * passo; if (t >= S.fine + 0.9 && !detto) { detto = true; finita(); } if (t >= DURA) t = 0; avanza(t / DURA); disegna(); requestAnimationFrame(giro); };
  requestAnimationFrame(giro); return { ferma() { vivo = false; }, daCapo() { t = 0; }, lento(si) { passo = si ? 0.5 : 1; }, storia: S };
}
