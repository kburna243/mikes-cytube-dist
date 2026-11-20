---
name: creative-workflow
description: Einstieg für jede Gestaltungsaufgabe, einzeln oder kombiniert. Ordnet Logo, Marke, Wortmarke, Landingpage, Website-Gestaltung, UI/UX, Erklärvideo, Markenfilm, Motiongrafik, 3D-Hero, Produktbild, Spiel-Art-Pass, Sprites, Style-Bible und Außenunterlage dem passenden Fach-Skill zu. Klärt Markenvorgaben, Abnahme und Übergabe.
---

# Creative Workflow

Bestimme das bestellte Ergebnis und lies die [Hausregeln](references/hausregeln.md). Prüfe die Projekt-`design.md` und den zugehörigen Stand der Markenwerkstatt. Jeder eigenständige Liefergegenstand hat einen federführenden Fach-Skill. Website und Erklärfilm erhalten je einen Weg. Eine vollständige Produktseite mit eingebettetem 3D-Hero führt der UI-Weg, ein bestellter Hero für eine vorhandene Seite der Web-3D-Weg.

Nutze für Abnahme und Übergabe den [Produktionsstandard](references/production-standard.md). Öffne aus dem [Creative Playbook](references/playbook.md) nur das Fachkapitel für den aktuellen Schritt.

## Rangordnung und Ausschlüsse

Bei Gestaltungsentscheidungen gilt diese Reihenfolge:

1. Ausdrücklicher Nutzerauftrag einschließlich vereinbartem Umfang und Budget.
2. Projekt-`design.md` und Markenwerkstatt. Bei Widersprüchen den freigegebenen Markenstand klären.
3. Hausregeln für Schriften, Außenunterlagen, Credits und Übergabe.
4. Der zuständige Fach-Skill aus der Tabelle.
5. Bei offenen Fragen zur Web-Ästhetik ist `design-taste-frontend` der einzige Standard. `minimalist-ui` und `industrial-brutalist-ui` sind ausdrücklich wählbare Stilrichtungen.

Schriftvorschläge aus Beispielen stehen unter dem Vorbehalt der Marken- und Lizenzprüfung. Projektbindungen und gezielte Nutzerwahl bleiben dokumentierbare Ausnahmen von der automatischen Skillwahl.

| Von der automatischen Wahl ausgenommen | Grund und Fundstelle im jeweiligen SKILL.md |
| --- | --- |
| `high-end-visual-design` | Setzt die Verfügbarkeit bestimmter Premium-Schriften voraus (Zeile 15). |
| `gpt-taste` | Erzwingt zufällige Layoutwahl (Zeile 20). |
| `stitch-design-taste` | Verlangt Dauerschleifen für jedes aktive Element (Zeile 92). |
| `design-taste-frontend-v1` | Ist als Kompatibilitätsfassung für gebundene Projekte ausgewiesen (Zeile 3). |

## Zuständigkeiten

Die Namen stehen für `I:/.agents/skills/<name>/SKILL.md`, Plugin-Skills tragen ihren Namensraum. Starte beim beauftragten Ergebnis. Weitere Skills unterstützen nur den jeweiligen Arbeitsschritt.

Fehlt ein zentraler Fach-Skill im sichtbaren Katalog, öffne seine Datei am oben genannten Pfad. Fehlt bei einem einfachen Produkt-Hero auch die Datei, führt der Abschnitt zur Web-Ausgabe im [3D-Kapitel](references/playbook-3d.md) durch Modell, Poster, Einbettung und Prüfung. Eine vorhandene Projektbindung gilt weiterhin.

