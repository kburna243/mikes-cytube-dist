# 3D für Produktseite und Film

Die fiktive modulare Schreibtischlampe KANTE dient als durchgehendes Entwurfsbeispiel. Eine Person soll erkennen, wie Kopf und Arm zusammengehören. Daraus entstehen drei Ansichten aus derselben editierbaren Szene: das Titelbild der Produktseite, eine bedienbare Detailansicht und eine Einstellung für den Markenfilm.

## Wann lohnt sich interaktives 3D?

| Frage aus dem Briefing | Geeignete Ausgabe | Entscheidender Test |
|---|---|---|
| Wie sieht die Lampe auf dem Schreibtisch aus? | Ein komponiertes Standbild mit Maßbezug | Bleiben Kontur, Ausrichtung und Größenverhältnis auf dem kleinsten Bildschirm erkennbar? |
| Wo sitzt das Gelenk und wie bewegt es sich? | Zwei anwählbare Stellungen oder eine interaktive Ansicht | Kann eine Person den Unterschied auch per Tastatur und mit deaktivierter Bewegung erkennen? |
| Wie wird ein Modul eingesetzt? | Gerenderte Nahaufnahme mit geführter Kamera | Ist die Reihenfolge auch beim ersten Abspielen verständlich? |

Für eine neue Form zuerst eine grobe, graue Version aus Grundkörpern bauen. Für die Rekonstruktion eines existierenden Produkts zuerst Maße, Ansichten und Belege für seine Materialien sammeln. Fehlt die Rückseite, die offene Stelle im Modellbrief kennzeichnen und vor einer Rundumansicht klären. Bei einem vorhandenen freigegebenen CAD- oder 3D-Master eine Exportkopie ableiten und Herkunft sowie Versionsstand erhalten.

## Das Modell aufbauen

