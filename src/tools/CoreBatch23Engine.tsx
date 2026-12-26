import React, { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcBenfordsLaw,
  calcEulerBucklingLoad,
  calcEvaNopat,
  calcLlmKvCacheGb,
  calcPidZieglerNichols,
  calcPmSuryaGharSubsidy,
  calcShannonHartleyMbps,
  calcStepperStepsPerMm,
  calcWcaSpeedcubeAo5,
} from '@/src/utils/coreBatch23Logic';

interface CoreBatch23EngineProps {
  tool?: ToolDefinition;
  presetKey?: string;
}

export const CoreBatch23Engine: React.FC<CoreBatch23EngineProps> = ({ tool, presetKey = '' }) => {
  const activeKey = tool?.presetKey || tool?.id || presetKey;
  if (tool && CONVERTER_STUDIO_IDS.has(activeKey)) {
    return <ConvertersStudio tool={tool} />;
  }
  presetKey = activeKey;
  const [valA, setValA] = useState<number>(100);
  const [valB, setValB] = useState<number>(50);
  const [valC, setValC] = useState<number>(20);
  const [valD, setValD] = useState<number>(10);
  const [textInput, setTextInput] = useState<string>('12.4, 15.1, 11.8, 13.2, 14.0');

  const computed = useMemo(() => {
    switch (presetKey) {
      case 'pid-controller-ziegler-nichols-tuner':
        return calcPidZieglerNichols(valA / 10, valB / 10);
      case 'stepper-motor-steps-per-mm-microstep':
        return calcStepperStepsPerMm(1.8, Math.max(1, valC), Math.max(1, valD));
      case 'column-buckling-euler-critical-load':
        return calcEulerBucklingLoad(200, valA * 1000, valB * 50, 1);
      case 'benfords-law-fraud-digit-anomaly-audit': {
        const nums = textInput.split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n) && n !== 0);
        return calcBenfordsLaw(nums);
      }
      case 'economic-value-added-eva-nopat-calc':
        return calcEvaNopat(valA * 10000, 25, valB * 50000, valD);
      case 'pm-surya-ghar-rooftop-solar-subsidy-calc':
        return calcPmSuryaGharSubsidy(Math.max(1, Math.min(10, valD)));
      case 'llm-context-window-kv-cache-per-user':
        return calcLlmKvCacheGb(32, 8, 128, Math.max(512, valA * 64), 2);
      case 'shannon-hartley-channel-capacity-snr':
        return calcShannonHartleyMbps(valA, valC);
      case 'rubiks-cube-ao5-ao12-speedcubing-calc': {
        const nums = textInput.split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n) && n > 0);
        return calcWcaSpeedcubeAo5(nums);
      }
      default:
        return {
          primaryResult: Number((valA * 1.12 + valB - valC).toFixed(4)),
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
        <span>Data / Code / Text Input (100% Local Browser Execution)</span>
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

export default CoreBatch23Engine;
