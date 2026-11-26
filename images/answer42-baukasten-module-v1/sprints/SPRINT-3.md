# Sprint 3 · Modul `shop`, Teil Anfragen

**Ziel:** Eine Anfrage zu einem veröffentlichten Angebot wird zu Kontakt (`crm`) und Deal (`deals`). Abschnitt „Sprint 3 · Anfragen“ in `contracts/modules/shop.md`.

## Lies zuerst

`contracts/modules/shop.md`, `contracts/VERTRAG.md` (Abschnitt Systemakteur), `contracts/KERN-FAKES.md` (`crm`), `contracts/modules/deals.md`.

## Baue

1. Operationen aus „Sprint 3 · Anfragen“. Aufrufe an `crm` und `deals` **nur** über `ctx.modules.call`; `shop` kennt keine Tabelle dieser Module.
2. Werkbank: **Posteingang** (Liste, Detail, Status ändern, Link zum Deal). Dazu ein Bereich „Anfrage simulieren“, der als Systemakteur `inquiry.submit` aufruft und überall als Simulation gekennzeichnet ist.

## Nicht tun

Keine Mail. Keine öffentliche Annahmestelle (die baut Answer 42 getrennt). Kein Rate-Limit, kein Honigtopf in diesem Sprint (das prüft später die Annahmestelle; der Honigtopf im Formular kommt in Sprint 4).

## Abnahme

- Tests aus `contracts/modules/shop.md` für Sprint 3, dazu `tenant-isolation` für `shop_inquiries`.
- Ein Test über den ganzen Ablauf: Anfrage → neuer Kontakt → Deal in „Neu“ mit Wert des Angebots → zweite Anfrage mit gleicher E-Mail → **kein** neuer Kontakt, zweiter Deal → Anfrage „angenommen“ → Deal in „Gewonnen“.
- DSGVO-Test: `inquiries.by_contact` findet beide Anfragen, `inquiry.pseudonymize_for_contact` ersetzt die Nachrichten.
- Im Bericht: die Abweichung zum Systemakteur (siehe `VERTRAG.md`) unter „Beim Umzug zu klären“.
- `PRUEFUNG.md` vollständig.
