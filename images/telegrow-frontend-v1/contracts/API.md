# API-Vertrag (Backend, Stand 29.11.2026)

Abgeleitet aus den Routern des FastAPI-Backends und dem bisherigen Client (`api.ts`). Alle Pfade beginnen mit `/api`. Login heißt: Header `Authorization: Bearer <token>`. Datentypen: `types.ts` und die `interface`s in `api.ts`. Beispielantworten: `../fixtures/`.

Das Backend ist fertig und wird für dich **nicht** geändert. Fehlt dir ein Endpunkt, baue die Oberfläche als „noch nicht verfügbar“ und nenne den Wunsch im Bericht.

## Konto

| Methode | Pfad | Login | Zweck |
|---|---|---|---|
| POST | `/auth/register` | – | `{email, password}` → `{access_token, token_type, user}` |
| POST | `/auth/login` | – | `{email, password}` → wie oben. Mehrfache Fehlversuche werden gedrosselt (429). |
| GET | `/auth/me` | ja | aktueller Nutzer mit `role: "user" | "admin"` |

## Besucher

| Methode | Pfad | Login | Parameter / Antwort |
|---|---|---|---|
| GET | `/health` | – | Status und Liste der Module |
| GET | `/strains/` | – | `q`, `type` (indica, sativa, hybrid, ruderalis), `difficulty`, `thc_min`, `thc_max`, `sort` (`name`, `thc_desc`, `thc_asc`, `cbd_desc`), `offset`, `limit` (1–100, Standard 24) → `{total, offset, limit, items}` |
| GET | `/strains/{id}` | – | eine Sorte |
| GET | `/concentrates/` | – | `q`, `type`, `limit` (bis 1000) → Liste |
| GET | `/concentrates/{id}` | – | ein Konzentrat |
| GET | `/clubs/` | – | `q`, `type`, `city`, `limit` (bis 1000) → Liste mit `latitude`/`longitude` |
| GET | `/clubs/{id}` | – | eine Anbauvereinigung |
| GET | `/events/` | – | `q`, `scope`, `limit` (bis 1000) → Liste |
| GET | `/events/{id}` | – | ein Event |
| GET | `/news` | – | `limit` (1–200), optional `category` → neueste zuerst |
| GET | `/news/academy` | – | Lernartikel |
| GET | `/news/{id}` | – | ein Artikel |
| GET | `/links` | – | `[{category, links: [{name, url}]}]` |
| GET | `/forum/threads` | – | Threads mit Antworten |
| POST | `/forum/threads` | ja | neuen Thread anlegen |
| POST | `/forum/threads/{id}/replies` | ja | antworten |
| POST | `/forum/threads/{id}/like` | – | Like |
| GET | `/shop/products` | – | Produkte |
| POST | `/shop/orders` | ja | Bestellung als Anfrage (keine Zahlung im Frontend) |
| POST | `/tickets/report` | – | Fehlerbericht / Support-Anfrage |
| GET | `/setup-planner/tiers`, `/setup-planner/control-types` | – | Stufen und Steuerungsarten für den Zelt-Planer |

**Datenlage Strains:** rund 37.800 Sorten, Quelle Seedfinder. Viele Felder sind leer (THC bei wenigen Prozent, Effekte selten). Seit 29.11.2026 läuft ein neuer Abruf, danach sind `type` und `flowering_days` deutlich besser. Zeig fehlende Werte als „keine Angabe“ und biete Filter so an, dass leere Ergebnisse erklärt werden.

## Grower-App (alle mit Login)

| Methode | Pfad | Zweck |
|---|---|---|
| GET / POST | `/tents` | Zelte lesen / anlegen |
| PUT / DELETE | `/tents/{id}` | ändern / löschen |
| POST | `/tents/{id}/activate` | aktives Zelt setzen |
| GET | `/telemetry/current` | aktueller Messwert (`temp`, `rh`, `vpd`, `co2`, `lux`, `par`, `soil`, `timestamp`, `sensors`) |
| GET | `/telemetry/history?minutes=` | Verlauf, `minutes` 5–1440 (also höchstens 24 h) |
| GET / POST | `/telemetry/config` | Datenquelle und Integrationen (Home Assistant, MQTT, Tapo, Node-RED) |
| POST | `/telemetry/test` | Verbindung testen |
| GET / POST | `/telemetry/control` | Steuerungsziele lesen / setzen |
| GET | `/telemetry/tapo-status`, `/telemetry/mqtt-status`, `/telemetry/mqtt-discovered`, `/telemetry/nodered-status` | Gerätestatus |
| POST | `/telemetry/tapo-control`, `/telemetry/mqtt-control`, `/telemetry/ha-service` | Gerät schalten |
| POST | `/telemetry/ha-discover`, `/telemetry/ha-devices`, `/telemetry/tapo-probe`, `/telemetry/mqtt-sniff` | Geräte finden (Einrichtung) |
| GET / POST | `/telemetry/nodered-flows` | Flows exportieren / importieren |
| POST | `/telemetry/ha-backup-import` | Home-Assistant-Backup einlesen |
| GET / POST | `/growlogs` | Grow-Tagebuch lesen / Eintrag anlegen |
| DELETE | `/growlogs/{id}` | Eintrag löschen |
| GET | `/plantcam/alerts` | Hinweise der Pflanzenkamera |
| POST | `/plantcam/alerts/{id}/acknowledge`, DELETE `/plantcam/alerts/{id}` | quittieren / löschen |
| POST | `/plantcam/analyze` | Bild analysieren (Antwort kann dauern, Ladezustand zeigen) |
| GET / POST | `/setup-planner/equipment`, DELETE `/setup-planner/equipment/{id}` | eigene Ausstattung |
| POST | `/setup-planner/generate` | Ausstattungsvorschlag erzeugen |
| GET | `/pair/devices`, POST `/pair/link/start`, `/pair/link/poll`, `/pair/devices/{id}/revoke` | Geräte koppeln (Grow-Box) |
| GET | `/shop/orders` | eigene Bestellungen |

Schalten (`*-control`, `ha-service`) ist eine echte Aktion an echter Hardware: Bestätigung vor dem Schalten, danach den tatsächlichen Zustand neu lesen, nie optimistisch „an“ anzeigen.

## Admin (Rolle `admin`)

Das Backend hat heute **kaum eigene Admin-Endpunkte**. Was es gibt:

| Methode | Pfad | Zweck |
|---|---|---|
| GET | `/diagnostics/`, `/diagnostics/{id}` | Diagnose-Pakete der Grow-Boxen |
| GET | `/shop/orders` | Bestellungen (ob der Admin alle sieht, ist nicht belegt: im Bericht prüfen und nennen) |

Alles andere im Admin (Nutzerverwaltung, Fehlerberichte lesen, Inhalte freigeben) ist **„noch nicht verfügbar“** und im Demo-Modus mit Beispieldaten gekennzeichnet.

## Kitchen

Kein Backend. Rezepte kommen aus `../examples/kitchen/recipes.ts`, eigene Rezepte und Infusionen speichert die App im Browser (über ein Modul in `src/api/`, nicht direkt in Komponenten). Der KI-Rezeptgenerator der alten App ruft Gemini direkt aus dem Browser auf. Das fällt weg: Der Bereich heißt „noch nicht verfügbar“.

## Nicht für das Frontend

`/*/ingest`, `/telemetry/ingest`, `/growlogs/sync`, `POST /news`, `/diagnostics/ingest`, `/pair/start`, `/pair/poll`, `/pair/approve`, `/insights`: Maschinen-Schnittstellen mit eigenen Schlüsseln. Nicht aufrufen.
