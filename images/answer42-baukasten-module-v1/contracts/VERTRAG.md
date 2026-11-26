# Der Modulvertrag des Kerns

## Dateien aus dem Kern

| Datei im Paket | Im Kern | Ziel in deinem Projekt | Ändern? |
|---|---|---|---|
| `module-contract.types.ts` | `packages/module-contract/src/types.ts` | `src/contract/types.ts` | **nein** |
| `module-contract.define.ts` | `packages/module-contract/src/module.ts` | `src/contract/module.ts` | **nein** |
| `module-contract.registry.ts` | `packages/module-contract/src/registry.ts` | `src/contract/registry.ts` | **nein** |
| `module-contract.validation.ts` | `packages/module-contract/src/validation.ts` | `src/contract/validation.ts` | **nein** |
| `../examples/kern/executor.ts` | `packages/module-contract/src/executor.ts` | – (Vorlage) | du baust `src/contract/executor.ts` danach |
| `../examples/kern/ledger-hash.ts` | `packages/ledger/src/hash.ts` | `canonicalJsonStringify` daraus übernehmen | Funktion wörtlich, Rest weglassen |

Die vier unveränderlichen Dateien importieren sich gegenseitig über `./types.js`, `./validation.js`. Leg sie deshalb unter genau diesen Namen ab. Prüfsummen (SHA-256 **nach** Umwandlung CRLF → LF) stehen in `kern-src.sha256-lf.txt`; `lint:rules` vergleicht so.

Deine Module importieren **nur** über `src/contract/index.ts`. Im Kern heißt das Paket `@betriebsruhe/module-contract`; beim Umzug wechselt nur diese Importzeile.

Den **Ausführer** des Kerns (`executor.ts`) kannst du nicht übernehmen, weil er an Postgres-Pool, Ledger, Login und der Tabelle `freigabe_items` hängt. Du baust einen **Test-Ausführer**, der sich nach außen genau so verhält. Wo dieses Dokument und `executor.ts` sich widersprechen, gilt `executor.ts`; melde den Widerspruch im Bericht.

## Ein Modul

```ts
export const dealsModule = defineModule({
  id: 'deals',
  version: '0.1.0',
  dataClass: 'internal',
  requires: ['crm'],              // Module, die per ctx.modules.call gerufen werden
  events: ['deals.deal.moved'],   // nur als Liste; ausgelöst wird in v1 nichts (siehe unten)
  operations: [ /* OperationDefinition[] */ ],
});
```

Registriert wird ausdrücklich über die Registry (`registerModule` aus `registry.ts`), nicht durch Selbstregistrierung beim Import.

## Eine Operation

| Feld | Bedeutung |
|---|---|
| `id` | `<objekt>.<verb>`, zum Beispiel `deal.create`, `offer.publish`. Innerhalb des Moduls eindeutig. |
| `kind` | `read` (liest nur) oder `change` (schreibt). `change` braucht `plan`. |
| `dataClass` | Pflicht. `public`, `internal`, `sensitive`. |
| `schema` | **Pflicht**, `type: 'object'` (sonst lehnt die Registry das Modul ab). Geprüft mit Ajv `strict: true` und `ajv-formats` (siehe `validation.ts`). `additionalProperties: false` setzt `validation.ts` selbst; du darfst es zusätzlich hinschreiben. Wegen `strict` keine unbekannten Schlüsselwörter im Schema. `format: 'date'` und `format: 'email'` sind erlaubt. |
| `requiredRoles` | **Weglassen** heißt: jede Rolle darf. In den Modulverträgen steht dafür „alle“. Bei `read` und bei direkter Ausführung (`approval: 'agents'`, Mensch) muss die Rolle in der Liste sein. Bei einer Freigabe darf jeder Nutzer **anfragen**; die Liste legt fest, wer **freigeben** und **ablehnen** darf (leer heißt `['admin']`). |
| `approval` | `'always'` (Standard) oder `'agents'`. |
| `fourEyes` | Standard `true`: Wer freigibt, darf nicht der sein, der angefragt hat. |
| `plan(input, ctx)` | Liest nur. Gibt `{ title, category, confidence, changes }` zurück. **`changes` muss deterministisch sein:** keine neu erzeugten IDs, keine Uhrzeit, keine Zufallswerte. Der Kern rechnet den Plan bei der Freigabe neu und vergleicht (siehe Schritt 7). Kann die Operation nicht ausgeführt werden (Pflichtprüfung scheitert), **wirft** `plan` einen Fehler mit der vollständigen Liste der Gründe; dann entsteht keine Freigabe. |
| `handler(input, ctx)` | Führt aus. Gibt `{ data, changes? }` zurück. Neue IDs entstehen hier. |
| `verify(result, ctx)` | Optional. Bekommt nur `dbClient`, `tenantId`, `userId`, `role` (kein `modules`, keine `inference`). Prüft nach, ob die Änderung wirklich in der Datenbank steht. |

