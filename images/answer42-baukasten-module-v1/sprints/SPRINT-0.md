# Sprint 0 · Gerüst, Vertrag, Datenbank, Fake-Kern

**Ziel:** Ein lauffähiges Vite-Projekt mit der Ordnerstruktur aus `ARCHITEKTUR.md`, dem Vertrag des Kerns, einem Test-Ausführer, der sich wie der Kern verhält, PGlite mit Mandantentrennung und den Fakes für `crm`, `brand`, `vault`. Dazu eine schlichte Werkbank.

## Lies zuerst

`START-HERE.md`, `NORDSTERN.md`, `ARCHITEKTUR.md`, `contracts/VERTRAG.md`, `contracts/KERN-FAKES.md`, `examples/kern/executor.ts` (vor allem `createModulesContext`, `executeOperation`, `approveAndExecute`, `rejectApproval`), `examples/kern/dummy-module.ts`, `examples/kern/01_rls_setup.auszug.sql`, `examples/kern/12_crm.sql`, `fixtures/README.md`, `skills/README.md`.

## Baue

1. Vite + React 19 + TypeScript strict, **npm**. Skripte: `dev`, `build`, `test` (vitest), `typecheck` (`tsc --noEmit`), `lint:rules` (Node-Skript nach `PRUEFUNG.md`). Keine Reste aus Vorlagen (Gemini, express, `server.ts`, bun).
2. `src/contract/`: die vier Kern-Dateien unverändert (Tabelle in `contracts/VERTRAG.md`), `canonical-json.ts`, `executor.ts` (`execute`, `approve`, `reject`, `listPendingApprovals`) genau nach `contracts/VERTRAG.md`, und `index.ts` als einzige Schnittstelle. tsconfig und `pg`-Alias wie in `ARCHITEKTUR.md`.
3. `src/db/`: PGlite starten (Node: im Speicher; Browser: `idb://baukasten-werkbank`), SQL-Dateien aus `sql/` in Namensreihenfolge ausführen, `withTenant(tenantId, fn)` mit Transaktion, `SET LOCAL ROLE app_user`, `set_config('app.tenant_id', …, true)`.
4. `sql/00_kern_basis.sql`: `tenants` (Spalten wie in `01_rls_setup.auszug.sql`, ohne RLS), Rolle `app_user` (`NOLOGIN NOSUPERUSER NOBYPASSRLS`), Rechte per `ALTER DEFAULT PRIVILEGES` (siehe `ARCHITEKTUR.md`), `freigabe_items`, `crm_organizations`, `crm_contacts`, `crm_activities`, `tenant_brand` (+ `font_files`, `release_status`), `vault_documents`. Alles außer `tenants` mit RLS wie im Kern.
5. `src/kern-fakes/`: `crm`, `brand`, `vault` nach `contracts/KERN-FAKES.md`, mit `defineModule`.
6. `fixtures/demo.json` aus diesem Paket nach `fixtures/` im Projekt kopieren; Seed-Funktion `seedDemo(loadFontBytes)` in `src/fixtures/seed.ts`, nur für Werkbank und Tests. Sie legt Daten **über den Ausführer** an (als `user-a`, Rolle `admin`; was eine Freigabe braucht, gibt `user-b` frei), nicht per direktem SQL; nur `tenants` und `tenant_brand` dürfen direkt geschrieben werden, weil es dafür im Fake keine Operation gibt. Die Schriftbytes kommen über den Parameter `loadFontBytes`: in Tests ein Lader mit `node:fs` in `src/fixtures/load-font.node.ts`, in der Werkbank einer per Vite-URL in `src/werkbank/`. `seed.ts` selbst importiert weder `fs` noch Vite. Der Seed wächst mit: Shop-Einstellungen kommen in Sprint 2 dazu, sobald es `shop` gibt.
7. Werkbank (Deutsch):
   - **Kopfzeile:** Mandant, Rolle, Nutzer A/B, Hinweis „Werkbank · Demo-Daten · Kern nachgebildet“, Knopf „Demo-Daten zurücksetzen“.
   - **Katalog:** alle Module und Operationen mit Art (Lesen/Ändern), `dataClass`, Rollen, Freigabe.
   - **Ausführen:** Operation wählen, Formular aus dem `schema` erzeugt, Schalter „Nur Probelauf“. Ergebnis mit Status.
   - **Freigaben:** offene Einträge, Freigeben/Ablehnen.
   - **Protokoll:** alle Antworten der Sitzung, aufklappbar, Rohansicht JSON.

## Nicht tun

Keine Fachmodule (`deals`, `shop`, `schleuder` nur als leere Ordner mit `README.md` „kommt in Sprint n“). Keine KI. Kein Router-Framework nötig; wenn doch, nur in `routes.tsx`.

## Abnahme

- Tests für den Ausführer (je Schritt aus `contracts/VERTRAG.md`): unbekannte Operation `failed`; Dienstrolle `system` ruft etwas außerhalb ihrer Liste → `failed`; unbekanntes Feld `failed`; `read` mit falscher Rolle `failed`; `change` mit `dryRun` ändert nichts; `approval: 'agents'` + Mensch → `done`; `approval: 'agents'` + `isMachineUser: true` → `needs-approval`; `approval: 'always'` → `needs-approval`; Freigabe durch denselben Nutzer → `failed`; durch Maschine → `failed`; durch zweiten Nutzer mit passender Rolle → `done`; Daten zwischen Probelauf und Freigabe geändert → `stale`; abgelaufen → `failed` mit `approvals.status: 'EXPIRED'`; Ablehnen → `skipped`; Fehler im `handler` rollt zurück; `verify` liefert `false` → `failed`; `modules.call` auf ein `change`-Ziel aus einem `read` heraus wirft, die äußere Antwort ist `failed`; der Ausführer wirft in keinem Fall.
- `tenant-isolation` für `crm_contacts` und `vault_documents`: Daten aus A sind in B unsichtbar, **auch** wenn die Operation die ID kennt. Dazu ein Gegentest, der zeigt, dass ohne `SET LOCAL ROLE app_user` (als Superuser) die Daten sichtbar wären – damit ist bewiesen, dass der Rollenwechsel wirkt.
- In der Werkbank: `crm` → `contact.create` als Mandant A anlegen, als Mandant B in `contacts.search` nicht sichtbar.
- `PRUEFUNG.md` vollständig.
