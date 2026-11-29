# Prüfung

Arena kann keine Befehle ausführen. Claude prüft nach jeder Runde den heruntergeladenen Stand gegen die Gestaltungs-, Ehrlichkeits- und Rechtspunkte unten und baut nach der letzten Runde Tests und Lint-Regeln ins Projekt ein. Die Befehle gelten dann für das Projekt im Repo.

## Befehle

1. `npm install` aus frischem Stand: fehlerfrei, `package-lock.json` vorhanden, kein `bun.lockb`
2. `npm run typecheck`: 0 Fehler
3. `npm test`: alle Tests grün, Anzahl nennen
4. `npm run build`: erfolgreich, auch mit `VITE_BASE=/telegrow/`
5. `npm run lint:rules`: 0 Verstöße. Das Skript (`scripts/lint-rules.mjs`, nur Node, keine neue Abhängigkeit) prüft mindestens:
   - `fetch(` und `XMLHttpRequest` nur in `src/api/**`
   - `localStorage` und `sessionStorage` nur in `src/api/**`
   - `import.meta.env` nur in `src/config.ts`
   - keine Importe zwischen Welten (`src/worlds/<a>` importiert nichts aus `src/worlds/<b>`)
   - im ganzen Projekt inklusive `dist/` kein `fonts.googleapis.com`, `fonts.gstatic.com`, `cdn.jsdelivr`, `unpkg.com`, `cdnjs`, `googleusercontent.com`
   - kein `@google/genai`, kein `openai`, kein `generativelanguage.googleapis.com`
   - kein `Math.random(` in `src/worlds/**` (keine erfundenen Werte)

## Ehrlichkeit

6. Test: Im Live-Modus führt ein Netzwerkfehler zu einem sichtbaren Fehlerzustand, **nicht** zu Demo-Daten und **nicht** zu einem Login.
7. Test: Im Live-Modus gibt es keinen Login ohne Backend, auch nicht mit einer E-Mail, die „demo“ enthält.
8. Der Demo-Banner ist im Demo-Modus auf jeder Seite sichtbar.
9. Fehlende Werte erscheinen als „keine Angabe“. Kein UI-Text behauptet etwas, das der Code nicht tut.

## Recht und Schutz

10. Altersabfrage vor allen Inhalten aller Welten, auch beim direkten Aufruf einer Unterseite.
11. Keine Konsumwerbung, keine Heilversprechen; Effekt-Angaben als „laut Hersteller/Quelle“ gekennzeichnet, mit Quelle (`source_url`, `license_note`).
12. Impressum- und Datenschutz-Link im Footer jeder Welt (Ziel-URLs als Konstante in `src/config.ts`, Inhalt liefern wir).

## Gestaltung

13. Kontrast AA, Tastaturbedienung, sichtbarer Fokus, `prefers-reduced-motion`, Touch-Ziele ≥ 44 px, Darstellung bei 360 px ohne horizontales Scrollen.
14. Jede Datenansicht hat vier Zustände: lädt, Fehler (mit „Erneut versuchen“), leer (mit Erklärung), Daten.
15. Kein Glow, keine Glas-Effekte als Standard, keine Effekt-Animationen ohne Funktion (siehe `BRAND.md`).

## Bericht

16. Neue Abhängigkeiten mit Begründung.
17. Endpunkte, die gefehlt haben, als Wunschliste ans Backend.
18. Offene Punkte und bekannte Schwächen ehrlich aufgelistet.
