import { useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileUp,
  Info,
  RotateCcw,
  Shuffle,
  Sparkles,
} from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';

export const TEXT_WRITING_STUDIO_IDS = new Set<string>([
  'pdf-text-extractor-reader',
  'text-file-splitter-by-lines',
  'word-frequency-ngrams-counter',
  'roman-numeral-date-tattoo-converter',
  'reading-level-syllable-counter',
  'find-replace-regex-batch-editor',
  'add-prefix-suffix-line-wrapper',
  'column-text-to-comma-list-converter',
  'zalgo-glitch-fancy-unicode-text',
  'palindrome-anagram-word-analyzer',
  'lorem-ipsum-structured-placeholder-gen',
  'text-to-ascii-art-banner-generator',
  'smart-quotes-punctuation-cleaner',
  'citation-apa-mla-chicago-generator',
  'thesis-word-page-count-line-spacing-est',
  'markdown-lint-broken-link-heading-audit',
  'markdown-to-bbcode-jira-confluence-conv',
  'text-column-aligner-pad-justify-table',
  'emoji-unicode-shortcode-picker-search',
  'title-case-ap-chicago-mla-capitalizer',
  'word-character-limit-social-counter',
  'markdown-flashcard-quiz-study-runner',
  'csv-to-latex-ascii-org-table-conv',
  'local-text-summarizer-extractive-tfidf',
  'client-side-sentiment-emotion-tone-analyzer',
  'in-browser-markdown-to-slides-presenter',
  'markdown-mindmap-tree-visualizer',
  'markdown-footnote-citation-formatter',
  'text-paragraph-shuffle-line-randomizer',
  'social-media-carousel-slide-splitter-plan',
  'russian-cyrillic-transliteration-gost-icao',
  'japanese-hiragana-katakana-romaji-conv',
  'korean-hangul-romanization-jamo-splitter',
  'arabic-transliteration-buckwalter-conv',
  'hindi-devanagari-iast-itrans-translit',
  'markdown-gantt-timeline-chart-generator',
  'markdown-badge-shields-url-builder',
  'markdown-mermaid-sequence-gantt-editor',
  'markdown-table-csv-tsv-align-transpose',
  'markdown-slidev-marp-deck-splitter',
  'unicode-zalgo-combining-mark-stripper',
  'markdown-callouts-admonition-converter',
  'unicode-bidi-rtl-arabic-hebrew-inspector',
  'markdown-toc-anchor-slug-github-gitlab',
  'markdown-github-wiki-link-obsidian-conv',
  'markdown-github-task-list-progress-calc',
  'markdown-academic-bibtex-apa-ieee-cite',
]);

const SAMPLES: Record<string, string> = {
  'word-frequency-ngrams-counter':
    'Client-side browser tools process data locally. Local browser tools avoid server uploads and keep browser tools fast and private.',
  'roman-numeral-date-tattoo-converter': '2026-12-21',
  'reading-level-syllable-counter':
    'Clear writing helps every reader grasp complex ideas quickly. Short sentences improve comprehension across technical documentation and everyday guides.',
  'find-replace-regex-batch-editor':
    'Order #1042: $49.50 (paid)\nOrder #1043: $120.00 (pending)\nOrder #1044: $19.95 (paid)',
  'add-prefix-suffix-line-wrapper': 'alpha\nbeta\ngamma\ndelta',
  'column-text-to-comma-list-converter': 'apple\nbanana\ncherry\ndate',
  'zalgo-glitch-fancy-unicode-text': 'ARNZO TOOLS',
  'palindrome-anagram-word-analyzer': 'listen\nsilent',
  'lorem-ipsum-structured-placeholder-gen': '3',
  'text-to-ascii-art-banner-generator': 'ARNZO',
  'smart-quotes-punctuation-cleaner':
    '“Hello,” she said—‘this’ is a test… with  non-breaking\u00A0spaces.',
  'citation-apa-mla-chicago-generator':
    'Author: Ada Lovelace\nYear: 1843\nTitle: Notes on the Analytical Engine\nPublisher: Scientific Memoirs\nURL: https://example.org/analytical-engine',
  'thesis-word-page-count-line-spacing-est':
    'This thesis examines deterministic browser computation and zero-upload architectures across client-side web applications. ' +
    'By leveraging WebAssembly, TypedArrays, and modern browser APIs, sensitive documents remain entirely on the user device.',
  'markdown-lint-broken-link-heading-audit':
    '# Project Guide\n### Skipped H2 Heading\nSee [broken link]() and https://tools.arnzo.com for details.\n# Project Guide',
  'markdown-to-bbcode-jira-confluence-conv':
    '# Release Notes\n\n**Bold text** and *italic text* with `inlineCode()` and a [link](https://tools.arnzo.com).\n\n- First item\n- Second item',
  'text-column-aligner-pad-justify-table':
    'Tool,Category,Speed\nWord Counter,Text,Instant\nPDF Extractor,Document,Local\nDiff Viewer,Text,Fast',
  'emoji-unicode-shortcode-picker-search': 'rocket',
  'title-case-ap-chicago-mla-capitalizer':
    'how to build a fast client-side web app in the browser without a server',
  'word-character-limit-social-counter':
    'Testing client-side tools on tools.arnzo.com — fast, private, and zero server uploads!',
  'markdown-flashcard-quiz-study-runner':
    'Q: What does HTTP 304 mean?\nA: Not Modified — the cached resource is still valid.\n\nQ: What does CORS stand for?\nA: Cross-Origin Resource Sharing.\n\nQ: What is a pure function?\nA: A function whose output depends only on its inputs with no side effects.',
  'csv-to-latex-ascii-org-table-conv':
    'Metric,Value,Status\nLatency,12ms,OK\nUploads,0,Local\nRoutes,3155,Live',
  'local-text-summarizer-extractive-tfidf':
    'Browser-based utilities execute directly inside client memory without transmitting user files to remote servers. ' +
    'This architecture eliminates upload latency and reduces privacy exposure under global data protection laws. ' +
    'In addition, static pre-rendering ensures fast initial page loads for search engines and readers. ' +
    'Local deterministic algorithms such as TF-IDF ranking can extract key sentences without external AI APIs. ' +
    'Users can copy or export their summary immediately while keeping full control of their text.',
  'client-side-sentiment-emotion-tone-analyzer':
    'The new local workflow is super fast, reliable, and helpful! However, slow network errors can still be frustrating when models fail to load.',
  'in-browser-markdown-to-slides-presenter':
    '# ARNZO Tools\nZero-upload browser utilities\n\nNote: Welcome the audience.\n---\n## Why Client-Side?\n- Instant execution\n- Full privacy\n- Works offline\n---\n## Thank You\nVisit tools.arnzo.com',
  'markdown-slidev-marp-deck-splitter':
    '---\ntheme: default\n---\n# Slide One\nIntroduction to local tools\n---\n# Slide Two\nArchitecture overview\n<!-- speaker: Explain TypedArrays -->\n---\n# Slide Three\nSummary & Q&A',
  'markdown-mindmap-tree-visualizer':
    '# ARNZO Platform\n## Client Engines\n### Audio & Video\n### Text & Writing\n### Converters\n## Privacy\n### Zero Uploads\n### Local Memory',
  'markdown-footnote-citation-formatter':
    'Client-side tools avoid server uploads((No files leave the browser.)) and run deterministically((Same input always yields same output.)).',
  'text-paragraph-shuffle-line-randomizer':
    'Line 1: Alpha\nLine 2: Bravo\nLine 3: Charlie\nLine 4: Delta\nLine 5: Echo',
  'social-media-carousel-slide-splitter-plan':
    'Why 100% client-side tools win in 2026: First, zero upload wait time means instant results even on slow connections. Second, sensitive business CSVs and PDFs never touch third-party servers. Third, deterministic browser APIs work offline once cached. Save this checklist and try tools.arnzo.com today.',
  'russian-cyrillic-transliteration-gost-icao': 'Привет мир! Москва 2026',
  'japanese-hiragana-katakana-romaji-conv': 'こんにちは テスト',
  'korean-hangul-romanization-jamo-splitter': '안녕하세요 서울',
  'arabic-transliteration-buckwalter-conv': 'مرحبا بكم في عالم التقنية',
  'hindi-devanagari-iast-itrans-translit': 'नमस्ते भारत',
  'markdown-gantt-timeline-chart-generator':
    'Audit Catalog | 2026-01-01 | 5d\nBuild Studio | 2026-01-06 | 7d\nSEO & Build Gate | 2026-01-13 | 3d',
  'markdown-badge-shields-url-builder': 'build|passing|#10b981',
  'markdown-mermaid-sequence-gantt-editor':
    'sequenceDiagram\nUser->>Browser: Drop Local File\nBrowser-->>Browser: Process in Memory\nBrowser-->>User: Render & Export',
  'markdown-table-csv-tsv-align-transpose':
    '| Name | Role | City |\n| --- | --- | --- |\n| Asha | Architect | Delhi |\n| Kabir | Engineer | Pune |',
  'unicode-zalgo-combining-mark-stripper': 'H̴e̴l̴l̴o̴ ̷W̷o̷r̷l̷d̷!̷',
  'markdown-callouts-admonition-converter':
    '> [!NOTE]\n> All processing happens locally in your browser.\n\n> [!WARNING]\n> Clear browser storage carefully.',
  'unicode-bidi-rtl-arabic-hebrew-inspector': 'Order ID: \u202E12345\u202C مرحبا',
  'markdown-toc-anchor-slug-github-gitlab':
    '# Overview\n## Installation\n### Windows Setup\n## Usage\n### Windows Setup',
  'markdown-github-wiki-link-obsidian-conv':
    'Read [[Project Architecture|architecture docs]] and [[Getting Started]] before editing.',
  'markdown-github-task-list-progress-calc':
    '- [x] Phase 1 Read-only Audit\n- [x] Build TextWritingStudio\n- [ ] Run SEO & Build Gate\n- [ ] Deploy to Production',
  'markdown-academic-bibtex-apa-ieee-cite':
    '@article{shannon1948,\n  author = {Shannon, Claude E.},\n  title = {A Mathematical Theory of Communication},\n  journal = {Bell System Technical Journal},\n  year = {1948},\n  volume = {27},\n  pages = {379--423}\n}',
  'text-file-splitter-by-lines':
    'id,name,city\n1,Asha,Delhi\n2,Kabir,Mumbai\n3,Meera,Bengaluru\n4,Rohan,Pune\n5,Tara,Jaipur\n6,Vikram,Chennai',
  'pdf-text-extractor-reader': '',
};

