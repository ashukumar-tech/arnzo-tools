// Pure client-side calculation & utility logic for Batch 28 (core-batch28)

export function calcUsaQsbs1202(gainUsd: number, adjustedBasisUsd: number) {
  const maxExclusion = Math.max(10000000, adjustedBasisUsd * 10);
  const excludedGain = Math.min(gainUsd, maxExclusion);
  const taxableGain = Math.max(0, gainUsd - excludedGain);
  return { gainUsd, maxExclusion, excludedGain, taxableGain };
}

export function calcPortfolioRebalance(currentPct: number, targetPct: number, portfolioValue: number) {
  const driftPct = currentPct - targetPct;
  const tradeAmount = (targetPct - currentPct) / 100 * portfolioValue;
  return {
    driftPct: Number(driftPct.toFixed(2)),
    action: tradeAmount >= 0 ? 'BUY' : 'SELL',
    tradeAmount: Number(Math.abs(tradeAmount).toFixed(2)),
  };
}

export function calcBernoulliDrainTime(heightM: number, areaTankM2: number, areaOrificeM2: number) {
  const g = 9.80665;
  const vExit = Math.sqrt(2 * g * Math.max(0, heightM));
  const timeSec =
    areaOrificeM2 > 0 ? (2 * areaTankM2 * Math.sqrt(Math.max(0, heightM))) / (areaOrificeM2 * Math.sqrt(2 * g)) : 0;
  return { exitVelocityMs: Number(vExit.toFixed(2)), drainTimeSec: Number(timeSec.toFixed(1)) };
}

export function calcCooperVo2Max(distanceMeters: number) {
  const vo2max = (distanceMeters - 504.9) / 44.73;
  return { distanceMeters, vo2max: Number(Math.max(0, vo2max).toFixed(2)) };
}

export function calcAquariumCo2Ppm(ph: number, dkh: number) {
  const co2Ppm = 3 * dkh * Math.pow(10, 7 - ph);
  return { ph, dkh, co2Ppm: Number(co2Ppm.toFixed(1)) };
}
