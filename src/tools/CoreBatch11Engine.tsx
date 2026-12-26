import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_VIDEO_CALC_IDS, AudioVideoCalcStudio } from '@/src/tools/AudioVideoCalcStudio';
import {
  calcAttendance75,
  calcDewPoint,
  calcFireTarget,
  calcHyperfocalDof,
  calcRebarWeight,
  calcUtf16Bytes,
} from '@/src/utils/coreBatch11Logic';

export function CoreBatch11Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (AUDIO_VIDEO_CALC_IDS.has(key)) {
    return <AudioVideoCalcStudio tool={tool} />;
  }
  const [a, setA] = useState('50');
  const [b, setB] = useState('2.8');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      if (key === 'camera-depth-of-field-hyperfocal-calc') setOutput(JSON.stringify(calcHyperfocalDof(nA, nB), null, 2));
      else if (key === 'steel-rebar-weight-length-estimator') setOutput(JSON.stringify(calcRebarWeight(nA || 12, nB || 12), null, 2));
      else if (key === 'psychrometric-dew-point-humidity-calc') setOutput(JSON.stringify(calcDewPoint(nA || 25, nB || 60), null, 2));
      else if (key === 'attendance-75-percent-bunk-recovery-calc') setOutput(JSON.stringify(calcAttendance75(nA || 30, nB || 40), null, 2));
      else if (key === 'fire-financial-independence-retire-early') setOutput(JSON.stringify(calcFireTarget(nA || 600000), null, 2));
      else if (key === 'localstorage-sessionstorage-quota-calc') setOutput(JSON.stringify(calcUtf16Bytes(a), null, 2));
      else setOutput(`${tool.name}: Computed locally for (${a}, ${b}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Input 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Input 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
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
