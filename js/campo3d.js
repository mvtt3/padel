// Il campo in 3D, a 360 gradi. Lo disegna la scheda grafica (WebGL): si prepara una volta sola e poi si gira soltanto, cosi' resta leggero anche sui telefoni economici.
// In tutta l'app ce n'e' uno solo: quando una schermata lo chiede si sposta li'. Disegna solo quando qualcosa si muove.
// Metri veri: x da 0 a 10, y da 0 (il mio vetro) a 20, rete a 10.
const N = 40, ALTO = 2.7; // quadretti per lato di mezzo campo, altezza della collina piu' alta
const VS = `attribute vec3 p;attribute vec3 n;attribute vec4 c;uniform mat4 M;varying vec4 C;void main(){gl_Position=M*vec4(p,1.);C=c;}`;
const FS = `precision mediump float;varying vec4 C;void main(){gl_FragColor=vec4(C.rgb*C.a,C.a);}`;
// La collina: due altezze per punto, la scheda grafica passa dall'una all'altra senza rifare niente
const VC = `attribute vec2 p;attribute vec3 h0;attribute vec3 h1;uniform mat4 M;uniform float k;uniform float alto;varying float H;varying float L;void main(){vec3 h=mix(h0,h1,k);H=h.x;vec3 n=normalize(vec3(-h.y*alto,-h.z*alto,1.));L=.52+.48*max(0.,dot(n,normalize(vec3(-.45,-.5,.85))))+.10*n.z;gl_Position=M*vec4(p,.02+h.x*alto,1.);}`;
const FC = `precision mediump float;varying float H;varying float L;uniform vec3 r0;uniform vec3 r1;uniform vec3 r2;uniform vec3 r3;void main(){if(H<.035)discard;vec3 c=H<.35?mix(r0,r1,H/.35):H<.72?mix(r1,r2,(H-.35)/.37):mix(r2,r3,(H-.72)/.28);float g=abs(fract(H*7.)-.5)*2.;c*=1.-.13*smoothstep(.82,1.,g);gl_FragColor=vec4(c*L,1.);}`;
const TINTE = { lime: [[62, 78, 0], [150, 182, 8], [218, 236, 58], [255, 252, 214]], terra: [[92, 38, 8], [206, 88, 20], [255, 152, 66], [255, 236, 214]], blu: [[20, 38, 110], [45, 91, 227], [120, 158, 255], [228, 236, 255]] };
const V = (l) => l.map((x) => x / 255), hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
const calmo = () => document.documentElement.classList.contains("ferme") || matchMedia("(prefers-reduced-motion:reduce)").matches;

