// L'atelier: gli attrezzi con cui si disegnano le skin ricche. Ogni forma ha contorno nero, ombra netta in basso a destra e filo di luce in alto a sinistra.
// Le coordinate sono quelle del personaggio (798 x 1328): testa con centro 399 411 e raggio 220, busto 282-520 x 560-795, corti fino a 955, scarpe 1060-1280, mani a 175 e 623.
export const N = "#141010";
let n = 0; const q = (x) => Math.round(x * 10) / 10, FUORI = "M-999-999H1999V1999H-999Z";
// una forma piena: d = disegno, c = colore, dentro = decori ritagliati nella forma
export function G(d, c, dentro = "", { w = 8, om = 0.2, lu = 0.32, dx = 15, dy = 13 } = {}) {
  const i = `at${++n}`; return `<clipPath id="${i}"><path d="${d}"/></clipPath><path d="${d}" fill="${c}"/><g clip-path="url(#${i})">${dentro}${om ? `<path d="${FUORI}${d}" transform="translate(${-dx} ${-dy})" fill-rule="evenodd" fill-opacity="${om}"/>` : ""}${lu ? `<path d="${FUORI}${d}" transform="translate(${q(dx * 0.5)} ${q(dy * 0.5)})" fill-rule="evenodd" fill="#fff" fill-opacity="${lu}"/>` : ""}</g><path d="${d}" fill="none" stroke="${N}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
}
export const g = (d, c, x = "", o = {}) => G(d, c, x, { w: 6, dx: 7, dy: 6, ...o }); // pezzo piccolo
// contorni pronti
export const cer = (x, y, r, s = r) => `M${q(x - r)} ${y}A${r} ${s} 0 1 1 ${q(x + r)} ${y}A${r} ${s} 0 1 1 ${q(x - r)} ${y}Z`;
export const ret = (x, y, w, h, r = 0) => { r = Math.min(r, w / 2, h / 2); return `M${x + r} ${y}H${x + w - r}Q${x + w} ${y} ${x + w} ${y + r}V${y + h - r}Q${x + w} ${y + h} ${x + w - r} ${y + h}H${x + r}Q${x} ${y + h} ${x} ${y + h - r}V${y + r}Q${x} ${y} ${x + r} ${y}Z`; };
export const pol = (...p) => `M${p.map(([x, y]) => `${q(x)} ${q(y)}`).join("L")}Z`;
export const ste = (x, y, r, k = 0.45, p = 5, a0 = -90) => pol(...Array.from({ length: p * 2 }, (_, i) => { const a = ((a0 + (i * 180) / p) * Math.PI) / 180, s = i % 2 ? r * k : r; return [x + s * Math.cos(a), y + s * Math.sin(a)]; }));
export const cuo = (x, y, r) => `M${x} ${q(y + r)}C${q(x - r * 1.5)} ${q(y - r * 0.1)} ${q(x - r * 0.8)} ${q(y - r * 1.2)} ${x} ${q(y - r * 0.35)}C${q(x + r * 0.8)} ${q(y - r * 1.2)} ${q(x + r * 1.5)} ${q(y - r * 0.1)} ${x} ${q(y + r)}Z`;
export const goc = (x, y, r) => `M${x} ${q(y - r * 1.5)}C${q(x + r * 0.5)} ${q(y - r * 0.5)} ${q(x + r)} ${q(y - r * 0.2)} ${q(x + r)} ${q(y + r * 0.2)}A${r} ${r} 0 1 1 ${q(x - r)} ${q(y + r * 0.2)}C${q(x - r)} ${q(y - r * 0.2)} ${q(x - r * 0.5)} ${q(y - r * 0.5)} ${x} ${q(y - r * 1.5)}Z`;
export const sae = (x, y, h) => pol([x + h * 0.12, y - h / 2], [x - h * 0.32, y + h * 0.08], [x - h * 0.03, y + h * 0.08], [x - h * 0.14, y + h / 2], [x + h * 0.32, y - h * 0.1], [x + h * 0.04, y - h * 0.1]);
export const lun = (x, y, r) => `M${q(x + r * 0.35)} ${q(y - r)}A${r} ${r} 0 1 0 ${q(x + r * 0.95)} ${q(y + r * 0.35)}A${q(r * 0.8)} ${q(r * 0.8)} 0 0 1 ${q(x + r * 0.35)} ${q(y - r)}Z`;
// linee
export const t = (d, c = N, w = 6, x = "") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${x}/>`;
export const filo = (d, c, w = 8, k = 6) => t(d, N, w + k * 2) + t(d, c, w);
export const cuci = (d, c = "#fff", w = 4) => t(d, c, w, `stroke-dasharray="11 9" stroke-opacity=".85"`);
export const p = (d, c, o = 1) => `<path d="${d}" fill="${c}"${o < 1 ? ` fill-opacity="${o}"` : ""}/>`;
// piccoli oggetti
export const punti = (l, c, r = 7) => l.map(([x, y, s = r]) => p(cer(x, y, s), c)).join("");
export const pois = (x0, y0, x1, y1, passo, c, r) => { const l = []; let k = 0; for (let y = y0; y <= y1; y += passo * 0.8, k++) for (let x = x0 + (k % 2) * passo * 0.5; x <= x1; x += passo) l.push([q(x), q(y)]); return punti(l, c, r); };
export const bot = (x, y, c, r = 10) => g(cer(x, y, r), c, "", { w: 5, dx: 4, dy: 4 }) + punti([[x - 3, y - 1], [x + 3, y - 1]], N, 1.8);
export const gem = (x, y, r, c) => g(pol([x - r, y - r * 0.2], [x - r * 0.5, y - r * 0.9], [x + r * 0.5, y - r * 0.9], [x + r, y - r * 0.2], [x, y + r]), c, p(pol([x - r, y - r * 0.2], [x, y + r], [x - r * 0.3, y - r * 0.2]), "#fff", 0.45), { w: 5, lu: 0, dx: 4, dy: 4 });
export const per = (x, y, r = 9, c = "#fff6e6") => g(cer(x, y, r), c, p(cer(x - r * 0.35, y - r * 0.35, r * 0.28), "#fff"), { w: 4.5, dx: 4, dy: 4, lu: 0 });
export const fio = (x, y, r, c, c2 = "#ffd23c", k = 5) => Array.from({ length: k }, (_, i) => { const a = ((i * 360) / k - 90) * (Math.PI / 180); return g(cer(q(x + r * 0.62 * Math.cos(a)), q(y + r * 0.62 * Math.sin(a)), q(r * 0.46)), c, "", { w: 5, dx: 3, dy: 3 }); }).join("") + g(cer(x, y, q(r * 0.36)), c2, "", { w: 4.5, dx: 3, dy: 3, lu: 0 });
export const fog = (x, y, l, a, c) => `<g transform="translate(${x} ${y}) rotate(${a})">${g(`M0 0Q${q(l * 0.32)} ${q(-l * 0.5)} 0 ${-l}Q${q(-l * 0.32)} ${q(-l * 0.5)} 0 0Z`, c, t(`M0 0V${q(-l * 0.75)}`, "#0005", 4), { w: 5 })}</g>`;
export const fibbia = (x, y, w, h, c = "#ffd23c") => g(ret(x - w / 2, y - h / 2, w, h, 6), c, p(ret(x - w / 2 + 9, y - h / 2 + 9, w - 18, h - 18, 3), N), { w: 5, dx: 4, dy: 4 });
// luccichio a quattro punte
export const luce = (x, y, r, c = "#fff") => p(ste(x, y, r, 0.28, 4), c);
// bordi: pelo a batuffoli lungo una linea spezzata, balza a onde, frange
const lungo = (P, passo) => { const o = []; for (let i = 1; i < P.length; i++) { const [a, b] = [P[i - 1], P[i]], l = Math.hypot(b[0] - a[0], b[1] - a[1]), k = Math.max(1, Math.round(l / passo)); for (let j = i === 1 ? 0 : 1; j <= k; j++) o.push([q(a[0] + ((b[0] - a[0]) * j) / k), q(a[1] + ((b[1] - a[1]) * j) / k)]); } return o; };
export const arco = (x0, y0, x1, y1, h, k = 8) => Array.from({ length: k + 1 }, (_, i) => { const u = i / k; return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u + h * 4 * u * (1 - u)]; });
export function pelo(P, c, r = 17, o = "#0002") { const l = lungo(P, r * 1.05), s = (i) => r * (i % 2 ? 0.86 : 1); return l.map(([x, y], i) => p(cer(x, y, q(s(i) + 6)), N)).join("") + l.map(([x, y], i) => p(cer(x, y, q(s(i))), c)).join("") + l.map(([x, y], i) => p(cer(q(x + 3), q(y + r * 0.42), q(s(i) * 0.5)), o)).join("") + l.filter((_, i) => i % 2 === 0).map(([x, y]) => p(cer(q(x - r * 0.3), q(y - r * 0.35), q(r * 0.26)), "#fff", 0.75)).join(""); }
export const balza = (x0, x1, y, h, k, c, sag = 0) => { const s = (x1 - x0) / k, yy = (u) => y + h + sag * 4 * u * (1 - u); let d = `M${x0} ${y}`; for (let i = 1; i <= 8; i++) { const u = i / 8; d += `L${q(x0 + (x1 - x0) * u)} ${q(y + sag * 4 * u * (1 - u))}`; } d += `L${x1} ${q(yy(1))}`; for (let i = k; i > 0; i--) d += `Q${q(x0 + s * (i - 0.5))} ${q(yy((i - 0.5) / k) + h * 0.42)} ${q(x0 + s * (i - 1))} ${q(yy((i - 1) / k))}`; return G(d + "Z", c, Array.from({ length: k - 1 }, (_, i) => t(`M${q(x0 + s * (i + 1))} ${q(yy((i + 1) / k))}V${q(y + h * 0.35 + sag * 0.6)}`, "#0003", 5)).join(""), { w: 7, dx: 6, dy: 8 }); };
export const frange = (x0, x1, y, h, k, c) => Array.from({ length: k }, (_, i) => { const s = (x1 - x0) / k, x = x0 + s * i; return g(`M${q(x)} ${y}H${q(x + s)}V${q(y + h - 6)}Q${q(x + s / 2)} ${q(y + h + 6)} ${q(x)} ${q(y + h - 6)}Z`, c, "", { w: 5, dx: 4, dy: 4 }); }).join("");
// ripetere e specchiare
export const spec = (s) => `${s}<g transform="translate(798 0) scale(-1 1)">${s}</g>`; // a sinistra e a destra del personaggio
export const spe0 = (s) => `${s}<g transform="scale(-1 1)">${s}</g>`; // attorno allo zero, per le pale
export const gira = (s, a, x, y) => `<g transform="rotate(${a} ${x} ${y})">${s}</g>`;
export const metti = (s, x, y, k = 1, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${k})">${s}</g>`;
export const tondi = (k, f) => Array.from({ length: k }, (_, i) => f((i * 360) / k, i)).join("");

