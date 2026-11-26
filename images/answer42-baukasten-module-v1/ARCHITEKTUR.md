# Architektur (verbindlich)

Gebaut wird **heute als Vite + React 19 + TypeScript (strict)**. Die Module ziehen danach in den Kern um, ein pnpm-Monorepo mit Next.js:

| Hier | Später im Kern |
|---|---|
| `src/modules/<id>/` | `packages/modules/<id>/src/` |
| `sql/<nn>_<id>.sql` | `packages/db/sql/<nn>_<id>.sql` |
| `src/contract/` (Kopie des Vertrags) | `@betriebsruhe/module-contract` (das Original) |
| `src/kern-fakes/` | fällt weg, die echten Module `crm`, `brand`, `vault` übernehmen |
| `src/werkbank/` | fällt weg; Seiten entstehen neu in `apps/web` |

Diese Regeln sorgen dafür, dass der Umzug ohne Umbau geht.

## Ordnerstruktur

```
baukasten-module/
  package.json            (npm; Skripte: dev, build, test, typecheck, lint:rules)
  sql/
    00_kern_basis.sql     (Sprint 0: tenants, Rolle app_user, crm-Tabellen, tenant_brand – nur für Tests/Demo)
    20_deals.sql          (Sprint 1)
    21_shop.sql           (Sprint 2–4)
    22_schleuder.sql      (Sprint 5)
  src/
    contract/             ← Vertrag des Kerns + eigener Test-Ausführer (Tabelle in contracts/VERTRAG.md)
      types.ts            (= contracts/module-contract.types.ts, unverändert)
      module.ts           (= contracts/module-contract.define.ts, unverändert)
      registry.ts         (= contracts/module-contract.registry.ts, unverändert)
      validation.ts       (= contracts/module-contract.validation.ts, unverändert)
      canonical-json.ts   (canonicalJsonStringify aus examples/kern/ledger-hash.ts)
      executor.ts         (Test-Ausführer nach contracts/VERTRAG.md)
      index.ts
    db/                   ← PGlite-Anbindung, Migrationen, Mandanten-Sitzung
    kern-fakes/           ← crm, brand, vault mit dem echten Vertrag, siehe contracts/KERN-FAKES.md
    modules/
      deals/              ← wird packages/modules/deals/src/
        index.ts          (einzige öffentliche Schnittstelle)
        deals-module.ts   (defineModule(...))
        types.ts
        API.md            (Vertrag aus contracts/modules/deals.md, fortgeschrieben)
        *.test.ts
      shop/
      schleuder/
    fixtures/             ← seedDemo(): Demo-Daten aus fixtures/demo.json einspielen (darf Dateien lesen;
                            gilt nicht als Modul, zieht nicht in den Kern)
    werkbank/             ← Oberfläche zum Ausprobieren
      main.tsx
      routes.tsx          (alle Routen an EINER Stelle)
      runtime.ts          (EINZIGER Weg der UI zu den Modulen)
      config.ts           (EINZIGE Stelle, die import.meta.env liest)
      screens/
      components/
  public/fonts/           (lokale WOFF2 + Lizenzdateien, sonst Systemschriften)
```

## Harte Regeln für `src/modules/**`

