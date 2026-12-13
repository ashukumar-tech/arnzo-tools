/**
 * Pure, deterministic client-side logic for Batch 12 (50 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcConfusionMatrix(tp: number, fp: number, tn: number, fn: number) {
  const total = tp + fp + tn + fn;
  if (total <= 0) throw new Error('Total samples must be positive.');
  const precision = tp / Math.max(1, tp + fp);
  const recall = tp / Math.max(1, tp + fn);
  const f1 = (2 * precision * recall) / Math.max(1e-9, precision + recall);
  const accuracy = (tp + tn) / total;
  return {
    accuracy: Number(accuracy.toFixed(4)),
    precision: Number(precision.toFixed(4)),
    recall: Number(recall.toFixed(4)),
    f1Score: Number(f1.toFixed(4)),
  };
}

export function calcBloomFilter(n: number, p: number) {
  if (n <= 0 || p <= 0 || p >= 1) throw new Error('Provide n > 0 and 0 < p < 1.');
  const m = Math.ceil(-(n * Math.log(p)) / (Math.LN2 * Math.LN2));
  const k = Math.max(1, Math.round((m / n) * Math.LN2));
  return { optimalBitsM: m, optimalHashesK: k, memoryKB: Number((m / 8192).toFixed(2)) };
}

export function calcCarnotEfficiency(tHotC: number, tColdC: number) {
  const th = tHotC + 273.15;
  const tc = tColdC + 273.15;
  if (th <= tc || tc <= 0) throw new Error('Hot temp must exceed cold temp (> 0 K).');
  const eff = 1 - tc / th;
  return { carnotEfficiencyPct: Number((eff * 100).toFixed(2)), copHeatPump: Number((th / (th - tc)).toFixed(2)) };
}

export function calcHendersonHasselbalch(pka: number, baseConc: number, acidConc: number) {
  if (baseConc <= 0 || acidConc <= 0) throw new Error('Concentrations must be positive.');
  return { pH: Number((pka + Math.log10(baseConc / acidConc)).toFixed(3)) };
}

export function calcEdpi(dpi: number, sens: number) {
  return { edpi: Number((dpi * sens).toFixed(1)), cmPer360Approx: Number((138000 / Math.max(1, dpi * sens)).toFixed(1)) };
}