// ---------- le parti del corpo ----------
export const PANCIA = "M278 640V776Q284 796 312 798H488Q514 796 520 776V640Z", COLLO = "M250 566Q399 650 548 566L560 578Q540 660 399 668Q258 660 238 578Z";
export const MANICA = "M238 575L178 705L262 728Q270 690 280 672L290 575Z"; // sinistra
export const CORTI = "M285 797H514L526 935Q522 954 470 957Q418 958 412 948L399 914L386 948Q380 958 328 957Q276 954 273 935Z";
export const corti = (c, x = "", fine_ = "") => G(CORTI, c, `${x}${t("M399 800V914", "#0004", 6)}${t("M330 957Q322 900 338 870M468 957Q476 900 460 870", "#0003", 6)}`) + fine_;
export const lunghi = (c, x = "", y = 1092) => G(`M285 797H514L516 ${y}Q460 ${y + 16} 412 ${y}L404 930H394L386 ${y}Q338 ${y + 16} 282 ${y}Z`, c, `${x}${t("M399 800V930M332 860Q344 960 336 1060M466 860Q454 960 462 1060", "#0003", 6)}`);
export const zuava = (c, x = "") => G("M285 797H514Q556 960 520 1030Q466 1052 416 1030L404 930H394L382 1030Q332 1052 278 1030Q242 960 285 797Z", c, `${x}${t("M399 800V930M318 850Q296 950 320 1030M480 850Q502 950 478 1030M352 860Q348 950 360 1030M446 860Q450 950 438 1030", "#0003", 6)}`);
export const gonna = (c, x = "", y = 966, a = 236) => G(`M288 797H510L${798 - a} ${y}Q399 ${y + 42} ${a} ${y}Z`, c, `${x}${t(`M330 800L${a + 64} ${y + 18}M399 800V${y + 28}M468 800L${734 - a} ${y + 18}`, "#0003", 7)}`);
export const cintura = (c, y = 786, h = 30, x = "") => G(`M279 ${y}Q399 ${y + 16} 519 ${y}V${y + h}Q399 ${y + h + 16} 279 ${y + h}Z`, c, x, { w: 7, dx: 6, dy: 6 });
export const calza = (c, x = "", y = 965) => G(`M302 ${y}H378V1146H300Z`, c, x, { w: 7, dx: 9, dy: 4 }); // gamba sinistra
export const calzaR = (c, c2, y = 965) => calza(c, Array.from({ length: 4 }, (_, i) => p(ret(290, y + 14 + i * 32, 100, 15), c2)).join(""), y);
// scarpe: sempre la sinistra, poi si specchia
export const suola = (c, y = 1236, h = 44) => G(ret(274, y, 124, h, 15), c, "", { w: 7, dx: 6, dy: 8 });
export const stivale = (c, x = "", { y = 1046, s = "#3a2a20", sv = "" } = {}) => G(`M286 ${y}H388L392 1170Q398 1204 396 1242H278Q276 1204 290 1170Z`, c, `${x}${t("M284 1198Q338 1170 392 1198", "#0004", 6)}`) + suola(s) + (sv ? G(`M276 ${y - 6}Q338 ${y - 20} 398 ${y - 6}L394 ${y + 34}Q338 ${y + 20} 282 ${y + 34}Z`, sv, "", { w: 7, dx: 6, dy: 8 }) : "");
export const bassa = (c, x = "", s = "#ffffff") => G("M292 1130Q338 1112 386 1130Q392 1172 396 1186Q400 1214 398 1246H276Q274 1206 288 1184Z", c, `${x}${t("M282 1206Q338 1176 392 1206", "#0004", 6)}`) + suola(s, 1240, 40);
export const zampa = (c, u = "#fff4e0") => G("M294 1090H384Q412 1180 410 1246Q396 1286 338 1284Q280 1286 264 1246Q264 1180 294 1090Z", c, "") + [292, 338, 384].map((x) => g(`M${x - 15} 1262Q${x} 1222 ${x + 15} 1262Q${x} 1280 ${x - 15} 1262Z`, u, "", { w: 5, dx: 4, dy: 3 })).join("");
// mantello dietro: c fuori, c2 fodera
export const mantello = (c, c2, x = "", y = 1150, a = 118) => G(`M262 570Q399 520 536 570Q${798 - a - 20} 800 ${798 - a} ${y}Q${q(640 - a * 0.3)} ${y + 40} 560 ${y + 6}Q480 ${y + 50} 399 ${y + 10}Q318 ${y + 50} 238 ${y + 6}Q${q(158 + a * 0.3)} ${y + 40} ${a} ${y}Q${a + 20} 800 262 570Z`, c2, `${x}${t(`M300 600Q230 860 238 ${y}M399 600V${y}M498 600Q568 860 560 ${y}`, "#0003", 9)}${t(`M262 570Q${a + 20} 800 ${a} ${y}M536 570Q${778 - a} 800 ${798 - a} ${y}`, c, 44)}`);
export const colletto = (c, x = "") => G("M246 574Q399 664 552 574L574 616Q399 716 224 616Z", c, x, { w: 7, dx: 6, dy: 8 });
export const polso = (c, x = "", h = 44) => G(`M150 ${896 - h}Q182 ${890 - h} 210 ${902 - h}L202 902Q176 890 142 896Z`, c, x, { w: 7, dx: 6, dy: 5 }); // sinistro
// i fori della pala
export const fori = (c = N, y = -104, r = 4.6) => { let s = ""; for (let a = 0; a < 5; a++) for (let b = -2; b <= 2; b++) if (Math.abs(b) + Math.abs(a - 2) < 4) s += p(cer(b * 17, y - 34 + a * 17, r), c, 0.75); return s; };
export const manico = (c = "#2a2d36", c2 = "#fff") => g("M-11-12h22v62q-11 8-22 0z", c, t("M-14 4L14 14M-14 20L14 30M-14 36L14 46", c2, 4), { w: 6, dx: 5, dy: 3 });
export const PALE = { tonda: "M0-184c46 0 72 34 72 74 0 44-30 70-52 86l-6 18h-28l-6-18c-22-16-52-42-52-86 0-40 26-74 72-74z", goccia: "M0-196c50 0 74 36 70 80-4 40-30 66-50 88l-6 22h-28l-6-22c-20-22-46-48-50-88-4-44 20-80 70-80z", diamante: "M0-200c54 0 82 28 78 68-4 38-36 72-58 104l-6 22h-28l-6-22c-22-32-54-66-58-104-4-40 24-68 78-68z" };
export const racchetta = (f, c, x = "", { m = "#2a2d36", m2 = "#fff", buchi = true, y = -112, sopra = "" } = {}) => manico(m, m2) + G(PALE[f] || f, c, x, { w: 6, dx: 9, dy: -7 }) + (buchi ? fori(N, y) : "") + sopra;
