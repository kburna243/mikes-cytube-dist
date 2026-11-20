# Markenpaket (Formatversion 1)

Das Markenpaket ist **das Brand-Kit, das die Markenwerkstatt exportiert** (ZIP), plus eine kleine `manifest.json`. Die Markenwerkstatt ist eine eigene App und wird hier nicht gebaut. Bezug: `examples/brand-package/brand-kit-export.ts` (Funktion `exportBrandKitZip`, ab Zeile ~1570).

## Aufbau des Exports

| Pfad | Pflicht | Inhalt |
|---|---|---|
| `DESIGN.md` | ja | Markendokument (Markdown) |
| `tokens/tokens.json` | ja | W3C-DTCG-Tokens, Wurzel `brand` (siehe unten) |
| `tokens/theme.css` | nein | CSS-Variablen |
| `tokens/tailwind.preset.js` | nein | wird nicht gelesen |
| `logos/logo.svg` | ja | Hauptlogo |
| `logos/logo-monochrome.svg` | ja | einfarbig |
| `logos/logo-symbol.svg` | ja | Zeichen allein (für kleine Flächen) |
| `voice/brand-voice-guide.json` | nein | Brand Voice, `$schema` `https://answer42.de/schemas/brand-voice-v1.json` |
| `Brand-Guide.html`, `print/`, `social/`, `web/`, `infografiken/`, `Formen-und-Bewegung.*` | nein | Vorlagen der Markenwerkstatt. Werden **nicht** gelesen, nur gezählt. |
| `fonts/*.woff2` + `fonts/LICENSE*` | nein (heute fehlt das im Export) | lokale Schriftdateien |
| `manifest.json` | nein (heute fehlt das im Export) | Version und Freigabe (siehe unten) |

### `tokens/tokens.json` (Ausschnitt)

```json
{
  "$schema": "https://design-tokens.github.io/community-group/format/",
  "brand": {
    "color": {
      "primary":    { "$value": "#1F4D3A", "$type": "color", "$description": "…", "extensions": { "org.answer42.dtcg": { "name": "Tannengrün", "rgb": "rgb(31, 77, 58)", "role": "primary" } } },
      "background": { "$value": "#F5F1E8", "$type": "color" }
    },
    "typography": {
      "fontFamily": { "display": { "$value": ["Fraunces", "Georgia", "serif"], "$type": "fontFamily" }, "body": { "$value": [...] }, "mono": { "$value": [...] } },
      "fontSize":   { "xs": { "$value": "0.75rem", "$type": "dimension" }, "…": {} },
      "fontWeight": { "regular": { "$value": 400, "$type": "fontWeight" } },
      "lineHeight": { "tight": { "$value": 1.15, "$type": "number" } }
    },
    "spacing": { "xs": { "$value": "4px", "$type": "dimension" } },
    "borderRadius": { "sm": { "$value": "4px", "$type": "dimension" } },
    "shadow": { "card": { "$value": "0 4px 12px -2px rgba(0, 0, 0, 0.08)", "$type": "shadow" } }
  }
}
```

Farbrollen: `primary`, `secondary`, `background`, `accent`, `text`. Farben ohne Rolle haben einen Namensschlüssel. Fehlt eine Rolle, ist das eine **Lücke**, keine Annahme.

### `manifest.json` (neu, Vorschlag an die Markenwerkstatt)

```json
{
  "format": "answer42-brand-package",
  "formatVersion": 1,
  "brand": { "id": "lichtung", "name": "Lichtung" },
  "version": "1.0.0",
  "release": { "status": "freigegeben", "by": "Name", "at": "2026-11-20" },
  "source": { "tool": "Answer42 Markenwerkstatt", "exportedAt": "2026-11-20T10:00:00Z" }
}
```

`release.status` ist `"entwurf"` oder `"freigegeben"`. **Fehlt `manifest.json`, gilt das Paket als `"entwurf"`**, Version `"0.0.0"`, und `brand.id` wird aus dem Namen im Token-`$description` oder der ersten Überschrift von `DESIGN.md` abgeleitet. Das ist die Regel, nicht die Ausnahme: Die heutige Markenwerkstatt schreibt noch kein Manifest.

## `BrandPackage` (was `brand-package.read` liefert)

```ts
type BrandPackage = {
  formatVersion: 1;
  id: string; name: string; version: string;
  release: { status: "entwurf" | "freigegeben"; by?: string; at?: string };
  colors: Record<string, { hex: string; name?: string; role?: string; description?: string }>;
  roles: { primary?: string; secondary?: string; background?: string; accent?: string; text?: string }; // Schlüssel in colors
  fonts: { display: string[]; body: string[]; mono: string[] };   // Familien in Reihenfolge
  fontFiles: Array<{ family: string; path: string; license?: string }>; // nur wenn wirklich im Paket
  scale: { fontSize: Record<string,string>; fontWeight: Record<string,number>; lineHeight: Record<string,number>;
           spacing: Record<string,string>; radius: Record<string,string>; shadow: Record<string,string> };
  logos: { primary: string; monochrome: string; symbol: string };  // SVG-Inhalt
  voice?: unknown;                                                   // Inhalt von brand-voice-guide.json
  designMd: string;
  files: string[];                                                   // alle Pfade im Paket
  gaps: string[];                                                    // erkannte Lücken, deutsch, je eine Zeile
};
```

## Demo

`fixtures/demo-export/` ist ein Export der **fiktiven** Marke „Lichtung“ (ein Werkstattcafé), aufgebaut wie ein echter Export **ohne** Manifest und **ohne** Schriftdateien, also mit den Lücken, die heute real vorkommen. `fixtures/manifest-freigegeben.json` macht daraus durch Hinzufügen ein freigegebenes Paket.