const EMOJI_CATALOG = [
  { char: '🚀', code: ':rocket:', cp: 'U+1F680', name: 'Rocket' },
  { char: '✅', code: ':white_check_mark:', cp: 'U+2705', name: 'Check Mark' },
  { char: '⚠️', code: ':warning:', cp: 'U+26A0', name: 'Warning' },
  { char: '🔒', code: ':lock:', cp: 'U+1F512', name: 'Lock Privacy' },
  { char: '📄', code: ':page_facing_up:', cp: 'U+1F4C4', name: 'Document Page' },
  { char: '🧠', code: ':brain:', cp: 'U+1F9E0', name: 'Brain AI' },
  { char: '⚡', code: ':zap:', cp: 'U+26A1', name: 'Lightning Fast' },
  { char: '🔍', code: ':mag:', cp: 'U+1F50D', name: 'Search Magnifier' },
  { char: '📊', code: ':bar_chart:', cp: 'U+1F4CA', name: 'Chart Analytics' },
  { char: '📝', code: ':memo:', cp: 'U+1F4DD', name: 'Memo Writing' },
  { char: '🌐', code: ':globe_with_meridians:', cp: 'U+1F310', name: 'Globe Web' },
  { char: '🛠️', code: ':hammer_and_wrench:', cp: 'U+1F6E0', name: 'Tools Engineering' },
  { char: '🎯', code: ':dart:', cp: 'U+1F3AF', name: 'Target Goal' },
  { char: '💡', code: ':bulb:', cp: 'U+1F4A1', name: 'Idea Lightbulb' },
  { char: '⏱️', code: ':stopwatch:', cp: 'U+23F1', name: 'Stopwatch Timer' },
  { char: '📌', code: ':pushpin:', cp: 'U+1F4CC', name: 'Pin Bookmark' },
  { char: '→', code: ':arrow_right:', cp: 'U+2192', name: 'Right Arrow' },
  { char: '—', code: ':em_dash:', cp: 'U+2014', name: 'Em Dash' },
  { char: '©', code: ':copyright:', cp: 'U+00A9', name: 'Copyright' },
  { char: '™', code: ':tm:', cp: 'U+2122', name: 'Trademark' },
];

const ASCII_FONT: Record<string, string[]> = {
  A: [' ███ ', '█   █', '█████', '█   █', '█   █'],
  B: ['████ ', '█   █', '████ ', '█   █', '████ '],
  C: [' ████', '█    ', '█    ', '█    ', ' ████'],
  D: ['████ ', '█   █', '█   █', '█   █', '████ '],
  E: ['█████', '█    ', '████ ', '█    ', '█████'],
  F: ['█████', '█    ', '████ ', '█    ', '█    '],
  G: [' ████', '█    ', '█  ██', '█   █', ' ████'],
  H: ['█   █', '█   █', '█████', '█   █', '█   █'],
  I: ['█████', '  █  ', '  █  ', '  █  ', '█████'],
  J: ['█████', '   █ ', '   █ ', '█  █ ', ' ██  '],
  K: ['█   █', '█  █ ', '███  ', '█  █ ', '█   █'],
  L: ['█    ', '█    ', '█    ', '█    ', '█████'],
  M: ['█   █', '██ ██', '█ █ █', '█   █', '█   █'],
  N: ['█   █', '██  █', '█ █ █', '█  ██', '█   █'],
  O: [' ███ ', '█   █', '█   █', '█   █', ' ███ '],
  P: ['████ ', '█   █', '████ ', '█    ', '█    '],
  Q: [' ███ ', '█   █', '█ █ █', '█  █ ', ' ██ █'],
  R: ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
  S: [' ████', '█    ', ' ███ ', '    █', '████ '],
  T: ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
  U: ['█   █', '█   █', '█   █', '█   █', ' ███ '],
  V: ['█   █', '█   █', '█   █', ' █ █ ', '  █  '],
  W: ['█   █', '█   █', '█ █ █', '██ ██', '█   █'],
  X: ['█   █', ' █ █ ', '  █  ', ' █ █ ', '█   █'],
  Y: ['█   █', ' █ █ ', '  █  ', '  █  ', '  █  '],
  Z: ['█████', '   █ ', '  █  ', ' █   ', '█████'],
  '0': [' ███ ', '█  ██', '█ █ █', '██  █', ' ███ '],
  '1': ['  █  ', ' ██  ', '  █  ', '  █  ', '█████'],
  '2': ['████ ', '    █', ' ███ ', '█    ', '█████'],
  '3': ['████ ', '    █', ' ███ ', '    █', '████ '],
  '4': ['█   █', '█   █', '█████', '    █', '    █'],
  '5': ['█████', '█    ', '████ ', '    █', '████ '],
  '6': [' ████', '█    ', '████ ', '█   █', ' ███ '],
  '7': ['█████', '    █', '   █ ', '  █  ', '  █  '],
  '8': [' ███ ', '█   █', ' ███ ', '█   █', ' ███ '],
  '9': [' ███ ', '█   █', ' ████', '    █', '████ '],
  ' ': ['     ', '     ', '     ', '     ', '     '],
  '-': ['     ', '     ', '█████', '     ', '     '],
};

