import { createHash, createHmac } from 'node:crypto';

export const GENESIS_PREV_HASH = '0000000000000000000000000000000000000000000000000000000000000000';

/**
 * Serializes an object canonically with alphabetically sorted keys
 * to ensure deterministic SHA-256 hashes regardless of JSON key insertion order.
 */
export function canonicalJsonStringify(obj: unknown): string {
  if (obj === null || typeof obj !== 'object') {
    return JSON.stringify(obj);
  }

  if (obj instanceof Date) {
    return JSON.stringify(obj.toISOString());
  }

  if (typeof (obj as { toJSON?: () => unknown }).toJSON === 'function') {
    return canonicalJsonStringify((obj as { toJSON: () => unknown }).toJSON());
  }

  if (Array.isArray(obj)) {
    return '[' + obj.map((item) => canonicalJsonStringify(item)).join(',') + ']';
  }

  const sortedKeys = Object.keys(obj as Record<string, unknown>)
    .filter((key) => (obj as Record<string, unknown>)[key] !== undefined)
    .sort();
  const entries = sortedKeys.map(
    (key) => `${JSON.stringify(key)}:${canonicalJsonStringify((obj as Record<string, unknown>)[key])}`
  );
  return '{' + entries.join(',') + '}';
}

export interface HashComputationPayload {
  prevHash: string;
  tenantId: string;
  eventType: string;
  actor: string;
  payload: unknown;
  timestamp: Date | string;
}

/**
 * Computes SHA-256 hash across all critical fields of an immutable ledger event.
 */
export function computeEventHash(params: HashComputationPayload): string {
  const ts = params.timestamp instanceof Date ? params.timestamp.toISOString() : new Date(params.timestamp).toISOString();
  const canonicalPayload = canonicalJsonStringify(params.payload);
  const rawString = `${params.prevHash}:${params.tenantId}:${params.eventType}:${params.actor}:${canonicalPayload}:${ts}`;
  return createHash('sha256').update(rawString, 'utf8').digest('hex');
}

/**
 * HMAC-SHA-256 über das kanonisierte Payload. Der Schlüssel kommt ausschließlich aus
 * LEDGER_HMAC_KEY (fail-closed: fehlt er oder ist er zu kurz, wird abgebrochen).
 */
export function computePayloadHmac(payload: unknown): string {
  const key = process.env.LEDGER_HMAC_KEY;
  if (!key || key.length < 16) {
    throw new Error('LEDGER_ERROR: LEDGER_HMAC_KEY fehlt oder ist zu kurz (mind. 16 Zeichen) – Ledger-Eintrag abgebrochen (fail-closed)');
  }
  return createHmac('sha256', key).update(canonicalJsonStringify(payload), 'utf8').digest('hex');
}
