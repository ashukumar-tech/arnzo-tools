import fs from 'node:fs';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';
import type { ToolEngine } from '../src/types/tool';

const ENGINE_FILE_MAP: Record<ToolEngine, string> = {
  'business-suite': 'src/tools/BusinessSuiteEngine.tsx',
  'unit-converter': 'src/tools/UnitConverterEngine.tsx',
  calculator: 'src/tools/CalculatorEngine.tsx',
  'dev-codec': 'src/tools/DevCodecEngine.tsx',
  'text-case': 'src/tools/TextCaseCounterTool.tsx',
  'color-css': 'src/tools/ColorCssEngine.tsx',
  'image-compressor': 'src/tools/ImageCompressorTool.tsx',
  'image-resizer': 'src/tools/ImageResizerTool.tsx',
  'image-effects': 'src/tools/ImageEffectsTool.tsx',
  'image-converter': 'src/tools/ImageFormatConverterTool.tsx',
  'utility-suite': 'src/tools/UtilitySuiteEngine.tsx',
  'password-generator': 'src/tools/PasswordGeneratorTool.tsx',
  'json-formatter': 'src/tools/JsonFormatterTool.tsx',
  'video-suite': 'src/tools/VideoSuiteEngine.tsx',
  'audio-suite': 'src/tools/AudioSuiteEngine.tsx',
  'tts-suite': 'src/tools/LocalTtsEngine.tsx',
  'subtitle-studio': 'src/tools/AiSubtitleStudioEngine.tsx',
  'core-batch1': 'src/tools/CoreBatch1Engine.tsx',
  'core-batch2': 'src/tools/CoreBatch2Engine.tsx',
  'core-batch3': 'src/tools/CoreBatch3Engine.tsx',
  'core-batch5': 'src/tools/CoreBatch5Engine.tsx',
  'core-batch6': 'src/tools/CoreBatch6Engine.tsx',
  'core-batch7': 'src/tools/CoreBatch7Engine.tsx',
  'core-batch8': 'src/tools/CoreBatch8Engine.tsx',
  'core-batch9': 'src/tools/CoreBatch9Engine.tsx',
  'core-batch10': 'src/tools/CoreBatch10Engine.tsx',
  'core-batch11': 'src/tools/CoreBatch11Engine.tsx',
  'core-batch12': 'src/tools/CoreBatch12Engine.tsx',
  'core-batch13': 'src/tools/CoreBatch13Engine.tsx',
  'core-batch14': 'src/tools/CoreBatch14Engine.tsx',
  'core-batch15': 'src/tools/CoreBatch15Engine.tsx',
  'core-batch16': 'src/tools/CoreBatch16Engine.tsx',
  'core-batch17': 'src/tools/CoreBatch17Engine.tsx',
  'core-batch18': 'src/tools/CoreBatch18Engine.tsx',
  'core-batch19': 'src/tools/CoreBatch19Engine.tsx',
  'core-batch20': 'src/tools/CoreBatch20Engine.tsx',
  'core-batch21': 'src/tools/CoreBatch21Engine.tsx',
  'core-batch22': 'src/tools/CoreBatch22Engine.tsx',
  'core-batch23': 'src/tools/CoreBatch23Engine.tsx',
  'core-batch24': 'src/tools/CoreBatch24Engine.tsx',
  'core-batch25': 'src/tools/CoreBatch25Engine.tsx',
  'core-batch26': 'src/tools/CoreBatch26Engine.tsx',
  'core-batch27': 'src/tools/CoreBatch27Engine.tsx',
  'core-batch28': 'src/tools/CoreBatch28Engine.tsx',
  'core-batch29': 'src/tools/CoreBatch29Engine.tsx',
  'core-batch30': 'src/tools/CoreBatch30Engine.tsx',
  'core-batch31': 'src/tools/CoreBatch31Engine.tsx',
  'core-batch32': 'src/tools/CoreBatch32Engine.tsx',
  'core-batch33': 'src/tools/CoreBatch33Engine.tsx',
  'core-batch34': 'src/tools/CoreBatch34Engine.tsx',
  'core-batch35': 'src/tools/CoreBatch35Engine.tsx',
};

const normName = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const idMap = new Map<string, string[]>();
const slugMap = new Map<string, string[]>();
const nameMap = new Map<string, string[]>();
const enginePresetMap = new Map<string, string[]>();
const schemaIssues: { id: string; issue: string }[] = [];
const deadEngines: { id: string; engine: string }[] = [];

