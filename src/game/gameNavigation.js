const views = new Set(["juegos", "aventura", "arcade", "minijuegos", "memoria", "reflejos", "arena", "deduccion", "clasificaciones"]);
export function gameViewFromHash(hash) {
  if (/^#deduccion=/.test(String(hash))) return "deduccion";
  if (String(hash).includes("sala=")) return "arena";
  const id = String(hash || "").replace(/^#/, "");
  return views.has(id) ? id : "juegos";
}
