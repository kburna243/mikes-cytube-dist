import { parseWavPcm16, encodeWavPcm16 } from './invisibleAudioWatermark';

/**
 * Schicht 2 Audio: Hörbares Producer-Tagging & Preview-Generator
 * Spezifikation: ARCHITEKTUR-ARTIST-OS.md Abschnitt 4.2
 *
 * - Mischt im Pure-TS-PCM-Pfad ein periodisches akustisches Producer-Signet
 *   (Noizy Vinyl-Chord + Analog-Crackle-Signet) alle `intervalSec` Sekunden bei `-14 dB` relativ zum Hauptsignal ein.
 * - Optionales Kürzen auf `maxDurationSec` mit sanftem 2-Sekunden-Fade-Out am Ende.
 * - Originaldateien im Vault werden niemals verändert!
 */

export interface AudibleWatermarkOptions {
  enabled?: boolean;
  intervalSec?: number;
  levelDb?: number; // Standard: -14 dB
  maxDurationSec?: number;
  fadeOutSec?: number;
}

export interface AudibleWatermarkResult {
  buffer: Buffer;
  tagInjectionsCount: number;
  durationSec: number;
}

export function applyAudibleWatermarkAndPreview(
  wavBuffer: Buffer,
  options: AudibleWatermarkOptions = {}
): AudibleWatermarkResult {
  const enabled = options.enabled ?? true;
  const intervalSec = Math.max(3, options.intervalSec ?? 20);
  const levelDb = options.levelDb ?? -14;
  const fadeOutSec = Math.max(0.5, options.fadeOutSec ?? 2.0);

  const parsed = parseWavPcm16(wavBuffer);
  const { sampleRate, numChannels } = parsed;

  let targetSamples = parsed.samplesPerChannel;
  if (options.maxDurationSec && options.maxDurationSec > 0) {
    targetSamples = Math.min(targetSamples, Math.floor(options.maxDurationSec * sampleRate));
  }

  const outChannels: Int16Array[] = Array.from({ length: numChannels }, (_, ch) =>
    parsed.channels[ch].subarray(0, targetSamples).slice()
  );

  let tagInjectionsCount = 0;

  if (enabled) {
    // Linearer Faktor für -14 dB (~0.1995)
    const gain = Math.pow(10, levelDb / 20);
    const signetDurationSamples = Math.floor(0.42 * sampleRate); // 420 ms Producer-Chord-Signet
    const intervalSamples = Math.floor(intervalSec * sampleRate);
    // Erstes Signet bei 1.5s (oder 25% bei sehr kurzen Test-Clips), danach alle intervalSec
    const firstOffset = Math.min(
      Math.floor(1.5 * sampleRate),
      Math.max(0, Math.floor(targetSamples * 0.25))
    );

    for (let start = firstOffset; start + 64 < targetSamples; start += intervalSamples) {
      tagInjectionsCount++;
      const end = Math.min(targetSamples, start + signetDurationSamples);
      const len = end - start;

      for (let i = 0; i < len; i++) {
        const t = i / sampleRate;
        // Sanfte Hüllkurve (Attack / Decay)
        const env = Math.sin((Math.PI * i) / len);
        // Charakteristischer F-Minor9 Vinyl-Producer-Signet-Akkord (F4, Ab4, C5, G5)
        const chord =
          0.35 * Math.sin(2 * Math.PI * 349.23 * t) +
          0.28 * Math.sin(2 * Math.PI * 415.3 * t) +
          0.22 * Math.sin(2 * Math.PI * 523.25 * t) +
          0.15 * Math.sin(2 * Math.PI * 783.99 * t);

        const tagSample = chord * 18000 * gain * env;

        for (let ch = 0; ch < numChannels; ch++) {
          const mixed = outChannels[ch][start + i] + tagSample;
          outChannels[ch][start + i] = Math.max(-32760, Math.min(32760, Math.round(mixed)));
        }
      }
    }
  }

  // Sanftes Fade-Out am Ende, wenn maxDurationSec gesetzt ist
  if (options.maxDurationSec && targetSamples > sampleRate) {
    const fadeSamples = Math.min(Math.floor(fadeOutSec * sampleRate), Math.floor(targetSamples * 0.25));
    const fadeStart = targetSamples - fadeSamples;
    for (let i = 0; i < fadeSamples; i++) {
      const factor = 1 - i / fadeSamples;
      for (let ch = 0; ch < numChannels; ch++) {
        outChannels[ch][fadeStart + i] = Math.round(outChannels[ch][fadeStart + i] * factor);
      }
    }
  }

  const encoded = encodeWavPcm16({
    ...parsed,
    samplesPerChannel: targetSamples,
    channels: outChannels,
  });

  return {
    buffer: encoded,
    tagInjectionsCount,
    durationSec: Number((targetSamples / sampleRate).toFixed(2)),
  };
}
