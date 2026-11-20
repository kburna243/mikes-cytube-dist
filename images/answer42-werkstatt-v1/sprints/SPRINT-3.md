# Sprint 3 · Modul `grafik`

**Ziel:** Aus jeder geladenen Marke entstehen Social-, Banner- und Print-Grafiken als SVG. Andere Marke rein, anderes Ergebnis raus. Keine Marke ist eingebaut.

## Lies zuerst

`contracts/modules/grafik.md`, Bezug `examples/grafik/noizy-werkstatt/` (`formats.ts`, `templates/*.ts`, `render.ts`, `draw.ts`, `export.ts`, `README.md`) und `examples/grafik/markenwerkstatt/brand-logo.ts`. Regeln: `skills/creative-workflow/references/zeichen-haertetest.md`, `skills/design-brief-to-direction/SKILL.md`.

Der Bezug zeichnet auf Canvas und hat die Marke eines Kunden fest eingebaut. Übernimm die Idee der Vorlagen und Formate, nicht die Technik und nicht die Farben.

## Baue

1. Modul `src/packages/grafik` mit allen Formaten, Vorlagen und Operationen aus dem Vertrag. Jede Vorlage mit den Varianten `ruhig` und `laut`.
2. Gestaltung der Vorlagen: klar, typografisch, mit echtem Weißraum. Logo nach Variantenleiter. Keine Verläufe, Glas- oder Neon-Effekte. Jede Vorlage muss mit **jeder** Marke funktionieren, also mit Farbrollen arbeiten, nicht mit festen Werten.
3. App: Bereich **Grafik**:
   - Vorlage, Format und Variante wählen, Inhalte eingeben, Vorschau als SVG.
   - Knopf „Alle Formate“ (`render-set`) zeigt die Formate nebeneinander.
   - Download als SVG. Optional PNG über ein Canvas **in der App**, mit korrekter dpi-Angabe: Pixel = mm / 25,4 × dpi.
   - Warnungen aus dem Ergebnis sichtbar an der Vorschau.
   - Knopf „Muster für Markenentscheidung“ (`grafik.mock`).
4. Ist die Marke Entwurf, trägt jede Vorschau sichtbar „ENTWURF“.

## Nicht tun

Kein Bildgenerator, keine Stockbilder, keine KI. Keine Texte erfinden außer dem gekennzeichneten Blindtext in `grafik.mock`.

## Abnahme

- Tests aus `contracts/modules/grafik.md` grün.
- Demo-Marke mit geänderter Primärfarbe (im Test) ergibt ein anderes SVG.
- `checks.external-urls` besteht für alle Ausgaben.
- Screenshot-Paar im Bericht: gleiche Vorlage, Demo-Marke Entwurf und freigegeben.
- `PRUEFUNG.md` vollständig.
