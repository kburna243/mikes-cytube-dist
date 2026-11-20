# Modul `web` (moduleVersion 0.1.0)

Erzeugt eine **eigenständige statische Website** (HTML + CSS + Assets als Dateien) aus Marke, Inhalten und Einstellungen.
Bezug: `examples/web/markenwerkstatt/website-renderer.ts` und `website-design.ts` (Website-Profil, HTML als String), `examples/web/pitchraum/suggestions.ts` (3-Fragen-Matcher), `examples/web/pitchraum/layouts/*.tsx` (Ideen für Layoutvarianten). Regeln: `skills/design-brief-to-direction/`, `skills/motion-frequency-gate/`, `skills/creative-workflow/references/playbook-marke-ux.md`, `skills/frontend-antislop-preflight/`.

## Ein Grundtemplate, variiert über Achsen

| Achse | Werte v1 | Wirkung |
|---|---|---|
| `layout` | `raster`, `plakat` | Raster: ruhige Spalten, Bildkacheln. Plakat: große Typo, ein starkes Bild, wenige Blöcke. |
| `dichte` | `luftig`, `kompakt` | Abstände und Zeilenlängen über `brand.scale.spacing` |
| `typo` | `ruhig`, `laut` | Skalierung der Überschriften über `brand.scale.fontSize` |
| `bewegung` | `aus`, `dezent` | `dezent`: nur Einblenden beim ersten Sichtbarwerden, respektiert `prefers-reduced-motion`. Keine Daueranimation. |

In v1 werden **`layout` und `dichte` voll ausgebaut**, `typo` und `bewegung` mit je zwei einfachen Stufen. Die Struktur muss weitere Achsen und Werte ohne Umbau aufnehmen (Achsen als Daten, nicht als if-Ketten im Template).

## Sektionen

`hero`, `ueber`, `angebot`, `galerie`, `kontakt`, `impressum` (Pflicht, Inhalt aus Parametern). Jede Sektion an/aus und sortierbar. Inhalte kommen als Parameter, nie erfunden; fehlt ein Pflichtinhalt, wird ein sichtbarer Platzhalter „[fehlt: …]“ gesetzt und gewarnt.

## Operationen

| Name | Kind | Parameter | Ergebnis |
|---|---|---|---|
| `web.axes` | Read | — | `data` = Achsen mit Werten und Beschreibung |
| `web.suggest` | Read | `answers: object` (`stimmung: "ruhig" \| "kraftvoll"`, `inhalt: "bild" \| "text"`, `umfang: "wenig" \| "viel"`) | `data` = vorgeschlagene Achsenwerte und Sektionen mit kurzer Begründung je Wert (wie `suggestions.ts`) |
| `web.build` | Read | `brand: object`, `site: object` (`axes`, `sections[]`, `content`, `lang: "de"`) | `outputs`: `index.html`, `styles.css`, `brand.css` (aus `brand-package.css`), Logo-SVGs. `data.checks`: Kontrast und `external-urls`. |
| `web.package` | Change | wie `build` + `name: string` | Probelauf: Dateiliste und Größe. Mit `apply`: `outputs` zusätzlich `site.zip` (Base64). |

## Regeln

- Ergebnis läuft **ohne Server und ohne Werkstatt**: relative Pfade, keine fremden Hosts, keine Skripte außer optional einem kleinen Inline-Skript für `bewegung: dezent`.
- Semantisches HTML, eine `h1`, Landmarken, Alt-Texte aus Parametern, `lang="de"`, Meta-Titel und -Beschreibung, Open-Graph-Tags.
- Kontrast nach WCAG 2.2 AA, gemessen über `checks`.
- Keine Glas-Effekte, keine Neon-Verläufe, keine austauschbaren Feature-Kachelreihen als Ersatz für Gestaltung.

## Tests (Pflicht)

- `web.suggest` ist deterministisch und begründet jeden Wert.
- Jede Kombination `layout × dichte` baut mit der Demo-Marke, Snapshot-Test.
- `external-urls` besteht für alle erzeugten Dateien.
- Sektion aus → nicht im HTML. Reihenfolge der Sektionen folgt dem Parameter.
