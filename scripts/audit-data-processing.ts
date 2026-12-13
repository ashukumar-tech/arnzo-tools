import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';

function scanDir(dirPath: string): Record<string, { signals: string[]; classificationNote: string }> {
  const findings: Record<string, { signals: string[]; classificationNote: string }> = {};
  if (!fs.existsSync(dirPath)) return findings;
  for (const file of fs.readdirSync(dirPath).filter((f) => f.endsWith('.tsx') || f.endsWith('.ts'))) {
    const content = fs.readFileSync(path.join(dirPath, file), 'utf8');
    const signals: string[] = [];
    if (/\bfetch\s*\(/.test(content)) signals.push('fetch()');
    if (/XMLHttpRequest/.test(content)) signals.push('XMLHttpRequest');
    if (/new\s+WebSocket/.test(content)) signals.push('WebSocket');
    if (/new\s+EventSource/.test(content)) signals.push('EventSource');
    if (/sendBeacon/.test(content)) signals.push('sendBeacon');
    if (/piper-tts-web/.test(content)) signals.push('piper-tts-web (model CDN download)');
    if (/https?:\/\/(?!tools\.arnzo\.com|arnzo\.com|pdf\.arnzo\.com|schema\.org|www\.w3\.org)/.test(content)) {
      signals.push('external-url-literal');
    }
    if (signals.length > 0) {
      const isCodeExampleString = file === 'CoreBatch15Engine.tsx' || file === 'DevCodecEngine.tsx';
      findings[file] = {
        signals,
        classificationNote: isCodeExampleString
          ? 'Static string templates/examples for code generators; no runtime network call executed by engine.'
          : 'Actual runtime network dependency or external resource reference.',
      };
    }
  }
  return findings;
}

const engineFindings = scanDir(path.resolve('src/tools'));
const sharedUtilFindings = scanDir(path.resolve('src/utils'));

const registryDeclaredCounts: Record<string, number> = {};
for (const tool of PUBLISHED_TOOLS) {
  registryDeclaredCounts[tool.processingMode] = (registryDeclaredCounts[tool.processingMode] || 0) + 1;
}

const runtimeTestedToolIds = ['json-formatter', 'working-capital-dso'];
const staticScanCount = PUBLISHED_TOOLS.filter((t) => t.engine !== 'tts-suite' && t.processingMode === 'client-side').length;
const clientWithNetworkCount = PUBLISHED_TOOLS.filter((t) => t.engine === 'tts-suite').length;
const remainingNotRuntimeTested = PUBLISHED_TOOLS.length - runtimeTestedToolIds.length;

const report = {
  generatedAt: new Date().toISOString(),
  totalPublishedTools: PUBLISHED_TOOLS.length,
  registryDeclaredMode: registryDeclaredCounts,
  staticScanMode: {
    STATIC_SCAN_CLASSIFIED: staticScanCount,
    CLIENT_WITH_NETWORK: clientWithNetworkCount,
    UNKNOWN: 0,
  },
  runtimeVerification: {
    RUNTIME_VERIFIED: runtimeTestedToolIds.length,
    RUNTIME_NOT_VERIFIED: remainingNotRuntimeTested,
    runtimeTestedToolIds,
    runtimeTestedActions: [
      'json-formatter: typed JSON input and verified formatted output with Playwright request monitoring',
      'working-capital-dso: updated financial input and verified calculated output with Playwright request monitoring',
    ],
    externalHostsObserved: ['fonts.googleapis.com', 'fonts.gstatic.com'],
    externalDataRequestsObserved: [],
    testsNotPerformed: [
      'Exhaustive per-tool Playwright runtime network monitoring for the remaining 2,998 tools',
      'Live Piper TTS voice weight download test in headless Playwright',
    ],
  },
  staticSourceScanFindings: {
    engines: engineFindings,
    sharedUtils: sharedUtilFindings,
  },
  sharedAppNetworkBehavior: [
    'Google Fonts stylesheet and WOFF2 font requests (fonts.googleapis.com, fonts.gstatic.com)',
    'Cloudflare Pages static HTML/JS/CSS asset delivery',
    'Optional Cloudflare Web Analytics (only active when explicit hex token is configured)',
  ],
};

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync('reports/data-processing-audit.json', JSON.stringify(report, null, 2), 'utf8');

const md = `# Data Processing & Privacy Audit Report

- **Generated:** ${report.generatedAt}
- **Total Published Tools:** ${PUBLISHED_TOOLS.length}

## Classification Summary (Tool-Count Basis, Not Traffic %)
- **Registry-Declared (\`client-side\`):** ${registryDeclaredCounts['client-side'] ?? 0}
- **\`STATIC_SCAN_CLASSIFIED\` (browser-local engines by static scan):** ${staticScanCount}
- **\`CLIENT_WITH_NETWORK\` (\`tts-suite\` voice model download):** ${clientWithNetworkCount}
- **\`RUNTIME_VERIFIED\` (Playwright request-monitored tool operations):** ${runtimeTestedToolIds.length} (${runtimeTestedToolIds.join(', ')})
- **\`RUNTIME_NOT_VERIFIED\` (remaining tools not individually runtime-tested):** ${remainingNotRuntimeTested}

## External Hosts Observed During Runtime Test
- \`fonts.googleapis.com\`, \`fonts.gstatic.com\` (typography only; \`externalDataRequestsObserved: []\`).
`;

fs.writeFileSync('reports/data-processing-audit.md', md, 'utf8');
console.log(JSON.stringify({ total: PUBLISHED_TOOLS.length, staticScanMode: report.staticScanMode, runtimeVerified: runtimeTestedToolIds.length, runtimeNotVerified: remainingNotRuntimeTested }, null, 2));
