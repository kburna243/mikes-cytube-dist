import crypto from 'crypto';
import sharp from 'sharp';
import { hammingDistanceHex } from './audioMetadata';

/**
 * Bild-Schutz-Pipeline (Portiert aus comicfeder-reference/lib/protect/)
 * - 8x8-DCT Luminanz-Wasserzeichen (embedInvisibleWatermark, extractInvisibleWatermark)
 * - 64-Bit DCT Perceptual Hash (computePHash)
 * - IPTC/XMP Schutz-Metadaten ("Data Mining: Prohibited", embedPngProtectionMetadata)
 */

const CANONICAL_SIZE = 256;
const BLOCK_SIZE = 8;
const BLOCKS_PER_SIDE = CANONICAL_SIZE / BLOCK_SIZE; // 32
const TOTAL_BLOCKS = BLOCKS_PER_SIDE * BLOCKS_PER_SIDE; // 1024
const PAYLOAD_BYTES = 22;
const PAYLOAD_BITS = PAYLOAD_BYTES * 8; // 176 Bits
const REDUNDANCY = 5;
const MAGIC_IMAGE_HEADER = 0xfe44;

export interface ImageWatermarkPayloadInput {
  ownerId: string;
  assetId: string;
  timestampSec?: number;
  secret?: string;
}

export interface ImageWatermarkVerificationResult {
  found: boolean;
  signatureValid: boolean;
  ownerShortId: string | null;
  assetShortId: string | null;
  timestampSec: number | null;
  timestampIso: string | null;
  bitAgreement: number;
}

export interface ArtworkMetadataInput {
  creator: string;
  copyright: string;
  dataMining?: 'Prohibited';
  pHash?: string;
  assetId?: string;
}

export function getImageWatermarkSecret(explicitSecret?: string): string {
  const s = (explicitSecret || process.env.WATERMARK_SECRET || process.env.SESSION_SECRET || '').trim();
  if (!s) {
    // Werkstatt-Regel: fail-closed. Ohne Secret kein Wasserzeichen (der fruehere oeffentliche Fallback ist entfernt).
    throw new Error('WATERMARK_SECRET fehlt');
  }
  return s;
}

export function toShortHexId(id: string): string {
  const hexOnly = id.replace(/[^0-9a-fA-F]/g, '').toLowerCase();
  if (hexOnly.length >= 8) {
    return hexOnly.slice(0, 8);
  }
  return crypto.createHash('sha256').update(id).digest('hex').slice(0, 8);
}

export function buildSignedImagePayloadBytes(input: ImageWatermarkPayloadInput): {
  bytes: Buffer;
  ownerShortId: string;
  assetShortId: string;
  timestampSec: number;
} {
  const secret = getImageWatermarkSecret(input.secret);
  const ownerShortId = toShortHexId(input.ownerId);
  const assetShortId = toShortHexId(input.assetId);
  const timestampSec = input.timestampSec ?? Math.floor(Date.now() / 1000);

  const buf = Buffer.alloc(PAYLOAD_BYTES);
  buf.writeUInt16BE(MAGIC_IMAGE_HEADER, 0);
  Buffer.from(ownerShortId, 'hex').copy(buf, 2);
  Buffer.from(assetShortId, 'hex').copy(buf, 6);
  buf.writeUInt32BE(timestampSec >>> 0, 10);

  const hmac = crypto.createHmac('sha256', secret).update(buf.subarray(0, 14)).digest();
  hmac.subarray(0, 8).copy(buf, 14);

  return { bytes: buf, ownerShortId, assetShortId, timestampSec };
}

