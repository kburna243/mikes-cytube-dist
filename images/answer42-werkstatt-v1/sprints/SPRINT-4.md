# Sprint 4 · Modul `web`

**Ziel:** Eine eigenständige Website aus Marke, Inhalten und wenigen Einstellungen. Zwei Projekte mit derselben Vorlage sollen sichtbar verschieden aussehen, ohne dass jemand frei gestalten muss.

## Lies zuerst

`contracts/modules/web.md`, Bezug `examples/web/markenwerkstatt/website-renderer.ts`, `website-design.ts`, `examples/web/pitchraum/suggestions.ts`, `examples/web/pitchraum/layouts/*.tsx`. Regeln: `skills/creative-workflow/references/playbook-marke-ux.md`, `skills/motion-frequency-gate/SKILL.md`, `skills/frontend-antislop-preflight/SKILL.md`, `skills/design-brief-to-direction/SKILL.md`.

## Baue

1. Modul `src/packages/web` nach Vertrag. Achsen als **Daten** (Tabelle Achse → Wert → CSS-Variablen und Strukturregeln), nicht als verstreute if-Ketten.
2. `layout` (`raster`, `plakat`) und `dichte` (`luftig`, `kompakt`) voll ausgebaut, `typo` und `bewegung` je zwei Stufen.
3. App: Bereich **Website**, bewusst einfach gehalten:
   - **Schritt 1 – drei Fragen** (`web.suggest`). Ergebnis: vorbelegte Achsen mit Begründung.
   - **Schritt 2 – Sektionen und Inhalte:** an/aus, Reihenfolge per Hoch/Runter-Knopf, Textfelder.
   - **Schritt 3 – Vorschau** im `iframe` (`srcdoc`), Umschalter Desktop/Mobil.
   - **Feineinstellungen** (alle Achsen einzeln) liegen hinter einem aufklappbaren „Feineinstellungen“, nicht auf der ersten Ebene.
   - Download der Website als ZIP (`web.package` mit `apply`).
4. Die erzeugte Seite läuft per Doppelklick auf `index.html` ohne Server.

## Nicht tun

Kein Seitenbaukasten mit freier Positionierung. Keine Inhalte erfinden: Fehlt etwas, kommt ein sichtbarer Platzhalter „[fehlt: …]“. Keine externen Skripte, Fonts oder Bilder.

## Abnahme

- Tests aus `contracts/modules/web.md` grün.
- Bericht mit 4 Screenshots: `raster/luftig`, `raster/kompakt`, `plakat/luftig`, `plakat/kompakt`, jeweils mit Demo-Marke.
- Kontrast und `external-urls` für die erzeugte Seite bestanden (Werte im Bericht).
- Die Prüfliste `skills/frontend-antislop-preflight/SKILL.md` für die erzeugte Seite und die Werkstatt-UI durchgegangen, Ergebnis je Punkt im Bericht.
- `PRUEFUNG.md` vollständig.
