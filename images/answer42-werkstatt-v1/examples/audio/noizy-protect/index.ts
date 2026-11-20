import crypto from 'crypto';
import { db } from '../../db/index';
import {
  audioExportFingerprints,
  exportFingerprints,
  tracks,
  vaultShares,
} from '../../db/schema';
import { eq } from 'drizzle-orm';
import {
  embedInvisibleAudioWatermark,
  extractInvisibleAudioWatermark,
  generateSyntheticFunkGrooveWav,
  toShortHexId,
} from './invisibleAudioWatermark';
import { applyAudibleWatermarkAndPreview } from './audibleWatermark';
import {
  computeAudioSpectralHash,
  embedAudioProtectionMetadata,
  extractAudioProtectionMetadata,
  hammingDistanceHex,
  getAntiAiHttpHeaders,
} from './audioMetadata';
import {
  embedInvisibleWatermark,
  extractInvisibleWatermark,
  computePHash,
  embedPngProtectionMetadata,
  extractImageProtectionMetadata,
} from './imageProtect';
import {
  protectAudioWithScrambler,
  isAudioScramblerConfigured,
  AudioScramblerUnavailableError,
} from './audioScrambler';

export interface ApplyAudioProtectionInput {
  ownerId: string;
  trackId: string;
  versionId?: string;
  shareId?: string;
  recipientContactId?: string;
  recipientLabel?: string;
  artist?: string;
  title?: string;
  isrc?: string;
  wavBuffer: Buffer;
  applyAudibleTag?: boolean;
  audibleIntervalSec?: number;
  maxDurationSec?: number;
  secret?: string;
}

export interface ApplyAudioProtectionOutput {
  buffer: Buffer;
  ownerShortId: string;
  assetShortId: string;
  timestampSec: number;
  payloadHex: string;
  snrDb: number;
  spectralHash: string;
  sha256: string;
  audibleTagApplied: boolean;
  tdmOptOutApplied: boolean;
  fingerprintId: string | null;
}

/**
 * Führt die verbindliche 4-Schichten-Audio-Schutzpipeline aus:
 * 1. Unsichtbares 1D-DCT Spread-Spectrum Wasserzeichen (22-Byte HMAC-SHA256 Payload)
 * 2. Hörbares Producer-Tagging & Preview-Policy (falls aktiviert)
 * 3. Spektraler 64-Bit Hash (aHash) + TDM-Opt-Out Metadaten ("Data Mining: Prohibited")
 * 4. Protokollierung in `audio_export_fingerprints` (inkl. Empfänger & Share-Link)
 */
export async function applyAudioProtectionPipeline(
  input: ApplyAudioProtectionInput
): Promise<ApplyAudioProtectionOutput> {
  // 1. Unsichtbares Wasserzeichen im Frequenzraum einbetten
  const watermarked = embedInvisibleAudioWatermark(input.wavBuffer, {
    ownerId: input.ownerId,
    assetId: input.trackId,
    secret: input.secret,
  });

  // 2. Optional hörbares Producer-Tag & Preview-Kürzung anwenden
  let currentBuffer = watermarked.buffer;
  const applyAudible = input.applyAudibleTag ?? true;
  if (applyAudible || input.maxDurationSec) {
    const audibleRes = applyAudibleWatermarkAndPreview(currentBuffer, {
      enabled: applyAudible,
      intervalSec: input.audibleIntervalSec ?? 20,
      levelDb: -14,
      maxDurationSec: input.maxDurationSec,
    });
    currentBuffer = audibleRes.buffer;
  }

  // 3. Spektralen 64-Bit Hash (aHash) berechnen & TDM-Opt-Out Metadaten einbetten
  const spectralHash = computeAudioSpectralHash(currentBuffer);
  const withMetadata = embedAudioProtectionMetadata(currentBuffer, {
    artist: input.artist || 'DJ Noizy Neighbor',
    title: input.title || 'Protected Vault Track',
    isrc: input.isrc || 'DE-NN0-26-00001',
    ownerShortId: watermarked.ownerShortId,
    assetShortId: watermarked.assetShortId,
    aHash: spectralHash,
    recipientLabel: input.recipientLabel || '',
  });

  const sha256 = crypto.createHash('sha256').update(withMetadata).digest('hex');

  // 4. In Datenbank protokollieren (mit Owner-Isolation)
  let fingerprintId: string | null = null;
  if (process.env.SQL_HOST) {
    try {
      const [inserted] = await db
        .insert(audioExportFingerprints)
        .values({
          ownerId: input.ownerId,
          trackId: input.trackId,
          versionId: input.versionId || null,
          shareId: input.shareId || null,
          recipientContactId: input.recipientContactId || null,
          recipientLabel: input.recipientLabel || 'Direkter Studio-Export',
          format: 'wav',
          spectralHash,
          sha256,
          ownerShortId: watermarked.ownerShortId,
          assetShortId: watermarked.assetShortId,
          watermarkPayload: watermarked.payloadHex,
          snrDb: watermarked.snrDb,
          audibleTagApplied: applyAudible,
          tdmOptOutApplied: true,
          metadataJson: JSON.stringify({
            title: input.title,
            artist: input.artist || 'DJ Noizy Neighbor',
            isrc: input.isrc,
            timestampSec: watermarked.timestampSec,
          }),
        })
        .returning();
      if (inserted) fingerprintId = inserted.id;
    } catch {
      // Falls ohne DB im Unit-Test aufgerufen
    }
  }

  return {
    buffer: withMetadata,
    ownerShortId: watermarked.ownerShortId,
    assetShortId: watermarked.assetShortId,
    timestampSec: watermarked.timestampSec,
    payloadHex: watermarked.payloadHex,
    snrDb: watermarked.snrDb,
    spectralHash,
    sha256,
    audibleTagApplied: applyAudible,
    tdmOptOutApplied: true,
    fingerprintId,
  };
}

