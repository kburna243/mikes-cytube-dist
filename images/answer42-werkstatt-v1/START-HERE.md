# Answer 42 Werkstatt – Bauauftrag v1

Stand: 20. November 2026.

Answer 42 hat bereits eine **Markenwerkstatt**, eine eigene App, in der Marken entstehen und freigegeben werden. Sie exportiert ein **Brand-Kit** (ZIP mit Tokens, Logos, Voice und mehr). Dieses Paket beschreibt die **Werkstatt** dahinter: Sie liest das Brand-Kit und erzeugt daraus Grafik und Websites, später auch Video und Audio.

**Die Markenwerkstatt wird hier NICHT nachgebaut.** Ihr Export ist die Eingabe.

Gebaut wird **Modul für Modul in acht Sprints** (0 bis 7). Jeder Sprint ist ein eigener, abgeschlossener Auftrag. **Arbeite immer nur den Sprint ab, der dir gegeben wird.** Beginne nichts aus späteren Sprints.

| Sprint | Modul |
|---|---|
| 0 | Gerüst und `core` (API-Schicht, Katalog, Probelauf, Freigaben) |
| 1 | `brand-package` (Brand-Kit der Markenwerkstatt lesen) |
| 2 | `checks` (Kontrast, Kleinstgröße, Credits, externe URLs) |
| 3 | `grafik` (Social, Banner, Print als SVG) |
| 4 | `web` (Website-Grundtemplate mit Einstellungsachsen) |
| 5 | `video` (Kompositionen in 16:9 und 9:16) |
| 6 | `audio` (Signet, Lautheit, Wasserzeichen) |
| 7 | Projekte, gebuchter Umfang, Fakes, CLI |

## Lesereihenfolge

1. `NORDSTERN.md`: Ziel und Ablauf. Warum es die App gibt.
2. `ARCHITEKTUR.md`: **verbindliche** Regeln für Struktur, Technik und den späteren Umzug nach Next.js.
3. `contracts/API.md`: der Vertrag aller Module (Ergebnisobjekt, Katalog, Probelauf, Freigaben).
4. `contracts/MARKENPAKET.md`: was im Brand-Kit der Markenwerkstatt steht und wie es gelesen wird.
5. `contracts/modules/<modul>.md`: der Vertrag des Moduls im aktuellen Sprint.
6. `examples/README.md`: **echter Code aus unseren bestehenden Projekten** als Bezug je Modul, mit Hinweisen, was übernommen wird und was nicht.
7. `skills/README.md`: unsere Design-Skills. Sie gelten für alles, was die Module erzeugen, und für die Oberfläche.
8. `fixtures/demo-export/`: ein Brand-Kit einer **fiktiven** Marke „Lichtung“, so aufgebaut wie ein echter Export.
9. `sprints/SPRINT-<n>.md`: der aktuelle Auftrag.
10. `PRUEFUNG.md`: Prüfungen, die am Ende **jedes** Sprints gelten.

## Rohdateien

- Repository: https://github.com/kburna243/mikes-cytube-dist/tree/main/images/answer42-werkstatt-v1
- Raw-Basis: `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/answer42-werkstatt-v1/<pfad>`

## Die drei wichtigsten Regeln

1. **Ehrlich statt beeindruckend.** Was nicht wirklich funktioniert, heißt im UI „Demo“ oder „noch nicht verfügbar“. Keine erfundenen Messwerte, keine simulierten Logs, keine künstlichen Wartezeiten, keine vorgetäuschten KI-Ergebnisse. Ein Modul, das noch nicht gebaut ist, antwortet mit `status: "NotAvailable"`.
2. **Alles läuft über den Vertrag.** Die Oberfläche ruft Module nur über `contracts/API.md` auf.
3. **Vite heute, Next.js morgen.** Halte dich an `ARCHITEKTUR.md`, damit die Module ohne Umbau in ein Next.js-Monorepo wandern können.

## Lieferung je Sprint

- Lauffähiges Projekt: `npm install`, `npm run dev`, `npm run build`, `npm test` laufen fehlerfrei.
- `SPRINT-<n>-BERICHT.md` im Projektwurzelordner: was gebaut wurde, was echt ist, was Demo ist, welche Prüfungen aus `PRUEFUNG.md` bestanden sind (mit Befehlsausgabe), was offen bleibt.
