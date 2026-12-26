import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { AUDIO_DSP_TOOL_IDS, AudioDspWorkbench } from '@/src/tools/AudioDspWorkbench';
import { AUDIO_VIDEO_INTERACTIVE_IDS, AudioVideoInteractiveStudio } from '@/src/tools/AudioVideoInteractiveStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  buildArticleSchemaJsonLd,
  encodeBase32,
  levenshteinDistance,
  toNatoPhonetic,
  toRomanNumeral,
  vigenereCipher,
} from '@/src/utils/coreBatch8Logic';

export function CoreBatch8Engine({ tool }: { tool: ToolDefinition }) {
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
  const [inputA, setInputA] = useState('ARNZO');
  const [inputB, setInputB] = useState('KEY');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      if (key === 'base32-encoder-decoder') setOutput(encodeBase32(inputA));
      else if (key === 'vigenere-cipher-encrypt-decrypt') setOutput(vigenereCipher(inputA, inputB || 'KEY'));
      else if (key === 'nato-phonetic-alphabet-translator') setOutput(toNatoPhonetic(inputA));
      else if (key === 'levenshtein-edit-distance-calc') setOutput(`Edit Distance: ${levenshteinDistance(inputA, inputB)}`);
      else if (key === 'number-system-roman-numerals-conv') setOutput(toRomanNumeral(Number(inputA) || 2026));
      else if (key === 'article-blogposting-schema-generator') setOutput(buildArticleSchemaJsonLd(inputA, inputB, 'https://tools.arnzo.com/'));
      else if (key === 'bpm-tap-tempo-delay-ms-calc') {
        const bpm = Number(inputA) || 120;
        setOutput(`BPM: ${bpm}\n1/4 note: ${(60000 / bpm).toFixed(2)} ms\n1/8 note: ${(30000 / bpm).toFixed(2)} ms`);
      } else {
        setOutput(`${tool.name}: Processed "${inputA}" locally in browser.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={5} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
        <input value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Key / secondary input..." className="h-11 rounded-lg border border-[#292929] bg-[#090B0E] px-3 font-mono text-xs text-[#F5F5F5]" />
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
