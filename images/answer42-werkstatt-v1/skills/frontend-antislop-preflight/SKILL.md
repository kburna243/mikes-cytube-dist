---
name: frontend-antislop-preflight
description: "Harte Auslieferungsprüfung für Landing Pages und Portfolios: Hero-Disziplin, CTA-Regeln, Formular-Kontrast, Layout-Hardrules. Jede verletzte Regel ist ein Pre-Flight-Fail — kein Geschmacksurteil, sondern kaputte Arbeit."
version: 0.1

type: skill
status: draft
domain: webdev
confidence: medium
sensitivity: internal

skill:
  purpose: "Vor dem Ausliefern die harten Layout- und A11y-Regeln prüfen, die unabhängig vom Geschmack gelten."
  risk: low

  side_effects:
    - read:repo
    - write:report

  requires:
    - rendered_page_or_source
    - desktop_viewport_pruefbar    # Hero-Regeln gelten am Desktop

  forbidden_when:
    - nur_mobile_ansicht_verfuegbar   # Hero-/CTA-Regeln sind Desktop-definiert
    - seite_ist_dashboard_oder_datentabelle

  preconditions:
    - design_read_liegt_vor        # sonst fehlt der Massstab fuer Kontextregeln

  rollback:
    strategy: none                 # prueft, aendert nicht
    verify: []

provenance:
  origin:
    type: manual
    ref: "I:/.agents/skills/design-taste-frontend/SKILL.md §4.5–§4.7 (Interactive States, Data & Form Patterns, Layout Discipline)"
  ingested_by: manual
  ingested_at: 2026-08-14
  original_url: null

verification:
  tracked_as: frontend-antislop-preflight
  promote_after:
    successful_runs: 12
    failure_rate_below: 0.02
schema_version: "1.0.0"
---

# Pre-Flight

Diese Regeln sind **keine Geschmacksfragen**. Wer eine davon verletzt, liefert
kaputte Arbeit aus.

## Hero-Disziplin

- **Der Hero passt in den ersten Viewport.** Headline max. 2 Zeilen am Desktop,
  Subtext max. **20 Wörter** und max. 3–4 Zeilen, CTAs ohne Scrollen sichtbar.
- Ist der Text zu lang: Schriftskala runter **oder** Text kürzen. *Lässt sich
  das Wertversprechen nicht in 20 Wörtern sagen, ist das Wertversprechen unklar
  — nicht die Regel zu streng.*
- **Eine 4-zeilige Hero-Headline ist immer ein Schriftgrößenfehler**, nie ein
  Textlängenfehler. Richtwert `text-4xl md:text-5xl lg:text-6xl`;
  `text-6xl md:text-7xl` nur bei 3–5 Wörtern.
- **Top-Padding max. `pt-24`** (≈6 rem) am Desktop. Mehr lässt den Hero auf
  halber Höhe schweben und liest sich als Layoutfehler.
- **Max. 4 Textelemente** im Hero. Er ist ein Moment, keine Feature-Liste.

## CTA-Regeln

- **Kein Umbruch.** Button-Text muss am Desktop auf eine Zeile passen. Bricht
  „VIEW SELECTED WORK" auf zwei Zeilen um, ist der Button kaputt. Entweder Label
  kürzen (primäre CTAs max. 3 Wörter, ideal 1–2) **oder** Button verbreitern —
  aber CTAs nicht künstlich per `max-width` einschnüren.
- **Keine doppelte CTA-Absicht.** Zwei CTAs mit derselben Absicht auf einer
  Seite sind ein Fail. „Get in touch" + „Contact us" + „Let's talk" +
  „Start a project" = alles Kontakt-Absicht → **ein** Label, überall (Nav, Hero,
  Footer). Gleiches für Signup- und Portfolio-Absicht.

## Formulare

- **Kontrast (Pflicht, a11y):** Inputs, Placeholder, Fokusringe, Hilfetext und
  Fehlertext bestehen WCAG AA gegen den Sektionshintergrund. Helle Placeholder
  auf fast weißem Formular, weißes Formular auf weißer Sektion, Labels grauer
  als 4,5:1 → alles verboten.
- Label **über** dem Input, Hilfetext im Markup vorhanden, Fehlertext
  **unter** dem Input.
- **Nie Placeholder als Label.**

## Befund

Jede Verletzung mit Fundstelle und Fix. **Kein „das ist Geschmackssache"** —
die Regeln oben sind binär.

## Abgrenzung

Landing Pages und Portfolios. Nicht Dashboards, nicht Datentabellen. Die
Motion-Prüfung läuft getrennt über `motion-audit-workflow`, die
Richtungsentscheidung über `design-brief-to-direction`.

## Tiefe

`design-taste-frontend/SKILL.md` §4.5–§4.7 mit den vollständigen Hardrules.
