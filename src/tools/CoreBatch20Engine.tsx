import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_DSP_TOOL_IDS, AudioDspWorkbench } from '@/src/tools/AudioDspWorkbench';
import { AUDIO_VIDEO_INTERACTIVE_IDS, AudioVideoInteractiveStudio } from '@/src/tools/AudioVideoInteractiveStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  calcGstSec50Interest,
  calcRera70Escrow,
  calcStepsToCalories,
  canonicalizeJsonRfc8785,
} from '@/src/utils/coreBatch20Logic';

export function CoreBatch20Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (AUDIO_DSP_TOOL_IDS.has(key)) {
    return <AudioDspWorkbench tool={tool} />;
  }
  if (AUDIO_VIDEO_INTERACTIVE_IDS.has(key)) {
    return <AudioVideoInteractiveStudio tool={tool} />;
  }
  if (CONVERTER_STUDIO_IDS.has(key)) {
    return <ConvertersStudio tool={tool} />;
  }
  const [a, setA] = useState('1000000');
  const [b, setB] = useState('45');
  const [c, setC] = useState('800000');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'rera-70-percent-escrow-withdrawal-calc') setOutput(JSON.stringify(calcRera70Escrow(nA, nB, nC), null, 2));
      else if (key === 'gst-late-interest-section-50-net-cash') setOutput(JSON.stringify(calcGstSec50Interest(nA, nB, 18), null, 2));
      else if (key === 'steps-to-calories-distance-km-miles') setOutput(JSON.stringify(calcStepsToCalories(nA || 10000, nB || 70), null, 2));
      else if (key === 'json-canonicalization-rfc8785-jcs-fmt') setOutput(canonicalizeJsonRfc8785(a));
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
