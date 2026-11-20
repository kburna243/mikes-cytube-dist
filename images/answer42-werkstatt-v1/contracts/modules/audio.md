# Modul `audio` (moduleVersion 0.1.0)

Klangmarke, Lautheit und Schutz, alles in reinem TypeScript auf `Float32Array`/`Uint8Array`. Keine Web-Audio-API im Modul (die App darf sie zum Abspielen nutzen).
Bezug: `examples/audio/noizy-protect/` (WAV-Codec, unsichtbares Wasserzeichen mit DCT/HMAC und Magic 0xFE41, hörbares Signet, Fingerprint). Regeln: `skills/creative-workflow/references/playbook-motion.md` (Lautheit −14 LUFS, True Peak ≤ −1 dBTP für Web).

## Operationen

| Name | Kind | Parameter | Ergebnis |
|---|---|---|---|
| `audio.signet` | Read | `brand: object`, `stil: "warm" \| "klar" \| "kraftvoll"`, `dauer?: number` (1–3 s), `seed?: number` | `outputs`: WAV (48 kHz, 16 bit, Base64). Synthese aus wenigen Tönen; Tonhöhen deterministisch aus `brand.id` + `seed`. `data`: Töne, Dauer, gemessene Lautheit. |
| `audio.measure` | Read | `wav: string` (Base64) | `data` = `{ sampleRate, channels, duration, integratedLufs, truePeakDbtp, samplePeakDbfs }`. Lautheit nach ITU-R BS.1770 (K-Gewichtung, Gating), True Peak mit 4-facher Überabtastung. |
| `audio.master` | Change | `wav: string`, `targetLufs?: number` (Standard −14), `ceilingDbtp?: number` (Standard −1) | Probelauf: gemessene Werte und geplante Verstärkung. Mit `apply`: angepasstes WAV + Messung danach. Nur Verstärkung und einfacher Limiter, kein „Mastering-KI“. |
| `audio.protect.embed` | Change | `wav: string`, `secret: string`, `ownerId: string`, `assetId: string` | unsichtbares Wasserzeichen nach Bezug. **Ohne `secret` → `Refused`.** Mit `apply`: WAV mit Wasserzeichen; `data` = Payload, SNR. |
| `audio.protect.verify` | Read | `wav: string`, `secret: string` | `data` = `{ found, signatureValid, ownerShortId, assetShortId, timestampIso, bitAgreement }` |
| `audio.voiceover` | Change | `text: string`, `stimme?: string` | `NotAvailable` in v1 („Sprachausgabe wird später angebunden“) |

## Regeln

- Lautheitswerte werden **gemessen**, nie geschätzt oder geschrieben, ohne gerechnet zu haben.
- Das Wasserzeichen ist so stark wie im Bezug beschrieben, nicht stärker. Keine Behauptung, es sei „gerichtsfest“ oder „KI-sicher“.
- Kein Secret im Code, keine Vorbelegung, kein Fallback.

## Tests (Pflicht)

- Sinus 1 kHz bei −20 dBFS: `integratedLufs` innerhalb ±0,5 LU des erwarteten Werts (rechne den Erwartungswert im Test nach BS.1770 nach und dokumentiere ihn).
- `audio.master` bringt ein Testsignal auf −14 ±0,5 LUFS, True Peak ≤ −1 dBTP.
- Wasserzeichen-Rundlauf: einbetten → prüfen → `signatureValid`, `bitAgreement ≥ 0.95`; falsches Secret → `signatureValid = false`.
- `audio.signet` ist bei gleichem `brand.id` + `seed` byte-gleich.
