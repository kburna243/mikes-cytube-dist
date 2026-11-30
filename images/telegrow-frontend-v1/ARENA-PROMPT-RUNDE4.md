# ARENA-PROMPT · TeleGrow Frontend, Runde 4 (Erlebnis)

Für Fried: In einem **neuen** Arena-Chat (WebDev) alles ab der Linie einfügen. Wenn Arena Dateien annimmt, `stand-runde3.zip` mit hochladen. Sonst baut das Modell nach der Beschreibung unten neu und lädt Bilder und Daten von GitHub.

---

Du baust das Frontend von **TeleGrow** weiter, einer deutschsprachigen Plattform für den legalen Cannabis-Eigenanbau nach KCanG: Werkzeug und Nachschlagewerk, kein Lifestyle-Magazin. Es gibt einen fertigen Stand aus drei Runden. Diese Runde zieht **alle Register**. Das Ziel ist eine Oberfläche, die technisch und optisch beeindruckt, Informationen **sichtbar und anfassbar** macht und ein Nutzererlebnis bietet, an das man sich erinnert.

## 1. Ausgangsstand

Quellcode: `https://github.com/kburna243/mikes-cytube-dist/tree/main/images/telegrow-frontend-v1/stand-runde3` (auch als `stand-runde3.zip` daneben). Lies ihn, wenn du kannst, und arbeite darauf weiter. Wenn nicht, baue ihn nach dieser Beschreibung nach:

- **Technik:** Vite, React 19, TypeScript strict, Tailwind v4, `react-router-dom` 7, `lucide-react`, `recharts`, `motion`. Ordner: `src/config.ts` (einzige Stelle mit `import.meta.env`), `src/api/` (einzige Stelle mit `fetch` und `localStorage`, Modus demo/live), `src/design/` (Komponenten), `src/shared/` (Altersabfrage, Demo-Banner, Footer, Layouts, Bewegung, Bildwelt), `src/worlds/public|app|admin|kitchen/`. Die Welten importieren nichts voneinander.
- **Vier Welten:** Besucher (`/`, `/strains`, `/strains/:id`, `/concentrates`, `/clubs`, `/events`, `/news`, `/wissen`, `/forum`, `/shop`, `/download`, `/support`, `/login`), Grower-App (`/app` Hub, `/app/zelte`, `/app/klima`, `/app/tagebuch`, `/app/mehr`), Admin (`/admin`), Kitchen (`/kitchen` mit Dosierungsrechner).
- **Look „Field Instrument“:** dunkles Grün-Schwarz `#0e1514`, Akzent Mint `#40e799` / `#77fac9`. Exo 2 für Überschriften und große Zahlen, Inter für Text, JetBrains Mono für Messwerte (alle über `@fontsource`). Karten mit feiner Kontur und Lichtkante, Instrumente mit Skala und Zielbereich, Sortentypen farbig: Indica `#8cc1ff`, Sativa `#f4c86a`, Hybrid `#77fac9`, Ruderalis `#d3b5ff`.
- **Bildwelt:** dekorative Fotos, Basis-URL `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/assets/bildwelt/`. Dateien: `hero-circuit` (leuchtender Schaltkreis-Baum, Hero), `sorten`, `clubs`, `zelt`, `kitchen`, `sensor`, `news-devblog`, `news-grow`, `recht`, `wissenschaft`, `genetik`, `hardware-led`, `automation`, `daten`, `events`, `wasser-naehrstoffe`, `shop-zubehoer`, `community-forum` (jeweils `.webp`). Die Startseite hat einen Foto-Hero, darunter vier Bereichskacheln mit Foto (Sorten, Clubs, Grower-App, Kitchen). Bereichsseiten haben ein maskiertes Kopfbild, News und Wissen Rubrik-Bilder.
- **Daten (Demo):** `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/telegrow-frontend-v1/fixtures/` mit `strains.json` (`{total, items}`: thc, cbd, flowering_days, type, breeder …, viele `null`), `clubs.json` (mit `latitude`, `longitude`, `city`), `events.json` (`date_start`, `date_end`, `location`), `news.json`, `links.json`, `tents.json`, `telemetry-current.json` (temp, rh, vpd, co2, timestamp), `telemetry-history-24h.json` (48 Punkte), `growlogs.json` (day, height, pH, ec, phase), `demo-user.json`, `demo-admin.json`.

## 2. Ziel dieser Runde: Information wird Erlebnis

Jede Welt bekommt **einen** großen Moment, in dem Daten sichtbar und bedienbar werden. Lieber wenige Momente perfekt als viele Effekte.

