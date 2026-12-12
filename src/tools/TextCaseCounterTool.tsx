import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RotateCcw, Trash2 } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard, downloadTextFile } from '@/src/utils/format';

function splitWords(text: string): string[] {
  return text
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .replace(/([A-Z]+)([A-Z][a-z])/g, '$1 $2')
    .replace(/[_\-.]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
}

function toTitleCase(text: string): string {
  const minor = new Set(['a', 'an', 'and', 'as', 'at', 'but', 'by', 'for', 'in', 'nor', 'of', 'on', 'or', 'so', 'the', 'to', 'up', 'yet']);
  return text
    .split('\n')
    .map((line) =>
      line
        .split(/(\s+)/)
        .map((token, idx, arr) => {
          if (/^\s+$/.test(token) || !token) return token;
          const lower = token.toLowerCase();
          if (idx !== 0 && idx !== arr.length - 1 && minor.has(lower)) return lower;
          return lower.charAt(0).toUpperCase() + lower.slice(1);
        })
        .join(''),
    )
    .join('\n');
}

function toSentenceCase(text: string): string {
  return text
    .toLowerCase()
    .replace(/(^\s*\p{L}|[.!?]\s+\p{L}|\n\s*\p{L})/gu, (match) => match.toUpperCase());
}

function transformPerLine(text: string, fn: (line: string) => string): string {
  return text
    .split('\n')
    .map((line) => (line.trim() ? fn(line) : ''))
    .join('\n');
}

const toCamel = (line: string) =>
  splitWords(line)
    .map((w, i) => {
      const l = w.toLowerCase();
      return i === 0 ? l : l.charAt(0).toUpperCase() + l.slice(1);
    })
    .join('');

const toPascal = (line: string) =>
  splitWords(line)
    .map((w) => w.toLowerCase().replace(/^./, (c) => c.toUpperCase()))
    .join('');

const toSnake = (line: string) => splitWords(line).map((w) => w.toLowerCase()).join('_');
const toKebab = (line: string) => splitWords(line).map((w) => w.toLowerCase()).join('-');
const toConstant = (line: string) => splitWords(line).map((w) => w.toUpperCase()).join('_');
const toDot = (line: string) => splitWords(line).map((w) => w.toLowerCase()).join('.');

const LOREM_SENTENCES = [
  'Client-side utilities process text and structured payloads directly inside your browser.',
  'Deterministic algorithms ensure fast execution without round-trip server latency.',
  'Clean typography and clear spatial hierarchy reduce friction across daily workflows.',
  'Modern static architectures deploy globally with minimal overhead and instant caching.',
  'Modular registries allow hundreds of specialized utilities to load on demand.',
];

export default function TextCaseCounterTool({ tool }: Partial<ToolEngineProps>) {
  const preset = tool?.presetKey;

  const [text, setText] = useState<string>(
    'ARNZO Browser Utilities\nConvert strings between camelCase, snake_case, and clean editorial prose.',
  );
  const [history, setHistory] = useState<string[]>([]);
  const [copied, setCopied] = useState(false);
  const [findStr, setFindStr] = useState('');
  const [replaceStr, setReplaceStr] = useState('');
  const [specialInfo, setSpecialInfo] = useState<string | null>(null);

  useEffect(() => {
    setSpecialInfo(null);
    if (preset === 'lorem-ipsum-paragraphs') {
      setText(`${LOREM_SENTENCES.slice(0, 3).join(' ')}\n\n${LOREM_SENTENCES.slice(2).join(' ')}`);
    } else if (preset === 'lorem-ipsum-sentences') {
      setText(LOREM_SENTENCES.slice(0, 2).join(' '));
    } else if (preset === 'anagram-checker') {
      setText('listen\nsilent');
    } else if (preset === 'palindrome-checker') {
      setText('A man a plan a canal Panama');
    } else if (preset === 'tabs-to-spaces') {
      setText('function hello() {\n\treturn "ARNZO";\n}');
    } else if (preset === 'spaces-to-tabs') {
      setText('function hello() {\n  return "ARNZO";\n}');
    } else if (preset === 'extract-unique-words' || preset === 'keyword-density-checker') {
      setText('Browser tools run fast locally. Fast browser utilities keep client files private on your device.');
    } else if (preset === 'remove-numbers-text' || preset === 'extract-numbers-text') {
      setText('Order 1042 shipped 3 items totaling 249.50 USD on 2026-05-12.');
    } else if (preset === 'keep-alphanumeric') {
      setText('ARNZO Tools! #1 Client-Side (2026) — Fast & Private.');
    } else if (preset === 'wrap-text-80') {
      setText('Client-side utilities process text, code, and structured payloads directly inside your browser without sending files across external servers or third-party endpoints.');
    } else {
      setText('ARNZO Browser Utilities\nConvert strings between camelCase, snake_case, and clean editorial prose.');
    }
  }, [preset]);

  const stats = useMemo(() => {
    const chars = text.length;
    const charsNoSpaces = text.replace(/\s/g, '').length;
    const trimmed = text.trim();
    const wordsList = trimmed ? trimmed.split(/\s+/) : [];
    const words = wordsList.length;
    const uniqueWords = new Set(wordsList.map((w) => w.toLowerCase().replace(/[^a-z0-9]/g, '')).filter(Boolean)).size;
    const lines = text.length === 0 ? 0 : text.split('\n').length;
    const sentences = trimmed ? trimmed.split(/[.!?]+(?:\s|$)/).filter((s) => s.trim().length > 0).length : 0;
    const readingSeconds = Math.ceil((words / 200) * 60);
    const speakingSeconds = Math.ceil((words / 135) * 60);
    return { chars, charsNoSpaces, words, uniqueWords, lines, sentences, readingSeconds, speakingSeconds };
  }, [text]);

  const topWords = useMemo(() => {
    const freq = new Map<string, number>();
    const tokens = text.toLowerCase().match(/[a-z0-9']+/g) ?? [];
    for (const token of tokens) {
      freq.set(token, (freq.get(token) ?? 0) + 1);
    }
    return [...freq.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [text]);

  const applyTransform = (nextText: string) => {
    if (nextText === text) return;
    setHistory((prev) => [text, ...prev].slice(0, 20));
    setText(nextText);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const [previous, ...rest] = history;
    setText(previous);
    setHistory(rest);
  };

  const handleCopy = async () => {
    const ok = await copyToClipboard(text);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  const runSpecialAction = (kind: string) => {
    if (kind === 'palindrome') {
      const clean = text.toLowerCase().replace(/[^a-z0-9]/g, '');
      const reversed = clean.split('').reverse().join('');
      setSpecialInfo(
        clean.length > 0 && clean === reversed
          ? 'Yes — this text is a valid palindrome (ignoring spaces and punctuation).'
          : 'No — this text is not a palindrome.',
      );
    } else if (kind === 'anagram') {
      const lines = text.split('\n').map((l) => l.trim()).filter(Boolean);
      if (lines.length < 2) {
        setSpecialInfo('Enter two lines (one phrase per line) to check if they are anagrams.');
        return;
      }
      const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '').split('').sort().join('');
      setSpecialInfo(
        norm(lines[0]) === norm(lines[1])
          ? `Yes — "${lines[0]}" and "${lines[1]}" are exact anagrams.`
          : `No — "${lines[0]}" and "${lines[1]}" are not anagrams.`,
      );
    }
  };

  const transforms = [
    { label: 'UPPERCASE', action: () => applyTransform(text.toUpperCase()) },
    { label: 'lowercase', action: () => applyTransform(text.toLowerCase()) },
    { label: 'Title Case', action: () => applyTransform(toTitleCase(text)) },
    { label: 'Sentence case', action: () => applyTransform(toSentenceCase(text)) },
    { label: 'camelCase', action: () => applyTransform(transformPerLine(text, toCamel)) },
    { label: 'PascalCase', action: () => applyTransform(transformPerLine(text, toPascal)) },
    { label: 'snake_case', action: () => applyTransform(transformPerLine(text, toSnake)) },
    { label: 'kebab-case', action: () => applyTransform(transformPerLine(text, toKebab)) },
    { label: 'CONSTANT_CASE', action: () => applyTransform(transformPerLine(text, toConstant)) },
    { label: 'dot.case', action: () => applyTransform(transformPerLine(text, toDot)) },
    {
      label: 'aLtErNaTiNg',
      action: () =>
        applyTransform(
          text
            .split('')
            .map((ch, idx) => (idx % 2 === 0 ? ch.toLowerCase() : ch.toUpperCase()))
            .join(''),
        ),
    },
    {
      label: 'Dedupe lines',
      action: () => applyTransform([...new Set(text.split('\n'))].join('\n')),
    },
    {
      label: 'Sort A–Z',
      action: () => applyTransform(text.split('\n').sort((a, b) => a.localeCompare(b)).join('\n')),
    },
    {
      label: 'Sort Z–A',
      action: () => applyTransform(text.split('\n').sort((a, b) => b.localeCompare(a)).join('\n')),
    },
    {
      label: 'Sort by length',
      action: () => applyTransform(text.split('\n').sort((a, b) => a.length - b.length).join('\n')),
    },
    {
      label: 'Reverse lines',
      action: () => applyTransform(text.split('\n').reverse().join('\n')),
    },
    {
      label: 'Shuffle lines',
      action: () => {
        const arr = text.split('\n');
        for (let i = arr.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        applyTransform(arr.join('\n'));
      },
    },
    {
      label: 'Remove blank lines',
      action: () => applyTransform(text.split('\n').filter((l) => l.trim().length > 0).join('\n')),
    },
    {
      label: 'Trim spaces',
      action: () =>
        applyTransform(
          text
            .split('\n')
            .map((l) => l.trim().replace(/[ \t]+/g, ' '))
            .join('\n')
            .trim(),
        ),
    },
    {
      label: 'Line numbers',
      action: () =>
        applyTransform(
          text
            .split('\n')
            .map((l, i) => `${i + 1}. ${l}`)
            .join('\n'),
        ),
    },
    {
      label: 'Reverse chars',
      action: () => applyTransform(text.split('').reverse().join('')),
    },
    {
      label: 'Reverse words',
      action: () => applyTransform(text.split(/\s+/).reverse().join(' ')),
    },
    {
      label: 'Join commas',
      action: () => applyTransform(text.split('\n').map((l) => l.trim()).filter(Boolean).join(', ')),
    },
    {
      label: 'Commas → lines',
      action: () => applyTransform(text.split(',').map((s) => s.trim()).join('\n')),
    },
    {
      label: 'Markdown bullets',
      action: () =>
        applyTransform(
          text
            .split('\n')
            .map((l) => (l.trim() ? `- ${l.trim()}` : ''))
            .join('\n'),
        ),
    },
    {
      label: 'Wrap in quotes',
      action: () =>
        applyTransform(
          text
            .split('\n')
            .map((l) => (l.trim() ? `"${l.trim()}"` : ''))
            .join('\n'),
        ),
    },
    {
      label: 'Extract unique words',
      action: () => {
        const tokens = text.toLowerCase().match(/[\p{L}\p{N}']+/gu) ?? [];
        applyTransform([...new Set(tokens)].sort((a, b) => a.localeCompare(b)).join('\n'));
      },
    },
    {
      label: 'Tabs → 2 spaces',
      action: () => applyTransform(text.replace(/\t/g, '  ')),
    },
    {
      label: '2 spaces → Tabs',
      action: () => applyTransform(text.replace(/ {2}/g, '\t')),
    },
    {
      label: 'Strip punctuation',
      action: () => applyTransform(text.replace(/[^\p{L}\p{N}\s]/gu, '')),
    },
    {
      label: 'Keep alphanumeric',
      action: () => applyTransform(text.replace(/[^a-zA-Z0-9\s]/g, '')),
    },
    {
      label: 'Remove digits',
      action: () => applyTransform(text.replace(/\d+/g, '')),
    },
    {
      label: 'Extract numbers',
      action: () => applyTransform((text.match(/-?\d+(?:\.\d+)?/g) ?? []).join('\n')),
    },
    {
      label: 'Normalize LF',
      action: () => applyTransform(text.replace(/\r\n?/g, '\n')),
    },
    {
      label: 'Wrap 80 cols',
      action: () =>
        applyTransform(
          text
            .split('\n')
            .map((line) => {
              const words = line.trim().split(/\s+/).filter(Boolean);
              if (words.length === 0) return '';
              const wrapped: string[] = [];
              let current = '';
              for (const w of words) {
                if (!current) current = w;
                else if (current.length + 1 + w.length <= 80) current += ` ${w}`;
                else {
                  wrapped.push(current);
                  current = w;
                }
              }
              if (current) wrapped.push(current);
              return wrapped.join('\n');
            })
            .join('\n'),
        ),
    },
  ];

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-px rounded-xl overflow-hidden bg-white/[0.08] border border-white/[0.08]">
        {[
          { label: 'Words', value: stats.words },
          { label: 'Unique words', value: stats.uniqueWords },
          { label: 'Characters', value: stats.chars },
          { label: 'No spaces', value: stats.charsNoSpaces },
          { label: 'Lines', value: stats.lines },
          { label: 'Sentences', value: stats.sentences },
          {
            label: 'Read / Speak',
            value: `${stats.readingSeconds}s / ${stats.speakingSeconds}s`,
          },
        ].map((metric) => (
          <div key={metric.label} className="bg-[#14181F] px-3.5 py-3">
            <div className="text-[11px] text-[#8A94A6]">{metric.label}</div>
            <div className="mt-1 font-mono text-base font-semibold tabular-nums text-[#F8FAFC]">
              {metric.value}
            </div>
          </div>
        ))}
      </div>

      <div className="rounded-xl bg-[#14181F] border border-white/[0.08] p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-medium text-[#94A3B8]">
            Case, list, and string transformations
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => runSpecialAction('palindrome')}
              className="rounded-lg border border-white/[0.08] bg-[#0E1116] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
            >
              Check Palindrome
            </button>
            <button
              type="button"
              onClick={() => runSpecialAction('anagram')}
              className="rounded-lg border border-white/[0.08] bg-[#0E1116] px-2.5 py-1.5 text-xs text-[#CBD5E1] hover:text-white"
            >
              Check Anagram
            </button>
            <button
              type="button"
              onClick={handleUndo}
              disabled={history.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1116] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Undo
            </button>
            <button
              type="button"
              onClick={() => applyTransform('')}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1116] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {transforms.map((t) => (
            <button
              key={t.label}
              type="button"
              onClick={t.action}
              disabled={!text}
              className="rounded-lg border border-white/[0.08] bg-[#0E1116] px-2.5 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-[#38BDF8]/50 hover:bg-[#1A2029] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center gap-2">
          <input
            type="text"
            value={findStr}
            onChange={(e) => setFindStr(e.target.value)}
            placeholder="Find text…"
            className="rounded-lg bg-[#0E1116] border border-white/[0.08] px-3 py-1.5 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
          />
          <input
            type="text"
            value={replaceStr}
            onChange={(e) => setReplaceStr(e.target.value)}
            placeholder="Replace with…"
            className="rounded-lg bg-[#0E1116] border border-white/[0.08] px-3 py-1.5 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
          />
          <button
            type="button"
            disabled={!findStr}
            onClick={() => applyTransform(text.split(findStr).join(replaceStr))}
            className="rounded-lg bg-[#1A2029] border border-white/[0.1] px-3 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-white/25 disabled:opacity-40"
          >
            Replace all
          </button>
        </div>

        {specialInfo && (
          <div className="rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-2 text-xs text-[#E6E9EF]">
            {specialInfo}
          </div>
        )}
      </div>

      <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
          <label htmlFor="text-case-editor" className="text-xs font-medium text-[#94A3B8]">
            Text workspace
          </label>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleCopy}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3.5 py-1.5 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? 'Copied' : 'Copy text'}
            </button>
            <button
              type="button"
              onClick={() => downloadTextFile(text, 'transformed-text.txt')}
              disabled={!text}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1A2029] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="h-3.5 w-3.5" />
              Download .txt
            </button>
          </div>
        </div>
        <textarea
          id="text-case-editor"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type or paste text here…"
          className="w-full h-[280px] resize-y bg-[#0E1116] p-4 text-sm leading-relaxed text-[#E6E9EF] placeholder-[#525D70] focus:outline-none"
        />
      </div>

      {topWords.length > 0 && (
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#8A94A6]">
          <span className="font-medium text-[#CBD5E1]">Top word frequency &amp; density:</span>
          {topWords.map(([word, count]) => {
            const pct = stats.words > 0 ? ((count / stats.words) * 100).toFixed(1) : '0.0';
            return (
              <span key={word} className="font-mono tabular-nums">
                {word} ({count} · {pct}%)
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
