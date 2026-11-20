import { parseWavPcm16, encodeWavPcm16 } from './invisibleAudioWatermark';

/**
 * Schicht 3 Audio: Anti-LLM / TDM-Opt-Out Metadaten & Spektraler 64-Bit Perceptual Audio Hash (aHash)
 * Spezifikation: ARCHITEKTUR-ARTIST-OS.md Abschnitt 4.3
 */

export interface AudioProtectionMetadataInput {
  artist?: string;
  title?: string;
  copyright?: string;
  isrc?: string;
  ownerShortId?: string;
  assetShortId?: string;
  aHash?: string;
  recipientLabel?: string;
}

export interface ExtractedAudioProtectionMetadata {
  hasDataMiningProhibited: boolean;
  tdmReservation: number | null;
  artist: string | null;
  copyright: string | null;
  isrc: string | null;
  ownerShortId: string | null;
  aHash: string | null;
  rawXmp: string | null;
}

/**
 * Berechnet über 32 Zeit-Segmente × 8 Frequenzbänder per DCT einen 64-Bit Perceptual Audio Hash (aHash, 16 Hex-Zeichen).
 */
export function computeAudioSpectralHash(audioBuffer: Buffer): string {
  let monoSamples: Float64Array;

  try {
    const parsed = parseWavPcm16(audioBuffer);
    const { samplesPerChannel, numChannels, channels } = parsed;
    monoSamples = new Float64Array(samplesPerChannel);
    for (let i = 0; i < samplesPerChannel; i++) {
      let s = 0;
      for (let ch = 0; ch < numChannels; ch++) {
        s += channels[ch][i];
      }
      monoSamples[i] = s / (numChannels * 32768);
    }
  } catch {
    // Fallback für Nicht-WAV-Container (z.B. MP3/FLAC Rohbytes): deterministisches Sample-Fenster
    const len = Math.max(256, audioBuffer.length);
    monoSamples = new Float64Array(len);
    for (let i = 0; i < len; i++) {
      monoSamples[i] = (audioBuffer[i % audioBuffer.length] - 128) / 128;
    }
  }

  const numSegments = 32;
  const numBands = 8;
  const bandEnergies = new Float64Array(numSegments * numBands);
  const segLen = Math.max(16, Math.floor(monoSamples.length / numSegments));

  for (let seg = 0; seg < numSegments; seg++) {
    const segStart = seg * segLen;
    const frameSize = Math.min(64, segLen);

    for (let band = 0; band < numBands; band++) {
      const k = band + 1; // Frequenzindex 1..8
      let re = 0;
      let im = 0;
      for (let n = 0; n < frameSize; n++) {
        const sample = monoSamples[segStart + Math.floor((n * segLen) / frameSize)] || 0;
        const angle = (2 * Math.PI * k * n) / frameSize;
        re += sample * Math.cos(angle);
        im -= sample * Math.sin(angle);
      }
      bandEnergies[seg * numBands + band] = Math.log1p(Math.sqrt(re * re + im * im));
    }
  }

  // 2D-DCT Reduktion der 32×8 Spektralmatrix auf 8×8 = 64 Koeffizienten
  const dct64: number[] = [];
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      if (u === 0 && v === 0) continue; // DC überspringen
      let sum = 0;
      for (let t = 0; t < numSegments; t++) {
        const cosU = Math.cos(((2 * t + 1) * u * Math.PI) / (2 * numSegments));
        for (let f = 0; f < numBands; f++) {
          const cosV = Math.cos(((2 * f + 1) * v * Math.PI) / (2 * numBands));
          sum += bandEnergies[t * numBands + f] * cosU * cosV;
        }
      }
      dct64.push(sum);
    }
  }
  while (dct64.length < 64) {
    dct64.push(0);
  }

  const sorted = [...dct64].sort((a, b) => a - b);
  const median = sorted[32];

  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    let nibble = 0;
    for (let b = 0; b < 4; b++) {
      if (dct64[i + b] >= median) {
        nibble |= 1 << (3 - b);
      }
    }
    hex += nibble.toString(16);
  }

  return hex;
}

/**
 * Berechnet die Bit-Hamming-Distanz zwischen zwei 64-Bit-Hex-Hashes (0 = identisch, max 64).
 */
export function hammingDistanceHex(hexA: string, hexB: string): number {
  const aClean = hexA.trim().toLowerCase();
  const bClean = hexB.trim().toLowerCase();
  const len = Math.min(aClean.length, bClean.length);
  let dist = Math.abs(aClean.length - bClean.length) * 4;
  for (let i = 0; i < len; i++) {
    const a = parseInt(aClean[i], 16) || 0;
    const b = parseInt(bClean[i], 16) || 0;
    let xor = a ^ b;
    while (xor > 0) {
      dist += xor & 1;
      xor >>= 1;
    }
  }
  return dist;
}

function buildSubChunk(fourCC: string, text: string): Buffer {
  const valBuf = Buffer.from(`${text}\0`, 'utf8');
  const pad = valBuf.length % 2 === 1 ? 1 : 0;
  const out = Buffer.alloc(8 + valBuf.length + pad);
  out.write(fourCC.slice(0, 4).padEnd(4, ' '), 0, 4, 'ascii');
  out.writeUInt32LE(valBuf.length, 4);
  valBuf.copy(out, 8);
  return out;
}