## Verhalten des Test-Ausführers

`execute(moduleId, operationId, input, session, { dryRun? })` mit `session = { tenantId, userId, role, isMachineUser }`. Die Antwort ist **immer** ein `ModuleExecutionResponse`. `execute`, `approve` und `reject` **werfen nie**; jeder Fehler wird zu `status: 'failed'` mit `audit.error`.

1. Modul oder Operation unbekannt → `failed`.
2. **Dienstrollen:** Für Rollen in `SERVICE_ROLE_ALLOWLIST` (bei dir: `system: ['shop:inquiry.submit']`, im Kern heute `telefonie: ['telefonie:call.ingest']`) ist nur die gelistete Operation erlaubt, alles andere `failed`.
3. Eingabe passt nicht zum `schema` → `failed`, `audit.error` nennt das Feld.
4. `read`: Rolle nicht in `requiredRoles` → `failed`. Sonst `handler` → `ok`.
5. `change`, `dryRun: true` → nur `plan`, Status `dry-run`, `changes` = Plan, keine Freigabe.
6. `change`, `approval: 'agents'`, `isMachineUser: false`: Rolle muss in `requiredRoles` sein, dann `handler` mit `ctx.isApproved = true`, dann `verify`. Status `done`; `verify` liefert `false` → `failed`. (`skipped` gibt es hier nicht; eine Operation, die nichts zu tun hat, liefert `done` mit `data.skipped: true`.)
7. Alle anderen `change`-Fälle: `plan` ausführen, Freigabe-Eintrag anlegen (`id`, `moduleId`, `operationId`, `input`, `changes`, `requiredRoles`, `createdBy`, `isMachineUser`, `createdAt`, `expiresAt` = +7 Tage, Status `PENDING`). Antwort `needs-approval`, `approvals.approvalId` gesetzt.
8. `approve(approvalId, session)`:
   - Maschinen (`isMachineUser: true`) und Dienstrollen dürfen nicht freigeben → `failed`.
   - Eintrag fremder Mandanten oder nicht `PENDING` → `failed`.
   - Abgelaufen → Eintrag auf `EXPIRED`, Antwort `failed` mit `approvals.status: 'EXPIRED'`.
   - Rolle nicht in `requiredRoles` → `failed`. `fourEyes !== false` und `session.userId === createdBy` → `failed`.
   - **Plan neu berechnen** (`plan` mit `dryRun: true`) und mit `canonicalJsonStringify` gegen die gespeicherten `changes` vergleichen. Unterschied → Eintrag `STALE`, Antwort `stale`.
   - Sonst `handler` mit `ctx.isApproved = true` und `ctx.approvalId`, dann `verify`, Eintrag `APPROVED`, Antwort `done`.
9. `reject(approvalId, session, note?)`: Maschinen und Dienstrollen dürfen nicht; Rolle muss in `requiredRoles` sein; Eintrag `REJECTED`; Antwort `skipped`.

