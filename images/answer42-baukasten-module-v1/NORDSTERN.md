# Nordstern

Answer 42 baut jeden Baustein **einmal** als Modul und schaltet ihn je Kunde frei. Ein Kunde (Mandant) bekommt genau die Module, die er gebucht hat. Die Module stecken über den Modulvertrag aneinander, nicht über gemeinsame Tabellen.

## Wie die drei neuen Module zusammenspielen

```
         brand (Kern, existiert)          crm (Kern, existiert)
         Farben, Schriften, Logo          Kontakte, Organisationen
                │  brand.get                  ▲  contact.create / contact.get
                ▼                             │
┌────────────────────────┐  Anfrage  ┌────────┴───────┐
│ shop                   │──────────▶│ deals          │
│ Angebote · Anfragen ·  │ deal.create│ Pipeline       │
│ Export für die Website │           └────────────────┘
└──────────┬─────────────┘
           │ Angebot veröffentlicht → „Kampagne entwerfen“
           ▼
┌────────────────────────┐
│ schleuder              │  Fahrplan −7 / 0 / +7 Tage, Posts je Plattform,
│ Kampagnen · Posts · ICS│  Kalenderdatei. Gepostet wird von Hand.
└────────────────────────┘
```

1. **Marke kommt aus `brand`.** Shop-Vorschau, Export und Kampagnen lesen Farben, Schriften und Logo über `brand.get`. Kein Modul kopiert oder erfindet Markenwerte.
2. **Kontaktdaten liegen nur im `crm`.** Shop und Deals halten nur die `contact_id`. So greifen Auskunft und Löschung nach DSGVO an einer Stelle.
3. **Veröffentlichen ist eine Freigabe.** Ein Angebot geht nur nach Freigabe durch eine zweite Person öffentlich, wenn der Mandant das so eingestellt hat. Freigaben trifft immer ein Mensch.
4. **Die Kunden-Website hängt nicht am Kern.** Der Shop erzeugt einen **statischen Export** (JSON, Bilder, Theme, Schriften). Die Website liest nur diese Dateien. Der Kern bleibt im internen Netz.
5. **Im ersten Schritt Anfragen statt Kauf.** Kein Warenkorb, keine Bezahlung, kein Lager. Wer etwas will, schickt eine Anfrage; daraus wird ein Kontakt und ein Deal.
6. **Nichts wird automatisch gepostet.** Die Schleuder plant und schreibt Texte vor, teilen tut ein Mensch.

## Erster Kunde (Orientierung, keine echten Daten)

Ein Musiker mit Merch (T-Shirts, Platten) und Booking (Auftritt als Dienstleistung). Merch ist Produkt mit Varianten, Booking ist Dienstleistung mit Dauer und Ort. Beides wird angefragt, nicht gekauft. Für Tests und Demo nimmst du die **fiktiven** Mandanten aus `fixtures/`.

## Feste Regeln

- **Schriften nur lokal** (WOFF2, Lizenz OFL oder Apache). Kein Google-Fonts-CDN, auch nicht in Beispielen oder im Export.
- **Preise in Cent, brutto, Währung EUR.** Steuersatz 19, 7 oder 0 je Angebot.
- **Jede Tabelle mit `tenant_id` und RLS.** Der Mandant kommt nur aus dem Ausführungskontext (`ctx.tenantId`), nie aus der Eingabe einer Operation.
- **Sprache der Oberfläche und der Texte: Deutsch.**
