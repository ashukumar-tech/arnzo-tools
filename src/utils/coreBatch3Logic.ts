/**
 * Pure, deterministic client-side logic for Batch 3 (15 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcSipStepUp(monthlySip: number, annualRatePct: number, years: number, stepUpPct: number) {
  if (monthlySip <= 0 || years <= 0 || annualRatePct < 0) throw new Error('Invalid SIP inputs.');
  const r = annualRatePct / 100 / 12;
  let balance = 0;
  let invested = 0;
  let currentSip = monthlySip;
  for (let y = 1; y <= years; y++) {
    for (let m = 1; m <= 12; m++) {
      balance = (balance + currentSip) * (1 + r);
      invested += currentSip;
    }
    currentSip *= 1 + stepUpPct / 100;
  }
  return { invested: Math.round(invested), maturity: Math.round(balance), gain: Math.round(balance - invested) };
}

export function calcSwp(corpus: number, monthlyWithdrawal: number, annualRatePct: number, years: number) {
  if (corpus <= 0 || monthlyWithdrawal < 0 || years <= 0) throw new Error('Invalid SWP inputs.');
  const r = annualRatePct / 100 / 12;
  let bal = corpus;
  let withdrawn = 0;
  for (let m = 0; m < years * 12; m++) {
    bal = bal * (1 + r) - monthlyWithdrawal;
    withdrawn += monthlyWithdrawal;
    if (bal <= 0) {
      bal = 0;
      break;
    }
  }
  return { finalBalance: Math.round(bal), totalWithdrawn: Math.round(withdrawn) };
}

export function calcPpf(yearlyDeposit: number, years = 15, ratePct = 7.1) {
  if (yearlyDeposit <= 0 || years <= 0) throw new Error('Invalid PPF inputs.');
  const r = ratePct / 100;
  let bal = 0;
  for (let y = 0; y < years; y++) bal = (bal + yearlyDeposit) * (1 + r);
  const invested = yearlyDeposit * years;
  return { invested: Math.round(invested), maturity: Math.round(bal), interest: Math.round(bal - invested) };
}

export function calcFdRd(principal: number, ratePct: number, years: number, mode: 'fd' | 'rd' = 'fd') {
  if (principal <= 0 || years <= 0 || ratePct < 0) throw new Error('Invalid FD/RD inputs.');
  const r = ratePct / 100;
  if (mode === 'fd') {
    const maturity = principal * Math.pow(1 + r / 4, 4 * years);
    return { invested: Math.round(principal), maturity: Math.round(maturity), interest: Math.round(maturity - principal) };
  }
  const n = years * 12;
  const i = r / 4;
  let bal = 0;
  for (let m = 1; m <= n; m++) bal += principal * Math.pow(1 + i, (n - m + 1) / 3);
  const invested = principal * n;
  return { invested: Math.round(invested), maturity: Math.round(bal), interest: Math.round(bal - invested) };
}

export function calcHraExemption(basicAnnual: number, hraReceived: number, rentPaid: number, isMetro: boolean) {
  if (basicAnnual <= 0 || hraReceived < 0 || rentPaid < 0) throw new Error('Invalid HRA inputs.');
  const metroLimit = basicAnnual * (isMetro ? 0.5 : 0.4);
  const rentExcess = Math.max(0, rentPaid - basicAnnual * 0.1);
  const exempt = Math.max(0, Math.min(hraReceived, metroLimit, rentExcess));
  return { exempt: Math.round(exempt), taxableHra: Math.round(Math.max(0, hraReceived - exempt)) };
}

export function numberToIndianWords(num: number): string {
  if (!Number.isFinite(num) || num < 0) throw new Error('Enter a non-negative finite number.');
  const n = Math.floor(num);
  if (n === 0) return 'Zero';
  const ones = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const two = (v: number): string => (v < 20 ? ones[v] : `${tens[Math.floor(v / 10)]}${v % 10 ? ' ' + ones[v % 10] : ''}`).trim();
  const parts: string[] = [];
  const crore = Math.floor(n / 10000000);
  const lakh = Math.floor((n % 10000000) / 100000);
  const thousand = Math.floor((n % 100000) / 1000);
  const hundred = Math.floor((n % 1000) / 100);
  const rest = n % 100;
  if (crore) parts.push(`${two(crore)} Crore`);
  if (lakh) parts.push(`${two(lakh)} Lakh`);
  if (thousand) parts.push(`${two(thousand)} Thousand`);
  if (hundred) parts.push(`${ones[hundred]} Hundred`);
  if (rest) parts.push(two(rest));
  return parts.join(' ').trim();
}

export function validatePanIfsc(pan: string, ifsc: string) {
  const panClean = pan.trim().toUpperCase();
  const ifscClean = ifsc.trim().toUpperCase();
  return {
    panValid: panClean ? /^[A-Z]{5}[0-9]{4}[A-Z]$/.test(panClean) : null,
    ifscValid: ifscClean ? /^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifscClean) : null,
    note: 'Offline structural format check only — no live database lookup.',
  };
}

export function matrix2x2DetInverse(a: number, b: number, c: number, d: number) {
  const det = a * d - b * c;
  if (det === 0) return { det: 0, inverse: null };
  return {
    det,
    inverse: [
      [Number((d / det).toFixed(4)), Number((-b / det).toFixed(4))],
      [Number((-c / det).toFixed(4)), Number((a / det).toFixed(4))],
    ],
  };
}

export function solveLinear2x2(a1: number, b1: number, c1: number, a2: number, b2: number, c2: number) {
  const det = a1 * b2 - a2 * b1;
  if (det === 0) throw new Error('No unique solution (determinant is 0).');
  return {
    x: Number(((c1 * b2 - c2 * b1) / det).toFixed(6)),
    y: Number(((a1 * c2 - a2 * c1) / det).toFixed(6)),
  };
}

export function generateTruthTable(vars: string[], op: 'AND' | 'OR' | 'XOR' | 'NAND' | 'NOR'): Array<Record<string, number>> {
  const count = Math.min(4, Math.max(1, vars.length));
  const rows: Array<Record<string, number>> = [];
  for (let i = 0; i < 1 << count; i++) {
    const bits = Array.from({ length: count }, (_, idx) => (i >> (count - 1 - idx)) & 1);
    let out = bits[0];
    for (let j = 1; j < bits.length; j++) {
      if (op === 'AND' || op === 'NAND') out = out & bits[j];
      else if (op === 'OR' || op === 'NOR') out = out | bits[j];
      else out = out ^ bits[j];
    }
    if (op === 'NAND' || op === 'NOR') out = out ? 0 : 1;
    const row: Record<string, number> = {};
    bits.forEach((b, idx) => (row[vars[idx] || `V${idx}`] = b));
    row.OUT = out;
    rows.push(row);
  }
  return rows;
}

export function binomialPmf(n: number, k: number, p: number): number {
  if (n < 0 || k < 0 || k > n || p < 0 || p > 1) throw new Error('Invalid Binomial parameters.');
  const comb = (nn: number, kk: number): number => {
    let res = 1;
    for (let i = 1; i <= kk; i++) res = (res * (nn - i + 1)) / i;
    return res;
  };
  return Number((comb(n, k) * Math.pow(p, k) * Math.pow(1 - p, n - k)).toFixed(6));
}

export function decodeResistor4Band(b1: number, b2: number, multPow: number, tolPct = 5) {
  if (b1 < 0 || b1 > 9 || b2 < 0 || b2 > 9) throw new Error('Invalid digit band.');
  const ohms = (b1 * 10 + b2) * Math.pow(10, multPow);
  return { ohms, formatted: ohms >= 1e6 ? `${ohms / 1e6} MΩ` : ohms >= 1e3 ? `${ohms / 1e3} kΩ` : `${ohms} Ω`, tolerance: `±${tolPct}%` };
}

export function solveOhmsLaw(v?: number, i?: number, r?: number, p?: number) {
  if (v !== undefined && i !== undefined) return { V: v, I: i, R: v / i, P: v * i };
  if (v !== undefined && r !== undefined) return { V: v, I: v / r, R: r, P: (v * v) / r };
  if (i !== undefined && r !== undefined) return { V: i * r, I: i, R: r, P: i * i * r };
  if (p !== undefined && v !== undefined) return { V: v, I: p / v, R: (v * v) / p, P: p };
  throw new Error('Provide any two known values (V, I, R, or P).');
}

export function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(lat2 - lat1);
  const dLon = rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(dLon / 2) ** 2;
  return Number((6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(3));
}
