# Answer 42 Baukasten – neue Module, Bauauftrag v1

Stand: 26. November 2026.

Answer 42 hat einen **Baukasten-Kern**: ein Monorepo, in dem jedes Fachmodul hinter **einem gemeinsamen Modulvertrag** steht. Der Kern bringt Login (Zitadel), Mandantentrennung in Postgres (Row-Level Security), Freigaben nach dem Vier-Augen-Prinzip und ein Prüfprotokoll mit. Es gibt dort schon 14 Module, unter anderem `crm` (Kontakte), `brand` (Markenprofil) und `vault` (Dateiablage).

Dieses Paket beschreibt **drei neue Module**, die in den Kern kommen:

| Modul | Aufgabe |
|---|---|
| `deals` | Verkaufschancen mit einer Pipeline, deren Stufen der Mandant selbst festlegt |
| `shop` | Produkte und Dienstleistungen anlegen, veröffentlichen, Anfragen annehmen, statischer Export für die Kunden-Website |
| `schleuder` | Content-Fahrplan: aus einem Anlass (neues Angebot, Termin) wird ein Kampagnenplan mit Posts je Plattform und Kalenderexport |

**Den Kern baust du nicht nach.** Du bekommst seinen Vertrag als Datei (`contracts/module-contract.types.ts`) und baust die Module so, dass sie später **ohne Umbau** in den Kern umziehen. Die Oberfläche, die du baust, ist eine **Werkbank zum Ausprobieren**; im Kern bekommen die Module später ihre Seiten in der bestehenden Next.js-App.

Gebaut wird **in sechs Sprints** (0 bis 5). Jeder Sprint ist ein eigener, abgeschlossener Auftrag. **Arbeite immer nur den Sprint ab, der dir gegeben wird.** Beginne nichts aus späteren Sprints.

| Sprint | Inhalt |
|---|---|
| 0 | Gerüst: Vite-Projekt, Vertrag, Test-Ausführer, Datenbank im Browser (PGlite), Fake-Kern (`crm`, `brand`, `vault`) |
| 1 | `deals` |
| 2 | `shop` · Katalog (Angebote, Varianten, Dienstleistungsoptionen, Kategorien, Bilder, Veröffentlichen) |
| 3 | `shop` · Anfragen (Anfrage annehmen → Kontakt im CRM → Deal) |
| 4 | `shop` · Export `shop-export/v1` und Einbett-Schnipsel |
| 5 | `schleuder` |

## Lesereihenfolge

1. `NORDSTERN.md`: Warum es die Module gibt und wie sie zusammenspielen.
2. `ARCHITEKTUR.md`: **verbindliche** Regeln für Ordner, Technik und den späteren Umzug in den Kern.
3. `contracts/VERTRAG.md`: wie der Modulvertrag funktioniert (Probelauf, Freigabe, Ausführen, Prüfen). Dazu die vier Dateien `contracts/module-contract.*.ts`. **Sie sind unverändert aus dem Kern kopiert. Du änderst sie nicht.** Als Vorlage für deinen Test-Ausführer: `examples/kern/executor.ts`.
4. `contracts/KERN-FAKES.md`: welche Operationen der bestehenden Kern-Module du aufrufen darfst und wie du sie nachbildest.
5. `contracts/modules/<modul>.md`: der Vertrag des Moduls im aktuellen Sprint.
6. `examples/README.md`: **echter Code aus unseren Projekten** als Bezug, mit Hinweisen, was übernommen wird und was nicht.
7. `skills/README.md`: unsere Design-Regeln für die Oberfläche.
8. `fixtures/README.md`: fiktive Mandanten und Daten für Tests und Demo.
9. `sprints/SPRINT-<n>.md`: der aktuelle Auftrag.
10. `PRUEFUNG.md`: Prüfungen, die am Ende **jedes** Sprints gelten.

## Rohdateien

- Repository: https://github.com/kburna243/mikes-cytube-dist/tree/main/images/answer42-baukasten-module-v1
- Raw-Basis: `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/answer42-baukasten-module-v1/<pfad>`

## Die drei wichtigsten Regeln

1. **Ehrlich statt beeindruckend.** Was nicht wirklich funktioniert, heißt im UI „Demo“ oder „noch nicht verfügbar“. Keine erfundenen Messwerte, keine simulierten Logs, keine künstlichen Wartezeiten, keine vorgetäuschten KI-Ergebnisse.
2. **Alles läuft über den Modulvertrag.** Jede Fachfunktion ist eine Operation in `defineModule(...)`. Die Oberfläche ruft Operationen nur über den Test-Ausführer auf, nie eine Modulfunktion direkt.
3. **Echtes SQL, echte Mandantentrennung.** Jede Tabelle hat `tenant_id` und eine RLS-Richtlinie wie im Kern. Ein Test beweist je Modul, dass Mandant A die Daten von Mandant B nicht sieht.

## Lieferung je Sprint

- Lauffähiges Projekt: `npm install`, `npm run dev`, `npm run build`, `npm test`, `npm run typecheck`, `npm run lint:rules` müssen fehlerfrei laufen. **npm, nicht bun.** `package-lock.json` gehört dazu, wenn du `npm install` ausführen kannst.
- `SPRINT-<n>-BERICHT.md` im Projektwurzelordner: was gebaut wurde, was echt ist, was Demo ist, welche Prüfungen aus `PRUEFUNG.md` bestanden sind, was offen bleibt. Befehle, die du nicht ausführen konntest, stehen dort als „nicht ausgeführt“, nie mit erfundener Ausgabe. Answer 42 führt nach jedem Sprint alle Befehle selbst aus.
