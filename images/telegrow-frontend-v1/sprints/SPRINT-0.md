# Sprint 0 · Gerüst

Ziel: ein Rahmen, in dem alle vier Welten schon erreichbar sind und der Datenweg (live/demo) steht. Fachseiten sind noch Platzhalter mit ehrlichem Text („kommt in Sprint n“).

## Bauen

1. Vite-Projekt nach `ARCHITEKTUR.md` (Ordner, `config.ts`, `VITE_BASE`, `VITE_API_BASE`), Schriften über `@fontsource`, `tokens.css` eingebunden, Logo aus `assets/`.
2. **Design-Grundbausteine** in `src/design/`: Button (primär, sekundär, Gefahr), Card, Badge, Field/Input/Select, Tabs, Table, `Stat` (Wert, Einheit, Zielbereich, Status mit Text), `DataState` (lädt, Fehler mit „Erneut versuchen“, leer mit Erklärung, Daten). Eine interne Seite `/design` zeigt alle Bausteine in allen Zuständen.
3. **Rahmen je Welt**:
   - Besucher: Kopfzeile mit Logo und Navigation (Strains, Clubs, Events, News, Wissen, Forum, Shop), mobil als Menü; Footer mit Impressum, Datenschutz, Demo-Schalter.
   - Grower-App: untere Navigation (Hub, Zelte, Klima, Tagebuch, Mehr), ab 1024 px Seitenleiste; oben das aktive Zelt.
   - Admin: Seitenleiste, schlicht.
   - Kitchen: eigene Kopfzeile, Navigation Rezepte, Rechner, Meine Infusionen.
4. **Altersabfrage** vor allem (18+), Bestätigung im Browser gemerkt über ein Modul in `src/api/`.
5. **API-Client** nach `ARCHITEKTUR.md`: `client.ts`, `session.ts`, `mode.ts`, Demo-Lader mit allen Fixtures, Login/Registrierung/Abmelden, `GET /auth/me`, Routenschutz für `/app/*` und `/admin/*`.
6. `scripts/lint-rules.mjs` mit allen Regeln aus `PRUEFUNG.md` Punkt 5.

## Tests (mindestens)

- Live-Modus, Netzwerkfehler → Fehlerzustand, kein Demo-Inhalt, kein Login (PRÜFUNG 6 und 7)
- Demo-Modus über `?demo=1` → Banner sichtbar, Demo-Login funktioniert
- `/admin` ohne Rolle `admin` → Weiterleitung mit Hinweis
- Altersabfrage erscheint beim direkten Aufruf von `/strains`

## Nicht in diesem Sprint

Fachinhalte der Welten.