function escXml(s: string) {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function toRoman(num: number): string {
  if (!Number.isFinite(num) || num <= 0 || num > 3999) return 'Out of range (1-3999)';
  const map: [number, string][] = [
    [1000, 'M'],
    [900, 'CM'],
    [500, 'D'],
    [400, 'CD'],
    [100, 'C'],
    [90, 'XC'],
    [50, 'L'],
    [40, 'XL'],
    [10, 'X'],
    [9, 'IX'],
    [5, 'V'],
    [4, 'IV'],
    [1, 'I'],
  ];
  let n = Math.floor(num);
  let out = '';
  for (const [v, sym] of map) {
    while (n >= v) {
      out += sym;
      n -= v;
    }
  }
  return out;
}

function countSyllables(word: string): number {
  const w = word.toLowerCase().replace(/[^a-z]/g, '');
  if (!w) return 0;
  if (w.length <= 3) return 1;
  const cleaned = w.replace(/(?:[^laeiouy]es|ed|[^laeiouy]e)$/, '').replace(/^y/, '');
  const matches = cleaned.match(/[aeiouy]{1,2}/g);
  return Math.max(1, matches ? matches.length : 1);
}

function downloadBlob(content: string | Blob, filename: string, mime = 'text/plain;charset=utf-8') {
  const blob = content instanceof Blob ? content : new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function parseCsvRow(line: string, delim: string): string[] {
  if (delim !== ',') return line.split(delim).map((c) => c.trim());
  const out: string[] = [];
  let cur = '';
  let inQ = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      inQ = !inQ;
    } else if (ch === ',' && !inQ) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function decodePdfLiteral(raw: string): string {
  return raw
    .replace(/\\([()\\])/g, '$1')
    .replace(/\\n/g, '\n')
    .replace(/\\r/g, '\r')
    .replace(/\\t/g, '\t')
    .replace(/\\([0-7]{1,3})/g, (_, oct) => String.fromCharCode(parseInt(oct, 8)));
}

function extractTextOperators(streamText: string): string[] {
  const lines: string[] = [];
  const btBlocks = streamText.match(/BT[\s\S]*?ET/g) || [streamText];
  for (const block of btBlocks) {
    const parts: string[] = [];
    const tjRegex = /\(([^()\\]*(?:\\.[^()\\]*)*)\)\s*Tj/g;
    let m: RegExpExecArray | null;
    while ((m = tjRegex.exec(block)) !== null) {
      parts.push(decodePdfLiteral(m[1]));
    }
    const tjArrRegex = /\[([\s\S]*?)\]\s*TJ/g;
    while ((m = tjArrRegex.exec(block)) !== null) {
      const inner = m[1];
      const strRe = /\(([^()\\]*(?:\\.[^()\\]*)*)\)/g;
      let sm: RegExpExecArray | null;
      let joined = '';
      while ((sm = strRe.exec(inner)) !== null) {
        joined += decodePdfLiteral(sm[1]);
      }
      if (joined) parts.push(joined);
    }
    if (parts.length > 0) lines.push(parts.join(' ').trim());
  }
  return lines.filter(Boolean);
}

async function extractPdfTextLocal(bytes: Uint8Array): Promise<{ text: string; streams: number; decompressed: number }> {
  const latin = new TextDecoder('latin1').decode(bytes);
  const collected: string[] = [];
  let streams = 0;
  let decompressed = 0;

  const streamRe = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
  let m: RegExpExecArray | null;
  while ((m = streamRe.exec(latin)) !== null) {
    streams++;
    const raw = m[1];
    const headerSlice = latin.slice(Math.max(0, m.index - 220), m.index);
    const isFlate = /\/FlateDecode/.test(headerSlice);
    let decoded = raw;
    if (isFlate && typeof DecompressionStream !== 'undefined') {
      try {
        const rawBytes = new Uint8Array(raw.length);
        for (let i = 0; i < raw.length; i++) rawBytes[i] = raw.charCodeAt(i) & 0xff;
        const ds = new DecompressionStream('deflate');
        const writer = ds.writable.getWriter();
        writer.write(rawBytes);
        writer.close();
        const buf = await new Response(ds.readable).arrayBuffer();
        decoded = new TextDecoder('latin1').decode(buf);
        decompressed++;
      } catch {
        decoded = raw;
      }
    }
    collected.push(...extractTextOperators(decoded));
  }

  if (collected.length === 0) {
    collected.push(...extractTextOperators(latin));
  }

  return {
    text: collected.join('\n'),
    streams,
    decompressed,
  };
}

function buildSamplePdfBytes(): Uint8Array {
  const stream =
    'BT\n/F1 14 Tf\n50 750 Td\n(ARNZO Tools - Sample Local PDF Document) Tj\n0 -24 Td\n(All text extraction executes 100% inside your browser.) Tj\n0 -24 Td\n(Zero server uploads and deterministic stream parsing.) Tj\nET';
  const objects = [
    '1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n',
    '2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n',
    '3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R >> endobj\n',
    `4 0 obj << /Length ${stream.length} >>\nstream\n${stream}\nendstream\nendobj\n`,
  ];
  const pdf = `%PDF-1.4\n${objects.join('')}trailer << /Root 1 0 R >>\n%%EOF`;
  return new TextEncoder().encode(pdf);
}

function transliterateCyrillic(text: string, standard: 'icao' | 'gost'): string {
  const base: Record<string, string> = {
    а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: standard === 'icao' ? 'e' : 'yo',
    ж: standard === 'icao' ? 'zh' : 'zh', з: 'z', и: 'i', й: standard === 'icao' ? 'i' : 'j',
    к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r', с: 's', т: 't', у: 'u',
    ф: 'f', х: standard === 'icao' ? 'kh' : 'x', ц: standard === 'icao' ? 'ts' : 'cz',
    ч: 'ch', ш: 'sh', щ: standard === 'icao' ? 'shch' : 'shh', ъ: standard === 'icao' ? 'ie' : '``',
    ы: 'y', ь: standard === 'icao' ? '' : '`', э: standard === 'icao' ? 'e' : 'e`',
    ю: standard === 'icao' ? 'iu' : 'yu', я: standard === 'icao' ? 'ia' : 'ya',
  };
  return Array.from(text)
    .map((ch) => {
      const low = ch.toLowerCase();
      const rep = base[low];
      if (rep === undefined) return ch;
      return ch !== low ? rep.charAt(0).toUpperCase() + rep.slice(1) : rep;
    })
    .join('');
}

function transliterateJapanese(text: string, mode: 'romaji' | 'katakana' | 'hiragana'): string {
  const hiraToRoma: Record<string, string> = {
    あ:'a',い:'i',う:'u',え:'e',お:'o',か:'ka',き:'ki',く:'ku',け:'ke',こ:'ko',
    さ:'sa',し:'shi',す:'su',せ:'se',そ:'so',た:'ta',ち:'chi',つ:'tsu',て:'te',と:'to',
    な:'na',に:'ni',ぬ:'nu',ね:'ne',の:'no',は:'ha',ひ:'hi',ふ:'fu',へ:'he',ほ:'ho',
    ま:'ma',み:'mi',む:'mu',め:'me',も:'mo',や:'ya',ゆ:'yu',よ:'yo',
    ら:'ra',り:'ri',る:'ru',れ:'re',ろ:'ro',わ:'wa',を:'wo',ん:'n',
    が:'ga',ぎ:'gi',ぐ:'gu',げ:'ge',ご:'go',ざ:'za',じ:'ji',ず:'zu',ぜ:'ze',ぞ:'zo',
    だ:'da',ぢ:'ji',づ:'zu',で:'de',ど:'do',ば:'ba',び:'bi',ぶ:'bu',べ:'be',ぼ:'bo',
    ぱ:'pa',ぴ:'pi',ぷ:'pu',ぺ:'pe',ぽ:'po','ー':'-',
  };
  if (mode === 'katakana') {
    return Array.from(text)
      .map((c) => {
        const cp = c.charCodeAt(0);
        return cp >= 0x3041 && cp <= 0x3096 ? String.fromCharCode(cp + 0x60) : c;
      })
      .join('');
  }
  if (mode === 'hiragana') {
    return Array.from(text)
      .map((c) => {
        const cp = c.charCodeAt(0);
        return cp >= 0x30a1 && cp <= 0x30f6 ? String.fromCharCode(cp - 0x60) : c;
      })
      .join('');
  }
  return Array.from(text)
    .map((c) => {
      const cp = c.charCodeAt(0);
      const hira = cp >= 0x30a1 && cp <= 0x30f6 ? String.fromCharCode(cp - 0x60) : c;
      return hiraToRoma[hira] ?? c;
    })
    .join('');
}

function analyzeKoreanHangul(text: string) {
  const CHO = ['g','kk','n','d','tt','r','m','b','pp','s','ss','','j','jj','ch','k','t','p','h'];
  const JUNG = ['a','ae','ya','yae','eo','e','yeo','ye','o','wa','wae','oe','yo','u','wo','we','wi','yu','eu','ui','i'];
  const JONG = ['','k','k','ks','n','nj','nh','t','l','lk','lm','lb','ls','lt','lp','lh','m','p','ps','t','t','ng','t','t','k','t','p','t'];
  const CHO_J = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
  const JUNG_J = 'ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ';
  const JONG_J = ['', 'ㄱ','ㄲ','ㄳ','ㄴ','ㄵ','ㄶ','ㄷ','ㄹ','ㄺ','ㄻ','ㄼ','ㄽ','ㄾ','ㄿ','ㅀ','ㅁ','ㅂ','ㅄ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
  let roman = '';
  const jamoBreakdown: string[] = [];
  for (const ch of text) {
    const cp = ch.charCodeAt(0);
    if (cp >= 0xac00 && cp <= 0xd7a3) {
      const idx = cp - 0xac00;
      const cho = Math.floor(idx / (21 * 28));
      const jung = Math.floor((idx % (21 * 28)) / 28);
      const jong = idx % 28;
      roman += CHO[cho] + JUNG[jung] + JONG[jong];
      jamoBreakdown.push(`${ch} -> ${CHO_J[cho]} + ${JUNG_J[jung]}${jong ? ` + ${JONG_J[jong]}` : ''}`);
    } else {
      roman += ch;
    }
  }
  return { roman, jamoBreakdown };
}

function transliterateArabicBuckwalter(text: string, reverse = false): string {
  const pairs: [string, string][] = [
    ['ا','A'],['أ','>'],['إ','<'],['آ','|'],['ب','b'],['ت','t'],['ث','v'],['ج','j'],
    ['ح','H'],['خ','x'],['د','d'],['ذ','*'],['ر','r'],['ز','z'],['س','s'],['ش','$'],
    ['ص','S'],['ض','D'],['ط','T'],['ظ','Z'],['ع','E'],['غ','g'],['ف','f'],['ق','q'],
    ['ك','k'],['ل','l'],['م','m'],['ن','n'],['ه','h'],['ة','p'],['و','w'],['ي','y'],
    ['ى','Y'],['ئ','}'],['ؤ','&'],['ء',"'"],['َ','a'],['ُ','u'],['ِ','i'],['ْ','o'],['ّ','~'],
  ];
  const map = new Map(pairs.map(([a, b]) => (reverse ? [b, a] : [a, b])));
  return Array.from(text).map((c) => map.get(c) ?? c).join('');
}

function transliterateHindiDevanagari(text: string, scheme: 'iast' | 'itrans'): string {
  const vowels: Record<string, [string, string]> = {
    अ:['a','a'], आ:['ā','aa'], इ:['i','i'], ई:['ī','ii'], उ:['u','u'], ऊ:['ū','uu'],
    ऋ:['ṛ','RRi'], ए:['e','e'], ऐ:['ai','ai'], ओ:['o','o'], औ:['au','au'],
  };
  const matras: Record<string, [string, string]> = {
    'ा':['ā','aa'], 'ि':['i','i'], 'ी':['ī','ii'], 'ु':['u','u'], 'ू':['ū','uu'],
    'ृ':['ṛ','RRi'], 'े':['e','e'], 'ै':['ai','ai'], 'ो':['o','o'], 'ौ':['au','au'],
    'ं':['ṃ','M'], 'ः':['ḥ','H'], 'ँ':['m̐','.N'],
  };
  const cons: Record<string, [string, string]> = {
    क:['k','k'], ख:['kh','kh'], ग:['g','g'], घ:['gh','gh'], ङ:['ṅ','~N'],
    च:['c','ch'], छ:['ch','Ch'], ज:['j','j'], झ:['jh','jh'], ञ:['ñ','~n'],
    ट:['ṭ','T'], ठ:['ṭh','Th'], ड:['ḍ','D'], ढ:['ḍh','Dh'], ण:['ṇ','N'],
    त:['t','t'], थ:['th','th'], द:['d','d'], ध:['dh','dh'], न:['n','n'],
    प:['p','p'], फ:['ph','ph'], ब:['b','b'], भ:['bh','bh'], म:['m','m'],
    य:['y','y'], र:['r','r'], ल:['l','l'], व:['v','v'],
    श:['ś','sh'], ष:['ṣ','Sh'], स:['s','s'], ह:['h','h'],
  };
  const idx = scheme === 'iast' ? 0 : 1;
  const chars = Array.from(text);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];
    if (vowels[ch]) out += vowels[ch][idx];
    else if (cons[ch]) {
      out += cons[ch][idx];
      if (next === '्') {
        i++;
      } else if (next && matras[next]) {
        out += matras[next][idx];
        i++;
      } else {
        out += 'a';
      }
    } else if (matras[ch]) out += matras[ch][idx];
    else if (ch === ' ') out += ' ';
    else if (ch !== '्') out += ch;
  }
  return out;
}

export function TextWritingStudio({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [input, setInput] = useState<string>(SAMPLES[key] ?? '');
  const [paramA, setParamA] = useState<string>(
    key === 'find-replace-regex-batch-editor'
      ? '\\$[0-9]+\\.[0-9]{2}'
      : key === 'add-prefix-suffix-line-wrapper'
        ? '- '
        : key === 'text-file-splitter-by-lines'
          ? '3'
          : key === 'local-text-summarizer-extractive-tfidf'
            ? '2'
            : key === 'social-media-carousel-slide-splitter-plan'
              ? '140'
              : key === 'markdown-badge-shields-url-builder'
                ? 'build'
                : 'g'
  );
  const [paramB, setParamB] = useState<string>(
    key === 'find-replace-regex-batch-editor'
      ? '[AMOUNT]'
      : key === 'add-prefix-suffix-line-wrapper'
        ? ';'
        : key === 'markdown-badge-shields-url-builder'
          ? 'passing'
          : key === 'column-text-to-comma-list-converter'
            ? ', '
            : ''
  );
  const [mode, setMode] = useState<string>(
    key === 'title-case-ap-chicago-mla-capitalizer'
      ? 'AP'
      : key === 'csv-to-latex-ascii-org-table-conv'
        ? 'latex'
        : key === 'markdown-to-bbcode-jira-confluence-conv'
          ? 'bbcode'
          : key === 'markdown-callouts-admonition-converter'
            ? 'obsidian'
            : key === 'markdown-toc-anchor-slug-github-gitlab'
              ? 'github'
              : key === 'markdown-github-wiki-link-obsidian-conv'
                ? 'to-md'
                : key === 'russian-cyrillic-transliteration-gost-icao'
                  ? 'icao'
                  : key === 'japanese-hiragana-katakana-romaji-conv'
                    ? 'romaji'
                    : key === 'hindi-devanagari-iast-itrans-translit'
                      ? 'iast'
                      : 'default'
  );
  const [copied, setCopied] = useState(false);
  const [slideIdx, setSlideIdx] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [knownCount, setKnownCount] = useState(0);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [pdfState, setPdfState] = useState<{ text: string; info: string; error: string }>({
    text: '',
    info: '',
    error: '',
  });
  const [splitChunks, setSplitChunks] = useState<{ index: number; lines: number; text: string }[]>([]);

  const handleCopy = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  const handleLoadSample = () => {
    if (key === 'pdf-text-extractor-reader') {
      const sampleBytes = buildSamplePdfBytes();
      extractPdfTextLocal(sampleBytes).then((res) => {
        setPdfState({
          text: res.text,
          info: `Sample PDF parsed locally (${res.streams} stream, ${sampleBytes.byteLength} bytes).`,
          error: '',
        });
      });
      return;
    }
    setInput(SAMPLES[key] ?? '');
    setSlideIdx(0);
    setCardIdx(0);
    setFlipped(false);
  };

  const handlePdfUpload = async (file?: File | null) => {
    if (!file) return;
    try {
      const buf = await file.arrayBuffer();
      const bytes = new Uint8Array(buf);
      const res = await extractPdfTextLocal(bytes);
      setPdfState({
        text: res.text || '(No embedded text operators found — PDF may be scanned/image-only or encrypted.)',
        info: `${file.name} (${(file.size / 1024).toFixed(1)} KB) · ${res.streams} streams (${res.decompressed} FlateDecode)`,
        error: '',
      });
    } catch (e) {
      setPdfState({
        text: '',
        info: '',
        error: e instanceof Error ? e.message : 'Failed to parse PDF locally.',
      });
    }
  };

  const handleTextFileUpload = async (file?: File | null) => {
    if (!file) return;
    const text = await file.text();
    setInput(text);
  };

  const computed = useMemo(() => {
    const src = input || '';
    const lines = src.split(/\r?\n/);

    switch (key) {
      case 'word-frequency-ngrams-counter': {
        const stop = new Set(['the','a','an','and','or','to','of','in','is','it','for','on','with','as','by']);
        const words = src.toLowerCase().match(/[a-z0-9']+/g) || [];
        const filtered = mode === 'no-stop' ? words.filter((w) => !stop.has(w)) : words;
        const countN = (n: number) => {
          const map = new Map<string, number>();
          for (let i = 0; i <= filtered.length - n; i++) {
            const gram = filtered.slice(i, i + n).join(' ');
            map.set(gram, (map.get(gram) || 0) + 1);
          }
          return [...map.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
        };
        return {
          text:
            `Total tokens: ${words.length} (filtered: ${filtered.length})\n\n` +
            `Top 1-grams:\n${countN(1).map(([g, c]) => `  ${g}: ${c}`).join('\n')}\n\n` +
            `Top 2-grams:\n${countN(2).map(([g, c]) => `  ${g}: ${c}`).join('\n')}\n\n` +
            `Top 3-grams:\n${countN(3).map(([g, c]) => `  ${g}: ${c}`).join('\n')}`,
        };
      }

      case 'roman-numeral-date-tattoo-converter': {
        const sep = paramA === 'g' ? ' · ' : paramA || ' · ';
        const trimmed = src.trim();
        const dm = trimmed.match(/^(\d{4})[-/](\d{1,2})[-/](\d{1,2})$/);
        if (dm) {
          const y = toRoman(Number(dm[1]));
          const m = toRoman(Number(dm[2]));
          const d = toRoman(Number(dm[3]));
          return { text: `${m}${sep}${d}${sep}${y}\nISO Order: ${y}${sep}${m}${sep}${d}` };
        }
        const n = Number(trimmed);
        if (!Number.isNaN(n) && trimmed !== '') {
          return { text: toRoman(n) };
        }
        return { text: 'Enter YYYY-MM-DD (e.g. 2026-12-21) or an integer 1–3999.' };
      }

      case 'reading-level-syllable-counter': {
        const words = src.match(/[a-zA-Z0-9'-]+/g) || [];
        const sentences = Math.max(1, (src.match(/[.!?]+/g) || []).length);
        const syllables = words.reduce((acc, w) => acc + countSyllables(w), 0);
        const complex = words.filter((w) => countSyllables(w) >= 3).length;
        const wc = Math.max(1, words.length);
        const flesch = 206.835 - 1.015 * (wc / sentences) - 84.6 * (syllables / wc);
        const fkGrade = 0.39 * (wc / sentences) + 11.8 * (syllables / wc) - 15.59;
        const fog = 0.4 * (wc / sentences + 100 * (complex / wc));
        return {
          text:
            `Words: ${words.length}\nSentences: ${sentences}\nSyllables: ${syllables}\nComplex words (3+ syl): ${complex}\n` +
            `Flesch Reading Ease: ${flesch.toFixed(1)}\nFlesch-Kincaid Grade: ${fkGrade.toFixed(1)}\nGunning Fog Index: ${fog.toFixed(1)}`,
        };
      }

      case 'find-replace-regex-batch-editor': {
        try {
          const flags = mode === 'default' ? 'g' : mode;
          const re = new RegExp(paramA, flags.includes('g') ? flags : `${flags}g`);
          const matches = src.match(re)?.length ?? 0;
          return { text: src.replace(re, paramB), meta: `${matches} match(es) replaced` };
        } catch (e) {
          return { text: `Regex error: ${e instanceof Error ? e.message : 'Invalid pattern'}` };
        }
      }

      case 'add-prefix-suffix-line-wrapper': {
        const skipEmpty = mode === 'skip-empty';
        return {
          text: lines
            .map((l) => (skipEmpty && l.trim() === '' ? l : `${paramA}${l}${paramB}`))
            .join('\n'),
        };
      }

      case 'column-text-to-comma-list-converter': {
        const delim = paramB || ', ';
        const quote = mode === 'single' ? "'" : mode === 'double' ? '"' : '';
        const items = lines.map((l) => l.trim()).filter(Boolean);
        return { text: items.map((i) => `${quote}${i}${quote}`).join(delim), meta: `${items.length} items` };
      }

      case 'zalgo-glitch-fancy-unicode-text': {
        const up = ['\u030d','\u030e','\u0304','\u0305','\u033f','\u0311'];
        const down = ['\u0316','\u0317','\u0318','\u0319','\u031c','\u031d'];
        const zalgo = Array.from(src)
          .map((c, idx) => (c === ' ' ? c : c + up[idx % up.length] + down[(idx + 2) % down.length]))
          .join('');
        const fullwidth = Array.from(src)
          .map((c) => {
            const cp = c.charCodeAt(0);
            return cp >= 33 && cp <= 126 ? String.fromCharCode(cp + 0xfee0) : c === ' ' ? '　' : c;
          })
          .join('');
        return { text: `Zalgo:\n${zalgo}\n\nFullwidth Vaporwave:\n${fullwidth}` };
      }

      case 'palindrome-anagram-word-analyzer': {
        const [a = '', b = ''] = lines;
        const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
        const na = norm(a);
        const nb = norm(b);
        const isPalA = na.length > 0 && na === na.split('').reverse().join('');
        const sig = (s: string) => s.split('').sort().join('');
        const isAna = na.length > 0 && nb.length > 0 && sig(na) === sig(nb);
        return {
          text:
            `Line 1 normalized: "${na}" -> Palindrome: ${isPalA ? 'YES' : 'NO'}\n` +
            (b ? `Line 1 vs Line 2 Anagram: ${isAna ? 'YES (exact anagram)' : 'NO'}` : 'Add a second line to test an anagram pair.'),
        };
      }

      case 'lorem-ipsum-structured-placeholder-gen': {
        const count = Math.min(12, Math.max(1, Number(src) || 3));
        const sentences = [
          'Deterministic client-side workflows execute inside local browser memory.',
          'Zero-upload utilities eliminate server latency and protect user data.',
          'Structured templates keep documentation concise and scannable.',
          'Validated outputs export directly to Markdown, CSV, or plain text.',
        ];
        const blocks = Array.from({ length: count }, (_, i) =>
          mode === 'markdown'
            ? `## Section ${i + 1}\n\n${sentences[i % sentences.length]} ${sentences[(i + 1) % sentences.length]}`
            : `${sentences[i % sentences.length]} ${sentences[(i + 1) % sentences.length]}`
        );
        return { text: blocks.join('\n\n') };
      }

      case 'text-to-ascii-art-banner-generator': {
        const upper = src.toUpperCase().slice(0, 24);
        const rows = ['', '', '', '', ''];
        for (const ch of upper) {
          const glyph = ASCII_FONT[ch] || ASCII_FONT[' '];
          for (let r = 0; r < 5; r++) rows[r] += glyph[r] + ' ';
        }
        return { text: rows.join('\n') };
      }

      case 'smart-quotes-punctuation-cleaner': {
        return {
          text: src
            .replace(/[\u201C\u201D]/g, '"')
            .replace(/[\u2018\u2019]/g, "'")
            .replace(/\u2014/g, '--')
            .replace(/\u2013/g, '-')
            .replace(/\u2026/g, '...')
            .replace(/\u00A0/g, ' ')
            .replace(/[ \t]{2,}/g, ' '),
        };
      }

      case 'citation-apa-mla-chicago-generator': {
        const fields: Record<string, string> = {};
        for (const l of lines) {
          const idx = l.indexOf(':');
          if (idx > 0) fields[l.slice(0, idx).trim().toLowerCase()] = l.slice(idx + 1).trim();
        }
        const author = fields.author || 'Unknown Author';
        const year = fields.year || 'n.d.';
        const title = fields.title || 'Untitled Work';
        const pub = fields.publisher || 'Publisher';
        const url = fields.url ? ` ${fields.url}` : '';
        return {
          text:
            `APA 7th:\n${author} (${year}). ${title}. ${pub}.${url}\n\n` +
            `MLA 9th:\n${author}. "${title}." ${pub}, ${year}.${url}\n\n` +
            `Chicago 17th:\n${author}. ${year}. "${title}." ${pub}.${url}`,
        };
      }

      case 'thesis-word-page-count-line-spacing-est': {
        const wc = (src.match(/\S+/g) || []).length;
        const wpp = mode === 'single' ? 500 : mode === '1.5' ? 350 : 275;
        return {
          text:
            `Word count: ${wc}\nDouble-spaced (~275 wpp): ${(wc / 275).toFixed(2)} pages\n` +
            `1.5-spaced (~350 wpp): ${(wc / 350).toFixed(2)} pages\nSingle-spaced (~500 wpp): ${(wc / 500).toFixed(2)} pages\n` +
            `Selected (${mode === 'default' ? 'double' : mode}): ${(wc / wpp).toFixed(2)} pages\n` +
            `Defense speaking estimate (130 wpm): ${(wc / 130).toFixed(1)} min`,
        };
      }

      case 'markdown-lint-broken-link-heading-audit': {
        const issues: string[] = [];
        let prevLevel = 0;
        const seenHeadings = new Set<string>();
        lines.forEach((l, i) => {
          const hm = l.match(/^(#{1,6})\s+(.+)$/);
          if (hm) {
            const lvl = hm[1].length;
            if (prevLevel > 0 && lvl > prevLevel + 1) {
              issues.push(`Line ${i + 1}: Heading level skipped H${prevLevel} -> H${lvl}`);
            }
            const normH = hm[2].trim().toLowerCase();
            if (seenHeadings.has(normH)) issues.push(`Line ${i + 1}: Duplicate heading "${hm[2].trim()}"`);
            seenHeadings.add(normH);
            prevLevel = lvl;
          }
          if (/\[[^\]]*\]\(\s*\)/.test(l)) issues.push(`Line ${i + 1}: Empty Markdown link target []()`);
          if (/(^|\s)https?:\/\/\S+/.test(l) && !/\]\(https?:\/\//.test(l)) {
            issues.push(`Line ${i + 1}: Bare URL (consider [label](url))`);
          }
        });
        return {
          text: issues.length ? issues.join('\n') : 'No heading skips, duplicate headings, or empty links detected.',
          meta: `${issues.length} issue(s)`,
        };
      }

      case 'markdown-to-bbcode-jira-confluence-conv': {
        if (mode === 'jira') {
          return {
            text: src
              .replace(/^###\s+(.+)$/gm, 'h3. $1')
              .replace(/^##\s+(.+)$/gm, 'h2. $1')
              .replace(/^#\s+(.+)$/gm, 'h1. $1')
              .replace(/\*\*(.+?)\*\*/g, '*$1*')
              .replace(/`([^`]+)`/g, '{{$1}}')
              .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '[$1|$2]'),
          };
        }
        return {
          text: src
            .replace(/^#{1,3}\s+(.+)$/gm, '[b][size=150]$1[/size][/b]')
            .replace(/\*\*(.+?)\*\*/g, '[b]$1[/b]')
            .replace(/\*(.+?)\*/g, '[i]$1[/i]')
            .replace(/`([^`]+)`/g, '[code]$1[/code]')
            .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '[url=$2]$1[/url]')
            .replace(/^-\s+(.+)$/gm, '[*]$1'),
        };
      }

      case 'text-column-aligner-pad-justify-table': {
        const delim = src.includes('\t') ? '\t' : src.includes('|') ? '|' : ',';
        const rows = lines
          .map((l) => l.trim())
          .filter(Boolean)
          .map((l) => parseCsvRow(l.replace(/^\||\|$/g, ''), delim));
        const cols = Math.max(0, ...rows.map((r) => r.length));
        const widths = Array.from({ length: cols }, (_, c) =>
          Math.max(3, ...rows.map((r) => (r[c] || '').length))
        );
        const pad = (val: string, w: number) =>
          mode === 'right' ? val.padStart(w, ' ') : val.padEnd(w, ' ');
        const formatted = rows.map(
          (r) => '| ' + widths.map((w, c) => pad(r[c] || '', w)).join(' | ') + ' |'
        );
        if (formatted.length > 1) {
          formatted.splice(1, 0, '| ' + widths.map((w) => '-'.repeat(w)).join(' | ') + ' |');
        }
        return { text: formatted.join('\n') };
      }

      case 'emoji-unicode-shortcode-picker-search': {
        const q = src.trim().toLowerCase();
        const matches = EMOJI_CATALOG.filter(
          (e) => !q || e.name.toLowerCase().includes(q) || e.code.includes(q) || e.cp.toLowerCase().includes(q)
        );
        return {
          text: matches.map((e) => `${e.char}  ${e.name}  ${e.code}  ${e.cp}`).join('\n'),
          matches,
        };
      }

      case 'title-case-ap-chicago-mla-capitalizer': {
        const minor = new Set(['a','an','the','and','but','for','nor','or','so','yet','at','by','for','in','of','on','to','up','as']);
        const words = src.split(/\s+/).filter(Boolean);
        const out = words.map((w, i) => {
          const low = w.toLowerCase();
          if (i === 0 || i === words.length - 1) return low.charAt(0).toUpperCase() + low.slice(1);
          if (mode === 'AP' && low.length >= 4) return low.charAt(0).toUpperCase() + low.slice(1);
          return minor.has(low) ? low : low.charAt(0).toUpperCase() + low.slice(1);
        });
        return { text: out.join(' ') };
      }

      case 'word-character-limit-social-counter': {
        const chars = src.length;
        const words = (src.match(/\S+/g) || []).length;
        const bytes = new TextEncoder().encode(src).length;
        const limits = [
          ['Meta Title', 60],
          ['Meta Description', 155],
          ['SMS Segment', 160],
          ['X / Twitter', 280],
          ['Instagram Caption', 2200],
          ['LinkedIn Post', 3000],
        ] as const;
        return {
          text:
            `Characters: ${chars} | Words: ${words} | UTF-8 Bytes: ${bytes}\n\n` +
            limits.map(([name, max]) => `${name} (${chars}/${max}): ${chars <= max ? 'OK' : `OVER by ${chars - max}`}`).join('\n'),
        };
      }

      case 'markdown-flashcard-quiz-study-runner': {
        const blocks = src.split(/\n\s*\n/).filter(Boolean);
        const cards = blocks
          .map((b) => {
            const qm = b.match(/Q:\s*([\s\S]*?)\nA:\s*([\s\S]*)/i);
            if (qm) return { q: qm[1].trim(), a: qm[2].trim() };
            const parts = b.split('::');
            if (parts.length >= 2) return { q: parts[0].trim(), a: parts.slice(1).join('::').trim() };
            return null;
          })
          .filter((x): x is { q: string; a: string } => Boolean(x));
        return { cards, text: `${cards.length} flashcard(s) parsed.` };
      }

      case 'csv-to-latex-ascii-org-table-conv': {
        const rows = lines.map((l) => l.trim()).filter(Boolean).map((l) => parseCsvRow(l, ','));
        if (rows.length === 0) return { text: '' };
        const cols = rows[0].length;
        if (mode === 'org') {
          const body = rows.map((r) => `| ${r.join(' | ')} |`);
          if (body.length > 1) body.splice(1, 0, '|' + Array(cols).fill('---').join('+') + '|');
          return { text: body.join('\n') };
        }
        if (mode === 'wiki') {
          return {
            text:
              '{| class="wikitable"\n' +
              rows.map((r, idx) => (idx === 0 ? `! ${r.join(' !! ')}` : `|-\n| ${r.join(' || ')}`)).join('\n') +
              '\n|}',
          };
        }
        return {
          text:
            `\\begin{tabular}{${'l'.repeat(cols)}}\n\\hline\n` +
            rows.map((r, idx) => `${r.join(' & ')} \\\\${idx === 0 ? ' \\hline' : ''}`).join('\n') +
            '\n\\hline\n\\end{tabular}',
        };
      }

      case 'local-text-summarizer-extractive-tfidf': {
        const k = Math.min(10, Math.max(1, Number(paramA) || 2));
        const sents = src.match(/[^.!?]+[.!?]+/g) || (src.trim() ? [src.trim()] : []);
        const df = new Map<string, number>();
        const sentTokens = sents.map((s) => {
          const toks = s.toLowerCase().match(/[a-z0-9]{3,}/g) || [];
          for (const t of new Set(toks)) df.set(t, (df.get(t) || 0) + 1);
          return toks;
        });
        const N = Math.max(1, sents.length);
        const scored = sents.map((s, idx) => {
          const toks = sentTokens[idx];
          const score = toks.reduce((sum, t) => sum + Math.log((N + 1) / ((df.get(t) || 1) + 0.5)), 0) / Math.max(1, Math.sqrt(toks.length));
          return { idx, s: s.trim(), score };
        });
        const top = [...scored].sort((a, b) => b.score - a.score).slice(0, k).sort((a, b) => a.idx - b.idx);
        const summary = top.map((t) => t.s).join(' ');
        const ratio = src.length ? ((summary.length / src.length) * 100).toFixed(0) : '0';
        return { text: `${summary}\n\n[Summary length: ${summary.length}/${src.length} chars (${ratio}%)]` };
      }

      case 'client-side-sentiment-emotion-tone-analyzer': {
        const pos = new Set(['fast','good','great','reliable','helpful','love','clean','instant','private','win','clear','best','happy']);
        const neg = new Set(['slow','bad','error','errors','fail','failed','frustrating','broken','bug','hard','hate','worse','risk']);
        const negators = new Set(['not','never','no','hardly','without']);
        const words = src.toLowerCase().match(/[a-z']+/g) || [];
        let score = 0;
        const hits: string[] = [];
        words.forEach((w, i) => {
          const flipped = i > 0 && negators.has(words[i - 1]);
          if (pos.has(w)) {
            score += flipped ? -1 : 1;
            hits.push(`${flipped ? `${words[i - 1]} ` : ''}${w} (${flipped ? '-1' : '+1'})`);
          } else if (neg.has(w)) {
            score += flipped ? 1 : -1;
            hits.push(`${flipped ? `${words[i - 1]} ` : ''}${w} (${flipped ? '+1' : '-1'})`);
          }
        });
        const label = score > 0 ? 'Positive / Constructive' : score < 0 ? 'Negative / Cautionary' : 'Neutral / Balanced';
        return {
          text: `Tone: ${label} (Net Score: ${score >= 0 ? `+${score}` : score})\nMatched Lexicon Signals:\n${hits.length ? hits.join(', ') : 'None'}`,
        };
      }

      case 'in-browser-markdown-to-slides-presenter':
      case 'markdown-slidev-marp-deck-splitter': {
        const rawSlides = src
          .split(/\n---\n/)
          .map((s) => s.trim())
          .filter((s) => s && !/^theme:\s*/m.test(s));
        const slides = rawSlides.map((s) => {
          const noteMatch = s.match(/(?:^|\n)(?:Note:\s*(.+)|<!--\s*speaker:\s*([\s\S]*?)-->)/i);
          const note = noteMatch ? (noteMatch[1] || noteMatch[2] || '').trim() : '';
          const body = s.replace(/(?:^|\n)(?:Note:\s*.+|<!--\s*speaker:\s*[\s\S]*?-->)/gi, '').trim();
          return { body, note };
        });
        return { slides, text: `${slides.length} slide(s) ready.` };
      }

      case 'markdown-mindmap-tree-visualizer': {
        const nodes = lines
          .map((l) => {
            const hm = l.match(/^(#{1,4})\s+(.+)$/);
            if (hm) return { depth: hm[1].length - 1, label: hm[2].trim() };
            const bm = l.match(/^(\s*)[-*]\s+(.+)$/);
            if (bm) return { depth: Math.floor(bm[1].length / 2) + 1, label: bm[2].trim() };
            return null;
          })
          .filter((x): x is { depth: number; label: string } => Boolean(x));
        const h = Math.max(140, nodes.length * 36 + 30);
        const svg =
          `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="${h}" viewBox="0 0 640 ${h}">` +
          `<rect width="640" height="${h}" fill="#0f1117" rx="10"/>` +
          nodes
            .map((n, i) => {
              const x = 24 + n.depth * 44;
              const y = 24 + i * 36;
              const fill = n.depth === 0 ? '#e11d48' : n.depth === 1 ? '#1e293b' : '#18181b';
              return (
                (i > 0 ? `<line x1="${x - 16}" y1="${y + 12}" x2="${x}" y2="${y + 12}" stroke="#475569" stroke-width="1.5"/>` : '') +
                `<rect x="${x}" y="${y}" width="220" height="24" rx="6" fill="${fill}" stroke="#334155"/>` +
                `<text x="${x + 10}" y="${y + 16}" fill="#f8fafc" font-size="12" font-family="sans-serif">${escXml(n.label.slice(0, 30))}</text>`
              );
            })
            .join('') +
          `</svg>`;
        return { svg, text: `${nodes.length} tree node(s) rendered.` };
      }

      case 'markdown-gantt-timeline-chart-generator': {
        const tasks = lines
          .map((l) => l.split('|').map((p) => p.trim()))
          .filter((p) => p.length >= 3);
        const h = Math.max(140, tasks.length * 42 + 40);
        const svg =
          `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="${h}" viewBox="0 0 640 ${h}">` +
          `<rect width="640" height="${h}" fill="#0f1117" rx="10"/>` +
          tasks
            .map((t, i) => {
              const days = parseInt(t[2], 10) || 4;
              const barX = 190 + i * 55;
              const barW = Math.min(360, Math.max(40, days * 22));
              const y = 24 + i * 40;
              return (
                `<text x="16" y="${y + 17}" fill="#e2e8f0" font-size="12" font-family="sans-serif">${escXml(t[0].slice(0, 22))}</text>` +
                `<rect x="${barX}" y="${y}" width="${barW}" height="24" rx="5" fill="#e11d48"/>` +
                `<text x="${barX + 8}" y="${y + 16}" fill="#ffffff" font-size="11" font-family="monospace">${escXml(t[1])} (${escXml(t[2])})</text>`
              );
            })
            .join('') +
          `</svg>`;
        return { svg, text: `${tasks.length} Gantt task(s) rendered.` };
      }

      case 'markdown-badge-shields-url-builder': {
        const label = paramA || 'status';
        const msg = paramB || 'passing';
        const color = /^#[0-9a-f]{3,6}$/i.test(input.trim()) ? input.trim() : '#10b981';
        const lw = Math.max(48, label.length * 8 + 16);
        const mw = Math.max(54, msg.length * 8 + 16);
        const totalW = lw + mw;
        const svg =
          `<svg xmlns="http://www.w3.org/2000/svg" width="${totalW}" height="24" viewBox="0 0 ${totalW} 24">` +
          `<rect width="${lw}" height="24" fill="#334155" rx="4"/>` +
          `<rect x="${lw}" width="${mw}" height="24" fill="${escXml(color)}" rx="4"/>` +
          `<text x="${lw / 2}" y="16" fill="#fff" font-size="11" text-anchor="middle" font-family="sans-serif">${escXml(label)}</text>` +
          `<text x="${lw + mw / 2}" y="16" fill="#fff" font-size="11" text-anchor="middle" font-family="sans-serif">${escXml(msg)}</text>` +
          `</svg>`;
        return { svg, text: `![${label}: ${msg}](data:image/svg+xml;utf8,${encodeURIComponent(svg)})` };
      }

      case 'markdown-mermaid-sequence-gantt-editor': {
        const msgs = lines
          .map((l) => l.match(/^\s*([A-Za-z0-9_]+)\s*(-->>|->>|-->|->)\s*([A-Za-z0-9_]+)\s*:\s*(.+)$/))
          .filter((m): m is RegExpMatchArray => Boolean(m));
        const actors = [...new Set(msgs.flatMap((m) => [m[1], m[3]]))];
        const w = Math.max(520, actors.length * 160);
        const h = Math.max(180, msgs.length * 46 + 90);
        const pos = new Map(actors.map((a, i) => [a, 80 + i * 160]));
        const svg =
          `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">` +
          `<rect width="${w}" height="${h}" fill="#0f1117" rx="10"/>` +
          actors
            .map((a) => {
              const x = pos.get(a)!;
              return (
                `<rect x="${x - 48}" y="14" width="96" height="26" rx="6" fill="#1e293b" stroke="#e11d48"/>` +
                `<text x="${x}" y="31" fill="#f8fafc" font-size="12" text-anchor="middle" font-family="sans-serif">${escXml(a)}</text>` +
                `<line x1="${x}" y1="40" x2="${x}" y2="${h - 14}" stroke="#334155" stroke-dasharray="4 4"/>`
              );
            })
            .join('') +
          msgs
            .map((m, idx) => {
              const x1 = pos.get(m[1])!;
              const x2 = pos.get(m[3])!;
              const y = 74 + idx * 44;
              const dashed = m[2].startsWith('--');
              return (
                `<line x1="${x1}" y1="${y}" x2="${x2}" y2="${y}" stroke="#38bdf8" stroke-width="1.8" ${dashed ? 'stroke-dasharray="5 3"' : ''}/>` +
                `<text x="${(x1 + x2) / 2}" y="${y - 6}" fill="#e2e8f0" font-size="11" text-anchor="middle" font-family="sans-serif">${escXml(m[4])}</text>`
              );
            })
            .join('') +
          `</svg>`;
        return { svg, text: `${actors.length} actor(s), ${msgs.length} message(s) rendered.` };
      }

      case 'markdown-footnote-citation-formatter': {
        let idx = 1;
        const notes: string[] = [];
        const body = src.replace(/\(\(([^)]+)\)\)/g, (_, note) => {
          const id = idx++;
          notes.push(`[^${id}]: ${note.trim()}`);
          return `[^${id}]`;
        });
        return { text: notes.length ? `${body}\n\n${notes.join('\n')}` : src };
      }

      case 'text-paragraph-shuffle-line-randomizer': {
        const units = mode === 'paragraphs' ? src.split(/\n\s*\n/).filter(Boolean) : lines.filter(Boolean);
        const arr = [...units];
        for (let i = arr.length - 1; i > 0; i--) {
          const r = new Uint32Array(1);
          crypto.getRandomValues(r);
          const j = r[0] % (i + 1);
          [arr[i], arr[j]] = [arr[j], arr[i]];
        }
        void shuffleSeed;
        return { text: arr.join(mode === 'paragraphs' ? '\n\n' : '\n') };
      }

      case 'social-media-carousel-slide-splitter-plan': {
        const maxChars = Math.min(400, Math.max(60, Number(paramA) || 140));
        const words = src.split(/\s+/).filter(Boolean);
        const slides: string[] = [];
        let cur = '';
        for (const w of words) {
          if ((cur + ' ' + w).trim().length > maxChars && cur) {
            slides.push(cur.trim());
            cur = w;
          } else {
            cur = (cur + ' ' + w).trim();
          }
        }
        if (cur) slides.push(cur.trim());
        return {
          text: slides.map((s, i) => `[Slide ${i + 1}/${slides.length}]\n${s}`).join('\n\n'),
        };
      }

      case 'russian-cyrillic-transliteration-gost-icao':
        return { text: transliterateCyrillic(src, mode === 'gost' ? 'gost' : 'icao') };
      case 'japanese-hiragana-katakana-romaji-conv':
        return {
          text: transliterateJapanese(
            src,
            mode === 'katakana' ? 'katakana' : mode === 'hiragana' ? 'hiragana' : 'romaji'
          ),
        };
      case 'korean-hangul-romanization-jamo-splitter': {
        const res = analyzeKoreanHangul(src);
        return { text: `Romanized:\n${res.roman}\n\nJamo Decomposition:\n${res.jamoBreakdown.join('\n')}` };
      }
      case 'arabic-transliteration-buckwalter-conv':
        return { text: transliterateArabicBuckwalter(src, mode === 'reverse') };
      case 'hindi-devanagari-iast-itrans-translit':
        return { text: transliterateHindiDevanagari(src, mode === 'itrans' ? 'itrans' : 'iast') };

      case 'markdown-table-csv-tsv-align-transpose': {
        const rows = lines
          .map((l) => l.trim())
          .filter((l) => l && !/^\|[\s:-]+\|$/.test(l))
          .map((l) => l.replace(/^\||\|$/g, '').split('|').map((c) => c.trim()));
        if (rows.length === 0) return { text: '' };
        const cols = Math.max(...rows.map((r) => r.length));
        const trans = Array.from({ length: cols }, (_, c) => rows.map((r) => r[c] || ''));
        if (mode === 'csv') return { text: rows.map((r) => r.join(',')).join('\n') };
        const header = `| ${trans[0].join(' | ')} |`;
        const sep = `| ${trans[0].map(() => '---').join(' | ')} |`;
        const body = trans.slice(1).map((r) => `| ${r.join(' | ')} |`);
        return { text: [header, sep, ...body].join('\n') };
      }

      case 'unicode-zalgo-combining-mark-stripper': {
        const marks = (src.match(/\p{M}/gu) || []).length;
        const clean = src.normalize('NFD').replace(/\p{M}/gu, '').normalize('NFC');
        return { text: `Cleaned Text:\n${clean}\n\nCombining Marks Stripped: ${marks}` };
      }

      case 'markdown-callouts-admonition-converter': {
        if (mode === 'docusaurus') {
          return {
            text: src.replace(/>\s*\[!(NOTE|TIP|WARNING|INFO)\]\s*\n((?:>.*\n?)*)/gi, (_, t, body) => {
              const inner = body.replace(/^>\s?/gm, '').trim();
              return `:::${t.toLowerCase()}\n${inner}\n:::\n`;
            }),
          };
        }
        return { text: src.replace(/:::(note|tip|warning|info)\n([\s\S]*?)\n:::/gi, (_, t, body) => `> [!${t.toUpperCase()}]\n> ${body.trim().replace(/\n/g, '\n> ')}`) };
      }

      case 'unicode-bidi-rtl-arabic-hebrew-inspector': {
        const bidiRe = /[\u200E\u200F\u202A-\u202E\u2066-\u2069]/g;
        const found = [...src.matchAll(bidiRe)].map(
          (m) => `Index ${m.index}: U+${m[0].charCodeAt(0).toString(16).toUpperCase().padStart(4, '0')}`
        );
        return {
          text:
            `Bidi Control Characters Found (${found.length}):\n${found.join('\n') || 'None'}\n\n` +
            `Sanitized (Bidi Controls Stripped):\n${src.replace(bidiRe, '')}`,
        };
      }

      case 'markdown-toc-anchor-slug-github-gitlab': {
        const seen = new Map<string, number>();
        const toc: string[] = [];
        for (const l of lines) {
          const hm = l.match(/^(#{1,6})\s+(.+)$/);
          if (!hm) continue;
          const title = hm[2].trim();
          const base = title.toLowerCase().replace(/[^\w\s-]/g, '').trim().replace(/\s+/g, '-');
          const count = seen.get(base) || 0;
          seen.set(base, count + 1);
          const slug = count === 0 ? base : `${base}-${count}`;
          toc.push(`${'  '.repeat(hm[1].length - 1)}- [${title}](#${slug})`);
        }
        return { text: toc.join('\n') };
      }

      case 'markdown-github-wiki-link-obsidian-conv': {
        if (mode === 'to-wiki') {
          return { text: src.replace(/\[([^\]]+)\]\(([^)]+?)(?:\.md)?\)/g, '[[$2|$1]]') };
        }
        return {
          text: src.replace(/\[\[([^\]|]+)(?:\|([^\]]+))?\]\]/g, (_, target, alias) => {
            const slug = target.trim().toLowerCase().replace(/\s+/g, '-') + '.md';
            return `[${(alias || target).trim()}](${slug})`;
          }),
        };
      }

      case 'markdown-github-task-list-progress-calc': {
        const done = (src.match(/^[-*]\s+\[[xX]\]/gm) || []).length;
        const todo = (src.match(/^[-*]\s+\[\s\]/gm) || []).length;
        const total = done + todo;
        const pct = total ? Math.round((done / total) * 100) : 0;
        const filled = Math.round(pct / 10);
        return {
          text: `Completed: ${done}/${total} (${pct}%)\nProgress: [${'#'.repeat(filled)}${'-'.repeat(10 - filled)}] ${pct}%`,
        };
      }

      case 'markdown-academic-bibtex-apa-ieee-cite': {
        const get = (f: string) =>
          (src.match(new RegExp(`${f}\\s*=\\s*[{\"]([^}\"]+)[}\"]`, 'i'))?.[1] || '').trim();
        const author = get('author') || 'Author';
        const year = get('year') || 'n.d.';
        const title = get('title') || 'Untitled';
        const journal = get('journal') || get('booktitle') || 'Journal';
        const pages = get('pages') ? `, pp. ${get('pages').replace('--', '–')}` : '';
        return {
          text:
            `APA 7th:\n${author} (${year}). ${title}. *${journal}*${pages}.\n\n` +
            `IEEE:\n[1] ${author}, "${title}," *${journal}*${pages}, ${year}.\n\n` +
            `Markdown Ref:\n- **${author}** (${year}). *${title}*. ${journal}.`,
        };
      }

      default:
        return { text: src };
    }
  }, [input, key, mode, paramA, paramB, shuffleSeed]);

  const handleSplitLines = () => {
    const size = Math.max(1, Number(paramA) || 3);
    const lines = input.split(/\r?\n/);
    const chunks: { index: number; lines: number; text: string }[] = [];
    for (let i = 0; i < lines.length; i += size) {
      const slice = lines.slice(i, i + size);
      chunks.push({ index: chunks.length + 1, lines: slice.length, text: slice.join('\n') });
    }
    setSplitChunks(chunks);
  };

  const slides = computed.slides || [];
  const cards = computed.cards || [];
  const activeSlide = slides[Math.min(slideIdx, Math.max(0, slides.length - 1))];
  const activeCard = cards[Math.min(cardIdx, Math.max(0, cards.length - 1))];

  const caveat =
    key === 'pdf-text-extractor-reader'
      ? 'Runs 100% locally in browser memory. Extracts embedded text streams (including FlateDecode). Scanned/image-only or encrypted PDFs require OCR or desktop decryption.'
      : key === 'local-text-summarizer-extractive-tfidf' || key === 'client-side-sentiment-emotion-tone-analyzer'
        ? 'Deterministic rule & lexicon/TF-IDF engine (non-LLM). Ranks existing sentences or lexicon hits without generative paraphrasing.'
        : key === 'markdown-mermaid-sequence-gantt-editor'
          ? 'Deterministic SVG renderer for sequenceDiagram (->, ->>, -->>) and stateDiagram (-->) syntax.'
          : null;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#0d1016] px-4 py-2.5 text-xs text-slate-300">
        <span>100% Client-Side Text &amp; Writing Studio · Zero Server Uploads</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleLoadSample}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-500/40 bg-rose-500/15 px-3 py-1 font-medium text-rose-200 hover:bg-rose-500/25"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Load Sample
          </button>
          <button
            type="button"
            onClick={() => {
              setInput('');
              setSplitChunks([]);
              setPdfState({ text: '', info: '', error: '' });
            }}
            className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-slate-300 hover:bg-white/10"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Clear
          </button>
        </div>
      </div>

      {caveat && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
          <span>{caveat}</span>
        </div>
      )}

      {key === 'pdf-text-extractor-reader' ? (
        <div className="space-y-3">
          <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-white/20 bg-[#0b0d13] p-5 text-sm text-slate-300 hover:border-rose-500/50">
            <FileUp className="h-4 w-4 text-rose-400" />
            <span>Select a local PDF file (or click Load Sample above)</span>
            <input
              type="file"
              accept=".pdf,application/pdf"
              className="hidden"
              onChange={(e) => handlePdfUpload(e.target.files?.[0])}
            />
          </label>
          {pdfState.info && <div className="text-xs text-emerald-300">{pdfState.info}</div>}
          {pdfState.error && <div className="text-xs text-rose-400">{pdfState.error}</div>}
          {pdfState.text && (
            <div className="space-y-2">
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => handleCopy(pdfState.text)}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
                >
                  {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                  Copy Text
                </button>
                <button
                  type="button"
                  onClick={() => downloadBlob(pdfState.text, 'extracted-pdf-text.txt')}
                  className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-3 py-1 text-xs text-slate-200"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download .txt
                </button>
              </div>
              <pre className="max-h-80 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#090b10] p-4 font-mono text-xs text-slate-200">
                {pdfState.text}
              </pre>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="space-y-3">
            {key === 'text-file-splitter-by-lines' && (
              <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-dashed border-white/20 bg-[#0b0d13] px-3 py-2 text-xs text-slate-300 hover:border-rose-500/40">
                <FileUp className="h-3.5 w-3.5 text-rose-400" />
                <span>Upload .txt / .csv / .md file</span>
                <input
                  type="file"
                  accept=".txt,.csv,.md,.log"
                  className="hidden"
                  onChange={(e) => handleTextFileUpload(e.target.files?.[0])}
                />
              </label>
            )}

            <div className="flex flex-wrap gap-2">
              {(key === 'find-replace-regex-batch-editor' ||
                key === 'add-prefix-suffix-line-wrapper' ||
                key === 'text-file-splitter-by-lines' ||
                key === 'local-text-summarizer-extractive-tfidf' ||
                key === 'social-media-carousel-slide-splitter-plan' ||
                key === 'markdown-badge-shields-url-builder') && (
                <input
                  type="text"
                  value={paramA}
                  onChange={(e) => setParamA(e.target.value)}
                  placeholder={key === 'text-file-splitter-by-lines' ? 'Lines per chunk' : 'Parameter 1'}
                  className="min-w-[140px] flex-1 rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                />
              )}
              {(key === 'find-replace-regex-batch-editor' ||
                key === 'add-prefix-suffix-line-wrapper' ||
                key === 'column-text-to-comma-list-converter' ||
                key === 'markdown-badge-shields-url-builder') && (
                <input
                  type="text"
                  value={paramB}
                  onChange={(e) => setParamB(e.target.value)}
                  placeholder="Parameter 2"
                  className="min-w-[140px] flex-1 rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                />
              )}
              {key === 'title-case-ap-chicago-mla-capitalizer' && (
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                >
                  <option value="AP">AP Style</option>
                  <option value="Chicago">Chicago Style</option>
                  <option value="MLA">MLA Style</option>
                </select>
              )}
              {key === 'csv-to-latex-ascii-org-table-conv' && (
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                >
                  <option value="latex">LaTeX tabular</option>
                  <option value="org">Org-mode Table</option>
                  <option value="wiki">MediaWiki Table</option>
                </select>
              )}
              {key === 'russian-cyrillic-transliteration-gost-icao' && (
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                >
                  <option value="icao">ICAO Doc 9303</option>
                  <option value="gost">GOST 7.79 System B</option>
                </select>
              )}
              {key === 'japanese-hiragana-katakana-romaji-conv' && (
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                >
                  <option value="romaji">To Romaji</option>
                  <option value="katakana">To Katakana</option>
                  <option value="hiragana">To Hiragana</option>
                </select>
              )}
              {key === 'hindi-devanagari-iast-itrans-translit' && (
                <select
                  value={mode}
                  onChange={(e) => setMode(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#0b0d13] px-3 py-1.5 text-xs text-slate-100"
                >
                  <option value="iast">IAST</option>
                  <option value="itrans">ITRANS</option>
                </select>
              )}
              {key === 'text-paragraph-shuffle-line-randomizer' && (
                <button
                  type="button"
                  onClick={() => setShuffleSeed((s) => s + 1)}
                  className="inline-flex items-center gap-1 rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                >
                  <Shuffle className="h-3.5 w-3.5" />
                  Reshuffle
                </button>
              )}
              {key === 'text-file-splitter-by-lines' && (
                <button
                  type="button"
                  onClick={handleSplitLines}
                  className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-rose-500"
                >
                  Split into Chunks
                </button>
              )}
            </div>

            <textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              rows={10}
              placeholder="Paste or type your text here..."
              className="w-full rounded-xl border border-white/10 bg-[#090b10] p-3 font-mono text-xs text-slate-100 focus:border-rose-500/50 focus:outline-none"
            />
          </div>

          <div className="space-y-3">
            {key === 'text-file-splitter-by-lines' ? (
              <div className="space-y-2">
                {splitChunks.length === 0 ? (
                  <div className="rounded-xl border border-white/10 bg-[#090b10] p-4 text-xs text-slate-400">
                    Click &ldquo;Split into Chunks&rdquo; to slice lines into downloadable `.txt` parts.
                  </div>
                ) : (
                  splitChunks.map((c) => (
                    <div key={c.index} className="rounded-xl border border-white/10 bg-[#090b10] p-3">
                      <div className="mb-1.5 flex items-center justify-between text-xs text-slate-300">
                        <span>Chunk #{c.index} ({c.lines} lines)</span>
                        <button
                          type="button"
                          onClick={() => downloadBlob(c.text, `chunk-${c.index}.txt`)}
                          className="inline-flex items-center gap-1 rounded border border-white/10 px-2 py-0.5 text-xs hover:bg-white/10"
                        >
                          <Download className="h-3 w-3" />
                          Download
                        </button>
                      </div>
                      <pre className="max-h-24 overflow-auto font-mono text-[11px] text-slate-300">{c.text}</pre>
                    </div>
                  ))
                )}
              </div>
            ) : key === 'markdown-flashcard-quiz-study-runner' && activeCard ? (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#090b10] p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Card {cardIdx + 1} / {cards.length}</span>
                  <span>Mastered: {knownCount}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setFlipped((f) => !f)}
                  className="min-h-[140px] w-full rounded-xl border border-white/10 bg-[#121620] p-5 text-left transition hover:border-rose-500/40"
                >
                  <div className="mb-2 text-[10px] uppercase tracking-wider text-rose-400">
                    {flipped ? 'Answer (click to flip)' : 'Question (click to reveal)'}
                  </div>
                  <div className="text-sm text-slate-100">{flipped ? activeCard.a : activeCard.q}</div>
                </button>
                <div className="flex justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % cards.length);
                    }}
                    className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-200 hover:bg-white/10"
                  >
                    Next Card
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setKnownCount((k) => k + 1);
                      setFlipped(false);
                      setCardIdx((i) => (i + 1) % cards.length);
                    }}
                    className="rounded-lg bg-emerald-600/80 px-3 py-1.5 text-xs font-medium text-white hover:bg-emerald-500"
                  >
                    Got It
                  </button>
                </div>
              </div>
            ) : (key === 'in-browser-markdown-to-slides-presenter' || key === 'markdown-slidev-marp-deck-splitter') && activeSlide ? (
              <div className="space-y-3 rounded-xl border border-white/10 bg-[#090b10] p-5">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span>Slide {slideIdx + 1} / {slides.length}</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => Math.max(0, i - 1))}
                      className="rounded border border-white/10 p-1 hover:bg-white/10"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSlideIdx((i) => Math.min(slides.length - 1, i + 1))}
                      className="rounded border border-white/10 p-1 hover:bg-white/10"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
                <pre className="min-h-[150px] whitespace-pre-wrap rounded-xl border border-white/10 bg-[#121620] p-4 font-sans text-sm text-slate-100">
                  {activeSlide.body}
                </pre>
                {activeSlide.note && (
                  <div className="rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-xs text-slate-300">
                    Speaker Note: {activeSlide.note}
                  </div>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400">{computed.meta || 'Live Local Output'}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => handleCopy(computed.svg || computed.text || '')}
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/10"
                    >
                      {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
                      Copy
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBlob(
                          computed.svg || computed.text || '',
                          `${key}.${computed.svg ? 'svg' : 'txt'}`,
                          computed.svg ? 'image/svg+xml' : 'text/plain;charset=utf-8'
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-200 hover:bg-white/10"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {computed.svg ? '.svg' : '.txt'}
                    </button>
                  </div>
                </div>
                {computed.svg && (
                  <div
                    className="overflow-auto rounded-xl border border-white/10 bg-[#090b10] p-3"
                    dangerouslySetInnerHTML={{ __html: computed.svg }}
                  />
                )}
                <pre className="max-h-72 overflow-auto whitespace-pre-wrap rounded-xl border border-white/10 bg-[#090b10] p-3.5 font-mono text-xs text-slate-200">
                  {computed.text}
                </pre>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
