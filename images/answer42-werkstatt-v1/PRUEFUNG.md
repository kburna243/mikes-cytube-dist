# Prüfung am Ende jedes Sprints

Alle Punkte gelten für jeden Sprint. Im `SPRINT-<n>-BERICHT.md` steht je Punkt **bestanden** oder **offen + Grund**, bei Befehlen mit der tatsächlichen Ausgabe (gekürzt ist in Ordnung). Nichts als bestanden melden, was nicht ausgeführt wurde.

## Befehle

1. `npm run typecheck`: 0 Fehler
2. `npm test`: alle Tests grün, Anzahl der Tests nennen
3. `npm run build`: erfolgreich
4. `npm run lint:rules`: 0 Verstöße. Das Skript prüft mindestens:
   - In `src/packages/**` kommen nicht vor: `window`, `document`, `localStorage`, `import.meta.env`, `process.env`, `Buffer`, `from "react"`, `fetch(`, `XMLHttpRequest`, `Math.random(`
   - In `src/packages/**` kein Import aus `src/app`
   - Kein Modul importiert ein anderes Modul an dessen `index.ts` vorbei
   - `import.meta.env` nur in `src/app/config.ts`
   - Im ganzen Projekt kein `fonts.googleapis.com`, `fonts.gstatic.com` und keine anderen CDN-Adressen in Quellcode oder erzeugten Dateien
   - Keine `setTimeout`/`setInterval` zum Vortäuschen von Arbeit (Fortschrittsbalken, künstliche Wartezeit)

## Ehrlichkeit

5. Jede Operation im Katalog ist entweder gebaut und getestet oder `available: false` und liefert `NotAvailable`.
6. Kein UI-Text behauptet etwas, das der Code nicht tut. Demo-Daten und Fakes sind sichtbar gekennzeichnet.
7. Keine erfundenen Zahlen. Jeder angezeigte Messwert stammt aus einer Rechnung im Code, die ein Test abdeckt.

## Vertrag

8. Jedes neue Modul hat `index.ts`, `API.md`, `catalog.ts`, `moduleVersion` und Tests.
9. `API.md` des Moduls stimmt mit dem tatsächlichen Katalog überein (Namen, Parameter, Arten). Abweichungen vom Vertrag in `contracts/modules/` sind im Bericht begründet.

## Gestaltung

10. Werkstatt-UI: Kontrast AA, Tastaturbedienung für alle Aktionen, sichtbarer Fokus, `prefers-reduced-motion` respektiert.
11. Die Prüfliste aus `skills/frontend-antislop-preflight/SKILL.md` für neue Oberflächen dieses Sprints durchgegangen.

## Bericht

12. Übernommene Stellen aus `examples/` mit Quelldatei genannt.
13. Neue Abhängigkeiten mit Begründung.
14. Offene Punkte und bekannte Schwächen ehrlich aufgelistet.
