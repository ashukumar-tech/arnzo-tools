/**
 * Verified, data-driven calculators. A tool listed here renders the generic
 * FormulaCalculator (labelled inputs, real results, visible formula) instead of
 * its engine. Add new tools by adding an entry; every formula must be a standard,
 * checkable one and carry a `formula` string shown to the user.
 */
export type FormulaInput = {
  id: string;
  label: string;
  unit?: string;
  default: string;
  type?: 'number' | 'text';
  help?: string;
};
export type FormulaRow = { label: string; value: string };
export type FormulaSpec = {
  inputs: FormulaInput[];
  formula: string;
  note?: string;
  compute: (v: Record<string, number>, t: Record<string, string>) => FormulaRow[];
};

const fmt = (n: number, d = 2): string =>
  Number.isFinite(n) ? n.toLocaleString('en-IN', { maximumFractionDigits: d }) : '-';
const need = (cond: boolean, msg: string) => {
  if (!cond) throw new Error(msg);
};
const nums = (s: string): number[] =>
  s.split(/[\s,;]+/).filter(Boolean).map((x) => {
    const n = Number(x);
    need(Number.isFinite(n), `"${x}" is not a number`);
    return n;
  });

export const FORMULA_SPECS: Record<string, FormulaSpec> = {
  'chemical-molarity-dilution-calc': {
    inputs: [
      { id: 'm1', label: 'Stock concentration M1', unit: 'mol/L', default: '12' },
      { id: 'm2', label: 'Target concentration M2', unit: 'mol/L', default: '1' },
      { id: 'v2', label: 'Target volume V2', unit: 'mL', default: '500' },
    ],
    formula: 'M1 × V1 = M2 × V2, so V1 = M2 × V2 / M1',
    compute: ({ m1, m2, v2 }) => {
      need(m1 > 0 && m2 > 0 && v2 > 0, 'All values must be greater than 0');
      need(m2 <= m1, 'Target concentration cannot exceed the stock concentration');
      const v1 = (m2 * v2) / m1;
      return [
        { label: 'Stock volume to take (V1)', value: `${fmt(v1, 3)} mL` },
        { label: 'Solvent to add', value: `${fmt(v2 - v1, 3)} mL` },
        { label: 'Dilution factor', value: `${fmt(m1 / m2, 3)}×` },
      ];
    },
  },
  'arithmetic-geometric-progression-calc': {
    inputs: [
      { id: 'a', label: 'First term (a)', default: '2' },
      { id: 'd', label: 'Common difference (d) for AP', default: '3' },
      { id: 'r', label: 'Common ratio (r) for GP', default: '2' },
      { id: 'n', label: 'Number of terms (n)', default: '10' },
    ],
    formula: 'AP: Tn = a + (n-1)d, Sn = n/2 × (2a + (n-1)d). GP: Tn = a × r^(n-1), Sn = a(r^n - 1)/(r - 1)',
    compute: ({ a, d, r, n }) => {
      need(Number.isInteger(n) && n >= 1, 'n must be a whole number of at least 1');
      const apT = a + (n - 1) * d;
      const apS = (n / 2) * (2 * a + (n - 1) * d);
      const gpT = a * Math.pow(r, n - 1);
      const gpS = r === 1 ? a * n : (a * (Math.pow(r, n) - 1)) / (r - 1);
      return [
        { label: `AP: term ${n}`, value: fmt(apT, 6) },
        { label: `AP: sum of ${n} terms`, value: fmt(apS, 6) },
        { label: `GP: term ${n}`, value: fmt(gpT, 6) },
        { label: `GP: sum of ${n} terms`, value: fmt(gpS, 6) },
      ];
    },
  },
  'loan-amortization-schedule-generator': {
    inputs: [
      { id: 'p', label: 'Loan amount', unit: '₹', default: '1000000' },
      { id: 'rate', label: 'Annual interest rate', unit: '%', default: '9' },
      { id: 'years', label: 'Tenure', unit: 'years', default: '10' },
    ],
    formula: 'EMI = P × r × (1+r)^n / ((1+r)^n - 1), with r = annual rate / 12 / 100 and n = months',
    compute: ({ p, rate, years }) => {
      need(p > 0 && years > 0 && rate >= 0, 'Enter a positive amount and tenure');
      const n = Math.round(years * 12);
      const r = rate / 1200;
      const emi = r === 0 ? p / n : (p * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const total = emi * n;
      let bal = p;
      const first = [];
      for (let m = 1; m <= Math.min(3, n); m++) {
        const int = bal * r;
        const prin = emi - int;
        bal -= prin;
        first.push({ label: `Month ${m}: interest / principal / balance`, value: `${fmt(int)} / ${fmt(prin)} / ${fmt(Math.max(bal, 0))}` });
      }
      return [
        { label: 'Monthly EMI', value: `₹${fmt(emi)}` },
        { label: 'Total interest', value: `₹${fmt(total - p)}` },
        { label: 'Total payment', value: `₹${fmt(total)}` },
        ...first,
      ];
    },
  },
  'mutual-fund-expense-ratio-drag-calc': {
    inputs: [
      { id: 'inv', label: 'Monthly SIP', unit: '₹', default: '10000' },
      { id: 'ret', label: 'Gross annual return', unit: '%', default: '12' },
      { id: 'er', label: 'Expense ratio', unit: '%', default: '1.5' },
      { id: 'years', label: 'Years', default: '20' },
    ],
    formula: 'Future value of monthly SIP: FV = P × ((1+i)^n - 1)/i × (1+i), i = annual rate/12. Net return = gross return - expense ratio.',
    compute: ({ inv, ret, er, years }) => {
      need(inv > 0 && years > 0 && er >= 0, 'Enter positive values');
      const fv = (rate: number) => {
        const i = rate / 1200;
        const n = Math.round(years * 12);
        return i === 0 ? inv * n : inv * ((Math.pow(1 + i, n) - 1) / i) * (1 + i);
      };
      const gross = fv(ret);
      const net = fv(ret - er);
      return [
        { label: 'Value with no expense ratio', value: `₹${fmt(gross, 0)}` },
        { label: `Value after ${er}% expense ratio`, value: `₹${fmt(net, 0)}` },
        { label: 'Lost to expenses', value: `₹${fmt(gross - net, 0)} (${fmt(((gross - net) / gross) * 100)}%)` },
        { label: 'Total invested', value: `₹${fmt(inv * Math.round(years * 12), 0)}` },
      ];
    },
  },
  'cibil-credit-utilization-ratio-calc': {
    inputs: [
      { id: 'used', label: 'Total outstanding on cards', unit: '₹', default: '45000' },
      { id: 'limit', label: 'Total credit limit', unit: '₹', default: '150000' },
    ],
    formula: 'Utilization % = outstanding / credit limit × 100',
    note: 'Lenders commonly prefer utilization below about 30%; this is a widely used guideline, not a CIBIL rule.',
    compute: ({ used, limit }) => {
      need(limit > 0 && used >= 0, 'Credit limit must be above 0');
      const u = (used / limit) * 100;
      return [
        { label: 'Credit utilization', value: `${fmt(u)}%` },
        { label: 'Amount to stay at 30%', value: `₹${fmt(Math.max(0, used - limit * 0.3), 0)} to pay down` },
        { label: 'Status', value: u <= 30 ? 'At or below 30% guideline' : 'Above 30% guideline' },
      ];
    },
  },
  'senior-citizen-savings-scss-calc': {
    inputs: [
      { id: 'p', label: 'Deposit', unit: '₹', default: '1000000' },
      { id: 'rate', label: 'Annual interest rate', unit: '%', default: '8.2', help: 'Enter the current rate from the official notice' },
      { id: 'years', label: 'Tenure', unit: 'years', default: '5' },
    ],
    formula: 'Quarterly interest = P × rate / 4. Total interest = quarterly interest × 4 × years (simple interest, paid out quarterly).',
    note: 'The rate is set by the government each quarter. Check the latest notified rate and the ₹30 lakh deposit limit.',
    compute: ({ p, rate, years }) => {
      need(p > 0 && rate >= 0 && years > 0, 'Enter positive values');
      const q = (p * rate) / 400;
      return [
        { label: 'Interest per quarter', value: `₹${fmt(q)}` },
        { label: 'Interest per year', value: `₹${fmt(q * 4)}` },
        { label: `Total interest over ${years} years`, value: `₹${fmt(q * 4 * years)}` },
      ];
    },
  },
  'rainwater-harvesting-potential-calc': {
    inputs: [
      { id: 'rain', label: 'Annual rainfall', unit: 'mm', default: '800' },
      { id: 'area', label: 'Roof catchment area', unit: 'm²', default: '100' },
      { id: 'c', label: 'Runoff coefficient', default: '0.8', help: '0.8 to 0.9 for concrete roofs, about 0.7 for tiles' },
    ],
    formula: 'Volume (litres) = rainfall (mm) × area (m²) × runoff coefficient',
    compute: ({ rain, area, c }) => {
      need(rain >= 0 && area > 0 && c > 0 && c <= 1, 'Runoff coefficient must be between 0 and 1');
      const l = rain * area * c;
      return [
        { label: 'Harvestable water per year', value: `${fmt(l, 0)} litres` },
        { label: 'In cubic metres', value: `${fmt(l / 1000, 2)} m³` },
        { label: 'Per day (average)', value: `${fmt(l / 365, 1)} litres` },
      ];
    },
  },
  'sprinkler-irrigation-precipitation-rate': {
    inputs: [
      { id: 'flow', label: 'Sprinkler flow', unit: 'L/min', default: '12' },
      { id: 'area', label: 'Area covered per sprinkler', unit: 'm²', default: '40' },
    ],
    formula: 'Precipitation rate (mm/h) = flow (L/min) × 60 / area (m²)',
    compute: ({ flow, area }) => {
      need(flow > 0 && area > 0, 'Enter positive values');
      const pr = (flow * 60) / area;
      return [
        { label: 'Precipitation rate', value: `${fmt(pr)} mm/h` },
        { label: 'Run time for 10 mm of water', value: `${fmt((10 / pr) * 60, 0)} minutes` },
      ];
    },
  },
  'earthquake-richter-moment-magnitude-energy': {
    inputs: [{ id: 'm', label: 'Magnitude (M)', default: '6.5' }],
    formula: 'log10(E) = 1.5 × M + 4.8, where E is energy in joules (Gutenberg-Richter)',
    compute: ({ m }) => {
      need(m > 0 && m < 12, 'Enter a magnitude between 0 and 12');
      const e = Math.pow(10, 1.5 * m + 4.8);
      return [
        { label: 'Radiated energy', value: `${e.toExponential(3)} J` },
        { label: 'TNT equivalent', value: `${fmt(e / 4.184e9, 2)} tons` },
        { label: 'Each +1 magnitude', value: `${fmt(Math.pow(10, 1.5), 1)}× energy, 10× amplitude` },
      ];
    },
  },
  'nvme-ssd-tbw-endurance-lifespan-calc': {
    inputs: [
      { id: 'tbw', label: 'Rated endurance (TBW)', unit: 'TB', default: '600' },
      { id: 'gb', label: 'Data written per day', unit: 'GB', default: '50' },
    ],
    formula: 'Lifespan (years) = TBW × 1000 / (GB per day × 365)',
    note: 'This is the rated write endurance, not a guarantee. Real drives often outlast or fall short of the rating.',
    compute: ({ tbw, gb }) => {
      need(tbw > 0 && gb > 0, 'Enter positive values');
      const days = (tbw * 1000) / gb;
      return [
        { label: 'Estimated lifespan', value: `${fmt(days / 365, 1)} years` },
        { label: 'In days', value: fmt(days, 0) },
      ];
    },
  },
  'shannon-entropy-information-gain-calc': {
    inputs: [{ id: 'txt', label: 'Text (entropy is computed per character)', default: 'hello world', type: 'text' }],
    formula: 'H = -Σ p(x) × log2 p(x), where p(x) is the share of each distinct character',
    compute: (_v, t) => {
      const s = t.txt || '';
      need(s.length > 0, 'Enter some text');
      const counts = new Map<string, number>();
      for (const ch of s) counts.set(ch, (counts.get(ch) || 0) + 1);
      const len = [...s].length;
      let h = 0;
      counts.forEach((c) => {
        const p = c / len;
        h -= p * Math.log2(p);
      });
      return [
        { label: 'Entropy', value: `${fmt(h, 4)} bits per character` },
        { label: 'Distinct characters', value: String(counts.size) },
        { label: 'Maximum for this alphabet', value: `${fmt(Math.log2(counts.size || 1), 4)} bits` },
        { label: 'Total information', value: `${fmt(h * len, 2)} bits` },
      ];
    },
  },
  'braking-stopping-distance-friction-calc': {
    inputs: [
      { id: 'v', label: 'Speed', unit: 'km/h', default: '60' },
      { id: 'mu', label: 'Friction coefficient (μ)', default: '0.7', help: 'About 0.7 dry asphalt, 0.4 wet, 0.1 ice' },
      { id: 'rt', label: 'Reaction time', unit: 's', default: '1.5' },
    ],
    formula: 'Reaction distance = v × t. Braking distance = v² / (2 × μ × g), g = 9.81 m/s². Stopping distance = sum.',
    compute: ({ v, mu, rt }) => {
      need(v > 0 && mu > 0 && rt >= 0, 'Enter positive values');
      const ms = v / 3.6;
      const react = ms * rt;
      const brake = (ms * ms) / (2 * mu * 9.81);
      return [
        { label: 'Reaction distance', value: `${fmt(react)} m` },
        { label: 'Braking distance', value: `${fmt(brake)} m` },
        { label: 'Total stopping distance', value: `${fmt(react + brake)} m` },
      ];
    },
  },
  'ac-tonnage-btu-room-sizer': {
    inputs: [
      { id: 'l', label: 'Room length', unit: 'ft', default: '14' },
      { id: 'w', label: 'Room width', unit: 'ft', default: '12' },
    ],
    formula: 'BTU/h ≈ floor area (sq ft) × 20 (rule of thumb); 1 ton of AC = 12,000 BTU/h',
    note: 'A rough rule of thumb. Sun exposure, ceiling height, people and appliances change the real requirement. Ask an installer for a heat-load calculation.',
    compute: ({ l, w }) => {
      need(l > 0 && w > 0, 'Enter positive dimensions');
      const area = l * w;
      const btu = area * 20;
      return [
        { label: 'Floor area', value: `${fmt(area)} sq ft` },
        { label: 'Approximate cooling load', value: `${fmt(btu, 0)} BTU/h` },
        { label: 'Approximate AC size', value: `${fmt(btu / 12000, 2)} ton` },
      ];
    },
  },
  'dew-point-heat-index-wind-chill-calc': {
    inputs: [
      { id: 't', label: 'Air temperature', unit: '°C', default: '32' },
      { id: 'rh', label: 'Relative humidity', unit: '%', default: '60' },
      { id: 'wind', label: 'Wind speed', unit: 'km/h', default: '10' },
    ],
    formula: 'Dew point: Magnus formula (a=17.62, b=243.12). Heat index: NWS Rothfusz regression (applies at 27°C+ and 40%+ RH). Wind chill: Environment Canada formula (applies at 10°C or below and wind above 4.8 km/h).',
    compute: ({ t, rh, wind }) => {
      need(rh > 0 && rh <= 100 && wind >= 0, 'Humidity must be between 1 and 100');
      const a = 17.62;
      const b = 243.12;
      const g = Math.log(rh / 100) + (a * t) / (b + t);
      const dew = (b * g) / (a - g);
      const rows: FormulaRow[] = [{ label: 'Dew point', value: `${fmt(dew)} °C` }];
      const f = (t * 9) / 5 + 32;
      if (f >= 80 && rh >= 40) {
        const hi =
          -42.379 + 2.04901523 * f + 10.14333127 * rh - 0.22475541 * f * rh - 0.00683783 * f * f -
          0.05481717 * rh * rh + 0.00122874 * f * f * rh + 0.00085282 * f * rh * rh - 0.00000199 * f * f * rh * rh;
        rows.push({ label: 'Heat index ("feels like")', value: `${fmt(((hi - 32) * 5) / 9)} °C` });
      } else rows.push({ label: 'Heat index', value: 'Not applicable (needs 27°C+ and 40%+ humidity)' });
      if (t <= 10 && wind > 4.8) {
        const v = Math.pow(wind, 0.16);
        rows.push({ label: 'Wind chill', value: `${fmt(13.12 + 0.6215 * t - 11.37 * v + 0.3965 * t * v)} °C` });
      } else rows.push({ label: 'Wind chill', value: 'Not applicable (needs 10°C or below and wind above 4.8 km/h)' });
      return rows;
    },
  },
  'grain-moisture-shrinkage-storage-weight': {
    inputs: [
      { id: 'w', label: 'Grain weight at current moisture', unit: 'kg', default: '1000' },
      { id: 'mi', label: 'Current moisture', unit: '%', default: '18' },
      { id: 'mf', label: 'Target storage moisture', unit: '%', default: '12' },
    ],
    formula: 'Final weight = W × (100 - Mi) / (100 - Mf). Shrinkage = W - final weight.',
    compute: ({ w, mi, mf }) => {
      need(w > 0 && mi >= 0 && mi < 100 && mf >= 0 && mf < 100, 'Moisture must be between 0 and 100');
      need(mf <= mi, 'Target moisture should be at or below the current moisture');
      const fw = (w * (100 - mi)) / (100 - mf);
      return [
        { label: 'Weight after drying', value: `${fmt(fw)} kg` },
        { label: 'Weight lost', value: `${fmt(w - fw)} kg (${fmt(((w - fw) / w) * 100)}%)` },
        { label: 'Dry matter', value: `${fmt((w * (100 - mi)) / 100)} kg` },
      ];
    },
  },
  '3d-printing-filament-length-weight-cost': {
    inputs: [
      { id: 'g', label: 'Print weight', unit: 'g', default: '120' },
      { id: 'd', label: 'Filament diameter', unit: 'mm', default: '1.75' },
      { id: 'rho', label: 'Density', unit: 'g/cm³', default: '1.24', help: 'PLA ≈ 1.24, PETG ≈ 1.27, ABS ≈ 1.04' },
      { id: 'price', label: 'Spool price per kg', unit: '₹', default: '1200' },
    ],
    formula: 'Length = mass / (density × π × (d/2)²). Cost = weight in kg × price per kg',
    compute: ({ g, d, rho, price }) => {
      need(g > 0 && d > 0 && rho > 0 && price >= 0, 'Enter positive values');
      const areaCm2 = Math.PI * Math.pow(d / 20, 2);
      const lenCm = g / (rho * areaCm2);
      return [
        { label: 'Filament length', value: `${fmt(lenCm / 100, 2)} m` },
        { label: 'Material cost', value: `₹${fmt((g / 1000) * price)}` },
      ];
    },
  },
  'electrolyte-sweat-rate-hydration-calc': {
    inputs: [
      { id: 'pre', label: 'Body weight before', unit: 'kg', default: '70' },
      { id: 'post', label: 'Body weight after', unit: 'kg', default: '69.2' },
      { id: 'fluid', label: 'Fluid drunk', unit: 'L', default: '0.5' },
      { id: 'hrs', label: 'Duration', unit: 'hours', default: '1' },
    ],
    formula: 'Sweat rate (L/h) = (weight before - weight after + fluid drunk) / hours, taking 1 kg of weight loss as about 1 L of sweat',
    note: 'Weigh yourself without clothes or with the same clothes, and subtract urine volume if you passed any.',
    compute: ({ pre, post, fluid, hrs }) => {
      need(pre > 0 && post > 0 && hrs > 0 && fluid >= 0, 'Enter positive values');
      const sweat = pre - post + fluid;
      return [
        { label: 'Total sweat loss', value: `${fmt(sweat, 2)} L` },
        { label: 'Sweat rate', value: `${fmt(sweat / hrs, 2)} L/h` },
        { label: 'Body weight change', value: `${fmt(((post - pre) / pre) * 100, 2)}%` },
      ];
    },
  },
  'cooking-pan-size-recipe-scaler-conv': {
    inputs: [
      { id: 'old', label: 'Recipe pan diameter', unit: 'cm', default: '20' },
      { id: 'neu', label: 'Your pan diameter', unit: 'cm', default: '25' },
    ],
    formula: 'Scale factor = (new diameter / old diameter)² for round pans (area ratio)',
    note: 'Baking time usually changes too; check for doneness earlier in a larger, shallower pan.',
    compute: ({ old, neu }) => {
      need(old > 0 && neu > 0, 'Enter positive diameters');
      const f = Math.pow(neu / old, 2);
      return [
        { label: 'Multiply ingredients by', value: `${fmt(f, 3)}×` },
        { label: 'Recipe pan area', value: `${fmt(Math.PI * Math.pow(old / 2, 2), 1)} cm²` },
        { label: 'Your pan area', value: `${fmt(Math.PI * Math.pow(neu / 2, 2), 1)} cm²` },
      ];
    },
  },
  'aspect-ratio-letterbox-padding-calc': {
    inputs: [
      { id: 'cw', label: 'Container width', unit: 'px', default: '1920' },
      { id: 'ch', label: 'Container height', unit: 'px', default: '1080' },
      { id: 'iw', label: 'Image width', unit: 'px', default: '1080' },
      { id: 'ih', label: 'Image height', unit: 'px', default: '1350' },
    ],
    formula: 'scale = min(container width / image width, container height / image height). Bars = (container - scaled size) / 2',
    compute: ({ cw, ch, iw, ih }) => {
      need(cw > 0 && ch > 0 && iw > 0 && ih > 0, 'Enter positive sizes');
      const s = Math.min(cw / iw, ch / ih);
      const w = iw * s;
      const h = ih * s;
      return [
        { label: 'Fitted size', value: `${fmt(w, 1)} × ${fmt(h, 1)} px` },
        { label: 'Left and right bars', value: `${fmt((cw - w) / 2, 1)} px each` },
        { label: 'Top and bottom bars', value: `${fmt((ch - h) / 2, 1)} px each` },
      ];
    },
  },
  'chi-square-goodness-of-fit-calc': {
    inputs: [
      { id: 'obs', label: 'Observed counts (comma separated)', default: '18, 22, 20, 25, 15, 20', type: 'text' },
      { id: 'exp', label: 'Expected counts (comma separated)', default: '20, 20, 20, 20, 20, 20', type: 'text' },
    ],
    formula: 'χ² = Σ (O - E)² / E, degrees of freedom = categories - 1',
    note: 'Compare χ² with the critical value for your significance level. For example df = 5 at 0.05 is 11.07.',
    compute: (_v, t) => {
      const o = nums(t.obs || '');
      const e = nums(t.exp || '');
      need(o.length === e.length && o.length >= 2, 'Both lists need the same number of values (at least 2)');
      need(e.every((x) => x > 0), 'Expected counts must be above 0');
      const chi = o.reduce((s, x, i) => s + Math.pow(x - e[i], 2) / e[i], 0);
      return [
        { label: 'χ² statistic', value: fmt(chi, 4) },
        { label: 'Degrees of freedom', value: String(o.length - 1) },
        { label: 'Sum observed / expected', value: `${fmt(o.reduce((a, b) => a + b, 0))} / ${fmt(e.reduce((a, b) => a + b, 0))}` },
      ];
    },
  },
  'sgpa-to-cgpa-semester-aggregator': {
    inputs: [
      { id: 'sgpa', label: 'SGPA of each semester (comma separated)', default: '8.2, 8.6, 7.9, 8.4', type: 'text' },
      { id: 'cr', label: 'Credits of each semester (comma separated, optional)', default: '', type: 'text', help: 'Leave empty to treat all semesters equally' },
    ],
    formula: 'CGPA = Σ (SGPA × credits) / Σ credits. With no credits entered, CGPA is the simple average.',
    note: 'Universities differ. Use the credit-weighted method if your university publishes it that way.',
    compute: (_v, t) => {
      const s = nums(t.sgpa || '');
      need(s.length >= 1, 'Enter at least one SGPA');
      const c = (t.cr || '').trim() ? nums(t.cr) : s.map(() => 1);
      need(c.length === s.length, 'Credits and SGPA lists must have the same length');
      const tc = c.reduce((a, b) => a + b, 0);
      const cg = s.reduce((a, x, i) => a + x * c[i], 0) / tc;
      return [
        { label: 'CGPA', value: fmt(cg, 3) },
        { label: 'Equivalent percentage (× 9.5)', value: `${fmt(cg * 9.5)}%` },
        { label: 'Semesters counted', value: String(s.length) },
      ];
    },
  },
};
