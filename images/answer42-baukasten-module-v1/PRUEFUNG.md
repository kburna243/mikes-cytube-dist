# Prüfung am Ende jedes Sprints

Alle Punkte gelten für jeden Sprint. Im `SPRINT-<n>-BERICHT.md` steht je Punkt **bestanden** oder **offen + Grund**, bei Befehlen mit der tatsächlichen Ausgabe (gekürzt ist in Ordnung). Nichts als bestanden melden, was nicht ausgeführt wurde.

## Befehle

**Wenn du in deiner Umgebung keine Befehle ausführen kannst**, schreib bei jedem Befehl „nicht ausgeführt“ in den Bericht. Answer 42 führt sie danach lokal aus. Erfinde keine Ausgaben. Wenn du sie ausführen kannst, gehört die tatsächliche Ausgabe in den Bericht.

1. `npm install` aus einem frischen Stand ohne `node_modules`: fehlerfrei, `package-lock.json` vorhanden, kein `bun.lockb`
2. `npm run typecheck`: 0 Fehler
3. `npm test`: alle Tests grün, Anzahl der Tests nennen. Tests laufen gegen **PGlite mit den echten SQL-Dateien**, nicht gegen nachgebaute SQL-Erkennung.
4. `npm run build`: erfolgreich
5. `npm run lint:rules`: 0 Verstöße. Das Skript (kleines Node-Skript, keine neue Abhängigkeit) prüft mindestens:
   - In `src/modules/**` und `src/kern-fakes/**` kommen nicht vor: `window.`, `localStorage`, `sessionStorage`, `import.meta.env`, `process.env`, `fetch(`, `XMLHttpRequest`, `Math.random(`, `setTimeout(`, `setInterval(`, `node:`, Importe aus `react`. Für den DOM-Zugriff: `document` gefolgt von `.`, aber **nicht** in einem String oder nach einem Punkt (Regex `(?<!['".\w])document\s*\.`). Die Operationsnamen `'document.upload'` und `'document.get'` sind damit erlaubt.
   - `src/modules/<a>` importiert nichts aus `src/modules/<b>`, nichts aus `src/kern-fakes`, nichts aus `src/werkbank`, nichts aus `src/fixtures`
   - Module importieren den Vertrag nur über `src/contract/index.ts`
   - `src/contract/types.ts`, `module.ts`, `registry.ts`, `validation.ts` haben nach Umwandlung CRLF → LF die SHA-256-Werte aus `contracts/kern-src.sha256-lf.txt` (Werte im Skript fest hinterlegt)
   - In SQL-Dateien hat jede `CREATE TABLE` außer `tenants` eine Spalte `tenant_id` und dazu `ENABLE ROW LEVEL SECURITY`, `FORCE ROW LEVEL SECURITY` und eine `CREATE POLICY`
   - Kein `DROP TABLE`, kein `TRUNCATE` in `sql/`, kein `GRANT` in `sql/2*.sql`
   - SQL in Modulen nur mit Platzhaltern: kein `query(` mit Template-String, der `${` enthält. Die Prüfung läuft über den ganzen Aufruf bis zur schließenden Klammer, nicht zeilenweise.
   - `import.meta.env` nur in `src/werkbank/config.ts`
   - Im ganzen Projekt (Quellcode und erzeugte Dateien) kein `fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr`, `unpkg.com`, `cdnjs`

## Mandantentrennung

6. Je Modul ein Test `tenant-isolation`: zwei Mandanten, Daten in A anlegen, aus B weder lesen noch ändern noch löschen können. Läuft über den Ausführer mit Rollenwechsel auf `app_user`, nicht direkt als Superuser.
7. Keine Operation nimmt `tenantId` als Eingabe an (Test über alle registrierten Schemas).

## Vertrag

8. Jede `change`-Operation hat `plan`; ein Test ruft jede mit `dryRun: true` auf und prüft, dass sich in der Datenbank nichts ändert, und dass zwei Probeläufe hintereinander dieselben `changes` liefern (sonst wird jede Freigabe `stale`).
9. Jede Operation hat `dataClass`; jedes `schema` hat `additionalProperties: false`.
10. `API.md` des Moduls stimmt mit den registrierten Operationen überein (Namen, Art, Rollen, Freigabe). Abweichungen vom Vertrag in `contracts/modules/` sind im Bericht begründet.

## Ehrlichkeit

11. Kein UI-Text behauptet etwas, das der Code nicht tut. Demo-Daten, Fake-Kern und simulierte Annahmestelle sind sichtbar gekennzeichnet.
12. Keine erfundenen Zahlen. Jeder angezeigte Wert stammt aus der Datenbank oder einer Rechnung im Code, die ein Test abdeckt.
13. Operationen mit KI antworten ohne angeschlossene Inferenz mit `failed` und einem klaren Grund, nie mit Beispieltext.

## Gestaltung

14. Werkbank: Kontrast AA, Tastaturbedienung für alle Aktionen (auch Sortieren und Kanban), sichtbarer Fokus, `prefers-reduced-motion` respektiert.
15. Die Prüfliste aus `skills/README.md` (Abschnitt Prüfliste) für neue Oberflächen dieses Sprints durchgegangen.

## Bericht

16. Übernommene Stellen aus `examples/` mit Quelldatei genannt.
17. Neue Abhängigkeiten mit Begründung.
18. Offene Punkte und bekannte Schwächen ehrlich aufgelistet, besonders alles, was beim Umzug in den Kern anders sein wird.
