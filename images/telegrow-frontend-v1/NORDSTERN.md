# Nordstern

TeleGrow hilft Menschen in Deutschland, **legal, sicher und gut** zu Hause Cannabis anzubauen. Es ist Werkzeug und Nachschlagewerk, kein Lifestyle-Magazin. Die Oberfläche wirkt ruhig, präzise und vertrauenswürdig, wie ein gutes Messgerät mit freundlicher Bedienung.

## Die vier Welten

**Besucher** (ohne Konto): Jemand will wissen, welche Sorte zu seinem Zelt passt, wo der nächste Anbauverein ist oder welche Messe ansteht. Er sucht, filtert, vergleicht und kommt wieder. Wichtig sind schnelle Suche, gute Filter und klare Quellenangaben.
- Strain-Datenbank (rund 37.800 Sorten, Quelle Seedfinder, teils lückenhaft), Konzentrate, Anbauvereinigungen, Events
- News, Wissen (kuratierte Links), Forum (lesen ohne Konto, schreiben mit Konto), Shop (Zubehör, Anfragen statt Kasse, siehe Sprint 2), Download der Apps, Support

**Grower** (mit Konto): Jemand hat ein oder mehrere Zelte, Sensoren und will wissen, ob alles im grünen Bereich ist. Er schaut morgens kurz aufs Handy.
- Hub: Status aller Zelte auf einen Blick (Temperatur, Luftfeuchte, VPD, CO₂ mit Zielbereich)
- Zelte anlegen und wechseln, Klima-Verlauf (bis 24 h, mehr liefert das Backend nicht), Geräte schalten (Licht, Abluft), Grow-Tagebuch
- Konto und Einstellungen

**Admin** (Rolle `admin`): Betrieb der Plattform. Bestellungen bzw. Anfragen aus dem Shop, Fehlerberichte, Inhalte prüfen. Wenig Klicks, viel Übersicht.

**Kitchen** (ohne Konto): Rezepte mit selbst hergestellter Cannabis-Butter oder -Öl. Kern ist der **Dosierungsrechner**: Wie viel THC hat eine Portion? Hier geht Sicherheit vor allem anderen.

## Was TeleGrow nie tut

1. **Keine Inhalte vor der Altersabfrage.** 18+, einmal bestätigt, im Browser gemerkt.
2. **Keine Konsumwerbung.** Keine Aufforderung zum Konsum, keine Superlative über Wirkung, keine Rabattaktionen für Cannabis selbst. Sachlich informieren, ja; anpreisen, nein (KCanG § 6).
3. **Keine Heilversprechen.** Effekte aus der Datenbank sind Herstellerangaben und werden so gekennzeichnet.
4. **Keine erfundenen Daten.** Fehlt ein Wert (THC, Blütezeit), steht „keine Angabe“, nicht 0 und nicht geschätzt.
5. **Keine Daten an Dritte.** Keine Tracker, keine externen Schriften, keine CDNs, keine KI-Aufrufe aus dem Browser.
6. **Kein Täuschen über Zustand.** Ist ein Sensor offline, steht „offline seit …“, nicht der letzte Wert als aktuell.

## Erste Nutzerinnen (Orientierung, keine echten Daten)

- Besucherin, 34, erstes Zelt geplant, will eine Sorte mit kurzer Blütezeit und niedrigem Aufwand finden.
- Grower, 41, zwei Zelte mit Home-Assistant-Sensoren, schaut morgens am Handy aufs Klima.
- Admin, kümmert sich abends um Anfragen und Fehlerberichte.

Für Demo und Tests nimmst du die Daten aus `fixtures/`.
