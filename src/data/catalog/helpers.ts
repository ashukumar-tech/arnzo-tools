import type {
  ToolCategory,
  ToolDefinition,
  ToolEngineId,
  ToolExampleRow,
  ToolFAQ,
  ToolIconKey,
  ToolStatus,
} from '@/src/types/tool';

export interface ToolSeed {
  id: string;
  slug?: string;
  name: string;
  category: ToolCategory;
  subcategory: string;
  sector?: string;
  shortDescription: string;
  usageNote?: string;
  quickAnswer?: string;
  geoSummary?: string;
  popular?: boolean;
  featured?: boolean;
  tags: string[];
  icon: ToolIconKey;
  engine: ToolEngineId;
  presetKey?: string;
  status?: ToolStatus;
  limitations?: string[];
  faqs?: ToolFAQ[];
  examples?: ToolExampleRow[];
  formulaNote?: string;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

/**
 * Produces a lightweight core ToolDefinition for initial bundle memory efficiency.
 * Long-form SEO/AEO/FAQ/limitations content is hydrated lazily via `src/utils/toolContent.ts`.
 */
export function buildTool(seed: ToolSeed): ToolDefinition {
  const slug = seed.slug ?? seed.id;
  return {
    id: seed.id,
    slug,
    name: seed.name,
    category: seed.category,
    subcategory: seed.subcategory,
    sector: seed.sector ?? seed.subcategory,
    shortDescription: seed.shortDescription,
    popular: Boolean(seed.popular),
    featured: Boolean(seed.featured),
    tags: seed.tags,
    icon: seed.icon,
    engine: seed.engine,
    presetKey: seed.presetKey ?? seed.id,
    processingMode: 'client-side',
    status: seed.status ?? 'PUBLISHED',
    ...(seed.usageNote ? { usageNote: seed.usageNote } : {}),
    ...(seed.quickAnswer ? { quickAnswer: seed.quickAnswer } : {}),
    ...(seed.geoSummary ? { geoSummary: seed.geoSummary } : {}),
    ...(seed.formulaNote ? { formulaNote: seed.formulaNote } : {}),
    ...(seed.limitations ? { limitations: seed.limitations } : {}),
    ...(seed.examples ? { examples: seed.examples } : {}),
    ...(seed.faqs ? { faqs: seed.faqs } : {}),
  };
}