1. **Grower-App · Klima-Cockpit (wichtigster Teil).** Das Herzstück ist eine **interaktive VPD-Karte**: Temperatur (x) gegen Luftfeuchte (y) als Farbfeld. Darauf liegen die Zielzone der aktuellen Phase, der aktuelle Messpunkt als pulsierender Marker und die letzten 24 Stunden als leuchtende Spur. Mit einem Zeitregler fährt man durch den Tag, und der Marker wandert mit. Die Instrumente im Hub reagieren darauf. Die VPD-Formel steht sichtbar und erklärt dabei. Die Ansicht „Sensor offline“ bleibt ehrlich.
2. **Grower-App · Zelt als Zwilling.** Eine schematische, leicht räumliche Zeltansicht (SVG oder CSS-3D, kein Foto) mit Licht, Abluft und Sensorpunkten an ihrem Ort. Hover oder Tippen zeigt den Wert. Licht und Abluft lassen sich nur nach Bestätigung schalten, und der Zustand gilt erst nach dem erneuten Lesen.
3. **Tagebuch als Zeitleiste.** Die Einträge stehen auf einer horizontalen Achse nach Wachstumstag, darüber laufen Höhe, pH und EC als Kurven. Ein Klick auf einen Punkt öffnet den Eintrag.
4. **Sorten · Vergleichen und Entdecken.** Ein Streudiagramm THC gegen Blütezeit, Punkte nach Typ gefärbt, mit Brushing: Ein Rechteck aufziehen filtert die Liste. Bis zu drei Sorten lassen sich nebeneinander **vergleichen**, mit Porträts und Balken. Fehlende Werte erscheinen als „keine Angabe“ und nie als Punkt bei 0.
5. **Clubs · Deutschlandkarte.** Eine selbst gezeichnete, vereinfachte Deutschland-Silhouette als SVG mit den Clubs als Punkten aus `latitude`/`longitude`. Hover zeigt die Karte des Clubs, ein Klick filtert. Keine Kartendienste, keine Tiles.
6. **Events · Zeitstrahl.** Die kommenden Termine liegen auf einem Monatsband, und ein Countdown zeigt das nächste Event.
7. **Kitchen · Rechner zum Anfassen.** Schieberegler statt reiner Zahlenfelder. Eine Visualisierung zeigt den Weg Blüte → Decarboxylierung (×0,75) → Extraktion (×0,93) → Fett → Portionen als fließende Stufen. Die Stärke-Ampel wird über Form **und** Text gezeigt, ab 15 mg kommt eine deutliche Warnung. Die Formel bleibt exakt gleich.
8. **Überall:**
   - Seitenübergänge mit der View Transitions API (Fallback: Überblendung).
   - Eine **Befehlspalette** mit `Strg+K`: Sorten, Clubs und Seiten suchen und anspringen.
   - Fein abgestimmte Mikro-Interaktionen: Druckzustände, Hochzählen, Spuren.
   - Der Hero darf eine dezente Parallaxe auf dem Schaltkreis-Foto bekommen.

## 3. Was bleibt (nicht verhandelbar)

- Altersabfrage 18+ vor allen Inhalten, Demo-Banner, Footer mit Impressum und Datenschutz.
- **Keine Konsumwerbung** (KCanG § 6), keine Heilversprechen, keine Pflanzen- oder Blütenmotive, kein Rauch, keine Klischees.
- **Keine erfundenen Werte:** fehlt etwas, steht „keine Angabe“. Kein `Math.random` für angezeigte Daten.
- **Keine Daten an Dritte:** keine Tracker, CDNs, Kartendienste oder KI-Aufrufe. Requests nur an `raw.githubusercontent.com`.
- Jede Datenansicht kennt vier Zustände: lädt, Fehler mit „Erneut versuchen“, leer, Daten.
- Status nie nur über Farbe zeigen. Kontrast AA, Tastaturbedienung mit sichtbarem Fokus, Touch-Ziele ≥ 44 px. Bei `prefers-reduced-motion` ist alles statisch.
- Jede Visualisierung hat eine Textalternative: Wert in Worten oder eine Tabelle, die man aufklappen kann.

## 4. Technik und Abnahme

- Neu erlaubt sind nur Bibliotheken, die du wirklich brauchst, z. B. `d3-scale` oder `d3-shape`. Kein Map-SDK, kein Chart-Framework zusätzlich zu `recharts`.
- `tsc --noEmit` und Build laufen fehlerfrei, die Konsole bleibt leer, Bundle höchstens 1,2 MB gzip.
- Läuft flüssig bei 390 px und auf dem Desktop. Die VPD-Karte und das Streudiagramm funktionieren auch mit Touch.
- Zeig zum Schluss: Startseite, Sorten mit Streudiagramm und Vergleich, Clubs-Karte, Grower-Hub mit VPD-Karte und Zelt-Zwilling, Tagebuch-Zeitleiste und Kitchen-Rechner.
