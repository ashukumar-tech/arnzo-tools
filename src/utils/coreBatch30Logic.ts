// Pure client-side calculation & utility logic for Batch 30 (core-batch30)

export function calcUsaSec174Amortization(spendUsd: number, isForeign: boolean = false) {
  const years = isForeign ? 15 : 5;
  const year1Deduction = spendUsd / (years * 2); // mid-year convention
  const fullYearDeduction = spendUsd / years;
  return {
    spendUsd,
    amortizationYears: years,
    year1Deduction: Number(year1Deduction.toFixed(2)),
    fullYearDeduction: Number(fullYearDeduction.toFixed(2)),
  };
}

export function calcCdsImpliedDefaultProb(spreadBps: number, recoveryRate: number = 0.4) {
  const spreadDecimal = spreadBps / 10000;
  const lgd = Math.max(0.01, 1 - recoveryRate);
  const annualHazard = spreadDecimal / lgd;
  const survival5Yr = Math.exp(-annualHazard * 5);
  return {
    spreadBps,
    annualDefaultProbPct: Number((annualHazard * 100).toFixed(2)),
    fiveYearSurvivalPct: Number((survival5Yr * 100).toFixed(2)),
  };
}

export function calcRevpash(totalRevenue: number, availableSeats: number, openHours: number) {
  const seatHours = Math.max(1, availableSeats * openHours);
  const revpash = totalRevenue / seatHours;
  return { totalRevenue, seatHours, revpash: Number(revpash.toFixed(2)) };
}

export function calcIsaAtmosphere(altitudeFt: number) {
  const altM = altitudeFt * 0.3048;
  const tempK = Math.max(216.65, 288.15 - 0.0065 * Math.min(11000, altM));
  const tempC = tempK - 273.15;
  const speedOfSoundMs = Math.sqrt(1.4 * 287.05 * tempK);
  return {
    altitudeFt,
    tempC: Number(tempC.toFixed(2)),
    speedOfSoundMs: Number(speedOfSoundMs.toFixed(1)),
  };
}

export function calcSaagGradient(serumAlbumin: number, ascitesAlbumin: number) {
  const saag = serumAlbumin - ascitesAlbumin;
  return {
    saag: Number(saag.toFixed(2)),
    portalHypertensionLikely: saag >= 1.1,
  };
}
