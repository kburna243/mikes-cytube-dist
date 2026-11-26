# Modul `shop` · Vertrag v0.1

Kunden legen **Produkte** (physisch oder digital) und **Dienstleistungen** (Termin, Paket, Stundensatz) an, pflegen Bilder, Preise und Texte und veröffentlichen sie auf ihrer Website. Der Shop ist **Katalog plus Anfrage-Annahme**, kein Shopsystem: kein Warenkorb, keine Bezahlung, kein Lager, keine Terminbuchung mit Kalender, keine Gutscheine.

Gebaut in drei Sprints: Katalog (2), Anfragen (3), Export (4).

## Tabellen (`sql/21_shop.sql`, alle mit `tenant_id` + RLS)

```
shop_categories       id, tenant_id, title, slug (unique je tenant), sort, created_at
shop_offers           id, tenant_id, kind ('product'|'service'), slug (unique je tenant), title, summary,
                      description_md, status ('draft'|'published'|'archived'),
                      price_cents (int >= 0, brutto, nullable = „Preis auf Anfrage“), currency ('EUR'),
                      tax_rate (19|7|0), price_note (z. B. 'ab', 'pro Stunde'), category_id → shop_categories,
                      sort, created_by, published_at, updated_at, created_at
shop_offer_media      id, tenant_id, offer_id → shop_offers, vault_id, alt_text (Pflicht, nicht leer),
                      sort, source ('upload'|'werkstatt'), credits_json (Quelle, Lizenz, Werkzeug)
shop_offer_variants   id, tenant_id, offer_id → shop_offers, label (z. B. „Größe M“), price_cents (nullable =
                      Preis des Angebots), sku, sort
shop_service_options  offer_id (PK) → shop_offers, tenant_id, duration_min, location
                      ('vor_ort'|'online'|'beim_kunden'), lead_time_days
shop_inquiries        id, tenant_id, offer_id → shop_offers, variant_id (nullable), contact_id (Text, gehört
                      dem crm), deal_id (Text, gehört deals), message, wished_date (date, nullable),
                      status ('neu'|'beantwortet'|'angenommen'|'abgelehnt'), consent_at (Pflicht),
                      source_url, created_at
shop_settings         tenant_id (PK), shop_slug (unique), legal_links_json ({impressum, datenschutz, agb?}),
                      inquiry_endpoint (URL der öffentlichen Annahmestelle), publish_needs_approval (bool,
                      Standard true), updated_at
```

**Kontaktdaten (Name, E-Mail, Telefon) stehen nicht im Shop**, nur `contact_id`. Kein Feld `stock`, kein Feld für Bestellungen.

## Operationen

### Sprint 2 · Katalog

| Operation | kind | dataClass | Rollen | Freigabe | Hinweis |
|---|---|---|---|---|---|
| `settings.get` | read | internal | admin, freigeber, member, system | – | ohne Zeile Standardwerte |
| `settings.update` | change | internal | admin | `always` | |
| `category.upsert` | change | internal | admin, member | `agents`, `fourEyes: false` | `{ id?, title, slug?, sort? }`; Slug aus Titel, wenn leer (siehe Slug-Regel) |
| `categories.list` | read | internal | alle | – | |
| `offer.upsert` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | legt an oder ändert, **nur** im Status `draft`; ein veröffentlichtes Angebot wird beim Ändern wieder `draft` und muss neu veröffentlicht werden. Varianten (Produkt) bzw. Dienstleistungsoption (Service) im selben Aufruf |
| `offer.get` | read | internal | alle | – | mit Medien, Varianten, Option |
| `offers.list` | read | internal | alle | – | Filter `{ kind?, status?, categoryId? }`, sortiert nach `sort` |
| `offer.reorder` | change | internal | admin, member | `agents`, `fourEyes: false` | `{ ids: string[] }` |
| `media.attach` | change | internal | admin, member | `agents`, `fourEyes: false` | `{ offerId, vaultId, altText, source, credits }`; prüft per `vault` → `document.get`, dass das Bild existiert und `image/*` ist |
| `media.upload_and_attach` | change | internal | admin, member | `agents`, `fourEyes: false` | `{ offerId, filename, mimeType, contentBase64, altText, credits }`; ruft `vault` → `document.upload`, dann wie `media.attach` |
| `media.detach` | change | internal | admin, member | `agents`, `fourEyes: false` | löscht nur die Verknüpfung, nicht die Datei im Vault |
| `offer.publish` | change | public | admin, freigeber | `always` **wenn** `publish_needs_approval`, sonst direkt (siehe unten) | Pflichtprüfung, siehe unten |
| `offer.archive` | change | public | admin, freigeber | wie `offer.publish` | |
| `copy.suggest` | read | public | admin, freigeber, member | – | Produkttext im Ton der Marke über `ctx.inference.chat`; ohne Inferenz wirft der `handler` „Inferenz nicht angeschlossen“ (Antwort `failed`) |

