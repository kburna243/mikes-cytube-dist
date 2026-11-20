# Sprint 1 · Modul `brand-package`

**Ziel:** Ein Brand-Kit der Markenwerkstatt laden, prüfen und als `BrandPackage` bereitstellen. Ab jetzt arbeitet jedes weitere Modul mit diesem Objekt.

## Lies zuerst

`contracts/MARKENPAKET.md`, `contracts/modules/brand-package.md`, `fixtures/README.md`, Bezug `examples/brand-package/brand-kit-export.ts` (vor allem `generateTokensJson`, `generateThemeCss`, `exportBrandKitZip`), `brandTemplates.ts`, `brand-voice.ts`, und `skills/creative-workflow/references/hausregeln.md`.

## Baue

1. Modul `src/packages/brand-package` mit allen Operationen aus dem Vertrag. Eingabe `files: Record<string,string>`. Schema mit `zod`.
2. Kontrast für die Lücken-Erkennung als kleine interne Funktion. In Sprint 2 wird sie durch `checks` ersetzt.
3. In der App (`src/app`):
   - **Marke laden:** ZIP-Datei oder Ordner wählen (fflate in der App), oder „Demo: Lichtung (Entwurf)“ und „Demo: Lichtung (freigegeben)“. Die Demo-Dateien liegen als Kopie unter `src/fakes/demo-export/`.
   - **Markenansicht:** Name, Version, **Freigabestatus groß und deutlich** (Entwurf / freigegeben, wer, wann), Farben mit Rolle und Hex, Schriften, die drei Logos, Lücken als Liste. Knopf „design.md ansehen“ (aus `brand-package.design-md`) und „brand.css ansehen“.
   - **Freigabe vermerken:** über `brand-package.with-manifest` mit Freigabedialog. Hinweis im UI: „Die eigentliche Freigabe passiert in der Markenwerkstatt. Hier wird sie nur vermerkt.“
4. Die geladene Marke liegt im `ProjectStore`.

## Nicht tun

Keine Marke erzeugen oder verändern (außer dem Manifest). Keine HTML-Vorlagen aus dem Export anzeigen. Keine Schriften aus dem Netz laden.

## Abnahme

- Tests aus `contracts/modules/brand-package.md` grün.
- Demo „Entwurf“ zeigt: Status Entwurf, Version 0.0.0, Lücken „Kein manifest.json …“ und je eine Lücke für Fraunces, Atkinson Hyperlegible und JetBrains Mono ohne Datei.
- Demo „freigegeben“ zeigt Version 1.0.0 und keine Manifest-Lücke.
- Ein ZIP ohne `tokens/tokens.json` führt zu einer verständlichen Fehlermeldung, nicht zu einem Absturz.
- `PRUEFUNG.md` vollständig.
