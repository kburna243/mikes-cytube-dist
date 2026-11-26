# Sprint 2 · Modul `shop`, Teil Katalog

**Ziel:** Angebote (Produkte und Dienstleistungen), Kategorien, Bilder über den Vault, Einstellungen und Veröffentlichen mit Pflichtprüfung und Freigabe. Abschnitt „Sprint 2 · Katalog“ in `contracts/modules/shop.md`.

## Lies zuerst

`contracts/modules/shop.md` (ganz, damit das Datenmodell schon für Sprint 3 und 4 passt), `contracts/KERN-FAKES.md` (`brand`, `vault`), `skills/README.md`.

## Baue

1. `sql/21_shop.sql` mit **allen** Tabellen aus dem Vertrag (auch `shop_inquiries`), damit Sprint 3 keine Migration braucht.
2. `src/modules/shop/` mit den Operationen aus „Sprint 2 · Katalog“. `export.preview_offer` gehört zu Sprint 4 und fehlt noch.
3. Slug-Regel und Pflichtprüfung als reine Funktionen in eigenen Dateien, mit eigenen Tests.
4. Werkbank: **Katalog**, **Angebot bearbeiten** in drei Schritten (ohne Vorschau, die kommt in Sprint 4), **Veröffentlichen** mit Prüfliste, **Shop-Einstellungen**. Bilder hochladen geht über `media.upload_and_attach`; Dateiauswahl und Umwandlung in Base64 nur in `src/werkbank/`.

## Nicht tun

Keine Anfragen, kein Export, kein Warenkorb, kein Lagerbestand, keine Bezahlung. Kein Bildbearbeiten (Zuschneiden, Skalieren).

## Abnahme

- Tests aus `contracts/modules/shop.md`, soweit sie Sprint 2 betreffen, dazu `tenant-isolation`.
- In der Werkbank: Mandant „Klangwerk“ (Fixtures) legt ein T-Shirt mit drei Größen und eine Dienstleistung „Auftritt 2 Stunden“ an. Veröffentlichen scheitert zuerst sichtbar an der nicht freigegebenen Marke (Fixture-Marke auf `entwurf` stellen), dann nach Freigabe der Marke an fehlendem Bild, dann klappt es über eine Freigabe durch Nutzer B.
- `PRUEFUNG.md` vollständig.