**Freigabe je Mandant:** `approval` ist im Vertrag statisch. Deshalb gibt es `offer.publish` (mit `approval: 'always'`) **und** `offer.publish_direct` (mit `approval: 'agents'`, `fourEyes: false`). `offer.publish_direct` prüft im `plan` und im `handler` `publish_needs_approval = false` und lehnt sonst ab. Gleiches für `offer.archive` / `offer.archive_direct`. Die Werkbank ruft je nach Einstellung die passende auf.

**Pflichtprüfung vor dem Veröffentlichen** (im `plan` und nochmal im `handler`). Scheitert sie, **wirft** der `plan` einen Fehler mit der vollständigen Liste; Antwort `failed`, es entsteht **keine** Freigabe. Der `plan` liefert in `changes` nur, was sich ändert (Status, Angebots-ID), keine Uhrzeit:
- Titel, Slug, Kurztext nicht leer; mindestens ein Bild mit Alternativtext.
- Produkt: Preis oder Varianten mit Preis, oder bewusst „Preis auf Anfrage“ (`price_cents = NULL` **und** `price_note` gesetzt).
- Dienstleistung: `shop_service_options` vorhanden.
- `shop_settings.legal_links_json` hat `impressum` und `datenschutz`.
- Marke über `brand` → `brand.get`: `release_status = 'freigegeben'`. Sonst `failed` mit „Marke ist noch nicht freigegeben“.
- Jede Prüfung, die fehlschlägt, steht einzeln in der Antwort (Liste), nicht nur die erste.

**Slug-Regel:** klein, `ä→ae ö→oe ü→ue ß→ss`, alles andere als `-`, mehrfache `-` zusammengezogen, Ränder entfernt, max. 60 Zeichen. Bei Kollision `-2`, `-3`, … Eine reine Funktion mit eigenem Test.

### Sprint 3 · Anfragen

