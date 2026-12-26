import React, { useMemo, useState } from 'react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_VIDEO_INTERACTIVE_IDS, AudioVideoInteractiveStudio } from '@/src/tools/AudioVideoInteractiveStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcAaGradient,
  calcAirPurifierCadr,
  calcCrc16Modbus,
  calcDeBroglieWavelength,
  calcFenaFeurea,
  calcImportCustomsStack,
  calcRlcResonance,
  calcSection194J,
  calcUniswapImpermanentLoss,
} from '@/src/utils/coreBatch22Logic';

interface CoreBatch22EngineProps {
  tool?: ToolDefinition;
  presetKey?: string;
}

export const CoreBatch22Engine: React.FC<CoreBatch22EngineProps> = ({ tool, presetKey = '' }) => {
  const activeKey = tool?.presetKey || tool?.id || presetKey;
  if (tool && TEXT_WRITING_STUDIO_IDS.has(activeKey)) {
    return <TextWritingStudio tool={tool} />;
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
  const [textInput, setTextInput] = useState<string>('ARNZO-TOOLS-2026');

  const computed = useMemo(() => {
    switch (presetKey) {
      case 'fena-fractional-excretion-sodium-calc':
        return calcFenaFeurea(valA, valB / 10, 140, valC * 5);
      case 'alveolar-arterial-aa-oxygen-gradient':
        return calcAaGradient(Math.max(21, valC), valA, valB, valD);
      case 'section-194j-technical-vs-professional-tds':
        return calcSection194J(valA * 1000, true);
      case 'import-customs-sws-aidc-igst-stack-calc':
        return calcImportCustomsStack(valA * 1000, valB / 5, valC / 4, 18);
      case 'de-broglie-wavelength-heisenberg-calc':
        return calcDeBroglieWavelength(9.1093837e-31, valA * 1e4);
      case 'rlc-series-parallel-resonance-qfactor':
        return calcRlcResonance(valA * 1e-3, valB * 1e-6, valC);
      case 'uniswap-amm-impermanent-loss-calc':
        return calcUniswapImpermanentLoss(Math.max(0.1, valA / Math.max(1, valB)));
      case 'crc16-modbus-ccitt-xmodem-checksum-calc':
        return { crc16Modbus: calcCrc16Modbus(textInput), bytes: textInput.length };
      case 'air-purifier-cadr-ach-room-size-calc':
        return calcAirPurifierCadr(valA * 3, Math.max(8, valD), 5);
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

export default CoreBatch22Engine;
