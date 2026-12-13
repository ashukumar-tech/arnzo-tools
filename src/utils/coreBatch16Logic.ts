/**
 * Pure, deterministic client-side logic for Batch 16 (80 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcRfFsplDb(distKm: number, freqMhz: number): number {
  if (distKm <= 0 || freqMhz <= 0) throw new Error('Distance and frequency must be positive.');
  return Number((20 * Math.log10(distKm) + 20 * Math.log10(freqMhz) + 32.44).toFixed(2));
}

export function calcBsaMosteller(weightKg: number, heightCm: number): number {
  if (weightKg <= 0 || heightCm <= 0) throw new Error('Weight and height must be positive.');
  return Number(Math.sqrt((weightKg * heightCm) / 3600).toFixed(3));
}

export function calcKellyFraction(winProb: number, oddsDecimal: number): number {
  const b = oddsDecimal - 1;
  if (b <= 0) throw new Error('Decimal odds must be > 1.');
  return Number((((winProb * b - (1 - winProb)) / b) * 100).toFixed(2));
}

export function calcBoardFeet(thickIn: number, widthIn: number, lengthFt: number): number {
  return Number(((thickIn * widthIn * lengthFt) / 12).toFixed(3));
}

export function calcHomeBrewAbv(og: number, fg: number): number {
  return Number(((og - fg) * 131.25).toFixed(2));
}
