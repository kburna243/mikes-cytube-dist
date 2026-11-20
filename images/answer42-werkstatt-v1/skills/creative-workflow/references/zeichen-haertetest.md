# Zeichen-Härtetest · Kleinstgröße, Fehlerkatalog, Variantenleiter

Dieser Test ist ein **hartes Gate IN der Auswahl** (Schritt 5 des [Peters-Wegs](allan-peters.md)), nicht erst eine Prüfung nach der Entscheidung. Ein Kandidat, der die Kleinstgröße nicht trägt, wird **nicht** ausgewählt — er wird reduziert oder verworfen. Erst wenn Kleinstgröße, Einfarbigkeit und Assoziationstest tragen, fließt Zeit in Schrift, Farbe und Anwendungen. Grund: Form vor Farbe (Peters), und die meisten Logo-Fehler sind Skalierungsfehler, die man erst bei echter Zielgröße sieht.

## 1 · Fehlerkatalog (benannte Klassen mit Messregel und Gegenmaßnahme)

| # | Fehlerklasse | Woran man sie erkennt | Messregel / Gegenmaßnahme |
|---|---|---|---|
| 1 | **Zu viele Elemente / Details** | Bei 16 px wird das Zeichen zum Brei; mehr als zwei distinkte Formen | Auf **1–2 Formen** reduzieren. Detail entfernen, bis die Form trägt — die Geschichte (ein Satz) muss bleiben. |
| 2 | **Dünne Linien / feine Serifen / Outline** | Striche verschwinden oder laufen bei Verkleinerung zu | Strichstärke **relativ zur Gesamtfläche** prüfen; Mindest-Innenraum (Counter) in Ziel-px definieren; Monoline-Ansatz erwägen. |
| 3 | **Kollabierender Negativraum** | Weiße Zwischenräume „laufen zu", Innenräume schließen sich | Innenräume **separat** bei Zielgröße betrachten; Abstände so kalibrieren, dass sie offen bleiben (Peters Phase 4.4). |
| 4 | **Text / Wortmarke im Icon** | Name oder Claim im Kleinstformat unlesbar | **Kein Text im Favicon** (unter ~24–32 px unlesbar, außer ein einzelner Buchstabe). Monogramm / ein Buchstabe als Fallback. |
| 5 | **Verläufe / Schatten / Glow / Effekte** | Bei 16 px nur Rauschen / matter Mitteltönblock | **1–2 deckende Farben**, keine Effekte im Kleinstformat. Keine Pastelle / geringe Sättigung. |
| 6 | **Kontrastarmut (auch Dark Mode)** | Hell-auf-hell oder dunkel-auf-dunkel verschwindet; dunkles Symbol im dunklen Browser-Tab | Deckender, klar kontrastierender Hintergrund; **Positiv- und Negativfassung**; Dark-Mode-Check. Nicht auf Transparenz-„Adaption" verlassen. |
| 7 | **Überkomplexe Kombination** | Zwei Nomen verschmelzen zu einer nicht sofort lesbaren Form | Reduktionstest: sofort lesbar **ohne Erklärung**? Squint-/Blur-Test. Im Zweifel Kombination vereinfachen oder Einzelmotiv vergleichen. |
| 8 | **Unbeabsichtigte Lesart** | Anatomie, politische/extremistische Symbole, Verwechslung im Kulturraum | Assoziations-Gate aus [allan-peters.md](allan-peters.md): klein, invertiert, gespiegelt, 90°/180° gedreht; **4-fache Rotationssymmetrie**, ineinandergreifende L-Formen, Windmühlen-Strukturen und **Negativraum isoliert** prüfen; 2-Sekunden-Fremdlesart. Bei plausibler Fehlassoziation Form korrigieren oder verwerfen, neu testen. |

## 2 · Messbare Prüfungen am echten Export (Originalgröße, nicht Zoom)

