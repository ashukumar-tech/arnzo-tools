// Pure client-side calculation & utility logic for Batch 23 (core-batch23)

export function calcPidZieglerNichols(ku: number, tu: number) {
  const kp = 0.6 * ku;
  const ti = 0.5 * tu;
  const td = 0.125 * tu;
  const ki = ti > 0 ? kp / ti : 0;
  const kd = kp * td;
  return { kp: Number(kp.toFixed(4)), ki: Number(ki.toFixed(4)), kd: Number(kd.toFixed(4)) };
}

export function calcStepperStepsPerMm(
  stepAngleDeg: number,
  microsteps: number,
  leadPitchMm: number
) {
  const fullStepsPerRev = 360 / Math.max(0.1, stepAngleDeg);
  const stepsPerRev = fullStepsPerRev * microsteps;
  const stepsPerMm = stepsPerRev / Math.max(0.1, leadPitchMm);
  return { stepsPerRev, stepsPerMm: Number(stepsPerMm.toFixed(3)) };
}

export function calcEulerBucklingLoad(
  youngsModulusGpa: number,
  inertiaMm4: number,
  lengthMm: number,
  kFactor: number = 1
) {
  const eMpa = youngsModulusGpa * 1000;
  const kl = Math.max(1, kFactor * lengthMm);
  const pCrN = (Math.PI * Math.PI * eMpa * inertiaMm4) / (kl * kl);
  return { pCrN: Number(pCrN.toFixed(2)), pCrKn: Number((pCrN / 1000).toFixed(3)) };
}

export function calcBenfordsLaw(numbers: number[]) {
  const counts = Array(9).fill(0);
  let total = 0;
  for (const n of numbers) {
    const absStr = Math.abs(n).toString().replace(/^0+\.?0*/, '');
    const first = parseInt(absStr[0], 10);
    if (first >= 1 && first <= 9) {
      counts[first - 1]++;
      total++;
    }
  }
  const expected = [30.1, 17.6, 12.5, 9.7, 7.9, 6.7, 5.8, 5.1, 4.6];
  return counts.map((c, i) => ({
    digit: i + 1,
    actualPct: total > 0 ? Number(((c / total) * 100).toFixed(1)) : 0,
    expectedPct: expected[i],
  }));
}

export function calcEvaNopat(ebit: number, taxRatePct: number, investedCapital: number, waccPct: number) {
  const nopat = ebit * (1 - taxRatePct / 100);
  const capitalCharge = investedCapital * (waccPct / 100);
  const eva = nopat - capitalCharge;
  return { nopat, capitalCharge, eva };
}

export function calcPmSuryaGharSubsidy(kw: number) {
  const subsidy = kw <= 1 ? 30000 * kw : kw <= 2 ? 30000 + 30000 * (kw - 1) : kw <= 3 ? 60000 + 18000 * (kw - 2) : 78000;
  return { systemKw: kw, centralSubsidyInr: Math.round(subsidy) };
}

export function calcLlmKvCacheGb(
  layers: number,
  kvHeads: number,
  headDim: number,
  seqLen: number,
  bytesPerElem: number = 2
) {
  const bytes = 2 * layers * kvHeads * headDim * seqLen * bytesPerElem;
  return { kvCacheMb: Number((bytes / (1024 * 1024)).toFixed(2)), kvCacheGb: Number((bytes / (1024 ** 3)).toFixed(4)) };
}

export function calcShannonHartleyMbps(bandwidthMhz: number, snrDb: number) {
  const snrLinear = Math.pow(10, snrDb / 10);
  const capacityMbps = bandwidthMhz * Math.log2(1 + snrLinear);
  return { snrLinear: Number(snrLinear.toFixed(2)), capacityMbps: Number(capacityMbps.toFixed(2)) };
}

export function calcWcaSpeedcubeAo5(times: number[]) {
  if (times.length < 5) return { ao5: 0, valid: false };
  const last5 = times.slice(0, 5).sort((a, b) => a - b);
  const middle3 = last5.slice(1, 4);
  const ao5 = middle3.reduce((acc, v) => acc + v, 0) / 3;
  return { ao5: Number(ao5.toFixed(3)), valid: true };
}
