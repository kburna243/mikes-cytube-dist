# Texte zum Einfügen in arena.ai (WebDev)

Für Fried. Je Sprint ein neuer Auftrag, Ergebnis des vorigen Sprints als Grundlage weitergeben. `<BASIS>` = `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1` (Ordneransicht: `https://github.com/kburna243/mikes-cytube-dist/tree/main/images/telegrow-frontend-v1`).

## Sprint 0 (erster Auftrag)

```
Du baust das Frontend von TeleGrow neu, einer deutschen Plattform für Cannabis-Homegrowing (Besucher-Seite, Grower-App, Admin, Kitchen). Das Backend existiert und bleibt unverändert. Der vollständige Bauauftrag liegt hier: <BASIS>

Lies zuerst <BASIS>/START-HERE.md und halte die Lesereihenfolge dort ein. Arbeite NUR Sprint 0 ab (<BASIS>/sprints/SPRINT-0.md). Beginne nichts aus späteren Sprints.

Verbindlich sind ARCHITEKTUR.md, BRAND.md und PRUEFUNG.md. Endpunkte und Login-Pflicht stehen in contracts/API.md, Datentypen in contracts/types.ts. contracts/api.ts ist nur Referenz: Seinen stillen Demo-Rückfall und den Demo-Admin-Login übernimmst du NICHT.

Technik: Vite, React 19, TypeScript strict, Tailwind CSS v4, react-router-dom 7, lucide-react, recharts, vitest. npm, nicht bun. Schriften lokal über @fontsource, kein Google-Fonts-CDN. Kein KI-SDK, kein Express, kein Server, keine Tracker.

Ehrlich statt beeindruckend: keine erfundenen Werte, Demo nur ausdrücklich eingeschaltet und überall sichtbar gekennzeichnet.

Wenn du Befehle nicht ausführen kannst, schreib im Bericht bei jedem Befehl "nicht ausgeführt". Erfinde keine Ausgaben. Liefere am Ende SPRINT-0-BERICHT.md nach PRUEFUNG.md.
```

## Sprint 1 bis 4 (Folgeaufträge)

```
Weiter mit Sprint <n> des TeleGrow-Frontends: <BASIS>/sprints/SPRINT-<n>.md

Lies den Sprint und die dort genannten Dateien (Bauauftrag: <BASIS>/START-HERE.md). Arbeite nur diesen Sprint ab. Bestehende Tests müssen grün bleiben. Liefere SPRINT-<n>-BERICHT.md nach PRUEFUNG.md, mit den tatsächlichen Befehlsausgaben oder "nicht ausgeführt".
```

## Nach jedem Sprint (macht Claude)

Code aus Arena herunterladen, in einem frischen Ordner `npm install`, `npm run typecheck`, `npm test`, `npm run build`, `npm run lint:rules` selbst ausführen, die Oberfläche im Browser gegen die Live-API und im Demo-Modus ansehen und den Bericht gegen die Ausgaben prüfen. Erst dann der nächste Sprint.
