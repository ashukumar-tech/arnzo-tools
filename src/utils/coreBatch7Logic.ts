/**
 * Pure, deterministic client-side logic for Batch 7 (45 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcPxToRemClamp(px: number, minVw = 375, maxVw = 1280, minPx = 16, maxPx = 32) {
  const rem = Number((px / 16).toFixed(4));
  const slope = (maxPx - minPx) / (maxVw - minVw);
  const yAxis = -minVw * slope + minPx;
  const clamp = `clamp(${(minPx / 16).toFixed(3)}rem, ${(yAxis / 16).toFixed(3)}rem + ${(slope * 100).toFixed(3)}vw, ${(maxPx / 16).toFixed(3)}rem)`;
  return { px, rem: `${rem}rem`, clamp };
}

export function calcProjectileMotion(v0: number, angleDeg: number, h0 = 0) {
  const g = 9.80665;
  const rad = (angleDeg * Math.PI) / 180;
  const vx = v0 * Math.cos(rad);
  const vy = v0 * Math.sin(rad);
  const tFlight = (vy + Math.sqrt(vy * vy + 2 * g * h0)) / g;
  const maxHeight = h0 + (vy * vy) / (2 * g);
  const range = vx * tFlight;
  return { maxHeightM: Number(maxHeight.toFixed(3)), timeOfFlightS: Number(tFlight.toFixed(3)), rangeM: Number(range.toFixed(3)) };
}

export function calcKineticPotential(massKg: number, velocityMs: number, heightM: number) {
  const g = 9.80665;
  return { keJoules: Number((0.5 * massKg * velocityMs * velocityMs).toFixed(3)), peJoules: Number((massKg * g * heightM).toFixed(3)) };
}

export function calcIdealGasP(n: number, tKelvin: number, vLiters: number) {
  if (vLiters <= 0) throw new Error('Volume must be positive.');
  const R = 0.082057;
  return { pressureAtm: Number(((n * R * tKelvin) / vLiters).toFixed(4)) };
}

export function calcPhPoh(ph: number) {
  const poh = Number((14 - ph).toFixed(3));
  const hConc = Math.pow(10, -ph).toExponential(3);
  return { pH: ph, pOH: poh, hPlusMolL: hConc, classification: ph < 7 ? 'Acidic' : ph > 7 ? 'Basic' : 'Neutral' };
}

export function calcHalfLife(initial: number, elapsed: number, halfLife: number) {
  if (halfLife <= 0) throw new Error('Half-life must be positive.');
  const remaining = initial * Math.pow(0.5, elapsed / halfLife);
  return { remaining: Number(remaining.toFixed(4)), lambda: Number((Math.LN2 / halfLife).toFixed(6)) };
}

export function calcHeronTriangle(a: number, b: number, c: number) {
  if (a + b <= c || a + c <= b || b + c <= a) throw new Error('Invalid triangle sides.');
  const s = (a + b + c) / 2;
  const area = Math.sqrt(s * (s - a) * (s - b) * (s - c));
  return { perimeter: a + b + c, area: Number(area.toFixed(4)) };
}

export function calcNprNcr(n: number, r: number) {
  if (n < 0 || r < 0 || r > n) throw new Error('Require 0 <= r <= n.');
  const fact = (k: number): bigint => {
    let res = 1n;
    for (let i = 2n; i <= BigInt(k); i++) res *= i;
    return res;
  };
  const nPr = fact(n) / fact(n - r);
  const nCr = nPr / fact(r);
  return { nPr: nPr.toString(), nCr: nCr.toString() };
}

export function calcJewelleryBill(weightG: number, ratePerG: number, makingPct = 12) {
  const metalValue = weightG * ratePerG;
  const making = metalValue * (makingPct / 100);
  const subtotal = metalValue + making;
  const gst = subtotal * 0.03;
  return { metalValue: Math.round(metalValue), makingCharges: Math.round(making), gst3Pct: Math.round(gst), total: Math.round(subtotal + gst) };
}

export function calcEvCharging(batteryKwh: number, chargerKw: number, ratePerKwh = 8) {
  if (chargerKw <= 0) throw new Error('Charger kW must be positive.');
  const hours = batteryKwh / chargerKw;
  return { timeHours: Number(hours.toFixed(2)), cost: Number((batteryKwh * ratePerKwh).toFixed(2)) };
}