| Bestelltes Ergebnis | Federführung und Arbeitsweg |
| --- | --- |
| Logo, Wortmarke, Bildmarke, Positionierung oder Identität | `brand` verwaltet und prüft die fertige Marke. **Für jede neue Wort- oder Bildmarke** den [Peters-Weg](references/allan-peters.md) als Fundament verwenden: [Nomen aus Marken-Infos](references/brand-nouns.md) mit Freigabe, einfarbige Skizzen, Auswahl-Rubrik und [Zeichen-Härtetest](references/zeichen-haertetest.md) als Gate, erst dann Schrift/Farbe/System. Bei beauftragter Wettbewerbsanalyse kann `reverse-engineer-marketing` die Positionierung vorbereiten. `design` mit Gemini bzw. `brandkit` für generierte Boards nur bei ausdrücklichem Auftrag mit Kostenlimit. |
| Ausschließlich Art Direction für eine Website | `design-brief-to-direction` liefert die begründete Richtung. Bei vorhandenen Markenregeln innerhalb dieser Vorgaben arbeiten. |
| Fertige Landingpage, UX/UI für Website oder App | `impeccable` führt Entwurf und Umsetzung. Nur bei offener Richtung zuerst `design-brief-to-direction` nutzen. Nutzeraufgabe, Inhalte, Zustände und Kernfluss mit Zielgeräten prüfen. Bei Komponentenfamilien `design-system`, beim Review `web-design-guidelines` oder für eine Landingpage `frontend-antislop-preflight` hinzuziehen. |
| UI-Animation und Interaktion | `design-motion-principles`. Bei fraglicher Häufigkeit oder Dauer `motion-frequency-gate` nutzen. Wiederholte Auslösung und reduzierte Bewegung prüfen. |
| Erklärvideo, Markenfilm oder Motiongrafik | Bei freier Frameworkwahl `hyperframes`. `hyperframes-core` unterstützt die Komposition, `hyperframes-cli` die Ausgabe, `hyperframes-audio` die Mischung. Bei durchgehender Kamerafahrt `motion-doctrine` und dessen Seam-Prüfung hinzuziehen. |
| 3D-Modell aus Bildreferenz | `img2threejs` für prozedurale Rekonstruktion. Bei gebundener Blender-Produktion dem Ziel- und Austauschformat folgen. Für Blender-to-Web den installierten Plugin-Skill `authoring-motion:blender-web-pipeline` über den Skill-Katalog auflösen und Version prüfen. |
| 3D-Hero oder interaktive Web-3D-Szene | `threejs-scene-setup` führt Kamera-, Licht- und Ausgabevertrag. Für ein Produkt-GLB mit Orbit und Poster zuerst die einfache `model-viewer`-Einbettung prüfen. Eigener Renderer bei nachgewiesenem Funktionsbedarf. Bei bestehendem React Three Fiber den gebundenen Plugin-Skill `core-3d-animation:react-three-fiber` im Katalog auflösen und Version prüfen. |
| Spiel-Grafik, Art-Pass, Sprites oder Style-Bible | `create-game-assets` führt den Art-Pass bis zum Test im Spiel. `gamedev-router` bei offenen Engine-, Import- oder Integrationsfragen hinzuziehen. |
| Außenunterlage, etwa Mappe oder Angebot | `brand` führt Markenzuordnung und Prüfung. Vorhandenes Projektlayout und für PDF das passende Markenkit gemäß Hausregeln verwenden. |

## Projektbindung

- Explizite Frameworkwahl, Projekt-Wrapper und Pins haben Vorrang. Bei reproduzierbaren Läufen denselben Skill-Snapshot, dieselbe CLI-Version und denselben Renderer verwenden. Den Stand zu Beginn festhalten.
- Für neue HyperFrames-Läufe die zusammengehörigen Einstieg-, Workflow- und Fachskills unter `I:/.agents/skills/` verwenden. Bestehende Projektbindungen gehen vor. Die Anleitungen enthalten Update- und Refresh-Schritte für CLI und Skills, auch in spezialisierten Workflows. Im Produktionslauf mit dem gewählten Satz arbeiten. Fehlt eine Voraussetzung, die Abhängigkeit benennen. Installation, Refresh und Upgrade nur im beauftragten Umfang ausführen. Auch `init` kann den globalen Skillbestand aktualisieren; falls das außerhalb des Auftrags liegt, eine belegte lokale Initialisierung verwenden oder die fehlende Voraussetzung benennen. Bei beauftragtem Upgrade alten und neuen Stand, Prüfungen und Auswirkungen auf die Ausgabe separat dokumentieren.
- Bezahldienste und automatische kostenpflichtige Cloud-Fallbacks bleiben im Standardlauf aus. Bei einer beauftragten kostenpflichtigen Route das vereinbarte Limit im Produktionsvertrag festhalten.
