# Hausregeln für Gestaltung und Übergabe

## Marke vor dem Entwurf bestimmen

Lies die Projekt-`design.md` und prüfe Logo, Farbwerte, Schriftrollen und Medienvarianten gegen den freigegebenen Stand der Markenwerkstatt. Ein vorhandener, datierter Export genügt für Offline-Arbeit. Halte Marke, Quelle und Stand beim Auftrag fest. Bei fehlenden oder widersprüchlichen Werten dokumentiere die konkrete Lücke für die Markenwerkstatt. Lege bei einem neuen Gestaltungsprojekt die erste `design.md` im Projekt mit Quellen, vorhandenen Entscheidungen und offenen Werten an. Die Answer-42-Datei zeigt den Aufbau. Ihre Markenwerte gelten für Answer 42. [Designgrundlage](I:/claude-system/data/projects/answer42-web/design.md) · [Betriebsdokumentation](I:/claude-system/data/projects/answer42-markenwerkstatt/code/ai-brand-identity-agent-mustera/docs/DEPLOY.md)

Außenunterlagen tragen die beauftragte Absendermarke. Für Answer 42 und Wegfunke die freigegebenen Logos, Farben sowie Medienvorgaben verwenden. Bei Mappen Deckblatt, Inhaltsstand, Kopf mit Logo, Fuß mit Seitenzahl und Metadaten vor Übergabe prüfen. Die Answer-42-Grundlage dokumentiert für Wegfunke derzeit die Answer-42-Farben und offene eigene Markenregeln. Die vorhandene Wegfunke-Mappe zeigt den Aufbau. Ihr Skript verwendet Arial und feste Farben. Aktuelle Typografie und Tokens deshalb aus der Designgrundlage beziehen. [Wegfunke-Beispiel](I:/claude-system/data/projects/answer42-web/output/pdf/build_wegfunke_mappe.py)

## Schriften unabhängig vom Netz laden

Für Web und Film lokale Schriftdateien oder installierte Systemschriften verwenden. Bei neu mitgelieferten Webfonts die konkrete Datei, Variante, Herkunft und OFL- oder Apache-Lizenz prüfen und den Lizenztext mitliefern. Ein Katalogtreffer bei Fontshare (ITF FFL) oder Fontesk mit gemischten Lizenzen genügt dafür nicht. Im Web WOFF2 aus dem Projekt laden. In einem gerenderten Film die gleichen freigegebenen Schriftrollen lokal einbinden und vor dem ersten Frame auf ihre Verfügbarkeit prüfen. Familiennamen im CSS allein garantieren keine Übereinstimmung. Drittanbieter-Fontabrufe, Remote-Imports und externe Vorverbindungen auch aus übernommenen Beispielen entfernen. Browser-Netzwerkprotokoll und Render-Log auf externe Fontanfragen und Ersatzschriften prüfen.

## Credits bei der Ausgabe mitliefern

Je Ausgabe im Projekt eine `CREDITS.md` führen. Gemeinsame Credits sind möglich, wenn jeder Eintrag die betroffenen Ausgaben benennt. Auch selbst gestaltete Assets, projektinterne Screenshots, Schriften, Ton, verwendete Werkzeuge und deren Urheber erfassen. Bei Werkzeugen angeben, ob sie nur in der Produktion liefen oder Code in der Ausgabe steckt. Belegte Quellen und Lizenztexte verknüpfen. Offene Rechte vor einer externen Veröffentlichung klären.

| Ausgabe und Bestandteil | Quelle, Urheber oder Tool-Autor | Lizenz und Beleg | Nutzungsumfang | erforderlicher Credit und Ort |
| --- | --- | --- | --- | --- |
| Je Asset oder Werkzeug ausfüllen | Dateipfad oder Originalquelle | Eigene Arbeit, Lizenzdatei oder Freigabe | Web, Film, Print oder nur Produktion | Wortlaut und Fundstelle in Ausgabe oder Begleitdatei |
