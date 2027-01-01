// Dove sta il telefono rispetto al campo. Dall'immagine del campo vuoto (la mediana di tanti fotogrammi) si trovano la linea
// del servizio, quella centrale e la rete, e da li' la posizione della camera: ogni punto dell'immagine diventa metri veri.
// Il campo: 10 metri di larghezza (x), 20 di lunghezza (y, 0 = vetro dalla parte del telefono, 10 = rete), altezza z.
export const SERV = 3.05, RETE = 10, LUNGO = 20, LARGO = 10;

// c = { f, x, y, z, giu, gira, storto } con f in larghezze d'immagine
export function proietta(c, X, Y, Z, W, H) {
  const sp = Math.sin(c.gira), cp = Math.cos(c.gira), st = Math.sin(c.giu), ct = Math.cos(c.giu);
  const a = X - c.x, b = Y - c.y, h = Z - c.z;
  const prof = a * sp * ct + b * cp * ct - h * st; if (prof < 0.05) return null;
  const dx = a * cp - b * sp, dy = -(a * sp * st + b * cp * st) - h * ct; // destra e in basso
  const sr = Math.sin(c.storto), cr = Math.cos(c.storto), F = (c.f * W) / prof;
  return [W / 2 + F * (dx * cr - dy * sr), H / 2 + F * (dx * sr + dy * cr), prof];
}
// Al contrario: da un punto dell'immagine al punto in campo ad altezza Z
export function aTerra(c, u, v, W, H, Z = 0) {
  const p = (u - W / 2) / (c.f * W), q = (v - H / 2) / (c.f * W), sr = Math.sin(c.storto), cr = Math.cos(c.storto), dx = p * cr + q * sr, dy = -p * sr + q * cr;
  const sp = Math.sin(c.gira), cp = Math.cos(c.gira), st = Math.sin(c.giu), ct = Math.cos(c.giu);
  // direzione = avanti + dx*destra + dy*basso
  const X = sp * ct + dx * cp - dy * sp * st, Y = cp * ct - dx * sp - dy * cp * st, z = -st - dy * ct;
  const k = (Z - c.z) / z; if (!(k > 0)) return null;
  return [c.x + k * X, c.y + k * Y];
}

function mappe(rgb, W, H) {
  const n = W * H, M = new Float32Array(n), o = new Float32Array(n), v = new Float32Array(n);
  for (let i = 0; i < n; i++) M[i] = Math.min(rgb[3 * i], rgb[3 * i + 1], rgb[3 * i + 2]);
  for (const d of [4, 8]) for (let y = d; y < H - d; y++) for (let x = d; x < W - d; x++) {
    const i = y * W + x, a = M[i] - Math.max(M[i - d * W], M[i + d * W]), b = M[i] - Math.max(M[i - d], M[i + d]);
    if (a > o[i]) o[i] = a; if (b > v[i]) v[i] = b;
  }
  return { o, v };
}
// Ogni riga chiara allargata di k pixel in su e in giu'
const grosse = (o, W, H, k) => { const r = new Float32Array(o.length); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let m = 0; for (let d = -k; d <= k; d++) { const q = y + d; if (q >= 0 && q < H && o[q * W + x] > m) m = o[q * W + x]; } r[y * W + x] = m; } return r; };
const TETTO = 45, FITTO = Array.from({ length: 46 }, (_, i) => 0.25 * 1.063 ** i);
const leggi = (R, W, H, x, y, vert) => { x = Math.round(x); y = Math.round(y); if (x < 2 || y < 2 || x >= W - 2 || y >= H - 2) return null; const i = y * W + x, p = vert ? 1 : W; return Math.min(TETTO, Math.max(R[i], R[i - p], R[i + p])) / TETTO; };

