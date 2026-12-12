import { useEffect, useMemo, useState } from 'react';
import { Check, Copy } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/format';

interface FieldDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'date';
  defaultValue: string;
}

interface CalcResultRow {
  label: string;
  value: string;
  highlight?: boolean;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(Math.trunc(a));
  let y = Math.abs(Math.trunc(b));
  while (y !== 0) {
    [x, y] = [y, x % y];
  }
  return x || 1;
}

function isPrimeInt(n: number): boolean {
  if (n < 2 || !Number.isInteger(n)) return false;
  if (n === 2) return true;
  if (n % 2 === 0) return false;
  for (let i = 3; i * i <= n; i += 2) {
    if (n % i === 0) return false;
  }
  return true;
}

function primeFactors(n: number): number[] {
  let val = Math.floor(Math.abs(n));
  if (val < 2) return [];
  const factors: number[] = [];
  while (val % 2 === 0) {
    factors.push(2);
    val /= 2;
  }
  for (let d = 3; d * d <= val; d += 2) {
    while (val % d === 0) {
      factors.push(d);
      val /= d;
    }
  }
  if (val > 2) factors.push(val);
  return factors;
}

const fmt = (n: number, dec = 4) =>
  Number.isFinite(n) ? Number(n.toFixed(dec)).toLocaleString('en-US', { maximumFractionDigits: dec }) : '—';

