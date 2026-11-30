# TeleGrow: Field Instrument

## Leitidee

TeleGrow wird als praezises Arbeitsgeraet inszeniert: ein dunkler, anodisierter Rahmen, ruhige Flaechen und wenige gezielt beleuchtete Informationen. Exo 2 setzt grosse, offene Zahlen und Ueberschriften; Inter fuehrt durch Inhalte; JetBrains Mono trennt Einheiten, Zeitstempel und technische Metadaten. Die vorhandenen Routen, Texte, Altersabfrage, Anmeldung, API-Module, Konfiguration und Datenformate bleiben erhalten.

## Hero in drei Saetzen

Eine prozedurale Messkammer haelt ein schwebendes, fein gerastertes Messfeld zwischen zwei gedrehten Metallringen. Lichtleisten, ein wandernder Abtastkreis und ein einzelner Lichtimpuls machen die Idee von Sensorik und Wachstum sichtbar, ohne eine Pflanze oder erfundene Messwerte zu zeigen. Maus, Geraeteneigung und Scrollposition bewegen die gesamte Kammer nur wenige Grad, waehrend Suche und Schnellfilter auf einer eigenen, sofort bedienbaren Textebene liegen.

## Farb- und Materialsystem

Alle urspruenglichen Farb-Tokens aus `src/index.css` bleiben unveraendert.

| Rolle | Token / Wert | Einsatz |
| --- | --- | --- |
| Hintergrund | `--color-background: #0e1514` | Grundflaeche |
| Tiefe | `--color-surface-container-lowest: #090f0f` | Eingelassene Fenster und Navigation |
| Oberflaeche | `--color-surface-container-low: #161d1c` | Gehaeuse |
| Aktion / Zielwert | `--color-secondary: #40e799` | Primaere Aktionen, aktive Navigation, frische Zielwerte |
| Primaerlicht | `--color-primary-container: #77fac9` | Aktive Instrumente |
| Lichtkante | `--color-light-edge: #d0efdf` | Sehr niedrig dosierte Innenkante |
| Metall | `--color-metal: #20332d` | Ergaenzende Materialstufe |
| Hero-Licht | `--color-hero-light: #91ffd0` | Dekorative Hero-Inszenierung |
| OK | `--color-status-ok` | Text plus Haken, niemals allein Farbe |
| Warnung | `--color-status-warn` | Text plus Warnzeichen |
| Ausserhalb / stark | `--color-status-danger` | Warntext, Dreieck und klare Kontur |
| Offline | `--color-status-offline` | Entsaettigtes Instrument, eingefrorener Zeiger, Zeitstempel |

`--material-face` mischt drei feste Tiefenstufen. `--material-shadow` kombiniert eine schwache obere Lichtkante mit einem kurzen Kontaktschatten. Es gibt keine externen Texturen, kein Bildrauschen, keinen Text-Glow und keinen allgemeinen Glasfilter. Der Hover-Lichtverlauf bleibt zurueckhaltend; Tastaturfokus bekommt die gleiche Lichtkante, Touch den Druckzustand.

## Typografie und Raster

- Die Fontsource-Dateien werden lokal gebuendelt. Variable Fontdateien erhalten die Familiennamen der vorhandenen Tokens, damit Exo 2 und Inter tatsaechlich verwendet werden.
- Die Hero-Marke ist die groesste typografische Ebene; die bisherige Headline und Beschreibung bleiben darunter erhalten.
- Besucheransichten nutzen ein maximal 1320 px breites Raster, die App ihr bestehendes Cockpit-Raster.
- Mobil bleibt die Suche vor der 3D-Szene. Das Instrumentenraster hat zwei Spalten; die untere Navigation bleibt erhalten.
- Lesetexte, Status und Formulare liegen auf ruhigen, kontrastreichen Flaechen. Sehr feine Skalen und Datenportraets sind redundant zu lesbaren Textwerten.

