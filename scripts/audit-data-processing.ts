import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';

const toolsDir = path.resolve('src/tools');
const engineFiles = fs.readdirSync(toolsDir).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'));

const networkFindings: Record<string, string[]> = {};
for (const file of engineFiles) {
  const content = fs.readFileSync(path.join(toolsDir, file), 'utf8');
  const matches: string[] = [];
  if (/\bfetch\s*\(/.test(content)) matches.push('fetch()');
  if (/XMLHttpRequest/.test(content)) matches.push('XMLHttpRequest');
  if (/new\s+WebSocket/.test(content)) matches.push('WebSocket');
  if (/new\s+EventSource/.test(content)) matches.push('EventSource');
  if (/sendBeacon/.test(content)) matches.push('sendBeacon');
  if (/https?:\/\/(?!tools\.arnzo\.com|arnzo\.com|pdf\.arnzo\.com|schema\.org|www\.w3\.org)/.test(content)) {
    matches.push('external-url');
  }
  if (matches.length > 0) {
    networkFindings[file] = matches;
  }
}

const classCounts: Record<string, number> = {
  LOCAL_ONLY: 0,
  CLIENT_WITH_NETWORK: 0,
  SERVER_SIDE: 0,
  THIRD_PARTY_API: 0,
  HYBRID: 0,
  UNKNOWN: 0,
};

const exceptions: Array<{ id: string; name: string; engine: string; classification: string; reason: string }> = [];

for (const tool of PUBLISHED_TOOLS) {
  // Check if TTS engine downloads voice models from external CDN/HuggingFace/Piper
  if (tool.engine === 'tts-suite') {
    classCounts.CLIENT_WITH_NETWORK++;
    exceptions.push({
      id: tool.id,
      name: tool.name,
      engine: tool.engine,
      classification: 'CLIENT_WITH_NETWORK',
      reason: 'Local neural TTS executes in-browser via ONNX/WASM but fetches voice model weights over HTTPS.',
    });
  } else if (tool.processingMode === 'client-side') {
    classCounts.LOCAL_ONLY++;
  } else if (tool.processingMode === 'client-side-network') {
    classCounts.CLIENT_WITH_NETWORK++;
  } else if (tool.processingMode === 'server-side') {
    classCounts.SERVER_SIDE++;
  } else if (tool.processingMode === 'third-party-api') {
    classCounts.THIRD_PARTY_API++;
  } else if (tool.processingMode === 'mixed') {
    classCounts.HYBRID++;
  } else {
    classCounts.UNKNOWN++;
  }
}

const total = PUBLISHED_TOOLS.length;
const percentages = Object.fromEntries(
  Object.entries(classCounts).map(([k, v]) => [k, Number(((v / total) * 100).toFixed(2))]),
);

const report = {
  generatedAt: new Date().toISOString(),
  totalPublishedTools: total,
  classCounts,
  percentages,
  engineNetworkScanFindings: networkFindings,
  exceptions,
  notes: [
    'Counts reflect tool-count distribution across PUBLISHED_TOOLS, not user traffic or session percentages.',
    'Google Fonts (fonts.googleapis.com / fonts.gstatic.com) and optional Cloudflare Web Analytics (if configured) occur at the shell level.',
  ],
};

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/data-processing-audit.json', JSON.stringify(report, null, 2), 'utf8');

const md = `# Data Processing & Privacy Audit Report

- **Generated:** ${report.generatedAt}
- **Total Published Tools Audited:** ${total}

## Classification by Tool Count

| Class | Tool Count | % of Catalogue |
|---|---:|---:|
${Object.entries(classCounts)
  .map(([k, v]) => `| ${k} | ${v} | ${percentages[k]}% |`)
  .join('\n')}

## Engine Network Scan Findings (\`src/tools/*\`)
${Object.keys(networkFindings).length === 0 ? '- None detected.' : Object.entries(networkFindings).map(([f, m]) => `- \`${f}\`: ${m.join(', ')}`).join('\n')}

## Exceptions
${exceptions.length === 0 ? '- None.' : exceptions.map((e) => `- **${e.name}** (\`${e.id}\`, engine \`${e.engine}\`): \`${e.classification}\` — ${e.reason}`).join('\n')}

## Important Distinction
Tool-count percentages describe static catalogue capabilities, not user traffic, API volume, or session distribution.
`;

fs.writeFileSync('reports/data-processing-audit.md', md, 'utf8');
console.log(JSON.stringify({ total, classCounts, percentages, networkFiles: Object.keys(networkFindings) }, null, 2));
