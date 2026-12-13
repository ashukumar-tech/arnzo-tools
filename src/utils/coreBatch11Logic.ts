/**
 * Pure, deterministic client-side logic for Batch 11 (50 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcHyperfocalDof(focalMm: number, fStop: number, cocMm = 0.03) {
  if (focalMm <= 0 || fStop <= 0) throw new Error('Focal length and f-stop must be positive.');
  const hMm = (focalMm * focalMm) / (fStop * cocMm) + focalMm;
  return { hyperfocalM: Number((hMm / 1000).toFixed(2)) };
}

export function calcRebarWeight(diameterMm: number, lengthM = 12) {
  const unitKgPerM = (diameterMm * diameterMm) / 162;
  return { unitKgPerM: Number(unitKgPerM.toFixed(3)), totalKg: Number((unitKgPerM * lengthM).toFixed(2)) };
}

export function calcDewPoint(tempC: number, rhPct: number) {
  const a = 17.625;
  const b = 243.04;
  const alpha = Math.log(Math.max(1, rhPct) / 100) + (a * tempC) / (b + tempC);
  const dp = (b * alpha) / (a - alpha);
  return { dewPointC: Number(dp.toFixed(2)) };
}

export function calcAttendance75(attended: number, total: number) {
  if (total <= 0) throw new Error('Total classes must be positive.');
  const pct = (attended / total) * 100;
  const needed = pct < 75 ? Math.ceil((0.75 * total - attended) / 0.25) : 0;
  const canMiss = pct >= 75 ? Math.floor(attended / 0.75 - total) : 0;
  return { currentPct: Number(pct.toFixed(2)), classesNeededFor75: needed, safeBunksRemaining: canMiss };
}

export function calcFireTarget(annualExpenses: number) {
  return {
    leanFire: Math.round(annualExpenses * 20),
    regularFire_4pct: Math.round(annualExpenses * 25),
    fatFire: Math.round(annualExpenses * 33.33),
  };
}

export function calcUtf16Bytes(text: string) {
  const bytes = text.length * 2;
  return { chars: text.length, utf16Bytes: bytes, pctOf5MB: Number(((bytes / (5 * 1024 * 1024)) * 100).toFixed(4)) };
}
