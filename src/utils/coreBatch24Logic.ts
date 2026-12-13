// Pure client-side calculation & utility logic for Batch 24 (core-batch24)

export function calcUsaFicaTax(grossAnnualUsd: number) {
  const oasdiCap = 168600;
  const oasdi = Math.min(grossAnnualUsd, oasdiCap) * 0.062;
  const medicare = grossAnnualUsd * 0.0145;
  const addlMedicare = Math.max(0, grossAnnualUsd - 200000) * 0.009;
  const totalFica = oasdi + medicare + addlMedicare;
  return {
    oasdi: Number(oasdi.toFixed(2)),
    medicare: Number((medicare + addlMedicare).toFixed(2)),
    totalFica: Number(totalFica.toFixed(2)),
  };
}

export function calcUkSdlt(priceGbp: number, isFirstTimeBuyer: boolean, isAdditional: boolean) {
  let tax = 0;
  if (isFirstTimeBuyer && !isAdditional && priceGbp <= 625000) {
    tax = Math.max(0, priceGbp - 425000) * 0.05;
  } else {
    const bands: [number, number][] = [
      [250000, 0],
      [925000, 0.05],
      [1500000, 0.1],
      [Infinity, 0.12],
    ];
    let prev = 0;
    for (const [limit, rate] of bands) {
      if (priceGbp > prev) {
        tax += (Math.min(priceGbp, limit) - prev) * rate;
        prev = limit;
      }
    }
  }
  if (isAdditional) tax += priceGbp * 0.05;
  return { priceGbp, sdltGbp: Math.round(tax) };
}

export function calcCanadaCmhc(homePriceCad: number, downPaymentPct: number) {
  const downPayment = homePriceCad * (downPaymentPct / 100);
  const loan = homePriceCad - downPayment;
  const rate =
    downPaymentPct >= 20 ? 0 : downPaymentPct >= 15 ? 0.028 : downPaymentPct >= 10 ? 0.031 : 0.04;
  const cmhcPremium = loan * rate;
  return { loanBase: loan, cmhcRatePct: rate * 100, cmhcPremium, totalMortgage: loan + cmhcPremium };
}

export function calcUaeGratuity(basicMonthlyAed: number, yearsOfService: number) {
  const dailyBasic = basicMonthlyAed / 30;
  const first5 = Math.min(5, Math.max(0, yearsOfService)) * 21 * dailyBasic;
  const beyond5 = Math.max(0, yearsOfService - 5) * 30 * dailyBasic;
  const raw = first5 + beyond5;
  const capped = Math.min(basicMonthlyAed * 24, raw);
  return { dailyBasic: Number(dailyBasic.toFixed(2)), gratuityAed: Number(capped.toFixed(2)) };
}

export function validateIbanMod97(rawIban: string) {
  const clean = rawIban.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}[0-9]{2}[A-Z0-9]{11,30}$/.test(clean)) {
    return { valid: false, country: clean.slice(0, 2) || '??', length: clean.length };
  }
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => (ch.charCodeAt(0) - 55).toString());
  let rem = 0;
  for (let i = 0; i < numeric.length; i++) {
    rem = (rem * 10 + Number(numeric[i])) % 97;
  }
  return { valid: rem === 1, country: clean.slice(0, 2), length: clean.length };
}

export function calcImperialVsUsMetric(liters: number) {
  return {
    liters,
    usGallons: Number((liters / 3.785411784).toFixed(4)),
    ukImperialGallons: Number((liters / 4.54609).toFixed(4)),
  };
}