1. **Nur Vertrag und Datenbank.** Ein Modul importiert nur aus `src/contract` (später `@betriebsruhe/module-contract`) und aus seinen eigenen Dateien. Kein React, kein DOM, kein `window`, kein `document`, kein `localStorage`, kein `import.meta.env`, kein `process.env`, kein `fetch`.
2. **Datenbank nur über `ctx.dbClient.query(sql, params)`.** Parameter immer als `$1, $2 …`, nie per String-Zusammenbau. Kein ORM, kein Query-Builder. So sieht es im Kern aus (siehe `examples/kern/crm-module.ts`).
3. **Fremde Module nur über `ctx.modules.call(moduleId, operationId, input)`.** Nie eine Tabelle eines anderen Moduls lesen oder schreiben, kein Join über Modulgrenzen. Einzige Ausnahme: ein Fremdschlüssel auf `tenants(id)`.
4. **Mandant nur aus `ctx.tenantId`.** Keine Operation nimmt `tenantId` als Eingabe an.
5. **Jede `change`-Operation hat `plan`.** `plan` liest nur und beschreibt die geplanten Änderungen. Schreiben tut nur `handler`. Wo es sinnvoll ist, prüft `verify` das Ergebnis nach.
6. **Jede Operation hat `dataClass`** (`public`, `internal`, `sensitive`) und, wo nötig, `requiredRoles` und `approval`.
7. **IDs** als Text, erzeugt mit `globalThis.crypto.randomUUID()` (im Browser und in Node vorhanden) – **nur im `handler`**, nie im `plan`. Kein `Math.random`, kein `import … from 'node:crypto'`.
8. **`plan` ist deterministisch:** gleiche Daten, gleiche `changes`. Keine IDs, keine Uhrzeit, keine Zufallswerte darin. Der Ausführer rechnet den Plan bei der Freigabe neu; weicht er ab, ist die Freigabe `stale`.
9. **Kein `setTimeout`/`setInterval`** in Modulen und Fakes.
10. **Zeit** nur über `NOW()` in SQL oder über einen Parameter. Logik, die mit Tagen rechnet (Schleuder-Fahrplan), bekommt das Bezugsdatum als Eingabe und ist damit testbar.
11. **Ein Modul importiert ein anderes nie.** Auch nicht dessen Typen. Gemeinsame Typen gibt es nicht; jedes Modul beschreibt, was es von einem Aufruf zurückerwartet, selbst.
12. **Abhängigkeiten sparsam.** Erlaubt in Modulen: nichts außer dem Vertrag. Erlaubt im Projekt: `@electric-sql/pglite` (Datenbank), `ajv` 8 und `ajv-formats` 3 (braucht `validation.ts`, Versionen wie im Kern), `vitest`, `fflate` (nur Sprint 4, ZIP des Exports), `@types/pg` (nur als Typ, weil der Vertrag `PoolClient` aus `pg` importiert; `pg` selbst wird nicht benutzt). Für die Werkbank zusätzlich erlaubt, wie in unserer Werkstatt: `tailwindcss` 4, `@fontsource/ibm-plex-sans` und `@fontsource-variable/recursive` (beide OFL, lokal gebündelt). Die WOFF2-Dateien dieser Pakete dienen auch als Schriftdateien der Fixture-Marke. Der Client aus `src/db` muss sich als `PoolClient` ausgeben lassen; dafür ist **eine** Typ-Umwandlung an genau dieser Stelle erlaubt, mit Kommentar. Alles andere nur mit Begründung im Sprint-Bericht.

## SQL-Regeln

- Schreibweise wie `examples/kern/12_crm.sql`: `CREATE TABLE IF NOT EXISTS`, Index auf `tenant_id`, `ENABLE` **und** `FORCE ROW LEVEL SECURITY`, Richtlinie `tenant_isolation_<tabelle>` mit `USING` und `WITH CHECK` auf `current_setting('app.tenant_id', true)`.
- Tabellen bekommen das Modul als Präfix: `crm_deals`, `shop_offers`, `sch_campaigns`.
- Kein `DROP TABLE`, kein `TRUNCATE` in Migrationsdateien.
- Datei muss mehrfach ausführbar sein (idempotent).
- **Kein `GRANT` in Modul-SQL** (`20_`–`22_`). Rechte vergibt `00_kern_basis.sql` einmal per `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_user` (dazu `USAGE, SELECT ON SEQUENCES`). Im Kern übernimmt das dessen Rollenverwaltung; die Modul-SQL zieht so unverändert um.
- `tenants` ist die einzige Tabelle ohne `tenant_id` und ohne RLS (wie im Kern).

## Datenbank für Tests und Werkbank: PGlite

