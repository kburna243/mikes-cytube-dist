# Bestehende Kern-Module, die deine Module aufrufen

Deine Module dürfen diese Operationen über `ctx.modules.call` nutzen. In der Werkbank und in den Tests bildest du sie in `src/kern-fakes/` nach: **gleiche Modul-ID, gleiche Operations-ID, gleiche Eingabe, gleiche Form von `data`, gleiche Fehlerfälle**, mit `defineModule` und echtem SQL auf PGlite. Die Originale stehen in `examples/kern/`. Wo diese Tabelle und das Original sich widersprechen, gilt das Original; melde es im Bericht.

Fakes sind schlank: nur die genannten Operationen, kein Ledger. Die Werkbank zeigt im Kopf, dass der Kern nachgebildet ist.

## `crm` (Original: `examples/kern/crm-module.ts`, Tabellen `examples/kern/12_crm.sql`)

Tabellen `crm_organizations`, `crm_contacts` und `crm_activities` übernimmst du **wörtlich** aus `12_crm.sql` in `sql/00_kern_basis.sql`. Abschnitt 5 (fremde Tabellen) und 6 (Rolle `betriebsruhe_app`) lässt du weg.

| Operation | kind | Rollen | Eingabe | `data` (Form wie im Original) | Fehler |
|---|---|---|---|---|---|
| `contacts.search` | read | alle | `{ query?, phone?, organizationId?, limit? }` | **Array** der Zeilen aus `crm_contacts` (snake_case: `id`, `first_name`, `last_name`, `email`, …) plus `organization_name`, `organization_type`; nur `is_anonymized = false`; sortiert nach `last_name`, `first_name`; Standard-Limit 50 | – |
| `contact.get` | read | alle | `{ id }` | **flach:** alle Spalten des Kontakts, dazu `organization` (Zeile oder `null`) und `activities` (Array) | **wirft** „Kontakt '<id>' nicht gefunden oder Zugriff verweigert.“ |
| `contact.create` | change, `approval: 'agents'`, `fourEyes: false` | alle | `{ organizationId?, firstName?, lastName, role?, email?, phone?, marketingConsent?, consentSource? }` | die angelegte Zeile aus `crm_contacts` (snake_case, `RETURNING *`) | wie im Original |

`contacts.search` mit `query` sucht im Original per `ILIKE '%…%'` über Name, E-Mail und Rolle. Der Fake macht das genauso. **Darum gilt für `shop`:** Treffer zusätzlich exakt auf `email` filtern, ohne Groß-/Kleinschreibung (`anna@…` darf `hanna@…` nicht treffen).

## `brand` (Original: `examples/kern/brand-module.ts`)

| Operation | kind | Rollen | Eingabe | `data` |
|---|---|---|---|---|
| `brand.get` | read | alle | `{}` | alle Spalten von `tenant_brand` plus `is_default: false`; ohne Zeile `DEFAULT_ANSWER42_BRAND` aus dem Original plus `tenant_id`, `is_default: true` |

Tabelle `tenant_brand` übernimmst du wörtlich aus `12_crm.sql` und ergänzt im Fake zwei Spalten, die es im Kern **noch nicht** gibt:

- `font_files JSONB NOT NULL DEFAULT '[]'` mit Einträgen `{ family, weight, style, license, source, vault_id }`. Den Inhalt der Datei holt man über `vault` → `document.get` mit der `vault_id`.
- `release_status TEXT NOT NULL DEFAULT 'entwurf'` (`entwurf` | `freigegeben`).

Dein Code muss damit leben, dass beide Felder im echten Kern **fehlen** können (auch bei der Standardmarke): `font_files` fehlt → Systemschriften und eine Warnung; `release_status` fehlt → gilt als `entwurf`. Die Fixture-Marken stehen in `fixtures/demo.json`.

## `vault` (Original nicht im Paket; nur Vertrag)

| Operation | kind | Rollen | Eingabe | `data` | Fehler |
|---|---|---|---|---|---|
| `document.upload` | change, `approval: 'agents'`, `fourEyes: false` | alle | `{ filename, mimeType?, contentBase64 }` | `{ id, filename, mimeType, size }` | über 5 MB wirft |
| `document.get` | read | alle | `{ id }` | `{ id, filename, mimeType, contentBase64 }` | unbekannt wirft |

Im Original wird verschlüsselt und die Rolle `requiredRoles: ['admin', 'member', 'arzt', 'freigeber']` geprüft; im Fake nicht. Das ist eine bekannte Abweichung: Im Kern darf der Systemakteur `document.upload` **nicht** aufrufen. Kein Modul in diesem Paket lädt deshalb als `system` Dateien hoch. Der Fake speichert in einer Tabelle `vault_documents` (mit `tenant_id` und RLS). Bilder und Schriften laufen **immer** über den Vault; Module halten nur die `vault_id`.
