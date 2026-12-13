/**
 * Pure, deterministic client-side logic for Batch 15 (80 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function defangUrlIoc(input: string): string {
  return input
    .replace(/https?:\/\//gi, (m) => (m.toLowerCase().startsWith('https') ? 'hxxps://' : 'hxxp://'))
    .replace(/\./g, '[.]')
    .replace(/@/g, '[@]');
}

export function normalizeMacAddress(mac: string) {
  const hex = mac.replace(/[^0-9a-fA-F]/g, '').toUpperCase();
  if (hex.length !== 12) throw new Error('MAC address must have 12 hex characters.');
  return {
    colon: hex.match(/.{2}/g)!.join(':'),
    hyphen: hex.match(/.{2}/g)!.join('-'),
    cisco: hex.match(/.{4}/g)!.join('.').toLowerCase(),
  };
}

export function setTheoryOps(aStr: string, bStr: string) {
  const a = new Set(aStr.split(',').map((s) => s.trim()).filter(Boolean));
  const b = new Set(bStr.split(',').map((s) => s.trim()).filter(Boolean));
  return {
    union: [...new Set([...a, ...b])],
    intersection: [...a].filter((x) => b.has(x)),
    differenceAB: [...a].filter((x) => !b.has(x)),
  };
}

export function wrapBase64Pem(b64: string, width = 64): string {
  const clean = b64.replace(/\s+/g, '');
  const lines = clean.match(new RegExp(`.{1,${width}}`, 'g')) || [];
  return `-----BEGIN DATA-----\n${lines.join('\n')}\n-----END DATA-----`;
}
