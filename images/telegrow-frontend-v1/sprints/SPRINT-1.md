# Sprint 1 · Besucher: Daten

## Startseite `/`

Kurz und nützlich, kein Werbe-Hero: Suchfeld für Sorten, je eine Kachel mit echter Zahl für Strains (`total`), Clubs, kommende Events, dazu die drei neuesten News. Zahlen kommen aus der API, nicht aus dem Text.

## Strains `/strains` und `/strains/:id`

- Suche (`q`), Filter Typ, Schwierigkeit, THC von–bis, Sortierung; alles als Query-Parameter am Backend und in der URL (teilbar, Zurück-Taste funktioniert).
- Seitenweise laden (Standard 24), Gesamtzahl anzeigen.
- Karte: Name, Breeder, Typ, Blütezeit, THC/CBD wenn vorhanden, sonst „keine Angabe“.
- Detailseite: alle vorhandenen Felder in klarer Gliederung (Steckbrief, Anbau, Cannabinoide, Aroma/Effekte „laut Quelle“), Quelle mit Link (`source_url`) und `license_note`, Stand (`scraped_at`).
- Wenn ein Filter (z. B. THC) wegen fehlender Daten fast nichts findet, sag das: „Nur wenige Sorten haben einen THC-Wert in der Quelle.“

## Konzentrate `/concentrates`

Liste mit Suche und Typ-Filter, Detail als ausklappbare Karte oder eigene Seite.

## Clubs `/clubs`

Liste mit Suche und Stadt-Filter, Detail mit Adresse, Mitgliedschaftsangaben, Quelle. Eine Karte ist **optional** und nur mit selbst gehosteten Kacheln oder ganz ohne Kartendienst; kein Google Maps, kein externes Kartenskript. Ohne Karte: Link „in OpenStreetMap öffnen“.

## Events `/events`

Kommende zuerst, vergangene getrennt; Datum, Ort, Quelle. Export eines Events als `.ics`-Datei (im Browser erzeugt).

## Tests

Filter in der URL, Seitenwechsel, „keine Angabe“ bei fehlenden Werten, `.ics`-Inhalt eines Events.
