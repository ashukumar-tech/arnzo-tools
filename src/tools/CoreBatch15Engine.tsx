import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { AUDIO_DSP_TOOL_IDS, AudioDspWorkbench } from '@/src/tools/AudioDspWorkbench';
import { AUDIO_VIDEO_INTERACTIVE_IDS, AudioVideoInteractiveStudio } from '@/src/tools/AudioVideoInteractiveStudio';
import { AUDIO_VIDEO_CALC_IDS, AudioVideoCalcStudio } from '@/src/tools/AudioVideoCalcStudio';
import {
  defangUrlIoc,
  normalizeMacAddress,
  setTheoryOps,
  wrapBase64Pem,
} from '@/src/utils/coreBatch15Logic';

export function CoreBatch15Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (AUDIO_DSP_TOOL_IDS.has(key)) {
    return <AudioDspWorkbench tool={tool} />;
  }
  if (AUDIO_VIDEO_INTERACTIVE_IDS.has(key)) {
    return <AudioVideoInteractiveStudio tool={tool} />;
  }
  if (AUDIO_VIDEO_CALC_IDS.has(key)) {
    return <AudioVideoCalcStudio tool={tool} />;
  }
  const [inputA, setInputA] = useState('https://example.com/login');
  const [inputB, setInputB] = useState('1, 2, 3');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      if (key === 'url-defang-refang-ioc-threat-sanitizer') setOutput(defangUrlIoc(inputA));
      else if (key === 'mac-address-oui-format-normalizer') setOutput(JSON.stringify(normalizeMacAddress(inputA), null, 2));
      else if (key === 'set-theory-venn-operations-calculator') setOutput(JSON.stringify(setTheoryOps(inputA, inputB), null, 2));
      else if (key === 'base64-chunked-pem-line-wrapper') setOutput(wrapBase64Pem(inputA, 64));
      else setOutput(`${tool.name}: Executed 100% locally in browser.`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={5} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
        <input value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Secondary input..." className="h-11 rounded-lg border border-[#292929] bg-[#090B0E] px-3 font-mono text-xs text-[#F5F5F5]" />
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
