# Texte zum Einfügen in Google AI Studio

Für Fried. Je Sprint ein neuer Auftrag im selben AI-Studio-Projekt. `<BASIS>` = `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/answer42-baukasten-module-v1` (Ordneransicht: `https://github.com/kburna243/mikes-cytube-dist/tree/main/images/answer42-baukasten-module-v1`).

## Sprint 0 (erster Auftrag)

```
Du baust für Answer 42 drei neue Module für unseren Baukasten-Kern. Der vollständige Bauauftrag liegt hier: <BASIS>

Lies zuerst START-HERE.md und halte die Lesereihenfolge dort ein. Arbeite NUR Sprint 0 ab (sprints/SPRINT-0.md). Beginne nichts aus späteren Sprints.

Verbindlich: ARCHITEKTUR.md und PRUEFUNG.md. Die vier Dateien contracts/module-contract.*.ts übernimmst du unverändert (Zielnamen in contracts/VERTRAG.md). Deinen Test-Ausführer baust du nach examples/kern/executor.ts.

Wenn du keine Befehle ausführen kannst, schreib im Bericht bei jedem Befehl "nicht ausgeführt". Erfinde keine Ausgaben.

Technik: Vite, React 19, TypeScript strict, npm (nicht bun), PGlite als Datenbank. Kein Gemini-SDK, kein Express, kein Backend-Dienst, keine KI-Aufrufe.

Liefere am Ende SPRINT-0-BERICHT.md nach PRUEFUNG.md. Melde nichts als bestanden, was du nicht ausgeführt hast.
```

## Sprint 1 bis 5 (Folgeaufträge)

```
Weiter mit Sprint <n>: <BASIS>/sprints/SPRINT-<n>.md

Lies den Sprint und die dort genannten Dateien. Arbeite nur diesen Sprint ab. Bestehende Tests müssen grün bleiben. Liefere SPRINT-<n>-BERICHT.md nach PRUEFUNG.md, mit den tatsächlichen Befehlsausgaben.
```

## Nach jedem Sprint (macht Claude)

Code aus AI Studio herunterladen, in einem frischen Ordner `npm install`, `npm run typecheck`, `npm test`, `npm run build`, `npm run lint:rules` selbst ausführen und den Bericht gegen die Ausgaben prüfen. Erst dann der nächste Sprint.
