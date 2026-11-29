# Sprint 2 · Besucher: Inhalte

## News `/news` und `/news/:id`

Liste mit Kategorien (falls vorhanden), Quelle und Datum an jedem Artikel. Externe Links öffnen mit `rel="noopener noreferrer"`. Academy-Artikel (`/news/academy`) als eigener Bereich „Lernen“.

## Wissen `/wissen`

Die kuratierten Links (`/links`) nach Kategorie, mit Suche. Kein Bild-Scraping fremder Seiten.

## Forum `/forum`

Lesen ohne Konto. Thread anlegen und antworten nur angemeldet (sonst Hinweis mit Login-Link). Eingaben als Text darstellen, nie als HTML.

## Shop `/shop`

Produkte aus `/shop/products` (Zubehör und Saatgut). Bestellung ist eine **Anfrage**: angemeldet über `POST /shop/orders`, ohne Zahlung, mit klarer Bestätigung „Anfrage gesendet, wir melden uns“. Sachliche Produkttexte, keine Rabatt-Countdowns, keine Wirkversprechen.

## Download `/download`

Hinweis auf die Android- und iOS-Apps. Links und Versionsangaben als Konstante in `src/config.ts` (wir tragen sie ein), keine erfundenen Versionsnummern oder Bewertungen.

## Support `/support`

Formular für Fehlerbericht/Frage über `POST /tickets/report`. Pflichtfelder sichtbar markiert, Bestätigung nach dem Senden, im Demo-Modus „wird nicht gesendet“.

## Tests

Forum-Schreiben ohne Login zeigt den Hinweis; Shop-Anfrage im Demo-Modus sendet nichts; Support-Formular validiert.