1. **Silhouette festlegen.** Fuß, Arm, Gelenk und Kopf als getrennte Teile anlegen. Für KANTE zunächst nur die Umrisse aus Front, Seite und Dreiviertelansicht vergleichen. Die Gelenkachse muss auch im verkleinerten Kartenbild lesbar bleiben. Eine zu dünne Fuge zuerst in der Geometrie korrigieren.
2. **Bewegung vorbereiten.** Ursprung des Lampenkopfs auf die Drehachse setzen. Den Kopf dem beweglichen Arm unterordnen, die Leuchtfläche dem Kopf. Die zwei geplanten Endstellungen durchfahren. Wandert der Kopf aus der Lagerung, zuerst Pivot und Hierarchie berichtigen.
3. **Material unterscheiden.** Für diesen Entwurf lackierten Arm, freiliegendes Metall am Gelenk und einen matten Diffusor anlegen. Den deckenden Lack als dielektrische Oberfläche behandeln. Eine kleine Fase fängt das Licht an der Gehäusekante. Den Diffusor im ausgeschalteten Zustand beurteilen, bevor die Emission hinzukommt. In glTF enthalten Farbkarten und emissive Farbtexturen sRGB-Werte, Roughness und Metallic dagegen lineare Daten. [Khronos glTF 2.0, Materialien](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#materials)
4. **Licht gestalten.** Eine große seitliche Lichtfläche so platzieren, dass sich auf dem Arm ein langes, ruhiges Glanzband bildet. Die Schattenseite gerade so weit aufhellen, dass Gelenk und Arm getrennt lesbar bleiben. Prüfen, ob der Fuß durch Kontaktschatten auf dem Tisch steht. Ein zusätzliches Kantenlicht lohnt sich dort, wo Konturen im Hintergrund verschwinden.
5. **Kamera setzen.** Die erste Ansicht leicht oberhalb des Gelenks komponieren. Für die Detailaufnahme auf die Achse schneiden und genug Raum für den bewegten Kopf lassen. Den finalen Hochformat- und Querformatbeschnitt jeweils am Originalbild prüfen. Beim Film Fokus und Belichtung für die Einstellung festhalten, damit die leuchtende Fläche beim Schwenk sichtbar bleibt.

## Mit 4 GB Grafikspeicher arbeiten

Für KANTE mit einfachen Materialwerten und einer kleinen Vorschau beginnen. Drei Einzelbilder reichen, um Schattenkante, Gelenk und Beschnitt zu beurteilen. Erst eine kurze Sequenz in Zielauflösung zeigt jedoch Flimmern, verrauschte Schatten oder überstrahlte Kanten während der Bewegung. Nur betroffene Einstellungen neu rendern. Das freigegebene Modell für Poster, 3D-Ansicht und Film wiederverwenden.

Bei Speicherengpässen zuerst Texturgröße, Ausgabeauflösung, Schattenauflösung und gleichzeitig geladene Assets einzeln verändern. Beispielrechnung für eine unkomprimierte RGBA8-Textur mit 4096 × 4096 Pixeln: 64 MiB für die Grundstufe, mit vollständigen Mipmaps rund 85 MiB. Die Dateigröße eines PNG lässt diesen Speicherbedarf offen. Materialparameter und wiederverwendete Texturen sparen hier oft mehr als weitere Arbeit am Prompt. Falls eine Nahaufnahme zusätzliche Details braucht, nur dieser Einstellung die höher aufgelöste Textur zuweisen.

Den Web-Viewer erst bei Bedarf laden und bis dahin das freigegebene Poster zeigen. Bei reduzierter Bewegung eine feste Ausgangsansicht und gezielte Ansichtswechsel anbieten. Für die Lampenfunktion liefern beschriftete Standbilder die gleiche Information, falls die 3D-Darstellung auf dem Gerät ausfällt. Im Film steuert für reproduzierbare Einstellungen die Zeitposition jeden Animationszustand.

## Abnahme und Übergabe

| Prüfstück | Vorgehen | Kriterium für die Freigabe |
|---|---|---|
| Modell und Austauschdatei | GLB in eine leere Szene oder einen zweiten Viewer importieren. Größe, Ausrichtung, Teilnamen, Drehpunkte und beide Kopfstellungen vergleichen. | Die Maße entsprechen der Freigabe. Die Endstellungen und Materialzuordnungen bleiben erhalten. glTF verwendet Meter als Längeneinheit. [Khronos, Koordinaten und Einheiten](https://registry.khronos.org/glTF/specs/2.0/glTF-2.0.html#coordinate-system-and-units) |
| Technischer Export | GLB lokal durch den Khronos-Validator prüfen. Jede Warnung mit Ort, Auswirkung und Entscheidung protokollieren. | Keine offenen Formatfehler. Kritische Ansichten zusätzlich am Zielrenderer visuell prüfen. [Khronos glTF Validator](https://github.com/KhronosGroup/glTF-Validator) |
| Web-Hero | Auf vereinbartem Gerät mit kaltem Cache öffnen, dann den gleichen Orbit mehrfach bedienen. Übertragene Bytes, Zeit bis zum sichtbaren Poster und p95-Framezeit aufzeichnen. | Das vorher vereinbarte Budget wird eingehalten. Ein mögliches Pilotziel für 30 Bilder/s sind rund 33 ms Framezeit. Gerät, Browser, Auflösung und Messintervall gehören zum Ergebnis. |
| Film | Ersten, mittleren und letzten Frame aus dem Export vergleichen und die ganze Einstellung in Echtzeit ansehen. | Der Kopf bleibt im Bild, Fugen blitzen nicht auf, der Blick fällt beim Schnitt auf das angekündigte Detail. |

Zur Übergabe gehören die editierbare Szene oder Modellquelle, verwendete Maße und Referenzrechte, die Exportdatei, das Poster, die Kameraeinstellungen und die geprüfte Ausgabe. Handzeit, Renderzeit, kostenpflichtige Aufrufe und verworfene Varianten separat erfassen. Welches Rezept wirtschaftlich war, entscheidet sich am Aufwand bis zur akzeptierten Fassung.

Für den lokalen Einstieg führen [img2threejs](I:/.agents/skills/img2threejs/SKILL.md) durch eine bildgestützte Rekonstruktion und [Three.js Materials & Lighting](I:/.agents/skills/threejs-materials-lighting/SKILL.md) durch Material und Beleuchtung der Web-Szene. Zum gemeinsamen Ablauf führt der [Produktionsstandard](production-standard.md).

### Renderer und Web-Export im KANTE-Pilot

Für den Film die editierbare Three.js-Szene mit zeitgesteuerter Animation in HyperFrames verwenden. Zwischen Web und Film einen freigegebenen Vergleichsframe mit gleicher Ansicht prüfen. Tone Mapping, Belichtung, Farbmanagement und Lichtaufbau festhalten. Gleiche Namen für Tone Mapping reichen für eine Bildübereinstimmung allein nicht aus. Bei einem Shot, der in Three.js die Bildanforderung verfehlt, eine kurze Blender-EEVEE-Probe gegen den bestehenden Render halten. [HyperFrames-Renderer](https://github.com/heygen-com/hyperframes)

Im Web mit model-viewer und Poster beginnen. Den GLB zuerst einfach exportieren und dann kleineren Varianten gegenüberstellen. KTX2/Basis kann Texturspeicher und Transfer senken. Der Gewinn hängt vom Zielformat und Gerät ab. Für denselben Geometrie-Export eine geeignete Methode wie Meshopt oder Draco auswählen und Kompatibilität, Decoderaufwand und sichtbare Fehler prüfen. Materialvarianten eignen sich für Oberflächen derselben Geometrie. Die konkreten Budgets und Vergleichskriterien stehen im [Produktionsvertrag KANTE](pilot-kante.md). [model-viewer und Materialvarianten](https://modelviewer.dev/examples/scenegraph/)