/**
 * Forensische Prüfung („Ist das mein Track?“):
 * Prüft unsichtbares 1D-DCT Wasserzeichen, HMAC-Signatur, TDM-Opt-Out-Metadaten
 * und gleicht den spektralen aHash gegen `audio_export_fingerprints` ab,
 * inklusive Rückverfolgung, über welchen `vaultShare`-Link und an welchen Empfänger die Datei ging!
 */
export async function verifyWatermarkedAudioForOwner(
  ownerId: string,
  audioBuffer: Buffer,
  explicitSecret?: string
) {
  const wm = extractInvisibleAudioWatermark(audioBuffer, explicitSecret);
  const meta = extractAudioProtectionMetadata(audioBuffer);
  const uploadedAHash = computeAudioSpectralHash(audioBuffer);
  const expectedOwnerShortId = toShortHexId(ownerId);

  let matchedTrack: { id: string; title: string; artist: string; isrc: string } | null = null;
  let nearestFingerprint: {
    distance: number;
    id: string;
    recipientLabel: string;
    shareTitle: string | null;
    shareToken: string | null;
    createdAt: string;
  } | null = null;

  if (process.env.SQL_HOST) {
    try {
      const ownerTracks = await db.select().from(tracks).where(eq(tracks.ownerId, ownerId));
      if (wm.assetShortId) {
        const found = ownerTracks.find((t) => toShortHexId(t.id) === wm.assetShortId);
        if (found) {
          matchedTrack = {
            id: found.id,
            title: found.title,
            artist: found.artist,
            isrc: found.isrc,
          };
        }
      }

      const fingerprints = await db
        .select()
        .from(audioExportFingerprints)
        .where(eq(audioExportFingerprints.ownerId, ownerId));

      const shares = await db.select().from(vaultShares).where(eq(vaultShares.ownerId, ownerId));
      const shareMap = new Map(shares.map((s) => [s.id, s]));

      let bestDist = 999;
      for (const fp of fingerprints) {
        const dist = hammingDistanceHex(uploadedAHash, fp.spectralHash);
        const exactPayloadMatch = wm.found && fp.assetShortId === wm.assetShortId;
        const effectiveDist = exactPayloadMatch ? Math.min(dist, 2) : dist;
        if (effectiveDist < bestDist) {
          bestDist = effectiveDist;
          const share = fp.shareId ? shareMap.get(fp.shareId) : undefined;
          nearestFingerprint = {
            distance: dist,
            id: fp.id,
            recipientLabel: fp.recipientLabel || (share ? share.recipientName || share.title : 'Studio-Export'),
            shareTitle: share?.title || null,
            shareToken: share?.token || null,
            createdAt: fp.createdAt.toISOString(),
          };
        }
      }
    } catch {
      // DB optional in isolierten Unit-Tests
    }
  }

  return {
    watermark: {
      ...wm,
      belongsToOwner: wm.found && wm.signatureValid && wm.ownerShortId === expectedOwnerShortId,
    },
    metadata: meta,
    uploadedSpectralHash: uploadedAHash,
    matchedTrack,
    nearestFingerprint,
  };
}

/**
 * Forensische Bild-Prüfung („Ist das mein Bild?“):
 */
export async function verifyWatermarkedImageForOwner(
  ownerId: string,
  imageBuffer: Buffer,
  explicitSecret?: string
) {
  const wm = await extractInvisibleWatermark(imageBuffer, explicitSecret);
  const meta = extractImageProtectionMetadata(imageBuffer);
  const uploadedPHash = await computePHash(imageBuffer);
  const expectedOwnerShortId = toShortHexId(ownerId);

  let nearestFingerprint: {
    distance: number;
    id: string;
    recipientInfo: string;
    createdAt: string;
  } | null = null;

  if (process.env.SQL_HOST) {
    try {
      const fingerprints = await db
        .select()
        .from(exportFingerprints)
        .where(eq(exportFingerprints.ownerId, ownerId));

      let bestDist = 999;
      for (const fp of fingerprints) {
        const dist = hammingDistanceHex(uploadedPHash, fp.pHash);
        if (dist < bestDist) {
          bestDist = dist;
          nearestFingerprint = {
            distance: dist,
            id: fp.id,
            recipientInfo: fp.recipientInfo || 'Marken-Werkstatt Export',
            createdAt: fp.createdAt.toISOString(),
          };
        }
      }
    } catch {
      // DB optional
    }
  }

  return {
    watermark: {
      ...wm,
      belongsToOwner: wm.found && wm.signatureValid && wm.ownerShortId === expectedOwnerShortId,
    },
    metadata: meta,
    uploadedPHash,
    nearestFingerprint,
  };
}

export {
  embedInvisibleAudioWatermark,
  extractInvisibleAudioWatermark,
  generateSyntheticFunkGrooveWav,
  toShortHexId,
  applyAudibleWatermarkAndPreview,
  computeAudioSpectralHash,
  embedAudioProtectionMetadata,
  extractAudioProtectionMetadata,
  hammingDistanceHex,
  getAntiAiHttpHeaders,
  embedInvisibleWatermark,
  extractInvisibleWatermark,
  computePHash,
  embedPngProtectionMetadata,
  extractImageProtectionMetadata,
  protectAudioWithScrambler,
  isAudioScramblerConfigured,
  AudioScramblerUnavailableError,
};
