# Produktionsstandard

Dieser Standard verbindet Briefing, Produktion und Übergabe. Verwende vorhandene Projektdokumente. Bei einem kleinen Edit reichen die betroffenen Anforderungen und der relevante Vorher-/Nachher-Nachweis. Bei mehreren Disziplinen oder vielen Varianten hilft ein gemeinsamer Vertrag.

## Produktionsvertrag

| Feld | Festhalten |
| --- | --- |
| Ziel und Zielgruppe | Nutzungssituation, zentrale Aussage oder Aufgabe, gewünschtes Ergebnis und Erfolgsmerkmal. Relevante Evidenz und Annahmen zu Reichweite oder Nutzenden kenntlich machen. |
| Ausgabe und Umgebung | Hauptartefakt, Varianten, Format, Zielgeräte, Sprachen und gegebenenfalls Abmessungen, Dauer, FPS sowie Austauschformat. |
| Gestaltungsrichtung | Leitidee, begründete Referenzen mit Herkunft, relevante Markenregeln für Typografie, Farbe, Bildsprache und Bewegung. |
| Zuständigkeit und Stand | Führender Produktionsweg, benötigte Beiträge, tatsächliche Skill-Quellen/Snapshots, Tool- und Renderer-Versionen, erforderliche Assets und Seeds. |
| Aufwand | Verfügbares Zeit- und Kostenlimit, erlaubte Dienste, Auflösung für Entwürfe und finale Ausgabe. Standard ist Produktion mit vorhandenen Werkzeugen ohne neue kostenpflichtige API. |
| Abnahme | Zu prüfende Hauptaufgaben, technische und gestalterische Kriterien, Zielumgebung, erwarteter Nachweis und Übergabeformat. Grenzwerte an Auftrag und Zielplattform ausrichten. |

Bei mehreren Video-Shots pro Shot ID, Aussage, Zeitbereich, Kamerabewegung und Objektaktion, Übergang, Text/Voice, Assets und ggf. Varianten notieren. In App-Projekten dieselbe Klarheit über den Aufgabenfluss, Zustände und die erwartete Nutzeraktion herstellen.

## Prüfung am Artefakt

1. **Früher Entwurf.** Zentrale Entscheidungen anhand eines kleinen überprüfbaren Ausschnitts treffen, etwa Aufgabenfluss und Wireframe, Markenanwendung, Storyboard und Styleframes oder 3D-Blockout mit Silhouette und Kamera. Bewegung zusätzlich mit einer kurzen Vorschau prüfen.
2. **Gezielt korrigieren.** Befunde nach Auswirkung bündeln. Nach etwa zwei vergeblichen Korrekturen desselben Problems Ursache, Briefing, Methode oder Aufwand neu bewerten. Die Weiterarbeit richtet sich nach Befund und Budget.
3. **Ausgabe prüfen.** Das tatsächliche Artefakt in den vorgesehenen Nutzungssituationen öffnen, abspielen oder importieren. Bei relevanten Veröffentlichungen oder mehreren Disziplinen eine getrennte Review-Perspektive mit eigenem Blick auf Artefakt und Kriterien nutzen. Offene Befunde und fehlende Prüfungen im Ergebnis benennen.

| Weg | Typischer Abnahmenachweis |
| --- | --- |
| Marke | Neue Wort-/Bildmarke über den [Peters-Weg](allan-peters.md): [Nomen aus Marken-Infos](brand-nouns.md) mit Freigabe, Auswahl-Rubrik (angemessen/unterscheidbar/einfach/Nomen-Fit) und [Zeichen-Härtetest](zeichen-haertetest.md) als Gate **in** der Auswahl (16/32 px, App-Icon, Print-mm, einfarbig/invertiert, Dark Mode, Kontext) plus Variantenleiter mit Mindestgrößen/Freiraum. Anwendungen in Zielmedien mit typografischer Hierarchie und konsistenter Stimme. Bei finalen Markenassets editierbarer Vektorsatz (Wortmarke als Outlines), Negativvarianten sowie Asset- und Schriftrechte. |
| UX und UI | Zentralen Nutzerfluss auf passenden Viewports mit Tastatur und Fokus prüfen. Inhalte, Fehlerbehandlung, Lade-, Leer- und Erfolgszustände, Kontrast und relevante Assistenztechnik praktisch prüfen. Skizze, interner Durchlauf und Test mit Nutzenden als jeweils eigene Evidenz dokumentieren. |
| UI-Motion | Normale und wiederholte Auslösung, Unterbrechung, schnell aufeinanderfolgende Bedienung und Reduced Motion am bedienbaren Ergebnis prüfen. Messungen zur Laufzeit nur soweit relevant am Zielgerät erfassen. |
| Video | Auflösung, Dauer, FPS und ggf. Framezahl am Export prüfen. Gesamtes Ergebnis in Echtzeit mit Ton schauen. Kritische Übergänge zusätzlich frameweise, Voice/Musik-Verständlichkeit, Untertitel und Synchronität prüfen. Erforderliche Medien und Fonts vor dem ersten Frame verfügbar machen und bei seekbaren Kompositionen Zeitbezug und reproduzierbaren Export prüfen. |
| 3D | Silhouette, Material, Licht und Kamerabild aus vorgesehenen Blickwinkeln prüfen. GLB, sofern geliefert, in einem zweiten Viewer reimportieren. Bei Web-3D Ladeverhalten, Framezeit am Zielgerät, Bedienung, reduzierte Bewegung und Fallback testen. |