// rgb = pixel del campo vuoto, 3 byte ciascuno. Restituisce la camera e quanto e' sicura (0-1), o null
// svelto = solo il primo giro: serve mentre si inquadra dal vivo
export function trovaCampo(rgb, W, H, svelto = false) {
  const R = mappe(rgb, W, H), a = cercaCampo(rgb, W, H, R, false); if (a && buona(a)) return a;
  const s = cercaCampo(rgb, W, H, R, false, true); if (s && buona(s)) return s; if (svelto) return a; // telefono messo storto, fino a una decina di gradi
  const b = cercaCampo(rgb, W, H, R, true); return b && buona(b) && b.voto > 3.3 && b.voci.servizio > 0.85 ? b : a; // non si e' trovato al primo giro: si guarda piu' fitto, ma ci si crede solo se torna tutto
}
// Il campo e' stato trovato davvero? Servono la linea del servizio, quella centrale, il nastro della rete e almeno una sponda
export const buona = (c) => c.voci.servizio > 0.6 && c.voci.centro > 0.6 && c.voci.nastro > 0.5 && c.voci.sinistra + c.voci.destra > 0.15 && c.voto > 2.9;
// Una posizione gia' trovata va bene anche per quest'altra immagine? Se il telefono si e' spostato durante la partita le righe non cadono piu' li'
export const regge = (c, rgb, W, H) => { const { o, v } = mappe(rgb, W, H), x = punteggio(c, o, v, rgb, W, H, true); return x.servizio > 0.6 && x.centro > 0.6 && x.nastro > 0.45 && x.tot > (c.voto ?? 3) * 0.78; };
// La posizione del telefono in quel momento: di solito una sola, se si e' spostato ce n'e' una per ogni pezzo di video
// Fin dove puo' stare un giocatore, in percentuale della larghezza: fuori di li' ci sono solo il pubblico e i campi accanto, che confondono chi legge e costano.
// Col telefono vicino al vetro il campo riempie tutto e non si taglia niente. Serve il campo di ogni video e di ogni posizione del telefono, se no null
export function lati(camere) {
  const l = camere.flatMap((c) => (c?.parti ? c.parti.map((p) => p[2]) : [c])); if (!l.length || l.some((c) => !c?.W)) return null; let sx = 100, dx = 0;
  for (const c of l) for (const [x, y] of [[0.8, 1.5], [0.4, SERV], [0, RETE], [0, LUNGO]]) for (const X of [x, LARGO - x]) { const q = proietta(c, X, y, 0, c.W, c.H); if (!q || !Number.isFinite(q[0])) return null; const p = (100 * q[0]) / c.W; sx = Math.min(sx, p); dx = Math.max(dx, p); }
  sx = Math.max(0, Math.floor(sx) - 1); dx = Math.min(100, Math.ceil(dx) + 1); return dx - sx >= 40 && dx - sx <= 94 ? [sx, dx] : null;
}
export const camAl = (c, t) => c?.parti?.find(([a, b]) => t >= a && t < b)?.[2] || c;
function cercaCampo(rgb, W, H, { o, v }, fitto, storto = false) {
  // il nastro della rete e' sottile: da vicino si vede, ma basta mancarlo di poco e sembra che non ci sia. Al secondo giro prima lo si cerca ingrossato, poi si lima su quello vero
  const og = fitto ? grosse(o, W, H, 7) : o;
  // 1. la linea del servizio: la riga bianca lunga piu' in basso
  const righe = [];
  const pende = storto ? 0.27 : 0.12, su = storto ? 0.34 : 0.42, giu = storto ? 1.04 : 0.97;
  for (let l = Math.round(H * su); l < H * giu; l += 2) for (let r = Math.max(H * su, l - H * pende); r < Math.min(H * giu, l + H * pende); r += 2) {
    if (storto && (Math.abs(l - r) < H * 0.07 || l + r < H * 0.84 || l + r > H * 1.94)) continue;
    let s = 0, n = 0; for (let k = 0; k <= 60; k++) { const x = W * (0.08 + (0.84 * k) / 60), q = leggi(o, W, H, x, l + ((x / W - 0.08) / 0.84) * (r - l)); if (q != null) { s += q; n++; } }
    if (n > 40) righe.push([s / n, l, r]);
  }
  righe.sort((a, b) => b[0] - a[0]); if (!righe.length || righe[0][0] < 0.18) return null;
  const buone = []; for (const q of righe) { if (q[0] < righe[0][0] * 0.55 || buone.length >= 6) break; if (buone.every((b) => Math.abs(b[1] + b[2] - q[1] - q[2]) > 16)) buone.push(q); }
  buone.sort((a, b) => b[1] + b[2] - a[1] - a[2]);
  const prove = [];
  for (const [, l, r] of buone.slice(0, 4)) {
    const riga = (x) => l + ((x / W - 0.08) / 0.84) * (r - l);
    // 2. la linea centrale: parte da li' e sale verso la rete
    const linee = [];
    for (let x0 = W * 0.15; x0 < W * 0.85; x0 += 2) for (let k = -0.6; k <= 0.6; k += 0.02) {
      const y0 = riga(x0), alto = H * 0.13; let s = 0; for (let j = 1; j <= 24; j++) s += leggi(v, W, H, x0 + (k * alto * j) / 24, y0 - (alto * j) / 24, true) ?? 0;
      linee.push([s / 24, x0, k]);
    }
    linee.sort((a, b) => b[0] - a[0]); if (linee[0][0] < 0.2) continue;
    // a pari merito (una linea larga va bene con tante pendenze, e anche il palo del vetro e' chiaro) si prende il centro di ogni gruppo, e si provano piu' gruppi
    const gruppi = []; for (const q of linee) { if (q[0] < linee[0][0] * 0.93) break; const g = gruppi.find((g) => Math.abs(g[0][1] - q[1]) <= W * 0.03); g ? g.push(q) : gruppi.length < 6 && gruppi.push([q]); }
    const centri = gruppi.map((g) => { const c = g.filter((q) => q[0] >= g[0][0] * 0.98); return [1, 2].map((j) => c.reduce((n, q) => n + q[j], 0) / c.length); }).sort((a, b) => Math.abs(a[0] - W / 2) - Math.abs(b[0] - W / 2)).slice(0, fitto ? 4 : 2).flatMap(([x, k]) => (fitto ? [[x, k], [x, k - 0.07], [x, k + 0.07]] : [[x, k]]));
    const pend = (r - l) / (W * 0.84);
    for (const [x0, k] of centri) { const T = [x0, riga(x0)];
    // 3. tutte le camere possibili che vedono quelle due linee li': vince quella che spiega anche rete, sponde e fondo
    for (const f of [0.36, 0.42, 0.48, 0.55, 0.62, 0.7, 0.78, 0.88, 1]) for (const z of fitto ? FITTO : [0.25, 0.4, 0.6, 0.8, 1, 1.25, 1.5, 1.8, 2.1, 2.5, 2.9, 3.4]) for (const y of [-2.6, -1.6, -0.9, -0.4, -0.1]) {
      const c = risolvi({ f, x: 5, y, z, giu: 0.2, gira: 0, storto: 0 }, T, k, pend, W, H); if (!c || c.x < -1 || c.x > 11 || c.giu < -0.15 || c.giu > 0.8 || Math.abs(c.gira) > 0.5 || Math.abs(c.storto) > 0.2) continue;
      prove.push({ c, s: punteggio(c, og, v, rgb, W, H) });
    } }
  }
  if (!prove.length) return null;
  // le migliori, diverse tra loro, si limano un po'; la vincente si lima fino in fondo
  prove.sort((a, b) => b.s - a.s); const scelte = []; for (const q of prove) { if (scelte.length >= (fitto ? 30 : 14)) break; if (scelte.every((p) => Math.abs(Math.log(p.c.f / q.c.f)) > 0.1 || Math.abs(Math.log(p.c.z / q.c.z)) > 0.14)) scelte.push(q); }
  const voto = (c) => punteggio(c, o, v, rgb, W, H), poi = scelte.map((q) => { const c = affina(fitto ? affina(q.c, (x) => punteggio(x, og, v, rgb, W, H), 120) : q.c, voto, 260); return { c, s: voto(c) }; }).sort((a, b) => b.s - a.s);
  const fine = affina(poi[0].c, voto, 900);
  const voci = punteggio(fine, o, v, rgb, W, H, true);
  return { ...fine, voto: voci.tot, voci };
}

