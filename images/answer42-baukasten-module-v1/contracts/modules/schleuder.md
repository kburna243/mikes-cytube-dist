# Modul `schleuder` · Vertrag v0.1

Content-Fahrplan. Aus einem **Anlass** (neues Angebot, Veröffentlichung, Termin) wird eine Kampagne mit **Slots** (Tag relativ zum Anlass, Uhrzeit, Zweck) und **Posts** je Plattform. Gepostet wird **von Hand**: Die Schleuder schreibt Texte vor, erzeugt Kalendereinträge und markiert, was erledigt ist.

Bezug: `examples/schleuder/` aus der Website eines Musikkunden. Dort ist die Logik fest auf Musik-Releases und eine Marke verdrahtet und speichert die ganze Kampagne als ein JSON-Feld. Hier: allgemeine Anlässe, Markenwerte aus `brand`, normale Tabellen, Mandanten.

## Tabellen (`sql/22_schleuder.sql`, alle mit `tenant_id` + RLS)

```
sch_campaigns   id, tenant_id, kind ('angebot'|'termin'|'veroeffentlichung'|'frei'), title,
                anchor_date (date, der „Tag 0“), message, hashtags (text[]), platforms (text[]),
                links_json, source ('manuell'|'shop'), source_ref (z. B. Shop-Angebots-ID),
                status ('entwurf'|'aktiv'|'abgeschlossen'), created_by, created_at, updated_at
sch_slots       id, tenant_id, campaign_id → sch_campaigns, day_offset (int, z. B. -7, 0, 7),
                time ('HH:MM'), type, title, sort
sch_posts       id, tenant_id, slot_id → sch_slots, platform, placement, text, hashtags (text[]),
                media_vault_id (nullable), status ('entwurf'|'bereit'|'gepostet'|'ausgelassen'),
                posted_at, post_url, sort
```

`platform` und `placement` als feste Listen im Modul (Vorlage `examples/schleuder/platforms.ts` und `types.ts`), aber ohne Mixcloud/Spotify-Sonderfälle als Pflicht: `instagram`, `facebook`, `linkedin`, `youtube`, `tiktok`, `newsletter`, `website`. Zeichenlimits je Plattform wie in `platforms.ts`, fehlende ergänzt und im Bericht mit Quelle belegt oder als „Annahme“ markiert.

## Vorlagen (reine Funktionen, deterministisch, mit Tests)

Eine Vorlage ist eine Liste von Slots mit `day_offset`, `time`, `type`, `title` und Textbausteinen je Plattform. Bezug: `examples/schleuder/plan.ts`.

| Vorlage | Slots |
|---|---|
| `angebot` | −7 Ankündigung („Bald da“), 0 Start („Jetzt neu“), +7 Erinnerung |
| `termin` | −14 Ankündigung, −3 Countdown, −1 Morgen, 0 Heute, +1 Danke |
| `veroeffentlichung` | wie die Release-Vorlage aus `plan.ts`, ohne Musik-Begriffe |
| `frei` | ein Slot an Tag 0 |

Textbausteine nutzen Platzhalter `{titel}`, `{kurztext}`, `{preis}`, `{link}`, `{marke}` und werden beim Anlegen gefüllt. Kein erfundener Text über das Angebot hinaus. Ist ein Platzhalter leer, fällt der Satzteil weg (nicht „undefined“, nicht doppelte Leerzeichen).

## Operationen

| Operation | kind | dataClass | Rollen | Freigabe | Hinweis |
|---|---|---|---|---|---|
| `templates.list` | read | public | alle | – | Vorlagen mit Slots, ohne Mandantendaten |
| `campaign.create` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ kind, title, anchorDate, message?, platforms, hashtags?, links? }`; legt Slots und Posts aus der Vorlage an |
| `campaign.draft_from_offer` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ offerId, anchorDate }`; liest per `shop` → `offer.get` Titel, Kurztext, Preis, erstes Bild (als `media_vault_id`) und den Link aus dem Slug; Vorlage `angebot`; `source: 'shop'`; nur für veröffentlichte Angebote |
| `campaign.get` | read | internal | alle | – | mit Slots und Posts, sortiert |
| `campaigns.list` | read | internal | alle | – | `{ status? }` |
| `campaign.update` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | Titel, Nachricht, `anchorDate` (verschiebt alle Slots mit, weil `day_offset` relativ ist) |
| `post.update` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | Text, Hashtags, Bild, Status; prüft das Zeichenlimit der Plattform (über Limit → `failed` mit Anzahl) |
| `post.mark_posted` | change | internal | admin, freigeber, member | `agents`, `fourEyes: false` | `{ id, postUrl? }`; setzt `posted_at` |
| `campaign.ics` | read | internal | alle | – | Kalenderdatei (RFC 5545) mit einem Termin je Slot; Bezug `examples/schleuder/ics.ts`; Zeitzone Europe/Berlin mit eigenem `VTIMEZONE`-Block (Sommer-/Winterzeit als `RRULE`), Zeilen mit CRLF, gefaltet bei 75 Oktetten, `UID` stabil aus Slot-ID |
| `campaign.share_texts` | read | internal | alle | – | je Post der fertige Text zum Kopieren (Text + Hashtags + Link), Bezug `examples/schleuder/share.ts`; **keine** Aufrufe an Plattformen |
| `campaign.suggest_texts` | read | public | admin, freigeber, member | – | Textvorschläge über `ctx.inference.chat`; ohne Inferenz wirft der `handler` „Inferenz nicht angeschlossen“ |

Kein Auto-Posting, keine Verbindung zu Plattformen, keine Token für soziale Netzwerke.

## Werkbank

- **Kampagnen-Liste** und **Fahrplan** einer Kampagne als Zeitleiste (Tag −7 … +7) mit den Posts je Plattform darunter. Status per Klick auf `bereit` / `gepostet` / `ausgelassen`.
- Post bearbeiten mit Zeichenzähler je Plattform (der Zähler zeigt die Rechnung aus dem Modul, nicht eine eigene).
- „Kopieren“ je Post (Zwischenablage, nur in der Werkbank), „Kalender herunterladen“ (`.ics`).
- **Aus dem Shop:** Bei einem veröffentlichten Angebot in der Shop-Ansicht ein Knopf „Kampagne entwerfen“ → `campaign.draft_from_offer`.

## Tests (mindestens)

- Mandantentrennung für Kampagnen, Slots, Posts.
- Jede Vorlage: feste Eingabe → feste Slots und Texte (Schnappschuss in der Testdatei, nicht als Datei).
- Leere Platzhalter erzeugen keine Lücken.
- `campaign.update` mit neuem `anchorDate` verschiebt die ICS-Termine, nicht die `day_offset`.
- ICS: CRLF, Faltung, Escaping von `,` `;` `\` und Zeilenumbrüchen; `VTIMEZONE` vorhanden; `DTSTART;TZID=Europe/Berlin` für einen Termin im Sommer und einen im Winter.
- Zeichenlimit: genau am Limit erlaubt, ein Zeichen mehr `failed`.
- `campaign.draft_from_offer` für einen Entwurf → `failed`; für ein veröffentlichtes Angebot übernimmt es Titel, Preis und Bild.
