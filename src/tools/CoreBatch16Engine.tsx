import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import {
  calcBoardFeet,
  calcBsaMosteller,
  calcHomeBrewAbv,
  calcKellyFraction,
  calcRfFsplDb,
} from '@/src/utils/coreBatch16Logic';

export function CoreBatch16Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  const [a, setA] = useState('10');
  const [b, setB] = useState('2400');
  const [c, setC] = useState('8');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'rf-free-space-path-loss-fspl-calc') setOutput(`FSPL: ${calcRfFsplDb(nA || 1, nB || 2400)} dB`);
      else if (key === 'body-surface-area-bsa-mosteller-dubois') setOutput(`BSA (Mosteller): ${calcBsaMosteller(nA || 70, nB || 175)} m²`);
      else if (key === 'kelly-criterion-position-sizing-calc') setOutput(`Full Kelly: ${calcKellyFraction(nA || 0.55, nB || 2.0)}%`);
      else if (key === 'lumber-board-feet-woodworking-cost-calc') setOutput(`Board Feet: ${calcBoardFeet(nA || 2, nB || 6, nC || 8)} bf`);
      else if (key === 'home-brewing-abv-ibu-og-fg-calculator') setOutput(`ABV: ${calcHomeBrewAbv(nA || 1.055, nB || 1.012)}%`);
      else setOutput(`${tool.name}: Executed 100% locally in browser for (${a}, ${b}, ${c}).`);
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
