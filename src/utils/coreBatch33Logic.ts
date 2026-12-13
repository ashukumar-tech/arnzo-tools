// Pure client-side calculation & utility logic for Batch 33 (core-batch33)

export function calcUkIhtTaperRelief(giftValueGbp: number, yearsBeforeDeath: number) {
  const nilRateBand = 325000;
  const taxableGift = Math.max(0, giftValueGbp - nilRateBand);
  const rate =
    yearsBeforeDeath < 3
      ? 0.4
      : yearsBeforeDeath < 4
      ? 0.32
      : yearsBeforeDeath < 5
      ? 0.24
      : yearsBeforeDeath < 6
      ? 0.16
      : yearsBeforeDeath < 7
      ? 0.08
      : 0;
  return { giftValueGbp, taxableGift, effectiveRatePct: rate * 100, ihtPayableGbp: Math.round(taxableGift * rate) };
}

export function calcRectToRoundDuct(widthIn: number, heightIn: number) {
  const num = Math.pow(widthIn * heightIn, 0.625);
  const den = Math.pow(widthIn + heightIn, 0.25);
  const equivDiaIn = den > 0 ? 1.3 * (num / den) : 0;
  return { widthIn, heightIn, equivRoundDiaIn: Number(equivDiaIn.toFixed(2)) };
}

export function calcSteinhartHartNtc(rOhm: number, r25Ohm: number = 10000, beta: number = 3950) {
  const t0 = 298.15;
  const invT = 1 / t0 + Math.log(Math.max(1, rOhm) / r25Ohm) / beta;
  const tempK = 1 / invT;
  const tempC = tempK - 273.15;
  return { rOhm, tempC: Number(tempC.toFixed(2)), tempF: Number(((tempC * 9) / 5 + 32).toFixed(2)) };
}

export function calcOneRepMax(weight: number, reps: number) {
  const r = Math.max(1, reps);
  const epley = r === 1 ? weight : weight * (1 + r / 30);
  const brzycki = r === 1 ? weight : weight * (36 / Math.max(1, 37 - r));
  return {
    weight,
    reps: r,
    epley1Rm: Number(epley.toFixed(1)),
    brzycki1Rm: Number(brzycki.toFixed(1)),
  };
}

export function calcToroidTurns(targetInductanceUh: number, alNhPerTurnSq: number) {
  const targetNh = targetInductanceUh * 1000;
  const turns = alNhPerTurnSq > 0 ? Math.sqrt(targetNh / alNhPerTurnSq) : 0;
  return { targetInductanceUh, alNhPerTurnSq, requiredTurns: Math.ceil(turns) };
}
