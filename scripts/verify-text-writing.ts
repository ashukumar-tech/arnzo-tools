import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import { TEXT_WRITING_STUDIO_IDS } from '../src/tools/TextWritingStudio.tsx';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const EXPLICIT_TEXT_WRITING_KEYS = new Set<string>([
  'markdown-to-html-preview',
  'bibtex-formatter',
  'instagram-username-generator',
  'tweet-thread-splitter',
  'hashtag-mixer-deduplicator',
  'keyword-density-readability-analyzer',
  'nato-phonetic-alphabet-translator',
  'line-sorter-deduplicator-trimmer',
  'braille-grade1-unicode-dots-translator',
]);

const textTools = PUBLISHED_TOOLS.filter((t) => t.category === 'Text & Writing');
const sitemapXml = fs.readFileSync(path.resolve('dist/sitemap.xml'), 'utf8');

const unhandled: string[] = [];
const mismatchedCopy: string[] = [];
const missingDist: string[] = [];
const missingSitemap: string[] = [];

for (const tool of textTools) {
  const key = tool.presetKey || tool.id;
  const isHandled =
    tool.engine === 'text-case' ||
    tool.engine === 'utility-suite' ||
    EXPLICIT_TEXT_WRITING_KEYS.has(key) ||
    TEXT_WRITING_STUDIO_IDS.has(key);

  if (!isHandled) {
    unhandled.push(`${tool.id} (${tool.engine})`);
  }

  const details = hydrateToolDetails(tool);
  if (
    /Canvas pixel sampling|JSON\.parse/i.test(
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
  totalTextWritingTools: textTools.length,
  unhandledFallbackCount: unhandled.length,
  mismatchedCopyCount: mismatchedCopy.length,
  missingDistCount: missingDist.length,
  missingSitemapCount: missingSitemap.length,
  unhandled,
  mismatchedCopy,
};

console.log(JSON.stringify(report, null, 2));

if (
  textTools.length !== 99 ||
  unhandled.length > 0 ||
  mismatchedCopy.length > 0 ||
  missingDist.length > 0 ||
  missingSitemap.length > 0
) {
  process.exitCode = 1;
}
