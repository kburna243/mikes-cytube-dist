import { readInfographicProfile, createInfographicProfile, generateInfographicSvg, generateInfographicPrompt } from "@/lib/infographic";
import JSZip from "jszip";
import { renderWebsite } from "./website-renderer";
import { readWebsiteProfile, DEFAULT_WEBSITE_PROFILE, type WebsiteProfile } from "./website-design";
import { getDesignFamily, readDesignFamilyId, describeDesignFamily, designFamilyTokens, designFamilyCss, DESIGN_FAMILY_SOURCES } from "@/data/designFamilies";
import type { ColorDef, CarouselSlide, TypoDef } from "@/data/brandTemplates";
import {
  type VoiceGuideData,
  generateBrandVoiceGuideJson,
  generateBrandVoiceCheatsheetHtml,
} from "./brand-voice";

export interface BrandKitExportOptions {
  projectName: string;
  tagline: string;
  industry: string;
  description?: string;
  targetAudience?: string;
  values?: string;
  toneOfVoice?: string;
  designMd: string;
  colors: ColorDef[];
  typography?: TypoDef[];
  slides?: CarouselSlide[];
  primaryLogoSvg: string;
  monochromeLogoSvg: string;
  symbolLogoSvg: string;
  voiceData?: VoiceGuideData;
  sanzoWadaOrigin?: string;
  onProgress?: (step: string, percentage: number) => void;
}

// =============================================================================
// Hilfsfunktionen für Farbwerte & Kontraste
// =============================================================================

