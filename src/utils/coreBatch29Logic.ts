// Pure client-side calculation & utility logic for Batch 29 (core-batch29)

export function calcUsaNiit38(magiUsd: number, netInvestmentIncomeUsd: number, thresholdUsd: number = 200000) {
  const excessMagi = Math.max(0, magiUsd - thresholdUsd);
  const taxableBase = Math.min(netInvestmentIncomeUsd, excessMagi);
  const niitTax = taxableBase * 0.038;
  return { magiUsd, thresholdUsd, taxableBase, niitTax: Number(niitTax.toFixed(2)) };
}

export function calcEvmMetrics(pv: number, ev: number, ac: number, bac: number) {
  const cpi = ac > 0 ? ev / ac : 0;
  const spi = pv > 0 ? ev / pv : 0;
  const eac = cpi > 0 ? bac / cpi : 0;
  return {
    cpi: Number(cpi.toFixed(3)),
    spi: Number(spi.toFixed(3)),
    eac: Number(eac.toFixed(2)),
  };
}

export function calcChilledWaterGpm(tonsCooling: number, deltaTF: number) {
  const gpm = deltaTF > 0 ? (24 * tonsCooling) / deltaTF : 0;
  const lps = gpm * 0.0630902;
  return { tonsCooling, deltaTF, gpm: Number(gpm.toFixed(2)), litersPerSec: Number(lps.toFixed(2)) };
}

export function calcCyclingTss(durationHours: number, normalizedPower: number, ftp: number) {
  const intensityFactor = ftp > 0 ? normalizedPower / ftp : 0;
  const tss = durationHours * intensityFactor * intensityFactor * 100;
  return {
    intensityFactor: Number(intensityFactor.toFixed(3)),
    tss: Math.round(tss),
    kjEstimate: Math.round(normalizedPower * durationHours * 3.6),
  };
}

export function calcPt100TempC(resistanceOhm: number) {
  const r0 = 100;
  const alpha = 0.00385;
  const tempC = (resistanceOhm - r0) / (r0 * alpha);
  return { resistanceOhm, tempC: Number(tempC.toFixed(2)), tempF: Number(((tempC * 9) / 5 + 32).toFixed(2)) };
}
