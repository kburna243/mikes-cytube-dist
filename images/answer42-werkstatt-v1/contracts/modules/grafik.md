# Modul `grafik` (moduleVersion 0.1.0)

Erzeugt markengerechte Grafiken als **SVG-Strings** aus Vorlagen. Kein Canvas, kein DOM.
Bezug: `examples/grafik/noizy-werkstatt/` (Formate, Vorlagenaufbau, Renderer, dpi beim Export), `examples/grafik/markenwerkstatt/brand-logo.ts` (Logo in SVG einsetzen). Regeln: `skills/creative-workflow/references/zeichen-haertetest.md` (Variantenleiter: großes Logo, ab kleiner Fläche `logo-symbol`).

## Formate (fest, in Pixel bzw. mm)

| id | Größe | Zweck |
|---|---|---|
| `post-1x1` | 1080 × 1080 px | Social-Post |
| `portrait-4x5` | 1080 × 1350 px | Social-Post hoch |
| `story-9x16` | 1080 × 1920 px | Story / Reel-Titel |
| `banner-16x9` | 1920 × 1080 px | Banner, Titelbild, Video-Standbild |
| `visitenkarte` | 85 × 55 mm (Druck, 3 mm Beschnitt) | Print |
| `flyer-a5` | 148 × 210 mm (3 mm Beschnitt) | Print |

## Vorlagen (v1)

| id | Inhalt (Parameter `content`) |
|---|---|
| `ankuendigung` | `titel`, `untertitel?`, `datum?`, `ort?` |
| `zitat` | `text`, `quelle?` |
| `angebot` | `titel`, `punkte: string[]` (max. 4), `aktion?` |
| `visitenkarte` | `name`, `rolle?`, `kontakt: string[]` |

Jede Vorlage hat **Layoutvarianten** (Parameter `variante`, mindestens `ruhig` und `laut`), nicht feste Gestaltung pro Kunde. Farben, Schriften, Abstände, Radien und das Logo kommen ausschließlich aus `brand`.

## Operationen

| Name | Kind | Parameter | Ergebnis |
|---|---|---|---|
| `grafik.formats` | Read | — | `data` = Formatliste |
| `grafik.templates` | Read | — | `data` = Vorlagen mit Parametern und Varianten |
| `grafik.render` | Read | `brand: object`, `template: string`, `format: string`, `content: object`, `variante?: string`, `seed?: number` | `outputs`: ein SVG. `credits`: Logo (Quelle Markenpaket), Schriften. `warnings`: Kontrast unter Ziel (über `checks`), Text zu lang für das Format (wird **nicht** abgeschnitten, sondern gemeldet), Entwurfsstatus der Marke. Print-Formate: `width`/`height` in mm, Beschnitt sichtbar als eigene Gruppe `id="beschnitt"`. |
| `grafik.render-set` | Read | wie `render`, aber `formats: string[]` | ein SVG je Format, gleiche Inhalte |
| `grafik.mock` | Read | `brand: object` | feste Musterauswahl zum Beurteilen einer Marke: 1 Post, 1 Story, 1 Banner, 1 Visitenkarte mit Blindtext „Beispieltext“. Ausgaben sind als „Muster“ beschriftet. |

## Regeln

- Text in SVG als `<text>` mit `font-family` aus `brand.fonts`, **nicht** als Pfade.
- Logo: ab einer Fläche unter 64 px Kantenlänge `logos.symbol` statt `logos.primary` (Variantenleiter).
- Ist die Marke Entwurf: diagonaler Hinweis „ENTWURF“ im SVG.
- Keine externen Verweise im SVG (`checks.external-urls` muss bestehen).
- Der bekannte Fehler aus dem Bezug (`export.ts`: dpi und Pixel passen nicht zusammen) darf nicht übernommen werden. Print-Maße stehen in mm, nicht in Pixeln.

## Tests (Pflicht)

- Jede Vorlage × jedes Format rendert mit der Demo-Marke ohne Fehler, Snapshot-Test.
- Andere Farben im `brand` → anderes SVG (keine eingebaute Marke).
- `banner-16x9` hat `viewBox="0 0 1920 1080"`.
- Visitenkarte: `width="91mm" height="61mm"` (mit Beschnitt).
