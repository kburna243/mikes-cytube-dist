# ARENA-PROMPT · TeleGrow Frontend, Runde 1 (Fundament)

Für Fried: Alles ab der Linie in arena.ai (WebDev) einfügen. Der Prompt ist in sich geschlossen; die Beispieldaten lädt die App selbst von GitHub. Für die Runden danach: `RUNDEN.md`.

---

Du baust das **Frontend von TeleGrow** neu, einer deutschsprachigen Plattform für legales Cannabis-Homegrowing in Deutschland (Konsumcannabisgesetz, KCanG). Das Backend existiert bereits. In dieser Runde legst du das **Fundament**: Design-System, App-Rahmen und **alle Seiten aller vier Bereiche** als echte, durchklickbare Ansichten mit Beispieldaten. Feinschliff kommt in späteren Runden. Breite vor Tiefe: lieber jede Seite solide als drei Seiten perfekt.

## 1. Die vier Bereiche und ihre Seiten

**Besucher** (ohne Konto, Pfad `/`)
- `/` Startseite: Suchfeld für Sorten, Kacheln mit echten Zahlen (Sorten gesamt, Clubs, kommende Events), die drei neuesten News. Kein Werbe-Hero.
- `/strains` Sorten-Datenbank: Suche, Filter Typ (indica, sativa, hybrid, ruderalis), THC von–bis, Sortierung (Name, THC absteigend); Karten mit Name, Breeder, Typ, Blütezeit, THC/CBD. `/strains/:id` Steckbrief mit allen vorhandenen Feldern, Quelle (`source_url`, `license_note`) und Stand (`scraped_at`).
- `/concentrates`, `/clubs` (mit Stadt-Filter, Adresse, Mitgliedschaft, „in OpenStreetMap öffnen“), `/events` (kommende zuerst, Download als `.ics`)
- `/news` (mit Quelle und Datum), `/wissen` (kuratierte Links nach Kategorie), `/forum` (lesen; schreiben nur angemeldet), `/shop` (Bestellung ist eine Anfrage, keine Zahlung), `/download` (Apps), `/support` (Formular)

**Grower-App** (angemeldet, Pfad `/app`, wie eine Handy-App mit unterer Navigation, ab 1024 px Seitenleiste)
- `/app` Hub: je Zelt Temperatur, Luftfeuchte, VPD, CO₂ mit Zielbereich und Status **in Worten** („im Zielbereich“, „zu feucht“), Messzeitpunkt sichtbar; letzter Tagebucheintrag.
- `/app/zelte` Zelte (anlegen, umbenennen, aktiv setzen), `/app/klima` Verlauf 1/6/24 h als Diagramm mit Zielbereich-Band, Geräte (Licht, Abluft) schalten nur nach Bestätigung, `/app/tagebuch` Grow-Tagebuch, `/app/mehr` Konto und Einstellungen.

**Admin** (Rolle `admin`, Pfad `/admin`): Übersicht (Zahlen), Bestellungen, Diagnose, dazu Fehlerberichte und Nutzer als „noch nicht verfügbar“.

**Kitchen** (ohne Konto, Pfad `/kitchen`): Rezepte, **Dosierungsrechner** (Formel unten), eigene Infusionen, rechtlicher Hinweis beim ersten Öffnen.

## 2. Daten

Alle Daten holst du über **eine** API-Schicht (`src/api/`); Komponenten rufen nie selbst `fetch` auf. In dieser Runde läuft die App im **Demo-Modus** und lädt diese Dateien (CORS ist offen):

`DATA_BASE = https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/fixtures`

| Datei | Inhalt |
|---|---|
| `strains.json` | `{total, items}`; echte Daten, viele Felder `null` |
| `concentrates.json`, `clubs.json`, `events.json`, `news.json`, `links.json`, `shop-products.json`, `forum-threads.json` | Listen (echte Daten bzw. Startdaten) |
| `demo-user.json`, `demo-admin.json` | Demo-Konten (`role: "user"` / `"admin"`) |
| `tents.json`, `telemetry-current.json`, `telemetry-history-24h.json`, `growlogs.json` | Grower-Daten (erfunden) |

Rezepte für die Kitchen: `.../telegrow-frontend-v1/examples/kitchen/recipes.ts` (Datenstruktur in `examples/kitchen/types.ts`). Feldnamen aller Typen: `.../telegrow-frontend-v1/contracts/types.ts`.

Die API-Schicht bekommt einen Modus `"demo" | "live"`. Live (später): `API_BASE` + `/api/strains/?q=&type=&thc_min=&thc_max=&sort=&offset=&limit=`, `/api/clubs/`, `/api/events/`, `/api/news`, `/api/tents`, `/api/telemetry/current`, `/api/telemetry/history?minutes=` usw. Baue die Funktionen so, dass nur die Quelle wechselt, nicht die Komponenten. Filter und Suche im Demo-Modus clientseitig, im Live-Modus über Query-Parameter.

**Demo ist sichtbar:** fester Banner „Demo-Modus · Beispieldaten, nichts wird gespeichert“ auf jeder Seite. Login im Demo-Modus: Auswahl „als Grower“ oder „als Admin“. Kein stiller Rückfall auf Demo-Daten im Live-Modus, sondern ein Fehlerzustand mit „Erneut versuchen“.

## 3. Look

Werkzeug, nicht Club-Flyer: ruhig, präzise, vertrauenswürdig. Dunkles Grün-Schwarz, ein kräftiges Mint als einziger Akzent.

