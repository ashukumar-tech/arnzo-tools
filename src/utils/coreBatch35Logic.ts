// Pure client-side calculation & utility logic for Batch 35 (core-batch35)

export function calcUsaSocialSecurityProvisionalTax(agiUsd: number, taxExemptInterestUsd: number, ssBenefitUsd: number) {
  const provisional = agiUsd + taxExemptInterestUsd + ssBenefitUsd * 0.5;
  const taxablePct = provisional > 34000 ? 85 : provisional > 25000 ? 50 : 0;
  return {
    provisionalIncomeUsd: Math.round(provisional),
    maxTaxablePct: taxablePct,
    estimatedTaxableSsUsd: Math.round(ssBenefitUsd * (taxablePct / 100)),
  };
}

export function calcCommodityCostOfCarry(spotPrice: number, riskFreeRatePct: number, storageCostPct: number, convenienceYieldPct: number, years: number) {
  const exponent = ((riskFreeRatePct + storageCostPct - convenienceYieldPct) / 100) * years;
  const forwardPrice = spotPrice * Math.exp(exponent);
  return { spotPrice, forwardPrice: Number(forwardPrice.toFixed(2)) };
}

export function calcBifacialSolarGain(baseKwh: number, albedo: number, bifacialityFactor: number = 0.7) {
  const rearGainPct = Math.min(25, albedo * bifacialityFactor * 30);
  const totalKwh = baseKwh * (1 + rearGainPct / 100);
  return { baseKwh, rearGainPct: Number(rearGainPct.toFixed(1)), totalKwh: Math.round(totalKwh) };
}

export function calcSoccerPoissonXg(homeXg: number, awayXg: number) {
  const fact = (n: number): number => (n <= 1 ? 1 : n * fact(n - 1));
  const pois = (lam: number, k: number) => (Math.pow(lam, k) * Math.exp(-lam)) / fact(k);
  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  for (let h = 0; h <= 5; h++) {
    for (let a = 0; a <= 5; a++) {
      const p = pois(homeXg, h) * pois(awayXg, a);
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;
    }
  }
  return {
    homeWinPct: Number((homeWin * 100).toFixed(1)),
    drawPct: Number((draw * 100).toFixed(1)),
    awayWinPct: Number((awayWin * 100).toFixed(1)),
  };
}

export function calcMeatCuringPraguePowder(meatWeightKg: number, targetPpm: number = 156) {
  const nitriteMgNeeded = meatWeightKg * targetPpm;
  const praguePowderGrams = (nitriteMgNeeded / 1000) / 0.0625;
  return { meatWeightKg, targetPpm, praguePowder1Grams: Number(praguePowderGrams.toFixed(2)) };
}
