import type { ComponentType, LazyExoticComponent } from 'react';

export type ToolCategory =
  | 'Image'
  | 'Audio & Video'
  | 'Developer & Code'
  | 'Converters'
  | 'Calculators'
  | 'Text & Writing'
  | 'Color & CSS'
  | 'Security'
  | 'Business & Operations';

export type ToolStatus =
  | 'PLANNED'
  | 'IN_DEVELOPMENT'
  | 'TESTING'
  | 'READY'
  | 'PUBLISHED'
  | 'DEPRECATED';

export type SortFilterMode = 'all' | 'popular' | 'recent' | 'az';

export type ToolIconKey =
  | 'minimize'
  | 'maximize'
  | 'refresh'
  | 'sliders'
  | 'braces'
  | 'type'
  | 'key'
  | 'arrowLeftRight'
  | 'calculator'
  | 'code'
  | 'palette'
  | 'shield'
  | 'briefcase'
  | 'timer'
  | 'repeat'
  | 'layers'
  | 'image'
  | 'dollar'
  | 'wallet'
  | 'banknote'
  | 'coins'
  | 'landmark'
  | 'receipt'
  | 'percent'
  | 'fileText'
  | 'fileCheck'
  | 'triangle'
  | 'ruler'
  | 'sigma'
  | 'chart'
  | 'database'
  | 'terminal'
  | 'network'
  | 'cloud'
  | 'bot'
  | 'crop'
  | 'music'
  | 'audioWaveform'
  | 'video'
  | 'film'
  | 'lock'
  | 'fingerprint'
  | 'calendar'
  | 'clock'
  | 'checklist'
  | 'users'
  | 'contact'
  | 'shopping'
  | 'package'
  | 'truck'
  | 'building'
  | 'heart'
  | 'graduation'
  | 'book'
  | 'scale'
  | 'qr'
  | 'thermometer'
  | 'gauge'
  | 'megaphone'
  | 'sparkles';

export type ToolEngine = ToolEngineId;

export type ToolEngineId =
  | 'image-compressor'
  | 'image-resizer'
  | 'image-converter'
  | 'image-effects'
  | 'json-formatter'
  | 'text-case'
  | 'password-generator'
  | 'unit-converter'
  | 'dev-codec'
  | 'calculator'
  | 'color-css'
  | 'business-suite'
  | 'utility-suite'
  | 'video-suite'
  | 'audio-suite'
  | 'tts-suite'
  | 'subtitle-studio'
  | 'core-batch1'
  | 'core-batch2'
  | 'core-batch3'
  | 'core-batch5'
  | 'core-batch6'
  | 'core-batch7'
  | 'core-batch8'
  | 'core-batch9'
  | 'core-batch10'
  | 'core-batch11'
  | 'core-batch12'
  | 'core-batch13'
  | 'core-batch14'
  | 'core-batch15'
  | 'core-batch16'
  | 'core-batch17'
  | 'core-batch18'
  | 'core-batch19'
  | 'core-batch20'
  | 'core-batch21'
  | 'core-batch22'
  | 'core-batch23'
  | 'core-batch24'
  | 'core-batch25'
  | 'core-batch26'
  | 'core-batch27'
  | 'core-batch28'
  | 'core-batch29'
  | 'core-batch30'
  | 'core-batch31'
  | 'core-batch32'
  | 'core-batch33'
  | 'core-batch34'
  | 'core-batch35';

export type ToolProcessingMode =
  | 'client-side'
  | 'client-side-network'
  | 'server-side'
  | 'third-party-api'
  | 'mixed';

export interface ToolSiblingLink {
  name: string;
  description: string;
  url: string;
}

export interface ToolFAQ {
  question: string;
  answer: string;
}

export interface ToolExampleRow {
  input: string;
  output: string;
  note?: string;
}

export interface ToolEditorialSource {
  label: string;
  url: string;
}

export interface ToolEditorialContent {
  summary?: string;
  formula?: string;
  workedExample?: string;
  limitations?: string[];
  sources?: ToolEditorialSource[];
  lastReviewed?: string;
}

/**
 * Lightweight core tool definition loaded in the initial client bundle.
 * Full below-the-fold prose, reference tables, limitations, and FAQs
 * are hydrated on demand via `hydrateToolDetails()` in `src/utils/toolContent.ts`.
 */
export interface ToolDefinition {
  id: string;
  slug: string;
  name: string;
  category: ToolCategory;
  subcategory: string;
  sector?: string;
  shortDescription: string;
  popular?: boolean;
  featured?: boolean;
  tags: string[];
  icon: ToolIconKey;
  engine: ToolEngineId;
  presetKey?: string;
  processingMode: ToolProcessingMode;
  status: ToolStatus;
  usageNote?: string;
  quickAnswer?: string;
  geoSummary?: string;
  formulaNote?: string;
  howToSteps?: string[];
  limitations?: string[];
  examples?: ToolExampleRow[];
  faqs?: ToolFAQ[];
  lastReviewed?: string;
  editorial?: ToolEditorialContent;
}

export interface HydratedToolDetails {
  title: string;
  metaDescription: string;
  h1: string;
  usageNote: string;
  quickAnswer: string;
  aeoQuickAnswer: string;
  geoSummary: string;
  howToSteps: string[];
  technicalDetails: string;
  examples: ToolExampleRow[];
  relatedKeywords: string[];
  limitations: string[];
  processingSummary: string;
  siblingProduct?: ToolSiblingLink;
  faqs: ToolFAQ[];
  hasToolSpecificQuickAnswer?: boolean;
  hasToolSpecificSteps?: boolean;
  hasToolSpecificTechnical?: boolean;
  hasToolSpecificFaqs?: boolean;
  lastReviewed?: string;
  editorial?: ToolEditorialContent;
}

export interface PlannedToolRecord {
  id: string;
  slug: string;
  name: string;
  category: ToolCategory;
  subcategory: string;
  sector: string;
  shortDescription: string;
  status: Exclude<ToolStatus, 'READY' | 'PUBLISHED'>;
  targetEngine: ToolEngineId;
  intendedUser: string;
  dependencies: string[];
  privacyModel: ToolProcessingMode;
}

export interface ToolEngineProps {
  tool: ToolDefinition;
}

export type LazyEngineComponent = LazyExoticComponent<ComponentType<ToolEngineProps>>;
