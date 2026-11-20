# Modul `video` (moduleVersion 0.1.0)

Erzeugt **Video-Kompositionen als HTML** (Szenen mit Zeitangaben, CSS-Animationen), die im Browser abspielbar sind und später mit einem Render-Werkzeug zu MP4/WebM werden. **Das Rendern zu einer Videodatei ist in v1 nicht Teil des Moduls** (`video.render` = `NotAvailable`).
Bezug: `examples/video/noizy-packaging/compositions/` (Intro, Bauchbinde, Übergang, Outro), `generate.mjs`, `sting.mjs`, `hyperframes.json`, `index.html`. Regeln: `skills/creative-workflow/references/playbook-motion.md`, `skills/motion-seam-continuity/`.

## Bausteine (v1)

| id | Dauer | Inhalt |
|---|---|---|
| `sting` | 2,0 s | Logoaufbau: Zeichen erscheint, Wortmarke folgt |
| `titelkarte` | 3,0 s | `serie?`, `titel` |
| `bauchbinde` | 4,0 s | `name`, `zusatz?` (Ein- und Ausblenden) |
| `uebergang` | 0,6 s | Wischblende in Markenfarben |
| `endkarte` | 4,0 s | Logo, `aufruf?`, `adresse?` |

Formate: `16x9` (1920 × 1080) und `9x16` (1080 × 1920). Jeder Baustein in **beiden** Formaten, mit eigenem Layout je Format (nicht nur skaliert). 30 fps als Zeitraster.

## Komposition (Format)

Eine eigenständige HTML-Datei: `<div id="stage" data-width data-height data-duration data-fps>` mit Szenen als Elemente mit `data-start` und `data-duration` (Sekunden). Animation nur über CSS-Keyframes mit `animation-delay`/`animation-duration` aus diesen Werten, **keine** Uhr-abhängige Logik, damit ein Renderer Bild für Bild bestimmen kann. Schriften lokal, keine externen Verweise. Optional ein Parameter `?t=<sekunden>` zum Anhalten bei Zeitpunkt t (für Standbilder und Prüfungen).

## Operationen

| Name | Kind | Parameter | Ergebnis |
|---|---|---|---|
| `video.blocks` | Read | — | `data` = Bausteine mit Dauer, Parametern, Formaten |
| `video.compose` | Read | `brand: object`, `block: string`, `format: "16x9" \| "9x16"`, `content: object` | `outputs`: eine HTML-Komposition. `data`: `{ duration, frames, fps }`. |
| `video.sequence` | Read | `brand`, `format`, `items: object` (Liste `{ block, content }`) | eine HTML-Komposition aus mehreren Bausteinen hintereinander, Übergänge an den Nahtstellen nach `motion-seam-continuity` |
| `video.render` | Change | `composition: string`, `container: "mp4" \| "webm-alpha"` | `NotAvailable` in v1 („Rendern erfolgt außerhalb der Werkstatt“) |

## Tests (Pflicht)

- Jeder Baustein × jedes Format: gültiges HTML, `data-duration` passt zur Tabelle, `frames = duration × fps`.
- Keine externen Verweise.
- `video.render` liefert `NotAvailable`, nicht `Done`.
