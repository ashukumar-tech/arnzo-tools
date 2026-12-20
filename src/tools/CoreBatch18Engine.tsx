import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  calcHardyWeinberg,
  calcTsiolkovskyDeltaV,
  collatzSteps,
  dnaReverseComplement,
  rpmToRcfG,
} from '@/src/utils/coreBatch18Logic';

export function CoreBatch18Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [a, setA] = useState('0.7');
  const [b, setB] = useState('10');
  const [c, setC] = useState('100');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'hardy-weinberg-allele-frequency-calc') setOutput(JSON.stringify(calcHardyWeinberg(nA), null, 2));
      else if (key === 'dna-rna-complement-reverse-translate') setOutput(`Reverse Complement: ${dnaReverseComplement(a)}`);
      else if (key === 'centrifuge-rpm-rcf-gforce-converter') setOutput(`RCF: ${rpmToRcfG(nA || 4000, nB || 10)} x g`);
      else if (key === 'collatz-conjecture-hailstone-sequence') setOutput(JSON.stringify(collatzSteps(Math.max(1, Math.floor(nA || 27))), null, 2));
      else if (key === 'rocket-tsiolkovsky-delta-v-isp-calc') setOutput(JSON.stringify(calcTsiolkovskyDeltaV(nA || 300, nC || 1000, nB || 200), null, 2));
      else setOutput('This calculator is not available yet. No verified formula has been added for this tool, so no result is shown instead of a made-up number.');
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
