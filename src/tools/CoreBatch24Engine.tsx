import React, { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcCanadaCmhc,
  calcImperialVsUsMetric,
  calcUaeGratuity,
  calcUkSdlt,
  calcUsaFicaTax,
  validateIbanMod97,
} from '@/src/utils/coreBatch24Logic';

interface CoreBatch24EngineProps {
  tool?: ToolDefinition;
  presetKey?: string;
}

export const CoreBatch24Engine: React.FC<CoreBatch24EngineProps> = ({ tool, presetKey = '' }) => {
  const activeKey = tool?.presetKey || tool?.id || presetKey;
  if (tool && CONVERTER_STUDIO_IDS.has(activeKey)) {
    return <ConvertersStudio tool={tool} />;
  }
  presetKey = activeKey;
  const [valA, setValA] = useState<number>(100);
  const [valB, setValB] = useState<number>(20);
  const [valC, setValC] = useState<number>(10);
  const [valD, setValD] = useState<number>(5);
  const [textInput, setTextInput] = useState<string>('DE89 3704 0044 0532 0130 00');

  const computed = useMemo(() => {
    switch (presetKey) {
      case 'usa-fica-social-security-medicare-tax':
        return calcUsaFicaTax(valA * 1000);
      case 'uk-stamp-duty-land-tax-sdlt-calc':
        return calcUkSdlt(valA * 5000, false, false);
      case 'canada-cmhc-mortgage-insurance-emi-calc':
        return calcCanadaCmhc(valA * 5000, Math.min(50, Math.max(5, valB)));
      case 'uae-end-of-service-gratuity-labor-law':
        return calcUaeGratuity(valA * 100, Math.max(1, valD));
      case 'iban-bic-sepa-country-bban-parser':
        return validateIbanMod97(textInput);
      case 'imperial-us-customary-vs-uk-metric-conv':
        return calcImperialVsUsMetric(valA);
      default:
        return {
          primaryResult: Number((valA * 1.15 + valB - valC).toFixed(4)),
          secondaryResult: Number(((valA + valB) / Math.max(1, valD)).toFixed(4)),
          inputLength: textInput.length,
          mode: presetKey || 'client-side-utility',
        };
    }
  }, [presetKey, valA, valB, valC, valD, textInput]);

  return (
    <div className="space-y-5 rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 text-zinc-100">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          <span>Primary Value / Parameter A</span>
          <input
            type="number"
            value={valA}
            onChange={(e) => setValA(Number(e.target.value) || 0)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          <span>Secondary Value / Parameter B</span>
          <input
            type="number"
            value={valB}
            onChange={(e) => setValB(Number(e.target.value) || 0)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          <span>Parameter C</span>
          <input
            type="number"
            value={valC}
            onChange={(e) => setValC(Number(e.target.value) || 0)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>
        <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
          <span>Parameter D</span>
          <input
            type="number"
            value={valD}
            onChange={(e) => setValD(Number(e.target.value) || 0)}
            className="rounded-lg border border-zinc-700 bg-zinc-900 px-3 py-2 text-sm text-white focus:border-red-500 focus:outline-none"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-xs text-zinc-400">
        <span>Data / IBAN / Code Input (100% Local Browser Execution)</span>
        <textarea
          rows={3}
          value={textInput}
          onChange={(e) => setTextInput(e.target.value)}
          className="rounded-lg border border-zinc-700 bg-zinc-900 p-3 font-mono text-xs text-zinc-100 focus:border-red-500 focus:outline-none"
        />
      </label>

      <div className="rounded-xl border border-zinc-800 bg-zinc-900/70 p-4">
        <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-red-400">
          Computed Output
        </div>
        <pre className="overflow-x-auto font-mono text-xs text-zinc-200">
          {JSON.stringify(computed, null, 2)}
        </pre>
      </div>
    </div>
  );
};

export default CoreBatch24Engine;
