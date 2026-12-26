import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import { CONVERTER_STUDIO_IDS, ConvertersStudio } from '@/src/tools/ConvertersStudio';
import {
  analyzeKeywordDensity,
  calcSection44Ada,
  compareIndianTaxRegimes,
  csvToSqlInsert,
  flattenJsonToCsv,
  formatYoutubeChapters,
  generateDockerfile,
  mixDeduplicateHashtags,
  splitTweetThread,
} from '@/src/utils/coreBatch6Logic';

export function CoreBatch6Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  if (CONVERTER_STUDIO_IDS.has(key)) {
    return <ConvertersStudio tool={tool} />;
  }
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('1200000');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      if (key === 'csv-to-sql-insert-generator') setOutput(csvToSqlInsert(inputA || 'id,name\n1,ARNZO', 'items'));
      else if (key === 'json-to-csv-flattened') setOutput(flattenJsonToCsv(inputA || '[{"id":1,"meta":{"env":"prod"}}]'));
      else if (key === 'tweet-thread-splitter') setOutput(splitTweetThread(inputA || 'ARNZO Tools runs 100% locally in your browser.').join('\n\n'));
      else if (key === 'youtube-timestamp-chapter-maker') setOutput(formatYoutubeChapters(inputA || '00:00 Intro\n01:30 Setup'));
      else if (key === 'hashtag-mixer-deduplicator') setOutput(mixDeduplicateHashtags(inputA || '#arnzo #tools #ARNZO #webdev'));
      else if (key === 'keyword-density-readability-analyzer') setOutput(JSON.stringify(analyzeKeywordDensity(inputA || 'ARNZO tools run fast and private in browser.'), null, 2));
      else if (key === 'income-tax-old-vs-new-regime') setOutput(JSON.stringify(compareIndianTaxRegimes(Number(inputB) || 1200000), null, 2));
      else if (key === 'freelancer-section-44ada-tax-calc') setOutput(JSON.stringify(calcSection44Ada(Number(inputB) || 2400000), null, 2));
      else if (key === 'dockerfile-generator-node-python') setOutput(generateDockerfile((inputA.trim() as 'node' | 'python' | 'go') || 'node'));
      else if (key === 'css-glassmorphism-generator') setOutput('backdrop-filter: blur(12px) saturate(160%);\nbackground: rgba(20, 20, 20, 0.72);\nborder: 1px solid rgba(255, 255, 255, 0.12);');
      else if (key === 'css-box-shadow-layer-maker') setOutput('box-shadow: 0 4px 12px rgba(0,0,0,0.25), 0 16px 32px rgba(255,0,51,0.12);');
      else if (key === 'css-grid-layout-builder') setOutput('display: grid;\ngrid-template-columns: repeat(3, minmax(0, 1fr));\ngap: 1rem;');
      else if (key === 'css-cubic-bezier-easing-editor') setOutput('transition-timing-function: cubic-bezier(0.22, 1, 0.36, 1);');
      else if (key === 'svg-wave-divider-generator') setOutput('<svg viewBox="0 0 1440 120" xmlns="http://www.w3.org/2000/svg"><path fill="#FF0033" d="M0,64 C360,120 1080,0 1440,64 L1440,120 L0,120 Z"/></svg>');
      else if (key === 'open-graph-meta-tag-generator') setOutput(`<meta property="og:title" content="${inputA || 'ARNZO Tools'}" />\n<meta name="twitter:card" content="summary_large_image" />`);
      else if (key === 'instagram-username-generator') {
        const seed = (inputA || 'arnzo').toLowerCase().replace(/[^a-z0-9]/g, '');
        setOutput([`${seed}.hq`, `the.${seed}`, `${seed}_official`, `hello.${seed}`].join('\n'));
      } else {
        setOutput(`${tool.name}: Ready for local client-side input.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={6} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
        <input value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Numeric / secondary input..." className="h-11 rounded-lg border border-[#292929] bg-[#090B0E] px-3 font-mono text-xs text-[#F5F5F5]" />
      </div>
      <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
        <Play className="h-3.5 w-3.5" /> Run {tool.name}
      </button>
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {output && (
        <div className="space-y-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(output)} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
            <Copy className="h-3 w-3" /> Copy Output
          </button>
          <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>
        </div>
      )}
    </div>
  );
}