Ein 400-%-Preview im Vektorwerkzeug ist **kein** Kleinstgrößen-Preview („design large, verify small"; Zoom lügt). Jede Prüfung am **tatsächlich exportierten Bild in Originalgröße** bei 100 %:

| Prüfung | Zielgröße / Bedingung | Bestanden, wenn |
|---|---|---|
| Favicon | **16 × 16 px** echter Export | Silhouette als das gemeinte Zeichen lesbar, 1–2 Formen, Innenräume offen |
| Kleines UI-Zeichen | **32 px** + Squint-Test (Augen zusammenkneifen) | Form bleibt identifizierbar |
| App-Icon | vereinbarte App-Icon-Größe (z. B. 60/120/180 px) | neben vorhandenen App-Icons unterscheidbar, nicht generisch |
| Kontexttest | neben **5–6 anderen Icons/Tabs** (z. B. Google, GitHub, YouTube) | hebt sich ab, geht nicht unter |
| Dark Mode | dunkler System-/Browser-Hintergrund | Zeichen verschwindet nicht; Negativfassung greift |
| Einfarbig / invertiert | schwarz auf weiß, weiß auf schwarz, Graustufen | Form trägt ohne Farbe |
| Print | vereinbarte **mm-Mindestbreite** | feine Konturen/Innenräume laufen im Probedruck nicht zu |
| „Radiergummi"-Test | mental auf Radiergummi-Größe | noch klar lesbar |

Je Prüfung im Protokoll: **Größe, Bedingung, bestanden/offen/verfehlt, Beleg-Screenshot in Originalgröße**. Wortmarken zusätzlich: längster Name in Zielgröße lesbar? Wenn nein → Monogramm-/Icon-Fallback (siehe [Wortmarke in allan-peters.md](allan-peters.md)).

## 3 · Reduktionsschleife

```
Kleinstgröße verfehlt?
  → Detail entfernen / Strich verstärken / Innenraum öffnen / Kombination vereinfachen
  → erneut in Originalgröße exportieren
  → erneut prüfen
  → wiederholen, bis Kleinstgröße + Einfarbigkeit + Assoziation tragen
Erst DANN weiter zu Schrift, Farbe, Lockup, Anwendungen.
```

Nach **jeder** späteren Formänderung die kleinste Form erneut exportieren und prüfen (Peters-Weg Schritt 7). Zwei vergebliche Korrekturen derselben Klasse → Ursache, Nomen oder Kombination neu bewerten (Produktionsstandard).

## 4 · Responsive Variantenleiter (Liefergegenstand)

Ein Zeichen ist kein einzelnes Bild, sondern eine Familie, die mit der Fläche Detail reduziert. Leitregel: **„Das Favicon ist ein vereinfachtes Zeichen, kein verkleinertes Logo."** Produkt-UI braucht Icon und Wortmarke oft **getrennt**, nicht den vollen Lockup.

| Stufe | Inhalt | Typischer Einsatz | Mindestgröße + Freiraum |
|---|---|---|---|
| Primary Lockup | Bildmarke + Wortmarke (+ ggf. Tagline) | Header, Deckblatt, Plakat | im Vertrag festlegen |
| Kompakt / gestapelt | reduzierter Lockup | schmale Flächen, Karten | im Vertrag festlegen |
| Icon / Bildmarke | Zeichen allein | App-Icon, Avatar, Siegel | im Vertrag festlegen |
| Monogramm / Favicon | **eigens vereinfachte** Kleinstfassung (1 Buchstabe / Kernform) | Favicon 16 px, Tab, Social-Profil | 16 px bzw. vereinbart |

Budgetdisziplin (Peters-Weg): nur die **vereinbarten Einsatzzwecke** ausarbeiten. Jede Stufe bekommt eine **Mindestgröße und Freiraumregel** und wird in Originalgröße geprüft. Eine Wortmarke mit langem Namen braucht zwingend eine Monogramm-/Icon-Stufe, statt unlesbar verkleinert zu werden.

## 5 · Übergabefelder

Getestete Größen und Bedingungen (je bestanden/offen/verfehlt + Beleg) · durchlaufene Reduktionsschleifen · verworfene Fehlerklassen · Variantenleiter mit Mindestgrößen/Freiraum · Assoziations-/Fremdlesart-Status (Solo: „offen") · Erinnerungs-Zeichentest (falls durchgeführt) · Masterversion.

## Quellen

- Wild & Free, „Favicon Design: Contrast, Color, and What Works at 16px" (drei Faktoren Formkomplexität/Strichstärke/Kontrast; Entfernen-Liste; 1–2 Formen/Farben; Squint-, Dark-Mode-, Kontext-Test): https://wildandfreetools.com/blog/favicon-design-contrast-readability/
- favicon.tools, „How to Design a Favicon That Works at 16 Pixels" („design large, verify small", Zoom-Preview lügt): https://favicon.tools/blog/favicon-design-16-pixels
- designstack, „How to Design a Favicon" (vereinfachte Krone 16 px vs. Wortmarke 50 px — eigenes Kleinstzeichen): https://designstack.co.uk/how-to-design-a-favicon/
- designify, „Logo Variations" (Favicon = vereinfachtes Zeichen, nicht geschrumpftes Logo; Icon+Wortmarke getrennt in UI): https://designify.design/blog/logo-variations
- Joe Harrison, „Responsive Logos": http://www.responsivelogos.co.uk/
- Mitgelieferte Methodik, Phase 4 (Gridding, Negativraum kalibrieren) und Step 8 (Dick-&-Swastika-Check), SHA-256 `719574b2…`.
