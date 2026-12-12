export interface UnitSpec {
  id: string;
  name: string;
  symbol: string;
  factor: number; // factor to base unit
}

export interface UnitGroupSpec {
  groupId: string;
  subcategory: string;
  baseSymbol: string;
  isTemperature?: boolean;
  units: UnitSpec[];
}

export const UNIT_GROUPS: UnitGroupSpec[] = [
  {
    groupId: 'length',
    subcategory: 'Length & Distance',
    baseSymbol: 'm',
    units: [
      { id: 'mm', name: 'Millimeters', symbol: 'mm', factor: 0.001 },
      { id: 'cm', name: 'Centimeters', symbol: 'cm', factor: 0.01 },
      { id: 'm', name: 'Meters', symbol: 'm', factor: 1 },
      { id: 'km', name: 'Kilometers', symbol: 'km', factor: 1000 },
      { id: 'in', name: 'Inches', symbol: 'in', factor: 0.0254 },
      { id: 'ft', name: 'Feet', symbol: 'ft', factor: 0.3048 },
      { id: 'yd', name: 'Yards', symbol: 'yd', factor: 0.9144 },
      { id: 'mi', name: 'Miles', symbol: 'mi', factor: 1609.344 },
      { id: 'nmi', name: 'Nautical Miles', symbol: 'nmi', factor: 1852 },
      { id: 'um', name: 'Micrometers', symbol: 'µm', factor: 1e-6 },
    ],
  },
  {
    groupId: 'weight',
    subcategory: 'Weight & Mass',
    baseSymbol: 'kg',
    units: [
      { id: 'mg', name: 'Milligrams', symbol: 'mg', factor: 1e-6 },
      { id: 'g', name: 'Grams', symbol: 'g', factor: 0.001 },
      { id: 'kg', name: 'Kilograms', symbol: 'kg', factor: 1 },
      { id: 't', name: 'Metric Tons', symbol: 't', factor: 1000 },
      { id: 'oz', name: 'Ounces', symbol: 'oz', factor: 0.028349523125 },
      { id: 'lb', name: 'Pounds', symbol: 'lb', factor: 0.45359237 },
      { id: 'st', name: 'Stone', symbol: 'st', factor: 6.35029318 },
      { id: 'ct', name: 'Carats', symbol: 'ct', factor: 0.0002 },
    ],
  },
  {
    groupId: 'temperature',
    subcategory: 'Temperature',
    baseSymbol: 'C',
    isTemperature: true,
    units: [
      { id: 'c', name: 'Celsius', symbol: '°C', factor: 1 },
      { id: 'f', name: 'Fahrenheit', symbol: '°F', factor: 1 },
      { id: 'k', name: 'Kelvin', symbol: 'K', factor: 1 },
      { id: 'r', name: 'Rankine', symbol: '°R', factor: 1 },
    ],
  },
  {
    groupId: 'area',
    subcategory: 'Area',
    baseSymbol: 'm2',
    units: [
      { id: 'sqmm', name: 'Square Millimeters', symbol: 'mm²', factor: 1e-6 },
      { id: 'sqcm', name: 'Square Centimeters', symbol: 'cm²', factor: 1e-4 },
      { id: 'sqm', name: 'Square Meters', symbol: 'm²', factor: 1 },
      { id: 'ha', name: 'Hectares', symbol: 'ha', factor: 10000 },
      { id: 'sqkm', name: 'Square Kilometers', symbol: 'km²', factor: 1e6 },
      { id: 'sqin', name: 'Square Inches', symbol: 'in²', factor: 0.00064516 },
      { id: 'sqft', name: 'Square Feet', symbol: 'ft²', factor: 0.09290304 },
      { id: 'sqyd', name: 'Square Yards', symbol: 'yd²', factor: 0.83612736 },
      { id: 'acre', name: 'Acres', symbol: 'ac', factor: 4046.8564224 },
      { id: 'sqmi', name: 'Square Miles', symbol: 'mi²', factor: 2589988.110336 },
    ],
  },
  {
    groupId: 'volume',
    subcategory: 'Volume & Cooking',
    baseSymbol: 'l',
    units: [
      { id: 'ml', name: 'Milliliters', symbol: 'mL', factor: 0.001 },
      { id: 'l', name: 'Liters', symbol: 'L', factor: 1 },
      { id: 'm3', name: 'Cubic Meters', symbol: 'm³', factor: 1000 },
      { id: 'gal', name: 'US Gallons', symbol: 'gal', factor: 3.785411784 },
      { id: 'qt', name: 'US Quarts', symbol: 'qt', factor: 0.946352946 },
      { id: 'pt', name: 'US Pints', symbol: 'pt', factor: 0.473176473 },
      { id: 'cup', name: 'US Cups', symbol: 'cup', factor: 0.2365882365 },
      { id: 'floz', name: 'Fluid Ounces', symbol: 'fl oz', factor: 0.0295735295625 },
      { id: 'tbsp', name: 'Tablespoons', symbol: 'tbsp', factor: 0.01478676478125 },
      { id: 'tsp', name: 'Teaspoons', symbol: 'tsp', factor: 0.00492892159375 },
    ],
  },
  {
    groupId: 'speed',
    subcategory: 'Speed & Velocity',
    baseSymbol: 'mps',
    units: [
      { id: 'mps', name: 'Meters per Second', symbol: 'm/s', factor: 1 },
      { id: 'kmh', name: 'Kilometers per Hour', symbol: 'km/h', factor: 1 / 3.6 },
      { id: 'mph', name: 'Miles per Hour', symbol: 'mph', factor: 0.44704 },
      { id: 'knot', name: 'Knots', symbol: 'kn', factor: 0.5144444444 },
      { id: 'fps', name: 'Feet per Second', symbol: 'ft/s', factor: 0.3048 },
      { id: 'mach', name: 'Mach', symbol: 'Ma', factor: 343 },
    ],
  },
  {
    groupId: 'data',
    subcategory: 'Data Storage',
    baseSymbol: 'B',
    units: [
      { id: 'bit', name: 'Bits', symbol: 'b', factor: 0.125 },
      { id: 'byte', name: 'Bytes', symbol: 'B', factor: 1 },
      { id: 'kb', name: 'Kilobytes', symbol: 'KB', factor: 1e3 },
      { id: 'mb', name: 'Megabytes', symbol: 'MB', factor: 1e6 },
      { id: 'gb', name: 'Gigabytes', symbol: 'GB', factor: 1e9 },
      { id: 'tb', name: 'Terabytes', symbol: 'TB', factor: 1e12 },
      { id: 'pb', name: 'Petabytes', symbol: 'PB', factor: 1e15 },
      { id: 'kib', name: 'Kibibytes', symbol: 'KiB', factor: 1024 },
      { id: 'mib', name: 'Mebibytes', symbol: 'MiB', factor: 1024 ** 2 },
      { id: 'gib', name: 'Gibibytes', symbol: 'GiB', factor: 1024 ** 3 },
    ],
  },
  {
    groupId: 'time',
    subcategory: 'Time Duration',
    baseSymbol: 's',
    units: [
      { id: 'ms', name: 'Milliseconds', symbol: 'ms', factor: 0.001 },
      { id: 's', name: 'Seconds', symbol: 's', factor: 1 },
      { id: 'min', name: 'Minutes', symbol: 'min', factor: 60 },
      { id: 'hr', name: 'Hours', symbol: 'hr', factor: 3600 },
      { id: 'day', name: 'Days', symbol: 'd', factor: 86400 },
      { id: 'wk', name: 'Weeks', symbol: 'wk', factor: 604800 },
      { id: 'mo', name: 'Months (30d)', symbol: 'mo', factor: 2592000 },
      { id: 'yr', name: 'Years (365d)', symbol: 'yr', factor: 31536000 },
    ],
  },
  {
    groupId: 'pressure',
    subcategory: 'Pressure',
    baseSymbol: 'Pa',
    units: [
      { id: 'pa', name: 'Pascals', symbol: 'Pa', factor: 1 },
      { id: 'kpa', name: 'Kilopascals', symbol: 'kPa', factor: 1000 },
      { id: 'bar', name: 'Bar', symbol: 'bar', factor: 100000 },
      { id: 'psi', name: 'PSI', symbol: 'psi', factor: 6894.75729317 },
      { id: 'atm', name: 'Atmospheres', symbol: 'atm', factor: 101325 },
    ],
  },
  {
    groupId: 'energy',
    subcategory: 'Energy',
    baseSymbol: 'J',
    units: [
      { id: 'j', name: 'Joules', symbol: 'J', factor: 1 },
      { id: 'kj', name: 'Kilojoules', symbol: 'kJ', factor: 1000 },
      { id: 'cal', name: 'Calories', symbol: 'cal', factor: 4.184 },
      { id: 'kcal', name: 'Kilocalories', symbol: 'kcal', factor: 4184 },
      { id: 'wh', name: 'Watt-hours', symbol: 'Wh', factor: 3600 },
      { id: 'kwh', name: 'Kilowatt-hours', symbol: 'kWh', factor: 3600000 },
    ],
  },
  {
    groupId: 'power',
    subcategory: 'Power',
    baseSymbol: 'W',
    units: [
      { id: 'w', name: 'Watts', symbol: 'W', factor: 1 },
      { id: 'kw', name: 'Kilowatts', symbol: 'kW', factor: 1000 },
      { id: 'mw', name: 'Megawatts', symbol: 'MW', factor: 1e6 },
      { id: 'hp', name: 'Horsepower', symbol: 'hp', factor: 745.69987158 },
    ],
  },
  {
    groupId: 'angle',
    subcategory: 'Angles',
    baseSymbol: 'deg',
    units: [
      { id: 'deg', name: 'Degrees', symbol: '°', factor: 1 },
      { id: 'rad', name: 'Radians', symbol: 'rad', factor: 180 / Math.PI },
      { id: 'grad', name: 'Gradians', symbol: 'gon', factor: 0.9 },
      { id: 'turn', name: 'Turns', symbol: 'rev', factor: 360 },
    ],
  },
  {
    groupId: 'frequency',
    subcategory: 'Frequency',
    baseSymbol: 'Hz',
    units: [
      { id: 'hz', name: 'Hertz', symbol: 'Hz', factor: 1 },
      { id: 'khz', name: 'Kilohertz', symbol: 'kHz', factor: 1e3 },
      { id: 'mhz', name: 'Megahertz', symbol: 'MHz', factor: 1e6 },
      { id: 'ghz', name: 'Gigahertz', symbol: 'GHz', factor: 1e9 },
    ],
  },
];

export function convertUnitValue(
  value: number,
  group: UnitGroupSpec,
  fromUnit: UnitSpec,
  toUnit: UnitSpec,
): number {
  if (!Number.isFinite(value)) return NaN;
  if (fromUnit.id === toUnit.id) return value;

  if (group.isTemperature) {
    let celsius = value;
    if (fromUnit.id === 'f') celsius = (value - 32) * (5 / 9);
    else if (fromUnit.id === 'k') celsius = value - 273.15;
    else if (fromUnit.id === 'r') celsius = (value - 491.67) * (5 / 9);

    if (toUnit.id === 'c') return celsius;
    if (toUnit.id === 'f') return celsius * (9 / 5) + 32;
    if (toUnit.id === 'k') return celsius + 273.15;
    if (toUnit.id === 'r') return (celsius + 273.15) * (9 / 5);
  }

  const baseValue = value * fromUnit.factor;
  return baseValue / toUnit.factor;
}

export function formatUnitFactor(val: number): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e9 || abs < 1e-6) {
    return val.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(val.toPrecision(7)).toString();
}
