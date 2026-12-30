// Dal colore visto nella foto al nome della maglia. La luce dei campi cambia molto: si guarda anche quanto sono chiari gli altri tre
export function hsv([r, g, b]) { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m; let h = 0; if (d) h = M === r ? ((g - b) / d) % 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, M ? d / M : 0, M]; }
export function nomeColore(c, tutti = [c]) {
  const [h, s, v] = hsv(c), chiaro = Math.max(0.55, ...tutti.map((x) => hsv(x)[2])), k = v / chiaro;
  if (v < 0.2 || (k < 0.36 && s < 0.45)) return "nera";
  if (h >= 250 && h < 330 && s > 0.17 && v > 0.45) return "viola";
  if (s < 0.17 || (s < 0.26 && k > 0.8)) return k > 0.74 ? "bianca" : k > 0.4 ? "grigia" : "nera";
  if (h < 14 || h >= 345) return v < 0.42 ? "bordeaux" : s < 0.45 ? "rosa" : "rossa";
  if (h < 42) return v < 0.45 ? "marrone" : s < 0.35 ? "bianca" : "arancione";
  if (h < 62) return "gialla";
  if (h < 92) return v > 0.5 ? "lime" : "verde";
  if (h < 168) return "verde";
  if (h < 200) return "azzurra";
  if (h < 252) return s < 0.3 ? (k > 0.6 ? "azzurra" : "grigia") : s < 0.6 && v > 0.55 ? "azzurra" : "blu";
  if (h < 292) return "viola";
  return v < 0.42 ? "bordeaux" : s < 0.42 ? "rosa" : "viola";
}
