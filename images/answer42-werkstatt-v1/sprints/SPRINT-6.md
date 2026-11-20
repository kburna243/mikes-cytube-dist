# Sprint 6 · Modul `audio`

**Ziel:** Klangsignet aus der Marke, Lautheit messen und angleichen, Audio mit einem unsichtbaren Wasserzeichen schützen und prüfen. Alles gerechnet, nichts geschätzt.

## Lies zuerst

`contracts/modules/audio.md`, Bezug `examples/audio/noizy-protect/` (`invisibleAudioWatermark.ts` für WAV-Codec und Wasserzeichen, `audibleWatermark.ts`, `audioMetadata.ts`, `index.ts`). Regeln: `skills/creative-workflow/references/playbook-motion.md` (Lautheit).

Der Bezug läuft unter Node (`Buffer`, `process.env`). Im Modul gibt es beides nicht: Binärdaten sind `Uint8Array`, das Secret kommt als Parameter. Für HMAC-SHA256 eine kleine reine TS-Implementierung oder die Web-Crypto-API **in der App** übergeben. Entscheide und begründe im Bericht. Das Modul selbst muss testbar bleiben.

## Baue

1. Modul `src/packages/audio` nach Vertrag: `signet`, `measure`, `master`, `protect.embed`, `protect.verify`. `voiceover` liefert ehrlich `NotAvailable`.
2. Lautheit nach ITU-R BS.1770 (K-Filter, 400-ms-Blöcke, absolutes und relatives Gating), True Peak mit 4-facher Überabtastung.
3. App: Bereich **Audio**:
   - **Signet:** Stil wählen, erzeugen, abspielen (Web Audio in der App), Download WAV, Messwerte daneben.
   - **Lautheit:** WAV laden, messen, auf −14 LUFS angleichen (Probelauf zeigt die geplante Verstärkung), vorher/nachher abspielen.
   - **Schutz:** WAV laden, Secret eingeben (Feld vom Typ Passwort, wird nicht gespeichert), einbetten, prüfen. Ergebnis mit `bitAgreement` und Signaturstatus.

## Nicht tun

Keine Behauptungen wie „gerichtsfest“ oder „KI-sicher“. Keine Messwerte anzeigen, die nicht gerechnet wurden. Kein Secret speichern, vorbelegen oder loggen. Keine Sprachausgabe über fremde Dienste.

## Abnahme

- Tests aus `contracts/modules/audio.md` grün, mit dokumentierten Erwartungswerten.
- Wasserzeichen-Rundlauf im UI mit einer selbst erzeugten Datei, Ergebnis im Bericht.
- `audio.signet` zweimal mit gleichem Seed: byte-gleiche WAV (Hash im Bericht).
- `PRUEFUNG.md` vollständig.
