# Fixtures

Alles hier ist **fiktiv**. Keine echten Personen, keine echten Firmen, keine echten Adressen. Die Werkbank kennzeichnet diese Daten als Demo.

- `demo.json`: zwei Mandanten mit Marke, Shop-Einstellungen und Kontakten. `seedDemo()` aus Sprint 0 spielt sie ein.
- `answer42-werkbank-tokens.css`: Farben und Schriften unserer Werkstatt-Oberfläche (Hell und Dunkel). Vorlage für `src/werkbank/theme.css`. Sie gilt **nur** für die Werkbank, nie für Exporte. Exporte nehmen die Marke des Mandanten aus `brand.get`.

## Mandanten

| ID | Name | Wofür |
|---|---|---|
| `tenant-klangwerk` | Klangwerk (fiktiver Musiker) | Merch mit Varianten, Booking als Dienstleistung; Marke `freigegeben`, **mit** Schriftdateien |
| `tenant-lichtung` | Lichtung (fiktives Café) | zweiter Mandant für die Mandantentrennung; Marke `entwurf`, **ohne** Schriftdateien (prüft den Rückfall auf Systemschriften) |

## Schriftdateien der Marke Klangwerk

`font_files` verweist auf Vault-Dokumente. `seedDemo()` liest dafür die WOFF2-Datei `ibm-plex-sans-latin-400-normal.woff2` aus `node_modules/@fontsource/ibm-plex-sans/files/` (Werkbank: per Vite-Import als URL, dann Bytes), legt sie per `vault` → `document.upload` ab und trägt die ID ein. Lizenz: OFL-1.1, Lizenztext aus dem Paket (`LICENSE`) kommt in `LIZENZEN.md` des Exports. Gibt es die Datei unter dem Namen nicht, nimm die nächstpassende des Pakets und nenne sie im Bericht.