// Quattro incognite (inclinazione, rotazione, storta, x) dalle due linee: il punto dove si incrociano e le due pendenze
function risolvi(c0, T, k, pend, W, H) {
  let p = [c0.giu, c0.gira, c0.storto, c0.x];
  const F = (q) => {
    const c = { ...c0, giu: q[0], gira: q[1], storto: q[2], x: q[3] }, a = proietta(c, 5, SERV, 0, W, H), b = proietta(c, 5, 7, 0, W, H), d = proietta(c, 3, SERV, 0, W, H), e = proietta(c, 7, SERV, 0, W, H);
    if (!a || !b || !d || !e) return null;
    return [(a[0] - T[0]) / W, (a[1] - T[1]) / W, (b[0] - a[0]) / (a[1] - b[1] || 1e-6) - k, (e[1] - d[1]) / (e[0] - d[0] || 1e-6) - pend];
  };
  for (let g = 0; g < 12; g++) {
    const r = F(p); if (!r) return null; if (Math.hypot(...r) < 1e-5) break;
    const J = [0, 1, 2, 3].map((i) => { const q = [...p]; q[i] += 1e-4; const s = F(q); return s ? s.map((x, j) => (x - r[j]) / 1e-4) : null; }); if (J.some((x) => !x)) return null;
    const A = r.map((_, j) => [J[0][j], J[1][j], J[2][j], J[3][j], -r[j]]);
    for (let i = 0; i < 4; i++) { let m = i; for (let j = i + 1; j < 4; j++) if (Math.abs(A[j][i]) > Math.abs(A[m][i])) m = j; [A[i], A[m]] = [A[m], A[i]]; if (Math.abs(A[i][i]) < 1e-9) return null; for (let j = 0; j < 4; j++) if (j !== i) { const q = A[j][i] / A[i][i]; for (let h = i; h < 5; h++) A[j][h] -= q * A[i][h]; } }
    p = p.map((x, i) => x + Math.max(-0.5, Math.min(0.5, A[i][4] / A[i][i])));
  }
  const r = F(p); if (!r || Math.hypot(...r) > 0.01) return null;
  return { ...c0, giu: p[0], gira: p[1], storto: p[2], x: p[3] };
}