// da 100 caselle di un metro a una superficie morbida con le pendenze gia' pronte per la luce
function collina(g) {
  const o = new Float32Array((N + 1) * (N + 1)), s = 0.78; let M = 0;
  if (g) for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const X = (i * 10) / N - 0.5, Y = (j * 10) / N - 0.5; let v = 0; for (let b = Math.max(0, Math.floor(Y) - 2); b <= Math.min(9, Math.floor(Y) + 3); b++) for (let a = Math.max(0, Math.floor(X) - 2); a <= Math.min(9, Math.floor(X) + 3); a++) if (g[b * 10 + a]) v += g[b * 10 + a] * Math.exp(-((X - a) ** 2 + (Y - b) ** 2) / (2 * s * s)); o[j * (N + 1) + i] = v; if (v > M) M = v; }
  const h = new Float32Array(o.length * 3), q = 10 / N, u = (i, j) => (M ? o[Math.max(0, Math.min(N, j)) * (N + 1) + Math.max(0, Math.min(N, i))] / M : 0);
  for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const k = (j * (N + 1) + i) * 3; h[k] = u(i, j); h[k + 1] = (u(i + 1, j) - u(i - 1, j)) / (2 * q); h[k + 2] = (u(i, j + 1) - u(i, j - 1)) / (2 * q); }
  return h;
}
const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
// ---- forme piatte: triangoli con il loro colore ----
const forma = () => { const v = []; return { v, quad: (a, b, c, d, col, col2 = col) => { v.push(...a, ...col, ...b, ...col, ...c, ...col2, ...a, ...col, ...c, ...col2, ...d, ...col2); } }; };
function riga(f, x0, y0, x1, y1, w, col, z = 0.012) { const dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w, ny = (dx / l) * w; f.quad([x0 - nx, y0 - ny, z], [x0 + nx, y0 + ny, z], [x1 + nx, y1 + ny, z], [x1 - nx, y1 - ny, z], col); }
const palo = (f, x, y, w, h, col) => { for (const [a, b, c, d, m] of [[-w, -w, w, -w, 0.8], [w, -w, w, w, 0.6], [w, w, -w, w, 0.8], [-w, w, -w, -w, 0.6]]) f.quad([x + a, y + b, 0], [x + c, y + d, 0], [x + c, y + d, h], [x + a, y + b, h], [...col.slice(0, 3).map((q) => q * m), col[3]]); f.quad([x - w, y - w, h], [x + w, y - w, h], [x + w, y + w, h], [x - w, y + w, h], col); };
const tondo = (f, x, y, r, col, z = 0.02) => { for (let i = 0; i < 20; i++) { const a = (i * Math.PI) / 10, b = a + Math.PI / 10; f.v.push(x, y, z, ...col, x + r * Math.cos(a), y + r * Math.sin(a), z, ...col, x + r * Math.cos(b), y + r * Math.sin(b), z, ...col); } };
// un blocco con lo spigolo smussato, cosi' prende la luce come un oggetto vero
function blocco(f, x0, y0, x1, y1, h, c) {
  const s = Math.min(0.22, h * 0.6, (x1 - x0) / 4), k = (m) => [...c.map((v) => Math.min(1, v * m)), 1], a = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], b = [[x0 + s, y0 + s], [x1 - s, y0 + s], [x1 - s, y1 - s], [x0 + s, y1 - s]], z = h - s * 0.8, luce = [0.72, 0.5, 0.6, 0.62];
  f.quad([x0 + 0.1, y0 - 0.28, 0.014], [x1 + 0.34, y0 - 0.28, 0.014], [x1 + 0.34, y1 - 0.12, 0.014], [x0 + 0.1, y1 - 0.12, 0.014], [0, 0, 0, 0.26]);
  for (let i = 0; i < 4; i++) { const j = (i + 1) % 4; f.quad([...a[i], 0], [...a[j], 0], [...a[j], z], [...a[i], z], k(luce[i] * 0.86), k(luce[i])); f.quad([...a[i], z], [...a[j], z], [...b[j], h], [...b[i], h], k(luce[i] * 1.32)); }
  f.quad([...b[0], h], [...b[1], h], [...b[2], h], [...b[3], h], k(1.04), k(0.94));
}
function spillo(f, s) { const c = s.bene ? [0.78, 0.9, 0.14] : [1, 0.48, 0.2], x = s.x, y = s.y, z = s.z, r = 0.24; tondo(f, x, y, 0.3, [0, 0, 0, 0.3]); palo(f, x, y, 0.035, z, [c[0] * 0.8, c[1] * 0.8, c[2] * 0.8, 1]); const q = (a, b) => [x + r * Math.cos(a) * Math.cos(b), y + r * Math.sin(a) * Math.cos(b), z + r * Math.sin(b)]; for (let i = 0; i < 8; i++) for (let j = 0; j < 5; j++) { const a0 = (i * Math.PI) / 4, a1 = a0 + Math.PI / 4, b0 = -Math.PI / 2 + (j * Math.PI) / 5, b1 = b0 + Math.PI / 5, l = 0.6 + 0.4 * Math.sin((b0 + b1) / 2) + 0.12 * Math.cos(a0 + 2.2); f.quad(q(a0, b0), q(a1, b0), q(a1, b1), q(a0, b1), [Math.min(1, c[0] * l), Math.min(1, c[1] * l), Math.min(1, c[2] * l), 1]); } }

