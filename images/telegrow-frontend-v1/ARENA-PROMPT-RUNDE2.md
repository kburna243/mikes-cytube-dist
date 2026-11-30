# ARENA-PROMPT · TeleGrow Frontend, Runde 2 (Premium-Oberfläche)

Für Fried: Alles ab der Linie in arena.ai (WebDev) einfügen, auf dem Stand von Variante B aus Runde 1. Runde 1 hat Struktur, Daten und Regeln geklärt. Diese Runde hebt nur die Gestaltung an.

Bewusste Abweichung von `BRAND.md`: Dort steht „Bewegung nur, wo sie erklärt“ und „keine Partikel“. Für diese Runde gilt stattdessen Abschnitt 3 unten: Animation und ein 3D-Hero sind ausdrücklich erwünscht. Die Klischee-Verbote bleiben bestehen.

---

Runde 2 · Schwerpunkt: **Premium-Oberfläche.** Bühne mit 3D-Hero, Bewegung, Tiefe und Materialität in allen vier Bereichen

Du arbeitest auf dem bestehenden TeleGrow-Frontend (Vite, React 19, TypeScript strict, Tailwind v4). Funktional ist es fertig und sauber: Seiten, Daten, Demo-Modus und Altersabfrage funktionieren. Optisch ist es aber zu brav. Es wirkt korrekt, aber austauschbar. Mach daraus eine Oberfläche, die man sich gern ansieht und an die man sich erinnert, wie ein hochwertiges Messgerät von einer Designmarke. **Lass dir etwas einfallen.** Diese Runde wird an der Gestaltung gemessen.

## 1. Behalte unverändert

- Alle Routen, Seiten, Inhalte und Texte. Neue Texte nur dort, wo das neue Hero sie braucht.
- `src/api/`, `src/config.ts`, Datenfluss, Demo-Modus und Demo-Banner, Altersabfrage, Login-Ablauf.
- Die Architekturregeln aus `scripts/lint-rules.mjs` (Bereiche importieren nichts voneinander, `fetch` und `localStorage` nur in `src/api/`). `npm run lint:rules` muss 0 Verstöße melden.
- Die Farb-Tokens aus `src/index.css`. Du darfst ergänzen (Verläufe, Tiefenstufen, Lichtfarben), aber die Grundpalette nicht ersetzen: Grün-Schwarz mit Mint als Akzent.
- Schriften: Exo 2, Inter und JetBrains Mono über `@fontsource`. Keine weiteren Schriften.
- Logo-Dateien: nicht nachzeichnen, nicht umfärben, keine Effekte **auf** dem Logo.

## 2. Ändere

### 2.1 Startseite: ein Hero, der hängen bleibt

Ersetze den Textblock oben durch eine echte Bühne mit **einem 3D-Element** (Three.js über `@react-three/fiber`). Motiv und Inszenierung wählst du selbst. Es muss zu TeleGrow passen: **Werkzeug, Messung, Wachstum, Technik.** Mögliche Richtungen, nur als Anregung:

- **Schaltkreis-Wurzelwerk:** Ein Netz aus Leiterbahnen wächst beim Laden wie Wurzeln und Äste nach oben. Entlang der Bahnen laufen Lichtimpulse wie Datenpakete. Die Idee greift das Logo auf (Baum aus Schaltkreisen), ohne das Logo selbst zu verwenden.
- **Das gläserne Zelt:** Ein abstraktes, technisches Growzelt als Schnittmodell mit Lichtkegel, Luftströmung als Linien und Sensorpunkten. Die Punkte zeigen **echte Werte** aus `telemetry-current` (z. B. `24,6 °C`), sobald die Daten geladen sind.
- **Messfeld:** Eine ruhige, wogende Fläche aus Messpunkten, deren Höhe und Farbe einem Klimaverlauf folgen und auf Maus und Scroll reagieren.

Pflicht für den Hero:
- Suche und Schnellfilter bleiben sichtbar und sind sofort bedienbar. Das 3D-Element liegt dahinter oder daneben und verdeckt nichts.
- Die Szene reagiert dezent auf Maus bzw. Neigung und Scroll (Parallaxe, Kamerafahrt, Wachstum) und läuft danach ruhig weiter.
- Geometrie entsteht **prozedural im Code.** Keine GLB-, HDRI- oder Textur-Downloads. Insbesondere nicht `<Environment preset>` aus drei, weil das von einem CDN lädt.
- Mobil (390 px) gibt es eine leichtere Fassung: weniger Geometrie, `dpr` höchstens 1,5. Die Szene pausiert, wenn sie außer Sicht ist oder der Tab im Hintergrund liegt.
- Fallback: Ohne WebGL oder bei `prefers-reduced-motion` erscheint ein gestaltetes Standbild (SVG oder CSS) im selben Look, keine leere Fläche.
- Der erste sichtbare Inhalt (Überschrift und Suche) erscheint sofort. Das 3D-Element darf danach einblenden.

### 2.2 Bewegung im ganzen Frontend

