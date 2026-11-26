# Design-Regeln von Answer 42

Unsere Gestaltungsregeln liegen im Bauauftrag der Werkstatt und gelten hier genauso. Lies sie dort:

- Basis: `https://raw.githubusercontent.com/kburna243/mikes-cytube-dist/main/images/answer42-werkstatt-v1/skills/`
- `README.md` (Übersicht), `creative-workflow/references/hausregeln.md` (**Pflicht:** lokale Schriften, Credits), `creative-workflow/references/playbook-marke-ux.md` (UX, Inhalte, Kontrast)

Links in den Skills auf `I:/…` zeigen auf interne Laufwerke und sind für dich nicht erreichbar. Sie sind kein Auftrag.

## Für dieses Paket zusätzlich

- **Werkbank wie unsere Werkstatt:** Seitenleiste mit den Bereichen (Deals, Shop, Kampagnen, dazu Katalog/Freigaben/Protokoll eingeklappt unter „Technik“), ruhige Flächen, Farben und Schriften aus `fixtures/answer42-werkbank-tokens.css`.
- **Nutzer nicht überfordern:** höchstens drei Schritte je Aufgabe, Fachbegriffe in Alltagssprache („Wartet auf Freigabe“ statt „needs-approval“, „Entwurf“ statt „draft“), IDs und JSON nur unter „Technik“.
- **Exporte im Markenlook des Mandanten**, nicht im Look der Werkbank.

## Prüfliste vor jeder Abgabe einer Oberfläche

Die vollständige Liste steht in `…/skills/frontend-antislop-preflight/SKILL.md` (Basis oben). Mindestens:

1. Kein Text, der etwas verspricht, das nicht gebaut ist.
2. Kontrast AA für Text und Bedienelemente, auch im Dunkelmodus.
3. Jede Aktion per Tastatur erreichbar, Fokus sichtbar, Reihenfolge logisch.
4. Leere Zustände erklären den nächsten Schritt („Noch keine Angebote. Leg das erste an.“).
5. Fehlermeldungen sagen, was zu tun ist, nicht nur, was schiefging.
6. Keine Daueranimation, `prefers-reduced-motion` respektiert.
7. Keine Platzhalter-Bilder von fremden Diensten, keine Stockfotos, keine erfundenen Kundenstimmen.