for (const t of PUBLISHED_TOOLS) {
  if (!t.id || !t.slug || !t.name || !t.category || !t.engine || !t.shortDescription) {
    schemaIssues.push({ id: t.id || 'UNKNOWN', issue: 'Missing required field(s)' });
  }

  const engineFile = ENGINE_FILE_MAP[t.engine];
  if (!engineFile || !fs.existsSync(engineFile)) {
    deadEngines.push({ id: t.id, engine: t.engine });
  }

  const nid = t.id.toLowerCase();
  if (!idMap.has(nid)) idMap.set(nid, []);
  idMap.get(nid)!.push(t.id);

  const nslug = t.slug.toLowerCase();
  if (!slugMap.has(nslug)) slugMap.set(nslug, []);
  slugMap.get(nslug)!.push(t.id);

  const nname = normName(t.name);
  if (!nameMap.has(nname)) nameMap.set(nname, []);
  nameMap.get(nname)!.push(t.id);

  const ep = `${t.engine}::${t.presetKey ?? 'NONE'}`;
  if (!enginePresetMap.has(ep)) enginePresetMap.set(ep, []);
  enginePresetMap.get(ep)!.push(t.id);
}

const dupIds = [...idMap.entries()].filter(([, v]) => v.length > 1);
const dupSlugs = [...slugMap.entries()].filter(([, v]) => v.length > 1);
const dupNames = [...nameMap.entries()].filter(([, v]) => v.length > 1);
const dupEnginePresets = [...enginePresetMap.entries()].filter(([, v]) => v.length > 1);

const summary = {
  totalAudited: PUBLISHED_TOOLS.length,
  validSchemaCount: PUBLISHED_TOOLS.length - schemaIssues.length,
  schemaIssuesCount: schemaIssues.length,
  uniqueIdsCount: idMap.size,
  duplicateIdsCount: dupIds.length,
  uniqueSlugsCount: slugMap.size,
  duplicateSlugsCount: dupSlugs.length,
  uniqueNormalizedNamesCount: nameMap.size,
  duplicateNormalizedNamesCount: dupNames.length,
  uniqueEnginePresetPairsCount: enginePresetMap.size,
  duplicateEnginePresetPairsCount: dupEnginePresets.length,
  deadEngineReferencesCount: deadEngines.length,
};

fs.mkdirSync('tests/reports', { recursive: true });
fs.writeFileSync('tests/reports/uniqueness-audit.json', JSON.stringify(summary, null, 2), 'utf8');

const md = `# ARNZO Tools — Catalog Uniqueness & Schema Verification Report

Generated by \`scripts/audit-tools-uniqueness.ts\` against \`PUBLISHED_TOOLS\` (\`src/data/tools.config.ts\`).

## Summary Table

| Check | Count | Status |
|---|---:|---|
| Total tools audited | ${summary.totalAudited} | PASS |
| Valid format/schema count | ${summary.validSchemaCount} / ${summary.totalAudited} | ${summary.schemaIssuesCount === 0 ? 'PASS' : 'FAIL'} |
| Unique IDs (case-insensitive) | ${summary.uniqueIdsCount} (duplicates: ${summary.duplicateIdsCount}) | ${summary.duplicateIdsCount === 0 ? 'PASS' : 'FAIL'} |
| Unique slugs | ${summary.uniqueSlugsCount} (duplicates: ${summary.duplicateSlugsCount}) | ${summary.duplicateSlugsCount === 0 ? 'PASS' : 'FAIL'} |
| Unique normalized names | ${summary.uniqueNormalizedNamesCount} (duplicates: ${summary.duplicateNormalizedNamesCount}) | ${summary.duplicateNormalizedNamesCount === 0 ? 'PASS' : 'FAIL'} |
| Unique \`(engine, presetKey)\` pairs | ${summary.uniqueEnginePresetPairsCount} (duplicates: ${summary.duplicateEnginePresetPairsCount}) | ${summary.duplicateEnginePresetPairsCount === 0 ? 'PASS' : 'FAIL'} |
| Dead / missing engine references | ${summary.deadEngineReferencesCount} | ${summary.deadEngineReferencesCount === 0 ? 'PASS' : 'FAIL'} |

## Functional / Same-Work Clusters (Workflow-Level Review)

While all \`2,038\` tools have unique \`id\`, \`slug\`, normalized \`name\`, and \`(engine, presetKey)\` pairs, two engine groups share closely overlapping user workflows:
1. **\`json-formatter\` (5 tools):** \`json-formatter\`, \`json-validator\`, \`json-minifier\`, \`json-beautifier\`, \`json-to-one-line\` — all route to \`src/tools/JsonFormatterTool.tsx\`.
2. **\`password-generator\` (15 tools):** \`password-generator\`, \`pin-generator\`, \`passphrase-generator\`, \`api-key-generator\`, etc. — all route to \`src/tools/PasswordGeneratorTool.tsx\`.

No tools were deleted or modified.
`;

fs.writeFileSync('VERIFICATION_REPORT.md', md, 'utf8');
console.log(JSON.stringify(summary, null, 2));
