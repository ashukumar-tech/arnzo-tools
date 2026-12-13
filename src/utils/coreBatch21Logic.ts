// Pure client-side calculation & utility logic for Batch 21 (core-batch21)

export function calcHraVsHomeLoan(
  basicSalary: number,
  hraReceived: number,
  rentPaid: number,
  isMetro: boolean,
  homeLoanInterest: number,
  homeLoanPrincipal: number,
  taxSlabPct: number
) {
  const pctLimit = isMetro ? 0.5 : 0.4;
  const rentMinus10 = Math.max(0, rentPaid - 0.1 * basicSalary);
  const hraExemption = Math.max(0, Math.min(hraReceived, pctLimit * basicSalary, rentMinus10));
  const sec24b = Math.min(200000, Math.max(0, homeLoanInterest));
  const sec80c = Math.min(150000, Math.max(0, homeLoanPrincipal));
  const combinedDeduction = hraExemption + sec24b + sec80c;
  const taxSaved = combinedDeduction * (taxSlabPct / 100);
  return { hraExemption, sec24b, sec80c, combinedDeduction, taxSaved };
}

export function calcSection54fExemption(
  netConsideration: number,
  ltcgAmount: number,
  reinvestedAmount: number
) {
  if (netConsideration <= 0 || ltcgAmount <= 0) {
    return { exemptGain: 0, taxableGain: 0, effectiveExemptionPct: 0 };
  }
  const cappedReinvest = Math.min(reinvestedAmount, 100000000); // Rs 10 Cr cap
  const ratio = Math.min(1, Math.max(0, cappedReinvest / netConsideration));
  const exemptGain = ltcgAmount * ratio;
  const taxableGain = Math.max(0, ltcgAmount - exemptGain);
  return { exemptGain, taxableGain, effectiveExemptionPct: ratio * 100 };
}

export function calcGratuityEligibility(
  lastDrawnBasicDa: number,
  years: number,
  daysBeyondLastYear: number
) {
  const completedYears = daysBeyondLastYear >= 240 ? years + 1 : years;
  const eligible = years > 4 || (years === 4 && daysBeyondLastYear >= 240);
  const gratuity = eligible ? (lastDrawnBasicDa * 15 * completedYears) / 26 : 0;
  const taxExempt = Math.min(2000000, gratuity);
  return { eligible, completedYears, gratuity, taxExempt };
}

export function calcHomeLoanRepoHike(
  principal: number,
  currentRatePct: number,
  hikePct: number,
  remainingMonths: number
) {
  const r1 = currentRatePct / 1200;
  const r2 = (currentRatePct + hikePct) / 1200;
  const emi1 =
    r1 === 0
      ? principal / remainingMonths
      : (principal * r1 * Math.pow(1 + r1, remainingMonths)) /
        (Math.pow(1 + r1, remainingMonths) - 1);
  const emi2 =
    r2 === 0
      ? principal / remainingMonths
      : (principal * r2 * Math.pow(1 + r2, remainingMonths)) /
        (Math.pow(1 + r2, remainingMonths) - 1);
  return {
    currentEmi: emi1,
    newEmiSameTenure: emi2,
    emiIncrease: emi2 - emi1,
    totalExtraInterest: (emi2 - emi1) * remainingMonths,
  };
}

export function calcRccBeamIs456(
  widthMm: number,
  effDepthMm: number,
  fck: number,
  fy: number
) {
  const xuMaxRatio = fy <= 250 ? 0.53 : fy <= 415 ? 0.48 : 0.46;
  const xuMax = xuMaxRatio * effDepthMm;
  const muLimKnM =
    (0.36 * xuMaxRatio * (1 - 0.42 * xuMaxRatio) * fck * widthMm * effDepthMm * effDepthMm) /
    1e6;
  const astMinMm2 = (0.85 * widthMm * effDepthMm) / fy;
  const astMaxMm2 = 0.04 * widthMm * effDepthMm;
  return { xuMax, muLimKnM, astMinMm2, astMaxMm2 };
}