```css
@theme {
  --font-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-exo: "Exo 2", ui-sans-serif, system-ui, sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, monospace;
  --color-background: #0e1514; --color-surface: #0e1514;
  --color-surface-container-lowest: #090f0f; --color-surface-container-low: #161d1c;
  --color-surface-container: #1a2120; --color-surface-container-high: #242b2a; --color-surface-container-highest: #2f3635;
  --color-on-surface: #dde4e2; --color-on-surface-variant: #bbcac1;
  --color-outline: #86948c; --color-outline-variant: #3d4a43;
  --color-secondary: #40e799; --color-on-secondary: #003920;
  --color-primary-container: #77fac9; --color-primary-fixed-dim: #57ddae;
}
```

- Exo 2 für Überschriften und große Zahlen, Inter für Text, JetBrains Mono für Messwerte und Einheiten. Schriften über `@fontsource`-Pakete, **kein Google-Fonts-Link, kein CDN.**
- Akzent nur für primäre Aktionen, aktive Navigation und Werte im Zielbereich. Ergänze Statusfarben (im Ziel, Warnung, außerhalb, offline); Status nie nur über Farbe.
- Logo: `.../telegrow-frontend-v1/assets/telegrow-icon.svg` und `telegrow-logo.svg`. Nicht nachzeichnen, nicht umfärben.
- **Weglassen:** Neon-Glow, Text-Glow, Glas-Effekt auf jeder Karte, Laufschriften, Partikel, KI- oder Stockbilder, Cannabis-Klischees. Karten müssen ohne Bild vollständig wirken (die Daten haben fast nie Bilder).
- Mobil zuerst (360 px), Kontrast AA, Tastatur und sichtbarer Fokus, Touch-Ziele ≥ 44 px, `prefers-reduced-motion`. Zahlen deutsch (`24,6 °C`, `37.828`), Datum `29.11.2026`.

## 4. Regeln, die nie gebrochen werden

1. **Altersabfrage 18+** vor allen Inhalten, auch beim direkten Aufruf einer Unterseite.
2. **Keine Konsumwerbung** (KCanG § 6), keine Heilversprechen. Effekte aus der Datenbank als „laut Quelle“.
3. **Keine erfundenen Werte.** Fehlt ein Feld, steht „keine Angabe“, nie 0 oder geschätzt. Kein `Math.random` für Anzeigewerte.
4. **Ehrlich:** Was nicht funktioniert, heißt „noch nicht verfügbar“. Sensorwert älter als 15 Minuten: „Sensor offline seit …“. Geräte nach dem Schalten erst als „an“ zeigen, wenn der Zustand neu gelesen ist.
5. **Keine Daten an Dritte:** keine Tracker, kein KI-Aufruf aus dem Browser, keine externen Karten- oder Schriftdienste.
6. Jede Datenansicht hat vier Zustände: lädt, Fehler mit „Erneut versuchen“, leer mit Erklärung, Daten.

## 5. Dosierungsrechner (Kitchen), Formel exakt so

```ts
rawThcMg = gramm * 1000 * (thcProzent / 100)
activatedThcMg = rawThcMg * 0.75          // Decarboxylierung
totalInfusedThcMg = activatedThcMg * 0.93 // Extraktion
thcPerMlMg = totalInfusedThcMg / fettMl
thcPerServingMg = thcPerMlMg * rezeptFettMl / portionen
// < 5 mg mild, 5 bis < 15 mg mittel, ab 15 mg stark (deutliche Warnung, nicht nur farbig)
```

Ergebnis mit Einheit und dem Hinweis „Schätzung aus deinen Angaben · langsam anfangen, Wirkung kann bis zu 2 Stunden dauern“. Kein „perfekte Dosis“, kein „sicher“.

## 6. Technik und Aufbau

- Vite, React 19, TypeScript strict, Tailwind CSS v4, `react-router-dom` 7, `lucide-react`, `recharts` (Diagramme). Sonst nichts ohne Not; kein KI-SDK, kein Server.
- Router mit `basename` aus `import.meta.env.BASE_URL` (die Seite läuft später unter `/telegrow/`).
- Ordner: `src/config.ts` (einzige Stelle mit `import.meta.env`, enthält `DATA_BASE`, `API_BASE`, Links für Impressum/Datenschutz/Downloads), `src/api/` (Client, Modus, Demo-Lader, eine Datei je Bereich: `strains.ts`, `clubs.ts`, `tents.ts`, `telemetry.ts` …; einzige Stelle mit `fetch` und `localStorage`), `src/design/` (Button, Card, Badge, Field, Select, Tabs, Table, `Stat` mit Zielbereich, `DataState`), `src/shared/` (AgeGate, DemoBanner, Footer, Layouts), `src/worlds/public|app|admin|kitchen/`. Bereiche importieren nichts voneinander.

## 7. Abnahme dieser Runde

1. Jede Seite aus Abschnitt 1 ist erreichbar und zeigt echte Beispieldaten aus `DATA_BASE`, keine Platzhalter-Lorem-Texte.
2. Filter und Suche bei Strains funktionieren, `/strains/:id` zeigt fehlende Werte als „keine Angabe“.
3. Demo-Login als Grower und als Admin funktioniert, `/admin` ist ohne Admin-Rolle gesperrt (mit Hinweis).
4. Dosierungsrechner rechnet exakt nach Abschnitt 5.
5. Altersabfrage, Demo-Banner, Footer mit Impressum und Datenschutz überall.
6. Auf 390 px Breite alles bedienbar, keine Konsolenfehler, keine Requests an andere Hosts als `raw.githubusercontent.com`.

Zeig zum Schluss eine kurze Übersicht: Startseite, Strains, Hub der Grower-App und den Dosierungsrechner.
