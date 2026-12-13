// Pure client-side calculation & utility logic for Batch 32 (core-batch32)

export function calcUsaMedical75Agi(agiUsd: number, medicalExpensesUsd: number) {
  const floor = agiUsd * 0.075;
  const deductible = Math.max(0, medicalExpensesUsd - floor);
  return { agiUsd, medicalExpensesUsd, floor75Pct: Number(floor.toFixed(2)), deductibleUsd: Number(deductible.toFixed(2)) };
}

export function calcCreditCardAdbFinanceCharge(avgDailyBalance: number, aprPct: number, daysInCycle: number = 30) {
  const dpr = aprPct / 100 / 365;
  const financeCharge = avgDailyBalance * dpr * daysInCycle;
  return { avgDailyBalance, aprPct, dailyPeriodicRatePct: Number((dpr * 100).toFixed(5)), financeCharge: Number(financeCharge.toFixed(2)) };
}

export function calcWormGearEfficiency(leadAngleDeg: number, frictionCoeff: number = 0.05) {
  const phiRad = Math.atan(frictionCoeff);
  const lambdaRad = (leadAngleDeg * Math.PI) / 180;
  const eff = Math.tan(lambdaRad) / Math.tan(lambdaRad + phiRad);
  return {
    leadAngleDeg,
    efficiencyPct: Number(Math.max(0, Math.min(100, eff * 100)).toFixed(2)),
    selfLocking: lambdaRad < phiRad,
  };
}

export function calcKarvonenHrZones(maxHr: number, restingHr: number) {
  const hrr = Math.max(0, maxHr - restingHr);
  return {
    zone2Low: Math.round(restingHr + hrr * 0.6),
    zone2High: Math.round(restingHr + hrr * 0.7),
    zone4Low: Math.round(restingHr + hrr * 0.8),
    zone4High: Math.round(restingHr + hrr * 0.9),
  };
}

export function calcRoofShingleBundles(roofAreaSqFt: number, wastePct: number = 10) {
  const effectiveArea = roofAreaSqFt * (1 + wastePct / 100);
  const squares = effectiveArea / 100;
  const bundles = Math.ceil(squares * 3);
  return { roofAreaSqFt, squares: Number(squares.toFixed(2)), bundles };
}
