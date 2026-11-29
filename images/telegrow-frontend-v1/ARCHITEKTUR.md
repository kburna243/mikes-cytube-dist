# Architektur (verbindlich)

## Technik

- **Vite, React 19, TypeScript strict**, `react-router-dom` 7, **Tailwind CSS v4** (`@tailwindcss/vite`), Icons nur `lucide-react`, Diagramme nur `recharts`.
- Schriften **lokal gebündelt** über `@fontsource-variable/exo-2`, `@fontsource-variable/inter`, `@fontsource/jetbrains-mono` (alle OFL). Kein Google-Fonts-CDN, kein anderes CDN.
- Tests mit `vitest` und `@testing-library/react`. Weitere Abhängigkeiten nur mit Begründung im Bericht. **Kein** Gemini- oder anderes KI-SDK, kein Express, kein eigener Server, kein `html2canvas`, keine Tracking- oder Analytics-Bibliothek.
- **npm**, `package-lock.json` gehört dazu.
- Die App läuft im Browser **und** als Android/iOS-App (Capacitor, kommt später dazu). Also: kein SSR, alles clientseitig, Safe-Areas beachten (`env(safe-area-inset-*)`), Touch-Ziele mindestens 44 px.

## Basis-Pfade

- Ausgeliefert unter einem Unterordner: `vite.config.ts` liest `base` aus `VITE_BASE` (Standard `/`), der Router nutzt `basename={import.meta.env.BASE_URL}`. Heute läuft die Seite unter `/telegrow/`.
- API-Basis aus `VITE_API_BASE` (Standard: leer = gleiche Herkunft, Pfade beginnen mit `/api/...`). `import.meta.env` nur in `src/config.ts`.

## Ordner

```
src/
  config.ts             // einzige Stelle mit import.meta.env
  api/
    client.ts           // fetch-Wrapper: Basis-URL, Bearer-Token, JSON, Fehler als ApiError
    session.ts          // Token (localStorage-Schlüssel "telegrow_token"), einzige Stelle mit Token-Zugriff
    mode.ts             // Datenmodus "live" | "demo", siehe unten
    demo/               // lädt Fixtures, wenn mode = "demo"
    <modul>.ts          // ein Datei je Backend-Modul: strains.ts, clubs.ts, tents.ts, telemetry.ts …
  design/               // Tokens, Grundbausteine: Button, Card, Badge, Field, Select, Table, Tabs,
                        // DataState (lädt / Fehler / leer / Daten), Stat (Wert + Einheit + Zielbereich)
  shared/               // AgeGate, Layout-Rahmen, Navigation, DemoBanner, Footer mit Impressum/Datenschutz-Links
  worlds/
    public/             // Besucher
    app/                // Grower
    admin/
    kitchen/
  test/
scripts/lint-rules.mjs  // npm run lint:rules
```

- Komponenten in `src/worlds/**` und `src/shared/**` rufen **nie** `fetch` auf und lesen **nie** `localStorage`. Sie benutzen Funktionen aus `src/api/`.
- Jede Welt importiert nur aus `design/`, `shared/`, `api/` und ihrem eigenen Ordner, nie aus einer anderen Welt.

## API-Client

- Endpunkte, Methoden und Login-Pflicht stehen in `contracts/API.md`, die Datentypen in `contracts/types.ts`. Übernimm die Typen, die du brauchst, nach `src/api/types.ts`.
- `contracts/api.ts` ist der **bisherige** Client. Er zeigt, welche Felder das Backend wirklich schickt. Er hat aber zwei Fehler, die du **nicht** übernimmst:
  1. Bei Netzwerkfehlern liefert er stillschweigend Demo-Daten und einen Demo-Login.
  2. Wer beim Login eine E-Mail mit „demo“ eingibt, bekommt einen Fantasie-Nutzer mit Rolle `admin`.
- Fehler: Der Client wirft `ApiError { status, message }`. 401 meldet ab und führt zum Login. Die Oberfläche zeigt Fehler über `DataState` mit „Erneut versuchen“.
- Listen mit Paginierung (`total`, `offset`, `limit`) werden seitenweise geladen. Suche und Filter laufen über die Query-Parameter des Backends, nicht clientseitig über alle Datensätze.

## Datenmodus: live oder demo

- `mode.ts` kennt genau zwei Modi. Standard ist **live**.
- **Demo** wird nur ausdrücklich eingeschaltet: über `?demo=1` in der URL oder einen Schalter im Footer. Ein fester Banner „Demo-Modus · Beispieldaten, nichts wird gespeichert“ ist dann auf jeder Seite sichtbar, mit „Demo beenden“.
- Im Demo-Modus kommen alle Daten aus `fixtures/` (kopiere sie nach `src/api/demo/fixtures/`). Schreibende Aktionen ändern nur den Speicher der laufenden Sitzung und sagen das.
- Im Demo-Modus gibt es einen Demo-Login (`fixtures/demo-user.json`) und einen Demo-Admin (`fixtures/demo-admin.json`). Im Live-Modus gibt es keinen Demo-Login.

## Rollen

- Rolle kommt nur aus `GET /api/auth/me`. `/app/*` braucht ein Konto, `/admin/*` die Rolle `admin`. Ohne Rolle: Weiterleitung mit Hinweis, kein leerer Bildschirm. Das Backend prüft unabhängig davon selbst.

## Barrierefreiheit und Qualität

- Kontrast mindestens WCAG AA, alles per Tastatur bedienbar, sichtbarer Fokus, `prefers-reduced-motion` respektieren.
- Mobil zuerst (360 px), dann Tablet und Desktop. Die Grower-App ist eine Handy-App mit unterer Navigation; ab 1024 px Seitenleiste.
- Zahlen im deutschen Format (`24,6 °C`, `1.234`), Datum `29.11.2026`, Uhrzeit 24 h.
