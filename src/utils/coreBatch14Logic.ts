/**
 * Pure, deterministic client-side logic for Batch 14 (70 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcRiegelRace(t1Min: number, d1Km: number, d2Km: number) {
  if (t1Min <= 0 || d1Km <= 0 || d2Km <= 0) throw new Error('Distances and time must be positive.');
  const t2 = t1Min * Math.pow(d2Km / d1Km, 1.06);
  return { predictedMinutes: Number(t2.toFixed(2)) };
}

export function calcHouseFlip70(arv: number, rehab: number) {
  const mao = arv * 0.7 - rehab;
  return { arv, rehab, maxAllowableOfferMAO: Math.round(mao) };
}

export function encodeBase62(num: bigint): string {
  const chars = '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (num === 0n) return '0';
  let n = num;
  let out = '';
  while (n > 0n) {
    out = chars[Number(n % 62n)] + out;
    n /= 62n;
  }
  return out;
}

export function hammingDistance(a: string, b: string): number {
  const len = Math.min(a.length, b.length);
  let dist = Math.abs(a.length - b.length);
  for (let i = 0; i < len; i++) if (a[i] !== b[i]) dist++;
  return dist;
}

export function calcLatencyPercentiles(msList: number[]) {
  if (msList.length === 0) throw new Error('Provide latency numbers.');
  const s = [...msList].sort((a, b) => a - b);
  const p = (q: number) => s[Math.min(s.length - 1, Math.floor(q * s.length))];
  return { count: s.length, p50: p(0.5), p90: p(0.9), p95: p(0.95), p99: p(0.99) };
}