function getBlockPermutation(secret: string): number[] {
  const indices = Array.from({ length: TOTAL_BLOCKS }, (_, i) => i);
  let seedBuf = crypto.createHash('sha256').update(`perm:${secret}`).digest();
  let offset = 0;

  for (let i = TOTAL_BLOCKS - 1; i > 0; i--) {
    if (offset + 4 > seedBuf.length) {
      seedBuf = crypto.createHash('sha256').update(seedBuf).digest();
      offset = 0;
    }
    const rand = seedBuf.readUInt32BE(offset);
    offset += 4;
    const j = rand % (i + 1);
    const tmp = indices[i];
    indices[i] = indices[j];
    indices[j] = tmp;
  }

  return indices;
}

const COS_TABLE: number[][] = Array.from({ length: 8 }, (_, u) =>
  Array.from({ length: 8 }, (_, x) => Math.cos(((2 * x + 1) * u * Math.PI) / 16))
);
const ALPHA = (u: number) => (u === 0 ? Math.SQRT1_2 : 1.0);

function dct8x8(block: Float64Array): Float64Array {
  const out = new Float64Array(64);
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      let sum = 0;
      for (let x = 0; x < 8; x++) {
        const cosUX = COS_TABLE[u][x];
        const rowOff = x * 8;
        for (let y = 0; y < 8; y++) {
          sum += block[rowOff + y] * cosUX * COS_TABLE[v][y];
        }
      }
      out[u * 8 + v] = 0.25 * ALPHA(u) * ALPHA(v) * sum;
    }
  }
  return out;
}

function idct8x8(coeff: Float64Array): Float64Array {
  const out = new Float64Array(64);
  for (let x = 0; x < 8; x++) {
    for (let y = 0; y < 8; y++) {
      let sum = 0;
      for (let u = 0; u < 8; u++) {
        const aU = ALPHA(u) * COS_TABLE[u][x];
        const rowOff = u * 8;
        for (let v = 0; v < 8; v++) {
          sum += aU * ALPHA(v) * coeff[rowOff + v] * COS_TABLE[v][y];
        }
      }
      out[x * 8 + y] = 0.25 * sum;
    }
  }
  return out;
}

function computeCanonicalLuminance(rgba: Buffer, width: number, height: number): Float64Array {
  const grid = new Float64Array(CANONICAL_SIZE * CANONICAL_SIZE);
  for (let cy = 0; cy < CANONICAL_SIZE; cy++) {
    const y0 = Math.floor((cy * height) / CANONICAL_SIZE);
    const y1 = Math.max(y0 + 1, Math.floor(((cy + 1) * height) / CANONICAL_SIZE));
    for (let cx = 0; cx < CANONICAL_SIZE; cx++) {
      const x0 = Math.floor((cx * width) / CANONICAL_SIZE);
      const x1 = Math.max(x0 + 1, Math.floor(((cx + 1) * width) / CANONICAL_SIZE));
      let sumY = 0;
      let count = 0;
      for (let py = y0; py < y1 && py < height; py++) {
        for (let px = x0; px < x1 && px < width; px++) {
          const idx = (py * width + px) * 4;
          sumY += 0.299 * rgba[idx] + 0.587 * rgba[idx + 1] + 0.114 * rgba[idx + 2];
          count++;
        }
      }
      grid[cy * CANONICAL_SIZE + cx] = count > 0 ? sumY / count : 128;
    }
  }
  return grid;
}

