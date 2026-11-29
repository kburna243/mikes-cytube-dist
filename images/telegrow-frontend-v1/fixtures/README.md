# Beispieldaten für den Demo-Modus

Kopiere die Dateien nach `src/api/demo/fixtures/`. Sie werden **nur** im Demo-Modus geladen (siehe `ARCHITEKTUR.md`).

| Datei | Herkunft | Inhalt |
|---|---|---|
| `strains.json` | echt, Live-API 29.11.2026 | `{total, items}`, 24 Sorten (gemischt: mit THC-Wert und ohne). `total` ist die echte Gesamtzahl. |
| `concentrates.json`, `events.json`, `clubs.json` | echt, Live-API | je 10–12 Einträge |
| `news.json`, `links.json` | echt, Live-API | Nachrichten, kuratierte Linksammlung |
| `shop-products.json`, `forum-threads.json` | Startdaten der Plattform | Demo-Produkte und -Threads, keine echten Nutzer |
| `demo-user.json`, `demo-admin.json` | erfunden | Demo-Konten (Rolle `user` bzw. `admin`) |
| `tents.json` | erfunden | zwei Zelte, eines aktiv |
| `telemetry-current.json` | erfunden | ein Messwert |
| `telemetry-history-24h.json` | erfunden | 48 Werte über 24 h im 30-Minuten-Takt mit Tag/Nacht-Wechsel, VPD aus Temperatur und Luftfeuchte gerechnet |
| `growlogs.json` | erfunden | zwei Tagebucheinträge |

Felder, die in echten Daten fehlen (`null`), bleiben auch in der Demo leer. Erfinde keine zusätzlichen Werte.
