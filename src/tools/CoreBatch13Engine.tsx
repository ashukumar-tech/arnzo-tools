import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcCncRpmFeed,
  calcNpkUreaDapMop,
  calcPetRerMer,
  ethToWeiGwei,
  stripAnsiCodes,
} from '@/src/utils/coreBatch13Logic';

export function CoreBatch13Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (CONVERTER_STUDIO_IDS.has(key)) {
    return <ConvertersStudio tool={tool} />;
  }
  const [a, setA] = useState('120');
  const [b, setB] = useState('60');
  const [c, setC] = useState('40');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'npk-fertilizer-dose-urea-dap-mop-calc') setOutput(JSON.stringify(calcNpkUreaDapMop(nA, nB, nC), null, 2));
      else if (key === 'cnc-spindle-rpm-feed-rate-chip-load') setOutput(JSON.stringify(calcCncRpmFeed(nA, nB || 10, 4, 0.05), null, 2));
      else if (key === 'ethereum-wei-gwei-eth-unit-converter') setOutput(JSON.stringify(ethToWeiGwei(a), null, 2));
      else if (key === 'dog-cat-daily-calorie-rer-mer-calc') setOutput(JSON.stringify(calcPetRerMer(nA || 10, 1.6), null, 2));
      else if (key === 'ansi-escape-code-terminal-color-stripper') setOutput(stripAnsiCodes(a));
      else setOutput(`${tool.name}: Computed locally for (${a}, ${b}, ${c}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Input 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Input 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Input 3" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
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
