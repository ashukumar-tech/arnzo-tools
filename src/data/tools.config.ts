import { lazy } from 'react';
import { AUDIO_TOOLS } from '@/src/data/catalog/audioTools';
import { BUSINESS_TOOLS } from '@/src/data/catalog/businessTools';
import { CALCULATOR_TOOLS } from '@/src/data/catalog/calculatorTools';
import { COLOR_CSS_TOOLS } from '@/src/data/catalog/colorCssTools';
import { CONVERTER_TOOLS } from '@/src/data/catalog/converterTools';
import { DEV_DATA_TOOLS } from '@/src/data/catalog/devDataTools';
import { IMAGE_TOOLS } from '@/src/data/catalog/imageTools';
import { SECURITY_TOOLS } from '@/src/data/catalog/securityTools';
import { TEXT_TOOLS } from '@/src/data/catalog/textTools';
import { VIDEO_TOOLS } from '@/src/data/catalog/videoTools';
import { CORE_BATCH1_TOOLS } from '@/src/data/catalog/coreBatch1Tools';
import { CORE_BATCH2_TOOLS } from '@/src/data/catalog/coreBatch2Tools';
import { CORE_BATCH3_TOOLS } from '@/src/data/catalog/coreBatch3Tools';
import { CATEGORY_CONVERTER_TOOLS } from '@/src/data/catalog/categoryConverterTools';
import { categoryToSlug, slugToCategory, TOOL_CATEGORIES } from '@/src/data/categories';
import type { LazyEngineComponent, ToolDefinition, ToolEngineId } from '@/src/types/tool';

export { categoryToSlug, slugToCategory, TOOL_CATEGORIES };

export const ENGINE_COMPONENTS: Record<ToolEngineId, LazyEngineComponent> = {
  'image-compressor': lazy(() => import('@/src/tools/ImageCompressorTool')),
  'image-resizer': lazy(() => import('@/src/tools/ImageResizerTool')),
  'image-converter': lazy(() => import('@/src/tools/ImageFormatConverterTool')),
  'image-effects': lazy(() => import('@/src/tools/ImageEffectsTool')),
  'json-formatter': lazy(() => import('@/src/tools/JsonFormatterTool')),
  'text-case': lazy(() => import('@/src/tools/TextCaseCounterTool')),
  'password-generator': lazy(() => import('@/src/tools/PasswordGeneratorTool')),
  'unit-converter': lazy(() => import('@/src/tools/UnitConverterEngine')),
  'dev-codec': lazy(() => import('@/src/tools/DevCodecEngine')),
  calculator: lazy(() => import('@/src/tools/CalculatorEngine')),
  'color-css': lazy(() => import('@/src/tools/ColorCssEngine')),
  'business-suite': lazy(() => import('@/src/tools/BusinessSuiteEngine')),
  'utility-suite': lazy(() => import('@/src/tools/UtilitySuiteEngine')),
  'video-suite': lazy(() => import('@/src/tools/VideoSuiteEngine')),
  'audio-suite': lazy(() => import('@/src/tools/AudioSuiteEngine')),
  'tts-suite': lazy(() => import('@/src/tools/LocalTtsEngine')),
  'core-batch1': lazy(() => import('@/src/tools/CoreBatch1Engine').then((m) => ({ default: m.CoreBatch1Engine }))),
  'core-batch2': lazy(() => import('@/src/tools/CoreBatch2Engine').then((m) => ({ default: m.CoreBatch2Engine }))),
  'core-batch3': lazy(() => import('@/src/tools/CoreBatch3Engine').then((m) => ({ default: m.CoreBatch3Engine }))),
};

const ALL_DECLARED_TOOLS: ToolDefinition[] = [
  ...BUSINESS_TOOLS,
  ...IMAGE_TOOLS,
  ...DEV_DATA_TOOLS,
  ...TEXT_TOOLS,
  ...SECURITY_TOOLS,
  ...COLOR_CSS_TOOLS,
  ...CALCULATOR_TOOLS,
  ...CONVERTER_TOOLS,
  ...VIDEO_TOOLS,
  ...AUDIO_TOOLS,
  ...CORE_BATCH1_TOOLS,
  ...CORE_BATCH2_TOOLS,
  ...CORE_BATCH3_TOOLS,
  ...CATEGORY_CONVERTER_TOOLS,
];

/**
 * Only READY and PUBLISHED tools are exposed in public UI, search, routing, and sitemap.
 */
import consolidatedIds from './consolidatedIds.json';

const CONSOLIDATED_ID_SET = new Set<string>(consolidatedIds);

const REPETITIVE_BUSINESS_SUFFIX_RE =
  /-(template-generator|audit-checklist|sensitivity-matrix|threshold-validator)$/;

export const PUBLISHED_TOOLS: ToolDefinition[] = ALL_DECLARED_TOOLS.filter(
  (tool) =>
    (tool.status === 'READY' || tool.status === 'PUBLISHED') &&
    !(tool.engine === 'business-suite' && REPETITIVE_BUSINESS_SUFFIX_RE.test(tool.slug)) &&
    !CONSOLIDATED_ID_SET.has(tool.id),
);

export const TOOLS_REGISTRY: ToolDefinition[] = PUBLISHED_TOOLS;

const SLUG_MAP = new Map<string, ToolDefinition>();
for (const tool of PUBLISHED_TOOLS) {
  SLUG_MAP.set(tool.slug, tool);
  SLUG_MAP.set(tool.id, tool);
}

export function getToolByIdOrSlug(key: string): ToolDefinition | undefined {
  return SLUG_MAP.get(key);
}
