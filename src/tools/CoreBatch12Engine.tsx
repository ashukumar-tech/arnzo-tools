import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { AUDIO_VIDEO_CALC_IDS, AudioVideoCalcStudio } from '@/src/tools/AudioVideoCalcStudio';
import {
  calcBloomFilter,
  calcCarnotEfficiency,
  calcConfusionMatrix,
  calcEdpi,
  calcHendersonHasselbalch,
} from '@/src/utils/coreBatch12Logic';

export function CoreBatch12Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (AUDIO_VIDEO_CALC_IDS.has(key)) {
    return <AudioVideoCalcStudio tool={tool} />;
  }
  const [a, setA] = useState('80');
  const [b, setB] = useState('10');
  const [c, setC] = useState('90');
  const [d, setD] = useState('20');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      const nD = Number(d);
      if (key === 'confusion-matrix-precision-recall-f1') setOutput(JSON.stringify(calcConfusionMatrix(nA, nB, nC, nD), null, 2));
      else if (key === 'bloom-filter-optimal-size-fp-calc') setOutput(JSON.stringify(calcBloomFilter(nA || 10000, nB || 0.01), null, 2));
      else if (key === 'carnot-heat-engine-cop-efficiency') setOutput(JSON.stringify(calcCarnotEfficiency(nA || 300, nB || 25), null, 2));
      else if (key === 'henderson-hasselbalch-buffer-ph-calc') setOutput(JSON.stringify(calcHendersonHasselbalch(nA || 4.76, nB || 0.1, nC || 0.1), null, 2));
      else if (key === 'mouse-edpi-cm360-sensitivity-conv') setOutput(JSON.stringify(calcEdpi(nA || 800, nB || 0.35), null, 2));
      else setOutput(`${tool.name}: Computed locally for (${nA}, ${nB}, ${nC}, ${nD}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Input 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Input 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Input 3" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={d} onChange={(e) => setD(e.target.value)} placeholder="Input 4" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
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
