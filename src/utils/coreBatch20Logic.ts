/**
 * Pure, deterministic client-side logic for Batch 20 (100 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcRera70Escrow(collections: number, completionPct: number, totalProjectCost: number) {
  const escrow70 = collections * 0.7;
  const maxEligible = totalProjectCost * (Math.min(100, Math.max(0, completionPct)) / 100);
  return { escrow70Deposit: Math.round(escrow70), maxWithdrawable: Math.round(Math.min(escrow70, maxEligible)) };
}

export function calcGstSec50Interest(netCashTax: number, daysLate: number, ratePct = 18) {
  return { interestPayable: Number(((netCashTax * (ratePct / 100) * daysLate) / 365).toFixed(2)) };
}

export function calcStepsToCalories(steps: number, weightKg = 70) {
  const km = Number((steps * 0.000762).toFixed(2));
  const kcal = Math.round(steps * 0.04 * (weightKg / 70));
  return { steps, distanceKm: km, caloriesBurned: kcal };
}

export function canonicalizeJsonRfc8785(jsonStr: string): string {
  const sortObj = (v: unknown): unknown => {
    if (Array.isArray(v)) return v.map(sortObj);
    if (v && typeof v === 'object') {
      return Object.keys(v as Record<string, unknown>)
        .sort()
        .reduce<Record<string, unknown>>((acc, k) => {
          acc[k] = sortObj((v as Record<string, unknown>)[k]);
          return acc;
        }, {});
    }
    return v;
  };
  return JSON.stringify(sortObj(JSON.parse(jsonStr)));
}
