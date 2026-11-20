# Sprint 2 · Modul `checks`

**Ziel:** Messbare Prüfungen, die alle Module nutzen. Danach zeigt die Werkstatt zu jeder Marke echte Kontrastwerte.

## Lies zuerst

`contracts/modules/checks.md`, Bezug `getContrastRatio` in `examples/brand-package/brand-kit-export.ts`, `skills/creative-workflow/references/zeichen-haertetest.md`, `skills/creative-workflow/references/hausregeln.md` (Credits).

## Baue

1. Modul `src/packages/checks` mit allen Operationen aus dem Vertrag.
2. `brand-package` nutzt ab jetzt `checks.contrast` über dessen `index.ts`. Die interne Funktion aus Sprint 1 entfällt.
3. App: In der Markenansicht ein Abschnitt **Kontrast** mit allen Rollenpaaren: Vorschau „Aa“ in echten Farben, Wert mit zwei Nachkommastellen, Ziel, bestanden/nicht bestanden. In der Ausführen-Ansicht sind alle `checks.*` aufrufbar.
4. Bei den Logos: `checks.svg-minsize` für `logo-symbol.svg` bei 16 und 32 px, Ergebnis mit Gründen.

## Nicht tun

Keine Schätzungen, keine „Score“-Zahlen ohne Formel. Keine Farbkorrektur vorschlagen (das ist Sache der Markenwerkstatt). Nur messen und melden.

## Abnahme

- Tests aus `contracts/modules/checks.md` grün.
- Demo-Marke: Das Paar `secondary` (#C8A24A) auf `background` (#F5F1E8) wird gemessen und als „nicht bestanden für Text“ ausgewiesen. Prüfe den Wert selbst nach und schreib ihn in den Bericht.
- `PRUEFUNG.md` vollständig.
