# Architektur (verbindlich)

Gebaut wird **heute mit Vite + React 19 + TypeScript (strict)**. Später zieht der Code in ein **Next.js-Monorepo** um: `src/packages/*` wird zu `packages/*`, `src/app/` wird zu `apps/werkstatt`. Diese Regeln sorgen dafür, dass das ohne Umbau geht.

## Ordnerstruktur

```
werkstatt/
  package.json
  src/
    packages/             ← wird später 1:1 zu packages/* im Monorepo
      core/
      brand-package/
      checks/
      grafik/
      web/
      video/
      audio/
    fakes/                ← Fake-Module mit festen Antworten (gleicher Vertrag)
    app/                  ← Oberfläche; wird später apps/werkstatt
      main.tsx
      routes.tsx          (alle Routen an EINER Stelle)
      api-client.ts       (EINZIGER Weg der UI zu den Modulen)
      config.ts           (EINZIGE Stelle, die import.meta.env liest)
      store.ts            (ProjectStore-Schnittstelle + Implementierung)
      screens/
      components/
  public/fonts/           (lokale WOFF2 + Lizenzdateien)
  scripts/cli.ts          (JSON über stdin/stdout, ab Sprint 7)
```

Jedes Modul unter `src/packages/<name>/` hat:
- `index.ts` als **einzige** öffentliche Schnittstelle. Andere Module und die UI importieren nur von hier.
- `API.md`: der Vertrag aus `contracts/modules/<name>.md`, fortgeschrieben mit dem tatsächlichen Stand.
- `catalog.ts`: der Katalog seiner Operationen.
- `VERSION` bzw. eine exportierte Konstante `moduleVersion`.
- Tests als `*.test.ts` direkt daneben.

## Harte Regeln für `src/packages/**`

1. **Reines TypeScript.** Kein React, kein DOM, kein `window`, kein `document`, kein `localStorage`, kein Canvas, kein `import.meta.env`, kein `process.env`, kein `Buffer`. Binärdaten sind `Uint8Array`, Audio ist `Float32Array`. Renderer erzeugen **Strings** (SVG, HTML, CSS, JSON, Markdown) oder Bytes.
2. **Keine Imports aus `src/app/`.** Abhängigkeiten zeigen nach innen: `app → packages`, `packages → core`, Fachmodule dürfen `brand-package` und `checks` nutzen, sonst nichts.
3. **Ein Modul importiert ein anderes nur über dessen `index.ts`.**
4. **Keine Netzwerkaufrufe.** In v1 hat kein Modul Netzwerkzugriff.
5. **Deterministisch.** Gleiche Eingabe, gleiche Ausgabe. Zufall nur mit `seed`. Keine Uhrzeit im Ergebnisinhalt außer `startedAt`.
6. **Kein Modul baut Marke ein.** Farben, Schriften, Namen und Texte kommen aus dem Markenpaket oder aus Parametern.
7. **Abhängigkeiten sparsam.** Erlaubt: `zod` (Schemas), `fflate` (ZIP lesen/schreiben), `vitest` (Tests), `tsx` (CLI). Alles andere nur mit Begründung im Sprint-Bericht.

## Regeln für `src/app/**`

1. Die UI spricht **nur über `api-client.ts`** mit den Modulen (`core.invoke`). Kein direkter Import eines Fachmoduls in Screens.
2. **Routen stehen in `routes.tsx`.** Screens bekommen ihre Parameter als Props, damit sie später als Next-Seiten taugen.
3. **Zustand** (Projekte, importierte Markenpakete, Ergebnisse) liegt hinter der Schnittstelle `ProjectStore`. Implementierung in v1: im Speicher plus `localStorage`, nur in `src/app/`. Später ersetzt eine Datenbank diese Schnittstelle.
4. **Dateien rein und raus nur in `src/app/`:** ZIP oder Ordner auswählen, entpacken (fflate) und den Modulen als `Record<pfad, inhalt>` geben; Ergebnisse als Datei oder ZIP herunterladen.
5. **Gestaltung der Werkstatt:** ruhiges Werkzeug, gut lesbar. Keine Glasflächen, keine Neon-Verläufe, keine Daueranimationen. `prefers-reduced-motion` respektieren. Kontrast WCAG 2.2 AA. Prüfliste: `skills/frontend-antislop-preflight/SKILL.md`.
6. **Schriften lokal** aus `public/fonts/`, kein CDN. Wenn du keine Schriftdatei mitliefern kannst, nimm Systemschriften.
7. **Sprache der Oberfläche: Deutsch.**
8. **Demo sichtbar machen:** Ist ein Fake-Modul oder die Demo-Marke aktiv, steht das sichtbar im Kopf der Seite.

## Verboten

- Firebase, Supabase oder andere Backend-Dienste
- KI-Aufrufe (Gemini oder andere) in v1. Wo später KI helfen soll, liefert die Operation `NotAvailable`.
- Simulierte Fortschrittsbalken, künstliche Wartezeiten, erfundene Prüfergebnisse, Fake-Logs
- Next.js-spezifische Pakete in `src/packages/`
- Google-Fonts-CDN und andere fremde CDNs, auch in erzeugtem HTML
