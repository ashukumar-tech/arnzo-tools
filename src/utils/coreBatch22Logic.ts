// Pure client-side calculation & utility logic for Batch 22 (core-batch22)

export function calcFenaFeurea(
  urineNa: number,
  serumCr: number,
  serumNa: number,
  urineCr: number
) {
  if (serumNa <= 0 || urineCr <= 0) return { fenaPct: 0 };
  const fenaPct = ((urineNa * serumCr) / (serumNa * urineCr)) * 100;
  return { fenaPct: Number(fenaPct.toFixed(3)) };
}

export function calcAaGradient(
  fio2Pct: number,
  pao2: number,
  paco2: number,
  ageYears: number,
  patmMmHg: number = 760
) {
  const fio2 = Math.min(1, Math.max(0.21, fio2Pct / 100));
  const pAlveolarO2 = fio2 * (patmMmHg - 47) - paco2 / 0.8;
  const aaGradient = pAlveolarO2 - pao2;
  const expectedNormalUpper = ageYears / 4 + 4;
  return {
    pAlveolarO2: Number(pAlveolarO2.toFixed(2)),
    aaGradient: Number(aaGradient.toFixed(2)),
    expectedNormalUpper: Number(expectedNormalUpper.toFixed(2)),
  };
}

export function calcSection194J(amount: number, isTechnical: boolean) {
  const rate = isTechnical ? 0.02 : 0.1;
  const tds = amount > 30000 ? amount * rate : 0;
  return { ratePct: rate * 100, tds, netPayable: amount - tds };
}

export function calcImportCustomsStack(
  cifValue: number,
  bcdPct: number,
  aidcPct: number,
  igstPct: number
) {
  const bcd = cifValue * (bcdPct / 100);
  const sws = bcd * 0.1;
  const aidc = cifValue * (aidcPct / 100);
  const igstBase = cifValue + bcd + sws + aidc;
  const igst = igstBase * (igstPct / 100);
  const totalDuty = bcd + sws + aidc + igst;
  return { bcd, sws, aidc, igst, totalDuty, landedCost: cifValue + totalDuty };
}

export function calcDeBroglieWavelength(massKg: number, velocityMs: number) {
  const h = 6.62607015e-34;
  const p = massKg * velocityMs;
  const lambdaM = p > 0 ? h / p : 0;
  return { momentumKgMs: p, wavelengthM: lambdaM, wavelengthNm: lambdaM * 1e9 };
}

export function calcRlcResonance(lHenry: number, cFarad: number, rOhm: number) {
  if (lHenry <= 0 || cFarad <= 0) return { f0Hz: 0, qFactor: 0, bandwidthHz: 0 };
  const f0Hz = 1 / (2 * Math.PI * Math.sqrt(lHenry * cFarad));
  const qFactor = rOhm > 0 ? (1 / rOhm) * Math.sqrt(lHenry / cFarad) : 0;
  const bandwidthHz = qFactor > 0 ? f0Hz / qFactor : 0;
  return { f0Hz, qFactor, bandwidthHz };
}

export function calcUniswapImpermanentLoss(priceRatio: number) {
  if (priceRatio <= 0) return { ilPct: 0 };
  const k = Math.sqrt(priceRatio);
  const il = (2 * k) / (1 + priceRatio) - 1;
  return { ilPct: Number((il * 100).toFixed(4)) };
}

export function calcCrc16Modbus(input: string): string {
  let crc = 0xffff;
  for (let i = 0; i < input.length; i++) {
    crc ^= input.charCodeAt(i);
    for (let j = 0; j < 8; j++) {
      if ((crc & 1) !== 0) {
        crc = (crc >> 1) ^ 0xa001;
      } else {
        crc = crc >> 1;
      }
    }
  }
  return '0x' + crc.toString(16).toUpperCase().padStart(4, '0');
}

export function calcAirPurifierCadr(
  areaSqFt: number,
  ceilingHeightFt: number,
  targetAch: number = 5
) {
  const volumeCuFt = areaSqFt * ceilingHeightFt;
  const requiredCadrCfm = (volumeCuFt * targetAch) / 60;
  const requiredCadrM3h = requiredCadrCfm * 1.69901;
  return {
    volumeCuFt: Number(volumeCuFt.toFixed(1)),
    requiredCadrCfm: Number(requiredCadrCfm.toFixed(1)),
    requiredCadrM3h: Number(requiredCadrM3h.toFixed(1)),
  };
}
