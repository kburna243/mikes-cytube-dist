---
name: design-brief-to-direction
description: "Leitet aus einem Briefing die Design-Richtung ab, BEVOR Code entsteht — Seitenart, Zielgruppe, Vibe, Referenzen, stille Randbedingungen. Liefert einen einzeiligen Design Read plus Dial-Werte, keinen Code."
version: 0.1

type: skill
status: draft
domain: webdev
confidence: medium
sensitivity: internal

skill:
  purpose: "Aus einem Briefing die Design-Richtung lesen statt in eine Default-Ästhetik zu springen."
  risk: low

  side_effects: []            # read-only: liest den Brief, urteilt

  requires:
    - brief_or_request
    - audience_signal         # aus dem Brief ableitbar oder erfragt

  forbidden_when:
    - design_read_divergiert_und_nicht_erfragt   # nicht raten
    - ziel_ist_dashboard_oder_datentabelle       # Skill deckt Landing/Portfolio/Redesign ab

  preconditions:
    - vorhandene_brand_assets_gesichtet   # bei Redesigns Pflicht-Eingabe

  rollback:
    strategy: none
    verify: []

provenance:
  origin:
    type: manual
    ref: "I:/.agents/skills/design-taste-frontend/SKILL.md §0 (Brief Inference), §1 (Three Dials), §2 (Brief → Design System Map)"
  ingested_by: manual
  ingested_at: 2026-08-14
  original_url: null

verification:
  tracked_as: design-brief-to-direction
  promote_after:
    successful_runs: 10
    failure_rate_below: 0.05
schema_version: "1.0.0"
---

# Brief → Design-Richtung

Der häufigste Grund für schlechten LLM-Designoutput ist nicht mangelndes
Können, sondern der Sprung in eine Default-Ästhetik, bevor jemand den Raum
gelesen hat.

## Prozedur

### 1. Sechs Signale lesen

1. **Seitenart** — Landing (SaaS / Consumer / Agentur / Event), Portfolio
   (Dev / Designer / Studio), Redesign (bewahren vs. umwerfen), Editorial.
2. **Vibe-Wörter** des Nutzers — „minimalistisch", „Linear-style", „Awwwards",
   „brutalist", „premium consumer", „Apple-y", „seriös B2B", „glassy".
3. **Referenzsignale** — verlinkte URLs, Screenshots, genannte Produkte,
   Wettbewerber.
4. **Zielgruppe** — B2B-Einkaufsgremium vs. designbewusster Konsument vs.
   Recruiter, der ein Portfolio überfliegt. **Die Zielgruppe wählt die
   Ästhetik, nicht der Geschmack des Umsetzenden.**
5. **Vorhandene Brand-Assets** — Logo, Farbe, Typo, Fotografie. Bei Redesigns
   sind das Ausgangsmaterial, keine optionale Eingabe.
6. **Stille Randbedingungen** — Barrierefreiheit-first, öffentlicher Sektor,
   regulierte Branchen, Vertrauens-Commerce, Kinderprodukte. Diese
   **überschreiben** die ästhetische Präferenz.

### 2. Design Read ausgeben — eine Zeile, vor jedem Code

> „Reading this as: *\<Seitenart>* für *\<Zielgruppe>*, mit *\<Vibe>*-Sprache,
> tendierend zu *\<Designsystem oder Ästhetikfamilie>*."

### 3. Bei Mehrdeutigkeit: genau **eine** Frage

Kein Fragenkatalog. Und nur dann, wenn der Design Read wirklich auseinanderläuft
— etwa „eher Linear-clean oder Awwwards-experimentell?". Lässt sich der Read aus
dem Kontext sicher ableiten, **nicht fragen**: Read verkünden und weitermachen.

### 4. Anti-Default-Disziplin

Nicht auf diese Muster zurückfallen — es sind die LLM-Defaults:

- AI-Lila-Verläufe
- zentrierter Hero über dunklem Mesh
- drei gleich große Feature-Karten
- Glassmorphism auf allem
- Endlos-Mikroanimationen überall
- Inter + slate-900

### 5. Dials setzen

Nach dem Read die drei Dials belegen — sie steuern anschließend jede Layout-,
Motion- und Dichte-Entscheidung.

## Abgrenzung

Landing Pages, Portfolios, Redesigns. **Nicht** Dashboards, Datentabellen oder
mehrstufige Produkt-UI. Motion-Entscheidungen laufen über
`motion-frequency-gate`, die Auslieferungsprüfung über
`frontend-antislop-preflight`.

## Tiefe

`design-taste-frontend/SKILL.md` §0–§2 (Signale, Dials, Preset-Tabelle,
Design-System-Map). Paletten/Typo-Paarungen: Skill `ui-ux-pro-max`
(67 Styles, 161 Paletten, 57 Font-Pairings).
