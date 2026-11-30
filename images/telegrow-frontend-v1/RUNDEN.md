# Folgerunden in Arena

Runde 1 (`ARENA-PROMPT.md`) legt das Fundament. Danach wird in Runden nachgeschärft: jeweils das beste Ergebnis der vorigen Runde weiterführen, pro Runde **ein Schwerpunkt**, damit nichts kaputtgeht, was schon gut ist.

## Ablauf je Runde

1. Ergebnis der Runde herunterladen. Claude prüft es lokal (Build, Typen, Konsole, Netzwerk-Requests, Darstellung bei 390 px und Desktop, Regeln aus Abschnitt 4 des Runde-1-Prompts) und schreibt die Rückmeldung.
2. Rückmeldung mit der Vorlage unten in Arena geben.

## Vorlage

```
Runde <n> · Schwerpunkt: <Bereich oder Thema>

Behalte unverändert: <was gut ist, z. B. Design-System, Navigation, Strains-Liste>

Ändere:
1. <konkret, mit Seite und erwartetem Ergebnis>
2. …

Fehler aus der Prüfung:
- <Befund, z. B. „Konsolenfehler auf /clubs: …“, „THC zeigt 0 statt ‚keine Angabe‘“>

Alle Regeln aus Runde 1 gelten weiter (Altersabfrage, keine erfundenen Werte, Demo sichtbar, keine Tracker oder CDNs, Daten nur über src/api/). Ändere nichts außerhalb des Schwerpunkts, außer die Fehler oben.
```

## Vorgeschlagene Schwerpunkte

| Runde | Schwerpunkt |
|---|---|
| 2 | Besucher-Seite: Startseite, Strains (Filter, Steckbrief), Clubs, Events, Lesbarkeit und Hierarchie |
| 3 | Grower-App: Hub und Klima (Zielbereiche, Offline-Zustand, Diagramm, Schalten mit Bestätigung), Zelte, Tagebuch |
| 4 | Kitchen und Admin |
| 5 | Querschnitt: Barrierefreiheit, Leer- und Fehlerzustände, Mobil-Feinschliff, Übergänge |

Danach übernimmt Claude den Stand ins Repo, schaltet die API-Schicht auf live (`/api/...` des Backends) und baut die Prüfungen aus `PRUEFUNG.md` (Tests, Lint-Regeln).

## Tatsächlicher Verlauf

| Runde | Ergebnis |
|---|---|
| 1 | Fundament, Variante B gewählt |
| 2 | Premium-Oberfläche (`ARENA-PROMPT-RUNDE2.md`) |
| 3 | Lokal mit impeccable: Bildwelt aus `assets/bildwelt/`, Stand in `stand-runde3/` |
| 4 | Erlebnis (`ARENA-PROMPT-RUNDE4.md`): B als Basis, Ideen aus A lokal eingebaut, Stand in `stand-runde4/` |
