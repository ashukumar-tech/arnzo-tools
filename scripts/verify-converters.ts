import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import { CONVERTER_STUDIO_IDS } from '../src/tools/ConvertersStudio.tsx';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const EXPLICIT_CONVERTER_KEYS = new Set<string>([
  'number-system-roman-numerals-conv',
  'decimal-degrees-to-dms-gps-converter',
  'ethereum-wei-gwei-eth-unit-converter',
  'centrifuge-rpm-rcf-gforce-converter',
  'imperial-us-customary-vs-uk-metric-conv',
]);

const converterTools = PUBLISHED_TOOLS.filter((t) => t.category === 'Converters');
const sitemapXml = fs.readFileSync(path.resolve('dist/sitemap.xml'), 'utf8');

const unhandled: string[] = [];
const mismatchedCopy: string[] = [];
const missingDist: string[] = [];
const missingSitemap: string[] = [];

for (const tool of converterTools) {
  const key = tool.presetKey || tool.id;
  const isHandled =
    tool.engine === 'unit-converter' ||
    EXPLICIT_CONVERTER_KEYS.has(key) ||
    CONVERTER_STUDIO_IDS.has(key);

  if (!isHandled) {
    unhandled.push(`${tool.id} (${tool.engine})`);
  }

  const details = hydrateToolDetails(tool);
  if (
    /Canvas pixel sampling|text algorithms|JSON\.parse/i.test(
      `${details.aeoQuickAnswer} ${details.geoSummary} ${details.processingSummary}`
    )
  ) {
    mismatchedCopy.push(tool.id);
  }

  const distPath = path.resolve('dist/tools', `${tool.slug}.html`);
  if (!fs.existsSync(distPath)) {
    missingDist.push(tool.slug);
  }

  if (!sitemapXml.includes(`/tools/${tool.slug}<`)) {
    missingSitemap.push(tool.slug);
  }
}

const report = {
  totalConverterTools: converterTools.length,
  unhandledFallbackCount: unhandled.length,
  mismatchedCopyCount: mismatchedCopy.length,
  missingDistCount: missingDist.length,
  missingSitemapCount: missingSitemap.length,
  unhandled,
  mismatchedCopy,
};

console.log(JSON.stringify(report, null, 2));

if (
  converterTools.length !== 67 ||
  unhandled.length > 0 ||
  mismatchedCopy.length > 0 ||
  missingDist.length > 0 ||
  missingSitemap.length > 0
) {
  process.exitCode = 1;
}