- PGlite ist echtes Postgres als WebAssembly, läuft in Node (Tests) und im Browser (Werkbank). Damit laufen dieselben SQL-Dateien wie später im Kern.
- **Mandanten-Sitzung:** Für jeden Aufruf setzt `src/db` in einer Transaktion `SET LOCAL ROLE app_user` und `SELECT set_config('app.tenant_id', $1, true)` und gibt dann einen Client mit `query(sql, params) → { rows }` als `ctx.dbClient` weiter. `app_user` ist eine Rolle ohne `BYPASSRLS`, angelegt in `00_kern_basis.sql`. **Ohne diesen Rollenwechsel greift RLS nicht**, weil PGlite als Superuser läuft.
- **Eine Transaktion je äußerem Aufruf.** PGlite hat nur eine Verbindung. Nur der äußerste `execute`/`approve`/`reject` öffnet `withTenant`; alle geschachtelten `ctx.modules.call` bekommen **denselben** Transaktions-Client. Module rufen nie `db.query` am Pool vorbei. Gleichzeitige Aufrufe aus der Werkbank laufen hintereinander (eine Warteschlange in `src/db`).
- Klappt der Rollenwechsel in PGlite nicht, ist das ein Befund: im Bericht melden, nicht umgehen.

## TypeScript und Vite

- `tsconfig.json`: `strict: true`, `moduleResolution: "Bundler"`, `module: "ESNext"`, `target: "ES2022"`, `isolatedModules: true`, **`verbatimModuleSyntax: false`** (die Kern-Dateien importieren Typen ohne `import type`), `noUncheckedIndexedAccess: true`, `noUnusedLocals: true`, `noUnusedParameters: true` (wie im Kern). Die Importe mit Endung `./types.js` löst `Bundler` auf die `.ts`-Dateien auf.
- `pg` ist **nur ein Typ**. In `vite.config.ts` und `vitest.config.ts` ein Alias `pg` → `src/db/pg-shim.ts` (leere Datei mit `export {}`), damit Build und Tests den Import nicht auflösen müssen.
- In der Werkbank liegt die Datenbank im Browser (`idb://baukasten-werkbank`). Ein Knopf „Demo-Daten zurücksetzen“ legt sie neu an.

## Regeln für `src/werkbank/**`

1. Die Werkbank spricht **nur über `runtime.ts`** mit den Modulen. `runtime.ts` ruft den Test-Ausführer auf; Screens importieren kein Modul.
2. **Kopfzeile immer sichtbar:** aktiver Mandant (Umschalter zwischen den Fixture-Mandanten), aktive Rolle (Umschalter `admin`, `freigeber`, `member`), Hinweis „Werkbank · Demo-Daten · Kern nachgebildet“.
3. **Freigaben sichtbar:** Ergibt ein Aufruf `needs-approval`, landet er in der Liste „Wartet auf Freigabe“. Freigeben geht nur mit einer **anderen** Nutzer-ID als der Ersteller (Umschalter „Nutzer A / Nutzer B“).
4. **Protokoll:** alle Antworten der Sitzung, aufklappbar, mit Status und Rohansicht (JSON).
5. **Gestaltung:** ruhiges Werkzeug. Keine Glasflächen, keine Neon-Verläufe, keine Daueranimationen. `prefers-reduced-motion` respektieren. Kontrast WCAG 2.2 AA. Farben der Werkbank selbst als CSS-Variablen in **einer** Datei (`werkbank/theme.css`), Vorlage `fixtures/answer42-werkbank-tokens.css`.
6. **Nutzer nicht überfordern:** Fachbegriffe raus, wenige Schritte, Technik (Rohansicht, IDs) eingeklappt.
7. **Sprache: Deutsch.**

## Verboten

- Firebase, Supabase, Express oder andere Backend-Dienste
- KI-Aufrufe (Gemini oder andere). Wo ein Modul KI nutzen soll, ruft es `ctx.inference.chat(...)` auf; in der Werkbank gibt es dafür **keinen** Anschluss, die Operation antwortet dann ehrlich mit `failed` und dem Grund „Inferenz nicht angeschlossen“.
- Simulierte Fortschrittsbalken, künstliche Wartezeiten, erfundene Prüfergebnisse, Fake-Logs
- Next.js-spezifische Pakete in `src/modules/`
- Google-Fonts-CDN und andere fremde CDNs, auch in erzeugtem HTML
- bun, `bun.lockb`, Reste von Vorlagen (Gemini-SDK, `express`, `server.ts`)
