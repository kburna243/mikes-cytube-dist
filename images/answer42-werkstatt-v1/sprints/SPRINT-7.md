# Sprint 7 · Projekte, gebuchter Umfang, Fakes und CLI

**Ziel:** Aus den einzelnen Modulen wird eine Werkstatt. Ein Projekt hat eine Marke, einen gebuchten Umfang und durchläuft die Stufen mit Tor. Andere Programme und Agenten können die Module ohne UI nutzen.

## Lies zuerst

`NORDSTERN.md` (Stufen, Tore, Umfang), `contracts/API.md` (Fake-Module), `ARCHITEKTUR.md` (`scripts/cli.ts`).

## Baue

1. **Projekte** im `ProjectStore`: Name, Kunde, Marke (importiertes `BrandPackage`), gebuchter Umfang, Ergebnisse.
2. **Gebuchter Umfang:** Schalter je Modul (`grafik`, `web`, `video`, `audio`). Nur gebuchte Bereiche erscheinen im Projekt. Ein Modul, das nicht gebucht ist, ist nicht versteckt aufrufbar.
3. **Stufen-Navigation:** 1 Marke → 2 Assets → 3 Produkte. Stufe 2 und 3 zeigen bei nicht freigegebener Marke ein deutliches Band „Entwurf: Marke noch nicht freigegeben“. Arbeiten ist trotzdem möglich, aber jede Ausgabe ist als Entwurf gekennzeichnet (das tun die Module bereits).
4. **Ergebnisse je Projekt:** Liste aller Ausgaben mit Modul, Operation, Markenversion, Datum und Credits. „Alles herunterladen“ als ZIP mit `CREDITS.md`.
5. **Neu erzeugen:** Wird eine neuere Markenversion geladen, bietet das Projekt „Alle Ergebnisse mit Version x neu erzeugen“ an (Probelauf zeigt die Liste, dann `apply`).
6. **Fakes:** unter `src/fakes/` je Fachmodul eine Fassung mit festen Antworten nach demselben Vertrag. Schalter in der App „Demo-Daten (Fakes)“, sichtbar im Kopf. Ein Verbrauchertest (`tests/consumer.test.ts`) nutzt nur Fakes.
7. **CLI:** `scripts/cli.ts`: liest ein JSON `{ "operation", "params", "options" }` von stdin, schreibt das `OperationResult` als JSON auf stdout. Aufruf `npx tsx scripts/cli.ts < anfrage.json`. Dateien als Parameter: Pfad zu einem Ordner wird von der CLI eingelesen (nur in der CLI, nicht im Modul).

## Nicht tun

Keine Konten, kein Login, kein Server. Keine Löschung ohne Rückfrage. Kein automatisches Neu-Erzeugen ohne Probelauf.

## Abnahme

- Durchgang im UI: Projekt anlegen, Demo-Marke Entwurf laden, Umfang `grafik` + `web`, eine Grafik und eine Website erzeugen. Dann die freigegebene Marke laden, „neu erzeugen“, ZIP mit `CREDITS.md` herunterladen. Screenshots im Bericht.
- `echo '{"operation":"operations"}' | npx tsx scripts/cli.ts` gibt den Katalog als JSON aus.
- `tests/consumer.test.ts` grün, ohne einen echten Renderer aufzurufen.
- `PRUEFUNG.md` vollständig.
- Abschlussbericht `SPRINT-7-BERICHT.md` zusätzlich mit einer Liste: Was ist an jedem Modul echt, was Demo, was `NotAvailable`.
