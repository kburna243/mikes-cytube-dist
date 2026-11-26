# Sprint 1 · Modul `deals`

**Ziel:** Das Modul `deals` vollständig nach `contracts/modules/deals.md`, mit Kanban in der Werkbank.

## Lies zuerst

`contracts/modules/deals.md`, `contracts/VERTRAG.md`, `examples/artist-os/deals-schema.auszug.ts`, `examples/kern/crm-module.ts` (Aufbau eines Moduls im Kern: `plan`, `handler`, `verify`, SQL mit Platzhaltern), `examples/kern/12_crm.sql` (SQL-Stil).

## Baue

1. `sql/20_deals.sql`.
2. `src/modules/deals/` mit `index.ts`, `deals-module.ts`, `types.ts`, `API.md`, Tests.
3. Pipeline-Vorlagen `standard` und `musik` als reine Daten in `pipeline-templates.ts`.
4. Werkbank: Bereich **Deals** mit Kanban, Deal anlegen, Deal-Details mit Verlauf (`crm_deal_events`), Einstellungen der Pipeline.

## Nicht tun

Keine Rechte, Splits, Verträge, Portale, Tracks aus Artist OS. Keine Lizenzfelder (`license_type`, `territory`). Kein Bezug zum Shop.

## Abnahme

- Alle Tests aus `contracts/modules/deals.md` grün, dazu `tenant-isolation`.
- In der Werkbank: Standard-Pipeline anlegen, Deal für einen Fixture-Kontakt anlegen, per Tastatur auf „Gewonnen“ verschieben, Verlauf zeigt den Wechsel.
- `PRUEFUNG.md` vollständig.
