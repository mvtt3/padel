// L'app installata porta le pagine con se', cosi' si apre anche senza rete. Quando sul sito c'e' una
// versione nuova la scarica tutta, e solo quando e' completa la mette al posto di quella vecchia.
import { guscio, chiedi } from "./telefono.js";
import { casa, conServer } from "./store.js";
import { NOVITA } from "./novita.js";

const meta = (n) => Number(document.querySelector(`meta[name="${n}"]`)?.content || 0);
const prendi = async (f) => { const r = await chiedi("CapacitorHttp", "request", { url: `${casa}${f}?t=${Date.now()}`, method: "GET", responseType: "text", connectTimeout: 15000, readTimeout: 60000 }); if (r.status !== 200) throw new Error(`${f} ${r.status}`); return typeof r.data === "string" ? JSON.parse(r.data) : r.data; };
// apk = serve l'app nuova (dal sito, un domani dallo store). pagine = la versione nuova e' pronta e aspetta un momento tranquillo. subito() la mette adesso
export const NUOVA = { apk: false, pagine: null, novita: null, subito: null };
const VISTE = "padel-novita", ricorda = { leggi: () => { try { return localStorage.getItem(VISTE); } catch { return "-"; } }, scrivi: (x) => { try { localStorage.setItem(VISTE, x); } catch {} } };
// Le novita' si mostrano una volta a chi l'app la usava gia'. Chi entra oggi per la prima volta non ha niente di "nuovo" da leggere
export const daRaccontare = () => ricorda.leggi() !== NOVITA.id;
export const raccontate = () => ricorda.scrivi(NOVITA.id);

// `fermo()` dice se adesso si puo' ricaricare la pagina senza disturbare
// avvisa() = c'e' qualcosa da far vedere nella home
export async function aggiorna(fermo, avvisa = () => {}) {
  if (!guscio) return sulSito(fermo, avvisa);
  const mia = meta("versione"), v = await prendi("versione.json");
  if (v.guscio > meta("guscio")) { NUOVA.apk = true; NUOVA.novita = v.novita || null; avvisa(); return "apk"; }
  if (!(v.versione > mia)) return "uguale";
  const x = await prendi("aggiornamento.json"), dir = `web-${x.versione}`;
  if (!(x.versione > mia) || !x.file["index.html"] || Object.keys(x.file).length !== x.quanti) throw new Error("aggiornamento incompleto");
  for (const [path, t] of Object.entries(x.file)) await chiedi("Filesystem", "writeFile", { path: `${dir}/${path}`, directory: "DATA", recursive: true, ...(x.binari.includes(path) ? { data: t } : { data: t, encoding: "utf8" }) });
  const { uri } = await chiedi("Filesystem", "getUri", { path: dir, directory: "DATA" });
  await new Promise((ok) => { const prova = () => { if (!fermo()) return false; ok(); return true; }; NUOVA.subito = ok; if (!prova()) { const i = setInterval(() => prova() && clearInterval(i), 1500); document.addEventListener("visibilitychange", () => { if (document.hidden && prova()) clearInterval(i); }); NUOVA.pagine = v; NUOVA.novita = v.novita || null; avvisa(); } });
  // Prima si segna, poi si ricarica: cosi' vale anche alla prossima apertura
  chiedi("WebView", "setServerBasePath", { path: decodeURIComponent(uri.replace(/^file:\/\//, "")) }).catch(() => {});
  return "fatto";
}
// Sul sito, e nell'icona messa sulla schermata Home dell'iPhone, basta ricaricare. Una volta sola per versione
async function sulSito(fermo, avvisa) {
  if (!conServer || !meta("versione")) return "web";
  const v = await (await fetch(`${casa}versione.json?t=${Date.now()}`, { cache: "no-store" })).json(), k = "padel-ricaricata";
  if (!(v.versione > meta("versione")) || sessionStorage.getItem(k) === String(v.versione)) return "uguale";
  const vai = () => { sessionStorage.setItem(k, v.versione); location.reload(); };
  if (!fermo()) { NUOVA.pagine = v; NUOVA.novita = v.novita || null; NUOVA.subito = vai; avvisa(); return "pronta"; }
  vai(); return "fatto";
}
// Appena la versione nuova e' partita la si rende definitiva e si toglie quella di prima
export async function conferma() {
  if (!guscio) return;
  const { path = "" } = await chiedi("WebView", "getServerBasePath").catch(() => ({}));
  if (!path.startsWith("/")) return;
  await chiedi("WebView", "persistServerBasePath").catch(() => {});
  const mia = `web-${meta("versione")}`, d = await chiedi("Filesystem", "readdir", { path: "", directory: "DATA" }).catch(() => ({ files: [] }));
  for (const f of d.files || []) { const n = f.name || f; if (/^web-\d+$/.test(n) && n !== mia) await chiedi("Filesystem", "rmdir", { path: n, directory: "DATA", recursive: true }).catch(() => {}); }
}
