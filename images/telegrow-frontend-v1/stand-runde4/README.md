# TeleGrow / Field Instrument

Weiterentwicklung des bereitgestellten Runde-3-Frontends. Deutschsprachiges Werkzeug und Nachschlagewerk fuer Erwachsene, kein Werbeangebot. Die originale API-Schicht und Bildwelt wurden uebernommen und gezielt erweitert.

## Start

```sh
npm install
npm run dev
npx tsc --noEmit
npm run build
```

## Die Ansichten

| Route           | Interaktion                                                                                        |
| --------------- | -------------------------------------------------------------------------------------------------- |
| `/`             | Vollflaechiger Schaltkreis-Hero und vier Werkzeugbereiche                                          |
| `/strains`      | THC/Bluetezeit-Diagramm, Maus- und Touch-Brushing, numerische Filter, persistenter Dreiervergleich |
| `/clubs`        | Eigene Deutschland-Silhouette, echte Koordinaten, Punktfilter und zugreifbare Liste                |
| `/events`       | Monatsband, Countdown und lokaler ICS-Export                                                       |
| `/app`          | VPD-Farbfeld, historische Messspur, synchronisierte Instrumente und Zelt-Zwilling                  |
| `/app/klima`    | Klima-Cockpit mit Zeitregler, Zielprofilen und offengelegter VPD-Formel                            |
| `/app/tagebuch` | Wachstumsachse, getrennte Datenreihen, Eintragsdetails, neue Sitzungseintraege und JSON-Export     |
| `/kitchen`      | Fuenf Schieberegler, interaktiver Rechenfluss, Staerkeform und Warnung ab 15 mg                    |
| `/admin`        | Geschuetzte Verwaltung und interaktive Datenweg-Diagnose; Zugang ueber Demo-Admin unter `/login`   |

Die weiteren Besucher-, Service- und Verwaltungsrouten aus Runde 3 bleiben erhalten. Das bisherige Kitchen-Archiv liegt unter `/kitchen/archiv`.

## Datentreue

- Die Altersabfrage montiert keine Inhaltsseiten und laedt keine Fixtures vor der Bestaetigung.
- `src/config.ts` ist die einzige Stelle fuer `import.meta.env`.
- Nur `src/api/` verwendet `fetch` oder `localStorage`.
- Netzwerkanfragen der API werden vor dem Abruf auf `https://raw.githubusercontent.com` begrenzt. Schriften und Bilder werden lokal ausgeliefert.
- Die vier Welten importieren nichts voneinander.
- Fehlende Werte bleiben `keine Angabe`. Unvollstaendige Sorten erscheinen nicht als Nullpunkte; Clubs ohne Koordinaten bleiben in der Liste.
- Die Quelle enthaelt derzeit 24 Sorten, davon neun vollstaendige Diagrammpaare, sowie acht deutsche Clubs, davon drei mit Koordinaten. Die Gesamtzahl der Sortenquelle wird getrennt vom Demo-Ausschnitt angezeigt.
- Die zwei urspruenglichen Tagebucheintraege betreffen unterschiedliche Kulturen. Kurven verbinden nur dieselbe Sorte im selben Zelt; es werden keine Zwischenmessungen erzeugt.
- Zielprofile sind ausdruecklich Demo-Vorgaben. Historische Daten werden niemals als aktuelle Live-Messungen bezeichnet.
- Geraete werden erst nach Bestaetigung geschaltet. Der angezeigte neue Zustand stammt aus dem anschliessenden erneuten Lesen.
- Die Kitchen-Formel bleibt unveraendert: `g * 1000 * (THC / 100) * 0.75 * 0.93 / Fett_ml * Rezept_Fett_ml / Portionen`.
- Rezept-Fixtures werden mit JSON5 als Literale gelesen, niemals als JavaScript ausgefuehrt.

## Bedienung Und Bewegung

`Strg+K` beziehungsweise `Cmd+K` oeffnet die Suche fuer Seiten, Sorten und Clubs. Pfeiltasten, Enter und Escape werden unterstuetzt. Interne Links nutzen die View Transitions API; ohne Unterstuetzung greift eine kurze Ueberblendung. `prefers-reduced-motion` schaltet Bewegung vollstaendig aus, ohne Werteaktualisierungen zu blockieren.

Diagramme haben aufklappbare Datentabellen oder sichtbare Textalternativen. Native Dialoge uebernehmen Fokusbegrenzung und Escape. Filter, Slider und Vergleiche sind ohne Zeigegeraet bedienbar.

## Verifikation

```sh
npx playwright install --with-deps chromium
npm run dev
node scripts/verify.mjs
```

Alternativ gegen den Produktionsbuild:

```sh
npm run build
npm run preview -- --port 4173
node scripts/verify.mjs http://localhost:4173
```

Der Browsercheck prueft Alterszugang, Datenbindung, Bestaetigungsablauf, Suchpalette, exakte Formel und Warnschwelle, Vergleichslimit, Brushing, Clubfilter, Tagebuch, Downloads, Admin-Diagnose, Fehler/Retry/Leer/Loading, Touch, reduzierte Bewegung, 390-px-Layouts und automatische WCAG-AA-Regeln mit axe. Bericht und Bildschirmaufnahmen liegen unter `artifacts/`.

Mit `node scripts/capture.mjs http://localhost:4173` werden alle Hauptansichten auf Desktop und bei 390 px neu aufgenommen.

Automatische Barrierefreiheitstests ersetzen keine vollstaendige manuelle Pruefung mit assistiven Technologien.

## Bewusste Grenzen

Kein Live-Backend oder echtes Geraet ist angeschlossen. `VITE_DATA_MODE=live` bleibt als Architekturmodus erhalten, zeigt aber ohne freigegebene Quelle ehrliche Fehler und faellt nicht auf Demo-Daten zurueck. Rollenpruefungen im Frontend ersetzen keine serverseitige Autorisierung.

Altersbestaetigung, Vergleichsauswahl und Demo-Sitzung bleiben lokal; neue Tagebucheintraege und Geraetesimulationen gelten nur fuer die laufende Sitzung. Ein Produktionsbetrieb braucht echte Anbieterdaten im Impressum, eine rechtliche Datenschutzpruefung und eine serverseitig abgesicherte API. Diese Angaben werden nicht erfunden.