Ein durchgängiges Bewegungssystem statt Einzeleffekten. Dauern und Kurven gehören als Tokens in `src/index.css`.
- Seitenwechsel mit kurzem Übergang. Abschnitte bauen sich beim Scrollen gestaffelt auf, aber nur einmal und nicht bei jedem Zurückscrollen.
- Zahlen (Sorten gesamt, Messwerte) zählen beim ersten Erscheinen hoch. Ein neu geladener Messwert bekommt einen kurzen Puls.
- Karten mit Tiefe: feine Lichtkante, leichtes Anheben und Lichtverlauf beim Hover und Fokus. Für Touch gibt es einen gleichwertigen Druckzustand.
- Diagramme zeichnen sich beim ersten Anzeigen ein. Das Zielbereich-Band blendet weich ein.
- Erlaubt ist `motion` (Motion für React) für UI-Animation. Alles muss über `prefers-reduced-motion` abschaltbar sein. Dann gibt es nur noch Überblendungen, keine Bewegung.

### 2.3 Grower-App: Premium-Instrumente

Der Hub soll sich anfühlen wie das Cockpit eines guten Geräts.
- Messwert-Karten als **Instrumente:** großer Wert in Exo 2, Einheit in Mono, darunter eine Skala oder ein Bogen, der den Zielbereich zeigt und auf der der aktuelle Wert sitzt. Der Status steht weiterhin **in Worten** daneben.
- Kleine Verlaufslinie (Sparkline) der letzten Stunden pro Karte, aus `telemetry-history`.
- Den Zustand „Sensor offline“ deutlich gestalten (z. B. Instrument entsättigt, Zeiger eingefroren, Hinweis mit Zeitpunkt), nicht nur ein gelber Kasten.
- Seitenleiste, untere Navigation und Zeltwechsel bekommen dieselbe Materialität und weiche Übergänge.
- **Kein 3D in App, Admin und Kitchen.** Dort entsteht Premium durch Typografie, Tiefe, Licht und Bewegung.

### 2.4 Restliche Seiten anheben

- Strains-Liste und Steckbrief: Karten ohne Bild bekommen ein **eigenes generatives Motiv** aus den Daten, etwa Typ-Farbe, THC/CBD als Balken oder Glyphe und Blütezeit als Ring. Echte Werte, keine Deko-Zufallswerte. Fehlt ein Wert, fehlt das Element, und „keine Angabe“ bleibt stehen.
- Clubs, Events, News und Wissen: klare Hierarchie, großzügige Typografie, eine Hervorhebung pro Seite (z. B. nächstes Event als große Karte).
- Kitchen: Der Dosierungsrechner bekommt eine hochwertige Ergebnisanzeige. Die Stärke-Stufen (mild, mittel, stark) werden über Form **und** Text gezeigt, die Warnung ab 15 mg bleibt unübersehbar. Die Formel bleibt exakt unverändert.
- Admin: ruhig und dicht. Nur Materialität und Übergänge übernehmen, keine Show.

## 3. Was „premium“ hier heißt und was nicht

**Ja:** Tiefe durch Licht und Schatten, feine Konturen, Verläufe in den Markenfarben, gezielter Glow **nur** im Hero und an aktiven Instrumenten, präzise Typografie mit großen Zahlen, ruhige Physik in der Bewegung (Federn statt linearer Kurven), Fokus auf wenige große Momente.

**Nein, weiterhin verboten:**
- Cannabis-Klischees: Blätter, Buds, Rauch, Joints, Reggae-Farben. Kein 3D-Modell einer Cannabispflanze oder Blüte. Das wäre Konsumwerbung (KCanG § 6), und das Hero darf nicht wie Werbung wirken.
- KI-Bilder, Stockfotos, Laufschriften, Text-Glow auf Fließtext, Glas-Effekt auf jeder Karte, Effekte ohne Bezug zum Inhalt, Dauerschleifen-Animationen auf Bedienelementen.
- Erfundene Werte: Kein `Math.random` für angezeigte Zahlen. Zufall nur für rein dekorative Geometrie im Hero.

## 4. Technik

- Neu erlaubt: `three`, `@react-three/fiber`, `@react-three/drei` (nur Helfer ohne Netzwerkzugriff) und `motion`. Sonst keine neuen Abhängigkeiten.
- Build-Budget: `dist/index.html` höchstens **1,2 MB gzip** (heute 0,83 MB).
- Leistung: 60 fps auf einem Mittelklasse-Laptop, keine Layout-Sprünge durch den Hero, keine Konsolenfehler oder -warnungen.
- `npm run typecheck`, `npm run build` und `npm run lint:rules` laufen fehlerfrei.
- Keine Requests an andere Hosts als `raw.githubusercontent.com`.
- Lege `DESIGN.md` an (Tokens, Bewegungssystem mit Dauern und Kurven, Hero-Idee in drei Sätzen, Regeln für reduzierte Bewegung) und `CREDITS.md` (verwendete Bibliotheken mit Lizenz).

## 5. Abnahme dieser Runde

1. Der Hero läuft flüssig, bleibt bedienbar und hat einen sauberen Fallback ohne WebGL und bei reduzierter Bewegung.
2. Grower-Hub mit Instrumenten, Sparklines und gestaltetem Offline-Zustand.
3. Bewegungssystem auf allen Seiten einheitlich und mit reduzierter Bewegung vollständig ruhig.
4. Alle Regeln aus Runde 1 gelten weiter (Altersabfrage, keine erfundenen Werte, Demo sichtbar, keine Tracker oder CDNs, Daten nur über `src/api/`).
5. Bei 390 px und Desktop bedienbar, Kontrast AA, sichtbarer Fokus.

Zeig zum Schluss: Startseite mit Hero (Desktop und 390 px), Strains-Liste, Grower-Hub (normal und offline) und den Dosierungsrechner.
