# Beispiele aus bestehenden Answer-42-Projekten

Das ist **echter Code aus unseren Projekten**. Er zeigt, was es schon gibt und wie es gemeint ist. Lies ihn, übernimm Logik, Formeln und Strukturen und bring sie in die Form, die `ARCHITEKTUR.md` und der Modulvertrag verlangen. **Nicht einfach kopieren.** Jede übernommene Stelle nennst du im Sprint-Bericht mit Quelldatei.

| Datei | Herkunft | Wofür als Bezug | Was du NICHT übernimmst |
|---|---|---|---|
| `kern/executor.ts` | Kern: Ausführer | **Verbindliche Vorlage für deinen Test-Ausführer:** Statusfolge, Freigabe, `stale`-Vergleich, Ablauf, Ablehnen, Dienstrollen, `createModulesContext` für geschachtelte Aufrufe | Pool, Ledger, Login-Session, Inferenz-Budget, REST/MCP |
| `kern/ledger-hash.ts` | Kern: Ledger | `canonicalJsonStringify` wörtlich (für den `stale`-Vergleich) | alles andere in der Datei |
| `kern/dummy-module.ts` | Kern: Beispielmodul | **Grundform jedes Moduls:** `defineModule`, `read` und `change`, `plan` → `handler` → `verify`, SQL mit Platzhaltern | `registerModule` beim Laden (Selbstregistrierung): bei dir registriert der Ausführer die Module ausdrücklich |
| `kern/crm-module.ts` | Kern: Modul `crm` | Ein großes, echtes Modul: Schemas, `approval: 'agents'`, Fehlertexte auf Deutsch, Prüfen der Organisation vor dem Anlegen. Vorlage für die Fakes in Sprint 0. | DSGVO-Löschung und -Export im Detail (gehört dem CRM), Verknüpfung zu Rechnungen und Projekten |
| `kern/brand-module.ts` | Kern: Modul `brand` | `brand.get` mit Standardmarke, Aufbau von `tokens` und `theme_css`. Vorlage für den Fake. | `brand.import` (ZIP-Import der Markenwerkstatt), `Buffer` |
| `kern/12_crm.sql` | Kern: Migration CRM | **SQL-Stil verbindlich:** Tabellen, Indizes, RLS `ENABLE` + `FORCE`, Richtlinien, Rechte | Abschnitt 5 (fremde Tabellen), Rolle `betriebsruhe_app` (bei dir `app_user`) |
| `kern/01_rls_setup.auszug.sql` | Kern: Grundtabellen | `tenants`, App-Rolle ohne `BYPASSRLS` | Ledger-Tabelle (brauchst du nicht) |
| `artist-os/deals-schema.auszug.ts` | Künstler-CRM eines Musikkunden (Drizzle) | Die 12 Deal-Stufen als Vorlage `musik`; welche Felder ein Deal braucht (`value_cents`, `contact_id`, `due_date`, `notes`) | `owner_id` statt Mandant (dort ohne Wirkung), feste Standardwerte wie `'Berlin'` oder `'1.500 € – 5.000 €'`, Lizenz- und Rechtefelder |
| `schleuder/types.ts` | Content-Schleuder auf der Website eines Musikkunden | Begriffe Kampagne, Slot, Post, Plattform, Platzierung, Status | eine Kampagne als ein JSON-Feld (bei dir drei Tabellen), Musik-Arten (`single`, `ep`, `album`), feste Themes |
| `schleuder/plan.ts` | dito | **Wie aus einem Datum ein Fahrplan wird:** Slots mit Tagesabstand, Texte je Plattform | Musik-Texte, fest eingebaute Marke |
| `schleuder/platforms.ts` | dito | Plattform-Regeln, Zeichenlimits, Warnungen je Post | Mixcloud/Spotify als Pflichtplattformen |
| `schleuder/captions.ts` | dito | Textbausteine mit Platzhaltern | englische Zweitfassung (nicht im Vertrag) |
| `schleuder/ics.ts` | dito | Kalenderexport | prüfe ihn gegen RFC 5545 (Faltung, Escaping); was fehlt, ergänzt du und nennst es |
| `schleuder/share.ts` | dito | fertige Teiltexte zum Kopieren | Aufrufe an Plattform-URLs zum Teilen (bei dir nur Text) |

Nicht im Paket, mit Absicht: der Prototyp eines Multi-Tenant-CRM aus AI Studio (`crm-hub`). Er hat den Mandanten ungeprüft aus Query und Header genommen und offene Datenbank-Richtlinien (`USING (true)`). Genau das darf hier nicht passieren.