Jeder äußere Aufruf läuft in **einer** Transaktion mit gesetztem Mandanten (siehe `ARCHITEKTUR.md`). Schlägt `handler` oder `verify` fehl, wird zurückgerollt.

### Geschachtelte Aufrufe: `ctx.modules.call(moduleId, operationId, input)`

So verhält es sich im Kern (`executor.ts`, Funktion `createModulesContext`), und genau so baust du es:

- Läuft **nicht** über `execute`, sondern ruft direkt den `handler` der Zieloperation auf, im **selben** Datenbank-Client und derselben Transaktion. Kein `plan`, keine Freigabe, kein `verify`.
- **Wirft** bei unbekannter Operation, falscher Rolle (Rolle der Session gegen `requiredRoles` der Zieloperation) und ungültiger Eingabe. Wirft auch, wenn der `handler` des Ziels wirft (zum Beispiel `contact.get` bei unbekannter ID).
- Ein `change`-Ziel ist nur erlaubt, wenn die aufrufende Ausführung `isApproved` ist (Schritt 6 oder 8). Sonst wirft der Aufruf.
- Antwort bei Erfolg: `status` `ok` (read) bzw. `done` (change), `data` = `data` des Handlers.
- Datenklasse: die höhere von Aufrufer und Ziel.

Für Module heißt das: Jeder `ctx.modules.call` steht in `try/catch`. Ein Fehler des Ziels wird zu einer verständlichen Fehlermeldung der eigenen Operation („Kontakt nicht gefunden“), nicht zu einem rohen Stacktrace.

### Was in `ctx` steht

| Feld | Inhalt |
|---|---|
| `tenantId`, `userId`, `role` | aus der Session |
| `dbClient` | Client mit `query(sql, params) → { rows }`, schon auf den Mandanten gesetzt |
| `modules` | siehe oben; im `plan` nur mit `isApproved: false` (also nur `read`-Ziele) |
| `inference` | in der Werkbank **nicht gesetzt**. Module prüfen `if (!ctx.inference)` und werfen „Inferenz nicht angeschlossen“. |
| `isApproved` | `true` bei direkter Ausführung (Schritt 6) und nach Freigabe (Schritt 8) |
| `approvalId` | nur nach Freigabe |

Freigabe-Einträge hält der Test-Ausführer in einer Tabelle `freigabe_items` in `00_kern_basis.sql` (mit `tenant_id` und RLS).

## Systemakteur

Anfragen von der Website kommen später über eine Annahmestelle herein, die der Kern abholt. In der Werkbank simulierst du das mit der Session `{ userId: 'system', role: 'system', isMachineUser: false }`. `system` ist eine **Dienstrolle** wie `telefonie` im Kern (Schritt 2): Sie darf nur `shop:inquiry.submit` direkt aufrufen. Weil `inquiry.submit` `approval: 'agents'` hat und `system` kein Agent ist, läuft die Operation direkt (Schritt 6, `isApproved: true`), und ihre geschachtelten Aufrufe an `crm` und `deals` sind erlaubt, sofern deren `requiredRoles` die Rolle `system` zulassen oder weglassen.

Beim Umzug muss im Kern nur ein Eintrag `system: ['shop:inquiry.submit']` in `SERVICE_ROLE_ALLOWLIST` dazu. Echte Agenten (`isMachineUser: true`) landen bei `inquiry.submit` in `needs-approval`; dafür gibt es einen eigenen Test.

## Ereignisse

Der Kern bekommt erst später eine Ereigniszustellung. In v1 lösen Module **keine** Ereignisse aus; sie nennen ihre künftigen Ereignisse nur in `events`. Wo ein Modul ein anderes anstoßen soll, ruft es `ctx.modules.call` auf. Wo ein Mensch es anstoßen soll (Angebot veröffentlicht → Kampagne entwerfen), gibt es in der Werkbank einen Knopf.

## Versionierung

Bricht eine Operation ihr Schema, bekommt sie eine neue ID (`offer.upsert.v2`); die alte bleibt bestehen. In v1 kommt das nicht vor.
