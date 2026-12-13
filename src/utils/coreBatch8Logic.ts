/**
 * Pure, deterministic client-side logic for Batch 8 (50 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

const B32_ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
export function encodeBase32(input: string): string {
  const bytes = new TextEncoder().encode(input);
  let bits = 0;
  let val = 0;
  let out = '';
  for (const b of bytes) {
    val = (val << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32_ALPHA[(val >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32_ALPHA[(val << (5 - bits)) & 31];
  return out;
}

export function vigenereCipher(text: string, key: string, decode = false): string {
  const k = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!k) throw new Error('Key must contain at least one letter.');
  let ki = 0;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    const shift = k.charCodeAt(ki++ % k.length) - 65;
    const code = ch.charCodeAt(0) - base;
    const next = decode ? (code - shift + 26) % 26 : (code + shift) % 26;
    return String.fromCharCode(base + next);
  });
}

const NATO: Record<string, string> = {
  A: 'Alpha', B: 'Bravo', C: 'Charlie', D: 'Delta', E: 'Echo', F: 'Foxtrot', G: 'Golf',
  H: 'Hotel', I: 'India', J: 'Juliett', K: 'Kilo', L: 'Lima', M: 'Mike', N: 'November',
  O: 'Oscar', P: 'Papa', Q: 'Quebec', R: 'Romeo', S: 'Sierra', T: 'Tango', U: 'Uniform',
  V: 'Victor', W: 'Whiskey', X: 'X-ray', Y: 'Yankee', Z: 'Zulu',
};
export function toNatoPhonetic(text: string): string {
  return text
    .toUpperCase()
    .split('')
    .map((c) => NATO[c] || c)
    .join(' ');
}

export function levenshteinDistance(a: string, b: string): number {
  const dp = Array.from({ length: a.length + 1 }, () => Array(b.length + 1).fill(0));
  for (let i = 0; i <= a.length; i++) dp[i][0] = i;
  for (let j = 0; j <= b.length; j++) dp[0][j] = j;
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      dp[i][j] = a[i - 1] === b[j - 1] ? dp[i - 1][j - 1] : 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
    }
  }
  return dp[a.length][b.length];
}

export function toRomanNumeral(num: number): string {
  if (num < 1 || num > 3999) throw new Error('Enter integer between 1 and 3999.');
  const map: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'], [100, 'C'], [90, 'XC'],
    [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let n = Math.floor(num);
  let res = '';
  for (const [v, sym] of map) {
    while (n >= v) {
      res += sym;
      n -= v;
    }
  }
  return res;
}

export function buildArticleSchemaJsonLd(headline: string, author: string, url: string): string {
  return JSON.stringify(
    {
      '@context': 'https://schema.org',
      '@type': 'Article',
      headline: headline || 'Article Headline',
      author: { '@type': 'Person', name: author || 'Author' },
      mainEntityOfPage: url || 'https://tools.arnzo.com/',
    },
    null,
    2,
  );
}
