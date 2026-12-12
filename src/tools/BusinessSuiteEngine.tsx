import { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, Check, Copy, Download, RotateCcw } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import {
  computeBusinessTool,
  getBusinessFields,
  type BusinessFieldDef,
} from '@/src/utils/businessMath';
import { copyToClipboard } from '@/src/utils/format';

function buildInitialState(fields: BusinessFieldDef[]): Record<string, string> {
  const initial: Record<string, string> = {};
  for (const field of fields) {
    initial[field.key] = field.defaultValue;
  }
  return initial;
}

export default function BusinessSuiteEngine({ tool }: ToolEngineProps) {
  const preset = tool.presetKey ?? tool.id;
  const fields = useMemo(() => getBusinessFields(preset), [preset]);
  const [inputs, setInputs] = useState<Record<string, string>>(() => buildInitialState(fields));
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  useEffect(() => {
    setInputs(buildInitialState(fields));
    setCopiedKey(null);
  }, [tool.id, fields]);

  const result = useMemo(() => computeBusinessTool(preset, inputs), [preset, inputs]);

  const handleReset = () => {
    setInputs(buildInitialState(fields));
  };

  const handleCopy = async (id: string, text: string) => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopiedKey(id);
      window.setTimeout(() => setCopiedKey(null), 1400);
    }
  };

  const handleDownloadSummary = () => {
    const lines = [
      `${tool.name} — ARNZO Tools (${tool.subcategory})`,
      '====================================================',
      '',
      'Inputs:',
      ...fields.map((f) => `- ${f.label}: ${inputs[f.key] ?? ''}`),
      '',
      'Computed Results:',
      ...result.rows.map((r) => `- ${r.label}: ${r.value}`),
    ];
    if (result.warnings.length > 0) {
      lines.push('', 'Validation Notes:', ...result.warnings.map((w) => `- ${w}`));
    }
    if (result.codeOutput) {
      lines.push('', result.codeLabel ?? 'Output Snippet:', result.codeOutput);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${tool.slug}-report.txt`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left: Inputs Panel */}
      <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.06]">
          <h2 className="text-xs font-semibold text-[#CBD5E1]">Scenario inputs</h2>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 text-xs text-[#8A94A6] hover:text-[#F8FAFC] transition-colors"
          >
            <RotateCcw className="h-3 w-3" />
            <span>Reset</span>
          </button>
        </div>

        <div className="space-y-4">
          {fields.map((field) => {
            const inputId = `biz-${tool.id}-${field.key}`;
            return (
              <div key={field.key} className="space-y-1.5">
                <label htmlFor={inputId} className="block text-xs font-medium text-[#94A3B8]">
                  {field.label}
                </label>

                {field.type === 'select' && field.options ? (
                  <select
                    id={inputId}
                    value={inputs[field.key] ?? field.defaultValue}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 text-sm text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
                  >
                    {field.options.map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                  </select>
                ) : field.type === 'textarea' ? (
                  <textarea
                    id={inputId}
                    rows={3}
                    value={inputs[field.key] ?? ''}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    placeholder={field.placeholder}
                    className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 text-sm text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
                  />
                ) : (
                  <input
                    id={inputId}
                    type={field.type}
                    step={field.step ?? 'any'}
                    min={field.min}
                    value={inputs[field.key] ?? ''}
                    onChange={(e) =>
                      setInputs((prev) => ({ ...prev, [field.key]: e.target.value }))
                    }
                    className="w-full rounded-lg bg-[#0E1116] border border-white/[0.1] px-3.5 py-2.5 font-mono text-sm tabular-nums text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Right: Results & Warnings Panel */}
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <div className="px-5 py-3.5 border-b border-white/[0.06] flex items-center justify-between gap-3">
            <span className="text-xs font-semibold text-[#CBD5E1]">Calculated breakdown</span>
            <button
              type="button"
              onClick={handleDownloadSummary}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#0E1116] px-2.5 py-1 text-xs text-[#CBD5E1] hover:border-[#38BDF8]/40 hover:text-white transition-colors whitespace-nowrap"
            >
              <Download className="h-3 w-3" />
              <span>Export TXT</span>
            </button>
          </div>

          {result.warnings.length > 0 && (
            <div className="px-5 py-3 bg-[#241A10] border-b border-amber-500/20 space-y-1">
              {result.warnings.map((w) => (
                <div key={w} className="flex items-start gap-2 text-xs text-amber-300">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                  <span>{w}</span>
                </div>
              ))}
            </div>
          )}

          {result.rows.length > 0 ? (
            <div className="divide-y divide-white/[0.06]">
              {result.rows.map((row) => {
                const valueColor = row.highlight
                  ? row.tone === 'danger'
                    ? 'text-rose-400'
                    : row.tone === 'positive'
                    ? 'text-emerald-400'
                    : row.tone === 'warning'
                    ? 'text-amber-300'
                    : 'text-[#38BDF8]'
                  : row.tone === 'danger'
                  ? 'text-rose-400'
                  : row.tone === 'positive'
                  ? 'text-emerald-400'
                  : row.tone === 'warning'
                  ? 'text-amber-300'
                  : 'text-[#F8FAFC]';

                return (
                  <div
                    key={row.label}
                    className={`flex items-center justify-between gap-4 px-5 py-3.5 ${
                      row.highlight ? 'bg-[#171C24]' : ''
                    }`}
                  >
                    <span className="text-xs sm:text-sm text-[#94A3B8]">{row.label}</span>
                    <div className="flex items-center gap-2.5 min-w-0">
                      <span
                        className={`font-mono tabular-nums text-sm sm:text-base font-semibold truncate ${valueColor}`}
                      >
                        {row.value}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(row.label, row.value)}
                        aria-label={`Copy ${row.label}`}
                        className="text-[#64748B] hover:text-white transition-colors shrink-0"
                      >
                        {copiedKey === row.label ? (
                          <Check className="h-3.5 w-3.5 text-emerald-400" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="px-5 py-8 text-center text-xs text-[#8A94A6]">
              Adjust inputs to satisfy calculation constraints above.
            </div>
          )}
        </div>

        {result.codeOutput && (
          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
            <div className="px-5 py-3 border-b border-white/[0.06] flex items-center justify-between gap-3">
              <span className="text-xs font-semibold text-[#CBD5E1]">
                {result.codeLabel ?? 'Generated output'}
              </span>
              <button
                type="button"
                onClick={() => handleCopy('code-output', result.codeOutput ?? '')}
                className="inline-flex items-center gap-1.5 text-xs text-[#38BDF8] hover:underline"
              >
                {copiedKey === 'code-output' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-emerald-400" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy code</span>
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 overflow-x-auto font-mono text-xs text-[#CBD5E1] leading-relaxed">
              <code>{result.codeOutput}</code>
            </pre>
          </div>
        )}
      </div>
    </div>
  );
}
