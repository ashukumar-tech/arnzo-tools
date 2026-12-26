import React, { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_DSP_TOOL_IDS, AudioDspWorkbench } from '@/src/tools/AudioDspWorkbench';
import { AUDIO_VIDEO_INTERACTIVE_IDS, AudioVideoInteractiveStudio } from '@/src/tools/AudioVideoInteractiveStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcAntoineVaporPressure,
  calcGratuityEligibility,
  calcHomeLoanRepoHike,
  calcHraVsHomeLoan,
  calcJulianDay,
  calcLmtdHeatExchanger,
  calcLorentzFactor,
  calcRccBeamIs456,
  calcSaasRuleOf40,
  calcSection54fExemption,
  calcTcpBdp,
  calcTerzaghiBearingCapacity,
  calcZfsRaidCapacity,
} from '@/src/utils/coreBatch21Logic';

interface CoreBatch21EngineProps {
  tool?: ToolDefinition;
  presetKey?: string;
}

export const CoreBatch21Engine: React.FC<CoreBatch21EngineProps> = ({ tool, presetKey = '' }) => {
  const activeKey = tool?.presetKey || tool?.id || presetKey;
  if (tool && TEXT_WRITING_STUDIO_IDS.has(activeKey)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (tool && AUDIO_DSP_TOOL_IDS.has(activeKey)) {
    return <AudioDspWorkbench tool={tool} />;
  }
  if (tool && AUDIO_VIDEO_INTERACTIVE_IDS.has(activeKey)) {
    return <AudioVideoInteractiveStudio tool={tool} />;
  }
  if (tool && CONVERTER_STUDIO_IDS.has(activeKey)) {
    return <ConvertersStudio tool={tool} />;
  }
  presetKey = activeKey;
  const [valA, setValA] = useState<number>(100);
  const [valB, setValB] = useState<number>(50);
  const [valC, setValC] = useState<number>(20);
  const [valD, setValD] = useState<number>(10);
  const [textInput, setTextInput] = useState<string>('{"user":{"id":1,"name":"ARNZO"}}');

  const computed = useMemo(() => {
    switch (presetKey) {
      case 'hra-vs-home-loan-80c-24b-tax-optimizer':
        return calcHraVsHomeLoan(valA * 1000, valB * 1000, valC * 1000, true, valD * 10000, 150000, 30);
      case 'section-54f-capital-gain-net-consideration':
        return calcSection54fExemption(valA * 100000, valB * 100000, valC * 100000);
      case 'gratuity-4-years-240-days-eligibility-check':
        return calcGratuityEligibility(valA * 1000, Math.max(0, Math.floor(valB / 10)), valC);
      case 'home-loan-repo-rate-hike-tenure-impact':
        return calcHomeLoanRepoHike(valA * 100000, 8.5, Math.max(0.25, valB / 50), 240);
      case 'rcc-beam-singly-reinforced-moment-is456':
        return calcRccBeamIs456(Math.max(150, valA * 3), Math.max(200, valB * 9), 25, 500);
      case 'terzaghi-ultimate-bearing-capacity-soil':
        return calcTerzaghiBearingCapacity(valC, 18, 1.5, Math.max(0.5, valB / 25), Math.min(45, valD));
      case 'antoine-equation-vapor-pressure-boiling':
        return calcAntoineVaporPressure(8.07131, 1730.63, 233.426, valA);
      case 'log-mean-temperature-difference-lmtd':
        return calcLmtdHeatExchanger(valA, valB, valC, valD, true);
      case 'tcp-bdp-bandwidth-delay-product-window':
        return calcTcpBdp(valA, valB);
      case 'raid-z1-z2-z3-zfs-usable-capacity-calc':
        return calcZfsRaidCapacity(Math.max(3, Math.floor(valA / 10)), Math.max(1, valB / 5), 'raidz2');
      case 'saas-rule-of-40-bessemer-efficiency-score':
        return calcSaasRuleOf40(valA, valB);
      case 'julian-day-number-mjd-sidereal-time':
        return calcJulianDay(2026, 12, Math.min(28, Math.max(1, Math.floor(valC))));
      case 'relativity-lorentz-time-dilation-length':
        return calcLorentzFactor(Math.min(0.9999, Math.max(0.01, valA / 100)));
      default:
        return {
          primaryResult: Number((valA * 1.18 + valB - valC).toFixed(4)),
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

export default CoreBatch21Engine;
