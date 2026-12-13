/**
 * Pure, deterministic client-side logic for Batch 9 (32 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcSeriesParallelResistors(r1: number, r2: number) {
  if (r1 <= 0 || r2 <= 0) throw new Error('Resistances must be positive.');
  return {
    seriesOhms: Number((r1 + r2).toFixed(4)),
    parallelOhms: Number(((r1 * r2) / (r1 + r2)).toFixed(4)),
  };
}

export function calc555Astable(r1Ohms: number, r2Ohms: number, cFarads: number) {
  if (r1Ohms <= 0 || r2Ohms <= 0 || cFarads <= 0) throw new Error('R1, R2, and C must be positive.');
  const freqHz = 1.44 / ((r1Ohms + 2 * r2Ohms) * cFarads);
  const dutyPct = ((r1Ohms + r2Ohms) / (r1Ohms + 2 * r2Ohms)) * 100;
  return { freqHz: Number(freqHz.toFixed(3)), dutyCyclePct: Number(dutyPct.toFixed(2)) };
}

export function calcDbmToWatts(dbm: number) {
  const mw = Math.pow(10, dbm / 10);
  return { dbm, milliwatts: Number(mw.toFixed(6)), watts: Number((mw / 1000).toFixed(9)) };
}

export function calcReverseGst(inclusiveTotal: number, gstRatePct = 18) {
  if (inclusiveTotal < 0) throw new Error('Total must be non-negative.');
  const baseValue = inclusiveTotal / (1 + gstRatePct / 100);
  const gstAmount = inclusiveTotal - baseValue;
  return {
    baseValue: Number(baseValue.toFixed(2)),
    totalGst: Number(gstAmount.toFixed(2)),
    cgst: Number((gstAmount / 2).toFixed(2)),
    sgst: Number((gstAmount / 2).toFixed(2)),
  };
}

export function calcAdvanceTaxIndia(totalTax: number) {
  return {
    june15_15pct: Math.round(totalTax * 0.15),
    sept15_45pctCumulative: Math.round(totalTax * 0.45),
    dec15_75pctCumulative: Math.round(totalTax * 0.75),
    mar15_100pctCumulative: Math.round(totalTax),
  };
}

export function decimalToDms(deg: number): string {
  const sign = deg < 0 ? '-' : '';
  const abs = Math.abs(deg);
  const d = Math.floor(abs);
  const mFloat = (abs - d) * 60;
  const m = Math.floor(mFloat);
  const s = ((mFloat - m) * 60).toFixed(2);
  return `${sign}${d}° ${m}' ${s}"`;
}