export async function embedInvisibleWatermark(
  imageBuffer: Buffer,
  payloadInput: ImageWatermarkPayloadInput
): Promise<{
  buffer: Buffer;
  ownerShortId: string;
  assetShortId: string;
  timestampSec: number;
  payloadHex: string;
}> {
  const secret = getImageWatermarkSecret(payloadInput.secret);
  const { bytes: payloadBytes, ownerShortId, assetShortId, timestampSec } = buildSignedImagePayloadBytes({
    ...payloadInput,
    secret,
  });

  const bits: number[] = [];
  for (let i = 0; i < payloadBytes.length; i++) {
    const byte = payloadBytes[i];
    for (let b = 7; b >= 0; b--) {
      bits.push((byte >> b) & 1);
    }
  }

  const { data: rawRgba, info } = await sharp(imageBuffer)
    .toColorspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const width = info.width;
  const height = info.height;
  const origGrid = computeCanonicalLuminance(rawRgba, width, height);
  const modGrid = new Float64Array(origGrid);
  const perm = getBlockPermutation(secret);
  const delta = 52;

  for (let bitIdx = 0; bitIdx < PAYLOAD_BITS; bitIdx++) {
    const bit = bits[bitIdx];
    for (let r = 0; r < REDUNDANCY; r++) {
      const slot = bitIdx * REDUNDANCY + r;
      const blockIndex = perm[slot];
      const bx = (blockIndex % BLOCKS_PER_SIDE) * BLOCK_SIZE;
      const by = Math.floor(blockIndex / BLOCKS_PER_SIDE) * BLOCK_SIZE;

      const block = new Float64Array(64);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          block[y * 8 + x] = origGrid[(by + y) * CANONICAL_SIZE + (bx + x)] - 128;
        }
      }

      const coeff = dct8x8(block);
      if (coeff[0] > 820) coeff[0] = 820;
      if (coeff[0] < -820) coeff[0] = -820;

      const c10 = coeff[1 * 8 + 0];
      const c01 = coeff[0 * 8 + 1];
      const avg1 = (c10 + c01) * 0.5;
      const c20 = coeff[2 * 8 + 0];
      const c02 = coeff[0 * 8 + 2];
      const avg2 = (c20 + c02) * 0.5;

      if (bit === 1) {
        if (c10 - c01 < delta) {
          coeff[1 * 8 + 0] = avg1 + delta * 0.5;
          coeff[0 * 8 + 1] = avg1 - delta * 0.5;
        }
        if (c20 - c02 < delta * 0.6) {
          coeff[2 * 8 + 0] = avg2 + delta * 0.3;
          coeff[0 * 8 + 2] = avg2 - delta * 0.3;
        }
      } else {
        if (c01 - c10 < delta) {
          coeff[1 * 8 + 0] = avg1 - delta * 0.5;
          coeff[0 * 8 + 1] = avg1 + delta * 0.5;
        }
        if (c02 - c20 < delta * 0.6) {
          coeff[2 * 8 + 0] = avg2 - delta * 0.3;
          coeff[0 * 8 + 2] = avg2 + delta * 0.3;
        }
      }

      const spatial = idct8x8(coeff);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          modGrid[(by + y) * CANONICAL_SIZE + (bx + x)] = spatial[y * 8 + x] + 128;
        }
      }
    }
  }

  const outRgba = Buffer.from(rawRgba);
  for (let py = 0; py < height; py++) {
    const cy = Math.min(CANONICAL_SIZE - 1, Math.floor((py * CANONICAL_SIZE) / height));
    for (let px = 0; px < width; px++) {
      const cx = Math.min(CANONICAL_SIZE - 1, Math.floor((px * CANONICAL_SIZE) / width));
      const cIdx = cy * CANONICAL_SIZE + cx;
      const dY = modGrid[cIdx] - origGrid[cIdx];

      const idx = (py * width + px) * 4;
      const r = outRgba[idx];
      const g = outRgba[idx + 1];
      const b = outRgba[idx + 2];
      const curY = 0.299 * r + 0.587 * g + 0.114 * b;

      let shift = dY;
      if (curY + shift > 254) shift = 254 - curY;
      if (curY + shift < 1) shift = 1 - curY;

      outRgba[idx] = Math.max(0, Math.min(255, Math.round(r + shift)));
      outRgba[idx + 1] = Math.max(0, Math.min(255, Math.round(g + shift)));
      outRgba[idx + 2] = Math.max(0, Math.min(255, Math.round(b + shift)));
    }
  }

  const outPng = await sharp(outRgba, { raw: { width, height, channels: 4 } })
    .png({ compressionLevel: 6 })
    .toBuffer();

  return {
    buffer: outPng,
    ownerShortId,
    assetShortId,
    timestampSec,
    payloadHex: payloadBytes.toString('hex'),
  };
}

