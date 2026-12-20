import { useMemo, useState } from 'react';
import { Copy } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { FORMULA_SPECS, type FormulaRow } from '@/src/data/formulaSpecs';

const inputCls =
  'w-full rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-sm font-mono text-[#F5F5F5] focus:border-[#FF0033] focus:outline-none';

export function FormulaCalculator({ tool }: { tool: ToolDefinition }) {
  const spec = FORMULA_SPECS[tool.presetKey || tool.id];
  const [vals, setVals] = useState<Record<string, string>>(() =>
    Object.fromEntries((spec?.inputs ?? []).map((i) => [i.id, i.default])),
  );

  const { rows, error } = useMemo<{ rows: FormulaRow[]; error: string }>(() => {
    if (!spec) return { rows: [], error: '' };
    try {
      const numeric: Record<string, number> = {};
      for (const i of spec.inputs) {
        if ((i.type ?? 'number') === 'number') {
          const raw = (vals[i.id] ?? '').trim();
          if (raw === '' || !Number.isFinite(Number(raw))) throw new Error(`Enter a number for "${i.label}"`);
          numeric[i.id] = Number(raw);
        }
      }
      return { rows: spec.compute(numeric, vals), error: '' };
    } catch (e) {
      return { rows: [], error: e instanceof Error ? e.message : String(e) };
    }
  }, [spec, vals]);

  if (!spec) return null;
  const copyText = rows.map((r) => `${r.label}: ${r.value}`).join('\n');

  return (
    <div className="space-y-5">
      <div className="grid gap-3 sm:grid-cols-2">
        {spec.inputs.map((i) => (
          <label key={i.id} className="space-y-1 text-xs text-[#A3A3A3]">
            <span>
              {i.label}
              {i.unit ? ` (${i.unit})` : ''}
            </span>
            <input
              inputMode={(i.type ?? 'number') === 'number' ? 'decimal' : 'text'}
              value={vals[i.id] ?? ''}
              onChange={(e) => setVals((p) => ({ ...p, [i.id]: e.target.value }))}
              className={inputCls}
              aria-label={i.label}
            />
            {i.help && <span className="block text-[11px] text-[#7a7a7a]">{i.help}</span>}
          </label>
        ))}
      </div>

      {error && (
        <div role="alert" className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">
          {error}
        </div>
      )}

      {rows.length > 0 && (
        <div className="space-y-2" aria-live="polite">
          <dl className="divide-y divide-[#292929] rounded-xl border border-[#292929] bg-[#090B0E]">
            {rows.map((r) => (
              <div key={r.label} className="flex flex-wrap items-baseline justify-between gap-2 px-4 py-3">
                <dt className="text-xs text-[#A3A3A3]">{r.label}</dt>
                <dd className="font-mono text-sm font-semibold text-[#F5F5F5]">{r.value}</dd>
              </div>
            ))}
          </dl>
          <button
            type="button"
            onClick={() => navigator.clipboard?.writeText(copyText)}
            className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]"
          >
            <Copy className="h-3 w-3" /> Copy results
          </button>
        </div>
      )}

      <div className="rounded-lg border border-[#292929] bg-[#0d0d0d] p-3 text-xs leading-relaxed text-[#A3A3A3]">
        <b className="text-[#F5F5F5]">Formula:</b> {spec.formula}
        {spec.note && (
          <p className="mt-2">
            <b className="text-[#F5F5F5]">Note:</b> {spec.note}
          </p>
        )}
      </div>
    </div>
  );
}
