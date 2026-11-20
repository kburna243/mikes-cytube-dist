# Sprint 0 · Gerüst und `core`

**Ziel:** Ein lauffähiges Vite-Projekt mit der Ordnerstruktur aus `ARCHITEKTUR.md` und dem Modul `core`, das den Vertrag aus `contracts/API.md` vollständig durchsetzt. Dazu eine schlichte Werkstatt-Oberfläche, die den Katalog und Ergebnisse anzeigt.

## Lies zuerst

`START-HERE.md`, `NORDSTERN.md`, `ARCHITEKTUR.md`, `contracts/API.md`, `contracts/modules/core.md`, Bezug `examples/core/retro-kit-API.md`, `skills/frontend-antislop-preflight/SKILL.md`.

## Baue

1. Vite + React 19 + TypeScript strict. Skripte: `dev`, `build`, `test` (vitest), `typecheck` (`tsc --noEmit`), `lint:rules` (siehe `PRUEFUNG.md`, als kleines Node-Skript).
2. Ordner `src/packages/core`, `src/fakes`, `src/app` wie in `ARCHITEKTUR.md`. Für die anderen Module nur leere Ordner mit `README.md` „kommt in Sprint n“.
3. `core` exakt nach `contracts/modules/core.md`: `registerModule`, `invoke`, `resetRegistry`, Typen, Parameterprüfung, Probelauf, Freigaben, `NotAvailable`, `Refused`, nie werfen. Operation `core.ping`.
4. Ein Testmodul nur in den Tests (`demo.change` mit `needsApproval`), um Regeln 5 und 6 zu prüfen.
5. `src/app/api-client.ts`: dünne Hülle um `invoke`. `src/app/store.ts`: Schnittstelle `ProjectStore` mit Implementierung im Speicher + `localStorage`.
6. Oberfläche (Deutsch), drei Bereiche:
   - **Katalog:** alle Module und Operationen, mit `available`, Art (Lesen/Ändern), Freigabe nötig ja/nein.
   - **Ausführen:** Operation wählen, Parameter als Formular aus dem Katalog erzeugt, Schalter „Wirklich ausführen (apply)“. Bei `NeedsUser` erscheint ein Dialog mit dem Text aus `approvals` und den Knöpfen „Freigeben“ und „Abbrechen“. Freigeben ruft mit `approved: true` erneut auf.
   - **Protokoll:** alle `OperationResult` dieser Sitzung, aufklappbar, mit Status-Farbe und Rohansicht (JSON).

## Nicht tun

Keine Fachmodule. Keine Marke laden. Kein Router-Framework nötig. Wenn du eins nimmst, dann nur in `routes.tsx`. Keine Animationen außer Fokus- und Zustandswechseln.

## Abnahme

- Alle Tests aus `contracts/modules/core.md` grün.
- Im UI: `core.ping` mit `echo: "hallo"` ergibt `Ok` und `data.echo = "hallo"`. Eine unbekannte Operation ergibt `Failed`. Ein unbekannter Parameter ergibt `Refused`.
- `PRUEFUNG.md` vollständig.
