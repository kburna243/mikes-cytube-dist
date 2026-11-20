# Beispiele aus bestehenden Answer-42-Projekten

Das ist **echter Code aus unseren Projekten**, kein Lehrbuchcode. Er zeigt, was es schon gibt und wie es gemeint ist. Nimm ihn als **Bezug**: Lies ihn, übernimm Logik, Formeln und Strukturen, und bring sie in die Form, die `ARCHITEKTUR.md` und der Modulvertrag verlangen.

**Nicht einfach kopieren.** Die Beispiele stammen aus Next.js-, Node- und Canvas-Projekten. Viele nutzen `process.env`, `Buffer`, `window`, Canvas oder sind fest auf eine Marke verdrahtet. Genau das darf in `src/packages/**` nicht vorkommen. Jede übernommene Stelle nennst du im Sprint-Bericht mit Quelldatei.

| Ordner | Herkunft | Wofür als Bezug | Was du NICHT übernimmst |
|---|---|---|---|
| `core/retro-kit-API.md` | API eines anderen Answer-42-Werkzeugs (PowerShell) | **Vorbild für `core`**: Regeln (Probelauf ohne `apply`, Freigaben vom Menschen, nur einfache Parameter, wirft nie, Katalog zur Laufzeit), Ergebnisobjekt | PowerShell-spezifisches, Kabinett-Fachlogik |
| `brand-package/brand-kit-export.ts` | Markenwerkstatt: erzeugt das Brand-Kit-ZIP | **Genau dieses Format liest `brand-package`.** Ordner, Dateinamen, Token-Struktur (`generateTokensJson`), `theme.css`. Dazu `getContrastRatio` für `checks`. | künstliche Wartezeiten (`setTimeout` im Export), Erzeugung von HTML-Vorlagen |
| `brand-package/brandTemplates.ts` | Markenwerkstatt: Typen `ColorDef`, `TypoDef`, Branchenvorlagen | Rollen der Farben (`primary`, `secondary`, `background`, `accent`, `text`) | die Branchenvorlagen selbst |
| `brand-package/brand-voice.ts` | Markenwerkstatt: Brand-Voice-Format | Aufbau von `voice/brand-voice-guide.json` | lokale Textgeneratoren |
| `grafik/noizy-werkstatt/` | Grafik-Werkstatt eines Musikkunden (Canvas) | **Vorbild für `grafik`**: Formate (`formats.ts`), Vorlagen (`templates/*.ts`), Aufbau eines Renderers (`render.ts`, `draw.ts`), PNG-Export mit dpi (`export.ts`) | Canvas (wir rendern SVG-Strings), fest eingebaute Kundenmarke in `themes.ts`. Bekannter Fehler: Der A5-Flyer schreibt 150 dpi in Pixel, die für 300 dpi gedacht sind, und druckt dadurch in A4. |
| `grafik/markenwerkstatt/brand-logo.ts`, `infographic.ts` | Markenwerkstatt | SVG als String erzeugen, Logo in Vorlagen einsetzen | — |
| `web/markenwerkstatt/website-renderer.ts`, `website-design.ts` | Markenwerkstatt: Landingpage aus Marke und Website-Profil | **Vorbild für `web`**: Website-Profil als Einstellungen, HTML als String | — |
| `web/pitchraum/suggestions.ts` | Pitchraum-Demo | **3-Fragen-Matcher**: aus wenigen Antworten werden Einstellungen vorbelegt. Genau so belegt `web` seine Achsen vor. | — |
| `web/pitchraum/layouts/*.tsx`, `types.ts` | Pitchraum-Demo: 5 Layouts (Plakat, Archiv, Atelier, Leinwand, Raster) | Ideen für die Layoutvarianten der Achse `layout` | React-Komponenten in `packages` (dort nur HTML-Strings), WebGL |
| `video/noizy-packaging/` | Video-Verpackung eines Musikkunden (HyperFrames-HTML) | **Vorbild für `video`**: Kompositionen Intro, Bauchbinde, Übergang, Outro als HTML mit Zeitangaben, Sting in 16:9 und 9:16 | feste Marke, CSS-Platzhaltertexturen |
| `audio/noizy-protect/` | Audio-Schutz eines Musikkunden | **Vorbild für `audio.protect`**: unsichtbares Wasserzeichen (DCT, HMAC, 0xFE41), hörbares Signet, Fingerprint, WAV-Codec | `Buffer` und `process.env` (im Modul `Uint8Array` und Secret als Parameter). Der frühere öffentliche Fallback-Secret wurde entfernt: ohne Secret kein Wasserzeichen. |

Nicht im Paket, mit Absicht: der frühere „Scrambler“ dieses Projekts. Er war eine Attrappe mit erfundenen Messwerten und ist ein Beispiel für das, was wir **nicht** wollen.
