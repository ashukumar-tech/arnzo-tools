// Pure client-side calculation & utility logic for Batch 31 (core-batch31)

export function calcUsaHomeOfficeSimplified(sqFt: number) {
  const cappedSqFt = Math.min(300, Math.max(0, sqFt));
  const simplifiedDeduction = cappedSqFt * 5;
  return { sqFt, cappedSqFt, simplifiedDeductionUsd: simplifiedDeduction };
}

export function calcBarlowPipeBurst(yieldStrengthMpa: number, wallThicknessMm: number, outerDiameterMm: number, safetyFactor: number = 2) {
  const burstMpa = outerDiameterMm > 0 ? (2 * yieldStrengthMpa * wallThicknessMm) / outerDiameterMm : 0;
  const workingMpa = burstMpa / Math.max(1, safetyFactor);
  return {
    burstMpa: Number(burstMpa.toFixed(2)),
    workingMpa: Number(workingMpa.toFixed(2)),
    workingPsi: Number((workingMpa * 145.038).toFixed(1)),
  };
}

export function calcSpurGearMinTeeth(pressureAngleDeg: number) {
  const rad = (pressureAngleDeg * Math.PI) / 180;
  const sinVal = Math.sin(rad);
  const zMin = sinVal > 0 ? 2 / (sinVal * sinVal) : 0;
  return { pressureAngleDeg, minTeethExact: Number(zMin.toFixed(2)), minTeethRounded: Math.ceil(zMin) };
}

export function calcOpticalNdStack(odList: number[]) {
  const totalOd = odList.reduce((acc, v) => acc + v, 0);
  const transmissionPct = Math.pow(10, -totalOd) * 100;
  const stopsReduced = totalOd / 0.30103;
  return {
    totalOd: Number(totalOd.toFixed(2)),
    transmissionPct: Number(transmissionPct.toFixed(4)),
    stopsReduced: Number(stopsReduced.toFixed(2)),
  };
}

export function calcPoolSaltPpm(gallons: number, currentPpm: number, targetPpm: number) {
  const deltaPpm = Math.max(0, targetPpm - currentPpm);
  const lbsSalt = (gallons * 8.34 * deltaPpm) / 1e6;
  return { gallons, deltaPpm, lbsSalt: Number(lbsSalt.toFixed(1)), kgSalt: Number((lbsSalt * 0.453592).toFixed(1)) };
}