function getFieldsForPreset(preset: string): FieldDef[] {
  const today = new Date().toISOString().slice(0, 10);
  switch (preset) {
    case 'percent-of-number':
      return [
        { key: 'a', label: 'Percentage (%)', type: 'number', defaultValue: '15' },
        { key: 'b', label: 'Base number', type: 'number', defaultValue: '240' },
      ];
    case 'percent-increase':
    case 'percent-decrease':
    case 'discount-calculator':
    case 'sales-tax-gst':
    case 'commission-calc':
      return [
        { key: 'a', label: 'Base amount', type: 'number', defaultValue: '100' },
        { key: 'b', label: 'Rate (%)', type: 'number', defaultValue: '18' },
      ];
    case 'percent-change':
    case 'percent-difference':
    case 'roi-calculator':
      return [
        { key: 'a', label: 'Initial value', type: 'number', defaultValue: '120' },
        { key: 'b', label: 'Final value', type: 'number', defaultValue: '165' },
      ];
    case 'tip-split-calculator':
      return [
        { key: 'a', label: 'Bill subtotal', type: 'number', defaultValue: '85' },
        { key: 'b', label: 'Tip (%)', type: 'number', defaultValue: '18' },
        { key: 'c', label: 'Number of people', type: 'number', defaultValue: '3' },
      ];
    case 'profit-margin-calc':
    case 'markup-calculator':
      return [
        { key: 'a', label: 'Cost ($)', type: 'number', defaultValue: '40' },
        { key: 'b', label: preset === 'markup-calculator' ? 'Markup (%)' : 'Revenue ($)', type: 'number', defaultValue: preset === 'markup-calculator' ? '50' : '65' },
      ];
    case 'break-even-calc':
      return [
        { key: 'a', label: 'Fixed costs ($)', type: 'number', defaultValue: '5000' },
        { key: 'b', label: 'Selling price per unit ($)', type: 'number', defaultValue: '50' },
        { key: 'c', label: 'Variable cost per unit ($)', type: 'number', defaultValue: '20' },
      ];
    case 'unit-price-compare':
      return [
        { key: 'a', label: 'Option A price ($)', type: 'number', defaultValue: '4.50' },
        { key: 'b', label: 'Option A units (g/ml/qty)', type: 'number', defaultValue: '500' },
        { key: 'c', label: 'Option B price ($)', type: 'number', defaultValue: '7.20' },
        { key: 'd', label: 'Option B units (g/ml/qty)', type: 'number', defaultValue: '900' },
      ];
    case 'loan-emi-calculator':
    case 'mortgage-payment-calc':
      return [
        { key: 'a', label: 'Loan principal ($)', type: 'number', defaultValue: '250000' },
        { key: 'b', label: 'Annual interest rate (%)', type: 'number', defaultValue: '6.5' },
        { key: 'c', label: 'Term (years)', type: 'number', defaultValue: '15' },
      ];
    case 'compound-interest-calc':
    case 'simple-interest-calc':
    case 'inflation-purchasing-power':
      return [
        { key: 'a', label: 'Principal amount ($)', type: 'number', defaultValue: '10000' },
        { key: 'b', label: 'Annual rate (%)', type: 'number', defaultValue: '7' },
        { key: 'c', label: 'Years', type: 'number', defaultValue: '10' },
      ];
    case 'cagr-calculator':
      return [
        { key: 'a', label: 'Beginning value', type: 'number', defaultValue: '10000' },
        { key: 'b', label: 'Ending value', type: 'number', defaultValue: '22000' },
        { key: 'c', label: 'Number of years', type: 'number', defaultValue: '5' },
      ];
    case 'savings-goal-calc':
      return [
        { key: 'a', label: 'Target savings goal ($)', type: 'number', defaultValue: '20000' },
        { key: 'b', label: 'Months', type: 'number', defaultValue: '24' },
      ];
    case 'rule-of-72-calc':
      return [{ key: 'a', label: 'Expected annual return (%)', type: 'number', defaultValue: '8' }];
    case 'hourly-to-salary':
    case 'overtime-pay-calc':
      return [
        { key: 'a', label: 'Hourly rate ($)', type: 'number', defaultValue: '35' },
        { key: 'b', label: preset === 'overtime-pay-calc' ? 'Total weekly hours' : 'Hours per week', type: 'number', defaultValue: preset === 'overtime-pay-calc' ? '48' : '40' },
      ];
    case 'salary-to-hourly':
    case 'freelance-day-rate':
      return [
        { key: 'a', label: 'Annual target ($)', type: 'number', defaultValue: '85000' },
        { key: 'b', label: 'Hours per week', type: 'number', defaultValue: '40' },
      ];
    case 'monthly-to-weekly-pay':
      return [{ key: 'a', label: 'Monthly pay ($)', type: 'number', defaultValue: '5000' }];
    case 'circle-area-calc':
    case 'sphere-volume-calc':
    case 'cube-volume-calc':
      return [{ key: 'a', label: preset === 'cube-volume-calc' ? 'Side length' : 'Radius (r)', type: 'number', defaultValue: '5' }];
    case 'cylinder-volume-calc':
    case 'cone-volume-calc':
    case 'triangle-area-calc':
    case 'ellipse-area-calc':
      return [
        { key: 'a', label: preset === 'triangle-area-calc' ? 'Base' : preset === 'ellipse-area-calc' ? 'Semi-major axis (a)' : 'Radius (r)', type: 'number', defaultValue: '6' },
        { key: 'b', label: preset === 'ellipse-area-calc' ? 'Semi-minor axis (b)' : 'Height (h)', type: 'number', defaultValue: '10' },
      ];
    case 'rectangular-prism-calc':
      return [
        { key: 'a', label: 'Length', type: 'number', defaultValue: '10' },
        { key: 'b', label: 'Width', type: 'number', defaultValue: '6' },
        { key: 'c', label: 'Height', type: 'number', defaultValue: '4' },
      ];
    case 'pythagorean-calc':
      return [
        { key: 'a', label: 'Side a', type: 'number', defaultValue: '3' },
        { key: 'b', label: 'Side b', type: 'number', defaultValue: '4' },
      ];
    case 'trapezoid-area-calc':
      return [
        { key: 'a', label: 'Base a', type: 'number', defaultValue: '8' },
        { key: 'b', label: 'Base b', type: 'number', defaultValue: '12' },
        { key: 'c', label: 'Height h', type: 'number', defaultValue: '5' },
      ];
    case 'polygon-angles-calc':
      return [{ key: 'a', label: 'Number of sides (N ≥ 3)', type: 'number', defaultValue: '6' }];
    case 'distance-2d-calc':
    case 'slope-line-calc':
      return [
        { key: 'a', label: 'x₁', type: 'number', defaultValue: '2' },
        { key: 'b', label: 'y₁', type: 'number', defaultValue: '3' },
        { key: 'c', label: 'x₂', type: 'number', defaultValue: '10' },
        { key: 'd', label: 'y₂', type: 'number', defaultValue: '9' },
      ];
    case 'quadratic-solver':
      return [
        { key: 'a', label: 'Coefficient a', type: 'number', defaultValue: '1' },
        { key: 'b', label: 'Coefficient b', type: 'number', defaultValue: '-5' },
        { key: 'c', label: 'Constant c', type: 'number', defaultValue: '6' },
      ];
    case 'mean-median-mode':
    case 'std-dev-calculator':
      return [{ key: 'text', label: 'Comma-separated numbers', type: 'text', defaultValue: '12, 15, 18, 22, 22, 29, 34' }];
    case 'weighted-average-calc':
      return [
        { key: 'text', label: 'Pairs (value:weight, comma-separated)', type: 'text', defaultValue: '90:0.4, 82:0.3, 95:0.3' }];
    case 'ratio-proportion-calc':
      return [
        { key: 'a', label: 'A', type: 'number', defaultValue: '16' },
        { key: 'b', label: 'B', type: 'number', defaultValue: '9' },
        { key: 'c', label: 'C (finds X in A:B = C:X)', type: 'number', defaultValue: '1920' },
      ];
    case 'prime-checker':
    case 'prime-factorization':
    case 'factorial-calculator':
    case 'fibonacci-generator':
      return [{ key: 'a', label: 'Integer N', type: 'number', defaultValue: preset === 'factorial-calculator' ? '12' : preset === 'fibonacci-generator' ? '15' : '84' }];
    case 'gcd-lcm-calculator':
    case 'modulo-calculator':
    case 'power-exponent-calc':
    case 'root-calculator':
    case 'random-number-gen':
      return [
        { key: 'a', label: preset === 'root-calculator' ? 'Value (x)' : preset === 'random-number-gen' ? 'Minimum' : 'First number', type: 'number', defaultValue: preset === 'random-number-gen' ? '1' : '48' },
        { key: 'b', label: preset === 'root-calculator' ? 'Root degree (n)' : preset === 'random-number-gen' ? 'Maximum' : 'Second number', type: 'number', defaultValue: preset === 'root-calculator' ? '2' : preset === 'random-number-gen' ? '100' : '18' },
      ];
    case 'logarithm-calculator':
      return [{ key: 'a', label: 'Positive number (x > 0)', type: 'number', defaultValue: '100' }];
    case 'age-calculator':
    case 'countdown-days-calc':
      return [{ key: 'dateA', label: preset === 'age-calculator' ? 'Birth date' : 'Target date', type: 'date', defaultValue: preset === 'age-calculator' ? '1998-06-15' : '2027-01-01' }];
    case 'date-difference-calc':
    case 'business-days-calc':
      return [
        { key: 'dateA', label: 'Start date', type: 'date', defaultValue: '2026-01-01' },
        { key: 'dateB', label: 'End date', type: 'date', defaultValue: today },
      ];
    case 'add-days-date-calc':
      return [
        { key: 'dateA', label: 'Base date', type: 'date', defaultValue: today },
        { key: 'a', label: 'Days to add (negative to subtract)', type: 'number', defaultValue: '30' },
      ];
    case 'time-duration-adder':
      return [
        { key: 'a', label: 'Duration 1 (hours)', type: 'number', defaultValue: '2' },
        { key: 'b', label: 'Duration 1 (minutes)', type: 'number', defaultValue: '45' },
        { key: 'c', label: 'Duration 2 (hours)', type: 'number', defaultValue: '1' },
        { key: 'd', label: 'Duration 2 (minutes)', type: 'number', defaultValue: '35' },
      ];
    case 'pace-speed-calc':
      return [
        { key: 'a', label: 'Distance (km)', type: 'number', defaultValue: '10' },
        { key: 'b', label: 'Total time (minutes)', type: 'number', defaultValue: '48' },
      ];
    case 'fuel-trip-cost-calc':
      return [
        { key: 'a', label: 'Trip distance (km)', type: 'number', defaultValue: '320' },
        { key: 'b', label: 'Consumption (L / 100km)', type: 'number', defaultValue: '7.2' },
        { key: 'c', label: 'Fuel price per liter ($)', type: 'number', defaultValue: '1.65' },
      ];
    case 'electricity-cost-calc':
      return [
        { key: 'a', label: 'Appliance power (Watts)', type: 'number', defaultValue: '1200' },
        { key: 'b', label: 'Hours used per day', type: 'number', defaultValue: '4' },
        { key: 'c', label: 'Rate per kWh ($)', type: 'number', defaultValue: '0.15' },
      ];
    case 'aspect-ratio-calc':
      return [
        { key: 'a', label: 'Width (px)', type: 'number', defaultValue: '1920' },
        { key: 'b', label: 'Height (px)', type: 'number', defaultValue: '1080' },
      ];
    case 'screen-ppi-calc':
      return [
        { key: 'a', label: 'Horizontal pixels', type: 'number', defaultValue: '2560' },
        { key: 'b', label: 'Vertical pixels', type: 'number', defaultValue: '1440' },
        { key: 'c', label: 'Diagonal size (inches)', type: 'number', defaultValue: '27' },
      ];
    case 'download-time-calc':
      return [
        { key: 'a', label: 'File size (MB)', type: 'number', defaultValue: '2048' },
        { key: 'b', label: 'Download speed (Mbps)', type: 'number', defaultValue: '100' },
      ];
    case 'reading-time-calc':
      return [
        { key: 'a', label: 'Word count', type: 'number', defaultValue: '1500' },
        { key: 'b', label: 'Reading speed (WPM)', type: 'number', defaultValue: '200' },
      ];
    case 'bmi-calculator':
    case 'ideal-weight-range':
      return [
        { key: 'a', label: 'Height (cm)', type: 'number', defaultValue: '175' },
        ...(preset === 'bmi-calculator' ? [{ key: 'b', label: 'Weight (kg)', type: 'number' as const, defaultValue: '70' }] : []),
      ];
    case 'bmr-calculator':
    case 'tdee-calculator':
      return [
        { key: 'a', label: 'Weight (kg)', type: 'number', defaultValue: '70' },
        { key: 'b', label: 'Height (cm)', type: 'number', defaultValue: '175' },
        { key: 'c', label: 'Age (years)', type: 'number', defaultValue: '28' },
      ];
    case 'water-intake-calc':
      return [{ key: 'a', label: 'Body weight (kg)', type: 'number', defaultValue: '70' }];
    case 'dog-age-calc':
      return [{ key: 'a', label: 'Pet age (years)', type: 'number', defaultValue: '4' }];
    case 'gpa-percentage-calc':
      return [{ key: 'a', label: 'Percentage score (0–100)', type: 'number', defaultValue: '88' }];
    case 'grade-score-calc':
      return [
        { key: 'a', label: 'Points earned', type: 'number', defaultValue: '43' },
        { key: 'b', label: 'Total points', type: 'number', defaultValue: '50' },
      ];
    case 'tile-area-calc':
      return [
        { key: 'a', label: 'Room area (sq m)', type: 'number', defaultValue: '24' },
        { key: 'b', label: 'Single tile area (sq m)', type: 'number', defaultValue: '0.36' },
      ];
    case 'paint-coverage-calc':
      return [
        { key: 'a', label: 'Wall area (sq m)', type: 'number', defaultValue: '45' },
        { key: 'b', label: 'Number of coats', type: 'number', defaultValue: '2' },
      ];
    case 'double-discount-calc':
      return [
        { key: 'a', label: 'Original price ($)', type: 'number', defaultValue: '200' },
        { key: 'b', label: 'First discount (%)', type: 'number', defaultValue: '20' },
        { key: 'c', label: 'Extra discount (%)', type: 'number', defaultValue: '10' },
      ];
    case 'server-uptime-sla':
      return [{ key: 'a', label: 'SLA Uptime (%)', type: 'number', defaultValue: '99.9' }];
    default:
      return [
        { key: 'a', label: 'Value A', type: 'number', defaultValue: '100' },
        { key: 'b', label: 'Value B', type: 'number', defaultValue: '20' },
      ];
  }
}

