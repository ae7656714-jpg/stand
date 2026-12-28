/* ==========================================================================
   مولّد لوجو بسيط للشركاء: الحروف الأولى على مربع من ألوان البراند
   ========================================================================== */
const TILE_COLORS = ["#02439D", "#013577", "#0B5BC4", "#08224A", "#1D6FD0", "#0A2E66"];

export function initialsOf(name) {
  const words = String(name || "").trim().split(/\s+/).filter(Boolean);
  const first = words[0] ? Array.from(words[0])[0] : "";
  const second = words[1] ? Array.from(words[1])[0] : "";
  return (first + second).toUpperCase() || "ST";
}

export function tileColor(seed) {
  const key = String(seed || "stand");
  let h = 0;
  for (const ch of key) h = (h * 31 + (ch.codePointAt(0) || 0)) % 100003;
  return TILE_COLORS[h % TILE_COLORS.length];
}

/* يرجّع صورة PNG كـ data URL جاهزة تتخزن في logo_url */
export function makeLogoTile(name, seed, size = 256) {
  const text = initialsOf(name);
  const bg = tileColor(seed || name);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const g = c.getContext("2d");
  g.fillStyle = bg;
  g.fillRect(0, 0, size, size);
  g.fillStyle = "rgba(255,255,255,.12)";
  g.beginPath();
  g.arc(size, 0, size * 0.62, 0, Math.PI * 2);
  g.fill();
  g.fillStyle = "#ffffff";
  g.font = `700 ${Math.round(size * 0.42)}px "Segoe UI", Tahoma, Arial, sans-serif`;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(text, size / 2, size * 0.54);
  return c.toDataURL("image/png");
}
