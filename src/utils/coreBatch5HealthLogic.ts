/**
 * Pure, deterministic client-side Health, Fitness & Medical formulas for Batch 5.
 */

export function calcNavyBodyFat(sex: 'male' | 'female', waistCm: number, neckCm: number, heightCm: number, hipCm = 0) {
  if (waistCm <= 0 || neckCm <= 0 || heightCm <= 0) throw new Error('Enter positive measurements.');
  const bf =
    sex === 'male'
      ? 495 / (1.0324 - 0.19077 * Math.log10(waistCm - neckCm) + 0.15456 * Math.log10(heightCm)) - 450
      : 495 / (1.29579 - 0.35004 * Math.log10(waistCm + hipCm - neckCm) + 0.221 * Math.log10(heightCm)) - 450;
  return { bodyFatPct: Number(Math.max(2, Math.min(60, bf)).toFixed(1)) };
}

export function calcIdealBodyWeight(sex: 'male' | 'female', heightCm: number) {
  const inchesOver60 = Math.max(0, heightCm / 2.54 - 60);
  return {
    devineKg: Number(((sex === 'male' ? 50 : 45.5) + 2.3 * inchesOver60).toFixed(1)),
    robinsonKg: Number(((sex === 'male' ? 52 : 49) + (sex === 'male' ? 1.9 : 1.7) * inchesOver60).toFixed(1)),
    millerKg: Number(((sex === 'male' ? 56.2 : 53.1) + (sex === 'male' ? 1.41 : 1.36) * inchesOver60).toFixed(1)),
    hamwiKg: Number(((sex === 'male' ? 48 : 45.5) + (sex === 'male' ? 2.7 : 2.2) * inchesOver60).toFixed(1)),
  };
}

export function calcMacroSplit(calories: number, goal: 'cut' | 'maintain' | 'bulk') {
  const ratios = goal === 'cut' ? [0.4, 0.35, 0.25] : goal === 'bulk' ? [0.3, 0.45, 0.25] : [0.3, 0.4, 0.3];
  return {
    proteinG: Math.round((calories * ratios[0]) / 4),
    carbsG: Math.round((calories * ratios[1]) / 4),
    fatG: Math.round((calories * ratios[2]) / 9),
  };
}

export function calcSleepCycles(wakeTimeHHMM: string) {
  const [h, m] = wakeTimeHHMM.split(':').map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) throw new Error('Use HH:MM format.');
  const baseMins = h * 60 + m - 15;
  return [6, 5, 4].map((cycles) => {
    const mins = ((baseMins - cycles * 90) % 1440 + 1440) % 1440;
    return `${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')} (${cycles} cycles)`;
  });
}

export function calcOneRepMax(weight: number, reps: number) {
  if (weight <= 0 || reps <= 0) throw new Error('Weight and reps must be positive.');
  return {
    epley: Number((weight * (1 + reps / 30)).toFixed(1)),
    brzycki: Number((weight * (36 / (37 - Math.min(36, reps)))).toFixed(1)),
    lombardi: Number((weight * Math.pow(reps, 0.1)).toFixed(1)),
  };
}

export function calcMap(systolic: number, diastolic: number) {
  return {
    mapMmHg: Number((diastolic + (systolic - diastolic) / 3).toFixed(1)),
    pulsePressure: systolic - diastolic,
  };
}

export function calcEgfrCockcroft(age: number, weightKg: number, scrMgDl: number, sex: 'male' | 'female') {
  if (age <= 0 || weightKg <= 0 || scrMgDl <= 0) throw new Error('Invalid clinical inputs.');
  const crcl = (((140 - age) * weightKg) / (72 * scrMgDl)) * (sex === 'female' ? 0.85 : 1);
  return { cockcroftGaultMlMin: Number(crcl.toFixed(1)), disclaimer: 'Educational estimate only — consult a clinician.' };
}

export function calcWaistRatios(waistCm: number, hipCm: number, heightCm: number) {
  return {
    whr: Number((waistCm / hipCm).toFixed(2)),
    whtr: Number((waistCm / heightCm).toFixed(2)),
  };
}
