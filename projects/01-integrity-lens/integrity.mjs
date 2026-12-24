export const MAX_BYTES = 32 * 1024 * 1024;

export async function sha256(bytes, subtle = globalThis.crypto?.subtle) {
  if (!subtle) throw new Error('Web Crypto is unavailable. Open via localhost or HTTPS.');
  const digest = await subtle.digest('SHA-256', bytes);
  return Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, '0')).join('');
}

export function compareHashes(actual, expected) {
  if (typeof actual !== 'string' || typeof expected !== 'string') return 'invalid';
  const a = actual.trim().toLowerCase(), b = expected.trim().toLowerCase();
  if (!b) return 'not-provided';
  if (!/^[a-f0-9]{64}$/.test(a) || !/^[a-f0-9]{64}$/.test(b)) return 'invalid';
  return a === b ? 'match' : 'mismatch';
}

export function validateSize(bytes) {
  return Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= MAX_BYTES;
}