| Operation | kind | dataClass | Rollen | Freigabe | Hinweis |
|---|---|---|---|---|---|
| `inquiry.submit` | change | internal | **nur** `system` | `agents` | siehe Ablauf |
| `inquiries.list` | read | internal | admin, freigeber, member | – | Filter `{ status?, offerId? }`; Name und E-Mail holt die Antwort per `crm` → `contact.get` dazu |
| `inquiry.update` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ id, status }`; `angenommen` → `deals` → `deal.move` auf die erste Stufe mit `is_won` (nach `sort`, aus `pipeline.get`), `abgelehnt` → erste Stufe mit `is_lost` |
| `inquiries.by_contact` | read | internal | admin, system | – | für Auskunft nach DSGVO |
| `inquiry.pseudonymize_for_contact` | change | internal | admin, system | `agents`, `fourEyes: false` | `{ contactId }`: setzt `message` auf „[gelöscht]“ und `source_url` auf `NULL` bei allen Anfragen des Kontakts |

**Ablauf `inquiry.submit`** (Eingabe `{ offerSlug, variantId?, firstName?, lastName, email, phone?, message, wishedDate?, consent: true, sourceUrl? }`, alles in einer Transaktion):
1. `consent` muss `true` sein, sonst `failed`. `email` muss eine plausible Adresse sein (ein `@`, ein Punkt in der Domain), `message` höchstens 4000 Zeichen.
2. Angebot per Slug suchen, muss `published` sein, sonst `failed`.
3. `crm` → `contacts.search` mit der E-Mail als `query`, Treffer **exakt** auf `email` filtern (ohne Groß-/Kleinschreibung). Genau ein Treffer → diesen nehmen. Sonst `crm` → `contact.create` mit `consentSource: 'shop-anfrage'`, `marketingConsent: false` (die Einwilligung gilt der Anfrage, nicht der Werbung).
4. `deals` → `pipeline.ensure` (Vorlage `standard`), dann `deals` → `deal.create` mit `title` = „Anfrage: <Angebotstitel>“, `valueCents` = Preis der Variante bzw. des Angebots (bei „auf Anfrage“ 0), `source: 'shop'`, `sourceRef` = ID der Anfrage.
5. Zeile in `shop_inquiries` mit `contact_id`, `deal_id`, `consent_at = NOW()`.
6. Antwort `data`: `{ inquiryId, contactId, dealId, contactWasNew }`.

Benachrichtigung per Mail gibt es in v1 nicht. Der Posteingang in der Werkbank zeigt neue Anfragen.

### Sprint 4 · Export

| Operation | kind | dataClass | Rollen | Freigabe | Hinweis |
|---|---|---|---|---|---|
| `export.build` | read | public | admin, freigeber, system | – | erzeugt den Export **als Daten** (siehe Format); schreibt nichts |
| `export.preview_offer` | read | public | alle | – | HTML einer einzelnen Angebotsseite, auch für Entwürfe; Entwürfe tragen sichtbar „ENTWURF“ |

`export.build` ist `read`, weil er nur liest und Dateien als Rückgabewert liefert. Wohin die Dateien gehen (rsync auf den Webserver), entscheidet später der Kern. In der Werkbank: Herunterladen als ZIP (fflate, nur in `src/werkbank/`).

**Format `shop-export/v1`** – Rückgabe `data = { format: 'shop-export/v1', files: Array<{ path, contentType, text? , base64? }>, warnings: string[] }`:

```
shop.json            { format, generatedAt, shop: { slug, legal }, categories: [...],
                       offers: [{ slug, kind, title, summary, descriptionHtml, price: { cents, currency,
                       taxRate, note } | null, variants: [...], service?: {...}, media: [{ path, alt,
                       credits }], url }], inquiry: { endpoint, fields: [...] } }
theme.css            theme_css aus brand.get, dazu @font-face für jede Datei aus font_files
fonts/<datei>.woff2  aus font_files (Inhalt per vault → document.get); fehlen sie: Systemschriften und
                     eine Warnung „Schrift ohne Datei, Systemschrift verwendet“