export async function extractInvisibleWatermark(
  imageBuffer: Buffer,
  explicitSecret?: string
): Promise<ImageWatermarkVerificationResult> {
  const secret = getImageWatermarkSecret(explicitSecret);
  const { data: rawRgba, info } = await sharp(imageBuffer)
    .toColorspace('srgb')
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });

  const grid = computeCanonicalLuminance(rawRgba, info.width, info.height);
  const perm = getBlockPermutation(secret);
  const recoveredBits: number[] = [];
  let unanimousOrStrongVotes = 0;

  for (let bitIdx = 0; bitIdx < PAYLOAD_BITS; bitIdx++) {
    let votesForOne = 0;
    for (let r = 0; r < REDUNDANCY; r++) {
      const slot = bitIdx * REDUNDANCY + r;
      const blockIndex = perm[slot];
      const bx = (blockIndex % BLOCKS_PER_SIDE) * BLOCK_SIZE;
      const by = Math.floor(blockIndex / BLOCKS_PER_SIDE) * BLOCK_SIZE;

      const block = new Float64Array(64);
      for (let y = 0; y < 8; y++) {
        for (let x = 0; x < 8; x++) {
          block[y * 8 + x] = grid[(by + y) * CANONICAL_SIZE + (bx + x)] - 128;
        }
      }

      const coeff = dct8x8(block);
      const diff1 = coeff[1 * 8 + 0] - coeff[0 * 8 + 1];
      const diff2 = coeff[2 * 8 + 0] - coeff[0 * 8 + 2];
      if (diff1 + 0.5 * diff2 >= 0) {
        votesForOne++;
      }
    }

    const bit = votesForOne >= 3 ? 1 : 0;
    recoveredBits.push(bit);
    const winningVotes = bit === 1 ? votesForOne : REDUNDANCY - votesForOne;
    unanimousOrStrongVotes += winningVotes / REDUNDANCY;
  }

  const outBytes = Buffer.alloc(PAYLOAD_BYTES);
  for (let i = 0; i < PAYLOAD_BYTES; i++) {
    let byte = 0;
    for (let b = 0; b < 8; b++) {
      byte = (byte << 1) | recoveredBits[i * 8 + b];
    }
    outBytes[i] = byte;
  }

  const magic = outBytes.readUInt16BE(0);
  const bitAgreement = Number((unanimousOrStrongVotes / PAYLOAD_BITS).toFixed(3));
  if (magic !== MAGIC_IMAGE_HEADER) {
    return {
      found: false,
      signatureValid: false,
      ownerShortId: null,
      assetShortId: null,
      timestampSec: null,
      timestampIso: null,
      bitAgreement,
    };
  }

  const ownerShortId = outBytes.subarray(2, 6).toString('hex');
  const assetShortId = outBytes.subarray(6, 10).toString('hex');
  const timestampSec = outBytes.readUInt32BE(10);
  const extractedHmac = outBytes.subarray(14, 22);
  const expectedHmac = crypto
    .createHmac('sha256', secret)
    .update(outBytes.subarray(0, 14))
    .digest()
    .subarray(0, 8);

  return {
    found: true,
    signatureValid: crypto.timingSafeEqual(extractedHmac, expectedHmac),
    ownerShortId,
    assetShortId,
    timestampSec,
    timestampIso: new Date(timestampSec * 1000).toISOString(),
    bitAgreement,
  };
}

