import type { ColorDef, TypoDef } from "@/data/brandTemplates";
import { getDesignFamily, readDesignFamilyId } from "@/data/designFamilies";

export interface InfographicItem { title: string; body: string }
export interface InfographicProfile { layout: "features" | "process"; title: string; subtitle: string; description: string; items: InfographicItem[] }
export interface InfographicBrand { projectName: string; tagline?: string; description?: string; colors: ColorDef[]; typography?: TypoDef[]; logoSvg?: string; designMd?: string }
const section = /<!-- answer42-infographic:start -->[\s\S]*?<!-- answer42-infographic:end -->/g;
const clean = (value: unknown, limit: number) => typeof value === "string" ? value.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").slice(0, limit) : "";
export function createInfographicProfile(brand: Pick<InfographicBrand, "projectName" | "tagline" | "description">): InfographicProfile {
  return { layout: "features", title: clean(brand.projectName, 72), subtitle: clean(brand.tagline, 110), description: clean(brand.description, 260), items: [] };
}
export function normalizeInfographicProfile(value: unknown, fallback: InfographicProfile = createInfographicProfile({ projectName: "Meine Infografik" })): InfographicProfile {
  const p = value && typeof value === "object" ? value as Partial<InfographicProfile> : {};
  return { layout: p.layout === "process" ? "process" : "features", title: clean(p.title ?? fallback.title, 72), subtitle: clean(p.subtitle ?? fallback.subtitle, 110), description: clean(p.description ?? fallback.description, 260), items: (Array.isArray(p.items) ? p.items : fallback.items).slice(0, 6).map(item => ({ title: clean(item?.title, 48), body: clean(item?.body, 140) })) };
}
export function readInfographicProfile(markdown: string, fallback?: InfographicProfile): InfographicProfile {
  const block = markdown.match(section)?.[0];
  try { return normalizeInfographicProfile(JSON.parse(block?.match(/```json\s*([\s\S]*?)```/)?.[1] ?? "null"), fallback); } catch { return normalizeInfographicProfile(null, fallback); }
}
export function writeInfographicProfile(markdown: string, value: InfographicProfile): string {
  const json = JSON.stringify(normalizeInfographicProfile(value), null, 2).replace(/</g, "\\u003c").replace(/>/g, "\\u003e").replace(/`/g, "\\u0060");
  const block = `<!-- answer42-infographic:start -->\n## Infografik\n\n\`\`\`json\n${json}\n\`\`\`\n<!-- answer42-infographic:end -->`;
  if (markdown.match(section)) { let used = false; return markdown.replace(section, () => { if (used) return ""; used = true; return block; }); }
  return `${markdown.trimEnd()}\n\n${block}\n`;
}
const xml = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
function lines(value: string, count: number): string[] {
  const units = (s: string) => Array.from(s).reduce((sum, char) => sum + (/[MW@%]/.test(char) ? 1.75 : /[A-ZÄÖÜ]/.test(char) ? 1.35 : /[il.,! :;]/.test(char) ? 0.55 : 1), 0);
  const result: string[] = []; let line = "";
  for (const word of value.trim().split(/\s+/)) {
    if (units((line + " " + word).trim()) > count && line) { result.push(line); line = ""; }
    if (units(word) > count) {
      for (const char of word) { if (units(line + char) > count && line) { result.push(line); line = ""; } line += char; }
    } else line = (line + " " + word).trim();
  }
  if (line) result.push(line); return result;
}
function text(value: string, x: number, y: number, size: number, width: number, color: string, weight = 400, maxLines = 20) {
  const original = size; let wrapped = lines(value, width);
  while (wrapped.length > maxLines && size > 12) { size -= 1; wrapped = lines(value, width * original / size); }
  return `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" fill="${color}">${wrapped.map((line, i) => `<tspan x="${x}" dy="${i ? size * 1.3 : 0}">${xml(line)}</tspan>`).join("")}</text>`;
}
export function generateInfographicSvg(brand: InfographicBrand, value: InfographicProfile): string {
  const p = normalizeInfographicProfile(value); const family = getDesignFamily(readDesignFamilyId(brand.designMd ?? ""));
  const color = (role: ColorDef["role"], fallback: string) => { const c = brand.colors.find(c => c.role === role)?.hex; return /^#[0-9a-f]{6}$/i.test(c ?? "") ? c! : fallback; };
  const accent = color("primary", "#0064c9");
  const channels = [1, 3, 5].map(i => parseInt(accent.slice(i, i + 2), 16) / 255).map(v => v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
  const luminance = channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
  const accentText = 1 / (luminance + 0.05) >= 4.5 ? accent : "#041222"; const secondary = color("secondary", "#c3ece3"); const ink = "#041222"; const paper = "#f8f7f4"; const radius = (family?.shape.radius ?? 3) * 2;
  // Portable system fonts make SVG and PNG independent of external font services.
  const logo = brand.logoSvg?.trim().startsWith("<svg") ? `<image x="80" y="65" width="260" height="75" preserveAspectRatio="xMinYMid meet" href="data:image/svg+xml,${encodeURIComponent(brand.logoSvg)}"/>` : text(brand.projectName.slice(0, 36), 80, 112, 25, 36, ink, 700);
  const items = p.items.filter(item => item.title || item.body);
  const cards = items.map((item, i) => {
    const process = p.layout === "process"; const x = process ? 100 : 80 + (i % 2) * 540; const y = process ? 690 + i * 145 : 690 + Math.floor(i / 2) * 270;
    return `<rect x="${x}" y="${y}" width="${process ? 1000 : 500}" height="${process ? 130 : 245}" rx="${radius}" fill="white" stroke="#dedfdf"/>${text(String(i + 1).padStart(2, "0"), x + 24, y + 43, 23, 4, accentText, 700)}${text(item.title, x + (process ? 90 : 24), y + (process ? 42 : 90), 27, process ? 50 : 26, ink, 700, process ? 1 : 2)}${text(item.body, x + (process ? 90 : 24), y + (process ? 82 : 160), 20, process ? 82 : 38, ink, 400, process ? 2 : 4)}`;
  }).join("");
  const mark = family?.id === "organic" ? `<ellipse cx="1090" cy="340" rx="100" ry="180" fill="${secondary}"/>` : family?.id === "expressive" ? `<path d="M1060 170h90l-110 390h-90z" fill="${secondary}"/>` : `<rect x="1050" y="190" width="70" height="340" fill="${secondary}"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1800" viewBox="0 0 1200 1800" role="img" aria-labelledby="title desc"><title id="title">${xml(p.title)}</title><desc id="desc">${xml(p.description)}</desc><rect width="1200" height="1800" fill="${paper}"/><g font-family="Arial, Helvetica, sans-serif">${logo}<path d="M80 160h1040" stroke="${accent}" stroke-width="4"/>${mark}${text(p.layout === "process" ? "DER PROZESS" : "AUF EINEN BLICK", 80, 220, 21, 40, accentText, 700)}${text(p.title, 80, 300, 60, 25, ink, 700, 3)}${text(p.subtitle, 80, 510, 29, 56, ink, 400, 2)}${text(p.description, 80, 595, 23, 75, ink, 400, 4)}${cards}<path d="M80 1650h1040" stroke="#c8cccf"/>${text(brand.projectName.slice(0, 72), 80, 1700, 22, 72, ink, 700)}${text("PRODUKT & LEISTUNG · INFOGRAFIK", 80, 1740, 16, 80, ink)}</g></svg>`;
}
export function generateInfographicPrompt(brand: InfographicBrand, value: InfographicProfile): string {
  const p = normalizeInfographicProfile(value);
  return `Erstelle eine deutschsprachige Infografik im Format 2:3 für ${brand.projectName}. Verwende ausschließlich diese Inhalte, keine erfundenen Zahlen oder Aussagen:\n${p.title}\n${p.subtitle}\n${p.description}\n${p.items.map((item, i) => `${i + 1}. ${item.title}: ${item.body}`).join("\n")}\nGestaltung: ${p.layout === "process" ? "klarer vertikaler Prozess" : "übersichtliches Raster für Leistungen"}, große lesbare Schrift, viel Freiraum. Markenfarben: ${brand.colors.map(c => `${c.name} ${c.hex}`).join(", ")}. Markenschriften: ${brand.typography?.map(t => t.font).join(", ") || "gut lesbare Sans Serif"}. Formenfamilie: ${getDesignFamily(readDesignFamilyId(brand.designMd ?? ""))?.name ?? "Präzise"}. Vorhandenes Logo unverändert einsetzen. Illustration darf die Inhalte unterstützen; alle Texte korrekt und vollständig setzen.`;
}
