# Modul-API (ApiVersion 0.1)

Ein einziger Einstieg für jeden Aufrufer der Module: die Werkstatt-Oberfläche, Tests, Skripte und später Agenten. Die API ist eine dünne, versionierte Schicht über den Modulen und enthält **keine eigene Fachlogik**.

```text
  UI (api-client.ts) · Tests · CLI          später: Agent über JSON/MCP
              │                                        │
              ▼                                        ▼
      core.invoke(name, params, options)     cli: JSON über stdin/stdout
              └──────────────────┬─────────────────────┘
                                 ▼
     brand-package · checks · grafik · web · video · audio
```

## Regeln

1. **Nichts ändert sich ohne `apply`.** Jede Operation vom Typ `Change` läuft ohne `options.apply = true` als Probelauf: Sie liefert den Plan (`Status = "WhatIf"`) und schreibt nichts, auch keinen Zustand.
2. **Freigaben kommen von einem Menschen.** Operationen, die eine Freigabe brauchen (z. B. `marke.freigeben`), lehnen ohne `options.approved = true` ab: `Status = "NeedsUser"`, der Freigabetext steht in `Approvals`. Die UI zeigt ihn einem Menschen und ruft nach dessen Bestätigung mit `approved` erneut auf. Die API beantwortet nie selbst eine Freigabe.
3. **Nur einfache Parameter:** string, number, boolean, string[] und JSON-Objekte, die einem im Katalog genannten Schema folgen. Unbekannte Parameter werden abgelehnt, **bevor** etwas läuft. Die Namen `apply` und `approved` sind als Parameter verboten, sie gehören zu `options`.
4. **Wirft nie bei einer falschen Anfrage.** Unbekannte Operation, abgelehnte Parameter und Fehler kommen als Ergebnis mit `Success = false`. Nur Programmierfehler des Aufrufers dürfen werfen.
5. **Ehrlich:** Eine Operation, die es im Katalog gibt, aber noch nicht gebaut ist, liefert `Status = "NotAvailable"`. Nichts wird simuliert.
6. **Deterministisch:** gleiche Eingabe, gleiche Ausgabe. Zufall nur mit `seed`-Parameter.
7. **Lokal:** keine Netzwerkzugriffe in v1, keine Telemetrie.

## Ergebnisobjekt `OperationResult`

| Feld | Typ | Bedeutung |
|---|---|---|
| `apiVersion` | string | `"0.1"`; eine neue Major-Version bricht den Vertrag |
| `module` | string | z. B. `"grafik"` |
| `moduleVersion` | string | Version des Moduls |
| `operation` | string | Name wie aufgerufen, z. B. `"grafik.render"` |
| `kind` | `"Read"` \| `"Change"` | |
| `success` | boolean | `true` bei `Ok`, `Done`, `Skipped`, `WhatIf` |
| `status` | string | `Ok` (Read) · `Done` · `Skipped` (schon vorhanden) · `WhatIf` (Probelauf) · `NeedsUser` · `Failed` · `NotAvailable` · `Refused` (Parameter abgelehnt) |
| `applied` | boolean | `apply` war gesetzt |
| `message` | string | eine Zeile für Menschen, deutsch |
| `warnings`, `errors` | string[] | |
| `approvals` | string[] | Freigabetexte, die ein Mensch bestätigen muss (Regel 2) |
| `brandPackage` | `{ id, version } \| null` | welches Markenpaket benutzt wurde |
| `outputs` | `Output[]` | erzeugte Ergebnisse: `{ kind: "svg" \| "html" \| "css" \| "json" \| "markdown" \| "wav", name, mime, encoding: "utf8" \| "base64", content }` |
| `credits` | `Credit[]` | `{ item, source, license, tool }` je verwendetem Material |
| `plan` | string[] | bei `WhatIf`: was passieren würde |
| `durationMs` | number | |
| `startedAt` | string | ISO 8601 |
| `data` | object | operationsspezifisch (siehe Modul-`API.md`) |

## Katalog

`core.invoke("operations")` liefert den Katalog aller registrierten Module: je Operation `name`, `module`, `kind`, `needsApproval`, `params` (Name, Typ, Pflicht, Beschreibung), `available` (bool) und `summary`. Die Operationen jedes Moduls stehen in `contracts/modules/<name>.md`.

## Markenpaket als Parameter

Fachmodule bekommen die Marke immer als Parameter `brand` vom Typ `BrandPackage` (siehe `contracts/MARKENPAKET.md`), so wie `brand-package.read` es liefert. Ist `brand.release.status` nicht `"freigegeben"`, arbeiten Fachmodule trotzdem, setzen aber eine Warnung „Entwurf: Marke nicht freigegeben“ und kennzeichnen jede Ausgabe sichtbar als Entwurf (z. B. Wasserzeichen-Text „ENTWURF“ in SVG und HTML).

## Aufruf

```ts
invoke(name: string, params?: Record<string, unknown>, options?: { apply?: boolean; approved?: boolean }): Promise<OperationResult>
```

Jedes Modul registriert sich bei `core` mit `registerModule({ name, version, apiVersion, operations })`. `core` prüft Parameter gegen den Katalog, misst die Dauer, setzt `startedAt` und erzwingt Regel 1 bis 5. Module implementieren nur ihre Handler.

## Fake-Module

Unter `src/fakes/` liegt je Modul eine Fassung mit festen, vorher festgelegten Antworten. Sie folgt exakt demselben Vertrag. Verbraucher testen gegen Fakes, ohne zu rendern. Die UI zeigt sichtbar an, wenn ein Fake aktiv ist („Demo-Daten“).