export async function computePHash(imageBuffer: Buffer): Promise<string> {
  const size = 32;
  const { data } = await sharp(imageBuffer)
    .grayscale()
    .resize(size, size, { fit: 'fill' })
    .raw()
    .toBuffer({ resolveWithObject: true });

  const coeffs: number[] = [];
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      if (u === 0 && v === 0) continue;
      let sum = 0;
      for (let x = 0; x < size; x++) {
        const cosU = Math.cos(((2 * x + 1) * u * Math.PI) / (2 * size));
        for (let y = 0; y < size; y++) {
          const cosV = Math.cos(((2 * y + 1) * v * Math.PI) / (2 * size));
          sum += data[x * size + y] * cosU * cosV;
        }
      }
      coeffs.push(sum);
    }
  }
  while (coeffs.length < 64) coeffs.push(0);

  const sorted = [...coeffs].sort((a, b) => a - b);
  const median = sorted[32];

  let hex = '';
  for (let i = 0; i < 64; i += 4) {
    let nibble = 0;
    for (let b = 0; b < 4; b++) {
      if (coeffs[i + b] >= median) {
        nibble |= 1 << (3 - b);
      }
    }
    hex += nibble.toString(16);
  }
  return hex;
}

export function buildImageXmpPacket(meta: ArtworkMetadataInput): string {
  const esc = (s: string) =>
    s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const creator = esc(meta.creator || 'DJ Noizy Neighbor');
  const copyright = esc(meta.copyright || `© ${new Date().getFullYear()} ${meta.creator || 'DJ Noizy Neighbor'}`);
  const pHash = esc(meta.pHash || '');

  return `<?xpacket begin="\uFEFF" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
  <rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#"
           xmlns:dc="http://purl.org/dc/elements/1.1/"
           xmlns:xmpRights="http://ns.adobe.com/xap/1.0/rights/"
           xmlns:plus="http://ns.useplus.org/ldf/xmp/1.0/"
           xmlns:iptcExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"
           xmlns:artistos="https://artist-os.noizy.berlin/ns/1.0/">
    <rdf:Description rdf:about="">
      <dc:creator><rdf:Seq><rdf:li>${creator}</rdf:li></rdf:Seq></dc:creator>
      <dc:rights><rdf:Alt><rdf:li xml:lang="x-default">${copyright}</rdf:li></rdf:Alt></dc:rights>
      <xmpRights:Marked>True</xmpRights:Marked>
      <plus:DataMining>http://ns.useplus.org/ldf/vocab/DMI-PROHIBITED</plus:DataMining>
      <iptcExt:DataMining>Prohibited</iptcExt:DataMining>
      <artistos:DataMining>Data Mining: Prohibited</artistos:DataMining>
      <artistos:pHash>${pHash}</artistos:pHash>
    </rdf:Description>
  </rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>`;
}

const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function createPngChunk(type: string, data: Buffer): Buffer {
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcInput = Buffer.concat([typeBuf, data]);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(crcInput), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

export function embedPngProtectionMetadata(pngBuffer: Buffer, meta: ArtworkMetadataInput): Buffer {
  if (pngBuffer.length < 16 || pngBuffer[0] !== 0x89 || pngBuffer[1] !== 0x50) {
    return pngBuffer;
  }
  const xmp = buildImageXmpPacket(meta);
  const itxtHeader = Buffer.concat([Buffer.from('XML:com.adobe.xmp', 'latin1'), Buffer.from([0, 0, 0, 0, 0])]);
  const itxtChunk = createPngChunk('iTXt', Buffer.concat([itxtHeader, Buffer.from(xmp, 'utf8')]));

  const iendOffset = pngBuffer.lastIndexOf(Buffer.from('IEND', 'ascii'));
  if (iendOffset < 8) return pngBuffer;
  const splitPos = iendOffset - 4;

  return Buffer.concat([pngBuffer.subarray(0, splitPos), itxtChunk, pngBuffer.subarray(splitPos)]);
}

export function extractImageProtectionMetadata(buffer: Buffer) {
  const str = buffer.toString('utf8');
  return {
    hasDataMiningProhibited:
      str.includes('Data Mining: Prohibited') ||
      str.includes('DMI-PROHIBITED') ||
      str.includes('<iptcExt:DataMining>Prohibited</iptcExt:DataMining>'),
  };
}

export { hammingDistanceHex };
