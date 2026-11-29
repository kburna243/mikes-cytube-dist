# Sprint 3 · Grower-App

Alles unter `/app/*`, nur angemeldet. Die App ist für das Handy gebaut: ein kurzer Blick am Morgen muss reichen.

## Hub `/app`

- Je Zelt eine Karte: Temperatur, Luftfeuchte, VPD, CO₂ (falls vorhanden) als `Stat` mit Zielbereich und Status in Worten („im Zielbereich“, „zu feucht“). Zeitpunkt der Messung sichtbar. Ist der Wert älter als 15 Minuten: „Sensor offline seit …“ statt aktueller Anzeige.
- Offene Hinweise der Pflanzenkamera (`/plantcam/alerts`) mit Quittieren.
- Letzter Tagebucheintrag.

## Zelte `/app/zelte`

Liste, anlegen, umbenennen, löschen (mit Bestätigung), aktives Zelt wählen. Einrichtung der Datenquelle (Home Assistant, MQTT, Tapo, manuell) über `/telemetry/config` als Schritt-für-Schritt-Ablauf mit „Verbindung testen“ (`/telemetry/test`). Zugangsdaten-Felder als Passwortfelder, nie im Klartext erneut anzeigen.

## Klima `/app/klima`

- Verlauf aus `/telemetry/history` für 1, 6 und 24 Stunden (mehr liefert das Backend nicht), mit Zielbereich als Band im Diagramm.
- VPD kurz erklären (Hilfetext).
- Geräte (Licht, Abluft …) aus `tapo-status`/`mqtt-status`: Schalten nur nach Bestätigung, danach Status neu lesen, nie optimistisch anzeigen. Fehler beim Schalten deutlich melden.

## Tagebuch `/app/tagebuch`

Einträge aus `/growlogs`: Tag, Phase (`Germination`, `Seedling`, `Vegetative`, `Flowering`, auf Deutsch angezeigt), Höhe, pH, EC, Dünger, Notiz. Anlegen und löschen. Fotos nur, wenn das Backend eine URL liefert; kein Bild-Upload, solange es keinen Endpunkt dafür gibt („noch nicht verfügbar“).

## Mehr `/app/mehr`

Konto (E-Mail, abmelden), gekoppelte Geräte (`/pair/devices`, entkoppeln mit Bestätigung), eigene Ausstattung und Setup-Planer (`/setup-planner/*`), eigene Bestellungen, Einstellungen.

## Tests

Offline-Erkennung ab 15 Minuten; Schalten zeigt erst nach erneutem Lesen „an“; Zielbereich-Status für Werte unter, in und über dem Bereich; Löschen fragt nach.
