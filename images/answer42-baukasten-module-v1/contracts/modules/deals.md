# Modul `deals` · Vertrag v0.1

Verkaufschancen mit einer Pipeline. Ein Deal gehört zu genau einem Kontakt im `crm`. Im Kern landet das Modul später entweder als eigenes Modul oder als Teil von `crm`; deshalb heißen die Tabellen schon `crm_deal*`.

Bezug: `examples/artist-os/deals-schema.auszug.ts` (12 Stufen eines Musik-CRM), dort aber **fest verdrahtet und ohne Mandanten**. Hier sind die Stufen je Mandant einstellbar.

## Tabellen (`sql/20_deals.sql`, alle mit `tenant_id` + RLS)

```
crm_pipeline_stages  id, tenant_id, key (unique je tenant), label, sort, is_won (bool), is_lost (bool),
                     created_at
crm_deals            id, tenant_id, title, contact_id (Text, KEIN Fremdschlüssel – gehört dem crm),
                     stage_key, value_cents (int, >= 0), currency ('EUR'), source ('manuell'|'shop'|…),
                     source_ref (z. B. ID der Shop-Anfrage), due_date (date, nullable), notes,
                     created_by, created_at, updated_at, closed_at (nullable)
crm_deal_events      id, tenant_id, deal_id → crm_deals, from_stage, to_stage, actor, note, created_at
```

- `stage_key` muss in `crm_pipeline_stages` des Mandanten existieren. Prüfung im Code (im `plan` und im `handler`), weil RLS einen Fremdschlüssel über `(tenant_id, key)` sauber nur mit zusammengesetztem Schlüssel erlaubt: lege `UNIQUE (tenant_id, key)` an und einen Fremdschlüssel `(tenant_id, stage_key) → crm_pipeline_stages(tenant_id, key)`.
- Erreicht ein Deal eine Stufe mit `is_won` oder `is_lost`, wird `closed_at` gesetzt; zurück in eine offene Stufe setzt es wieder auf `NULL`.

## Standard-Pipeline

Hat ein Mandant keine Stufen, legt `pipeline.ensure` diese an (allgemein, nicht musikspezifisch):

| key | label | Abschluss |
|---|---|---|
| `neu` | Neu | |
| `kontakt` | Im Gespräch | |
| `angebot` | Angebot gemacht | |
| `verhandlung` | Verhandlung | |
| `gewonnen` | Gewonnen | is_won |
| `verloren` | Verloren | is_lost |

Die 12 Stufen aus Artist OS gibt es als zweite Vorlage `musik` (keys und Reihenfolge wie in `DealStage`, Labels auf Deutsch; `paid` und `live` sind `is_won`, eine zusätzliche Stufe `verloren` ist `is_lost`).

## Operationen

| Operation | kind | dataClass | Rollen | Freigabe | Eingabe |
|---|---|---|---|---|---|
| `pipeline.get` | read | internal | admin, freigeber, member, system | – | `{}` → `{ stages: [...] }` |
| `pipeline.ensure` | change | internal | admin, system | `agents`, `fourEyes: false` | `{ template?: 'standard' \| 'musik' }`; legt nur an, wenn noch keine Stufen da sind; sonst `done` mit `data.skipped: true` |
| `pipeline.update` | change | internal | admin | `always` | `{ stages: [{ key, label, sort, isWon?, isLost? }] }`; Stufen mit Deals dürfen nicht entfernt werden (`failed` mit Grund) |
| `deal.create` | change | internal | admin, freigeber, member, system | `agents`, `fourEyes: false` | `{ title, contactId, valueCents?, stageKey?, source?, sourceRef?, dueDate?, notes? }`; prüft per `crm` → `contact.get`, dass der Kontakt existiert (der Aufruf wirft bei unbekannter ID: abfangen und als „Kontakt nicht gefunden“ melden); ohne `stageKey` die erste Stufe nach `sort` |
| `deal.move` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ id, toStageKey, note? }`; schreibt `crm_deal_events` |
| `deal.update` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ id, title?, valueCents?, dueDate?, notes? }` |
| `deal.get` | read | internal | admin, freigeber, member | – | `{ id }` → `{ deal, events: [...] }` |
| `deals.list` | read | internal | admin, freigeber, member | – | `{ stageKey?, contactId?, open?: boolean }` → `{ deals, sumOpenCents }` |
| `deals.by_contact` | read | internal | admin, freigeber, member, system | – | `{ contactId }` → `{ deals }` (für Auskunft nach DSGVO) |

`sumOpenCents` ist die Summe von `value_cents` aller nicht abgeschlossenen Deals der Abfrage. Kein anderer Messwert.

## Werkbank

- **Pipeline als Spalten** (Kanban): je Stufe eine Spalte mit Karten (Titel, Kontaktname aus `contact.get`, Wert in Euro). Verschieben per Ziehen **und** per Tastatur (Karte fokussieren, Menü „Verschieben nach …“).
- Deal anlegen: Kontakt aus `contacts.search` wählen oder im Fake neu anlegen.
- Einstellungen: Pipeline-Vorlage wählen, Stufen umbenennen und sortieren (geht über `pipeline.update`, also mit Freigabe).

## Tests (mindestens)

- Mandantentrennung: Deal in Mandant A ist in Mandant B weder per `deals.list` noch per `deal.get` sichtbar; ein `deal.move` aus B auf die ID aus A schlägt fehl.
- `deal.create` mit unbekanntem Kontakt → `failed`.
- `deal.move` auf `gewonnen` setzt `closed_at`, zurück auf `angebot` setzt es auf `NULL`; beide Male ein Eintrag in `crm_deal_events`.
- `pipeline.update` entfernt eine Stufe mit Deal → `failed` schon im Probelauf (der `plan` wirft), es entsteht keine Freigabe.
- `pipeline.update` braucht Freigabe; Freigabe durch denselben Nutzer → abgelehnt; durch zweiten Admin → `done`.
- `sumOpenCents` stimmt für ein festes Beispiel.
