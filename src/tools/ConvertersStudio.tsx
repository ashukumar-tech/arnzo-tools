import { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';

const PANEL = 'rounded-xl border border-[#292929] bg-[#141414] p-4 sm:p-5 space-y-4';
const FIELD = 'w-full rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-2 text-sm text-[#E6E9EF]';
const BTN_PRIMARY =
  'rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white disabled:opacity-40 transition-colors';
const BTN_SECONDARY =
  'rounded-lg border border-[#292929] bg-[#0E1116] hover:border-white/25 px-3 py-2 text-xs font-medium text-[#E6E9EF] transition-colors';

interface Row {
  label: string;
  value: string;
}

interface LinearSpec {
  kind: 'linear';
  units: Array<{ id: string; label: string; toBase: number }>;
  defaultVal: number;
  disclaimer?: string;
}

interface CustomSpec {
  kind: 'custom';
  fields: Array<{ key: string; label: string; type?: 'number' | 'text' | 'select'; options?: string[]; defaultValue: string | number; step?: number }>;
  disclaimer?: string;
  compute: (v: Record<string, string | number>) => Row[];
}

type ConverterSpec = LinearSpec | CustomSpec;

function toRoman(num: number): string {
  const n = Math.floor(num);
  if (n <= 0 || n > 3999) return 'Out of standard range (1–3999)';
  const pairs: Array<[number, string]> = [
    [1000, 'M'], [900, 'CM'], [500, 'D'], [400, 'CD'],
    [100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'],
    [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I'],
  ];
  let rem = n;
  let out = '';
  for (const [val, sym] of pairs) {
    while (rem >= val) { out += sym; rem -= val; }
  }
  return out;
}

function fromRoman(str: string): number | null {
  const s = str.trim().toUpperCase();
  if (!/^[IVXLCDM]+$/.test(s)) return null;
  const map: Record<string, number> = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let total = 0;
  for (let i = 0; i < s.length; i++) {
    const cur = map[s[i]];
    const next = map[s[i + 1]] ?? 0;
    total += cur < next ? -cur : cur;
  }
  return total;
}

function latLonToUtm(lat: number, lon: number) {
  const zone = Math.floor((lon + 180) / 6) + 1;
  const a = 6378137;
  const f = 1 / 298.257223563;
  const k0 = 0.9996;
  const e2 = 2 * f - f * f;
  const ep2 = e2 / (1 - e2);
  const rad = Math.PI / 180;
  const phi = lat * rad;
  const lam = lon * rad;
  const lam0 = ((zone - 1) * 6 - 180 + 3) * rad;
  const N = a / Math.sqrt(1 - e2 * Math.sin(phi) ** 2);
  const T = Math.tan(phi) ** 2;
  const C = ep2 * Math.cos(phi) ** 2;
  const A = Math.cos(phi) * (lam - lam0);
  const M = a * ((1 - e2 / 4 - (3 * e2 ** 2) / 64) * phi - ((3 * e2) / 8 + (3 * e2 ** 2) / 32) * Math.sin(2 * phi) + ((15 * e2 ** 2) / 256) * Math.sin(4 * phi));
  const easting = k0 * N * (A + ((1 - T + C) * A ** 3) / 6) + 500000;
  let northing = k0 * (M + N * Math.tan(phi) * ((A ** 2) / 2 + ((5 - T + 9 * C + 4 * C ** 2) * A ** 4) / 24));
  if (lat < 0) northing += 10000000;
  return { zone, hemi: lat >= 0 ? 'N' : 'S', easting: Math.round(easting), northing: Math.round(northing) };
}

const SPECS: Record<string, ConverterSpec> = {
  'data-transfer-rate-bandwidth-conv': {
    kind: 'linear',
    defaultVal: 100,
    units: [
      { id: 'mbps', label: 'Megabits/sec (Mbps)', toBase: 1e6 },
      { id: 'gbps', label: 'Gigabits/sec (Gbps)', toBase: 1e9 },
      { id: 'kbps', label: 'Kilobits/sec (Kbps)', toBase: 1e3 },
      { id: 'bps', label: 'Bits/sec (bps)', toBase: 1 },
      { id: 'mbs', label: 'Megabytes/sec (MB/s)', toBase: 8e6 },
      { id: 'kbs', label: 'Kilobytes/sec (KB/s)', toBase: 8e3 },
      { id: 'gbs', label: 'Gigabytes/sec (GB/s)', toBase: 8e9 },
    ],
  },
  'fuel-economy-mileage-converter': {
    kind: 'custom',
    fields: [
      { key: 'val', label: 'Value', defaultValue: 18, step: 0.1 },
      { key: 'unit', label: 'Input Unit', type: 'select', options: ['km/L', 'L/100km', 'MPG (US)', 'MPG (UK)'], defaultValue: 'km/L' },
    ],
    compute: (v) => {
      const val = Math.max(0.01, Number(v.val) || 18);
      const u = String(v.unit);
      const kml = u === 'km/L' ? val : u === 'L/100km' ? 100 / val : u === 'MPG (US)' ? val * 0.425144 : val * 0.354006;
      return [
        { label: 'Kilometers per Liter (km/L)', value: `${kml.toFixed(2)} km/L` },
        { label: 'Liters per 100 km (L/100km)', value: `${(100 / kml).toFixed(2)} L/100km` },
        { label: 'Miles per Gallon (US MPG)', value: `${(kml / 0.425144).toFixed(2)} mpg` },
        { label: 'Miles per Gallon (UK MPG)', value: `${(kml / 0.354006).toFixed(2)} mpg` },
      ];
    },
  },
  'torque-moment-unit-converter': {
    kind: 'linear',
    defaultVal: 100,
    units: [
      { id: 'nm', label: 'Newton-meter (N·m)', toBase: 1 },
      { id: 'lbft', label: 'Pound-foot (lb·ft)', toBase: 1.355818 },
      { id: 'lbin', label: 'Pound-inch (lb·in)', toBase: 0.112985 },
      { id: 'kgfm', label: 'Kilogram-force meter (kgf·m)', toBase: 9.80665 },
    ],
  },
  'illuminance-luminance-light-conv': {
    kind: 'linear',
    defaultVal: 500,
    units: [
      { id: 'lux', label: 'Lux (lm/m²)', toBase: 1 },
      { id: 'fc', label: 'Foot-candle (fc)', toBase: 10.76391 },
      { id: 'phot', label: 'Phot (ph)', toBase: 10000 },
      { id: 'nox', label: 'Nox (nx)', toBase: 0.001 },
    ],
  },
  'cooking-volume-weight-kitchen-conv': {
    kind: 'linear',
    defaultVal: 1,
    units: [
      { id: 'cup', label: 'US Cup (236.588 mL)', toBase: 236.588 },
      { id: 'ml', label: 'Milliliter (mL)', toBase: 1 },
      { id: 'l', label: 'Liter (L)', toBase: 1000 },
      { id: 'tbsp', label: 'US Tablespoon (tbsp)', toBase: 14.7868 },
      { id: 'tsp', label: 'US Teaspoon (tsp)', toBase: 4.92892 },
      { id: 'floz', label: 'US Fluid Ounce (fl oz)', toBase: 29.5735 },
    ],
  },
  'volumetric-flow-rate-converter': {
    kind: 'linear',
    defaultVal: 10,
    units: [
      { id: 'lmin', label: 'Liters/min (L/min)', toBase: 1 },
      { id: 'ls', label: 'Liters/sec (L/s)', toBase: 60 },
      { id: 'm3h', label: 'Cubic meters/hr (m³/h)', toBase: 16.6667 },
      { id: 'cfm', label: 'Cubic feet/min (CFM)', toBase: 28.3168 },
      { id: 'gpm', label: 'US Gallons/min (GPM)', toBase: 3.78541 },
    ],
  },
  'dynamic-kinematic-viscosity-conv': {
    kind: 'linear',
    defaultVal: 1,
    units: [
      { id: 'cp', label: 'Centipoise (cP / mPa·s)', toBase: 0.001 },
      { id: 'pas', label: 'Pascal-second (Pa·s)', toBase: 1 },
      { id: 'poise', label: 'Poise (P)', toBase: 0.1 },
    ],
  },
  'radiation-dose-radioactivity-conv': {
    kind: 'linear',
    defaultVal: 1,
    disclaimer: 'Reference SI/legacy unit conversion only (1 Sv = 100 rem; 1 Gy = 100 rad). Not for radiation safety compliance.',
    units: [
      { id: 'msv', label: 'Millisievert (mSv)', toBase: 0.001 },
      { id: 'sv', label: 'Sievert (Sv)', toBase: 1 },
      { id: 'usv', label: 'Microsievert (µSv)', toBase: 1e-6 },
      { id: 'rem', label: 'rem', toBase: 0.01 },
      { id: 'mrem', label: 'Millirem (mrem)', toBase: 1e-5 },
    ],
  },
  'electric-charge-capacitance-conv': {
    kind: 'linear',
    defaultVal: 5000,
    units: [
      { id: 'mah', label: 'Milliampere-hour (mAh)', toBase: 3.6 },
      { id: 'ah', label: 'Ampere-hour (Ah)', toBase: 3600 },
      { id: 'c', label: 'Coulomb (C)', toBase: 1 },
    ],
  },
  'magnetic-flux-density-converter': {
    kind: 'linear',
    defaultVal: 1,
    units: [
      { id: 't', label: 'Tesla (T)', toBase: 1 },
      { id: 'mt', label: 'Millitesla (mT)', toBase: 0.001 },
      { id: 'ut', label: 'Microtesla (µT)', toBase: 1e-6 },
      { id: 'g', label: 'Gauss (G)', toBase: 0.0001 },
    ],
  },
  'typography-pt-px-mm-inch-converter': {
    kind: 'linear',
    defaultVal: 16,
    units: [
      { id: 'px', label: 'CSS Pixels (px @ 96 DPI)', toBase: 1 },
      { id: 'pt', label: 'Points (pt @ 72 DPI)', toBase: 96 / 72 },
      { id: 'rem', label: 'rem (@ 16px root)', toBase: 16 },
      { id: 'mm', label: 'Millimeters (mm)', toBase: 96 / 25.4 },
      { id: 'in', label: 'Inches (in)', toBase: 96 },
    ],
  },
  'land-area-bigha-kanal-marla-guntha-conv': {
    kind: 'custom',
    disclaimer: 'Bigha varies significantly by Indian state. Select your state below; Guntha (1,089 sq ft), Kanal (5,445 sq ft), and Marla (272.25 sq ft) follow standard survey definitions.',
    fields: [
      { key: 'val', label: 'Value', defaultValue: 1, step: 0.1 },
      { key: 'unit', label: 'Input Unit', type: 'select', options: ['Bigha', 'Acre', 'Hectare', 'Sq Ft', 'Sq Meter', 'Guntha', 'Kanal', 'Marla'], defaultValue: 'Bigha' },
      { key: 'state', label: 'State (for Bigha)', type: 'select', options: ['UP / Rajasthan / Bihar (27,225 sq ft Pucca)', 'Assam / West Bengal (14,400 sq ft)', 'Gujarat / Rajasthan Kachcha (17,424 sq ft)', 'Punjab / Haryana (10,890 sq ft)'], defaultValue: 'UP / Rajasthan / Bihar (27,225 sq ft Pucca)' },
    ],
    compute: (v) => {
      const val = Number(v.val) || 0;
      const st = String(v.state);
      const bighaSqFt = st.includes('14,400') ? 14400 : st.includes('17,424') ? 17424 : st.includes('10,890') ? 10890 : 27225;
      const factors: Record<string, number> = {
        Bigha: bighaSqFt,
        Acre: 43560,
        Hectare: 107639.104,
        'Sq Ft': 1,
        'Sq Meter': 10.7639104,
        Guntha: 1089,
        Kanal: 5445,
        Marla: 272.25,
      };
      const sqft = val * (factors[String(v.unit)] ?? 1);
      return [
        { label: 'Square Feet (sq ft)', value: `${sqft.toLocaleString(undefined, { maximumFractionDigits: 2 })} sq ft` },
        { label: 'Square Meters (m²)', value: `${(sqft / 10.7639104).toFixed(2)} m²` },
        { label: 'Acres', value: `${(sqft / 43560).toFixed(4)} acres` },
        { label: 'Hectares', value: `${(sqft / 107639.104).toFixed(4)} ha` },
        { label: 'Bigha (selected state)', value: `${(sqft / bighaSqFt).toFixed(4)} bigha` },
        { label: 'Guntha / Kanal / Marla', value: `${(sqft / 1089).toFixed(2)} guntha · ${(sqft / 5445).toFixed(2)} kanal · ${(sqft / 272.25).toFixed(2)} marla` },
      ];
    },
  },
  'fabric-gsm-yarn-count-tex-denier-conv': {
    kind: 'custom',
    fields: [
      { key: 'gsm', label: 'Fabric Weight (GSM g/m²)', defaultValue: 180 },
      { key: 'denier', label: 'Yarn Denier (g / 9000m)', defaultValue: 150 },
    ],
    compute: (v) => {
      const gsm = Number(v.gsm) || 0;
      const den = Number(v.denier) || 1;
      const tex = den / 9;
      return [
        { label: 'Fabric oz/yd²', value: `${(gsm * 0.0294935).toFixed(2)} oz/yd²` },
        { label: 'Yarn Tex (g/1000m)', value: `${tex.toFixed(2)} tex` },
        { label: 'Cotton Count (Ne)', value: `${(590.5 / tex).toFixed(2)} Ne` },
      ];
    },
  },
  'bitcoin-satoshi-btc-mbtc-unit-converter': {
    kind: 'linear',
    defaultVal: 100000,
    units: [
      { id: 'sat', label: 'Satoshis (sat)', toBase: 1 },
      { id: 'btc', label: 'Bitcoin (BTC)', toBase: 1e8 },
      { id: 'mbtc', label: 'Millibitcoin (mBTC)', toBase: 1e5 },
      { id: 'bits', label: 'Bits (µBTC)', toBase: 100 },
    ],
  },
  'shoe-clothing-size-international-conv': {
    kind: 'custom',
    fields: [{ key: 'usMen', label: 'US Men Shoe Size (6–13)', defaultValue: 9, step: 0.5 }],
    compute: (v) => {
      const us = Number(v.usMen) || 9;
      return [
        { label: 'US Men / Women', value: `Men ${us} / Women ${(us + 1.5).toFixed(1)}` },
        { label: 'UK / India', value: `UK ${(us - 0.5).toFixed(1)}` },
        { label: 'EU Size', value: `EU ${Math.round(us + 33)}` },
        { label: 'Mondopoint (cm)', value: `${(22 + (us - 4) * 0.85).toFixed(1)} cm` },
      ];
    },
  },
  'beaufort-wind-scale-douglas-sea-state': {
    kind: 'custom',
    fields: [{ key: 'knots', label: 'Wind Speed (knots)', defaultValue: 22 }],
    compute: (v) => {
      const k = Number(v.knots) || 0;
      const b = k < 1 ? 0 : k <= 3 ? 1 : k <= 6 ? 2 : k <= 10 ? 3 : k <= 16 ? 4 : k <= 21 ? 5 : k <= 27 ? 6 : k <= 33 ? 7 : k <= 40 ? 8 : k <= 47 ? 9 : k <= 55 ? 10 : k <= 63 ? 11 : 12;
      const labels = ['Calm', 'Light air', 'Light breeze', 'Gentle breeze', 'Moderate breeze', 'Fresh breeze', 'Strong breeze', 'Near gale', 'Gale', 'Strong gale', 'Storm', 'Violent storm', 'Hurricane force'];
      return [
        { label: 'Beaufort Force', value: `Force ${b} — ${labels[b]}` },
        { label: 'Speed (km/h / mph)', value: `${(k * 1.852).toFixed(1)} km/h · ${(k * 1.15078).toFixed(1)} mph` },
      ];
    },
  },
  'utm-mgrs-latitude-longitude-converter': {
    kind: 'custom',
    fields: [
      { key: 'lat', label: 'Latitude (°)', defaultValue: 28.6139, step: 0.0001 },
      { key: 'lon', label: 'Longitude (°)', defaultValue: 77.2090, step: 0.0001 },
    ],
    compute: (v) => {
      const u = latLonToUtm(Number(v.lat) || 0, Number(v.lon) || 0);
      return [
        { label: 'UTM Zone & Hemisphere', value: `${u.zone}${u.hemi}` },
        { label: 'Easting / Northing', value: `${u.easting} m E, ${u.northing} m N` },
      ];
    },
  },
  'roman-numeral-fraction-ancient-math-conv': {
    kind: 'custom',
    fields: [{ key: 'num', label: 'Integer (1–3999)', defaultValue: 2026 }],
    compute: (v) => {
      const n = Math.max(1, Math.min(3999, Math.floor(Number(v.num) || 1)));
      const b60: number[] = [];
      let rem = n;
      while (rem > 0) { b60.unshift(rem % 60); rem = Math.floor(rem / 60); }
      return [
        { label: 'Roman Numeral', value: toRoman(n) },
        { label: 'Babylonian Base-60', value: b60.join(':') || '0' },
        { label: 'Unit Fraction (1/n)', value: `1/${n} = ${(1 / n).toFixed(6)}` },
      ];
    },
  },
  'snellen-logmar-visual-acuity-converter': {
    kind: 'custom',
    disclaimer: 'Reference conversion only (LogMAR = log10(Denominator / 20)). Not a clinical eye exam.',
    fields: [{ key: 'den', label: 'Snellen Denominator (20/X)', defaultValue: 40, step: 5 }],
    compute: (v) => {
      const d = Math.max(10, Number(v.den) || 20);
      const logmar = Math.log10(d / 20);
      return [
        { label: 'US Snellen / Metric 6m', value: `20/${d} · 6/${(d * 0.3).toFixed(1)}` },
        { label: 'LogMAR', value: logmar.toFixed(2) },
        { label: 'Decimal Acuity', value: (20 / d).toFixed(2) },
      ];
    },
  },
  'slope-grade-rise-run-angle-converter': {
    kind: 'custom',
    fields: [
      { key: 'rise', label: 'Rise', defaultValue: 3, step: 0.1 },
      { key: 'run', label: 'Run', defaultValue: 20, step: 0.1 },
    ],
    compute: (v) => {
      const rise = Number(v.rise) || 0;
      const run = Math.max(0.0001, Number(v.run) || 1);
      const deg = (Math.atan(rise / run) * 180) / Math.PI;
      return [
        { label: 'Grade (%)', value: `${((rise / run) * 100).toFixed(2)}%` },
        { label: 'Angle (Degrees)', value: `${deg.toFixed(2)}°` },
        { label: 'Ratio', value: rise > 0 ? `1 : ${(run / rise).toFixed(2)}` : 'Flat (0)' },
      ];
    },
  },
  'map-scale-ground-distance-area-calc': {
    kind: 'custom',
    fields: [
      { key: 'rf', label: 'Map Scale Denominator (1 : N)', defaultValue: 50000 },
      { key: 'cm', label: 'Measured Map Length (cm)', defaultValue: 4.5, step: 0.1 },
    ],
    compute: (v) => {
      const rf = Math.max(1, Number(v.rf) || 50000);
      const km = (Number(v.cm) * rf) / 100000;
      return [
        { label: 'Ground Distance (km)', value: `${km.toFixed(3)} km` },
        { label: 'Ground Distance (miles)', value: `${(km * 0.621371).toFixed(3)} mi` },
      ];
    },
  },
  'roman-numeral-math-addition-subtraction': {
    kind: 'custom',
    fields: [
      { key: 'a', label: 'Roman Numeral A', type: 'text', defaultValue: 'XIV' },
      { key: 'op', label: 'Operation', type: 'select', options: ['+', '-', '*', '/'], defaultValue: '+' },
      { key: 'b', label: 'Roman Numeral B', type: 'text', defaultValue: 'VI' },
    ],
    compute: (v) => {
      const n1 = fromRoman(String(v.a));
      const n2 = fromRoman(String(v.b));
      if (n1 === null || n2 === null) return [{ label: 'Error', value: 'Enter valid Roman numerals (I, V, X, L, C, D, M).' }];
      const op = String(v.op);
      const res = op === '+' ? n1 + n2 : op === '-' ? n1 - n2 : op === '*' ? n1 * n2 : Math.floor(n1 / Math.max(1, n2));
      return [
        { label: 'Arabic Result', value: `${n1} ${op} ${n2} = ${res}` },
        { label: 'Roman Result', value: toRoman(res) },
      ];
    },
  },
  'api-gravity-specific-gravity-barrel-conv': {
    kind: 'custom',
    fields: [{ key: 'api', label: 'API Gravity (°API)', defaultValue: 35, step: 0.1 }],
    compute: (v) => {
      const sg = 141.5 / (Number(v.api) + 131.5);
      const kgL = sg * 0.999016;
      return [
        { label: 'Specific Gravity (60°F)', value: sg.toFixed(4) },
        { label: 'Density (kg/L)', value: `${kgL.toFixed(4)} kg/L` },
        { label: 'Barrels per Metric Ton', value: `${(1000 / (kgL * 158.987)).toFixed(2)} bbl/MT` },
      ];
    },
  },
  'ring-size-us-uk-eu-india-mm-converter': {
    kind: 'custom',
    fields: [{ key: 'diaMm', label: 'Inner Diameter (mm)', defaultValue: 17.3, step: 0.1 }],
    compute: (v) => {
      const d = Math.max(12, Number(v.diaMm) || 17.3);
      const us = (d - 11.63) / 0.8128;
      return [
        { label: 'US / Canada Size', value: us.toFixed(1) },
        { label: 'India Size', value: `${Math.round(us * 2.2 + 2)}` },
        { label: 'EU Circumference (mm)', value: `${Math.round(d * Math.PI)} mm` },
      ];
    },
  },
  'world-time-military-zulu-nato-conv': {
    kind: 'custom',
    fields: [
      { key: 'utcHour', label: 'UTC / Zulu Hour (0–23)', defaultValue: 14 },
      { key: 'offset', label: 'Target Offset (hours, e.g. 5.5 for IST)', defaultValue: 5.5, step: 0.5 },
    ],
    compute: (v) => {
      const z = ((Math.floor(Number(v.utcHour)) % 24) + 24) % 24;
      const local = (z + Number(v.offset) + 24) % 24;
      const hh = Math.floor(local);
      const mm = Math.round((local - hh) * 60);
      return [
        { label: 'Zulu Time (Z)', value: `${String(z).padStart(2, '0')}00Z` },
        { label: 'Local Time', value: `${String(hh).padStart(2, '0')}:${String(mm).padStart(2, '0')}` },
      ];
    },
  },
  'steroid-corticosteroid-equivalence-conv': {
    kind: 'custom',
    disclaimer: 'Educational reference only (Prednisone 5 mg ≈ Hydrocortisone 20 mg ≈ Methylprednisolone 4 mg ≈ Dexamethasone 0.75 mg). Not medical advice; verify with a clinician.',
    fields: [
      { key: 'mg', label: 'Dose (mg)', defaultValue: 20, step: 0.5 },
      { key: 'drug', label: 'Source Corticosteroid', type: 'select', options: ['Prednisone', 'Hydrocortisone', 'Prednisolone', 'Methylprednisolone', 'Dexamethasone'], defaultValue: 'Prednisone' },
    ],
    compute: (v) => {
      const mg = Math.max(0, Number(v.mg) || 0);
      const eq5: Record<string, number> = { Prednisone: 5, Prednisolone: 5, Hydrocortisone: 20, Methylprednisolone: 4, Dexamethasone: 0.75 };
      const predMg = (mg / (eq5[String(v.drug)] ?? 5)) * 5;
      return [
        { label: 'Prednisone / Prednisolone Eq', value: `${predMg.toFixed(2)} mg` },
        { label: 'Hydrocortisone Eq', value: `${((predMg / 5) * 20).toFixed(2)} mg` },
        { label: 'Methylprednisolone Eq', value: `${((predMg / 5) * 4).toFixed(2)} mg` },
        { label: 'Dexamethasone Eq', value: `${((predMg / 5) * 0.75).toFixed(2)} mg` },
      ];
    },
  },
  'opioid-morphine-milligram-equivalent-mme': {
    kind: 'custom',
    disclaimer: 'Educational reference only using standard CDC MME conversion factors. Do NOT use for unsupervised prescribing or dosing.',
    fields: [
      { key: 'mgDay', label: 'Total Daily Dose (mg/day)', defaultValue: 30 },
      { key: 'drug', label: 'Opioid', type: 'select', options: ['Morphine (1.0)', 'Oxycodone (1.5)', 'Hydrocodone (1.0)', 'Hydromorphone (4.0)', 'Codeine (0.15)', 'Tramadol (0.2)'], defaultValue: 'Oxycodone (1.5)' },
    ],
    compute: (v) => {
      const mg = Math.max(0, Number(v.mgDay) || 0);
      const m = String(v.drug).match(/\(([0-9.]+)\)/);
      const factor = m ? Number(m[1]) : 1;
      const mme = mg * factor;
      return [
        { label: 'Conversion Factor', value: `${factor}x` },
        { label: 'Estimated Daily MME', value: `${mme.toFixed(1)} MME/day` },
      ];
    },
  },
  'foreign-currency-cross-rate-arbitrage': {
    kind: 'custom',
    disclaimer: 'Uses your entered market quotes (no live FX feed).',
    fields: [
      { key: 'ab', label: 'Quote A/B (e.g. EUR/USD)', defaultValue: 1.085, step: 0.0001 },
      { key: 'bc', label: 'Quote B/C (e.g. USD/INR)', defaultValue: 84.5, step: 0.01 },
      { key: 'ac', label: 'Direct Quote A/C (e.g. EUR/INR)', defaultValue: 91.2, step: 0.01 },
    ],
    compute: (v) => {
      const implied = Number(v.ab) * Number(v.bc);
      const direct = Number(v.ac) || 1;
      const spreadPct = ((implied - direct) / direct) * 100;
      return [
        { label: 'Implied Cross Rate (A/B × B/C)', value: implied.toFixed(4) },
        { label: 'Direct Quote', value: direct.toFixed(4) },
        { label: 'Triangular Spread', value: `${spreadPct.toFixed(3)}%` },
      ];
    },
  },
  'optical-dbm-to-milliwatt-power-conv': {
    kind: 'custom',
    fields: [{ key: 'dbm', label: 'Power (dBm)', defaultValue: 0, step: 0.5 }],
    compute: (v) => {
      const mw = Math.pow(10, Number(v.dbm) / 10);
      return [
        { label: 'Milliwatts (mW)', value: `${mw.toFixed(4)} mW` },
        { label: 'Microwatts (µW)', value: `${(mw * 1000).toFixed(2)} µW` },
        { label: 'Watts (W)', value: `${(mw / 1000).toFixed(6)} W` },
      ];
    },
  },
  'us-uk-eu-au-plug-voltage-frequency-guide': {
    kind: 'custom',
    fields: [{ key: 'region', label: 'Country / Region', type: 'select', options: ['India (230V / 50Hz / Type C,D,M)', 'USA / Canada (120V / 60Hz / Type A,B)', 'UK (230V / 50Hz / Type G)', 'EU / Germany / France (230V / 50Hz / Type C,E,F)', 'Australia / NZ (230V / 50Hz / Type I)', 'Japan (100V / 50-60Hz / Type A,B)'], defaultValue: 'UK (230V / 50Hz / Type G)' }],
    compute: (v) => [{ label: 'Standard Mains Spec', value: String(v.region) }],
  },
  'international-paper-size-iso-ansi-arch': {
    kind: 'custom',
    fields: [{ key: 'size', label: 'Paper Standard', type: 'select', options: ['A4 (210 × 297 mm)', 'A3 (297 × 420 mm)', 'A5 (148 × 210 mm)', 'US Letter (215.9 × 279.4 mm)', 'US Legal (215.9 × 355.6 mm)', 'Tabloid (279.4 × 431.8 mm)', 'ARCH D (609.6 × 914.4 mm)'], defaultValue: 'A4 (210 × 297 mm)' }],
    compute: (v) => [{ label: 'Dimensions', value: String(v.size) }],
  },
  'global-shoe-bra-ring-shirt-size-matrix': {
    kind: 'custom',
    fields: [{ key: 'size', label: 'US Apparel Size', type: 'select', options: ['XS (US 0–2 / EU 32–34 / UK 4–6)', 'S (US 4–6 / EU 36–38 / UK 8–10)', 'M (US 8–10 / EU 40–42 / UK 12–14)', 'L (US 12–14 / EU 44–46 / UK 16–18)', 'XL (US 16–18 / EU 48–50 / UK 20–22)'], defaultValue: 'M (US 8–10 / EU 40–42 / UK 12–14)' }],
    compute: (v) => [{ label: 'Equivalent Matrix', value: String(v.size) }],
  },
  'hijri-islamic-gregorian-date-converter': {
    kind: 'custom',
    disclaimer: 'Uses browser Intl.DateTimeFormat (islamic-umalqura). Local moon-sighting dates may differ by ±1 day.',
    fields: [{ key: 'date', label: 'Gregorian Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-12-21' }],
    compute: (v) => {
      const d = new Date(`${String(v.date)}T12:00:00Z`);
      if (Number.isNaN(d.getTime())) return [{ label: 'Error', value: 'Enter YYYY-MM-DD' }];
      const hijri = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', { dateStyle: 'full' }).format(d);
      return [{ label: 'Hijri (Umm al-Qura)', value: hijri }];
    },
  },
  'hebrew-jewish-gregorian-date-converter': {
    kind: 'custom',
    disclaimer: 'Uses browser Intl.DateTimeFormat (hebrew). Hebrew calendar days begin at sunset.',
    fields: [{ key: 'date', label: 'Gregorian Date (YYYY-MM-DD)', type: 'text', defaultValue: '2026-12-21' }],
    compute: (v) => {
      const d = new Date(`${String(v.date)}T12:00:00Z`);
      if (Number.isNaN(d.getTime())) return [{ label: 'Error', value: 'Enter YYYY-MM-DD' }];
      const heb = new Intl.DateTimeFormat('en-u-ca-hebrew', { dateStyle: 'full' }).format(d);
      return [{ label: 'Hebrew Calendar Date', value: heb }];
    },
  },
  'international-shoe-width-mondopoint-calc': {
    kind: 'custom',
    fields: [
      { key: 'lenMm', label: 'Foot Length (mm)', defaultValue: 265 },
      { key: 'widMm', label: 'Foot Width (mm)', defaultValue: 102 },
    ],
    compute: (v) => {
      const len = Number(v.lenMm) || 265;
      const wid = Number(v.widMm) || 102;
      const ratio = wid / len;
      const code = ratio < 0.36 ? 'B (Narrow)' : ratio < 0.39 ? 'D (Standard)' : ratio < 0.42 ? 'EE (Wide)' : '4E (Extra Wide)';
      return [
        { label: 'Mondopoint', value: `${Math.round(len)} / ${Math.round(wid)}` },
        { label: 'Estimated Width Fit', value: code },
      ];
    },
  },
  'european-vs-us-oven-gas-mark-temp-conv': {
    kind: 'custom',
    fields: [{ key: 'c', label: 'Conventional Oven (°C)', defaultValue: 180 }],
    compute: (v) => {
      const c = Number(v.c) || 180;
      const f = (c * 9) / 5 + 32;
      const gas = Math.max(0.25, Math.round(((c - 121) / 14) * 2) / 2);
      return [
        { label: 'Fan / Convection (°C)', value: `${Math.round(c - 20)} °C` },
        { label: 'Fahrenheit (°F)', value: `${Math.round(f)} °F` },
        { label: 'UK Gas Mark (approx)', value: `Gas Mark ${gas}` },
      ];
    },
  },
  'butter-flour-sugar-cup-gram-density-conv': {
    kind: 'custom',
    fields: [
      { key: 'cups', label: 'US Cups', defaultValue: 1, step: 0.25 },
      { key: 'ing', label: 'Ingredient', type: 'select', options: ['All-Purpose Flour (120g/cup)', 'Granulated Sugar (200g/cup)', 'Butter (227g/cup)', 'Brown Sugar Packed (213g/cup)', 'Honey (340g/cup)', 'Rolled Oats (90g/cup)'], defaultValue: 'All-Purpose Flour (120g/cup)' },
    ],
    compute: (v) => {
      const m = String(v.ing).match(/\((\d+)g/);
      const gPerCup = m ? Number(m[1]) : 120;
      const grams = (Number(v.cups) || 0) * gPerCup;
      return [
        { label: 'Weight (Grams)', value: `${grams.toFixed(1)} g` },
        { label: 'Weight (Ounces)', value: `${(grams / 28.3495).toFixed(2)} oz` },
      ];
    },
  },
  'rock-climbing-bouldering-grade-converter': {
    kind: 'custom',
    fields: [{ key: 'vGrade', label: 'Hueco V-Scale (0–12)', defaultValue: 4 }],
    compute: (v) => {
      const idx = Math.max(0, Math.min(12, Math.round(Number(v.vGrade) || 0)));
      const font = ['4', '5', '5+', '6A', '6B+', '6C+', '7A', '7A+', '7B+', '7C', '7C+', '8A', '8A+'][idx];
      return [
        { label: 'Hueco V-Grade', value: `V${idx}` },
        { label: 'Fontainebleau Grade', value: font },
      ];
    },
  },
  'international-laundry-care-symbol-decoder': {
    kind: 'custom',
    fields: [{ key: 'sym', label: 'Care Symbol Group', type: 'select', options: ['Tub (30°/40°/Hand Wash)', 'Triangle (Bleach / Non-Chlorine / Do Not Bleach)', 'Square+Circle (Tumble Dry Heat)', 'Iron (1/2/3 Dots = Low/Med/High)', 'Circle (Dry Clean P/F/W)'], defaultValue: 'Tub (30°/40°/Hand Wash)' }],
    compute: (v) => [{ label: 'ISO 3758 Meaning', value: String(v.sym) }],
  },
  'world-electricity-plug-voltage-adapter-pack': {
    kind: 'custom',
    fields: [{ key: 'dest', label: 'Destination', type: 'select', options: ['Europe (Type C/E/F · 230V)', 'UK & Ireland (Type G · 230V)', 'USA / Canada / Japan (Type A/B · 100–120V)', 'Australia / China (Type I · 220–230V)'], defaultValue: 'Europe (Type C/E/F · 230V)' }],
    compute: (v) => [{ label: 'Required Adapter & Voltage Check', value: `${String(v.dest)} — verify dual-voltage (100–240V) label on chargers.` }],
  },
  'bread-yeast-converter-fresh-active-instant': {
    kind: 'custom',
    fields: [
      { key: 'g', label: 'Yeast Weight (grams)', defaultValue: 7, step: 0.5 },
      { key: 'type', label: 'Source Yeast', type: 'select', options: ['Instant / Rapid-Rise', 'Active Dry', 'Fresh / Cake'], defaultValue: 'Instant / Rapid-Rise' },
    ],
    compute: (v) => {
      const g = Math.max(0, Number(v.g) || 0);
      const t = String(v.type);
      const instant = t === 'Instant / Rapid-Rise' ? g : t === 'Active Dry' ? g / 1.25 : g / 3;
      return [
        { label: 'Instant / Rapid-Rise Yeast', value: `${instant.toFixed(2)} g` },
        { label: 'Active Dry Yeast (1.25×)', value: `${(instant * 1.25).toFixed(2)} g` },
        { label: 'Fresh / Cake Yeast (3×)', value: `${(instant * 3).toFixed(2)} g` },
      ];
    },
  },
  'thermocouple-type-k-j-t-mv-temp-conv': {
    kind: 'custom',
    disclaimer: 'Linearized sensitivity approximation (Type K ~41 µV/°C, Type J ~52 µV/°C, Type T ~43 µV/°C) assuming 0°C cold junction.',
    fields: [
      { key: 'mv', label: 'Thermocouple Voltage (mV)', defaultValue: 4.1, step: 0.1 },
      { key: 'type', label: 'Thermocouple Type', type: 'select', options: ['Type K', 'Type J', 'Type T'], defaultValue: 'Type K' },
    ],
    compute: (v) => {
      const coeff = v.type === 'Type J' ? 0.052 : v.type === 'Type T' ? 0.043 : 0.041;
      const c = Number(v.mv) / coeff;
      return [
        { label: 'Estimated Temperature (°C)', value: `${c.toFixed(1)} °C` },
        { label: 'Estimated Temperature (°F)', value: `${((c * 9) / 5 + 32).toFixed(1)} °F` },
      ];
    },
  },
  'optical-lens-diopter-focal-vertex-power': {
    kind: 'custom',
    disclaimer: 'Optical reference formula only (Fc = F / (1 - d·F)). Consult an optometrist for prescriptions.',
    fields: [
      { key: 'diopter', label: 'Spectacle Power (Diopters D)', defaultValue: -5.0, step: 0.25 },
      { key: 'vertexMm', label: 'Vertex Distance (mm)', defaultValue: 12 },
    ],
    compute: (v) => {
      const f = Number(v.diopter) || 0;
      const d = (Number(v.vertexMm) || 12) / 1000;
      const contact = f / (1 - d * f);
      return [
        { label: 'Focal Length', value: f !== 0 ? `${(1000 / f).toFixed(1)} mm` : '∞' },
        { label: 'Contact Lens Equivalent Power', value: `${contact.toFixed(2)} D` },
      ];
    },
  },
  'world-time-zones-flight-jetlag-planner': {
    kind: 'custom',
    fields: [
      { key: 'origUtc', label: 'Origin UTC Offset (hrs)', defaultValue: 5.5, step: 0.5 },
      { key: 'destUtc', label: 'Destination UTC Offset (hrs)', defaultValue: -5, step: 0.5 },
    ],
    compute: (v) => {
      const diff = Number(v.destUtc) - Number(v.origUtc);
      return [
        { label: 'Time Zone Shift', value: `${diff > 0 ? '+' : ''}${diff} hours` },
        { label: 'Estimated Adaptation Days', value: `${Math.ceil(Math.abs(diff) / 1.5)} days` },
      ];
    },
  },
  'spectroscopy-raman-shift-wavelength-conv': {
    kind: 'custom',
    fields: [
      { key: 'laserNm', label: 'Excitation Laser (nm)', defaultValue: 532 },
      { key: 'shiftCm', label: 'Raman Shift (cm⁻¹)', defaultValue: 1580 },
    ],
    compute: (v) => {
      const l0 = Math.max(100, Number(v.laserNm) || 532);
      const outNm = 1e7 / (1e7 / l0 - Number(v.shiftCm));
      return [{ label: 'Scattered Stokes Wavelength', value: `${outNm.toFixed(2)} nm` }];
    },
  },
  'gold-silver-ratio-troy-ounce-gram-conv': {
    kind: 'custom',
    fields: [
      { key: 'grams', label: 'Bullion Weight (grams)', defaultValue: 31.1035, step: 0.1 },
      { key: 'goldPrice', label: 'Gold Price per oz (user quote)', defaultValue: 2650 },
      { key: 'silverPrice', label: 'Silver Price per oz (user quote)', defaultValue: 31 },
    ],
    compute: (v) => {
      const g = Number(v.grams) || 0;
      const ratio = Number(v.goldPrice) / Math.max(0.01, Number(v.silverPrice));
      return [
        { label: 'Troy Ounces (ozt)', value: `${(g / 31.1034768).toFixed(4)} ozt` },
        { label: 'Indian Tola (11.6638g)', value: `${(g / 11.6638038).toFixed(4)} tola` },
        { label: 'Gold / Silver Ratio', value: `${ratio.toFixed(2)} : 1` },
      ];
    },
  },
  'world-metric-imperial-kitchen-diy-cheat': {
    kind: 'linear',
    defaultVal: 1,
    units: [
      { id: 'in', label: 'Inches (in)', toBase: 25.4 },
      { id: 'mm', label: 'Millimeters (mm)', toBase: 1 },
      { id: 'cm', label: 'Centimeters (cm)', toBase: 10 },
      { id: 'ft', label: 'Feet (ft)', toBase: 304.8 },
    ],
  },
  'world-3000-tools-milestone-unit-hub': {
    kind: 'linear',
    defaultVal: 1,
    units: [
      { id: 'km', label: 'Kilometers (km)', toBase: 1000 },
      { id: 'm', label: 'Meters (m)', toBase: 1 },
      { id: 'mi', label: 'Miles (mi)', toBase: 1609.344 },
      { id: 'ft', label: 'Feet (ft)', toBase: 0.3048 },
    ],
  },
};

export const CONVERTER_STUDIO_IDS = new Set<string>([
  'base64-to-file-downloader',
  ...Object.keys(SPECS),
]);

export function ConvertersStudio({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const spec = SPECS[key];

  // Base64 to File Downloader
  const [b64Input, setB64Input] = useState('');
  const [b64Name, setB64Name] = useState('decoded-file');
  const [b64Status, setB64Status] = useState('');

  // Linear unit state
  const [linearVal, setLinearVal] = useState<number>(spec?.kind === 'linear' ? spec.defaultVal : 1);
  const [fromUnit, setFromUnit] = useState<string>(spec?.kind === 'linear' ? spec.units[0].id : '');

  // Custom converter state
  const [customVals, setCustomVals] = useState<Record<string, string | number>>(() => {
    const init: Record<string, string | number> = {};
    if (spec?.kind === 'custom') {
      for (const f of spec.fields) init[f.key] = f.defaultValue;
    }
    return init;
  });

  const linearRows = useMemo(() => {
    if (spec?.kind !== 'linear') return [];
    const src = spec.units.find((u) => u.id === fromUnit) ?? spec.units[0];
    const base = linearVal * src.toBase;
    return spec.units.map((u) => ({
      label: u.label,
      value: (base / u.toBase).toLocaleString(undefined, { maximumSignificantDigits: 8 }),
    }));
  }, [spec, linearVal, fromUnit]);

  const customRows = useMemo(() => {
    if (spec?.kind !== 'custom') return [];
    return spec.compute(customVals);
  }, [spec, customVals]);

  if (key === 'base64-to-file-downloader') {
    const decodeAndDownload = () => {
      const trimmed = b64Input.trim();
      if (!trimmed) {
        setB64Status('Paste a Base64 string or data URI first.');
        return;
      }
      try {
        let mime = 'application/octet-stream';
        let ext = 'bin';
        let rawB64 = trimmed;
        const dataUriMatch = trimmed.match(/^data:([^;,]+);base64,([\s\S]+)$/i);
        if (dataUriMatch) {
          mime = dataUriMatch[1];
          rawB64 = dataUriMatch[2];
          ext = mime.split('/')[1]?.split('+')[0] || 'bin';
        }
        const cleaned = rawB64.replace(/\s+/g, '');
        if (!/^[A-Za-z0-9+/=]+$/.test(cleaned)) {
          throw new Error('Invalid Base64 characters detected.');
        }
        const bin = atob(cleaned);
        const bytes = new Uint8Array(bin.length);
        for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
        const blob = new Blob([bytes], { type: mime });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${b64Name || 'decoded-file'}.${ext}`;
        a.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1200);
        setB64Status(`Decoded ${bytes.length.toLocaleString()} bytes (${mime}) and downloaded ${b64Name}.${ext}.`);
      } catch (e) {
        setB64Status(e instanceof Error ? e.message : 'Invalid Base64 payload.');
      }
    };

    return (
      <section className={PANEL}>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => {
              setB64Input('data:text/plain;base64,SGVsbG8gZnJvbSBBUk5aTyBUb29scyBCYXNlNjQgRGVjb2RlciE=');
              setB64Name('arnzo-sample');
              setB64Status('Loaded sample Base64 text data URI.');
            }}
            className={BTN_SECONDARY}
          >
            Load Sample Data URI
          </button>
        </div>
        <textarea
          value={b64Input}
          onChange={(e) => setB64Input(e.target.value)}
          rows={5}
          placeholder="Paste data:image/png;base64,... or raw Base64 string..."
          className={FIELD + ' font-mono text-xs'}
        />
        <div className="flex flex-wrap gap-2 items-center">
          <input value={b64Name} onChange={(e) => setB64Name(e.target.value)} placeholder="Filename" className={FIELD + ' w-48'} />
          <button type="button" onClick={decodeAndDownload} className={BTN_PRIMARY}>
            Validate &amp; Download File
          </button>
        </div>
        {b64Status && <p role="status" className="text-xs text-[#CBD5E1]">{b64Status}</p>}
      </section>
    );
  }

  if (!spec) return null;

  return (
    <section className={PANEL}>
      {spec.disclaimer && (
        <div className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-200">
          {spec.disclaimer}
        </div>
      )}

      {spec.kind === 'linear' ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="text-xs text-[#A3A3A3]">
              Input Value
              <input type="number" value={linearVal} onChange={(e) => setLinearVal(Number(e.target.value))} className={FIELD + ' mt-1'} />
            </label>
            <label className="text-xs text-[#A3A3A3]">
              Source Unit
              <select value={fromUnit} onChange={(e) => setFromUnit(e.target.value)} className={FIELD + ' mt-1'}>
                {spec.units.map((u) => <option key={u.id} value={u.id}>{u.label}</option>)}
              </select>
            </label>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {linearRows.map((r) => (
              <div key={r.label} className="rounded-lg bg-[#0E1116] p-3 border border-white/[0.06]">
                <div className="text-[11px] text-[#7B8598]">{r.label}</div>
                <div className="mt-1 text-sm font-semibold text-white">{r.value}</div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <div className="grid gap-3 sm:grid-cols-2">
            {spec.fields.map((f) => (
              <label key={f.key} className="text-xs text-[#A3A3A3]">
                {f.label}
                {f.type === 'select' ? (
                  <select
                    value={String(customVals[f.key] ?? f.defaultValue)}
                    onChange={(e) => setCustomVals((p) => ({ ...p, [f.key]: e.target.value }))}
                    className={FIELD + ' mt-1'}
                  >
                    {(f.options ?? []).map((opt) => <option key={opt} value={opt}>{opt}</option>)}
                  </select>
                ) : (
                  <input
                    type={f.type === 'text' ? 'text' : 'number'}
                    step={f.step ?? 1}
                    value={customVals[f.key] ?? f.defaultValue}
                    onChange={(e) => setCustomVals((p) => ({ ...p, [f.key]: f.type === 'text' ? e.target.value : Number(e.target.value) }))}
                    className={FIELD + ' mt-1'}
                  />
                )}
              </label>
            ))}
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2">
            {customRows.map((r) => (
              <div key={r.label} className="rounded-lg bg-[#0E1116] p-3 border border-white/[0.06]">
                <div className="text-[11px] text-[#7B8598]">{r.label}</div>
                <div className="mt-1 text-sm font-semibold text-white">{r.value}</div>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
