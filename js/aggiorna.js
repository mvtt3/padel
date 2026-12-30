// L'app installata porta le pagine con se', cosi' si apre anche senza rete. Quando sul sito c'e' una
// versione nuova la scarica tutta, e solo quando e' completa la mette al posto di quella vecchia.
import { guscio, chiedi } from "./telefono.js";
import { casa, conServer } from "./store.js";

const meta = (n) => Number(document.querySelector(`meta[name="${n}"]`)?.content || 0);
const prendi = async (f) => { const r = await chiedi("CapacitorHttp", "request", { url: `${casa}${f}?t=${Date.now()}`, method: "GET", responseType: "text", connectTimeout: 15000, readTimeout: 60000 }); if (r.status !== 200) throw new Error(`${f} ${r.status}`); return typeof r.data === "string" ? JSON.parse(r.data) : r.data; };
export const NUOVA = { apk: false };

// `fermo()` dice se adesso si puo' ricaricare la pagina senza disturbare
export async function aggiorna(fermo) {
  if (!guscio) return sulSito(fermo);
  const mia = meta("versione"), v = await prendi("versione.json");
  if (v.guscio > meta("guscio")) { NUOVA.apk = true; return "apk"; }
  if (!(v.versione > mia)) return "uguale";
  const x = await prendi("aggiornamento.json"), dir = `web-${x.versione}`;
  if (!(x.versione > mia) || !x.file["index.html"] || Object.keys(x.file).length !== x.quanti) throw new Error("aggiornamento incompleto");
  for (const [path, t] of Object.entries(x.file)) await chiedi("Filesystem", "writeFile", { path: `${dir}/${path}`, directory: "DATA", recursive: true, ...(x.binari.includes(path) ? { data: t } : { data: t, encoding: "utf8" }) });
  const { uri } = await chiedi("Filesystem", "getUri", { path: dir, directory: "DATA" });
  await new Promise((ok) => { const prova = () => { if (!fermo()) return false; ok(); return true; }; if (!prova()) { const i = setInterval(() => prova() && clearInterval(i), 1500); document.addEventListener("visibilitychange", () => { if (document.hidden && prova()) clearInterval(i); }); } });
  // Prima si segna, poi si ricarica: cosi' vale anche alla prossima apertura
  chiedi("WebView", "setServerBasePath", { path: decodeURIComponent(uri.replace(/^file:\/\//, "")) }).catch(() => {});
  return "fatto";
}
// Sul sito, e nell'icona messa sulla schermata Home dell'iPhone, basta ricaricare. Una volta sola per versione
async function sulSito(fermo) {
  if (!conServer || !meta("versione")) return "web";
  const v = await (await fetch(`${casa}versione.json?t=${Date.now()}`, { cache: "no-store" })).json(), k = "padel-ricaricata";
  if (!(v.versione > meta("versione")) || sessionStorage.getItem(k) === String(v.versione) || !fermo()) return "uguale";
  sessionStorage.setItem(k, v.versione); location.reload(); return "fatto";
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
