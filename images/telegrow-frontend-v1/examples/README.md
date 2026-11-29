# Code aus dem Bestand

## `kitchen/`: aus der bisherigen Kitchen-App

| Datei | Übernehmen? |
|---|---|
| `calculator.ts` | **Ja, die Rechnung unverändert.** `calculateDosage` und `calculateCostComparison` sind die fachliche Grundlage des Dosierungsrechners. Schreib dazu Tests mit festen Eingaben und erwarteten Ausgaben. Änderst du etwas an der Formel, begründe es im Bericht. |
| `types.ts` | Ja, als Grundlage für `src/worlds/kitchen/types.ts`. |
| `recipes.ts` | Ja, als Rezeptbestand. Rezepte nicht umschreiben, Dosierungsangaben nicht ändern. |
| `storage.ts` | Nur das Prinzip (eigene Rezepte, Infusionen, Toleranzstufe, rechtlicher Hinweis bestätigt). Speicherzugriff gehört in ein Modul unter `src/api/`, nicht in Komponenten. |

Die alte App hatte zusätzlich einen KI-Rezeptgenerator mit Gemini-Schlüssel im Browser. Der wird **nicht** übernommen.

## Sicherheit beim Dosierungsrechner

- Ergebnis immer mit Einheit (mg THC pro Portion) und mit dem Hinweis, dass der Wert eine **Schätzung** aus den eingegebenen Daten ist.
- Die Grenzwerte aus `calculator.ts` bleiben: unter 5 mg mild, 5 bis unter 15 mg mittel, ab 15 mg stark. Ab 15 mg eine deutliche Warnung, nicht nur farbig.
- Die Texte `dosageLabel` und `dosageDescription` darfst du sachlicher formulieren. Sie beschreiben die Stärke, nicht eine angenehme Wirkung (also nicht „körperliches Wohlbefinden“).
- Der Hinweis „langsam anfangen, Wirkung tritt verzögert ein (bis zu 2 Stunden)“ steht beim Ergebnis, nicht versteckt.
- Kein Wort wie „perfekte Dosis“ oder „sicher“.