export function hexToRgb(hex: string): { r: number; g: number; b: number } {
  let cleaned = hex.replace("#", "").trim();
  if (cleaned.length === 3) {
    cleaned = cleaned
      .split("")
      .map((c) => c + c)
      .join("");
  }
  const num = parseInt(cleaned || "000000", 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function rgbToCmyk(r: number, g: number, b: number): {
  c: number;
  m: number;
  y: number;
  k: number;
} {
  const rNorm = r / 255;
  const gNorm = g / 255;
  const bNorm = b / 255;
  const k = 1 - Math.max(rNorm, gNorm, bNorm);
  if (k >= 0.999) return { c: 0, m: 0, y: 0, k: 100 };
  const c = Math.round(((1 - rNorm - k) / (1 - k)) * 100);
  const m = Math.round(((1 - gNorm - k) / (1 - k)) * 100);
  const y = Math.round(((1 - bNorm - k) / (1 - k)) * 100);
  return { c, m, y, k: Math.round(k * 100) };
}

function getLuminance(r: number, g: number, b: number): number {
  const a = [r, g, b].map((v) => {
    v /= 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  });
  return a[0] * 0.2126 + a[1] * 0.7152 + a[2] * 0.0722;
}

export function getContrastRatio(hex1: string, hex2: string): number {
  const rgb1 = hexToRgb(hex1);
  const rgb2 = hexToRgb(hex2);
  const lum1 = getLuminance(rgb1.r, rgb1.g, rgb1.b);
  const lum2 = getLuminance(rgb2.r, rgb2.g, rgb2.b);
  const brightest = Math.max(lum1, lum2);
  const darkest = Math.min(lum1, lum2);
  return Number(((brightest + 0.05) / (darkest + 0.05)).toFixed(2));
}

export function sanitizeFileName(name: string): string {
  return name
    .trim()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/Ä/g, "Ae")
    .replace(/Ö/g, "Oe")
    .replace(/Ü/g, "Ue")
    .replace(/[^a-zA-Z0-9-_]/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

// =============================================================================
// 1. W3C Design Tokens Community Group (DTCG) Standard JSON
// =============================================================================

export function generateTokensJson(
  colors: ColorDef[],
  typography?: TypoDef[],
  projectName = "Brand",
  sanzoWadaOrigin?: string
): string {
  const colorTokens: Record<string, any> = {};

  colors.forEach((col, idx) => {
    const roleKey = col.role || `palette-${idx + 1}`;
    const nameKey = sanitizeFileName(col.name).toLowerCase();
    const key = col.role ? roleKey : nameKey;
    const rgb = hexToRgb(col.hex);

    colorTokens[key] = {
      $value: col.hex,
      $type: "color",
      $description: col.description || `${col.name} für ${projectName}`,
      extensions: {
        "org.answer42.dtcg": {
          name: col.name,
          rgb: `rgb(${rgb.r}, ${rgb.g}, ${rgb.b})`,
          role: col.role || "custom",
        },
      },
    };
  });

  const displayFont = typography?.find((t) => t.role.toLowerCase().includes("überschrift") || t.role.toLowerCase().includes("display"))?.font || "Playfair Display, Georgia, serif";
  const bodyFont = typography?.find((t) => t.role.toLowerCase().includes("fließ") || t.role.toLowerCase().includes("ui"))?.font || "Plus Jakarta Sans, system-ui, sans-serif";
  const monoFont = typography?.find((t) => t.role.toLowerCase().includes("mono") || t.role.toLowerCase().includes("code"))?.font || "JetBrains Mono, SFMono-Regular, monospace";

  const tokenTree: Record<string, any> = {
    $schema: "https://design-tokens.github.io/community-group/format/",
    $description: `${sanzoWadaOrigin ? `${sanzoWadaOrigin} · ` : ""}W3C DTCG Design Tokens für ${projectName} · Erstellt mit Answer42 Markenwerkstatt Suite`,
    brand: {
      color: colorTokens,
      typography: {
        fontFamily: {
          display: {
            $value: displayFont.split(",").map((s) => s.trim().replace(/['"]/g, "")),
            $type: "fontFamily",
            $description: "Primäre Schriftart für Headlines, Wortmarke und Display-Elemente",
          },
          body: {
            $value: bodyFont.split(",").map((s) => s.trim().replace(/['"]/g, "")),
            $type: "fontFamily",
            $description: "Robuste Groteskschrift für Fließtext, UI-Komponenten und Lesbarkeit",
          },
          mono: {
            $value: monoFont.split(",").map((s) => s.trim().replace(/['"]/g, "")),
            $type: "fontFamily",
            $description: "Monospace-Schriftart für Daten, Kennziffern und Code",
          },
        },
        fontSize: {
          xs: { $value: "0.75rem", $type: "dimension", $description: "12px — Metadaten, Badges" },
          sm: { $value: "0.875rem", $type: "dimension", $description: "14px — Subtexte, Tabellen" },
          base: { $value: "1rem", $type: "dimension", $description: "16px — Standard-Fließtext" },
          lg: { $value: "1.125rem", $type: "dimension", $description: "18px — Großer Fließtext, Leads" },
          xl: { $value: "1.25rem", $type: "dimension", $description: "20px — Unterüberschriften (H4)" },
          "2xl": { $value: "1.5rem", $type: "dimension", $description: "24px — Abschnittsüberschriften (H3)" },
          "3xl": { $value: "2rem", $type: "dimension", $description: "32px — Hauptüberschriften (H2)" },
          "4xl": { $value: "2.75rem", $type: "dimension", $description: "44px — Hero-Titel (H1)" },
        },
        fontWeight: {
          regular: { $value: 400, $type: "fontWeight" },
          medium: { $value: 500, $type: "fontWeight" },
          semibold: { $value: 600, $type: "fontWeight" },
          bold: { $value: 700, $type: "fontWeight" },
        },
        lineHeight: {
          tight: { $value: 1.15, $type: "number", $description: "Für Headlines und Display" },
          normal: { $value: 1.5, $type: "number", $description: "Für UI und Fließtexte" },
          relaxed: { $value: 1.7, $type: "number", $description: "Für redaktionelle Langtexte" },
        },
      },
      spacing: {
        xs: { $value: "4px", $type: "dimension" },
        sm: { $value: "8px", $type: "dimension" },
        md: { $value: "16px", $type: "dimension" },
        lg: { $value: "24px", $type: "dimension" },
        xl: { $value: "32px", $type: "dimension" },
        "2xl": { $value: "48px", $type: "dimension" },
        "3xl": { $value: "64px", $type: "dimension" },
      },
      borderRadius: {
        none: { $value: "0px", $type: "dimension" },
        sm: { $value: "4px", $type: "dimension" },
        md: { $value: "8px", $type: "dimension" },
        lg: { $value: "16px", $type: "dimension" },
        xl: { $value: "24px", $type: "dimension" },
        full: { $value: "9999px", $type: "dimension" },
      },
      shadow: {
        subtle: { $value: "0 1px 3px rgba(0, 0, 0, 0.05)", $type: "shadow" },
        card: { $value: "0 4px 12px -2px rgba(0, 0, 0, 0.08)", $type: "shadow" },
        overlay: { $value: "0 12px 32px -4px rgba(0, 0, 0, 0.14)", $type: "shadow" },
      },
    },
  };

  if (sanzoWadaOrigin) {
    tokenTree.origin = {
      $value: sanzoWadaOrigin,
      $type: "string",
      $description: "Sanzo Wada – A Dictionary of Color Combinations (Vol. 1 & 2)",
    };
  }

  return JSON.stringify(tokenTree, null, 2);
}

// =============================================================================
// 2. CSS-Variablen theme.css
// =============================================================================

export function generateThemeCss(
  colors: ColorDef[],
  typography?: TypoDef[],
  projectName = "Brand",
  sanzoWadaOrigin?: string
): string {
  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const secondary = colors.find((c) => c.role === "secondary")?.hex || colors[1]?.hex || "#A8C6B3";
  const bg = colors.find((c) => c.role === "background")?.hex || "#FAF8F5";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  const displayFont = typography?.find((t) => t.role.toLowerCase().includes("überschrift") || t.role.toLowerCase().includes("display"))?.font || "Playfair Display, Georgia, serif";
  const bodyFont = typography?.find((t) => t.role.toLowerCase().includes("fließ") || t.role.toLowerCase().includes("ui"))?.font || "Plus Jakarta Sans, system-ui, sans-serif";
  const monoFont = typography?.find((t) => t.role.toLowerCase().includes("mono") || t.role.toLowerCase().includes("code"))?.font || "JetBrains Mono, monospace";

  const dateStr = new Date().toISOString().split("T")[0];

  return `/**
 * Answer42 Markenwerkstatt Suite — Design Tokens & CSS Custom Properties
 * Projekt: ${projectName}
 * Generiert am: ${dateStr}
${sanzoWadaOrigin ? ` * Farbkompendium: ${sanzoWadaOrigin}\n * Quelle: Sanzo Wada – A Dictionary of Color Combinations (Vol. 1 & 2)\n` : ""} * Lizenz: Kommerzielle Nutzung für Projekt ${projectName} freigegeben
 */

:root {
${sanzoWadaOrigin ? `  /* Herkunft / Historisches Kompendium */\n  --brand-palette-origin: "${sanzoWadaOrigin}";\n\n` : ""}  /* ==========================================================================
     1. Farbpalette (Brand Palette)
     ========================================================================== */
  --brand-primary: ${primary};
  --brand-secondary: ${secondary};
  --brand-background: ${bg};
  --brand-accent: ${accent};
  --brand-text: ${text};

  /* Einzelfarben der Kollektion */
${colors
  .map(
    (col, i) =>
      `  --brand-color-${i + 1}: ${col.hex}; /* ${col.name}${col.role ? ` (${col.role})` : ""} */`
  )
  .join("\n")}

  /* ==========================================================================
     2. Typografie (Typography)
     ========================================================================== */
  --font-family-display: ${displayFont};
  --font-family-body: ${bodyFont};
  --font-family-mono: ${monoFont};

  /* Typografische Skala */
  --font-size-xs: 0.75rem;    /* 12px */
  --font-size-sm: 0.875rem;   /* 14px */
  --font-size-base: 1rem;     /* 16px */
  --font-size-lg: 1.125rem;   /* 18px */
  --font-size-xl: 1.25rem;    /* 20px */
  --font-size-2xl: 1.5rem;    /* 24px */
  --font-size-3xl: 2rem;      /* 32px */
  --font-size-4xl: 2.75rem;   /* 44px */

  /* Zeilenhöhen (Line Heights) */
  --line-height-tight: 1.15;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.7;

  /* ==========================================================================
     3. Abstände (Spacing System)
     ========================================================================== */
  --spacing-xs: 4px;
  --spacing-sm: 8px;
  --spacing-md: 16px;
  --spacing-lg: 24px;
  --spacing-xl: 32px;
  --spacing-2xl: 48px;
  --spacing-3xl: 64px;

  /* ==========================================================================
     4. Eckenradien (Border Radii)
     ========================================================================== */
  --radius-none: 0px;
  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 16px;
  --radius-xl: 24px;
  --radius-full: 9999px;

  /* ==========================================================================
     5. Schatten & Tiefen (Elevation / Shadows)
     ========================================================================== */
  --shadow-subtle: 0 1px 3px rgba(0, 0, 0, 0.05);
  --shadow-card: 0 4px 12px -2px rgba(0, 0, 0, 0.08);
  --shadow-overlay: 0 12px 32px -4px rgba(0, 0, 0, 0.14);
}
`;
}

// =============================================================================
// 3. Tailwind Preset (tailwind.preset.js)
// =============================================================================

export function generateTailwindPreset(
  colors: ColorDef[],
  typography?: TypoDef[],
  projectName = "Brand",
  sanzoWadaOrigin?: string
): string {
  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const secondary = colors.find((c) => c.role === "secondary")?.hex || colors[1]?.hex || "#A8C6B3";
  const bg = colors.find((c) => c.role === "background")?.hex || "#FAF8F5";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  const displayFont = typography?.find((t) => t.role.toLowerCase().includes("überschrift") || t.role.toLowerCase().includes("display"))?.font || "Playfair Display, Georgia, serif";
  const bodyFont = typography?.find((t) => t.role.toLowerCase().includes("fließ") || t.role.toLowerCase().includes("ui"))?.font || "Plus Jakarta Sans, system-ui, sans-serif";
  const monoFont = typography?.find((t) => t.role.toLowerCase().includes("mono") || t.role.toLowerCase().includes("code"))?.font || "JetBrains Mono, SFMono-Regular, monospace";

  const displayFamilies = displayFont.split(",").map((s) => `'${s.trim().replace(/['"]/g, "")}'`).join(", ");
  const bodyFamilies = bodyFont.split(",").map((s) => `'${s.trim().replace(/['"]/g, "")}'`).join(", ");
  const monoFamilies = monoFont.split(",").map((s) => `'${s.trim().replace(/['"]/g, "")}'`).join(", ");

  return `/**
 * Answer42 Markenwerkstatt Suite — Tailwind CSS Configuration Preset
 * Projekt: ${projectName}
${sanzoWadaOrigin ? ` * Farbkompendium: ${sanzoWadaOrigin}\n *\n` : ""} *
 * Einbindung in tailwind.config.js:
 *
 *   module.exports = {
 *     presets: [require('./tokens/tailwind.preset.js')],
 *     content: ['./src/**/*.{html,js,ts,jsx,tsx}'],
 *     theme: {
 *       extend: {},
 *     },
 *   };
 */

module.exports = {
  theme: {
    extend: {
      colors: {
        brand: {
          primary: 'var(--brand-primary, ${primary})',
          secondary: 'var(--brand-secondary, ${secondary})',
          background: 'var(--brand-background, ${bg})',
          accent: 'var(--brand-accent, ${accent})',
          text: 'var(--brand-text, ${text})',
        },
      },
      fontFamily: {
        display: ['var(--font-family-display)', ${displayFamilies}],
        body: ['var(--font-family-body)', ${bodyFamilies}],
        mono: ['var(--font-family-mono)', ${monoFamilies}],
      },
      spacing: {
        'brand-xs': 'var(--spacing-xs, 4px)',
        'brand-sm': 'var(--spacing-sm, 8px)',
        'brand-md': 'var(--spacing-md, 16px)',
        'brand-lg': 'var(--spacing-lg, 24px)',
        'brand-xl': 'var(--spacing-xl, 32px)',
        'brand-2xl': 'var(--spacing-2xl, 48px)',
        'brand-3xl': 'var(--spacing-3xl, 64px)',
      },
      borderRadius: {
        'brand-sm': 'var(--radius-sm, 4px)',
        'brand-md': 'var(--radius-md, 8px)',
        'brand-lg': 'var(--radius-lg, 16px)',
        'brand-xl': 'var(--radius-xl, 24px)',
      },
      boxShadow: {
        'brand-subtle': 'var(--shadow-subtle, 0 1px 3px rgba(0, 0, 0, 0.05))',
        'brand-card': 'var(--shadow-card, 0 4px 12px -2px rgba(0, 0, 0, 0.08))',
        'brand-overlay': 'var(--shadow-overlay, 0 12px 32px -4px rgba(0, 0, 0, 0.14))',
      },
    },
  },
};
`;
}

// =============================================================================
// 4. Druckfertige Vorlage: Visitenkarte (85 x 55 mm mit Beschnitt)
// =============================================================================

export function generateBusinessCardHtml(
  brandName: string,
  tagline: string,
  colors: ColorDef[],
  logoSvg: string
): string {
  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const bg = colors.find((c) => c.role === "background")?.hex || "#FAF8F5";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>${brandName} — Visitenkarte (85 × 55 mm)</title>
  <style>
    @page {
      size: 89mm 59mm; /* 85x55mm zzgl. 2mm Beschnitt rundum */
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 20px;
      background: #eef1ec;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 30px;
    }
    .toolbar {
      background: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.08);
      display: flex;
      gap: 16px;
      align-items: center;
      font-size: 13px;
    }
    .print-btn {
      background: ${primary};
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 999px;
      font-weight: 600;
      cursor: pointer;
    }
    .card-sheet {
      width: 89mm;
      height: 59mm;
      position: relative;
      background: #ffffff;
      box-shadow: 0 8px 24px rgba(0,0,0,0.1);
      page-break-after: always;
      overflow: hidden;
    }
    /* Beschnittmarken (Crop Marks) */
    .crop-mark {
      position: absolute;
      background: #94a3b8;
      z-index: 50;
    }
    .crop-tl-h { top: 2mm; left: 0; width: 2mm; height: 0.25mm; }
    .crop-tl-v { top: 0; left: 2mm; width: 0.25mm; height: 2mm; }
    .crop-tr-h { top: 2mm; right: 0; width: 2mm; height: 0.25mm; }
    .crop-tr-v { top: 0; right: 2mm; width: 0.25mm; height: 2mm; }
    .crop-bl-h { bottom: 2mm; left: 0; width: 2mm; height: 0.25mm; }
    .crop-bl-v { bottom: 0; left: 2mm; width: 0.25mm; height: 2mm; }
    .crop-br-h { bottom: 2mm; right: 0; width: 2mm; height: 0.25mm; }
    .crop-br-v { bottom: 0; right: 2mm; width: 0.25mm; height: 2mm; }

    /* Endformat 85 x 55 mm liegt exakt bei Padding 2mm */
    .card-inner {
      position: absolute;
      top: 2mm;
      left: 2mm;
      width: 85mm;
      height: 55mm;
      padding: 7mm 8mm;
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    .card-front {
      background: ${primary};
      color: #ffffff;
    }
    .card-front .logo-slot {
      max-width: 48mm;
      max-height: 22mm;
    }
    .card-front .tagline-text {
      font-size: 7pt;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      opacity: 0.85;
      font-weight: 500;
    }
    .card-back {
      background: ${bg};
      color: ${text};
    }
    .card-back .person-name {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 11pt;
      font-weight: 700;
      color: ${text};
    }
    .card-back .person-role {
      font-size: 7.5pt;
      color: ${accent};
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 0.8px;
      margin-top: 1mm;
    }
    .card-back .contact-lines {
      font-size: 6.8pt;
      line-height: 1.5;
      color: #4b5563;
      border-top: 0.3mm solid rgba(0,0,0,0.08);
      padding-top: 2mm;
    }
    @media print {
      body {
        margin: 0;
        padding: 0;
        background: transparent;
      }
      .toolbar {
        display: none !important;
      }
      .card-sheet {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><b>${brandName}</b> — Visitenkarte (85 × 55 mm + 2 mm Beschnitt)</span>
    <button class="print-btn" onclick="window.print()">Drucken (Strg+P)</button>
  </div>

  <!-- VORDERSEITE -->
  <div class="card-sheet">
    <div class="crop-mark crop-tl-h"></div><div class="crop-mark crop-tl-v"></div>
    <div class="crop-mark crop-tr-h"></div><div class="crop-mark crop-tr-v"></div>
    <div class="crop-mark crop-bl-h"></div><div class="crop-mark crop-bl-v"></div>
    <div class="crop-mark crop-br-h"></div><div class="crop-mark crop-br-v"></div>
    <div class="card-inner card-front">
      <div class="logo-slot">
        ${logoSvg}
      </div>
      <div>
        <div style="font-size: 12pt; font-weight: 700; font-family: 'Playfair Display', serif;">${brandName}</div>
        <div class="tagline-text">${tagline}</div>
      </div>
    </div>
  </div>

  <!-- RÜCKSEITE -->
  <div class="card-sheet">
    <div class="crop-mark crop-tl-h"></div><div class="crop-mark crop-tl-v"></div>
    <div class="crop-mark crop-tr-h"></div><div class="crop-mark crop-tr-v"></div>
    <div class="crop-mark crop-bl-h"></div><div class="crop-mark crop-bl-v"></div>
    <div class="crop-mark crop-br-h"></div><div class="crop-mark crop-br-v"></div>
    <div class="card-inner card-back">
      <div>
        <div class="person-name">Geschäftsleitung & Beratung</div>
        <div class="person-role">${brandName} · Markenarchitektur</div>
      </div>
      <div class="contact-lines">
        <div>E-Mail: kontakt@${sanitizeFileName(brandName).toLowerCase()}.de</div>
        <div>Telefon: +49 (0) 40 4242-880</div>
        <div>Webseite: www.${sanitizeFileName(brandName).toLowerCase()}.de</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

// =============================================================================
// 5. Druckfertige Vorlage: DIN 5008 Briefbogen (DIN A4)
// =============================================================================

export function generateLetterheadHtml(
  brandName: string,
  tagline: string,
  industry: string,
  colors: ColorDef[],
  logoSvg: string
): string {
  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";
  const todayStr = new Date().toLocaleDateString("de-DE", { day: "2-digit", month: "long", year: "numeric" });

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>${brandName} — Briefbogen DIN 5008 (DIN A4)</title>
  <style>
    @page {
      size: 210mm 297mm; /* DIN A4 */
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 24px;
      background: #eef1ec;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 20px;
    }
    .toolbar {
      background: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.08);
      display: flex;
      gap: 16px;
      align-items: center;
      font-size: 13px;
    }
    .print-btn {
      background: ${primary};
      color: #ffffff;
      border: none;
      padding: 8px 16px;
      border-radius: 999px;
      font-weight: 600;
      cursor: pointer;
    }
    .a4-page {
      width: 210mm;
      height: 297mm;
      background: #ffffff;
      box-shadow: 0 8px 32px rgba(0,0,0,0.1);
      position: relative;
      overflow: hidden;
      padding: 20mm 20mm 18mm 25mm; /* DIN 5008 Randmaße */
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }
    /* DIN 5008 Falt- und Lochmarken */
    .fold-mark-1 {
      position: absolute;
      left: 0;
      top: 105mm;
      width: 5mm;
      border-top: 0.25mm solid #94a3b8;
    }
    .punch-mark {
      position: absolute;
      left: 0;
      top: 148.5mm;
      width: 8mm;
      border-top: 0.35mm solid #64748b;
    }
    .fold-mark-2 {
      position: absolute;
      left: 0;
      top: 210mm;
      width: 5mm;
      border-top: 0.25mm solid #94a3b8;
    }
    .letter-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      height: 35mm;
    }
    .header-logo {
      width: 60mm;
      height: 24mm;
    }
    .header-claim {
      text-align: right;
      font-size: 8pt;
      color: #64748b;
      letter-spacing: 0.5px;
    }
    .address-and-reference {
      display: flex;
      justify-content: space-between;
      margin-top: 10mm;
      min-height: 45mm;
    }
    .address-field {
      width: 85mm;
      font-size: 9.5pt;
      line-height: 1.4;
      color: ${text};
    }
    .sender-return-line {
      font-size: 6.5pt;
      color: #64748b;
      border-bottom: 0.2mm solid #cbd5e1;
      padding-bottom: 1.5mm;
      margin-bottom: 3.5mm;
    }
    .reference-block {
      width: 70mm;
      font-size: 8pt;
      line-height: 1.6;
      color: #475569;
      text-align: right;
    }
    .subject-line {
      font-size: 13pt;
      font-weight: 700;
      color: ${primary};
      margin: 12mm 0 6mm 0;
      font-family: 'Playfair Display', Georgia, serif;
    }
    .letter-body {
      font-size: 10pt;
      line-height: 1.65;
      color: ${text};
      flex: 1 1 auto;
    }
    .letter-body p {
      margin-bottom: 4mm;
    }
    .letter-footer {
      border-top: 0.25mm solid #e2e8f0;
      padding-top: 4mm;
      font-size: 6.8pt;
      line-height: 1.5;
      color: #64748b;
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 4mm;
    }
    .footer-col strong {
      display: block;
      color: ${text};
      margin-bottom: 1mm;
      font-size: 7.2pt;
    }
    @media print {
      body {
        margin: 0;
        padding: 0;
        background: transparent;
      }
      .toolbar {
        display: none !important;
      }
      .a4-page {
        box-shadow: none;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><b>${brandName}</b> — Briefbogen DIN 5008 Form B (210 × 297 mm)</span>
    <button class="print-btn" onclick="window.print()">Als PDF drucken (Strg+P)</button>
  </div>

  <div class="a4-page">
    <!-- Marken -->
    <div class="fold-mark-1" title="Faltmarke 1"></div>
    <div class="punch-mark" title="Lochmarke"></div>
    <div class="fold-mark-2" title="Faltmarke 2"></div>

    <!-- Briefkopf -->
    <div>
      <div class="letter-header">
        <div class="header-logo">
          ${logoSvg}
        </div>
        <div class="header-claim">
          <strong style="color: ${primary}; font-size: 9pt;">${brandName}</strong><br>
          ${tagline}<br>
          <span style="color: ${accent}; font-weight: 600;">${industry}</span>
        </div>
      </div>

      <!-- DIN 5008 Adressfeld & Bezugszeichen -->
      <div class="address-and-reference">
        <div class="address-field">
          <div class="sender-return-line">
            ${brandName} · Musterstraße 42 · 20457 Hamburg
          </div>
          <div>Musterfirma GmbH</div>
          <div>Frau Dr. Julia Sommer</div>
          <div>Beispielpromenade 10</div>
          <div>10115 Berlin</div>
        </div>

        <div class="reference-block">
          <div><strong>Datum:</strong> ${todayStr}</div>
          <div><strong>Unser Zeichen:</strong> AW-42/FB</div>
          <div><strong>Ihr Kontakt:</strong> Friedrich Börner</div>
          <div><strong>Telefon:</strong> +49 (0) 40 4242-880</div>
        </div>
      </div>

      <div class="subject-line">
        Markenübergabe: Designsystem, Vektor-Assets & Corporate Governance
      </div>

      <div class="letter-body">
        <p>Sehr geehrte Damen und Herren,</p>
        <p>wir freuen uns, Ihnen mit diesem Schreiben die fertiggestellten Markenunterlagen und das vollständige Markenpaket für <strong>${brandName}</strong> zu übergeben.</p>
        <p>Die vorliegenden Unterlagen basieren auf der verbindlich abgestimmten <code>DESIGN.md</code>. Alle Vektoren, Typografien und Farbwerte wurden für digitale Touchpoints sowie für den standardisierten Vierfarbdruck (ISO Coated v2 / FOGRA39) spezifiziert.</p>
        <p>Für Rückfragen zu den Design-Tokens oder den Druckspezifikationen steht Ihnen unser Team jederzeit gerne zur Verfügung.</p>
        <br>
        <p>Mit freundlichen Grüßen,</p>
        <p><strong>${brandName}</strong><br>Geschäftsführung</p>
      </div>
    </div>

    <!-- Normgerechte Fußzeile (4 Spalten) -->
    <div class="letter-footer">
      <div class="footer-col">
        <strong>Anschrift</strong>
        ${brandName}<br>
        Musterstraße 42<br>
        20457 Hamburg
      </div>
      <div class="footer-col">
        <strong>Kommunikation</strong>
        Tel: +49 (0) 40 4242-880<br>
        mail@${sanitizeFileName(brandName).toLowerCase()}.de<br>
        www.${sanitizeFileName(brandName).toLowerCase()}.de
      </div>
      <div class="footer-col">
        <strong>Bankverbindung</strong>
        Hamburger Sparkasse<br>
        IBAN: DE42 2005 0550 1234 5678 90<br>
        BIC: HASPDEHHXXX
      </div>
      <div class="footer-col">
        <strong>Unternehmensdaten</strong>
        Amtsgericht Hamburg, HRB 12345<br>
        Geschäftsführung: Friedrich Börner<br>
        USt-IdNr.: DE 312 456 789
      </div>
    </div>
  </div>
</body>
</html>`;
}

// =============================================================================
// 6. Social Media Karussell HTML & JSON
// =============================================================================

export function generateCarouselHtml(
  brandName: string,
  industry: string,
  colors: ColorDef[],
  slides: CarouselSlide[]
): string {
  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const bg = colors.find((c) => c.role === "background")?.hex || "#FAF8F5";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <title>${brandName} — Social Media Karussell (LinkedIn & Instagram 4:5)</title>
  <style>
    @page {
      size: 1080px 1350px;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      margin: 0;
      padding: 30px;
      background: #e2e8f0;
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 32px;
    }
    .toolbar {
      background: #ffffff;
      padding: 12px 24px;
      border-radius: 999px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.08);
      display: flex;
      gap: 16px;
      align-items: center;
      font-size: 14px;
      position: sticky;
      top: 16px;
      z-index: 100;
    }
    .print-btn {
      background: ${primary};
      color: #ffffff;
      border: none;
      padding: 8px 18px;
      border-radius: 999px;
      font-weight: 600;
      cursor: pointer;
    }
    .slide-page {
      width: 1080px;
      height: 1350px;
      background: ${bg};
      color: ${text};
      padding: 80px;
      box-shadow: 0 16px 40px rgba(0,0,0,0.12);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      page-break-after: always;
      position: relative;
      border-radius: 4px;
    }
    .slide-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .badge {
      font-size: 16px;
      font-weight: 700;
      color: ${accent};
      letter-spacing: 2px;
      text-transform: uppercase;
    }
    .slide-index {
      font-size: 16px;
      font-weight: 600;
      color: #64748b;
    }
    .slide-content {
      flex: 1 1 auto;
      display: flex;
      flex-direction: column;
      justify-content: center;
      margin: 40px 0;
    }
    .title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 56px;
      line-height: 1.16;
      color: ${primary};
      margin: 0 0 28px 0;
    }
    .body-text {
      font-size: 28px;
      line-height: 1.5;
      color: ${text};
      opacity: 0.9;
      max-width: 900px;
    }
    .highlight-box {
      margin-top: 36px;
      padding: 24px 36px;
      background: ${primary};
      color: #ffffff;
      font-size: 30px;
      font-weight: 700;
      border-radius: 16px;
      display: inline-block;
      max-width: fit-content;
    }
    .points-list {
      margin-top: 32px;
      list-style: none;
      padding: 0;
    }
    .points-list li {
      font-size: 26px;
      line-height: 1.5;
      margin-bottom: 16px;
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .points-list li::before {
      content: '✓';
      display: inline-flex;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      background: ${accent};
      color: #ffffff;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      font-weight: bold;
    }
    .slide-footer {
      border-top: 1px solid rgba(0,0,0,0.1);
      padding-top: 28px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 18px;
      color: #64748b;
    }
    .slide-footer strong {
      color: ${primary};
    }
    @media print {
      body {
        margin: 0;
        padding: 0;
        background: transparent;
      }
      .toolbar {
        display: none !important;
      }
      .slide-page {
        box-shadow: none;
        border-radius: 0;
      }
    }
  </style>
</head>
<body>
  <div class="toolbar">
    <span><b>${brandName}</b> — Karussell (${slides.length} Folien · 1080 × 1350 px)</span>
    <button class="print-btn" onclick="window.print()">Als PDF für LinkedIn exportieren</button>
  </div>

  ${slides
    .map(
      (slide, idx) => `
  <div class="slide-page">
    <div class="slide-header">
      <div class="badge">${slide.badge || `FOLIE ${idx + 1}`}</div>
      <div class="slide-index">${idx + 1} / ${slides.length}</div>
    </div>

    <div class="slide-content">
      <h1 class="title">${slide.title}</h1>
      <p class="body-text">${slide.body}</p>
      ${slide.highlight ? `<div class="highlight-box">${slide.highlight}</div>` : ""}
      ${
        slide.points?.length
          ? `<ul class="points-list">${slide.points.map((p) => `<li>${p}</li>`).join("")}</ul>`
          : ""
      }
    </div>

    <div class="slide-footer">
      <div><strong>${brandName}</strong> · ${industry}</div>
      <div>Answer42 Markenwerkstatt Suite</div>
    </div>
  </div>`
    )
    .join("\n")}
</body>
</html>`;
}

// =============================================================================
// 7. Interaktiver, responsiver Brand-Guide (Brand-Guide.html)
// =============================================================================

export function generateBrandGuideHtml(options: {
  brandName: string;
  tagline: string;
  industry: string;
  description?: string;
  targetAudience?: string;
  values?: string;
  toneOfVoice?: string;
  colors: ColorDef[];
  typography?: TypoDef[];
  primaryLogoSvg: string;
  monochromeLogoSvg: string;
  symbolLogoSvg: string;
  sanzoWadaOrigin?: string;
}): string {
  const {
    brandName,
    tagline,
    industry,
    description = "",
    targetAudience = "",
    values = "",
    toneOfVoice = "",
    colors,
    typography = [],
    primaryLogoSvg,
    monochromeLogoSvg,
    symbolLogoSvg,
    sanzoWadaOrigin,
  } = options;

  const primary = colors.find((c) => c.role === "primary")?.hex || colors[0]?.hex || "#183B37";
  const secondary = colors.find((c) => c.role === "secondary")?.hex || colors[1]?.hex || "#A8C6B3";
  const bg = colors.find((c) => c.role === "background")?.hex || "#FAF8F5";
  const accent = colors.find((c) => c.role === "accent")?.hex || colors[3]?.hex || "#C76952";
  const text = colors.find((c) => c.role === "text")?.hex || "#1C231F";

  const todayStr = new Date().toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });

  return `<!DOCTYPE html>
<html lang="de">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${brandName} — Brand Guidelines & Styleguide</title>
  <!-- Werkstatt-Regel: kein Google-Fonts-CDN. Schriften lokal per @font-face aus fonts/ einbinden (WOFF2, OFL/Apache, Lizenz beilegen). -->
  <style>
    :root {
      --brand-primary: ${primary};
      --brand-secondary: ${secondary};
      --brand-bg: ${bg};
      --brand-accent: ${accent};
      --brand-text: ${text};
    }
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }
    body {
      background-color: var(--brand-bg);
      color: var(--brand-text);
      font-family: 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif;
      line-height: 1.6;
      -webkit-font-smoothing: antialiased;
    }
    .wrapper {
      max-width: 1200px;
      margin: 0 auto;
      padding: 60px 24px;
    }
    header.hero {
      border-bottom: 2px solid rgba(0,0,0,0.08);
      padding-bottom: 60px;
      margin-bottom: 60px;
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .meta-tag {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 6px 14px;
      background: var(--brand-primary);
      color: #ffffff;
      border-radius: 999px;
      font-size: 12px;
      font-weight: 700;
      letter-spacing: 1.5px;
      text-transform: uppercase;
      width: fit-content;
    }
    h1.brand-title {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(38px, 6vw, 68px);
      line-height: 1.1;
      color: var(--brand-primary);
    }
    .tagline {
      font-size: clamp(18px, 2.5vw, 24px);
      color: var(--brand-accent);
      font-weight: 500;
      max-width: 800px;
    }
    .hero-meta {
      display: flex;
      gap: 32px;
      margin-top: 16px;
      font-size: 14px;
      color: #64748b;
      flex-wrap: wrap;
    }
    section.block {
      margin-bottom: 80px;
    }
    .section-eyebrow {
      font-size: 11px;
      font-weight: 700;
      letter-spacing: 2px;
      text-transform: uppercase;
      color: var(--brand-accent);
      margin-bottom: 8px;
    }
    h2.section-heading {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: 32px;
      color: var(--brand-primary);
      margin-bottom: 24px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
      gap: 28px;
    }
    .grid-3 {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
      gap: 24px;
    }
    .card {
      background: #ffffff;
      border-radius: 16px;
      padding: 32px;
      box-shadow: 0 4px 16px rgba(0,0,0,0.04);
      border: 1px solid rgba(0,0,0,0.06);
    }
    .card-title {
      font-size: 18px;
      font-weight: 700;
      margin-bottom: 12px;
      color: var(--brand-primary);
    }
    /* Logo Showcase */
    .logo-card {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }
    .logo-preview-box {
      height: 180px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
    }
    .logo-preview-box.light {
      background: #ffffff;
      border: 1px dashed rgba(0,0,0,0.15);
    }
    .logo-preview-box.dark {
      background: var(--brand-primary);
    }
    .logo-preview-box svg {
      max-width: 100%;
      max-height: 100%;
    }
    /* Farbfelder */
    .color-swatch-card {
      display: flex;
      flex-direction: column;
      border-radius: 16px;
      overflow: hidden;
      background: #ffffff;
      box-shadow: 0 4px 16px rgba(0,0,0,0.04);
      border: 1px solid rgba(0,0,0,0.06);
    }
    .color-swatch-preview {
      height: 120px;
      width: 100%;
    }
    .color-swatch-info {
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .color-name {
      font-weight: 700;
      font-size: 16px;
    }
    .color-role-tag {
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 1px;
      color: var(--brand-accent);
      font-weight: 600;
    }
    .color-codes {
      font-family: 'JetBrains Mono', monospace;
      font-size: 12px;
      color: #64748b;
      margin-top: 8px;
      line-height: 1.5;
    }
    /* Typomuster */
    .typo-specimen {
      background: #ffffff;
      border-radius: 16px;
      padding: 32px;
      margin-bottom: 24px;
      border: 1px solid rgba(0,0,0,0.06);
    }
    .typo-role {
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 1.5px;
      color: var(--brand-accent);
      margin-bottom: 12px;
    }
    .typo-display-sample {
      font-family: 'Playfair Display', Georgia, serif;
      font-size: clamp(28px, 4vw, 44px);
      line-height: 1.2;
      color: var(--brand-primary);
      margin-bottom: 12px;
    }
    .typo-body-sample {
      font-family: 'Plus Jakarta Sans', sans-serif;
      font-size: 16px;
      line-height: 1.6;
      color: var(--brand-text);
      max-width: 800px;
    }
    .typo-mono-sample {
      font-family: 'JetBrains Mono', monospace;
      font-size: 14px;
      background: rgba(0,0,0,0.03);
      padding: 16px;
      border-radius: 8px;
      margin-top: 12px;
    }
    /* Token Code Snippets */
    pre.code-box {
      background: #1e293b;
      color: #f8fafc;
      padding: 20px;
      border-radius: 12px;
      overflow-x: auto;
      font-family: 'JetBrains Mono', monospace;
      font-size: 13px;
      line-height: 1.5;
    }
    footer.guide-footer {
      border-top: 2px solid rgba(0,0,0,0.08);
      padding-top: 40px;
      display: flex;
      justify-content: space-between;
      color: #64748b;
      font-size: 13px;
      flex-wrap: wrap;
      gap: 16px;
    }
    @media print {
      body {
        background: #ffffff;
      }
      .card, .color-swatch-card, .typo-specimen {
        box-shadow: none;
        border: 1px solid #cbd5e1;
      }
    }
  </style>
</head>
<body>
  <div class="wrapper">
    <!-- HERO -->
    <header class="hero">
      <div class="meta-tag">Answer42 Markenwerkstatt Suite · Brand Guidelines</div>
      <h1 class="brand-title">${brandName}</h1>
      <p class="tagline">${tagline}</p>
      <div class="hero-meta">
        <div><strong>Branche:</strong> ${industry}</div>
        <div><strong>Stand:</strong> ${todayStr}</div>
        <div><strong>Version:</strong> 1.0 (Freigegeben)</div>
      </div>
    </header>

    <!-- 1. STRATEGIE & LEITBILD -->
    <section class="block">
      <div class="section-eyebrow">01 · Fundament</div>
      <h2 class="section-heading">Markenpositionierung & Stimme</h2>
      <div class="grid-2">
        <div class="card">
          <div class="card-title">Markenwerte & Haltung</div>
          <p>${values || "Nachhaltig, transparent, präzise und kompromisslos qualitätsorientiert."}</p>
          <div style="margin-top: 16px;">
            <strong>Zielgruppe:</strong>
            <p style="font-size: 14px; color: #64748b; margin-top: 4px;">${targetAudience || "Qualitätsbewusste Kunden, Entscheider und Partner."}</p>
          </div>
        </div>
        <div class="card">
          <div class="card-title">Tone of Voice (Tonalität)</div>
          <p>${toneOfVoice || "Zuversichtlich, kenntnisreich und nahbar. Klarer Fokus auf Nutzen statt Fachjargon."}</p>
          <div style="margin-top: 16px;">
            <strong>Über das Vorhaben:</strong>
            <p style="font-size: 14px; color: #64748b; margin-top: 4px;">${description || tagline}</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 2. LOGO-SYSTEM -->
    <section class="block">
      <div class="section-eyebrow">02 · Zeichen & Signet</div>
      <h2 class="section-heading">Logo-System & Varianten</h2>
      <div class="grid-3">
        <div class="card logo-card">
          <div class="logo-preview-box light">
            ${primaryLogoSvg}
          </div>
          <div>
            <div class="card-title">01 · Primärlogo</div>
            <p style="font-size: 13px; color: #64748b;">Hauptvariante mit Wort- und Bildmarke für helle Trägermedien und Websites.</p>
          </div>
        </div>

        <div class="card logo-card">
          <div class="logo-preview-box light">
            ${monochromeLogoSvg}
          </div>
          <div>
            <div class="card-title">02 · Monochrom-Variante</div>
            <p style="font-size: 13px; color: #64748b;">1-farbig schwarz/dunkel für Gravuren, Siebdruck, Fax und Stempel.</p>
          </div>
        </div>

        <div class="card logo-card">
          <div class="logo-preview-box light">
            ${symbolLogoSvg}
          </div>
          <div>
            <div class="card-title">03 · Bildmarke / Signet</div>
            <p style="font-size: 13px; color: #64748b;">Isoliertes Icon für App-Icons, Favicons und Siegel.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. FARBWELT & KONTRASTE -->
    <section class="block">
      <div class="section-eyebrow">03 · Farbmetrik</div>
      <h2 class="section-heading">Farbklima & Kontrastwerte</h2>
      ${sanzoWadaOrigin ? `
      <div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 14px 18px; margin-bottom: 24px; display: flex; align-items: center; gap: 14px;">
        <span style="font-size: 20px;">🏛️</span>
        <div>
          <strong style="color: #92400e; font-size: 13px; display: block; font-family: Georgia, serif;">Historisches Farbkompendium · Sanzo Wada (1883–1967)</strong>
          <span style="color: #78350f; font-size: 12px;">Ursprung: <strong>${sanzoWadaOrigin}</strong> (A Dictionary of Color Combinations, 1918–1930er Jahre, Seigensha).</span>
        </div>
      </div>` : ""}
      <div class="grid-3">
        ${colors
          .map((col) => {
            const rgb = hexToRgb(col.hex);
            const cmyk = rgbToCmyk(rgb.r, rgb.g, rgb.b);
            const contrastOnWhite = getContrastRatio(col.hex, "#ffffff");
            return `
        <div class="color-swatch-card">
          <div class="color-swatch-preview" style="background-color: ${col.hex};"></div>
          <div class="color-swatch-info">
            <div class="color-role-tag">${col.role || "Akzent"}</div>
            <div class="color-name">${col.name}</div>
            <div class="color-codes">
              <div>HEX: <strong>${col.hex.toUpperCase()}</strong></div>
              <div>RGB: ${rgb.r}, ${rgb.g}, ${rgb.b}</div>
              <div>CMYK: ${cmyk.c}% / ${cmyk.m}% / ${cmyk.y}% / ${cmyk.k}%</div>
              <div>WCAG vs. Weiß: <strong>${contrastOnWhite}:1</strong> ${contrastOnWhite >= 4.5 ? "✓ AAA" : ""}</div>
            </div>
          </div>
        </div>`;
          })
          .join("\n")}
      </div>
    </section>

    <!-- 4. TYPOGRAFIE -->
    <section class="block">
      <div class="section-eyebrow">04 · Schrift & Hierarchie</div>
      <h2 class="section-heading">Typografisches System</h2>

      <div class="typo-specimen">
        <div class="typo-role">Display & Headlines · Playfair Display / Serif</div>
        <div class="typo-display-sample">Franz jagt im komplett verwahrlosten Taxi quer durch Bayern.</div>
        <p style="font-size: 13px; color: #64748b;">Verwendung für H1, H2 und Key Visuals. Auszeichnung mit ruhigem, prägnantem Duktus.</p>
      </div>

      <div class="typo-specimen">
        <div class="typo-role">Fließtext & UI · Plus Jakarta Sans</div>
        <div class="typo-body-sample">
          Ein konsistentes Designsystem zeichnet sich durch harmonische Abstände, klare visuelle Hierarchien und mühelos lesbare Fließtexte aus. Alle Komponenten greifen nahtlos ineinander.
        </div>
        <div class="typo-mono-sample">
          0123456789 — DIN 5008 · ISO Coated v2 · tokens.json · theme.css
        </div>
      </div>
    </section>

    <!-- 5. DESIGN-TOKENS -->
    <section class="block">
      <div class="section-eyebrow">05 · Entwickler-Handoff</div>
      <h2 class="section-heading">Design-Token Integration</h2>
      <div class="card">
        <p style="margin-bottom: 16px;">Im ZIP-Paket befinden sich sofort einbindbare Tokens nach W3C DTCG Standard, ein vollständiges <code>theme.css</code> und ein Tailwind Preset <code>tokens/tailwind.preset.js</code>.</p>
        <pre class="code-box">/* Einbindung in Dein Projekt */
@import "./tokens/theme.css";

.brand-button {
  background-color: var(--brand-primary);
  color: var(--brand-background);
  border-radius: var(--radius-md);
  padding: var(--spacing-sm) var(--spacing-md);
  font-family: var(--font-family-body);
}</pre>
      </div>
    </section>

    <!-- FOOTER -->
    <footer class="guide-footer">
      <div>© ${new Date().getFullYear()} ${brandName} · Alle Rechte vorbehalten.</div>
      <div>Answer42 Markenwerkstatt Suite · Ausgeführt von Friedrich Börner</div>
    </footer>
  </div>
</body>
</html>`;
}

// =============================================================================
// 7. Web & Landingpage Generator (generateLandingPageHtml & generateLandingHeroTsx)
// =============================================================================

export function generateLandingPageHtml(
  brandName: string, tagline: string, industry = "Corporate Design", description = "",
  colors: ColorDef[], typography?: TypoDef[], logoSvg?: string,
  profile: WebsiteProfile = DEFAULT_WEBSITE_PROFILE, designMd = ""
): string {
  return renderWebsite({ name: brandName, tagline, industry, description, colors, typography, logoSvg, designMd }, profile).html;
}

export function generateLandingHeroTsx(
  brandName: string, tagline: string, industry = "Corporate Design", description = "",
  colors: ColorDef[], typography?: TypoDef[], profile: WebsiteProfile = DEFAULT_WEBSITE_PROFILE,
  logoSvg?: string, designMd = ""
): string {
  return renderWebsite({ name: brandName, tagline, industry, description, colors, typography, logoSvg, designMd }, profile).react;
}

// =============================================================================
// 8. ZIP-Paketgenerator (exportBrandKitZip)
// =============================================================================

export async function exportBrandKitZip(options: BrandKitExportOptions): Promise<{
  blob: Blob;
  fileName: string;
  fileCount: number;
}> {
  const {
    projectName,
    tagline,
    industry,
    description = "",
    targetAudience = "",
    values = "",
    toneOfVoice = "",
    designMd,
    colors,
    typography = [],
    slides = [],
    primaryLogoSvg,
    monochromeLogoSvg,
    symbolLogoSvg,
    sanzoWadaOrigin,
    onProgress = () => {},
  } = options;

  const zip = new JSZip();
  const dateStr = new Date().toISOString().split("T")[0];
  const safeName = sanitizeFileName(projectName) || "Brand";
  const fileName = `${safeName}-Brand-Kit-${dateStr}.zip`;

  // Phase 1: DESIGN.md
  onProgress("Lese DESIGN.md...", 10);
  await new Promise((r) => setTimeout(r, 80));
  zip.file("DESIGN.md", designMd);
  const designFamily = getDesignFamily(readDesignFamilyId(designMd));
  if (designFamily) {
    zip.file("Formen-und-Bewegung.md", describeDesignFamily(designFamily));
    zip.file("Formen-und-Bewegung.json", JSON.stringify({ family: designFamily, sources: DESIGN_FAMILY_SOURCES }, null, 2));
  }

  // Phase 2: Brand-Guide.html
  onProgress("Kompiliere interaktiven Brand-Guide (HTML)...", 20);
  await new Promise((r) => setTimeout(r, 80));
  const brandGuideHtml = generateBrandGuideHtml({
    brandName: projectName,
    tagline,
    industry,
    description,
    targetAudience,
    values,
    toneOfVoice,
    colors,
    typography,
    primaryLogoSvg,
    monochromeLogoSvg,
    symbolLogoSvg,
    sanzoWadaOrigin,
  });
  zip.file("Brand-Guide.html", brandGuideHtml);

  // Phase 3: tokens/
  onProgress("Generiere W3C DTCG Design-Tokens, CSS & Tailwind Preset...", 38);
  await new Promise((r) => setTimeout(r, 80));
  const tokensFolder = zip.folder("tokens");
  if (tokensFolder) {
    tokensFolder.file(
      "tokens.json",
      designFamily
        ? JSON.stringify({ ...JSON.parse(generateTokensJson(colors, typography, projectName, sanzoWadaOrigin)), ...designFamilyTokens(designFamily) }, null, 2)
        : generateTokensJson(colors, typography, projectName, sanzoWadaOrigin)
    );
    tokensFolder.file(
      "theme.css",
      generateThemeCss(colors, typography, projectName, sanzoWadaOrigin) + (designFamily ? "\n" + designFamilyCss(designFamily) : "")
    );
    tokensFolder.file(
      "tailwind.preset.js",
      generateTailwindPreset(colors, typography, projectName, sanzoWadaOrigin)
    );
    if (sanzoWadaOrigin) {
      tokensFolder.file(
        "sanzo-wada-origin.json",
        JSON.stringify(
          {
            origin: sanzoWadaOrigin,
            dictionary:
              "Sanzo Wada – A Dictionary of Color Combinations (Vol. 1 & 2, 1918–1930s)",
            publisher: "Seigensha Art Publishing",
            integration: "Answer42 Markenwerkstatt Suite",
            exportedAt: new Date().toISOString(),
            colors: colors.map((c) => ({
              name: c.name,
              hex: c.hex,
              role: c.role || "neutral",
              description: c.description,
            })),
          },
          null,
          2
        )
      );
      tokensFolder.file(
        "sanzo-wada-origin.md",
        `# Historisches Farbkompendium · Design Tokens

**Herkunft:** ${sanzoWadaOrigin}
**Kompendium:** Sanzo Wada – A Dictionary of Color Combinations (1918–1930er Jahre)
**Integration:** Answer42 Markenwerkstatt Suite

---

### Enthaltene Farbharmonien & Werte

${colors
  .map(
    (c) =>
      `- **${c.name}**: \`${c.hex}\` [Rolle: ${c.role || "neutral"}] — ${c.description}`
  )
  .join("\n")}

### Verwendung im Projekt
Diese Design-Tokens stehen als standardisierte W3C DTCG-Tokens (\`tokens.json\`), CSS Custom Properties (\`theme.css\`) und Tailwind-Preset (\`tailwind.preset.js\`) bereit.
`
      );
    }
  }

  // Phase 4: logos/
  onProgress("Packe Vektoren (SVG Logos & Signets)...", 55);
  await new Promise((r) => setTimeout(r, 80));
  const logosFolder = zip.folder("logos");
  if (logosFolder) {
    logosFolder.file("logo.svg", primaryLogoSvg);
    logosFolder.file("logo-monochrome.svg", monochromeLogoSvg);
    logosFolder.file("logo-symbol.svg", symbolLogoSvg);
  }

  // Phase 5: print/
  onProgress("Erstelle druckfertige Vorlagen (Visitenkarte & DIN 5008 Briefbogen)...", 70);
  await new Promise((r) => setTimeout(r, 80));
  const printFolder = zip.folder("print");
  if (printFolder) {
    printFolder.file(
      "visitenkarte.html",
      generateBusinessCardHtml(projectName, tagline, colors, primaryLogoSvg)
    );
    printFolder.file(
      "briefbogen-din5008.html",
      generateLetterheadHtml(projectName, tagline, industry, colors, primaryLogoSvg)
    );
  }

  // Phase 6: social/
  onProgress("Bündele Social Karussell Slides & HTML-Vorlage...", 82);
  await new Promise((r) => setTimeout(r, 80));
  const socialFolder = zip.folder("social");
  if (socialFolder) {
    socialFolder.file("carousel-slides.json", JSON.stringify(slides, null, 2));
    socialFolder.file(
      "carousel.html",
      generateCarouselHtml(projectName, industry, colors, slides)
    );
  }

  // Phase 7: web/ (Landingpage & React Hero)
  onProgress("Kompiliere responsive Web-Showcase & Landingpage...", 88);
  await new Promise((r) => setTimeout(r, 80));
  const webFolder = zip.folder("web");
  if (webFolder) {
    const websiteProfile = readWebsiteProfile(designMd);
    const website = renderWebsite({ name: projectName, tagline, industry, description, colors, typography, logoSvg: primaryLogoSvg, designMd }, websiteProfile);
    webFolder.file("landingpage.html", website.html);
    webFolder.file("LandingHero.tsx", website.react);
    webFolder.file("website-profile.json", JSON.stringify(websiteProfile, null, 2));
  }

  if (designMd.includes("<!-- answer42-infographic:start -->")) {
    const infographicBrand = {projectName,tagline,description,colors,typography,logoSvg:primaryLogoSvg,designMd};
    const profile = readInfographicProfile(designMd,createInfographicProfile(infographicBrand));
    const folder = zip.folder("infografiken");
    folder?.file("infografik.svg",generateInfographicSvg(infographicBrand,profile));
    folder?.file("inhalt-und-gestaltung.json",JSON.stringify(profile,null,2));
    folder?.file("bild-ki-auftrag.txt",generateInfographicPrompt(infographicBrand,profile));
  }

  // Phase 8: voice/ (Brand Voice Guide & Cheatsheet)
  onProgress("Erstelle Brand-Voice Guide & Cheatsheet...", 94);
  await new Promise((r) => setTimeout(r, 80));
  const voiceFolder = zip.folder("voice");
  if (voiceFolder) {
    voiceFolder.file(
      "brand-voice-guide.json",
      generateBrandVoiceGuideJson(projectName, tagline, industry, options.voiceData)
    );
    voiceFolder.file(
      "brand-voice-cheatsheet.html",
      generateBrandVoiceCheatsheetHtml(projectName, tagline, industry, colors, options.voiceData)
    );
  }

  // Phase 9: Komprimierung
  onProgress("Komprimiere ZIP-Archiv...", 97);
  const blob = await zip.generateAsync({
    type: "blob",
    compression: "DEFLATE",
    compressionOptions: {
      level: 9,
    },
  });

  onProgress("Fertig! Download wird gestartet...", 100);

  return {
    blob,
    fileName,
    fileCount: Object.values(zip.files).filter((entry) => !entry.dir).length,
  };
}