const tratto = (R, c, W, H, a, b, n, vert) => { let s = 0, m = 0; for (let i = 0; i <= n; i++) { const t = i / n, p = proietta(c, a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t, W, H), q = p && leggi(R, W, H, p[0], p[1], vert); if (q != null) { s += q; m++; } } return m > n * 0.2 ? s / m : 0; };
// Le sponde: di qua il colore del campo, di la' un'altra cosa
function sponda(rgb, c, W, H, fondo, dentro, fuori, n = 26) {
  const sim = (p) => { if (!p) return null; const x = Math.round(p[0]), y = Math.round(p[1]); if (x < 1 || y < 1 || x >= W - 1 || y >= H - 1) return null; const i = 3 * (y * W + x), d = Math.hypot(rgb[i] - fondo[0], rgb[i + 1] - fondo[1], rgb[i + 2] - fondo[2]); return Math.exp(-d * d / 3200); };
  let s = 0, m = 0; for (let i = 0; i <= n; i++) { const a = sim(proietta(c, ...dentro(i / n), 0, W, H)), b = sim(proietta(c, ...fuori(i / n), 0, W, H)); if (a != null && b != null) { s += a - b; m++; } }
  return m > n * 0.2 ? s / m : 0;
}
function colore(rgb, c, W, H) { const l = [[], [], []]; for (let x = 2; x <= 8; x += 0.5) for (let y = 3.6; y < 8; y += 0.4) { const p = proietta(c, x, y, 0, W, H); if (!p) continue; const u = Math.round(p[0]), w = Math.round(p[1]); if (u < 0 || w < 0 || u >= W || w >= H) continue; for (let k = 0; k < 3; k++) l[k].push(rgb[3 * (w * W + u) + k]); } return l.map((a) => a.sort((x, y) => x - y)[a.length >> 1] ?? 0); }
function punteggio(c, o, v, rgb, W, H, voci) {
  const fondo = colore(rgb, c, W, H);
  const r = {
    servizio: tratto(o, c, W, H, [0.2, SERV, 0], [9.8, SERV, 0], 60), centro: tratto(v, c, W, H, [5, SERV + 0.05, 0], [5, 9.6, 0], 50, true),
    nastro: Math.min(tratto(o, c, W, H, [0.3, RETE, 0.915], [5, RETE, 0.88], 40), tratto(o, c, W, H, [5, RETE, 0.88], [9.7, RETE, 0.915], 40)),
    fuoriNastro: Math.max(tratto(o, c, W, H, [-1.6, RETE, 0.92], [-0.35, RETE, 0.92], 14), tratto(o, c, W, H, [10.35, RETE, 0.92], [11.6, RETE, 0.92], 14)),
    fuoriServizio: tratto(o, c, W, H, [-1.4, SERV, 0], [-0.25, SERV, 0], 14) + tratto(o, c, W, H, [10.25, SERV, 0], [11.4, SERV, 0], 14),
    lontana: tratto(o, c, W, H, [0.6, LUNGO - SERV, 0], [9.4, LUNGO - SERV, 0], 40),
    sinistra: sponda(rgb, c, W, H, fondo, (t) => [0.3, 2 + 7 * t], (t) => [-0.35, 2 + 7 * t]), destra: sponda(rgb, c, W, H, fondo, (t) => [9.7, 2 + 7 * t], (t) => [10.35, 2 + 7 * t]),
    fondo: sponda(rgb, c, W, H, fondo, (t) => [1 + 8 * t, 19.2], (t) => [1 + 8 * t, 20.9]),
  };
  const tot = 1.2 * r.servizio + r.centro + 1.3 * r.nastro - 0.55 * r.fuoriNastro - 0.7 * r.fuoriServizio + 0.3 * r.lontana + 0.9 * (r.sinistra + r.destra) + 0.4 * r.fondo - 0.05 * Math.abs(c.f - 0.68) - 0.02 * Math.abs(c.y + 0.5);
  return voci ? { ...r, tot } : tot;
}
// Si lima un parametro alla volta, coi passi sempre piu' piccoli
function affina(c, voto, giri) {
  let s = voto(c); const K = { f: 0.03, x: 0.15, y: 0.25, z: 0.12, giu: 0.012, gira: 0.012, storto: 0.006 }, ks = Object.keys(K);
  let seme = 7; const caso = () => ((seme = (seme * 16807) % 2147483647) / 2147483647) * 2 - 1;
  for (let g = 0, passo = 1; g < giri; g++) { const q = { ...c }; for (const k of ks) if (caso() > -0.2) q[k] += K[k] * passo * caso(); if (q.f < 0.3 || q.f > 1.4 || q.z < 0.1) continue; const t = voto(q); if (t > s) { c = q; s = t; passo = Math.min(1, passo * 1.25); } else passo = Math.max(0.03, passo * 0.985); }
  return c;
}

