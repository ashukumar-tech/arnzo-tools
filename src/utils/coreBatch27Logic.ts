// Pure client-side calculation & utility logic for Batch 27 (core-batch27)

export function calcHongKongSalariesTax(annualHkd: number) {
  const mpf = Math.min(18000, annualHkd * 0.05);
  const basicAllowance = 132000;
  const netChargeable = Math.max(0, annualHkd - mpf - basicAllowance);
  const bands: [number, number][] = [
    [50000, 0.02],
    [50000, 0.06],
    [50000, 0.1],
    [50000, 0.14],
    [Infinity, 0.17],
  ];
  let progTax = 0;
  let rem = netChargeable;
  for (const [width, rate] of bands) {
    const slice = Math.min(rem, width);
    progTax += slice * rate;
    rem -= slice;
    if (rem <= 0) break;
  }
  const stdTax = Math.max(0, annualHkd - mpf) * 0.15;
  const tax = Math.min(progTax, stdTax);
  return { annualHkd, mpfHkd: Math.round(mpf), taxHkd: Math.round(tax), netHkd: Math.round(annualHkd - mpf - tax) };
}

export function calcFisherRealReturn(nominalPct: number, inflationPct: number) {
  const real = ((1 + nominalPct / 100) / (1 + inflationPct / 100) - 1) * 100;
  return { nominalPct, inflationPct, realReturnPct: Number(real.toFixed(2)) };
}

export function calcPitotVelocity(deltaPa: number, densityKgM3: number = 1.225) {
  const v = Math.sqrt((2 * Math.max(0, deltaPa)) / Math.max(0.01, densityKgM3));
  return { deltaPa, velocityMs: Number(v.toFixed(2)), velocityKmh: Number((v * 3.6).toFixed(2)) };
}

export function calcPediatricFluidHollidaySegar(weightKg: number) {
  let dailyMl = 0;
  if (weightKg <= 10) dailyMl = weightKg * 100;
  else if (weightKg <= 20) dailyMl = 1000 + (weightKg - 10) * 50;
  else dailyMl = 1500 + (weightKg - 20) * 20;
  return { weightKg, dailyMl: Math.round(dailyMl), hourlyMl: Number((dailyMl / 24).toFixed(1)) };
}

export function calcScubaNitroxMod(o2Pct: number, maxPpo2: number = 1.4) {
  const fo2 = Math.min(1, Math.max(0.21, o2Pct / 100));
  const modMeters = (maxPpo2 / fo2 - 1) * 10;
  return { o2Pct, maxPpo2, modMeters: Number(modMeters.toFixed(1)) };
}
