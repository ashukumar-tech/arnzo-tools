import React, { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_VIDEO_CALC_IDS, AudioVideoCalcStudio } from '@/src/tools/AudioVideoCalcStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcChilledWaterGpm,
  calcCyclingTss,
  calcEvmMetrics,
  calcPt100TempC,
  calcUsaNiit38,
} from '@/src/utils/coreBatch29Logic';

interface CoreBatch29EngineProps {
  tool?: ToolDefinition;
  presetKey?: string;
}

export const CoreBatch29Engine: React.FC<CoreBatch29EngineProps> = ({ tool, presetKey = '' }) => {
  const activeKey = tool?.presetKey || tool?.id || presetKey;
  if (tool && TEXT_WRITING_STUDIO_IDS.has(activeKey)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (tool && AUDIO_VIDEO_CALC_IDS.has(activeKey)) {
    return <AudioVideoCalcStudio tool={tool} />;
  }
  if (tool && CONVERTER_STUDIO_IDS.has(activeKey)) {
    return <ConvertersStudio tool={tool} />;
  }
  presetKey = activeKey;
  const [valA, setValA] = useState<number>(100);
  const [valB, setValB] = useState<number>(50);
  const [valC, setValC] = useState<number>(20);
  const [valD, setValD] = useState<number>(5);
  const [textInput, setTextInput] = useState<string>('ARNZO-GLOBAL-2400');

  const computed = useMemo(() => {
    switch (presetKey) {
      case 'usa-net-investment-income-tax-niit-38':
        return calcUsaNiit38(valA * 2500, valB * 1000, 200000);
      case 'project-earned-value-evm-cpi-spi-eac':
        return calcEvmMetrics(valA * 1000, valB * 1800, valC * 4500, 200000);
      case 'chilled-water-delta-t-gpm-tonnage-calc':
        return calcChilledWaterGpm(valA, Math.max(1, valD * 2));
      case 'cycling-tss-intensity-factor-np-calc':
        return calcCyclingTss(Math.max(0.5, valD / 2), valA * 2.2, 250);
      case 'wheatstone-pt100-rtd-temperature-res':
        return calcPt100TempC(Math.max(18, valA));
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
        <span>Data / Text Input (100% Local Browser Execution)</span>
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

export default CoreBatch29Engine;
