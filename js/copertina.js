// L'immagine della prima schermata: un telefono che guarda il campo, segue la pallina e chi gioca, e ne tira fuori i numeri. Tutto disegnato, cosi' pesa niente e resta nitido
import { proietta } from "./campo.js";
import { personaggio } from "./skin.js";
const CAM = { f: 0.95, x: 5, y: -6.4, z: 6.6, giu: 0.395, gira: 0, storto: 0 }, W = 304, H = 171, X = 28, Y = 34;
const P = (x, y, z = 0) => { const p = proietta(CAM, x, y, z, W, H); return [+(p[0] + X).toFixed(1), +(p[1] + Y).toFixed(1)]; };
const linea = (l) => `M${l.map((p) => P(...p).join(" ")).join("L")}`, area = (l, c, o = 1) => `<path d="${linea(l)}Z" fill="${c}"${o < 1 ? ` opacity="${o}"` : ""}/>`;
// chi e' in campo: dove sta e che skin ha
const CHI = [
  { x: 2.5, y: 13.6, skin: { testa: "t-arancio", maglia: "m-nera", capo: "k-cappello" } }, { x: 7.3, y: 13, skin: { testa: "t-ghiaccio", maglia: "m-nera" } },
  { x: 7.5, y: 5.4, skin: { maglia: "m-verde", capo: "k-fascia" }, tu: true }, { x: 2.6, y: 4.6, skin: { testa: "t-rosa", maglia: "m-verde" } },
];
function giocatore(g) {
  const [x, y] = P(g.x, g.y), h = (y - P(g.x, g.y, 1)[1]) * (g.y > 10 ? 3.5 : 3), w = h * 0.84, a = h * 0.17, l = x - w * 0.36, r = x + w * 0.36, s = y - h * 0.99, q = y + 2;
  const angoli = `M${l} ${s + a}V${s}H${l + a}M${r - a} ${s}H${r}V${s + a}M${r} ${q - a}V${q}H${r - a}M${l + a} ${q}H${l}V${q - a}`;
  return `<ellipse cx="${x}" cy="${y}" rx="${w * 0.34}" ry="${w * 0.1}" fill="#0006"/>${personaggio(g.skin).replace(/^<svg class="[^"]*"/, `<svg x="${x - w / 2}" y="${y - h * 0.985}" width="${w}" height="${h}"`)}<path d="${angoli}" fill="none" stroke="${g.tu ? "#c6e01e" : "#ffffffb8"}" stroke-width="${g.tu ? 2.4 : 1.6}" stroke-linecap="round" stroke-linejoin="round"/>${g.tu ? `<g transform="translate(${x} ${s - 9})"><rect x="-13" y="-8" width="26" height="15" rx="7.500" fill="#c6e01e" stroke="#1d1a16" stroke-width="1.200"/><text y="3.400" text-anchor="middle" font-size="10.500" font-weight="800" fill="#1d1a16">Tu</text></g>` : ""}`;
}
// un numero che esce dal telefono
const numero = (x, y, w, gira, sopra, sotto, disegno) => `<g transform="translate(${x} ${y}) rotate(${gira})"><rect y="3.500" width="${w}" height="46" rx="15" fill="#0000004d"/><rect width="${w}" height="46" rx="15" fill="#fffaf0"/>${disegno}<text x="43" y="21.500" font-size="17" font-weight="800" letter-spacing="-.4" fill="#1d1a16">${sopra}</text><text x="43" y="36" font-size="11.500" font-weight="600" fill="#1d1a16a8">${sotto}</text></g>`;
const tondo = (c, d) => `<rect x="8" y="8" width="30" height="30" rx="10" fill="${c}"/>${d}`;
export function copertina() {
  const A = P(6.3, 5.4, 2.2), B = P(4.4, 14.4, 0.2), M = P(5.3, 9.5, 5.6), volo = `M${A[0]} ${A[1]}Q${M[0]} ${M[1]} ${B[0]} ${B[1]}`;
  return `<svg class="cop" viewBox="0 0 360 256" font-family="inherit" aria-hidden="true"><defs><clipPath id="cop-s"><rect x="${X}" y="${Y}" width="${W}" height="${H}" rx="17"/></clipPath><radialGradient id="cop-l"><stop offset="0" stop-color="#c6e01e" stop-opacity=".5"/><stop offset="1" stop-color="#c6e01e" stop-opacity="0"/></radialGradient><linearGradient id="cop-c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1f48bd"/><stop offset="1" stop-color="#3469f0"/></linearGradient></defs>
  <ellipse cx="180" cy="128" rx="190" ry="128" fill="url(#cop-l)"/>
  <g transform="rotate(-3 180 120)"><rect x="${X - 13}" y="${Y - 9}" width="${W + 26}" height="${H + 23}" rx="27" fill="#0000005c"/><rect x="${X - 13}" y="${Y - 12}" width="${W + 26}" height="${H + 24}" rx="27" fill="#0d0b09" stroke="#5b534a" stroke-width="2.500"/><circle cx="${X - 6.2}" cy="${Y + H / 2}" r="2.300" fill="#3a342d"/>
  <g clip-path="url(#cop-s)"><path d="M${X} ${Y}h${W}v${H}h-${W}z" fill="#141a2a"/>${area([[0, 20], [10, 20], [10, 20, 3], [0, 20, 3]], "#2a3858")}${[0, 10].map((x) => area([[x, 0], [x, 20], [x, 20, 3], [x, 0, 3]], "#212d49")).join("")}<path d="${linea([[3.33, 20], [3.33, 20, 3]])}${linea([[6.66, 20], [6.66, 20, 3]])}${linea([[0, 20, 3], [10, 20, 3]])}${linea([[0, 16], [0, 16, 3]])}${linea([[10, 16], [10, 16, 3]])}" stroke="#ffffff38" stroke-width="1.200" fill="none"/>
  ${area([[0, 0], [10, 0], [10, 20], [0, 20]], "url(#cop-c)")}<path d="${linea([[0, 3.05], [10, 3.05]])}${linea([[0, 16.95], [10, 16.95]])}${linea([[5, 3.05], [5, 16.95]])}${linea([[0, 0], [0, 20], [10, 20], [10, 0]])}" stroke="#ffffffc4" stroke-width="1.700" fill="none"/>
  ${CHI.slice(0, 2).map(giocatore).join("")}${area([[0, 10], [10, 10], [10, 10, 0.95], [0, 10, 0.95]], "#0b1222", 0.55)}<path d="${linea([[0, 10, 0.95], [10, 10, 0.95]])}" stroke="#fff" stroke-width="2.200"/>${CHI.slice(2).map(giocatore).join("")}
  <path d="${volo}" fill="none" stroke="#c6e01e" stroke-width="2.600" stroke-linecap="round" stroke-dasharray=".1 7"/><circle r="5" fill="#dff23a" stroke="#1d1a16" stroke-width="1.300"><animateMotion dur="1.900s" repeatCount="indefinite" path="${volo}" keyPoints="0;1;1" keyTimes="0;.7;1" calcMode="linear"/></circle></g></g>
  ${numero(4, 184, 118, -5, "6-4 6-3", "Risultato", tondo("#c6e01e", '<path d="M16 15h14M16 23h14M16 31h8" stroke="#1d1a16" stroke-width="2.600" stroke-linecap="round"/>'))}${numero(262, 4, 88, 5, "8,2", "Voto", tondo("#ffc531", '<path d="M23 13.500l2.900 6 6.600.900-4.800 4.600 1.200 6.500-5.900-3.100-5.900 3.100 1.200-6.500-4.800-4.600 6.600-.900z" fill="#1d1a16"/>'))}${numero(236, 190, 112, 4, "61%", "A rete", tondo("#ffd9c7", '<path d="M13 30h20M13 30V16h20v14M18 16v14M23 16v14M28 16v14M13 23h20" stroke="#c2410c" stroke-width="2" stroke-linecap="round" fill="none"/>'))}</svg>`;
}
