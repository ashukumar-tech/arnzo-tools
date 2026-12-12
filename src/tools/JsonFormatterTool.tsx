import { useEffect, useMemo, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, Copy, Download, Trash2 } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard, downloadTextFile } from '@/src/utils/format';

type IndentOption = 2 | 4 | 'tab';

const SAMPLE_JSON = `{
  "hub": "ARNZO Browser Utilities",
  "clientOnly": true,
  "version": 1,
  "tools": [
    { "id": "image-compressor", "category": "Image" },
    { "id": "json-formatter", "category": "Developer & Code" }
  ]
}`;

function sortObjectKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortObjectKeys);
  if (value !== null && typeof value === 'object') {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = sortObjectKeys((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

function getLineColFromError(input: string, errMsg: string): string | null {
  const posMatch = errMsg.match(/position\s+(\d+)/i);
  if (posMatch) {
    const pos = Math.min(input.length, parseInt(posMatch[1], 10));
    const slice = input.slice(0, pos);
    const lines = slice.split('\n');
    return `Line ${lines.length}, Column ${lines[lines.length - 1].length + 1}`;
  }
  const lineMatch = errMsg.match(/line\s+(\d+)\s+column\s+(\d+)/i);
  if (lineMatch) {
    return `Line ${lineMatch[1]}, Column ${lineMatch[2]}`;
  }
  return null;
}

export default function JsonFormatterTool({ tool }: Partial<ToolEngineProps>) {
  const preset = tool?.presetKey;

  const [input, setInput] = useState<string>(SAMPLE_JSON);
  const [indent, setIndent] = useState<IndentOption>(preset === 'json-pretty-printer' ? 4 : 2);
  const [mode, setMode] = useState<'pretty' | 'minify'>(preset === 'json-minifier' ? 'minify' : 'pretty');
  const [sortKeys, setSortKeys] = useState<boolean>(preset === 'json-key-sorter');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setIndent(preset === 'json-pretty-printer' ? 4 : 2);
    setMode(preset === 'json-minifier' ? 'minify' : 'pretty');
    setSortKeys(preset === 'json-key-sorter');
  }, [preset]);

  const analysis = useMemo(() => {
    const trimmed = input.trim();
    if (!trimmed) {
      return { status: 'empty' as const, output: '', error: null, location: null };
    }
    try {
      const parsed: unknown = JSON.parse(input);
      const normalized = sortKeys ? sortObjectKeys(parsed) : parsed;
      const space = mode === 'minify' ? 0 : indent === 'tab' ? '\t' : indent;
      const formatted = JSON.stringify(normalized, null, space);
      return {
        status: 'valid' as const,
        output: formatted,
        error: null,
        location: null,
        lineCount: formatted.split('\n').length,
        byteSize: new Blob([formatted]).size,
      };
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Invalid JSON syntax';
      return {
        status: 'invalid' as const,
        output: '',
        error: message,
        location: getLineColFromError(input, message),
      };
    }
  }, [input, indent, mode, sortKeys]);

  const handleCopy = async () => {
    if (analysis.status !== 'valid') return;
    const ok = await copyToClipboard(analysis.output);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const handleApplyToInput = () => {
    if (analysis.status === 'valid') setInput(analysis.output);
  };

  const handleDownload = () => {
    if (analysis.status !== 'valid') return;
    downloadTextFile(
      analysis.output,
      mode === 'minify' ? 'data.min.json' : 'formatted.json',
      'application/json;charset=utf-8',
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setMode('pretty')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'pretty' ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
              }`}
            >
              Pretty Print
            </button>
            <button
              type="button"
              onClick={() => setMode('minify')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                mode === 'minify' ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
              }`}
            >
              Minify
            </button>
          </div>

          {mode === 'pretty' && (
            <div className="inline-flex items-center p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
              {([2, 4, 'tab'] as IndentOption[]).map((opt) => (
                <button
                  key={String(opt)}
                  type="button"
                  onClick={() => setIndent(opt)}
                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    indent === opt ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                  }`}
                >
                  {opt === 'tab' ? 'Tab' : `${opt} spaces`}
                </button>
              ))}
            </div>
          )}

          <button
            type="button"
            onClick={() => setSortKeys((prev) => !prev)}
            className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
              sortKeys
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#38BDF8]'
                : 'border-white/[0.08] bg-[#0E1116] text-[#8A94A6] hover:text-[#E6E9EF]'
            }`}
          >
            Sort keys
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setInput(SAMPLE_JSON)}
            className="px-3 py-2 text-xs font-medium rounded-lg border border-white/[0.08] bg-[#0E1116] text-[#CBD5E1] hover:text-white hover:border-white/20 transition-colors whitespace-nowrap shrink-0"
          >
            Load sample
          </button>
          <button
            type="button"
            onClick={() => setInput('')}
            disabled={!input}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/[0.08] bg-[#0E1116] text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Trash2 className="h-3.5 w-3.5" />
            Clear
          </button>
          <button
            type="button"
            onClick={handleCopy}
            disabled={analysis.status !== 'valid'}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-[#38BDF8] text-[#081018] hover:bg-[#7DD3FC] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy output'}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={analysis.status !== 'valid'}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-lg border border-white/[0.1] bg-[#1A2029] text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
        </div>
      </div>

      <div
        role="status"
        className={`flex flex-wrap items-center justify-between gap-2 rounded-lg border px-4 py-2.5 text-xs ${
          analysis.status === 'valid'
            ? 'border-emerald-500/25 bg-emerald-500/[0.06] text-emerald-300'
            : analysis.status === 'invalid'
            ? 'border-rose-500/30 bg-rose-500/[0.08] text-rose-300'
            : 'border-white/[0.08] bg-[#14181F] text-[#8A94A6]'
        }`}
      >
        <div className="flex items-center gap-2 min-w-0">
          {analysis.status === 'valid' && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
          {analysis.status === 'invalid' && <AlertCircle className="h-4 w-4 shrink-0 text-rose-400" />}
          <span className="font-medium truncate">
            {analysis.status === 'valid' && 'Valid JSON'}
            {analysis.status === 'invalid' &&
              `${analysis.location ? `${analysis.location} — ` : ''}${analysis.error}`}
            {analysis.status === 'empty' && 'Paste JSON into the input editor to validate and format.'}
          </span>
        </div>

        {analysis.status === 'valid' && (
          <div className="flex items-center gap-3 font-mono tabular-nums text-[#CBD5E1]">
            <span>{analysis.lineCount} lines</span>
            <span aria-hidden="true">·</span>
            <span>{analysis.byteSize} B</span>
            <button
              type="button"
              onClick={handleApplyToInput}
              className="ml-2 font-sans font-medium text-[#38BDF8] hover:underline whitespace-nowrap shrink-0"
            >
              Replace input
            </button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="flex flex-col rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
            <label htmlFor="json-input" className="text-xs font-medium text-[#94A3B8]">
              Raw JSON input
            </label>
            <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
              {input.length} chars
            </span>
          </div>
          <textarea
            id="json-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            spellCheck={false}
            placeholder='{"key": "value"}'
            className="w-full h-[360px] resize-y bg-[#0E1116] p-4 font-mono text-[13px] leading-relaxed text-[#E6E9EF] placeholder-[#525D70] focus:outline-none"
          />
        </div>

        <div className="flex flex-col rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
            <label htmlFor="json-output" className="text-xs font-medium text-[#94A3B8]">
              Formatted output
            </label>
            <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
              {analysis.status === 'valid' ? `${analysis.output.length} chars` : '—'}
            </span>
          </div>
          <textarea
            id="json-output"
            readOnly
            value={
              analysis.status === 'valid'
                ? analysis.output
                : analysis.status === 'invalid'
                ? `Syntax error: ${analysis.error}`
                : ''
            }
            spellCheck={false}
            placeholder="Formatted JSON appears here…"
            className={`w-full h-[360px] resize-y bg-[#0B0D10] p-4 font-mono text-[13px] leading-relaxed focus:outline-none ${
              analysis.status === 'invalid' ? 'text-rose-300/90' : 'text-[#E6E9EF]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}