// ---------- dove sono i giocatori ----------
// Il telefono e' fermo: quello che cambia rispetto al campo vuoto sono le persone. Per ogni posto del campo si sa quanto
// sarebbe grande una persona li' nell'immagine, e si cerca il posto che spiega meglio la sagoma.
export function preparaPosti(c, W, H) {
  const P = [];
  for (let y = 0.25; y <= 19.8; y += y < 10 ? 0.25 : 0.33) for (let x = 0.25; x <= 9.8; x += 0.25) {
    const a = proietta(c, x, y, 0, W, H), b = proietta(c, x, y, 1.68, W, H); if (!a || !b) continue;
    const l = (0.27 * c.f * W) / a[2], h = a[1] - b[1]; if (h < 8) continue;
    const q = [Math.round(a[0] - l), Math.round(b[1]), Math.round(a[0] + l), Math.round(a[1])], v = [Math.max(0, q[0]), Math.max(0, q[1]), Math.min(W, q[2]), Math.min(H, q[3])];
    if (v[2] - v[0] < 2 || v[3] - v[1] < 4 || (v[2] - v[0]) * (v[3] - v[1]) < 0.3 * (q[2] - q[0]) * (q[3] - q[1])) continue;
    P.push({ x, y, q, v, l, h });
  }
  return P;
}
export function sagome(rgb, vuoto, W, H, soglia = 26) {
  const n = W * H, F = new Uint8Array(n);
  for (let i = 0, j = 0; i < n; i++, j += 3) {
    const r = rgb[j], g = rgb[j + 1], b = rgb[j + 2], R = vuoto[j], G = vuoto[j + 1], B = vuoto[j + 2], d = Math.max(Math.abs(r - R), Math.abs(g - G), Math.abs(b - B));
    if (d < soglia) continue;
    // un'ombra e' lo stesso colore, solo piu' scuro
    const s = r + g + b, S = R + G + B; if (s < S && s > S * 0.45) { const k = s / S; if (Math.max(Math.abs(r - R * k), Math.abs(g - G * k), Math.abs(b - B * k)) < 13) continue; }
    F[i] = 1;
  }
  return F;
}
export function trovaPosti(F, P, W, H) {
  const esiti = [], I = new Int32Array((W + 1) * (H + 1));
  const conta = () => { for (let y = 0; y < H; y++) { let s = 0; for (let x = 0; x < W; x++) { s += F[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } } };
  const S = (a, b, c, d) => { a = Math.max(0, a); b = Math.max(0, b); c = Math.min(W, c); d = Math.min(H, d); if (c <= a || d <= b) return [0, 0]; return [I[d * (W + 1) + c] - I[b * (W + 1) + c] - I[d * (W + 1) + a] + I[b * (W + 1) + a], (c - a) * (d - b)]; };
  const resta = [2, 2];
  for (let g = 0; g < 4; g++) {
    conta(); let m = null;
    for (const p of P) {
      if (!resta[p.y < 10 ? 0 : 1]) continue;
      const [a, b, c, d] = p.v, [f, A] = S(a, b, c, d); if (f < A * 0.3) continue;
      const w = Math.max(2, Math.round(p.l * 0.6)), k = Math.max(2, Math.round(p.h * 0.16)), [s1, n1] = S(a - w, b, a, d), [s2, n2] = S(c, b, c + w, d), [s3, n3] = S(a, b - k, c, b), [s4, n4] = S(a, d, c, d + k);
      const v = f / A - 0.5 * ((s1 + s2) / (n1 + n2 || 1)) - 0.45 * (n3 ? s3 / n3 : 0) - 0.45 * (n4 ? s4 / n4 : 0);
      if (!m || v > m.v) m = { v, p };
    }
    if (!m || m.v < 0.2) break;
    const { p } = m, [a, b, c, d] = p.v; esiti.push({ x: p.x, y: p.y, v: m.v, q: p.q }); resta[p.y < 10 ? 0 : 1]--;
    const w = Math.round(p.l * 0.5); for (let y = Math.max(0, b - 3); y < Math.min(H, d + 3); y++) for (let x = Math.max(0, a - w); x < Math.min(W, c + w); x++) F[y * W + x] = 0;
  }
  return esiti;
}
