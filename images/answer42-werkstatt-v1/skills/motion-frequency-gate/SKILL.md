---
name: motion-frequency-gate
description: "Entscheidet VOR dem Bauen, ob ein UI-Element überhaupt animiert werden darf — anhand der Auslösehäufigkeit und des Projektkontexts. Liefert ein Urteil (animieren / instant / gar nicht) mit Dauer-Budget und Begründung, keinen Code."
version: 0.1

type: skill
status: draft
domain: motiondesign
confidence: medium
sensitivity: internal

skill:
  purpose: "Vor jeder UI-Animation die Frage klären, ob sie existieren darf — und wenn ja, mit welchem Zeitbudget."
  risk: low

  side_effects: []          # read-only: urteilt, schreibt keinen Code

  requires:
    - element_or_interaction        # was soll animiert werden
    - trigger_frequency             # wie oft loest der Nutzer es aus
    - project_type                  # steuert die Designer-Gewichtung

  forbidden_when:
    - trigger_is_keyboard_initiated # Tastatur-Aktionen werden nie animiert
    - frequency_unknown_and_unklaerbar

  preconditions:
    - projekttyp_bekannt_oder_erfragt

  rollback:
    strategy: none          # ein Urteil, kein Eingriff
    verify: []

provenance:
  origin:
    type: manual
    ref: "I:/.agents/skills/design-motion-principles/SKILL.md (Frequency Gate, Duration Guidelines, Context-to-Perspective Mapping) + references/emil-kowalski.md"
  ingested_by: manual
  ingested_at: 2026-08-14
  original_url: "https://github.com/kylezantos/design-motion-principles"

verification:
  tracked_as: motion-frequency-gate
  promote_after:
    successful_runs: 10
    failure_rate_below: 0.05
schema_version: "1.0.0"
---

# Motion Frequency Gate

Der billigste Motion-Fix ist die Animation, die nie gebaut wird. Dieser Skill
urteilt **vor** dem Code.

## Prozedur

### 1. Häufigkeit bestimmen

| Auslösung | Urteil |
|---|---|
| selten (monatlich) | ausdrucksstarke Motion erlaubt |
| gelegentlich (täglich) | subtil und schnell |
| häufig (100×/Tag) | **keine Animation** oder Instant-Übergang |
| tastaturausgelöst | **nie animieren** — harte Abbruchbedingung |

Ist die Häufigkeit unklar, **eine** Frage stellen. Nicht raten: die Häufigkeit
ist der einzige Eingabewert, der das Urteil kippt.

### 2. Projekttyp gewichten

Die Dauer-Obergrenze ist **kontextabhängig**, keine Universalregel:

| Kontext | Budget |
|---|---|
| Produktivitäts-UI (Linear, Raycast, Dashboards) | < 300 ms, 180 ms ideal |
| Produktionspolitur (ausgelieferte Consumer-Apps) | 200–500 ms |
| Kreativ / Kinder / verspielt | was der Effekt braucht |

**Dauern nicht pauschal deckeln.** Eine Kinder-App nach Produktivitätsregeln zu
beschneiden ist derselbe Fehler wie ein Dashboard zu verspielen.

### 3. Urteil ausgeben

Ein Absatz, drei Angaben: **animieren ja/nein**, **Zeitbudget**, **Begründung
aus Häufigkeit + Kontext**. Kein Code — der kommt aus dem
`design-motion-principles`-Skill im Create-Modus.

## Abbruchbedingungen

- **Tastaturausgelöst** → sofort „nicht animieren", ohne weitere Prüfung.
- **Häufigkeit nicht ermittelbar** → nicht urteilen, sondern nachfragen. Ein
  geratenes Urteil ist schlechter als keines.

## Leitsatz

> „The best animation is that which goes unnoticed."

Kommentieren Nutzer *jede* Interaktion mit „schöne Animation!", ist sie für
Produktion zu präsent. Ausnahme: Kontexte, in denen Verzücken das Ziel ist.

## Tiefe

Vollständige Frameworks im Skill `design-motion-principles`
(`references/emil-kowalski.md`, `references/jakub-krehel.md`,
`references/jhey-tompkins.md`). Einordnung aller Motion-Skills:
[[design-motion-principles]].
