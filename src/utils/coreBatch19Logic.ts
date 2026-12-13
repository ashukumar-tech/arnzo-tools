/**
 * Pure, deterministic client-side logic for Batch 19 (80 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcLithiumPack(series: number, parallel: number, cellMah = 2500, cellV = 3.6) {
  const nomV = series * cellV;
  const ah = (parallel * cellMah) / 1000;
  return { nominalV: Number(nomV.toFixed(1)), maxV: Number((series * 4.2).toFixed(1)), totalAh: Number(ah.toFixed(2)), totalKwh: Number(((nomV * ah) / 1000).toFixed(3)) };
}

export function calcFriedewaldLdl(tc: number, hdl: number, tg: number) {
  return { ldlMgDl: Number((tc - hdl - tg / 5).toFixed(1)), nonHdl: tc - hdl };
}

export function calcQtcBazett(qtMs: number, hrBpm: number) {
  if (hrBpm <= 0) throw new Error('Heart rate must be positive.');
  const rr = 60 / hrBpm;
  return { bazettMs: Math.round(qtMs / Math.sqrt(rr)), fridericiaMs: Math.round(qtMs / Math.cbrt(rr)) };
}

export function calcCpCpk(usl: number, lsl: number, mean: number, sd: number) {
  if (sd <= 0 || usl <= lsl) throw new Error('Require SD > 0 and USL > LSL.');
  const cp = (usl - lsl) / (6 * sd);
  const cpk = Math.min((usl - mean) / (3 * sd), (mean - lsl) / (3 * sd));
  return { cp: Number(cp.toFixed(3)), cpk: Number(cpk.toFixed(3)) };
}

export function countSpfLookups(spfRecord: string) {
  const tokens = spfRecord.trim().split(/\s+/);
  const lookupTokens = tokens.filter((t) => /^(include:|a[:/]?|mx[:/]?|ptr[:/]?|exists:|redirect=)/i.test(t));
  return { totalLookups: lookupTokens.length, exceedsRfcLimit10: lookupTokens.length > 10, mechanisms: lookupTokens };
}