media/<slug>-<n>.<ext>  alle Bilder veröffentlichter Angebote
index.html           Katalogübersicht, nach Kategorie gruppiert
angebot/<slug>.html  je Angebot: Bilder, Text, Preis, Varianten bzw. Dauer/Ort, Anfrageformular
embed/shop-embed.js  Web Component <a42-shop src="shop.json"> für fremde Websites (siehe unten)
LIZENZEN.md          Credits aller Bilder und Schriftlizenzen
```

Regeln für den Export:
- **Nur veröffentlichte Angebote.** Entwürfe und Archiviertes tauchen nirgends auf, auch nicht in `shop.json`.
- **Keine externe URL** außer `inquiry_endpoint` und den Rechtstext-Links. Kein CDN, keine Tracker, kein Google Fonts. Ein Test durchsucht alle Textdateien des Exports.
- **Deterministisch:** gleiche Daten, gleiche Dateien (bis auf `generatedAt`). Reihenfolge nach `sort`, dann `slug`.
- `description_md` → HTML mit einem **kleinen eigenen** Markdown-Umwandler (Absätze, `**fett**`, `*kursiv*`, Listen mit `-`, Links nur `https://`). Alles andere wird als Text ausgegeben, HTML im Quelltext wird **immer** maskiert. Eigener Test mit Skript-Einschleusung (`<script>`, `javascript:`-Link, `onerror=`).
- Preise deutsch formatiert: `1.234,50 €`, bei Steuersatz der Hinweis „inkl. 19 % MwSt.“ bzw. „inkl. 7 % MwSt.“, bei 0 „umsatzsteuerfrei“. `price_note` „ab“ steht vor dem Preis, alle anderen dahinter.
- **Anfrageformular:** `POST` an `inquiry_endpoint` mit den Feldern aus `inquiry.submit` (ohne `consent` als Text, sondern als Pflicht-Häkchen mit Link auf die Datenschutzerklärung) und einem verborgenen Honigtopf-Feld `website`. Ohne `inquiry_endpoint` wird statt des Formulars „Anfragen sind gerade nicht möglich“ angezeigt und eine Warnung ausgegeben.
- Barrierefrei: semantisches HTML, Alternativtexte, Fokus sichtbar, Kontrast der Markenfarben laut `contrast_warnings` als Warnung durchreichen.
- **Web Component** `shop-embed.js`: ein `<script type="module">` ohne Abhängigkeiten, liest `shop.json` vom eigenen Ursprung, rendert Karten in ein Shadow DOM mit den CSS-Variablen aus `theme.css`. Lebt im Export, nicht in `src/modules/shop` – das Modul liefert sie als festen String aus einer eigenen Datei `embed-source.ts`.

## Werkbank

- **Katalog:** Liste mit Filter (Art, Status, Kategorie), Reihenfolge per Ziehen und per Tastatur.
- **Angebot bearbeiten:** in drei Schritten statt einem langen Formular: 1. Was ist es (Art, Titel, Kategorie) · 2. Text und Bilder · 3. Preis und Varianten bzw. Dauer und Ort. Rechts eine Vorschau über `export.preview_offer`. Knopf „Text vorschlagen“ ist sichtbar deaktiviert mit Hinweis, solange keine Inferenz angeschlossen ist.
- **Veröffentlichen:** zeigt die Pflichtprüfung als Liste mit Haken; bei Freigabe „Wartet auf Freigabe“.
- **Posteingang:** Anfragen mit Status, Kontakt, verknüpftem Deal (Link in die Deals-Ansicht).
- **Website-Vorschau (Sprint 4):** zeigt den Export im `<iframe sandbox>`. Ein abgeschicktes Formular wird **in der Werkbank abgefangen** und als Systemakteur an `inquiry.submit` gegeben; darüber steht „Simuliert die öffentliche Annahmestelle“.
- **Export herunterladen** als ZIP.

## Tests (mindestens)

- Mandantentrennung für `shop_offers`, `shop_inquiries`, `shop_settings`.
- Slug-Regel inklusive Umlaute und Kollision.
- Pflichtprüfung: jede einzelne Lücke führt zu genau einer Meldung; Marke `entwurf` blockiert.
- `offer.publish` mit `publish_needs_approval = true` → `needs-approval`; `offer.publish_direct` in diesem Fall → `failed`.
- Ändern eines veröffentlichten Angebots setzt es auf `draft`.
- `inquiry.submit`: als Agent (`isMachineUser: true`, Rolle `system`) → `needs-approval`; ohne Consent `failed`; mit vorhandener E-Mail kein zweiter Kontakt; Deal mit `source = 'shop'` angelegt; nicht veröffentlichtes Angebot `failed`; Rolle `member` darf nicht aufrufen.
- `inquiry.update` auf `angenommen` bewegt den Deal in die Gewonnen-Stufe, auch bei der Pipeline-Vorlage `musik`.
- Export: nur veröffentlichte Angebote; keine fremden URLs; Markdown maskiert Skripte; Preisformat; fehlende Schrift ergibt Warnung, keinen Absturz; zwei Läufe ergeben gleiche Dateien.
