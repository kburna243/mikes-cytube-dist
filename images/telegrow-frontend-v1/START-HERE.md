# TeleGrow · Frontend-Neubau, Bauauftrag v1

Stand: 29. November 2026.

**TeleGrow** ist eine deutschsprachige Plattform für Cannabis-Homegrowing nach dem Konsumcannabisgesetz (KCanG): öffentliche Wissens- und Datenseiten für Besucher, eine App für angemeldete Grower mit Zelten, Sensoren und Grow-Tagebuch, ein Admin-Bereich und eine Küchen-App für Rezepte mit selbst hergestellter Butter. Das Backend (FastAPI) läuft bereits und bleibt, wie es ist. **Du baust nur das Frontend neu**, sauber und aus einem Guss, für alle vier Welten.

| Welt | Wer | Pfad |
|---|---|---|
| Besucher | alle ab 18, ohne Konto | `/` |
| Grower-App | angemeldete Nutzer | `/app/*` |
| Admin | Rolle `admin` | `/admin/*` |
| Kitchen | alle ab 18, ohne Konto | `/kitchen/*` |

Gebaut wird **in fünf Sprints** (0 bis 4). Jeder Sprint ist ein eigener, abgeschlossener Auftrag. **Arbeite immer nur den Sprint ab, der dir gegeben wird.**

| Sprint | Inhalt |
|---|---|
| 0 | Gerüst: Vite-Projekt, Design-System, App-Rahmen mit allen vier Welten, API-Client mit Live- und Demo-Modus, Altersabfrage |
| 1 | Besucher · Daten: Startseite, Strains, Konzentrate, Clubs, Events |
| 2 | Besucher · Inhalte: News, Wissen (Links), Forum, Shop, Download, Support |
| 3 | Grower-App: Hub, Zelte, Klima, Grow-Tagebuch, Konto |
| 4 | Admin und Kitchen |

## Lesereihenfolge

1. `NORDSTERN.md`: wofür TeleGrow da ist, wer es nutzt, was es nie tun darf
2. `ARCHITEKTUR.md`: **verbindliche** Regeln für Technik, Ordner, API-Client und Demo-Modus
3. `BRAND.md` und `tokens.css`: Look, Farben, Schriften, Logo
4. `contracts/API.md`: alle Backend-Endpunkte nach Welt, mit Login-Pflicht. Dazu `contracts/types.ts` (Datentypen) und `contracts/api.ts` (bisheriger Client, **nur als Referenz**, siehe dort)
5. `fixtures/README.md`: Beispieldaten für den Demo-Modus
6. `examples/README.md`: übernehmbarer Code aus dem Bestand (Dosierungsrechner der Kitchen)
7. `sprints/SPRINT-<n>.md`: der aktuelle Auftrag
8. `PRUEFUNG.md`: gilt am Ende **jedes** Sprints

## Rohdateien

- Ordner: https://github.com/kburna243/mikes-cytube-dist/tree/main/images/telegrow-frontend-v1
- Raw-Basis: `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/<pfad>`
- Die heutige Seite zum Vergleich: https://servermitte.tailecbf0f.ts.net/telegrow (nur Inhalt als Orientierung, **nicht** den Look übernehmen)

## Die drei wichtigsten Regeln

1. **Ehrlich statt beeindruckend.** Was nicht wirklich funktioniert, heißt im UI „Demo“ oder „noch nicht verfügbar“. Keine erfundenen Messwerte, keine simulierten Sensoren, keine vorgetäuschten KI-Antworten. **Kein stiller Rückfall auf Demo-Daten**, wenn das Backend nicht antwortet: Dann zeigt die Seite einen Fehler mit „Erneut versuchen“.
2. **Alle Daten kommen über einen einzigen API-Client** (`src/api/`). Komponenten rufen nie selbst `fetch` auf. Der Demo-Modus ist ein ausdrücklicher Schalter und überall sichtbar.
3. **Rechtlich sauber.** Altersabfrage 18+ vor allen Inhalten, keine Konsumwerbung (KCanG § 6), keine Heilversprechen, Schriften nur lokal, keine Tracker, kein externes CDN.

## Lieferung je Sprint

- Lauffähiges Projekt: `npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run typecheck`, `npm run lint:rules` laufen fehlerfrei. **npm, nicht bun.**
- `SPRINT-<n>-BERICHT.md` im Projektwurzelordner: was gebaut wurde, was echt ist, was Demo ist, welche Prüfungen aus `PRUEFUNG.md` bestanden sind, was offen bleibt. Befehle, die du nicht ausführen konntest, stehen dort als „nicht ausgeführt“, nie mit erfundener Ausgabe. Nach jedem Sprint führen wir alle Befehle selbst aus.
