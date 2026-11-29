# Sprint 4 · Admin und Kitchen

## Admin `/admin/*` (Rolle `admin`)

Das Backend hat dafür heute wenig (siehe `contracts/API.md`). Baue die Oberfläche so, dass sie mit den vorhandenen Endpunkten echt arbeitet und den Rest ehrlich als „noch nicht verfügbar“ zeigt:

- **Übersicht:** Systemstatus aus `/health` (Module), Zahl der Strains/Clubs/Events.
- **Bestellungen:** `/shop/orders`, Liste mit Status. Prüfe und berichte, ob der Admin alle oder nur eigene sieht.
- **Diagnose:** `/diagnostics/` und `/diagnostics/{id}`, Liste und Detail.
- **Fehlerberichte, Nutzer, Inhalte freigeben:** „noch nicht verfügbar“, im Demo-Modus mit klar gekennzeichneten Beispieldaten.

## Kitchen `/kitchen/*`

- **Rezepte:** aus `examples/kitchen/recipes.ts`, Filter nach Kategorie und Schwierigkeit, Detailansicht mit Zutaten und Schritten. Kochmodus mit Schritt-für-Schritt-Ansicht und Timern (Timer laufen nur, solange die Seite offen ist; das sagen).
- **Dosierungsrechner:** nach `examples/kitchen/calculator.ts` und den Sicherheitsregeln in `examples/README.md`. Eingaben mit Einheiten, Ergebnis mit Erklärung des Rechenwegs (aufklappbar).
- **Meine Infusionen und eigene Rezepte:** im Browser gespeichert, über ein Modul in `src/api/`; Hinweis, dass die Daten nur auf diesem Gerät liegen.
- **Kostenrechner:** nach `calculateCostComparison`.
- **Rechtlicher Hinweis** beim ersten Öffnen (bestätigen), danach im Footer erreichbar.
- KI-Rezeptgenerator: „noch nicht verfügbar“.

## Tests

Dosierungsrechner mit festen Werten gegen erwartete Ergebnisse (alle drei Stufen, Grenzwerte 5 und 15 mg genau), Warnung ab 15 mg sichtbar, Infusion speichern und wieder laden.
