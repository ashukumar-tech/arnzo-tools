// Pure client-side calculation & utility logic for Batch 25 (core-batch25)

export function calcRussiaNdfl(annualRub: number) {
  const bands: [number, number][] = [
    [2400000, 0.13],
    [5000000, 0.15],
    [20000000, 0.18],
    [50000000, 0.2],
    [Infinity, 0.22],
  ];
  let tax = 0;
  let prev = 0;
  for (const [limit, rate] of bands) {
    if (annualRub > prev) {
      tax += (Math.min(annualRub, limit) - prev) * rate;
      prev = limit;
    }
  }
  return { annualRub, ndflTaxRub: Math.round(tax), netRub: Math.round(annualRub - tax) };
}

export function calcAirFreightChargeableWeight(
  actualKg: number,
  lengthCm: number,
  widthCm: number,
  heightCm: number
) {
  const volumetricKg = (lengthCm * widthCm * heightCm) / 6000;
  const chargeableKg = Math.max(actualKg, volumetricKg);
  return {
    actualKg,
    volumetricKg: Number(volumetricKg.toFixed(2)),
    chargeableKg: Number(chargeableKg.toFixed(2)),
  };
}

export function calcVesselSlowSteaming(
  baseFuelMtDay: number,
  baseSpeedKnots: number,
  newSpeedKnots: number
) {
  if (baseSpeedKnots <= 0) return { newFuelMtDay: 0, savingsPct: 0 };
  const ratio = Math.pow(newSpeedKnots / baseSpeedKnots, 3);
  const newFuelMtDay = baseFuelMtDay * ratio;
  const savingsPct = (1 - ratio) * 100;
  return {
    newFuelMtDay: Number(newFuelMtDay.toFixed(2)),
    savingsPct: Number(savingsPct.toFixed(1)),
  };
}

export function calcCoffeeExtractionYield(
  doseGrams: number,
  brewGrams: number,
  tdsPct: number
) {
  if (doseGrams <= 0) return { extractionYieldPct: 0 };
  const ey = (brewGrams * tdsPct) / doseGrams;
  return { extractionYieldPct: Number(ey.toFixed(2)) };
}

export function toBrailleGrade1(text: string): string {
  const map: Record<string, string> = {
    a: '⠁', b: '⠃', c: '⠉', d: '⠙', e: '⠑', f: '⠋', g: '⠛', h: '⠓', i: '⠊', j: '⠚',
    k: '⠅', l: '⠇', m: '⠍', n: '⠝', o: '⠕', p: '⠏', q: '⠟', r: '⠗', s: '⠎', t: '⠞',
    u: '⠥', v: '⠧', w: '⠺', x: '⠭', y: '⠽', z: '⠵', ' ': ' ',
  };
  return text
    .toLowerCase()
    .split('')
    .map((ch) => map[ch] ?? ch)
    .join('');
}

export function calcChineseZodiac(year: number) {
  const animals = ['Rat', 'Ox', 'Tiger', 'Rabbit', 'Dragon', 'Snake', 'Horse', 'Goat', 'Monkey', 'Rooster', 'Dog', 'Pig'];
  const elements = ['Wood', 'Fire', 'Earth', 'Metal', 'Water'];
  const idx = ((year - 4) % 12 + 12) % 12;
  const elemIdx = Math.floor((((year - 4) % 10 + 10) % 10) / 2);
  return { year, animal: animals[idx], element: elements[elemIdx] };
}