Bei Video bestimmt die Erzählabsicht, ob ein Schnitt, eine Überblendung, eine Pause oder ein fortgesetzter Kameravektor passt. Eine durchgehende Kamerabewegung nach `motion-doctrine` an den Übergängen prüfen. Zeitmarken und sichtbare Sprünge am Export festhalten. Die lokale Einrichtung und ihr Prüfstand stehen im [Prüfbericht](I:/.omc/artifacts/creative-unification-2026-11-19/wrapper-fix.md).

## Getrennte Abnahme

Vor der Vorführung Zielaussage, relevante Merkmale und Bestehenskriterium festlegen. Eine unbeteiligte Person aus der vorgesehenen Zielgruppe sieht die finale Ausgabe in der vorgesehenen Größe, ohne Briefing oder Einführung. Zuerst offen fragen „Was ist hier passiert, und was könntest du jetzt tun?“ Wortlaut festhalten, erst danach mit dem erwarteten Ergebnis vergleichen. Für Eigenständigkeit zusätzlich den Produktnamen abdecken und nach dem unterscheidenden Merkmal fragen. Die Wiedererkennung einer bereits bekannten Marke getrennt von der Beschreibbarkeit eines neuen Zeichens beurteilen.

Protokollfelder: Version und Datum, Name oder Test-ID, Zielgruppenbezug, Gerät und Tonstatus, Frage, Antwort im Wortlaut, vorab festgelegtes Kriterium, bestanden/offen/verfehlt und nächster Prüfschritt. Die Autorin oder der Autor hält eigene Befunde getrennt. Eine Agentenprüfung oder eine fachkundige Zweitmeinung mit Briefing als interne Prüfung kennzeichnen. Bei fehlender Testperson bleibt die externe Abnahme offen.

Für die gestalterische Beurteilung anschließend die Anforderungen offenlegen. Pro anwendbarem Kriterium die beobachtete Stufe und einen Beleg mit Ansicht oder Zeitmarke angeben. Entfällt ein Kriterium, den Grund eintragen. Das Ziel legt der Auftrag vorab fest.

| Kriterium | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Komposition | Hauptobjekt fehlt oder ist verdeckt | Blick landet zuerst auf einem Nebenelement und bleibt dort | Hauptobjekt lesbar, Detail oder kleine Zielgröße unklar | Blickfolge und entscheidendes Detail sind in allen Zielformaten klar | Derselbe Zusammenhang ist auch im vereinbarten engen Ausschnitt sofort lesbar |
| Typografie | Kernaussage unlesbar | Beschnitt oder fehlende Lesezeit erzwingt Zurückspringen | Haupttext lesbar, Beschriftung oder Hierarchiestufe unklar | Vollständiger Text beim ersten Durchlauf in Zielgröße lesbar | Die Person findet und zitiert auch die gesuchte Detailangabe auf Anhieb |
| Material und Licht | Form verschwindet | Reflex oder Schatten verdeckt ein Funktionsdetail | Form erkennbar, ein gefordertes Materialpaar bleibt gleichartig | Geforderte Materialien und Funktion in allen Pflichtansichten unterscheidbar | Auch im vereinbarten Detailausschnitt sind Oberfläche und Konstruktion plausibel |
| Bewegung | Bewegung vermittelt eine falsche Handlung | Sprung oder Überlagerung verdeckt Ursache oder Ergebnis | Handlung erkennbar, eine Station erfordert Wiederholung | Ursache, Zustandswechsel und Ergebnis im ersten Durchlauf verständlich | Die Person erklärt zusätzlich die Reihenfolge beim stummen Erstkontakt richtig |
| Eigenständigkeit | Kein Merkmal beschreibbar | Nur allgemeine Stilangaben wie „modern“ | Ein konkretes, aber branchenübliches Merkmal benannt | Bei verdecktem Namen wird ein im Briefing unterscheidendes Merkmal konkret beschrieben | Dasselbe Merkmal wird auch in einer zweiten Anwendung ohne Namenshinweis wiedergefunden |

