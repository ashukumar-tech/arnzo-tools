import { useEffect, useMemo, useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { convertUnitValue, UNIT_GROUPS } from '@/src/utils/unitMath';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/format';

function formatNumberClean(val: number): string {
  if (!Number.isFinite(val)) return '—';
  if (val === 0) return '0';
  const abs = Math.abs(val);
  if (abs >= 1e9 || abs < 1e-6) {
    return val.toExponential(6).replace(/\.?0+e/, 'e');
  }
  return Number(val.toPrecision(8)).toString();
}

export default function UnitConverterEngine({ tool }: ToolEngineProps) {
  const [groupId, initialFrom, initialTo] = (tool.presetKey ?? 'length:cm:in').split(':');

  const group = useMemo(
    () => UNIT_GROUPS.find((g) => g.groupId === groupId) ?? UNIT_GROUPS[0],
    [groupId],
  );

  const [fromId, setFromId] = useState<string>(initialFrom || group.units[0].id);
  const [toId, setToId] = useState<string>(initialTo || group.units[1].id);
  const [inputValue, setInputValue] = useState<string>('1');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const [, f, t] = (tool.presetKey ?? 'length:cm:in').split(':');
    setFromId(f || group.units[0].id);
    setToId(t || group.units[1].id);
    setInputValue('1');
  }, [tool.id, tool.presetKey, group.units]);

  const fromUnit = group.units.find((u) => u.id === fromId) ?? group.units[0];
  const toUnit = group.units.find((u) => u.id === toId) ?? group.units[1];

  const numericInput = parseFloat(inputValue);
  const result = convertUnitValue(numericInput, group, fromUnit, toUnit);
  const formattedResult = formatNumberClean(result);

  const handleSwap = () => {
    setFromId(toUnit.id);
    setToId(fromUnit.id);
  };

  const handleCopy = async () => {
    if (formattedResult === '—') return;
    const ok = await copyToClipboard(formattedResult);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  const referenceValues = [1, 5, 10, 25, 50, 100, 250, 500, 1000];

  return (
    <div className="space-y-6">
      <div className="rounded-xl bg-[#14181F] border border-white/[0.08] p-5 sm:p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-11 gap-4 items-end">
          <div className="md:col-span-5 space-y-2">
            <label htmlFor="unit-from-val" className="block text-xs font-medium text-[#94A3B8]">
              From ({fromUnit.name})
            </label>
            <div className="flex gap-2">
              <input
                id="unit-from-val"
                type="number"
                step="any"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                className="flex-1 min-w-0 rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-base tabular-nums text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
              />
              <select
                aria-label="Source unit"
                value={fromUnit.id}
                onChange={(e) => setFromId(e.target.value)}
                className="rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2.5 text-xs font-medium text-[#E6E9EF] focus:border-[#38BDF8] focus:outline-none"
              >
                {group.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="md:col-span-1 flex justify-center">
            <button
              type="button"
              onClick={handleSwap}
              aria-label="Swap units"
              className="rounded-lg border border-white/[0.1] bg-[#1A2029] p-2.5 text-[#CBD5E1] hover:text-[#38BDF8] hover:border-[#38BDF8]/40 transition-colors"
            >
              <ArrowLeftRight className="h-4 w-4" />
            </button>
          </div>

          <div className="md:col-span-5 space-y-2">
            <label htmlFor="unit-to-val" className="block text-xs font-medium text-[#94A3B8]">
              To ({toUnit.name})
            </label>
            <div className="flex gap-2">
              <div className="flex-1 min-w-0 flex items-center justify-between rounded-lg bg-[#0B0D10] border border-white/[0.1] px-3.5 py-2.5">
                <span
                  id="unit-to-val"
                  className="font-mono text-base font-semibold tabular-nums text-[#38BDF8] truncate"
                >
                  {formattedResult}
                </span>
                <button
                  type="button"
                  onClick={handleCopy}
                  className="ml-2 text-xs text-[#8A94A6] hover:text-white shrink-0"
                  aria-label="Copy converted result"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                </button>
              </div>
              <select
                aria-label="Target unit"
                value={toUnit.id}
                onChange={(e) => setToId(e.target.value)}
                className="rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2.5 text-xs font-medium text-[#E6E9EF] focus:border-[#38BDF8] focus:outline-none"
              >
                {group.units.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.name} ({u.symbol})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        <div className="pt-3 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-[#8A94A6]">
          <span className="font-mono tabular-nums">
            1 {fromUnit.symbol} = {formatNumberClean(convertUnitValue(1, group, fromUnit, toUnit))} {toUnit.symbol}
          </span>
          <span className="font-mono tabular-nums">
            1 {toUnit.symbol} = {formatNumberClean(convertUnitValue(1, group, toUnit, fromUnit))} {fromUnit.symbol}
          </span>
        </div>
      </div>

      {/* Quick Reference Table */}
      <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
        <div className="px-5 py-3 border-b border-white/[0.06]">
          <h3 className="text-xs font-semibold text-[#CBD5E1]">
            {fromUnit.name} to {toUnit.name} quick conversion table
          </h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06]">
          {[0, 3, 6].map((offset) => (
            <div key={offset} className="divide-y divide-white/[0.06]">
              {referenceValues.slice(offset, offset + 3).map((val) => (
                <div key={val} className="flex items-center justify-between px-4 py-2.5 text-xs">
                  <span className="font-mono tabular-nums text-[#94A3B8]">
                    {val} {fromUnit.symbol}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-[#E6E9EF]">
                    {formatNumberClean(convertUnitValue(val, group, fromUnit, toUnit))} {toUnit.symbol}
                  </span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
