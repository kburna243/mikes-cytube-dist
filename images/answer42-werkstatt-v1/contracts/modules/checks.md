# Modul `checks` (moduleVersion 0.1.0)

Messbare Prüfungen, die alle anderen Module benutzen. Liefert **gemessene Werte**, nie ein bloßes „geprüft“.
Bezug: `getContrastRatio` in `examples/brand-package/brand-kit-export.ts`; Kleinstgrößen und Variantenleiter in `skills/creative-workflow/references/zeichen-haertetest.md`; Credits in `skills/creative-workflow/references/hausregeln.md`.

## Operationen

| Name | Kind | Parameter | `data` |
|---|---|---|---|
| `checks.contrast` | Read | `pairs: object` (Liste `{ fg, bg, size: "normal" \| "large" \| "ui" }`) | je Paar `{ fg, bg, ratio (2 Nachkommastellen), required (4.5 / 3 / 3), pass }`. WCAG-2.x-Formel mit sRGB-Linearisierung. |
| `checks.brand-contrast` | Read | `brand: object` | alle sinnvollen Paare der Rollen (text/background, primary/background, background/primary, accent/background) mit Ergebnis |
| `checks.svg-minsize` | Read | `svg: string`, `targetPx: number` | `{ viewBox, strokeMin (kleinste Strichstärke in Zielpixeln), elementCount, hasText, pass, reasons[] }`. Regeln aus dem Härtetest: Strich < 1 px bei Zielgröße, Text im Zeichen, mehr als 2 Farben → Gründe. Rein statische SVG-Analyse, kein Rendern. |
| `checks.credits` | Read | `credits: object` (Liste `Credit`) | `{ complete: boolean, missing: [{ item, field }] }`: jedes Credit braucht `item`, `source`, `license`, `tool` |
| `checks.external-urls` | Read | `content: string` | `{ urls: string[], pass }`: findet `http(s)://`-Verweise in HTML/CSS/SVG. `pass` nur ohne fremde Hosts. Für die Regel „kein CDN“. |

## Tests (Pflicht)

- Schwarz auf Weiß = 21.00, `#777777` auf Weiß < 4.5.
- Demo-Marke: alle Rollenpaare gemessen.
- Ein SVG mit `<text>` fällt in `svg-minsize` mit Grund durch.
- `external-urls` findet `fonts.googleapis.com` in einem Testtext.