export default function CalculatorEngine({ tool }: ToolEngineProps) {
  const preset = tool.presetKey ?? tool.id;
  const fields = useMemo(() => getFieldsForPreset(preset), [preset]);

  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(fields.map((f) => [f.key, f.defaultValue])),
  );
  const [randSeed, setRandSeed] = useState(0);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  useEffect(() => {
    setValues(Object.fromEntries(fields.map((f) => [f.key, f.defaultValue])));
  }, [tool.id, fields]);

  const results: CalcResultRow[] = useMemo(() => {
    void randSeed;
    const a = parseFloat(values.a ?? '0');
    const b = parseFloat(values.b ?? '0');
    const c = parseFloat(values.c ?? '0');
    const d = parseFloat(values.d ?? '0');
    const text = values.text ?? '';

    switch (preset) {
      case 'percent-of-number': {
        const res = (a / 100) * b;
        return [
          { label: `${a}% of ${b}`, value: fmt(res), highlight: true },
          { label: 'Remaining amount', value: fmt(b - res) },
        ];
      }
      case 'percent-increase':
        return [
          { label: 'Increased total', value: fmt(a * (1 + b / 100)), highlight: true },
          { label: 'Increase amount', value: fmt(a * (b / 100)) },
        ];
      case 'percent-decrease':
      case 'discount-calculator':
        return [
          { label: 'Final price', value: fmt(a * (1 - b / 100)), highlight: true },
          { label: 'Amount saved', value: fmt(a * (b / 100)) },
        ];
      case 'sales-tax-gst':
        return [
          { label: 'Tax-inclusive total', value: fmt(a * (1 + b / 100)), highlight: true },
          { label: 'Tax amount', value: fmt(a * (b / 100)) },
          { label: 'Pre-tax if total was inclusive', value: fmt(a / (1 + b / 100)) },
        ];
      case 'percent-change': {
        const chg = a !== 0 ? ((b - a) / Math.abs(a)) * 100 : NaN;
        return [
          { label: 'Percentage change', value: `${fmt(chg, 2)}%`, highlight: true },
          { label: 'Absolute difference', value: fmt(b - a) },
        ];
      }
      case 'percent-difference': {
        const diff = a + b !== 0 ? (Math.abs(a - b) / ((a + b) / 2)) * 100 : NaN;
        return [{ label: 'Percentage difference', value: `${fmt(diff, 2)}%`, highlight: true }];
      }
      case 'roi-calculator': {
        const net = b - a;
        const roi = a !== 0 ? (net / a) * 100 : NaN;
        return [
          { label: 'Return on Investment (ROI)', value: `${fmt(roi, 2)}%`, highlight: true },
          { label: 'Net profit / loss', value: fmt(net) },
        ];
      }
      case 'tip-split-calculator': {
        const tip = a * (b / 100);
        const total = a + tip;
        const per = c > 0 ? total / c : total;
        return [
          { label: 'Total per person', value: fmt(per, 2), highlight: true },
          { label: 'Tip amount', value: fmt(tip, 2) },
          { label: 'Total bill', value: fmt(total, 2) },
        ];
      }
      case 'profit-margin-calc': {
        const profit = b - a;
        const margin = b !== 0 ? (profit / b) * 100 : NaN;
        const markup = a !== 0 ? (profit / a) * 100 : NaN;
        return [
          { label: 'Gross margin', value: `${fmt(margin, 2)}%`, highlight: true },
          { label: 'Markup', value: `${fmt(markup, 2)}%` },
          { label: 'Gross profit', value: fmt(profit, 2) },
        ];
      }
      case 'markup-calculator': {
        const price = a * (1 + b / 100);
        const margin = price !== 0 ? ((price - a) / price) * 100 : NaN;
        return [
          { label: 'Selling price', value: fmt(price, 2), highlight: true },
          { label: 'Profit per unit', value: fmt(price - a, 2) },
          { label: 'Effective margin', value: `${fmt(margin, 2)}%` },
        ];
      }
      case 'commission-calc':
        return [{ label: 'Earned commission', value: fmt(a * (b / 100), 2), highlight: true }];
      case 'break-even-calc': {
        const contrib = b - c;
        const units = contrib > 0 ? Math.ceil(a / contrib) : NaN;
        return [
          { label: 'Break-even units', value: fmt(units, 0), highlight: true },
          { label: 'Contribution margin / unit', value: fmt(contrib, 2) },
          { label: 'Break-even revenue', value: fmt(units * b, 2) },
        ];
      }
      case 'unit-price-compare': {
        const u1 = b > 0 ? a / b : NaN;
        const u2 = d > 0 ? c / d : NaN;
        const winner = u1 < u2 ? 'Option A is cheaper per unit' : u2 < u1 ? 'Option B is cheaper per unit' : 'Equal unit price';
        return [
          { label: 'Best value', value: winner, highlight: true },
          { label: 'Option A per unit', value: fmt(u1, 4) },
          { label: 'Option B per unit', value: fmt(u2, 4) },
        ];
      }
      case 'loan-emi-calculator':
      case 'mortgage-payment-calc': {
        const r = b / 100 / 12;
        const n = c * 12;
        const emi = r === 0 ? a / n : (a * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
        const total = emi * n;
        return [
          { label: 'Monthly payment (EMI)', value: fmt(emi, 2), highlight: true },
          { label: 'Total interest', value: fmt(total - a, 2) },
          { label: 'Total repayment', value: fmt(total, 2) },
        ];
      }
      case 'compound-interest-calc': {
        const total = a * Math.pow(1 + b / 100 / 12, 12 * c);
        return [
          { label: 'Future value (monthly compounding)', value: fmt(total, 2), highlight: true },
          { label: 'Interest earned', value: fmt(total - a, 2) },
        ];
      }
      case 'simple-interest-calc': {
        const interest = a * (b / 100) * c;
        return [
          { label: 'Total amount', value: fmt(a + interest, 2), highlight: true },
          { label: 'Simple interest', value: fmt(interest, 2) },
        ];
      }
      case 'inflation-purchasing-power': {
        const futureCost = a * Math.pow(1 + b / 100, c);
        const realPower = a / Math.pow(1 + b / 100, c);
        return [
          { label: `Equivalent future cost (${c} yrs)`, value: fmt(futureCost, 2), highlight: true },
          { label: 'Purchasing power in today’s value', value: fmt(realPower, 2) },
        ];
      }
      case 'cagr-calculator': {
        const cagr = a > 0 && c > 0 ? (Math.pow(b / a, 1 / c) - 1) * 100 : NaN;
        return [{ label: 'CAGR (annualized return)', value: `${fmt(cagr, 2)}%`, highlight: true }];
      }
      case 'savings-goal-calc':
        return [{ label: 'Required monthly saving', value: fmt(b > 0 ? a / b : NaN, 2), highlight: true }];
      case 'rule-of-72-calc':
        return [{ label: 'Years to double', value: fmt(a > 0 ? 72 / a : NaN, 2), highlight: true }];
      case 'hourly-to-salary':
        return [
          { label: 'Annual salary (52 weeks)', value: fmt(a * b * 52, 2), highlight: true },
          { label: 'Monthly average', value: fmt((a * b * 52) / 12, 2) },
          { label: 'Weekly gross', value: fmt(a * b, 2) },
        ];
      case 'overtime-pay-calc': {
        const reg = Math.min(40, b) * a;
        const ot = Math.max(0, b - 40) * a * 1.5;
        return [
          { label: 'Total weekly pay', value: fmt(reg + ot, 2), highlight: true },
          { label: 'Regular pay (≤40h)', value: fmt(reg, 2) },
          { label: 'Overtime pay (1.5×)', value: fmt(ot, 2) },
        ];
      }
      case 'salary-to-hourly':
      case 'freelance-day-rate':
        return [
          { label: 'Effective hourly rate', value: fmt(b > 0 ? a / (b * 52) : NaN, 2), highlight: true },
          { label: 'Day rate (8h)', value: fmt(b > 0 ? (a / (b * 52)) * 8 : NaN, 2) },
          { label: 'Monthly gross', value: fmt(a / 12, 2) },
        ];
      case 'monthly-to-weekly-pay':
        return [
          { label: 'Weekly pay (×12 ÷ 52)', value: fmt((a * 12) / 52, 2), highlight: true },
          { label: 'Bi-weekly pay', value: fmt((a * 12) / 26, 2) },
        ];
      case 'circle-area-calc':
        return [
          { label: 'Area (πr²)', value: fmt(Math.PI * a * a), highlight: true },
          { label: 'Circumference (2πr)', value: fmt(2 * Math.PI * a) },
          { label: 'Diameter', value: fmt(2 * a) },
        ];
      case 'sphere-volume-calc':
        return [
          { label: 'Volume (4/3 πr³)', value: fmt((4 / 3) * Math.PI * a ** 3), highlight: true },
          { label: 'Surface area (4πr²)', value: fmt(4 * Math.PI * a ** 2) },
        ];
      case 'cube-volume-calc':
        return [
          { label: 'Volume (s³)', value: fmt(a ** 3), highlight: true },
          { label: 'Surface area (6s²)', value: fmt(6 * a ** 2) },
          { label: 'Space diagonal (s√3)', value: fmt(a * Math.sqrt(3)) },
        ];
      case 'cylinder-volume-calc':
        return [
          { label: 'Volume (πr²h)', value: fmt(Math.PI * a * a * b), highlight: true },
          { label: 'Total surface area', value: fmt(2 * Math.PI * a * (a + b)) },
        ];
      case 'cone-volume-calc': {
        const slant = Math.hypot(a, b);
        return [
          { label: 'Volume (1/3 πr²h)', value: fmt((Math.PI * a * a * b) / 3), highlight: true },
          { label: 'Slant height', value: fmt(slant) },
          { label: 'Total surface area', value: fmt(Math.PI * a * (a + slant)) },
        ];
      }
      case 'triangle-area-calc':
        return [{ label: 'Triangle area (½bh)', value: fmt(0.5 * a * b), highlight: true }];
      case 'ellipse-area-calc':
        return [{ label: 'Ellipse area (πab)', value: fmt(Math.PI * a * b), highlight: true }];
      case 'rectangular-prism-calc':
        return [
          { label: 'Volume (l×w×h)', value: fmt(a * b * c), highlight: true },
          { label: 'Surface area', value: fmt(2 * (a * b + b * c + a * c)) },
        ];
      case 'pythagorean-calc':
        return [
          { label: 'Hypotenuse c', value: fmt(Math.hypot(a, b)), highlight: true },
          { label: 'Area', value: fmt(0.5 * a * b) },
        ];
      case 'trapezoid-area-calc':
        return [{ label: 'Area', value: fmt(((a + b) / 2) * c), highlight: true }];
      case 'polygon-angles-calc': {
        const n = Math.max(3, Math.trunc(a));
        return [
          { label: 'Interior angle', value: `${fmt(((n - 2) * 180) / n)}°`, highlight: true },
          { label: 'Exterior angle', value: `${fmt(360 / n)}°` },
          { label: 'Sum of interior angles', value: `${fmt((n - 2) * 180)}°` },
        ];
      }
      case 'distance-2d-calc':
        return [
          { label: 'Euclidean distance', value: fmt(Math.hypot(c - a, d - b)), highlight: true },
          { label: 'Midpoint', value: `(${fmt((a + c) / 2)}, ${fmt((b + d) / 2)})` },
        ];
      case 'slope-line-calc': {
        const m = c !== a ? (d - b) / (c - a) : NaN;
        const intercept = b - m * a;
        return [
          { label: 'Slope (m)', value: Number.isFinite(m) ? fmt(m) : 'Undefined (vertical)', highlight: true },
          { label: 'Y-intercept (b)', value: Number.isFinite(intercept) ? fmt(intercept) : '—' },
        ];
      }
      case 'quadratic-solver': {
        if (a === 0) return [{ label: 'Result', value: 'Coefficient a must be non-zero.', highlight: true }];
        const disc = b * b - 4 * a * c;
        if (disc >= 0) {
          const r1 = (-b + Math.sqrt(disc)) / (2 * a);
          const r2 = (-b - Math.sqrt(disc)) / (2 * a);
          return [
            { label: 'Roots (x₁, x₂)', value: `${fmt(r1)} , ${fmt(r2)}`, highlight: true },
            { label: 'Discriminant', value: fmt(disc) },
          ];
        }
        const real = -b / (2 * a);
        const imag = Math.sqrt(-disc) / (2 * a);
        return [
          { label: 'Complex roots', value: `${fmt(real)} ± ${fmt(imag)}i`, highlight: true },
          { label: 'Discriminant', value: fmt(disc) },
        ];
      }
      case 'mean-median-mode':
      case 'std-dev-calculator': {
        const nums = text
          .split(/[\s,]+/)
          .map(Number)
          .filter((n) => Number.isFinite(n));
        if (nums.length === 0) return [{ label: 'Result', value: 'Enter numeric values.', highlight: true }];
        const sorted = [...nums].sort((x, y) => x - y);
        const sum = nums.reduce((acc, v) => acc + v, 0);
        const mean = sum / nums.length;
        const mid = Math.floor(sorted.length / 2);
        const median = sorted.length % 2 === 0 ? (sorted[mid - 1] + sorted[mid]) / 2 : sorted[mid];
        const variancePop = nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / nums.length;
        const varianceSample = nums.length > 1 ? nums.reduce((acc, v) => acc + (v - mean) ** 2, 0) / (nums.length - 1) : 0;
        return [
          { label: preset === 'std-dev-calculator' ? 'Std Dev (Sample)' : 'Mean (Average)', value: fmt(preset === 'std-dev-calculator' ? Math.sqrt(varianceSample) : mean), highlight: true },
          { label: 'Median', value: fmt(median) },
          { label: 'Std Dev (Population)', value: fmt(Math.sqrt(variancePop)) },
          { label: 'Sum / Count', value: `${fmt(sum)} (${nums.length} items)` },
        ];
      }
      case 'weighted-average-calc': {
        const pairs = text
          .split(',')
          .map((p) => p.trim().split(':').map(Number))
          .filter(([v, w]) => Number.isFinite(v) && Number.isFinite(w));
        const wSum = pairs.reduce((s, [, w]) => s + w, 0);
        const vSum = pairs.reduce((s, [v, w]) => s + v * w, 0);
        return [{ label: 'Weighted average', value: fmt(wSum !== 0 ? vSum / wSum : NaN), highlight: true }];
      }
      case 'ratio-proportion-calc': {
        const div = gcd(a, b);
        const x = a !== 0 ? (b * c) / a : NaN;
        return [
          { label: 'Missing value X', value: fmt(x), highlight: true },
          { label: 'Simplified A:B', value: `${Math.trunc(a) / div}:${Math.trunc(b) / div}` },
        ];
      }
      case 'prime-checker':
      case 'prime-factorization': {
        const n = Math.trunc(a);
        const prime = isPrimeInt(n);
        const factors = primeFactors(n);
        return [
          { label: `${n} primality`, value: prime ? 'Prime number' : 'Composite / Not prime', highlight: true },
          { label: 'Prime factors', value: factors.length ? factors.join(' × ') : 'None' },
        ];
      }
      case 'factorial-calculator': {
        const n = Math.max(0, Math.min(200, Math.trunc(a)));
        let res = 1n;
        for (let i = 2n; i <= BigInt(n); i++) res *= i;
        return [{ label: `${n}!`, value: res.toString(), highlight: true }];
      }
      case 'fibonacci-generator': {
        const n = Math.max(1, Math.min(40, Math.trunc(a)));
        const seq: number[] = [0, 1];
        for (let i = 2; i < n; i++) seq.push(seq[i - 1] + seq[i - 2]);
        return [{ label: `First ${n} terms`, value: seq.slice(0, n).join(', '), highlight: true }];
      }
      case 'gcd-lcm-calculator': {
        const g = gcd(a, b);
        const l = g !== 0 ? Math.abs(Math.trunc(a) * Math.trunc(b)) / g : 0;
        return [
          { label: 'GCD (Greatest Common Divisor)', value: String(g), highlight: true },
          { label: 'LCM (Least Common Multiple)', value: String(l) },
        ];
      }
      case 'modulo-calculator':
        return [
          { label: `${a} mod ${b}`, value: b !== 0 ? String(a % b) : 'Division by zero', highlight: true },
          { label: 'Integer quotient', value: b !== 0 ? String(Math.trunc(a / b)) : '—' },
        ];
      case 'power-exponent-calc':
        return [{ label: `${a}^${b}`, value: fmt(Math.pow(a, b), 6), highlight: true }];
      case 'root-calculator':
        return [{ label: `${b}th root of ${a}`, value: fmt(b !== 0 ? Math.pow(a, 1 / b) : NaN, 6), highlight: true }];
      case 'logarithm-calculator':
        return [
          { label: 'log₁₀(x)', value: fmt(Math.log10(a), 6), highlight: true },
          { label: 'ln(x)', value: fmt(Math.log(a), 6) },
          { label: 'log₂(x)', value: fmt(Math.log2(a), 6) },
        ];
      case 'random-number-gen': {
        const min = Math.ceil(Math.min(a, b));
        const max = Math.floor(Math.max(a, b));
        const span = max - min + 1;
        const arr = new Uint32Array(1);
        window.crypto.getRandomValues(arr);
        const val = min + (arr[0] % Math.max(1, span));
        return [{ label: `Random integer (${min}–${max})`, value: String(val), highlight: true }];
      }
      case 'age-calculator': {
        const dob = new Date(values.dateA || '1998-06-15');
        const now = new Date();
        let years = now.getFullYear() - dob.getFullYear();
        let months = now.getMonth() - dob.getMonth();
        let days = now.getDate() - dob.getDate();
        if (days < 0) {
          months--;
          days += new Date(now.getFullYear(), now.getMonth(), 0).getDate();
        }
        if (months < 0) {
          years--;
          months += 12;
        }
        const totalDays = Math.floor((now.getTime() - dob.getTime()) / 86400000);
        return [
          { label: 'Exact age', value: `${years}y ${months}m ${days}d`, highlight: true },
          { label: 'Total days lived', value: fmt(totalDays, 0) },
        ];
      }
      case 'date-difference-calc':
      case 'business-days-calc': {
        const d1 = new Date(values.dateA);
        const d2 = new Date(values.dateB);
        const totalDays = Math.round(Math.abs(d2.getTime() - d1.getTime()) / 86400000);
        let weekdays = 0;
        const start = d1 <= d2 ? new Date(d1) : new Date(d2);
        const end = d1 <= d2 ? d2 : d1;
        const cur = new Date(start);
        while (cur <= end && totalDays <= 20000) {
          const day = cur.getDay();
          if (day !== 0 && day !== 6) weekdays++;
          cur.setDate(cur.getDate() + 1);
        }
        return [
          { label: preset === 'business-days-calc' ? 'Weekdays (Mon–Fri)' : 'Calendar days', value: fmt(preset === 'business-days-calc' ? weekdays : totalDays, 0), highlight: true },
          { label: 'Weeks', value: fmt(totalDays / 7, 2) },
        ];
      }
      case 'add-days-date-calc': {
        const base = new Date(values.dateA);
        base.setDate(base.getDate() + Math.trunc(a));
        return [{ label: 'Resulting date', value: base.toISOString().slice(0, 10), highlight: true }];
      }
      case 'countdown-days-calc': {
        const target = new Date(values.dateA);
        const diff = Math.ceil((target.getTime() - Date.now()) / 86400000);
        return [
          { label: 'Days remaining', value: String(diff), highlight: true },
          { label: 'Weeks remaining', value: fmt(diff / 7, 1) },
        ];
      }
      case 'time-duration-adder': {
        const totalMins = a * 60 + b + c * 60 + d;
        const hrs = Math.floor(totalMins / 60);
        const mins = Math.round(totalMins % 60);
        return [
          { label: 'Total duration', value: `${hrs}h ${mins}m`, highlight: true },
          { label: 'Decimal hours', value: fmt(totalMins / 60, 2) },
        ];
      }
      case 'pace-speed-calc':
        return [
          { label: 'Pace per km', value: `${fmt(a > 0 ? b / a : NaN, 2)} min/km`, highlight: true },
          { label: 'Average speed', value: `${fmt(b > 0 ? (a / b) * 60 : NaN, 2)} km/h` },
        ];
      case 'fuel-trip-cost-calc': {
        const liters = (a / 100) * b;
        return [
          { label: 'Estimated fuel cost', value: fmt(liters * c, 2), highlight: true },
          { label: 'Fuel needed', value: `${fmt(liters, 2)} L` },
        ];
      }
      case 'electricity-cost-calc': {
        const kwhDay = (a / 1000) * b;
        return [
          { label: 'Monthly cost (30 days)', value: fmt(kwhDay * 30 * c, 2), highlight: true },
          { label: 'Daily kWh', value: `${fmt(kwhDay, 2)} kWh` },
          { label: 'Annual cost', value: fmt(kwhDay * 365 * c, 2) },
        ];
      }
      case 'aspect-ratio-calc': {
        const div = gcd(a, b);
        return [
          { label: 'Aspect ratio', value: `${Math.trunc(a) / div}:${Math.trunc(b) / div}`, highlight: true },
          { label: 'Decimal ratio', value: fmt(b > 0 ? a / b : NaN, 4) },
        ];
      }
      case 'screen-ppi-calc': {
        const diagPx = Math.hypot(a, b);
        const ppi = c > 0 ? diagPx / c : NaN;
        return [
          { label: 'Pixel density (PPI)', value: `${fmt(ppi, 2)} PPI`, highlight: true },
          { label: 'Total megapixels', value: `${fmt((a * b) / 1e6, 2)} MP` },
        ];
      }
      case 'download-time-calc': {
        const seconds = b > 0 ? (a * 8) / b : NaN;
        return [
          { label: 'Estimated time', value: seconds >= 60 ? `${fmt(seconds / 60, 2)} min` : `${fmt(seconds, 1)} sec`, highlight: true },
          { label: 'Transfer rate', value: `${fmt(b / 8, 2)} MB/s` },
        ];
      }
      case 'reading-time-calc':
        return [
          { label: 'Reading time', value: `${fmt(b > 0 ? a / b : NaN, 1)} min`, highlight: true },
          { label: 'Speaking time (135 WPM)', value: `${fmt(a / 135, 1)} min` },
        ];
      case 'bmi-calculator': {
        const m = a / 100;
        const bmi = m > 0 ? b / (m * m) : NaN;
        const cat = bmi < 18.5 ? 'Underweight' : bmi < 25 ? 'Normal' : bmi < 30 ? 'Overweight' : 'Obese';
        return [
          { label: 'BMI', value: `${fmt(bmi, 1)} (${cat})`, highlight: true },
          { label: 'Healthy range (18.5–24.9)', value: `${fmt(18.5 * m * m, 1)}–${fmt(24.9 * m * m, 1)} kg` },
        ];
      }
      case 'ideal-weight-range': {
        const m = a / 100;
        return [{ label: 'Healthy BMI weight range', value: `${fmt(18.5 * m * m, 1)} – ${fmt(24.9 * m * m, 1)} kg`, highlight: true }];
      }
      case 'bmr-calculator':
      case 'tdee-calculator': {
        const bmr = 10 * a + 6.25 * b - 5 * c + 5;
        return [
          { label: preset === 'bmr-calculator' ? 'BMR (Male baseline)' : 'Moderate activity TDEE (1.55×)', value: `${fmt(preset === 'bmr-calculator' ? bmr : bmr * 1.55, 0)} kcal/day`, highlight: true },
          { label: 'Sedentary (1.2×)', value: `${fmt(bmr * 1.2, 0)} kcal/day` },
          { label: 'Active (1.725×)', value: `${fmt(bmr * 1.725, 0)} kcal/day` },
        ];
      }
      case 'water-intake-calc':
        return [
          { label: 'Daily water target', value: `${fmt(a * 0.033, 2)} L`, highlight: true },
          { label: 'Fluid ounces', value: `${fmt(a * 0.033 * 33.814, 0)} fl oz` },
        ];
      case 'dog-age-calc':
        return [{ label: 'Approximate human age', value: `${fmt(a <= 2 ? a * 10.5 : 21 + (a - 2) * 4, 1)} years`, highlight: true }];
      case 'gpa-percentage-calc':
        return [{ label: 'Approximate 4.0 GPA', value: fmt(Math.max(0, Math.min(4, (a / 100) * 4)), 2), highlight: true }];
      case 'grade-score-calc': {
        const pct = b > 0 ? (a / b) * 100 : 0;
        const letter = pct >= 90 ? 'A' : pct >= 80 ? 'B' : pct >= 70 ? 'C' : pct >= 60 ? 'D' : 'F';
        return [{ label: 'Percentage & Letter Grade', value: `${fmt(pct, 1)}% (${letter})`, highlight: true }];
      }
      case 'tile-area-calc': {
        const needed = b > 0 ? Math.ceil((a * 1.1) / b) : 0;
        return [{ label: 'Tiles needed (incl. 10% waste)', value: String(needed), highlight: true }];
      }
      case 'paint-coverage-calc':
        return [{ label: 'Estimated paint (at 10 m²/L)', value: `${fmt((a * b) / 10, 2)} L`, highlight: true }];
      case 'double-discount-calc': {
        const finalPrice = a * (1 - b / 100) * (1 - c / 100);
        const eff = a > 0 ? ((a - finalPrice) / a) * 100 : 0;
        return [
          { label: 'Final price', value: fmt(finalPrice, 2), highlight: true },
          { label: 'Combined effective discount', value: `${fmt(eff, 2)}%` },
        ];
      }
      case 'server-uptime-sla': {
        const downFrac = Math.max(0, 100 - a) / 100;
        const minsMonth = downFrac * 30 * 24 * 60;
        const minsYear = downFrac * 365 * 24 * 60;
        return [
          { label: 'Allowed downtime / month', value: `${fmt(minsMonth, 2)} minutes`, highlight: true },
          { label: 'Allowed downtime / year', value: `${fmt(minsYear / 60, 2)} hours` },
        ];
      }
      default:
        return [{ label: 'Sum (A + B)', value: fmt(a + b), highlight: true }];
    }
  }, [preset, values, randSeed]);

  const handleCopy = async (val: string, idx: number) => {
    const ok = await copyToClipboard(val);
    if (ok) {
      setCopiedIdx(idx);
      window.setTimeout(() => setCopiedIdx(null), 1500);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
        <div className="text-xs font-medium text-[#94A3B8]">Inputs</div>
        {fields.map((field) => (
          <div key={field.key}>
            <label htmlFor={`calc-${field.key}`} className="block text-xs text-[#8A94A6] mb-1.5">
              {field.label}
            </label>
            <input
              id={`calc-${field.key}`}
              type={field.type}
              step="any"
              value={values[field.key] ?? ''}
              onChange={(e) => setValues((prev) => ({ ...prev, [field.key]: e.target.value }))}
              className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
            />
          </div>
        ))}
        {preset === 'random-number-gen' && (
          <button
            type="button"
            onClick={() => setRandSeed((s) => s + 1)}
            className="w-full rounded-lg bg-[#38BDF8] px-4 py-2.5 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC]"
          >
            Generate new number
          </button>
        )}
      </div>

      <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-3">
        <div className="text-xs font-medium text-[#94A3B8]">Calculated results</div>
        <div className="divide-y divide-white/[0.06] rounded-lg bg-[#0B0D10] border border-white/[0.08]">
          {results.map((row, idx) => (
            <div key={row.label} className="flex items-center justify-between gap-4 px-4 py-3.5">
              <span className="text-xs text-[#94A3B8]">{row.label}</span>
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`font-mono tabular-nums break-all text-right ${
                    row.highlight ? 'text-base font-semibold text-[#38BDF8]' : 'text-sm text-[#E6E9EF]'
                  }`}
                >
                  {row.value}
                </span>
                <button
                  type="button"
                  onClick={() => handleCopy(row.value, idx)}
                  aria-label={`Copy ${row.label}`}
                  className="text-[#64748B] hover:text-white shrink-0"
                >
                  {copiedIdx === idx ? (
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
