import type {
  BusinessComputationOutput,
  BusinessFieldDef,
  BusinessMetricRow,
  BusinessSector,
} from '@/src/utils/businessMath';

export interface ExpansionTopicSpec {
  id: string;
  name: string;
  sector: BusinessSector;
  shortDescription: string;
  usageNote: string;
  benchmarkLabel: string;
  defaultFloor: number;
  defaultCeiling: number;
  checklistItems: [string, string, string, string, string];
  templateBody: (org: string, owner: string, period: string) => string;
  fields: BusinessFieldDef[];
  compute: (inputs: Record<string, string>) => BusinessComputationOutput;
}

export function pNum(inputs: Record<string, string>, key: string, fallback = 0): number {
  const raw = inputs[key];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function fmtDec(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return Number(value.toFixed(decimals)).toLocaleString('en-US', {
    minimumFractionDigits: decimals === 0 ? 0 : undefined,
    maximumFractionDigits: decimals,
  });
}

export function fmtCurr(value: number, symbol = '$', decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '-' : '';
  return `${sign}${symbol}${fmtDec(Math.abs(value), decimals)}`;
}

export function fmtPctVal(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return `${fmtDec(value, decimals)}%`;
}

export function numField(
  key: string,
  label: string,
  defaultValue: string,
  min = '0',
): BusinessFieldDef {
  return { key, label, type: 'number', defaultValue, min, step: 'any' };
}

export function selField(
  key: string,
  label: string,
  defaultValue: string,
  options: Array<{ value: string; label: string }>,
): BusinessFieldDef {
  return { key, label, type: 'select', defaultValue, options };
}

export function textField(
  key: string,
  label: string,
  defaultValue: string,
  placeholder?: string,
): BusinessFieldDef {
  return { key, label, type: 'text', defaultValue, placeholder };
}

export function mkRow(
  label: string,
  value: string,
  highlight = false,
  tone: BusinessMetricRow['tone'] = 'neutral',
): BusinessMetricRow {
  return { label, value, highlight, tone };
}

export function slugifyTopic(sector: string, name: string): string {
  const s = sector.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const n = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${s}-${n}`;
}
