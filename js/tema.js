// Chiaro di suo. Chi vuole sceglie scuro, o come il telefono
export const TEMI = [{ id: "chiaro", nome: "Chiaro" }, { id: "scuro", nome: "Scuro" }, { id: "auto", nome: "Come il telefono" }];
const notte = matchMedia("(prefers-color-scheme:dark)");
export const tema = () => { try { return localStorage.getItem("padel-tema") || "chiaro"; } catch { return "chiaro"; } };
export const buio = () => tema() === "scuro" || (tema() === "auto" && notte.matches);
export function applica() { const b = buio(); if (b) document.documentElement.dataset.theme = "dark"; else delete document.documentElement.dataset.theme; document.querySelector('meta[name="theme-color"]')?.setAttribute("content", b ? "#17130f" : "#f2e8d5"); }
export function scegliTema(t) { try { localStorage.setItem("padel-tema", t); } catch {} applica(); }
notte.addEventListener?.("change", applica); applica();
