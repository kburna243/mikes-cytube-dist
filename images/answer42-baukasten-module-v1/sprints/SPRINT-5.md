# Sprint 5 · Modul `schleuder`

**Ziel:** Das Modul `schleuder` nach `contracts/modules/schleuder.md`, mit Anbindung an veröffentlichte Shop-Angebote.

## Lies zuerst

`contracts/modules/schleuder.md`, `examples/schleuder/` (alle Dateien), `examples/README.md` (Abschnitt Schleuder: was nicht übernommen wird).

## Baue

1. `sql/22_schleuder.sql`.
2. `src/modules/schleuder/` mit Vorlagen, Platzhalter-Füllung, Zeichenlimits, ICS und Teiltexten als reine Funktionen mit Tests; Operationen nach Vertrag.
3. `campaign.draft_from_offer` über `ctx.modules.call('shop', 'offer.get', …)`.
4. Werkbank: Bereich **Kampagnen** (Liste, Fahrplan, Post bearbeiten, Kopieren, Kalender herunterladen) und der Knopf „Kampagne entwerfen“ bei veröffentlichten Angeboten im Shop-Katalog.

## Nicht tun

Kein Posten, keine Verbindung zu Plattformen, keine Bildgenerierung (Bilder kommen aus dem Vault bzw. vom Angebot). Keine Musik-Begriffe in den allgemeinen Vorlagen.

## Abnahme

- Tests aus `contracts/modules/schleuder.md`, dazu `tenant-isolation`.
- In der Werkbank: aus dem T-Shirt-Angebot aus Sprint 2 eine Kampagne entwerfen, `anchorDate` verschieben, `.ics` herunterladen. Das Öffnen in einem Kalenderprogramm prüft Answer 42; im Bericht als „durch Answer 42 zu prüfen“ führen.
- **Abschlussbericht** `UMZUG-IN-DEN-KERN.md` im Projektwurzelordner: je Modul die Dateien, die umziehen, die SQL-Dateien, alle Stellen, an denen sich das Projekt bewusst vom Kern unterscheidet (Test-Ausführer, Fakes, Systemakteur, `font_files`/`release_status` in `brand`), und was im Kern dafür fehlt.
- `PRUEFUNG.md` vollständig.