export function calcTerzaghiBearingCapacity(
  cohesionKpa: number,
  unitWeightKnM3: number,
  depthM: number,
  widthM: number,
  phiDeg: number,
  fos: number = 3
) {
  const phiRad = (phiDeg * Math.PI) / 180;
  const nq =
    Math.exp(2 * (0.75 * Math.PI - phiRad / 2) * Math.tan(phiRad)) /
    (2 * Math.pow(Math.cos(Math.PI / 4 + phiRad / 2), 2));
  const nc = phiDeg === 0 ? 5.7 : (nq - 1) / Math.tan(phiRad);
  const nGamma = 2 * (nq + 1) * Math.tan(phiRad);
  const q = unitWeightKnM3 * depthM;
  const quStrip = cohesionKpa * nc + q * nq + 0.5 * unitWeightKnM3 * widthM * nGamma;
  const qSafe = quStrip / Math.max(1, fos);
  return { nc, nq, nGamma, quStrip, qSafe };
}

export function calcAntoineVaporPressure(
  a: number,
  b: number,
  c: number,
  tempC: number
) {
  const log10P = a - b / (c + tempC);
  const pMmHg = Math.pow(10, log10P);
  const pKpa = pMmHg * 0.133322368;
  return { pMmHg, pKpa, pBar: pKpa / 100 };
}

export function calcLmtdHeatExchanger(
  tHotIn: number,
  tHotOut: number,
  tColdIn: number,
  tColdOut: number,
  counterCurrent: boolean = true
) {
  const dt1 = counterCurrent ? tHotIn - tColdOut : tHotIn - tColdIn;
  const dt2 = counterCurrent ? tHotOut - tColdIn : tHotOut - tColdOut;
  if (dt1 <= 0 || dt2 <= 0) return { lmtd: 0, dt1, dt2 };
  if (Math.abs(dt1 - dt2) < 1e-6) return { lmtd: dt1, dt1, dt2 };
  const lmtd = (dt1 - dt2) / Math.log(dt1 / dt2);
  return { lmtd, dt1, dt2 };
}

export function calcTcpBdp(bandwidthMbps: number, rttMs: number) {
  const bdpBits = bandwidthMbps * 1e6 * (rttMs / 1000);
  const bdpBytes = bdpBits / 8;
  const bdpKiB = bdpBytes / 1024;
  return { bdpBytes, bdpKiB, recommendedWindowBytes: Math.ceil(bdpBytes) };
}

export function calcZfsRaidCapacity(
  diskCount: number,
  diskSizeTb: number,
  raidLevel: 'stripe' | 'mirror' | 'raidz1' | 'raidz2' | 'raidz3'
) {
  const parity =
    raidLevel === 'stripe'
      ? 0
      : raidLevel === 'mirror'
      ? Math.floor(diskCount / 2)
      : raidLevel === 'raidz1'
      ? 1
      : raidLevel === 'raidz2'
      ? 2
      : 3;
  const dataDisks = Math.max(0, diskCount - parity);
  const rawTb = diskCount * diskSizeTb;
  const usableTb = dataDisks * diskSizeTb;
  const usableTib = usableTb * 0.909495;
  return { rawTb, usableTb, usableTib, efficiencyPct: rawTb > 0 ? (usableTb / rawTb) * 100 : 0 };
}

export function calcSaasRuleOf40(yoyGrowthPct: number, fcfMarginPct: number) {
  const ruleOf40 = yoyGrowthPct + fcfMarginPct;
  const ruleOfX = 2 * yoyGrowthPct + fcfMarginPct;
  const tier =
    ruleOf40 >= 60 ? 'Elite' : ruleOf40 >= 40 ? 'Healthy (Passes Rule of 40)' : 'Below Benchmark';
  return { ruleOf40, ruleOfX, tier };
}

export function calcJulianDay(year: number, month: number, day: number) {
  let y = year;
  let m = month;
  if (m <= 2) {
    y -= 1;
    m += 12;
  }
  const a = Math.floor(y / 100);
  const b = 2 - a + Math.floor(a / 4);
  const jdn = Math.floor(365.25 * (y + 4716)) + Math.floor(30.6001 * (m + 1)) + day + b - 1524.5;
  const mjd = jdn - 2400000.5;
  return { jdn, mjd };
}

export function calcLorentzFactor(beta: number) {
  const clamped = Math.min(0.999999, Math.max(0, beta));
  const gamma = 1 / Math.sqrt(1 - clamped * clamped);
  return { beta: clamped, gamma, timeDilationFactor: gamma, lengthContractionFactor: 1 / gamma };
}
