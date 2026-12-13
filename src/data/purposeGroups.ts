import type { ToolCategory } from '@/src/types/tool';

export type PurposeGroupId =
  | 'business-money'
  | 'build-technology'
  | 'create-communicate'
  | 'everyday-learning';

export interface PurposeGroup {
  id: PurposeGroupId;
  name: string;
  description: string;
  categoryIds: string[];
}

export const PURPOSE_GROUPS: PurposeGroup[] = [
  {
    id: 'business-money',
    name: 'Business & Money',
    description: 'Accounting, tax, finance, billing, CRM, marketing, HR, commerce & compliance.',
    categoryIds: [
      'accounting-tax',
      'finance-investment',
      'billing-pricing',
      'sales-crm',
      'marketing-growth',
      'hr-payroll',
      'ecommerce-retail',
      'inventory-supply-chain',
      'real-estate',
      'logistics-trade',
      'legal-compliance',
      'business-essentials',
    ],
  },
  {
    id: 'build-technology',
    name: 'Build & Technology',
    description: 'Code formatting, APIs, cloud infrastructure, cybersecurity, AI & structured data.',
    categoryIds: [
      'developer-code',
      'it-cloud',
      'cybersecurity',
      'ai-automation',
      'data-analytics',
    ],
  },
  {
    id: 'create-communicate',
    name: 'Create & Communicate',
    description: 'Images, audio, video, color & CSS systems, writing & creator workflows.',
    categoryIds: [
      'image-graphics',
      'audio-tools',
      'video-tools',
      'design-color',
      'text-writing',
      'social-creator',
    ],
  },
  {
    id: 'everyday-learning',
    name: 'Everyday & Learning',
    description: 'Productivity, PDFs, archives, QR sharing, calculators, unit converters & health.',
    categoryIds: [
      'productivity-work',
      'education-academic',
      'math-statistics',
      'financial-calculators',
      'unit-measurement',
      'date-time',
      'pdf-documents',
      'files-archives',
      'qr-sharing',
      'project-operations',
      'health-fitness',
    ],
  },
];

export const TOOL_FAMILY_DESCRIPTIONS: Record<ToolCategory, string> = {
  'Business & Operations': 'Domain calculators, compliance estimators, and operational workflows.',
  'Calculators': 'Mathematical, financial, engineering, statistical, and date calculators.',
  'Developer & Code': 'JSON, encoding, hashing, formatting, parsing, and developer utilities.',
  'Security': 'Passwords, tokens, encryption, hashing, and privacy-first security tools.',
  'Image': 'Browser-local compression, resizing, format conversion, and image effects.',
  'Audio & Video': 'Waveform inspection, subtitle conversion, trimming, and media utilities.',
  'Color & CSS': 'Palettes, gradients, contrast checking, and CSS/Tailwind generators.',
  'Converters': 'Multi-unit measurement converters across length, mass, data, and physics.',
  'Text & Writing': 'Case conversion, word counting, diffing, cleanup, and text transforms.',
};
