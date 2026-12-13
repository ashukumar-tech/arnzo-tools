/**
 * Pure, deterministic client-side logic for Batch 17 (80 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcCrosswindHeadwind(runwayDeg: number, windDirDeg: number, windSpeed: number) {
  const diffRad = ((windDirDeg - runwayDeg) * Math.PI) / 180;
  return {
    headwind: Number((windSpeed * Math.cos(diffRad)).toFixed(2)),
    crosswind: Number(Math.abs(windSpeed * Math.sin(diffRad)).toFixed(2)),
  };
}

export function calcCapmReturn(rfPct: number, beta: number, rmPct: number) {
  return { expectedReturnPct: Number((rfPct + beta * (rmPct - rfPct)).toFixed(3)) };
}

export function calcBeerLambert(transmittancePct: number) {
  if (transmittancePct <= 0 || transmittancePct > 100) throw new Error('Transmittance must be in (0, 100].');
  return { absorbance: Number((-Math.log10(transmittancePct / 100)).toFixed(4)) };
}

export function calcGoldenRatio(a: number) {
  const phi = 1.61803398875;
  return { major: Number(a.toFixed(3)), minor: Number((a / phi).toFixed(3)), total: Number((a * phi).toFixed(3)) };
}
