# Nordstern

Answer 42 baut jeden Kreativ- und Produktbaustein **einmal** als Modul und setzt daraus Kundenprojekte zusammen. Der Einstieg ist immer die **Markenwerkstatt**. Alles danach liest nur die freigegebene Marke.

## Ablauf in vier Stufen

```
1 MARKE              2 ASSETS              3 PRODUKTE               4 BETRIEB
Markenwerkstatt  →   Grafik · Video ·  →   Website · App ·      →   beim Kunden
(eigene App,         Audio                 Game · Shop              oder bei Answer 42
 existiert)          je nach gebuchtem     aus Templates
→ Freigabe ✔         Umfang
→ Brand-Kit-Export
└──────────────── diese Werkstatt baut Stufe 2 und 3 ────────────────┘
```

1. **Marke** – in der Markenwerkstatt. Eine bestehende Marke wird übernommen, oder eine neue entsteht in einem geführten Prozess. Die Freigabe führt zum Brand-Kit-Export.
2. **Assets** – Grafik, Video und Audio entstehen aus dem Brand-Kit, je nach gebuchtem Umfang.
3. **Produkte** – Website, App, Game und Shop entstehen aus Templates.
4. **Betrieb** – das fertige Produkt läuft beim Kunden oder bei Answer 42.

## Feste Regeln

- **Die Freigabe der Marke ist ein Tor.** Stufe 2 und 3 arbeiten mit einer nicht freigegebenen Marke nur als sichtbar gekennzeichneter Entwurf. Freigaben trifft immer ein Mensch, nie die Software.
- **Der gebuchte Umfang** legt fest, welche Module für ein Projekt aktiv sind.
- **Kein Modul baut Farben, Schriften, Namen oder Texte fest ein.** Alles kommt aus dem Brand-Kit. Ändert sich die Marke, lassen sich Assets und Produkte neu erzeugen.
- **Zuerst ein Werkzeug für das Answer-42-Team.** Kunden entscheiden an den Toren. Self-Service kommt später.
- **Templates:** ein solides Grundtemplate pro Produktart, variiert über wenige Einstellungsachsen. Der Nutzer sieht nie alle Einstellungen auf einmal. Ein paar Fragen belegen sie vor, Feineinstellungen liegen eine Ebene tiefer.
- **Ausgelieferte Produkte laufen für sich allein** (statische Dateien) und hängen nicht von der Werkstatt ab.
- **Schriften nur lokal** (WOFF2, Lizenz OFL oder Apache, Lizenzdatei dabei). Kein Google-Fonts-CDN, auch nicht in Beispielen.
- **Jede Ausgabe hat Credits:** Quelle, Lizenz und Werkzeug je verwendetem Material.

## Module dieser Werkstatt

| Modul | Aufgabe | Sprint |
|---|---|---|
| `core` | Ergebnisobjekt, Katalog, Probelauf, Freigaben | 0 |
| `brand-package` | Brand-Kit der Markenwerkstatt lesen, prüfen, vereinheitlichen | 1 |
| `checks` | Kontrast, Kleinstgröße, Credits, externe URLs | 2 |
| `grafik` | Vorlagen-Renderer (Social, Banner, Print) als SVG | 3 |
| `web` | Website-Grundtemplate mit Sektionen und Einstellungsachsen | 4 |
| `video` | Kompositionen als HTML in 16:9 und 9:16; Rendern zu MP4 später außerhalb | 5 |
| `audio` | Signet, Lautheit, Wasserzeichen; Voiceover später | 6 |
| Werkstatt | Projekte, gebuchter Umfang, Stufen und Tor, Fakes, CLI | 7 |
