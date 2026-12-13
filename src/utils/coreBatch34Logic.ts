// Pure client-side calculation & utility logic for Batch 34 (core-batch34)

export function calcFranceQuotientFamilial(adults: number, children: number) {
  const base = adults >= 2 ? 2 : 1;
  const childParts = children <= 2 ? children * 0.5 : 1 + (children - 2) * 1;
  return { adults, children, partsFiscales: base + childParts };
}

export function calcAmazonTacos(adSpend: number, adSales: number, totalSales: number) {
  const acosPct = adSales > 0 ? (adSpend / adSales) * 100 : 0;
  const tacosPct = totalSales > 0 ? (adSpend / totalSales) * 100 : 0;
  return { acosPct: Number(acosPct.toFixed(2)), tacosPct: Number(tacosPct.toFixed(2)) };
}

export function calcCantileverBeamTip(loadN: number, lengthM: number, youngsGpa: number, inertiaMm4: number) {
  const ePa = youngsGpa * 1e9;
  const iM4 = inertiaMm4 * 1e-12;
  const maxMomentNm = loadN * lengthM;
  const tipDeflectionM = ePa > 0 && iM4 > 0 ? (loadN * Math.pow(lengthM, 3)) / (3 * ePa * iM4) : 0;
  return { maxMomentNm: Number(maxMomentNm.toFixed(2)), tipDeflectionMm: Number((tipDeflectionM * 1000).toFixed(3)) };
}

export function calcGuitarFretPositions(scaleLengthMm: number, frets: number = 24) {
  const positions: number[] = [];
  for (let n = 1; n <= Math.min(24, frets); n++) {
    const dist = scaleLengthMm - scaleLengthMm / Math.pow(2, n / 12);
    positions.push(Number(dist.toFixed(2)));
  }
  return { scaleLengthMm, fretCount: positions.length, fret1Mm: positions[0], fret12Mm: positions[11] ?? 0 };
}

export function calcDccAtmSavings(amountForeign: number, dccMarkupPct: number = 5.5) {
  const extraFee = amountForeign * (dccMarkupPct / 100);
  return { amountForeign, dccMarkupPct, savedByChoosingLocalCurrency: Number(extraFee.toFixed(2)) };
}
