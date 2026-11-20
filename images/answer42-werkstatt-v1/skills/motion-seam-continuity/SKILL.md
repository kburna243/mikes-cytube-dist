---
name: motion-seam-continuity
description: "Prüft und plant die Übergänge zwischen Video-Szenen, damit ein mehrszeniges Video als EINE Kamerafahrt liest statt als Stapel einzeln animierter Folien. Deckt Vektor-Gesetz, Seam Gate und das Verbot von Leerlauf-Wackeln ab. Für Video/Komposition, nicht für UI."
version: 0.1

type: skill
status: draft
domain: motiondesign
confidence: medium
sensitivity: internal

skill:
  purpose: "Szenenübergänge nach dem Vektor-Gesetz planen und mit dem Seam Gate numerisch verifizieren."
  risk: medium

  side_effects:
    - read:project
    - write:ledger              # ledger.json (Seam-Buchführung)
    - write:composition         # index.html beim Stamping

  requires:
    - composition_project       # HyperFrames-Projekt mit >= 2 Szenen
    - seam_list                 # welche Schnitte betrachtet werden
    - node_runtime              # der Gate laeuft als Node-Skript

  forbidden_when:
    - ziel_ist_ui_motion        # dann motion-audit-workflow / motion-frequency-gate
    - einzelszene_ohne_schnitt  # ohne Seam gibt es nichts zu pruefen

  preconditions:
    - carrier_selektoren_bekannt   # via seam-gate.mjs probe --t <cut>

  rollback:
    strategy: git_revert
    verify:
      - worktree_clean
      - seam_gate_exit_0

provenance:
  origin:
    type: manual
    ref: "I:/.agents/skills/motion-doctrine/SKILL.md (Vector Law, Seam Gate, No idle wobble, Sustained-Motion-Routen) + I:/.agents/skills/cut-the-curve/SKILL.md"
  ingested_by: manual
  ingested_at: 2026-08-14
  original_url: null

verification:
  tracked_as: motion-seam-continuity
  promote_after:
    successful_runs: 8
    failure_rate_below: 0.05
schema_version: "1.0.0"
---

# Seam-Continuity

Verhindert den häufigsten Fehler bei mehrszenigen Videos: Szenen werden isoliert
animiert, und an jedem Schnitt stirbt der Blickimpuls.

## Das Vektor-Gesetz

> Wie Szene A **abgeht**, bestimmt wie Szene B **ankommt**: gleiche Achse,
> gleiche Richtung, angepasste Geschwindigkeit, Schnitt mitten in der Bewegung
> auf **beiden** Seiten.

| Dimension | Regel |
|---|---|
| **Achse** | x bleibt x, y bleibt y, Z bleibt Z. Nie über den Schnitt tauschen. |
| **Richtung** | nie spiegeln. Auf Z ist die Richtung das **Vorzeichen der Skalenänderung**: wachsend = Push, schrumpfend = Pull. |
| **Geschwindigkeit** | Eintrittsgeschwindigkeit ≈ Austrittsgeschwindigkeit, über gespiegelte Eases (`power4.in` raus, `power4.out` rein). |
| **Phase** | Der Schnitt landet auf beiden Seiten **mitten in der Bewegung**. Vorher zur Ruhe kommen oder danach aus der Ruhe starten ist ein toter Takt. |

**Der häufigste Verstoß:** ein zurückweichender Abgang, beantwortet von einem
Grow-from-small-Eintritt — gespiegelter Vektor. Er passiert so oft, weil
Grow-from-small der Standardeintritt jedes Elements ist.

## Seam Gate — Build-Gate, kein Ratschlag

Führe die Skripte aus `motion-doctrine` im Ordner der Komposition aus. Starte die Vorschau mit dem dokumentierten Projektbefehl und der im Projekt festgelegten HyperFrames-Version. Ersetze `<preview-url>` in beiden Gate-Aufrufen durch die ausgegebene URL. Starte die Vorschau nach Änderungen an der Komposition neu.

```bash
node "I:/.agents/skills/motion-doctrine/scripts/seam-stamp.mjs" --ledger ledger.json --write index.html
node "I:/.agents/skills/motion-doctrine/scripts/seam-gate.mjs" verify --ledger ledger.json --url "<preview-url>"
```

Der Verifier prüft je Schnitt **numerisch**: Ledger-Konsistenz, Austritt noch in
Bewegung, Eintritt mid-flight, gemessene Richtung = Ledger-Richtung,
Geschwindigkeitsabgleich (WARN), **null Überlappung** (ein Bild zeigt eine
Seite — der Schnitt ist keine Blende), die Z-Vorzeichenregel und
Carrier-Rect-Kontinuität inklusive Ancestor-Scale.

**Exit 0 oder der Seam ist nicht fertig.** Kein Ermessensspielraum.

Carrier-Selektoren vor dem Stamping ermitteln. Beispiel für einen Schnitt bei 44,8 Sekunden in der Komposition:

```bash
node "I:/.agents/skills/motion-doctrine/scripts/seam-gate.mjs" probe --t 44.8 --url "<preview-url>"
```

`--project` startet die Vorschau über `sh`. Der Standardbefehl `npx --yes hyperframes preview` kann eine andere CLI-Version auflösen und bei Bedarf laden. Verwende diesen Modus mit einem über `--server-cmd` explizit auf die Projektversion festgelegten Befehl.

## Kein Leerlauf-Wackeln

Idle-Sinus-Schleifen (breathe, float, drift, glow-pulse) sind als
Dauerbewegung **verboten** — sie lesen sich als „das Video wartet". Eine Szene,
die mit Sekunden Rest fertig eingezogen ist, ist ein **Planungsfehler**: mehr
Erzählung, nicht mehr Wackeln.

Jede Phase zwischen Eintritt und Austritt gehört einer benannten Route:
**Staged reveals** · **Camera with intent** · **Sequenced UI life** ·
**Animated sequences**. Die Route steht im Plan.

## Abgrenzung

Dieser Skill regiert **Video/Komposition**. UI-Motion (Hover, Transitions,
Micro-Interactions) läuft über `motion-frequency-gate` und
`motion-audit-workflow`. Die Grenze ist in [[design-motion-principles]]
dokumentiert.

## Tiefe

Techniken und Parameter: Skill `cut-the-curve` (fünf Seam-Techniken,
Velocity-Matching, Z-Vorzeichenregel). Gateway und Ledger-Schema:
`motion-doctrine` (`references/seam-gate.md`).
