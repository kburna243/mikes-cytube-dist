# Sprint 5 · Modul `video`

**Ziel:** Markengerechte Video-Bausteine (Sting, Titelkarte, Bauchbinde, Übergang, Endkarte) als abspielbare HTML-Kompositionen in 16:9 und 9:16. Das Rendern zu MP4 passiert später außerhalb der Werkstatt.

## Lies zuerst

`contracts/modules/video.md`, Bezug `examples/video/noizy-packaging/` (`compositions/intro.html`, `lower.html`, `transition.html`, `outro.html`, `generate.mjs`, `sting.mjs`, `hyperframes.json`, `index.html`). Regeln: `skills/creative-workflow/references/playbook-motion.md`, `skills/motion-seam-continuity/SKILL.md`, `skills/creative-workflow/references/production-standard.md` (Abschnitt Video).

Die Bezugskompositionen nutzen ein Format mit Zeitangaben in `data-*`-Attributen. Halte dich an dieses Prinzip: Jede Szene hat Start und Dauer, jede Bewegung ist aus der Zeit bestimmbar.

## Baue

1. Modul `src/packages/video` nach Vertrag. Jeder Baustein hat ein eigenes Layout für 16:9 und für 9:16.
2. Bewegung: ruhig, gezielt, mit klarer Richtung. Keine Wackel- oder Glitch-Effekte. Gleiche Bewegungsrichtung an Nahtstellen (`video.sequence`).
3. App: Bereich **Video**:
   - Baustein und Format wählen, Inhalte eingeben.
   - Vorschau im `iframe` mit Abspielen, Pause und einem Zeitregler, der `?t=` setzt.
   - Filmstreifen mit Standbildern bei 0 %, 25 %, 50 %, 75 % und 100 % der Dauer.
   - Sequenz aus mehreren Bausteinen zusammenstellen.
   - Download der HTML-Komposition. Der Knopf „Als MP4 rendern“ ist sichtbar, aber zeigt das ehrliche Ergebnis `NotAvailable` von `video.render`.

## Nicht tun

Kein Rendern im Browser zu MP4 (kein ffmpeg.wasm, kein MediaRecorder als Ersatz). Keine Musik. Keine externen Schriften oder Bibliotheken in der Komposition.

## Abnahme

- Tests aus `contracts/modules/video.md` grün.
- Bericht: Filmstreifen von `sting` und `bauchbinde` in beiden Formaten (Screenshots).
- Jede Komposition hält bei `?t=` sauber an, zwei Aufrufe mit gleichem `t` zeigen dasselbe Bild.
- `PRUEFUNG.md` vollständig.