function crea() {
  const tela = document.createElement("canvas"); tela.className = "tela3d"; tela.setAttribute("aria-hidden", "true");
  const gl = tela.getContext("webgl", { antialias: true, alpha: true, premultipliedAlpha: true, powerPreference: "low-power" }); if (!gl) return null;
  let box = null, stacca = null, W = 1, H = 1, dpr = Math.min(2, devicePixelRatio || 1), giro = -0.55, alza = 0.62, vel = 0, dito = null, raf = 0, prima = 0, k = 1, t0 = 0, meta = null, lenti = 0, mat = null, opz = {}, perso = false;
  const fatto = {}; let segni = [], cose = { blocchi: [], ombre: [], linee: [] }, mobile = null;
  function programma(v, f, at) { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(x)); gl.attachShader(p, x); } at.forEach((n, i) => gl.bindAttribLocation(p, i, n)); gl.linkProgram(p); return { p, u: (n) => gl.getUniformLocation(p, n) }; }
  const buf = (d, tipo = gl.ARRAY_BUFFER) => { const b = gl.createBuffer(); gl.bindBuffer(tipo, b); gl.bufferData(tipo, d, gl.STATIC_DRAW); return b; }, metti = (f) => { const d = new Float32Array(f.v); return { b: buf(d), n: d.length / 7 }; };
  function prepara() {
    fatto.piatto = programma(VS, FS, ["p", "n", "c"]); fatto.monte = programma(VC, FC, ["p", "h0", "h1"]); fatto.uM = fatto.piatto.u("M");
    const terra = forma(), bordo = 0.55, crema = [1, 0.98, 0.94];
    terra.quad([-bordo, -bordo, -0.02], [10 + bordo, -bordo, -0.02], [10 + bordo, 20 + bordo, -0.02], [-bordo, 20 + bordo, -0.02], [0.1, 0.13, 0.03, 1]);
    // dodici strisce d'erba sintetica, appena diverse tra loro
    for (let i = 0; i < 12; i++) { const y = (i * 20) / 12, m = i % 2 ? 1 : 0.93, l = 1 - Math.abs(y + 0.8 - 10) / 26; terra.quad([0, y, 0], [10, y, 0], [10, y + 20 / 12, 0], [0, y + 20 / 12, 0], [0.27 * m * l + 0.02, 0.35 * m * l + 0.02, 0.09 * m, 1]); }
    const w = 0.045; for (const [a, b, c, d] of [[0, 3.05, 10, 3.05], [0, 16.95, 10, 16.95], [5, 2.85, 5, 17.15]]) riga(terra, a, b, c, d, w, [...crema, 0.85]); for (const [a, b, c, d] of [[0, 0, 10, 0], [10, 0, 10, 20], [10, 20, 0, 20], [0, 20, 0, 0]]) riga(terra, a, b, c, d, 0.05, [...crema, 0.5]); riga(terra, 0, 10, 10, 10, 0.16, [0, 0, 0, 0.28], 0.005);
    const rete = forma(); for (let i = 0; i <= 40; i++) { const x = i / 4; rete.quad([x - 0.011, 10, 0.02], [x + 0.011, 10, 0.02], [x + 0.011, 10, 0.86], [x - 0.011, 10, 0.86], [...crema, 0.3]); } for (let i = 1; i < 4; i++) rete.quad([0, 10, i * 0.22 - 0.01], [10, 10, i * 0.22 - 0.01], [10, 10, i * 0.22 + 0.01], [0, 10, i * 0.22 + 0.01], [...crema, 0.3]);
    rete.quad([0, 10, 0.84], [10, 10, 0.84], [10, 10, 0.95], [0, 10, 0.95], [...crema, 1]); rete.quad([0, 9.96, 0.95], [10, 9.96, 0.95], [10, 10.04, 0.95], [0, 10.04, 0.95], [...crema, 1]); palo(rete, -0.05, 10, 0.06, 1.05, [...crema, 1]); palo(rete, 10.05, 10, 0.06, 1.05, [...crema, 1]);
    // i vetri: ogni lato e' un pezzo a parte, cosi' quelli dietro si disegnano prima
    const lati = [], Z = 2.6, cielo = [0.66, 0.82, 0.92]; const vetro = (P, dir) => { const f = forma(); for (const [x0, y0, x1, y1, h, pieno] of P) { f.quad([x0, y0, 0], [x1, y1, 0], [x1, y1, h], [x0, y0, h], [...cielo, pieno ? 0.1 : 0.03], [...cielo, pieno ? 0.17 : 0.05]); const o = 0.03, nx = Math.abs(x1 - x0) > 0.1 ? 1 : 0; f.quad([x0, y0, h - 0.05], [x1, y1, h - 0.05], [x1, y1, h], [x0, y0, h], [...cielo, pieno ? 0.55 : 0.28]); for (const [x, y] of [[x0, y0], [x1, y1]]) f.quad([x - o * nx, y - o * (1 - nx), 0], [x + o * nx, y + o * (1 - nx), 0], [x + o * nx, y + o * (1 - nx), h], [x - o * nx, y - o * (1 - nx), h], [...cielo, 0.42]); } lati.push({ dir, f }); };
    vetro([[0, 0, 5, 0, Z, 1], [5, 0, 10, 0, Z, 1]], [0, -1]); vetro([[0, 20, 5, 20, Z, 1], [5, 20, 10, 20, Z, 1]], [0, 1]); for (const [x, d] of [[0, -1], [10, 1]]) vetro([[x, 0, x, 4, Z, 1], [x, 4, x, 8.6, 1.7, 0], [x, 11.4, x, 16, 1.7, 0], [x, 16, x, 20, Z, 1]], [d, 0]);
    fatto.terra = metti(terra); fatto.rete = metti(rete); fatto.lati = lati.map((l) => ({ dir: l.dir, ...metti(l.f) }));
    const g1 = [], g2 = [], ix = []; for (let j = 0; j <= N; j++) for (let i = 0; i <= N; i++) { const x = (i * 10) / N, d = (j * 10) / N; g1.push(x, 10 - d); g2.push(10 - x, 10 + d); } for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    fatto.g = [buf(new Float32Array(g1)), buf(new Float32Array(g2))]; fatto.ix = buf(new Uint16Array(ix), gl.ELEMENT_ARRAY_BUFFER); fatto.nix = ix.length; fatto.uC = Object.fromEntries(["M", "k", "alto", "r0", "r1", "r2", "r3"].map((n) => [n, fatto.monte.u(n)]));
    for (const m of monti) { m.b0 = buf(m.h0); m.b1 = buf(m.h1); } fissi(); mobile = null;
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthFunc(gl.LEQUAL);
  }
  // ---- quello che cambia: le colline (la mia meta' e la loro), i blocchi, le pedine e gli spilli dei colpi ----
  const piatta = collina(null), monti = [0, 1].map(() => ({ h0: piatta, h1: piatta, tinta: "lime" })); let spilli = null, pin = null;
  function fissi() { if (pin) { gl.deleteBuffer(pin.b); pin = null; } if (spilli) { const f = forma(); for (const s of spilli) spillo(f, s); pin = metti(f); } }
  function muovi() { // blocchi, ombre delle pedine e linee: pochi triangoli, si rifanno solo mentre crescono
    const f = forma(), q = (a, b) => a + (b - a) * k; for (const l of cose.linee) riga(f, ...l.p, l.w || 0.07, l.c || [1, 0.98, 0.94, 0.9], 0.03); for (const s of segni) if (s.ombra) tondo(f, q(s.a[0], s.p[0]), q(s.a[1], s.p[1]), 0.62, [0, 0, 0, 0.34]); for (const b of cose.blocchi) { const h = Math.max(0.06, q(b.h0 || 0, b.h)); blocco(f, b.x0, b.y0, b.x1, b.y1, h, b.rgb); }
    if (mobile) gl.deleteBuffer(mobile.b); mobile = f.v.length ? metti(f) : null;
  }
  const adesso = (m) => { const o = new Float32Array(m.h0.length); for (let i = 0; i < o.length; i++) o[i] = m.h0[i] + (m.h1[i] - m.h0[i]) * k; return o; };
  // scena: { mia, loro: griglie di 100 caselle, colpi, blocchi: [{x0,y0,x1,y1,h,c}], linee, segni: [{id, html, p:[x,y,z], ombra, classe}] }
  function mostra({ mia = null, loro = null, tinta = "lime", tintaLoro = "terra", colpi = null, blocchi = [], linee = [], etichette = [] } = {}) {
    [mia, loro].forEach((g, i) => { const m = monti[i], h0 = adesso(m); m.h0 = h0; m.h1 = g ? collina(g) : piatta; m.tinta = i ? tintaLoro : tinta; if (m.b0) { gl.deleteBuffer(m.b0); gl.deleteBuffer(m.b1); } m.b0 = buf(m.h0); m.b1 = buf(m.h1); });
    spilli = colpi?.length ? colpi.map((c) => ({ x: c.x / 10, y: 10 - Math.min(97, c.d) / 10, z: 1.25, bene: c.bene })) : null; fissi();
    const vb = cose.blocchi, stessi = vb.length === blocchi.length; cose = { linee, blocchi: blocchi.map((b, i) => ({ ...b, rgb: hex(b.c), h0: stessi ? (vb[i].h0 || 0) + (vb[i].h - (vb[i].h0 || 0)) * k : 0 })) };
    const vecchi = segni; segni = etichette.map((s) => { const v = vecchi.find((x) => x.id === s.id); return { ...s, a: v ? v.p.map((c, i) => v.a[i] + (c - v.a[i]) * k) : s.p, el: v?.el, w: 0 }; }); for (const v of vecchi) if (!segni.some((s) => s.el === v.el)) v.el?.remove(); attacca();
    if (calmo() || !box) { k = 1; muovi(); } else { k = 0; t0 = 0; } sveglia();
  }
  function attacca() { if (!box) return; for (const s of segni) { if (!s.el) s.el = document.createElement("span"); const c = `cl3 ${s.classe || ""}`; if (s.el.className !== c) s.el.className = c; if (s.el._h !== s.html) { s.el.innerHTML = s.el._h = s.html; s.w = 0; } if (s.el.parentNode !== box) box.append(s.el); } }
  // ---- la camera: gira intorno al centro e riempie sempre lo spazio ----
  function camera() {
    const cp = Math.cos(alza), sp = Math.sin(alza), sa = Math.sin(giro), ca = Math.cos(giro), R = 30, ex = 5 + R * cp * sa, ey = 10 - R * cp * ca, ez = R * sp;
    const f = [-cp * sa, cp * ca, -sp], r = [ca, sa, 0], u = [r[1] * f[2] - 0 * f[1], 0 * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]], d = (a) => -(a[0] * ex + a[1] * ey + a[2] * ez), a = W / H, z0 = 8, z1 = 60, F = 3;
    const vista = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, d(r), d(u), -d(f), 1]), pro = new Float32Array([F / a, 0, 0, 0, 0, F, 0, 0, 0, 0, (z1 + z0) / (z0 - z1), -1, 0, 0, (2 * z1 * z0) / (z0 - z1), 0]), m = mul(pro, vista);
    let x0 = 9, x1 = -9, y0 = 9, y1 = -9; for (const x of [0, 10]) for (const y of [0, 20]) for (const z of [0, 2.6]) { const w = m[3] * x + m[7] * y + m[11] * z + m[15], X = (m[0] * x + m[4] * y + m[8] * z + m[12]) / w, Y = (m[1] * x + m[5] * y + m[9] * z + m[13]) / w; x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); }
    const s = Math.min(1.9 / (x1 - x0), 1.86 / (y1 - y0)), ox = (-(x0 + x1) / 2) * s, oy = (-(y0 + y1) / 2) * s; mat = mul(new Float32Array([s, 0, 0, 0, 0, s, 0, 0, 0, 0, 1, 0, ox, oy, 0, 1]), m); return { m: mat, dir: [cp * sa, -cp * ca] };
  }
  const punto = (x, y, z) => { const m = mat, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(((m[0] * x + m[4] * y + m[8] * z + m[12]) / w) * 0.5 + 0.5) * W, (0.5 - ((m[1] * x + m[5] * y + m[9] * z + m[13]) / w) * 0.5) * H]; };
  // dal dito al punto del campo, sul pavimento
  function aTerra(px, py) { let a = [5, 10], best = 1e9; for (let g = 0; g < 14; g++) { const [X, Y] = punto(a[0], a[1], 0), e = 0.01, [Xa, Ya] = punto(a[0] + e, a[1], 0), [Xb, Yb] = punto(a[0], a[1] + e, 0), j = [(Xa - X) / e, (Xb - X) / e, (Ya - Y) / e, (Yb - Y) / e], D = j[0] * j[3] - j[1] * j[2] || 1e-6, dx = px - X, dy = py - Y; best = Math.hypot(dx, dy); if (best < 0.3) break; a = [a[0] + (j[3] * dx - j[1] * dy) / D, a[1] + (j[0] * dy - j[2] * dx) / D]; } return best < 3 && a[0] > -0.5 && a[0] < 10.5 && a[1] > -0.5 && a[1] < 20.5 ? a : null; }
  const dove = (s) => { const p = s.p.map((c, i) => s.a[i] + (c - s.a[i]) * k); if (s.blocco != null && cose.blocchi[s.blocco]) { const b = cose.blocchi[s.blocco]; p[2] = Math.max(0.06, b.h0 + (b.h - b.h0) * k) + (s.su || 0); } return punto(...p); };
  function disegna() {
    if (perso) return; const c = camera(), piani = (b, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(0); gl.disableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 28, 0); gl.vertexAttribPointer(2, 4, gl.FLOAT, false, 28, 12); gl.drawArrays(gl.TRIANGLES, 0, n); };
    gl.viewport(0, 0, tela.width, tela.height); gl.clearColor(0, 0, 0, 0); gl.depthMask(true); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(fatto.piatto.p); gl.uniformMatrix4fv(fatto.uM, false, c.m); gl.disable(gl.DEPTH_TEST); const lati = fatto.lati.map((l) => ({ ...l, v: l.dir[0] * c.dir[0] + l.dir[1] * c.dir[1] })); piani(fatto.terra.b, fatto.terra.n); for (const l of lati) if (l.v < 0) piani(l.b, l.n);
    gl.enable(gl.DEPTH_TEST);
    for (let i = 0; i < 2; i++) { const m = monti[i]; if (m.h0 === piatta && m.h1 === piatta) continue; const u = fatto.uC, t = TINTE[m.tinta]; gl.useProgram(fatto.monte.p); gl.uniformMatrix4fv(u.M, false, c.m); gl.uniform1f(u.k, k); gl.uniform1f(u.alto, ALTO); t.forEach((x, j) => gl.uniform3fv(u["r" + j], V(x))); gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1); gl.enableVertexAttribArray(2); gl.bindBuffer(gl.ARRAY_BUFFER, fatto.g[i]); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, m.b0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ARRAY_BUFFER, m.b1); gl.vertexAttribPointer(2, 3, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, fatto.ix); gl.drawElements(gl.TRIANGLES, fatto.nix, gl.UNSIGNED_SHORT, 0); }
    gl.useProgram(fatto.piatto.p); if (pin) piani(pin.b, pin.n); if (mobile) piani(mobile.b, mobile.n); gl.depthMask(false); piani(fatto.rete.b, fatto.rete.n); for (const l of lati) if (l.v >= 0) piani(l.b, l.n); gl.depthMask(true);
    if (box) for (const s of segni) if (s.el) { let [x, y] = dove(s); const w = (s.w ||= s.el.offsetWidth / 2 + 4); if (!s.ombra) { x = Math.max(w, Math.min(W - w, x)); y = Math.max(16, Math.min(H - 16, y)); } s.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) translate(-50%,${s.ombra ? "-88%" : "-50%"})`; }
  }
  function passo(t) {
    raf = 0; if (!box || !tela.isConnected) return; const dt = prima ? Math.min(60, t - prima) : 16; let ancora = !!dito;
    if (k < 1) { if (!t0) t0 = t; const x = Math.min(1, (t - t0) / 620); k = 1 - (1 - x) ** 3; if (x >= 1) k = 1; if (cose.blocchi.length || segni.some((s) => s.ombra) || mobile) muovi(); ancora = true; }
    if (meta) { const q = 1 - Math.exp(-dt / 130); giro += (meta.giro - giro) * q; alza += (meta.alza - alza) * q; if (Math.abs(meta.giro - giro) + Math.abs(meta.alza - alza) < 0.004) { giro = meta.giro; alza = meta.alza; meta = null; } ancora = true; }
    else if (!dito && Math.abs(vel) > 0.00006) { giro += vel * dt; vel *= Math.exp(-dt / 420); ancora = true; }
    disegna();
    // telefono in affanno: si abbassa la definizione, non la fluidita'
    if (prima && ancora) { lenti = dt > 26 ? lenti + 1 : Math.max(0, lenti - 0.25); if (lenti > 7 && dpr > 1) { dpr = Math.max(1, dpr - 0.5); lenti = 0; misura(); } }
    prima = ancora ? t : 0; if (ancora) raf = requestAnimationFrame(passo);
  }
  const sveglia = () => { if (!raf && box && !document.hidden) raf = requestAnimationFrame(passo); };
  function misura() { if (!box) return; const b = box.getBoundingClientRect(); W = Math.max(1, b.width); H = Math.max(1, b.height); const w = Math.round(W * dpr), h = Math.round(H * dpr); if (tela.width !== w || tela.height !== h) { tela.width = w; tela.height = h; } sveglia(); }
  const oss = new ResizeObserver(misura); prepara();
  tela.addEventListener("webglcontextlost", (e) => { e.preventDefault(); perso = true; cancelAnimationFrame(raf); raf = 0; }); tela.addEventListener("webglcontextrestored", () => { perso = false; pin = mobile = null; prepara(); muovi(); sveglia(); });
  document.addEventListener("visibilitychange", () => { prima = 0; sveglia(); });
  // ---- si posa in un riquadro: lo stesso campo passa da una schermata all'altra ----
  function monta(b, o = {}) {
    opz = o; if (box === b) return sveglia(); stacca?.(); oss.disconnect(); box = b; dito = null; vel = 0; prima = 0; b.prepend(tela); attacca(); misura(); oss.observe(b); let mosso = 0;
    const giu = (ev) => { if (ev.target.closest("button,a,input")) return; try { b.setPointerCapture(ev.pointerId); } catch {} dito = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }; vel = 0; mosso = 0; meta = null; sveglia(); };
    const va = (ev) => { if (!dito) return; const dx = ev.clientX - dito.x, dt = Math.max(1, ev.timeStamp - dito.t), g = -dx * 0.0092; giro += g; mosso += Math.abs(dx); if (ev.pointerType === "mouse") alza = Math.max(0.28, Math.min(1.45, alza + (ev.clientY - dito.y) * 0.006)); vel = vel * 0.55 + (g / dt) * 0.45; dito = { x: ev.clientX, y: ev.clientY, t: ev.timeStamp }; if (mosso > 12) opz.suGiro?.(); };
    const su = (ev) => { if (!dito) return; const fermo = ev.timeStamp - dito.t > 90; dito = null; if (fermo || calmo()) vel = 0; if (ev.type === "pointerup" && mosso < 8 && mat) { const q = b.getBoundingClientRect(); opz.suTocco?.(aTerra(ev.clientX - q.left, ev.clientY - q.top)); } sveglia(); };
    b.addEventListener("pointerdown", giu); b.addEventListener("pointermove", va); b.addEventListener("pointerup", su); b.addEventListener("pointercancel", su);
    stacca = () => { b.removeEventListener("pointerdown", giu); b.removeEventListener("pointermove", va); b.removeEventListener("pointerup", su); b.removeEventListener("pointercancel", su); };
  }
  function smonta() { stacca?.(); stacca = null; oss.disconnect(); cancelAnimationFrame(raf); raf = 0; box = null; tela.remove(); for (const s of segni) s.el?.remove(); segni = []; cose = { blocchi: [], linee: [] }; for (const m of monti) m.h0 = m.h1 = piatta; }
  return { mostra, monta, smonta, sveglia, get giro() { return giro; }, get alza() { return alza; }, get perso() { return perso; },
    gira(g, a = alza, subito = false) { const due = Math.PI * 2; let x = g; while (x - giro > Math.PI) x -= due; while (x - giro < -Math.PI) x += due; vel = 0; if (subito || calmo() || !box) { giro = x; alza = a; meta = null; } else meta = { giro: x, alza: a }; sveglia(); },
    // un segno in piu' (quello che si legge toccando), senza rifare la scena
    segna(s) { const i = segni.findIndex((x) => x.id === s.id); if (i >= 0) { segni[i].el?.remove(); segni.splice(i, 1); } if (s.html) { segni.push({ ...s, a: s.p, w: 0 }); attacca(); } sveglia(); },
    // la stessa scena come immagine ferma, per le anteprime: { img, segni: [{ x, y in percento, html, classe }] }
    foto(scena, w, h, g = -0.62, a = 0.6) {
      const stato = [box, W, H, dpr, giro, alza, cose, segni, monti.map((m) => ({ h0: m.h0, h1: m.h1, tinta: m.tinta })), spilli, k]; box = null; W = w; H = h; dpr = Math.min(2, devicePixelRatio || 1); tela.width = Math.round(w * dpr); tela.height = Math.round(h * dpr); giro = g; alza = a; segni = []; cose = { blocchi: [], linee: [] };
      mostra(scena); k = 1; muovi(); disegna(); const img = perso ? "" : tela.toDataURL("image/webp", 0.85), fuori = segni.map((s) => { const [x, y] = dove(s); return { x: (100 * x) / w, y: (100 * y) / h, html: s.html, classe: s.classe, ombra: s.ombra }; });
      [box, W, H, dpr, giro, alza, cose, segni] = stato; stato[8].forEach((m, i) => { Object.assign(monti[i], m); gl.deleteBuffer(monti[i].b0); gl.deleteBuffer(monti[i].b1); monti[i].b0 = buf(m.h0); monti[i].b1 = buf(m.h1); }); spilli = stato[9]; k = stato[10]; fissi(); muovi(); if (box) misura(); return { img, segni: fuori };
    },
    prova(n = 200) { const t = performance.now(); for (let i = 0; i < n; i++) { giro += 0.03; disegna(); } return (performance.now() - t) / n; } };
}
let uno; // undefined = mai provato, null = questo telefono non ce la fa
export function campo() { if (uno === undefined) { try { uno = crea(); } catch (x) { console.error(x); uno = null; } } return uno; }
