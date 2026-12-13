/**
 * Pure, deterministic client-side logic for Batch 10 (50 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function sortDeduplicateLines(text: string): string {
  const seen = new Set<string>();
  return text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter((l) => l && !seen.has(l) && Boolean(seen.add(l)))
    .sort((a, b) => a.localeCompare(b))
    .join('\n');
}

export function calcQuartilesIqr(nums: number[]) {
  if (nums.length < 4) throw new Error('Provide at least 4 numbers.');
  const s = [...nums].sort((a, b) => a - b);
  const med = (arr: number[]) => {
    const m = Math.floor(arr.length / 2);
    return arr.length % 2 ? arr[m] : (arr[m - 1] + arr[m]) / 2;
  };
  const mid = Math.floor(s.length / 2);
  const q1 = med(s.slice(0, mid));
  const q3 = med(s.slice(s.length % 2 ? mid + 1 : mid));
  const iqr = q3 - q1;
  return { min: s[0], q1, median: med(s), q3, max: s[s.length - 1], iqr, lowerFence: q1 - 1.5 * iqr, upperFence: q3 + 1.5 * iqr };
}

export function modPow(base: bigint, exp: bigint, mod: bigint): bigint {
  let res = 1n;
  let b = base % mod;
  let e = exp;
  while (e > 0n) {
    if (e & 1n) res = (res * b) % mod;
    e >>= 1n;
    b = (b * b) % mod;
  }
  return res;
}

export function generateNginxProxy(domain = 'example.com', upstream = 'http://127.0.0.1:3000'): string {
  return `server {\n  listen 80;\n  server_name ${domain};\n  location / {\n    proxy_pass ${upstream};\n    proxy_set_header Host $host;\n    proxy_set_header X-Real-IP $remote_addr;\n  }\n}`;
}

export function calcFbaProfit(sellPrice: number, cost: number, referralPct = 15, fbaFee = 50) {
  const referral = sellPrice * (referralPct / 100);
  const netProfit = sellPrice - cost - referral - fbaFee;
  return { sellPrice, referralFee: Number(referral.toFixed(2)), fbaFee, netProfit: Number(netProfit.toFixed(2)), roiPct: Number(((netProfit / Math.max(1, cost)) * 100).toFixed(1)) };
}
