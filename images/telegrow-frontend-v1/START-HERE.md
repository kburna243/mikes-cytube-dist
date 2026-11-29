# TeleGrow · Frontend-Neubau, Bauauftrag v1

Stand: 29. November 2026.

**TeleGrow** ist eine deutschsprachige Plattform für Cannabis-Homegrowing nach dem Konsumcannabisgesetz (KCanG): öffentliche Wissens- und Datenseiten für Besucher, eine App für angemeldete Grower mit Zelten, Sensoren und Grow-Tagebuch, ein Admin-Bereich und eine Küchen-App für Rezepte mit selbst hergestellter Butter. Das Backend (FastAPI) läuft bereits und bleibt, wie es ist. **Du baust nur das Frontend neu**, sauber und aus einem Guss, für alle vier Welten.

| Welt | Wer | Pfad |
|---|---|---|
| Besucher | alle ab 18, ohne Konto | `/` |
| Grower-App | angemeldete Nutzer | `/app/*` |
| Admin | Rolle `admin` | `/admin/*` |
| Kitchen | alle ab 18, ohne Konto | `/kitchen/*` |

Gebaut wird **in Runden**. Runde 1 legt das Fundament: Design-System, Rahmen und **alle Seiten aller Bereiche** mit Beispieldaten. Die folgenden Runden schärfen je einen Schwerpunkt nach (`RUNDEN.md`). Der Auftrag für Runde 1 steht vollständig in `ARENA-PROMPT.md`; die übrigen Dateien hier sind die ausführliche Fassung zum Nachlesen.

## Lesereihenfolge

1. `NORDSTERN.md`: wofür TeleGrow da ist, wer es nutzt, was es nie tun darf
2. `ARCHITEKTUR.md`: **verbindliche** Regeln für Technik, Ordner, API-Client und Demo-Modus
3. `BRAND.md` und `tokens.css`: Look, Farben, Schriften, Logo
4. `contracts/API.md`: alle Backend-Endpunkte nach Welt, mit Login-Pflicht. Dazu `contracts/types.ts` (Datentypen) und `contracts/api.ts` (bisheriger Client, **nur als Referenz**, siehe dort)
5. `fixtures/README.md`: Beispieldaten für den Demo-Modus
6. `examples/README.md`: übernehmbarer Code aus dem Bestand (Dosierungsrechner der Kitchen)
7. `ARENA-PROMPT.md`: Auftrag Runde 1, `RUNDEN.md`: Folgerunden
8. `PRUEFUNG.md`: was nach den Runden geprüft wird

## Rohdateien

- Ordner: https://github.com/kburna243/mikes-cytube-dist/tree/main/images/telegrow-frontend-v1
- Raw-Basis: `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/<pfad>`
- Die heutige Seite zum Vergleich: https://servermitte.tailecbf0f.ts.net/telegrow (nur Inhalt als Orientierung, **nicht** den Look übernehmen)

## Die drei wichtigsten Regeln

1. **Ehrlich statt beeindruckend.** Was nicht wirklich funktioniert, heißt im UI „Demo“ oder „noch nicht verfügbar“. Keine erfundenen Messwerte, keine simulierten Sensoren, keine vorgetäuschten KI-Antworten. **Kein stiller Rückfall auf Demo-Daten**, wenn das Backend nicht antwortet: Dann zeigt die Seite einen Fehler mit „Erneut versuchen“.
2. **Alle Daten kommen über einen einzigen API-Client** (`src/api/`). Komponenten rufen nie selbst `fetch` auf. Der Demo-Modus ist ein ausdrücklicher Schalter und überall sichtbar.
3. **Rechtlich sauber.** Altersabfrage 18+ vor allen Inhalten, keine Konsumwerbung (KCanG § 6), keine Heilversprechen, Schriften nur lokal, keine Tracker, kein externes CDN.

## Lieferung je Runde

Ein lauffähiges Projekt in der Arena-Vorschau. Nach jeder Runde prüft Claude den Stand lokal (Build, Typen, Konsole, Netzwerk, Darstellung) und liefert die Rückmeldung für die nächste Runde.
