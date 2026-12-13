/**
 * Pure, deterministic client-side logic for Batch 18 (80 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcHardyWeinberg(p: number) {
  if (p < 0 || p > 1) throw new Error('Frequency p must be in [0, 1].');
  const q = 1 - p;
  return { p: Number(p.toFixed(4)), q: Number(q.toFixed(4)), p2: Number((p * p).toFixed(4)), twoPq: Number((2 * p * q).toFixed(4)), q2: Number((q * q).toFixed(4)) };
}

export function dnaReverseComplement(seq: string): string {
  const map: Record<string, string> = { A: 'T', T: 'A', C: 'G', G: 'C', a: 't', t: 'a', c: 'g', g: 'c' };
  return seq.trim().split('').reverse().map((c) => map[c] || c).join('');
}

export function rpmToRcfG(rpm: number, radiusCm: number): number {
  return Number((1.118e-5 * radiusCm * rpm * rpm).toFixed(1));
}

export function collatzSteps(n: number) {
  if (n < 1 || !Number.isInteger(n)) throw new Error('Enter a positive integer.');
  let cur = n;
  let steps = 0;
  let peak = n;
  while (cur !== 1 && steps < 1000) {
    cur = cur % 2 === 0 ? cur / 2 : 3 * cur + 1;
    if (cur > peak) peak = cur;
    steps++;
  }
  return { start: n, steps, peak };
}

export function calcTsiolkovskyDeltaV(ispSec: number, m0Kg: number, mfKg: number) {
  if (m0Kg <= mfKg || mfKg <= 0) throw new Error('Wet mass m0 must exceed dry mass mf > 0.');
  const g0 = 9.80665;
  return { deltaVMs: Number((ispSec * g0 * Math.log(m0Kg / mfKg)).toFixed(2)) };
}
