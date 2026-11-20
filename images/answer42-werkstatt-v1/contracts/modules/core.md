# Modul `core` (moduleVersion 0.1.0)

Bezug: `examples/core/retro-kit-API.md` (Regeln und Ergebnisobjekt eines bestehenden Answer-42-Werkzeugs).

## Exporte (`index.ts`)

```ts
export const apiVersion = "0.1";
export type OperationKind = "Read" | "Change";
export type Status = "Ok" | "Done" | "Skipped" | "WhatIf" | "NeedsUser" | "Failed" | "NotAvailable" | "Refused";
export type ParamType = "string" | "number" | "boolean" | "string[]" | "object";
export interface ParamSpec { name: string; type: ParamType; required: boolean; description: string; schema?: unknown /* zod */ }
export interface OperationSpec {
  name: string;               // "<modul>.<operation>"
  kind: OperationKind;
  needsApproval: boolean;
  available: boolean;         // false → core liefert NotAvailable, ruft keinen Handler
  summary: string;            // deutsch, eine Zeile
  params: ParamSpec[];
  handler?: (params: Record<string, unknown>, ctx: HandlerContext) => Promise<HandlerResult>;
}
export interface HandlerContext { apply: boolean; approved: boolean }
export interface HandlerResult {   // was ein Handler zurückgibt; core ergänzt den Rest
  status: Status; message: string;
  warnings?: string[]; errors?: string[]; approvals?: string[]; plan?: string[];
  outputs?: Output[]; credits?: Credit[]; brandPackage?: { id: string; version: string } | null; data?: unknown;
}
export function registerModule(m: { name: string; version: string; apiVersion: string; operations: OperationSpec[] }): void;
export function invoke(name: string, params?: Record<string, unknown>, options?: { apply?: boolean; approved?: boolean }): Promise<OperationResult>;
export function resetRegistry(): void; // nur für Tests
```

`OperationResult`, `Output`, `Credit`: siehe `contracts/API.md`.

## Verhalten von `invoke` (in dieser Reihenfolge)

1. `name === "operations"` → `Read`, `Ok`, `data` = Katalog aller Module (ohne Handler).
2. Unbekannte Operation → `Failed`, `message` „Unbekannte Operation: …“.
3. Parameter prüfen: unbekannte Namen, `apply`/`approved` als Parameter, fehlende Pflichtparameter, falscher Typ, Schema verletzt → `Refused`, **Handler wird nicht aufgerufen**.
4. `available === false` → `NotAvailable`.
5. `kind === "Change"` und `needsApproval` und nicht `approved` → Handler läuft mit `apply=false`; das Ergebnis wird als `NeedsUser` zurückgegeben, `approvals` muss gefüllt sein.
6. `kind === "Change"` und nicht `apply` → Handler läuft mit `apply=false` und **muss** `WhatIf` mit `plan` liefern.
7. Handler wirft → `Failed`, Fehlermeldung in `errors`. `invoke` selbst wirft nie.
8. `core` setzt `apiVersion`, `module`, `moduleVersion`, `operation`, `kind`, `success`, `applied`, `durationMs`, `startedAt` und füllt fehlende Arrays mit `[]`.

## Operationen

| Name | Kind | Parameter | `data` |
|---|---|---|---|
| `operations` | Read | — | `{ modules: [{ name, version, apiVersion }], operations: OperationSpec[] (ohne handler) }` |
| `core.ping` | Read | `echo?: string` | `{ echo }` (Testoperation) |

## Tests (Pflicht)

Jede der Regeln 1–8 hat mindestens einen Test. Dazu: ein `Change` mit `apply` liefert `Done`; `success` ist bei `NeedsUser`, `Failed`, `NotAvailable`, `Refused` `false`.
