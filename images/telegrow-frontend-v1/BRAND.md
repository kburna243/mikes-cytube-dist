# Marke

## Logo

- `assets/telegrow-icon.svg`: Icon (Schaltkreis-Baum), für App-Icon, Favicon und kleine Stellen
- `assets/telegrow-logo.svg`: Logo
- `assets/telegrow-wordmark.png`: Schriftzug

Logo nicht nachzeichnen, nicht umfärben, nicht mit Effekten versehen. Name immer **TeleGrow** im Fließtext, im Logo wie gezeichnet.

## Farben

Die Grundfarben stehen in `tokens.css` (Tailwind-v4-`@theme`-Block, aus der heutigen Seite übernommen). Dunkles Grün-Schwarz als Fläche, ein kräftiges Mintgrün als einziger Akzent.

- Akzent (`secondary`, `#40e799`) für primäre Aktionen, aktive Navigation und Werte im Zielbereich. **Nicht** für Fließtext.
- Statusfarben für Messwerte brauchst du zusätzlich. Leg sie in `tokens.css` an und begründe sie im Bericht: im Zielbereich, Warnung, außerhalb, offline. Status nie **nur** über Farbe zeigen, immer auch mit Text oder Icon.
- Ein heller Modus ist kein Muss. Wenn du ihn baust, dann vollständig und mit AA-Kontrast.

## Schrift

- **Exo 2** für Überschriften und große Zahlen
- **Inter** für Text und Bedienung
- **JetBrains Mono** für Messwerte, Einheiten, IDs und Tabellenzahlen (tabellarische Ziffern)

## Formsprache und Ton

- Ruhig und präzise: klare Raster, großzügiger Weißraum, Karten mit feiner Kontur. Ein Werkzeug, kein Club-Flyer.
- **Bewusst weglassen:** Neon-Glow, Text-Glow, Glas-Effekte auf jeder Karte, endlose Laufschriften, Partikel, Effekt-Animationen ohne Funktion. Die heutige Seite übertreibt das, das soll weg.
- Bewegung nur, wo sie erklärt: Übergang zwischen Ansichten, neu eingetroffener Messwert. Kurz (150–250 ms), abschaltbar über `prefers-reduced-motion`.
- Bilder: Die Datenbanken haben meist keine Fotos. Gestalte Karten so, dass sie ohne Bild vollständig wirken. Keine KI-Bilder, keine Stockfotos, keine Cannabis-Klischees (Rauchwolken, Blätter-Muster).
- Ton: Du-Form, sachlich, freundlich, kurze Sätze. Fachbegriffe (VPD, EC, PPFD) beim ersten Auftreten kurz erklären (Tooltip oder Hilfetext).
