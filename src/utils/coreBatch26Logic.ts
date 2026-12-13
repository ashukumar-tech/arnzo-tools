// Pure client-side calculation & utility logic for Batch 26 (core-batch26)

export function calcIrelandPaye(grossEur: number) {
  const cutoff = 42000;
  const incomeTax = Math.min(grossEur, cutoff) * 0.2 + Math.max(0, grossEur - cutoff) * 0.4;
  const credits = 3750;
  const netTax = Math.max(0, incomeTax - credits);
  const prsi = grossEur * 0.041;
  const usc =
    Math.min(grossEur, 12012) * 0.005 +
    Math.max(0, Math.min(grossEur, 25760) - 12012) * 0.02 +
    Math.max(0, Math.min(grossEur, 70044) - 25760) * 0.04 +
    Math.max(0, grossEur - 70044) * 0.08;
  return {
    grossEur,
    netTaxEur: Math.round(netTax),
    prsiEur: Math.round(prsi),
    uscEur: Math.round(usc),
    netEur: Math.round(grossEur - netTax - prsi - usc),
  };
}

export function calcBrewsterAngle(n1: number, n2: number) {
  const angleRad = Math.atan(n2 / Math.max(1e-6, n1));
  return { n1, n2, brewsterDeg: Number(((angleRad * 180) / Math.PI).toFixed(2)) };
}

export function calcMohrsCircle2D(sigmaX: number, sigmaY: number, tauXy: number) {
  const avg = (sigmaX + sigmaY) / 2;
  const r = Math.sqrt(Math.pow((sigmaX - sigmaY) / 2, 2) + tauXy * tauXy);
  return {
    sigma1: Number((avg + r).toFixed(2)),
    sigma2: Number((avg - r).toFixed(2)),
    tauMax: Number(r.toFixed(2)),
  };
}

export function calcRowing500mWatts(paceSecondsPer500m: number) {
  const pacePerMeter = paceSecondsPer500m / 500;
  const watts = 2.8 / Math.pow(Math.max(0.1, pacePerMeter), 3);
  return { paceSecondsPer500m, watts: Number(watts.toFixed(1)), projected2kSec: paceSecondsPer500m * 4 };
}

export function calcStandardDrinks(volumeMl: number, abvPct: number) {
  const pureAlcoholGrams = volumeMl * (abvPct / 100) * 0.789;
  return {
    pureAlcoholGrams: Number(pureAlcoholGrams.toFixed(1)),
    usDrinks14g: Number((pureAlcoholGrams / 14).toFixed(2)),
    ukUnits8g: Number((pureAlcoholGrams / 8).toFixed(2)),
    euAuDrinks10g: Number((pureAlcoholGrams / 10).toFixed(2)),
  };
}