## Bewegungssystem

Die CSS-Tokens sind die gemeinsame Quelle. `src/shared/motion.tsx` liest sie auch fuer Motion/SVG; es gibt keine unabhaengige Bibliotheks-Zeitskala.

| Token | Dauer / Wert | Anwendung |
| --- | --- | --- |
| `--motion-fast` | 150 ms | Druckzustand und Bedienrueckmeldung |
| `--motion-page` | 240 ms | Seitenueberblendung |
| `--motion-reveal` | 620 ms | Abschnittsaufbau |
| `--motion-stagger` | 55 ms | Geschwisterversatz, maximal sechs Stufen |
| `--motion-number` | 1100 ms | Erstes Hochzaehlen / neuer Messwert |
| `--motion-draw` | 1100 ms | Sparklines, Diagramme, Zielbereich, Hero-Einblendung |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` | Lesen und Ankommen |
| `--ease-instrument` | `cubic-bezier(0.22, 1, 0.36, 1)` | Materialbewegung |
| `--ease-press` | `cubic-bezier(0.2, 0.8, 0.2, 1)` | Druckantwort |
| Feder | Steifigkeit 240, Daempfung 28, Masse 0.9 | Ergebniszeiger und gemeinsame Motion-Konfiguration |

Ein IntersectionObserver zeigt jeden Abschnitt innerhalb seiner gemounteten Ansicht nur einmal. Zurueckscrollen startet ihn nicht erneut. Daten, die asynchron eintreffen, werden ebenfalls registriert; der erste sichtbare Inhalt wartet nicht auf die Szene. Zaehler besitzen fuer Screenreader immer den echten Endwert; die dekorative Zwischenanimation ist `aria-hidden`.

## Instrumente und Datenportraets

- Hub-Werte kommen weiterhin aus `getCurrentTelemetry`; Sparklines verwenden `getTelemetryHistory(360)` aus der vorhandenen API-Schicht.
- Skalen zeigen den konfigurierten Zielbereich und den tatsaechlich geladenen Wert. Historienluecken werden nicht durch eine durchgehende Linie verbunden.
- Alte Sensoren bleiben offline. Wert und Zeiger werden nicht hochgezaehlt, die Beleuchtung wird zurueckgenommen, und der Messzeitpunkt bleibt sichtbar.
- Sortenportraets codieren den Typ als technische Polygonform, THC/CBD auf einer 0-100-Prozent-Skala und die Bluetezeit als Ring auf einer 120-Tage-Skala. Fehlende Daten erzeugen kein Wertelement. Saemtliche numerischen Angaben bleiben daneben lesbar.
- Der Kitchen-Rechner verwendet unveraendert `calculateDosage` aus `src/api/kitchen.ts`. Kreis, Raute und Dreieck unterscheiden mild, mittel und stark zusaetzlich zum Text. Ab 15 mg bleiben Warnzeichen, Wortlaut und kontrastierende Warnflaeche unuebersehbar. Ergebnisse werden sofort exakt formatiert und nicht durch animierte Rechenzwischenwerte ersetzt.
- Admin uebernimmt Konturen, Lichtkanten und kurze Ueberblendungen, aber keine schwebenden Karten oder 3D-Szene.

## Reduzierte Bewegung und Fallback

- Bei `prefers-reduced-motion: reduce` wird kein WebGL-Canvas gemountet. Ein detailreiches, lokales SVG zeigt dieselbe Messkammer.
- Dasselbe SVG bleibt bei fehlendem WebGL, Kontextverlust oder Szenenfehler sichtbar. Keine leere oder verschobene Buehne.
- Verschiebungen, Federn, Hochzaehlen, Zeichnungsanimationen, Hover-Anheben und Parallaxe entfallen. Nur kurze Ueberblendungen duerfen verbleiben.
- Die Szene pausiert ueber `frameloop="never"`, wenn sie ausser Sicht oder der Tab im Hintergrund ist. Im pausierten Zustand werden auch keine Geometrien oder React-Zustaende pro Frame aktualisiert.
- Das Desktop-Raster des Messfelds hat 32 Unterteilungen, mobil 18. Die Skala wird instanziert gerendert; DPR ist auf Desktop 1.5, mobil 1.25 begrenzt. Es gibt keine HDRIs, Texturen, Modelle, Postprocessing-Paesse oder Schattenmaps.

## Verifikation

`artifacts/round2/acceptance.json` dokumentiert die Browserpruefung von 27 Routen bei 1440, 390 und 360 px sowie Suche, Filter, Rollen, Rechner und Fallbacks. Die normale Hub-Aufnahme nutzt ausschliesslich eine fixierte Browseruhr passend zum vorhandenen Fixture-Zeitstempel (`29.11.2026 12:05 UTC`); die Beispieldaten selbst wurden nicht veraendert. Die Offline-Aufnahme verwendet die tatsaechliche Browserzeit.

Die Anwendung stellt im Demo-Betrieb nur Verbindungen zur eigenen Herkunft und zu `raw.githubusercontent.com` her. Der Headless-Software-Renderer gibt bei der Komposition des WebGL-Canvas vier native ReadPixels-/GPU-Stall-Hinweise aus, auch ohne Screenshot-Aufnahme; diese sind im Pruefbericht gesondert von Anwendungsfehlern erfasst und werden nicht im Anwendungscode unterdrueckt. Eine verbindliche 60-fps- und GPU-Treiber-Abnahme auf einem realen Mittelklasse-Laptop ist in dieser Umgebung nicht moeglich und bleibt ein Hardwaretest.

## Vorschau

- [Startseite, Desktop](artifacts/round2/hero-desktop.png)
- [Startseite, 390 px](artifacts/round2/hero-390.png)
- [Sortenliste](artifacts/round2/strains.png)
- [Grower-Hub, frischer Zeitstempel](artifacts/round2/hub-normal.png)
- [Grower-Hub, offline](artifacts/round2/hub-offline.png)
- [Dosierungsrechner](artifacts/round2/dosage-close.png)
- [Rechner, deutliche Warnung](artifacts/round2/dosage-strong.png)
- [Hero ohne WebGL](artifacts/round2/hero-no-webgl.png)
## Bildwelt (Runde 3)

Die Seite war zu textlastig. Seit Runde 3 trägt Fotografie die Stimmung, die Daten bleiben auf ruhigen Flächen.

- **Hero:** Foto „Schaltkreis-Baum“ (`hero-circuit`) statt der 3D-Messkammer, greift die Logo-Idee aus dem Styleguide auf. Einmalige Einblendung (Schärfe, Zoom), bei reduzierter Bewegung statisch. `HeroScene.tsx`/`MeasurementChamber.tsx` bleiben im Code, sind aber nicht eingebunden.
- **Bereichskacheln** auf der Startseite: Sorten, Clubs, Grower-App, Kitchen mit Foto, Titel, einem Satz und Aktion.
- **Kopfbilder** über `PageHeader image=…` auf den Bereichsseiten; maskiert, 62 % Deckkraft, Text bleibt auf dunkler Fläche (Kontrast unverändert).
- **Rubrik-Bilder** für News und Wissen über `imageForCategory()` in `src/shared/imagery.ts`; gleiche Rubriken wechseln reihum zwischen verwandten Motiven.
- **Sortentypen farbig** (`.type-badge`): Indica Blau, Sativa Gold, Hybrid Mint, Ruderalis Flieder; immer zusammen mit Text und Porträtform.
- **Regeln:** Bilder sind dekorativ (`alt=""`, `aria-hidden`), lazy geladen, selbst gehostet unter `public/img/` (WebP, max. 1400 px). Keine Pflanzen, keine Konsumbezüge.
