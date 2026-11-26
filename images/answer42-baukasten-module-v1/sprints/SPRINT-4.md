# Sprint 4 · Modul `shop`, Teil Export

**Ziel:** Der statische Export `shop-export/v1` für die Kunden-Website, die Angebotsvorschau und die Web Component zum Einbetten. Abschnitt „Sprint 4 · Export“ in `contracts/modules/shop.md`.

## Lies zuerst

`contracts/modules/shop.md` (Abschnitt Export), `contracts/KERN-FAKES.md` (`brand`: `theme_css`, `font_files`, `contrast_warnings`), `skills/README.md`.

## Baue

1. `export.build` und `export.preview_offer`. HTML, CSS und JSON als **Strings** aus reinen Funktionen (Vorlagen-Funktionen, kein React, kein DOM im Modul). Bilder und Schriften als Base64 aus `vault` → `document.get`.
2. Eigener kleiner Markdown-Umwandler mit Maskierung, Preisformat, Steuertext als reine Funktionen mit Tests.
3. `embed-source.ts`: Quelltext der Web Component als String. Ein Test lädt ihn in einer DOM-Testumgebung (vitest mit `happy-dom` oder `jsdom` – eins davon als Testabhängigkeit, im Bericht begründet) und prüft, dass Karten aus einem Beispiel-`shop.json` entstehen.
4. Werkbank: Vorschau rechts im Angebots-Editor; **Website-Vorschau** im `<iframe sandbox>` mit abgefangenem Formular (als Systemakteur an `inquiry.submit`, gekennzeichnet); **Export herunterladen** als ZIP (fflate, nur in `src/werkbank/`).

## Nicht tun

Kein Hochladen auf einen Server, kein rsync, keine FTP-Zugänge. Kein Tracking, keine Analyse. Kein Schutz gegen KI-Crawler (eigenes Modul, später).

## Abnahme

- Tests aus `contracts/modules/shop.md` für Sprint 4.
- Der heruntergeladene Export lässt sich mit einem statischen Webserver öffnen und zeigt Katalog und Angebotsseiten im Markenlook der Fixture-Marke, mit lokalen Schriften (prüft Answer 42).
- Ein Test prüft `index.html` und eine Angebotsseite mit `axe-core` in der DOM-Testumgebung (Testabhängigkeit, im Bericht begründet): keine Verstöße bei Alternativtexten und Formular-Beschriftungen. Kontrast prüft Answer 42 im Browser.
- `PRUEFUNG.md` vollständig.
