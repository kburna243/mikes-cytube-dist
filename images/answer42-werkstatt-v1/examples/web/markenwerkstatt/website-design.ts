export type WebsiteLayout = 'editorial' | 'image-led' | 'typographic' | 'portfolio' | 'service' | 'product-story';
export interface WebsiteProfile {
  layout: WebsiteLayout; theme: 'light' | 'dark'; font: 'brand' | 'editorial' | 'modern';
  visual: 'pattern' | 'photo' | 'none'; spacing: 'compact' | 'comfortable' | 'airy';
  imageUrl: string; audience: string; references: string; avoid: string;
}
export const WEBSITE_LAYOUTS: { id: WebsiteLayout; name: string; description: string }[] = [
  { id: 'editorial', name: 'Editorial', description: 'Magazinraster, asymmetrische Spalten und wechselnde Bildgrößen.' },
  { id: 'image-led', name: 'Bildgetrieben', description: 'Eine große Bildbühne führt in eine ruhige, atmosphärische Seite.' },
  { id: 'typographic', name: 'Typografisch', description: 'Große Aussagen, starke Kontraste und bewusst viel Freiraum.' },
  { id: 'portfolio', name: 'Portfolio', description: 'Eine Projektgalerie steht im Mittelpunkt; die Marke tritt dahinter zurück.' },
  { id: 'service', name: 'Serviceorientiert', description: 'Angebot, Orientierung und der nächste Kontakt stehen im Vordergrund.' },
  { id: 'product-story', name: 'Produktgeschichte', description: 'Eine schrittweise Erzählung mit einer begleitenden Übersicht.' },
];
export const DEFAULT_WEBSITE_PROFILE: WebsiteProfile = { layout: 'editorial', theme: 'light', font: 'brand', visual: 'pattern', spacing: 'comfortable', imageUrl: '', audience: '', references: '', avoid: '' };
export function safeWebsiteImage(value: unknown): string {
  if (typeof value !== 'string' || value.length > 2000000) return '';
  if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(value)) return value;
  try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch { return ''; }
}
export function normalizeWebsiteProfile(input: unknown): WebsiteProfile {
  const p = input && typeof input === 'object' ? input as Record<string, unknown> : {};
  const choice = <T extends string>(value: unknown, options: readonly T[], fallback: T): T => options.includes(value as T) ? value as T : fallback;
  const text = (v: unknown) => typeof v === 'string' ? v.slice(0, 4000) : '';
  return { layout: choice(p.layout, WEBSITE_LAYOUTS.map(x => x.id), DEFAULT_WEBSITE_PROFILE.layout), theme: choice(p.theme, ['light', 'dark'], 'light'), font: choice(p.font, ['brand', 'editorial', 'modern'], 'brand'), visual: choice(p.visual, ['pattern', 'photo', 'none'], 'pattern'), spacing: choice(p.spacing, ['compact', 'comfortable', 'airy'], 'comfortable'), imageUrl: safeWebsiteImage(p.imageUrl), audience: text(p.audience), references: text(p.references), avoid: text(p.avoid) };
}
const section = /<!-- answer42-website:start -->[\s\S]*?<!-- answer42-website:end -->/g;
export function readWebsiteProfile(markdown: string): WebsiteProfile {
  const managed = markdown.match(section)?.[0];
  const json = managed?.match(/```json\s*([\s\S]*?)```/)?.[1];
  if (!json || json.length > 2100000) return { ...DEFAULT_WEBSITE_PROFILE };
  try { return normalizeWebsiteProfile(JSON.parse(json)); } catch { return { ...DEFAULT_WEBSITE_PROFILE }; }
}
export function writeWebsiteProfile(markdown: string, input: WebsiteProfile): string {
  const profile = normalizeWebsiteProfile(input);
  // Encode marker-sensitive characters so user briefing cannot end the managed section.
  const json = JSON.stringify(profile, null, 2).replace(/</g, '\\u003c').replace(/>/g, '\\u003e').replace(/`/g, '\\u0060');
  const block = `<!-- answer42-website:start -->\n## Website-Richtung · ${WEBSITE_LAYOUTS.find(x => x.id === profile.layout)?.name}\n\nDie gespeicherte Richtung steuert Vorschau, HTML und React-Export gemeinsam. Zielgruppe, Referenzen und Ausschlüsse dienen als Briefing für die weitere Ausarbeitung; sie werden nicht automatisch analysiert.\n\n\u0060\u0060\u0060json\n${json}\n\u0060\u0060\u0060\n<!-- answer42-website:end -->`;
  if (markdown.match(section)) { let inserted = false; return markdown.replace(section, () => { if (inserted) return ''; inserted = true; return block; }); }
  return `${markdown}${markdown.endsWith('\n') ? '\n' : '\n\n'}${block}\n`;
}