**Farbtreue.** Bei bindenden Farbwerten kontrollierte, deckende, einfarbige Flächen aus `design.md` wählen. Pro Medium Token und Sollwert, Ausgabeprofil, Datei, Bildkoordinaten und ggf. Frame festhalten. In der Mitte jeder Fläche mit Abstand zu Text, Kanten und Schatten messen. Soll- und Istfarbe in denselben Lab-Bezugsraum mit gleichem Weißpunkt bringen, etwa mit Pillow/ImageCms zur Profilkonvertierung. Für unmarkierte oder widersprüchliche Profile die Annahme dokumentieren. Die Farbdifferenz etwa mit `skimage.color.deltaE_ciede2000` berechnen. Als Projektstartwert gilt **ΔE2000 ≤ 2,0 je Prüffläche**. Video erst gemäß den gemeldeten Farbmetadaten dekodieren. PDF anhand einer definierten Ausgabeprofil-Simulation vergleichen. Beleuchtete 3D-Flächen, Transparenz und Glanz nach freigegebenem Referenzbild bei gleicher Kamera bewerten. [CIEDE2000 in scikit-image](https://scikit-image.org/docs/stable/api/skimage.color.html#skimage.color.deltaE_ciede2000)

**Textkontrast.** Pro relevanter Text-/Hintergrundkombination tatsächliches Verhältnis, Schriftgröße und -gewicht, Zustand sowie den erforderlichen Mindestwert aufschreiben. Für deckende Farben die wirksamen sRGB-Werte auswerten. Bei Transparenz oder Verlauf den ungünstigsten Hintergrund unter dem Text prüfen. Für normalen Webtext gilt als AA-Ziel 4,5:1, für großen Text 3:1. [WCAG 2.2, Kontrastminimum](https://www.w3.org/TR/WCAG22/#contrast-minimum)

## Übergabe

Nur benötigte Quellen und Lieferformate bündeln. Gib bei einer Produktion die editierbaren Quellen, erforderlichen Assets, Ausgabevarianten, Reproduktionshinweise, Abnahmenachweise und offene Punkte mit. Erfasse Herkunft, Nutzungsrechte und gegebenenfalls Freigaben für Medien, Markenzeichen, Schriften, Stimmen und erkennbare Personen. Weise bei gemessenem Aufwand Kosten pro akzeptierter Ausgabe einschließlich verworfener Varianten und Rechenzeit aus. Menschliche Zeit separat ausweisen, wenn ihr Wert in Geld offen ist.

Bei einer öffentlichen Website den Seitentitel, die Beschreibung, das tatsächliche Vorschaubild beim Teilen, den mobilen Viewport sowie Statuscode und Gestaltung einer fehlenden Seite prüfen. Pro Punkt URL und beobachtetes Ergebnis festhalten. Für die vertiefte Abnahme den [SEO-Audit](I:/.agents/skills/seo-audit/SKILL.md) oder bei einem Praxis-Projekt den [Praxis-GEO-Audit](I:/.agents/skills/praxis-geo-audit-inspector/SKILL.md) heranziehen.

## Lokale Grundlagen

- [Bestandsprüfung und Ausbauplan](I:/.omc/artifacts/creative-workflow-audit-2026-11-19/Ausbauplan.md)
- [Brand](I:/.agents/skills/brand/SKILL.md), [Impeccable](I:/.agents/skills/impeccable/SKILL.md) und [Design Motion Principles](I:/.agents/skills/design-motion-principles/SKILL.md)
- [HyperFrames](I:/.agents/skills/hyperframes/SKILL.md), [Motion Doctrine](I:/.agents/skills/motion-doctrine/SKILL.md) und [img2threejs](I:/.agents/skills/img2threejs/SKILL.md)
