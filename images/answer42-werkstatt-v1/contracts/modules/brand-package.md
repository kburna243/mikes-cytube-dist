# Modul `brand-package` (moduleVersion 0.1.0)

Liest das Brand-Kit der Markenwerkstatt und macht daraus ein `BrandPackage` (siehe `contracts/MARKENPAKET.md`).
Bezug: `examples/brand-package/brand-kit-export.ts` (Format), `brandTemplates.ts` (Farbrollen), `brand-voice.ts` (Voice-Format).

Eingabe ist **immer** `files: Record<string, string>`: Pfad im Paket → Inhalt (Text; Binärdateien wie WOFF2 als Base64 mit Präfix `base64:`). Das Entpacken des ZIP macht die App, nicht das Modul.

## Operationen

| Name | Kind | Parameter | `data` / Ausgaben |
|---|---|---|---|
| `brand-package.read` | Read | `files: object` | `data` = `BrandPackage`. `warnings` = `gaps`. `Failed`, wenn Pflichtdateien fehlen oder `tokens.json` kein gültiges JSON ist. |
| `brand-package.validate` | Read | `files: object` | `data` = `{ valid: boolean, missing: string[], gaps: string[], counts: { colors, logos, fontFiles, ignoredTemplates } }` |
| `brand-package.css` | Read | `brand: object` | `outputs`: `brand.css` mit CSS-Variablen `--brand-color-<rolle>`, `--brand-font-display/body/mono`, `--brand-space-*`, `--brand-radius-*`, `--brand-shadow-*`, sowie `@font-face` **nur** für Schriften mit echter Datei im Paket |
| `brand-package.design-md` | Read | `brand: object` | `outputs`: `design.md` als Lesefassung: Name, Version, Freigabe, Farben mit Rolle und Kontrast zu `background`, Schriften, Lücken. **Erzeugt** aus dem Paket, nie umgekehrt. |
| `brand-package.with-manifest` | Change | `files: object`, `manifest: object` | Probelauf zeigt, was sich ändert; mit `apply` liefert `data.files` mit hinzugefügter `manifest.json`. `needsApproval: true` wenn `manifest.release.status === "freigegeben"` (die Freigabe trifft ein Mensch). |

## Lücken, die erkannt werden müssen (`gaps`)

- „Kein manifest.json: Paket gilt als Entwurf, Version 0.0.0“
- „Rolle <rolle> fehlt in tokens.json“ (für jede fehlende der fünf Rollen)
- „Schrift <Familie> ohne Datei im Paket: Ausgaben nutzen die nächste Systemschrift der Liste“
- „Kontrast text/background unter 4,5:1“ (nutzt `checks.contrast`, sobald vorhanden; bis dahin eigene Funktion nach `getContrastRatio` im Bezug)
- „logo-symbol.svg fehlt“ usw.

## Tests (Pflicht)

- `fixtures/demo-export/` wird gelesen: `release.status === "entwurf"`, `version === "0.0.0"`, fünf Rollen vorhanden, 2 Schriftlücken erkannt.
- Mit `fixtures/manifest-freigegeben.json` dazu: `status === "freigegeben"`, Version `1.0.0`, keine Manifest-Lücke.
- Fehlendes `tokens/tokens.json` → `Failed`.
- `brand-package.css` enthält keine URL auf einen fremden Host.