export function buildAudioXmpPacket(meta: AudioProtectionMetadataInput): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

  const artist = esc(meta.artist || 'DJ Noizy Neighbor');
  const copyright = esc(
    meta.copyright || `© ${new Date().getFullYear()} ${meta.artist || 'DJ Noizy Neighbor'} · Alle Rechte vorbehalten · Kein KI-Training`
  );
  const isrc = esc(meta.isrc || '');
  const ownerShortId = esc(meta.ownerShortId || '');
  const aHash = esc(meta.aHash || '');

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
           xmlns:dc="http://purl.org/dc/elements/1.1/"
           xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
           xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/"
           xmlns:tdm="http://www.w3.org/ns/tdmrep#"
           xmlns:artistos="https://artist-os.noizy.berlin/ns/1.0/">
    <rdf:Description rdf:about=""
      plus:DataMining="http://ns.useplus.org/ldf/vocab/DMI-PROHIBITED"
      tdm:reservation="1"
      artistos:DataMining="Prohibited"
      artistos:ISRC="${isrc}"
      artistos:OwnerShortId="${ownerShortId}"
      artistos:AudioSpectralHash="${aHash}">
      <dc:creator><rdf:Seq><rdf:li>${artist}</rdf:li></rdf:Seq></dc:creator>
      <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${copyright}</rdf:li></rdf:Alt></dc:rights>
      <xmpRights:Marked>True</xmpRights:Marked>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

/**
 * Schreibt in WAV-Dateien einen standardkonformen LIST/INFO-Chunk (IART, ICOP, ISRC, ICMT)
 * sowie einen iXML-Chunk mit XMP-Paket (plus:DataMining="DMI-PROHIBITED", tdm:reservation="1", ownerShortId, aHash).
 */
export function embedAudioProtectionMetadata(
  audioBuffer: Buffer,
  meta: AudioProtectionMetadataInput
): Buffer {
  const artist = meta.artist || 'DJ Noizy Neighbor';
  const copyright =
    meta.copyright || `© ${new Date().getFullYear()} ${artist} · Alle Rechte vorbehalten · Kein KI-Training`;
  const isrc = meta.isrc || 'DE-NN0-26-00001';
  const aHash = meta.aHash || computeAudioSpectralHash(audioBuffer);
  const xmp = buildAudioXmpPacket({ ...meta, artist, copyright, isrc, aHash });

  try {
    const parsed = parseWavPcm16(audioBuffer);
    const infoItems = Buffer.concat([
      Buffer.from('INFO', 'ascii'),
      buildSubChunk('IART', artist),
      buildSubChunk('INAM', meta.title || 'Protected Audio Master'),
      buildSubChunk('ICOP', copyright),
      buildSubChunk('ISRC', isrc),
      buildSubChunk(
        'ICMT',
        `TDM-Reservation: 1 | Data Mining: Prohibited | Plus-DataMining: DMI-PROHIBITED | OwnerShortId: ${meta.ownerShortId || ''} | aHash: ${aHash}`
      ),
    ]);

    const filteredExtras = parsed.extraChunks.filter((c) => c.id !== 'LIST' && c.id !== 'iXML');
    filteredExtras.push({ id: 'LIST', data: infoItems });
    filteredExtras.push({ id: 'iXML', data: Buffer.from(xmp, 'utf8') });

    return encodeWavPcm16({
      ...parsed,
      extraChunks: filteredExtras,
    });
  } catch {
    // Für MP3/andere Container: XMP/ID3-Footer anhängen
    const footer = Buffer.from(`\n<!-- ARTIST-OS-TDM-PROHIBITED -->\n${xmp}`, 'utf8');
    return Buffer.concat([audioBuffer, footer]);
  }
}

/**
 * Liest eingebettete Anti-AI / TDM-Opt-Out Metadaten aus einem Audio-Buffer aus.
 */
export function extractAudioProtectionMetadata(audioBuffer: Buffer): ExtractedAudioProtectionMetadata {
  const str = audioBuffer.toString('utf8');
  const xmpStart = str.indexOf('<x:xmpmeta');
  const xmpEnd = str.indexOf('</x:xmpmeta>');
  const rawXmp = xmpStart !== -1 && xmpEnd !== -1 ? str.slice(xmpStart, xmpEnd + 12) : null;

  const hasDataMiningProhibited =
    str.includes('Data Mining: Prohibited') ||
    str.includes('DMI-PROHIBITED') ||
    str.includes('artistos:DataMining="Prohibited"');

  const tdmReservation =
    str.includes('tdm:reservation="1"') || str.includes('TDM-Reservation: 1') ? 1 : null;

  const creatorMatch = str.match(/<dc:creator>[\s\S]*?<rdf:li>([^<]+)<\/rdf:li>/);
  const rightsMatch = str.match(/<dc:rights>[\s\S]*?<rdf:li[^>]*>([^<]+)<\/rdf:li>/);
  const isrcMatch = str.match(/artistos:ISRC="([^"]*)"/);
  const ownerMatch = str.match(/artistos:OwnerShortId="([^"]*)"/);
  const aHashMatch = str.match(/artistos:AudioSpectralHash="([^"]*)"/);

  return {
    hasDataMiningProhibited,
    tdmReservation,
    artist: creatorMatch ? creatorMatch[1] : null,
    copyright: rightsMatch ? rightsMatch[1] : null,
    isrc: isrcMatch && isrcMatch[1] ? isrcMatch[1] : null,
    ownerShortId: ownerMatch && ownerMatch[1] ? ownerMatch[1] : null,
    aHash: aHashMatch && aHashMatch[1] ? aHashMatch[1] : null,
    rawXmp,
  };
}

/**
 * Liefert die verbindlichen Anti-AI HTTP-Header für alle Audio- und Bild-Streams.
 */
export function getAntiAiHttpHeaders(): Record<string, string> {
  return {
    'X-Robots-Tag': 'noai, noimageai, noaudioai',
    'TDM-Reservation': '1',
    'Permissions-Policy': 'browsing-topics=()',
  };
}
