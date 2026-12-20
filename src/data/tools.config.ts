import { lazy } from 'react';
import type React from 'react';
import type { ToolEngineProps } from '@/src/types/tool';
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
import { CORE_BATCH5_TOOLS } from '@/src/data/catalog/coreBatch5Tools';
import { CORE_BATCH6_TOOLS } from '@/src/data/catalog/coreBatch6Tools';
import { CORE_BATCH7_TOOLS } from '@/src/data/catalog/coreBatch7Tools';
import { CORE_BATCH8_TOOLS } from '@/src/data/catalog/coreBatch8Tools';
import { CORE_BATCH9_TOOLS } from '@/src/data/catalog/coreBatch9Tools';
import { CORE_BATCH10_TOOLS } from '@/src/data/catalog/coreBatch10Tools';
import { CORE_BATCH11_TOOLS } from '@/src/data/catalog/coreBatch11Tools';
import { CORE_BATCH12_TOOLS } from '@/src/data/catalog/coreBatch12Tools';
import { CORE_BATCH13_TOOLS } from '@/src/data/catalog/coreBatch13Tools';
import { CORE_BATCH14_TOOLS } from '@/src/data/catalog/coreBatch14Tools';
import { CORE_BATCH15_TOOLS } from '@/src/data/catalog/coreBatch15Tools';
import { CORE_BATCH16_TOOLS } from '@/src/data/catalog/coreBatch16Tools';
import { CORE_BATCH17_TOOLS } from '@/src/data/catalog/coreBatch17Tools';
import { CORE_BATCH18_TOOLS } from '@/src/data/catalog/coreBatch18Tools';
import { CORE_BATCH19_TOOLS } from '@/src/data/catalog/coreBatch19Tools';
import { CORE_BATCH20_TOOLS } from '@/src/data/catalog/coreBatch20Tools';
import { CORE_BATCH21_TOOLS } from '@/src/data/catalog/coreBatch21Tools';
import { CORE_BATCH22_TOOLS } from '@/src/data/catalog/coreBatch22Tools';
import { CORE_BATCH23_TOOLS } from '@/src/data/catalog/coreBatch23Tools';
import { CORE_BATCH24_TOOLS } from '@/src/data/catalog/coreBatch24Tools';
import { CORE_BATCH25_TOOLS } from '@/src/data/catalog/coreBatch25Tools';
import { CORE_BATCH26_TOOLS } from '@/src/data/catalog/coreBatch26Tools';
import { CORE_BATCH27_TOOLS } from '@/src/data/catalog/coreBatch27Tools';
import { CORE_BATCH28_TOOLS } from '@/src/data/catalog/coreBatch28Tools';
import { CORE_BATCH29_TOOLS } from '@/src/data/catalog/coreBatch29Tools';
import { CORE_BATCH30_TOOLS } from '@/src/data/catalog/coreBatch30Tools';
import { CORE_BATCH31_TOOLS } from '@/src/data/catalog/coreBatch31Tools';
import { CORE_BATCH32_TOOLS } from '@/src/data/catalog/coreBatch32Tools';
import { CORE_BATCH33_TOOLS } from '@/src/data/catalog/coreBatch33Tools';
import { CORE_BATCH34_TOOLS } from '@/src/data/catalog/coreBatch34Tools';
import { CORE_BATCH35_TOOLS } from '@/src/data/catalog/coreBatch35Tools';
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
  'subtitle-studio': lazy(() => import('@/src/tools/AiSubtitleStudioEngine')),
  'core-batch1': lazy(() => import('@/src/tools/CoreBatch1Engine').then((m) => ({ default: m.CoreBatch1Engine }))),
  'core-batch2': lazy(() => import('@/src/tools/CoreBatch2Engine').then((m) => ({ default: m.CoreBatch2Engine }))),
  'core-batch3': lazy(() => import('@/src/tools/CoreBatch3Engine').then((m) => ({ default: m.CoreBatch3Engine }))),
  'core-batch5': lazy(() => import('@/src/tools/CoreBatch5Engine').then((m) => ({ default: m.CoreBatch5Engine }))),
  'core-batch6': lazy(() => import('@/src/tools/CoreBatch6Engine').then((m) => ({ default: m.CoreBatch6Engine }))),
  'core-batch7': lazy(() => import('@/src/tools/CoreBatch7Engine').then((m) => ({ default: m.CoreBatch7Engine }))),
  'core-batch8': lazy(() => import('@/src/tools/CoreBatch8Engine').then((m) => ({ default: m.CoreBatch8Engine }))),
  'core-batch9': lazy(() => import('@/src/tools/CoreBatch9Engine').then((m) => ({ default: m.CoreBatch9Engine }))),
  'core-batch10': lazy(() => import('@/src/tools/CoreBatch10Engine').then((m) => ({ default: m.CoreBatch10Engine }))),
  'core-batch11': lazy(() => import('@/src/tools/CoreBatch11Engine').then((m) => ({ default: m.CoreBatch11Engine }))),
  'core-batch12': lazy(() => import('@/src/tools/CoreBatch12Engine').then((m) => ({ default: m.CoreBatch12Engine }))),
  'core-batch13': lazy(() => import('@/src/tools/CoreBatch13Engine').then((m) => ({ default: m.CoreBatch13Engine }))),
  'core-batch14': lazy(() => import('@/src/tools/CoreBatch14Engine').then((m) => ({ default: m.CoreBatch14Engine }))),
  'core-batch15': lazy(() => import('@/src/tools/CoreBatch15Engine').then((m) => ({ default: m.CoreBatch15Engine }))),
  'core-batch16': lazy(() => import('@/src/tools/CoreBatch16Engine').then((m) => ({ default: m.CoreBatch16Engine }))),
  'core-batch17': lazy(() => import('@/src/tools/CoreBatch17Engine').then((m) => ({ default: m.CoreBatch17Engine }))),
  'core-batch18': lazy(() => import('@/src/tools/CoreBatch18Engine').then((m) => ({ default: m.CoreBatch18Engine }))),
  'core-batch19': lazy(() => import('@/src/tools/CoreBatch19Engine').then((m) => ({ default: m.CoreBatch19Engine }))),
  'core-batch20': lazy(() => import('@/src/tools/CoreBatch20Engine').then((m) => ({ default: m.CoreBatch20Engine }))),
  'core-batch21': lazy(() => import('@/src/tools/CoreBatch21Engine').then((m) => ({ default: m.CoreBatch21Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch22': lazy(() => import('@/src/tools/CoreBatch22Engine').then((m) => ({ default: m.CoreBatch22Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch23': lazy(() => import('@/src/tools/CoreBatch23Engine').then((m) => ({ default: m.CoreBatch23Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch24': lazy(() => import('@/src/tools/CoreBatch24Engine').then((m) => ({ default: m.CoreBatch24Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch25': lazy(() => import('@/src/tools/CoreBatch25Engine').then((m) => ({ default: m.CoreBatch25Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch26': lazy(() => import('@/src/tools/CoreBatch26Engine').then((m) => ({ default: m.CoreBatch26Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch27': lazy(() => import('@/src/tools/CoreBatch27Engine').then((m) => ({ default: m.CoreBatch27Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch28': lazy(() => import('@/src/tools/CoreBatch28Engine').then((m) => ({ default: m.CoreBatch28Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch29': lazy(() => import('@/src/tools/CoreBatch29Engine').then((m) => ({ default: m.CoreBatch29Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch30': lazy(() => import('@/src/tools/CoreBatch30Engine').then((m) => ({ default: m.CoreBatch30Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch31': lazy(() => import('@/src/tools/CoreBatch31Engine').then((m) => ({ default: m.CoreBatch31Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch32': lazy(() => import('@/src/tools/CoreBatch32Engine').then((m) => ({ default: m.CoreBatch32Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch33': lazy(() => import('@/src/tools/CoreBatch33Engine').then((m) => ({ default: m.CoreBatch33Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch34': lazy(() => import('@/src/tools/CoreBatch34Engine').then((m) => ({ default: m.CoreBatch34Engine as React.ComponentType<ToolEngineProps> }))),
  'core-batch35': lazy(() => import('@/src/tools/CoreBatch35Engine').then((m) => ({ default: m.CoreBatch35Engine as React.ComponentType<ToolEngineProps> }))),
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
  ...CORE_BATCH5_TOOLS,
  ...CORE_BATCH6_TOOLS,
  ...CORE_BATCH7_TOOLS,
  ...CORE_BATCH8_TOOLS,
  ...CORE_BATCH9_TOOLS,
  ...CORE_BATCH10_TOOLS,
  ...CORE_BATCH11_TOOLS,
  ...CORE_BATCH12_TOOLS,
  ...CORE_BATCH13_TOOLS,
  ...CORE_BATCH14_TOOLS,
  ...CORE_BATCH15_TOOLS,
  ...CORE_BATCH16_TOOLS,
  ...CORE_BATCH17_TOOLS,
  ...CORE_BATCH18_TOOLS,
  ...CORE_BATCH19_TOOLS,
  ...CORE_BATCH20_TOOLS,
  ...CORE_BATCH21_TOOLS,
  ...CORE_BATCH22_TOOLS,
  ...CORE_BATCH23_TOOLS,
  ...CORE_BATCH24_TOOLS,
  ...CORE_BATCH25_TOOLS,
  ...CORE_BATCH26_TOOLS,
  ...CORE_BATCH27_TOOLS,
  ...CORE_BATCH28_TOOLS,
  ...CORE_BATCH29_TOOLS,
  ...CORE_BATCH30_TOOLS,
  ...CORE_BATCH31_TOOLS,
  ...CORE_BATCH32_TOOLS,
  ...CORE_BATCH33_TOOLS,
  ...CORE_BATCH34_TOOLS,
  ...CORE_BATCH35_TOOLS,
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
