import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import { AUDIO_DSP_TOOL_IDS } from '../src/tools/AudioDspWorkbench.tsx';
import { AUDIO_VIDEO_INTERACTIVE_IDS } from '../src/tools/AudioVideoInteractiveStudio.tsx';
import { AUDIO_VIDEO_CALC_IDS } from '../src/tools/AudioVideoCalcStudio.tsx';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const EXPLICIT_AUDIO_VIDEO_KEYS = new Set<string>([
  'browser-audio-recorder',
  'video-metadata-inspector',
  'video-frame-extractor',
  'video-dimension-calculator',
  'audio-metadata-inspector',
  'audio-waveform-visualizer',
  'audio-level-analyzer',
  'local-neural-text-to-speech',
  'ai-subtitle-adder-caption-studio',
  'subtitle-srt-vtt-converter',
  'youtube-timestamp-chapter-maker',
  'bpm-tap-tempo-delay-ms-calc',
  'guitar-fret-spacing-scale-luthier-calc',
]);

const avTools = PUBLISHED_TOOLS.filter((t) => t.category === 'Audio & Video');
const sitemapXml = fs.readFileSync(path.resolve('dist/sitemap.xml'), 'utf8');

const unhandled: string[] = [];
const mismatchedCopy: string[] = [];
const missingDist: string[] = [];
const missingSitemap: string[] = [];

for (const tool of avTools) {
  const key = tool.presetKey || tool.id;
  const isHandled =
    EXPLICIT_AUDIO_VIDEO_KEYS.has(key) ||
    AUDIO_DSP_TOOL_IDS.has(key) ||
    AUDIO_VIDEO_INTERACTIVE_IDS.has(key) ||
    AUDIO_VIDEO_CALC_IDS.has(key);

  if (!isHandled) {
    unhandled.push(`${tool.id} (${tool.engine})`);
  }

  const details = hydrateToolDetails(tool);
  if (/Canvas pixel sampling|text algorithms|JSON\.parse/i.test(`${details.aeoQuickAnswer} ${details.geoSummary} ${details.processingSummary}`)) {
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
  totalAudioVideoTools: avTools.length,
  unhandledFallbackCount: unhandled.length,
  mismatchedCopyCount: mismatchedCopy.length,
  missingDistCount: missingDist.length,
  missingSitemapCount: missingSitemap.length,
  unhandled,
  mismatchedCopy,
};

console.log(JSON.stringify(report, null, 2));

if (
  avTools.length !== 85 ||
  unhandled.length > 0 ||
  mismatchedCopy.length > 0 ||
  missingDist.length > 0 ||
  missingSitemap.length > 0
) {
  process.exitCode = 1;
}
