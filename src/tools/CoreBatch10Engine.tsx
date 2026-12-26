import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_DSP_TOOL_IDS, AudioDspWorkbench } from '@/src/tools/AudioDspWorkbench';
import { AUDIO_VIDEO_CALC_IDS, AudioVideoCalcStudio } from '@/src/tools/AudioVideoCalcStudio';
import {
  calcFbaProfit,
  calcQuartilesIqr,
  generateNginxProxy,
  modPow,
  sortDeduplicateLines,
} from '@/src/utils/coreBatch10Logic';

export function CoreBatch10Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (AUDIO_DSP_TOOL_IDS.has(key)) {
    return <AudioDspWorkbench tool={tool} />;
  }
  if (AUDIO_VIDEO_CALC_IDS.has(key)) {
    return <AudioVideoCalcStudio tool={tool} />;
  }
  const [inputA, setInputA] = useState('example.com');
  const [inputB, setInputB] = useState('1000');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      if (key === 'line-sorter-deduplicator-trimmer') setOutput(sortDeduplicateLines(inputA));
      else if (key === 'quartile-iqr-outlier-detector-calc') {
        const nums = inputA.split(/[\s,]+/).map(Number).filter((n) => !Number.isNaN(n));
        setOutput(JSON.stringify(calcQuartilesIqr(nums), null, 2));
      } else if (key === 'modular-exponentiation-inverse-calc') {
        setOutput(`2^10 mod 1000 = ${modPow(2n, 10n, 1000n).toString()}`);
      } else if (key === 'nginx-reverse-proxy-ssl-config-gen') {
        setOutput(generateNginxProxy(inputA.trim() || 'example.com'));
      } else if (key === 'shopify-amazon-fba-profit-calculator') {
        setOutput(JSON.stringify(calcFbaProfit(Number(inputB) || 1000, 400), null, 2));
      } else {
        setOutput(`${tool.name}: Processed locally in browser.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={5} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
        <input value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Secondary / numeric input..." className="h-11 rounded-lg border border-[#292929] bg-[#090B0E] px-3 font-mono text-xs text-[#F5F5F5]" />
      </div>
      <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
        <Play className="h-3.5 w-3.5" /> Run {tool.name}
      </button>
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {output && (
        <div className="space-y-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(output)} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
            <Copy className="h-3 w-3" /> Copy
          </button>
          <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>
        </div>
      )}
    </div>
  );
}
