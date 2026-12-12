import type { ToolCategory } from '@/src/types/tool';

export interface CategoryMetadata {
  id: ToolCategory;
  slug: string;
  name: string;
  headline: string;
  description: string;
  audience: string;
  featuredSectors: string[];
  relatedCategories: ToolCategory[];
}

export function categoryToSlug(category: ToolCategory): string {
  return category
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export const CATEGORY_DIRECTORY: CategoryMetadata[] = [
  {
    id: 'Audio & Video',
    slug: 'audio-and-video',
    name: 'Audio & Video',
    headline: 'Record audio and use browser-based media utilities without uploading files.',
    description: 'Capture microphone audio and run supported media tasks locally in your browser. Device permissions and browser codec support apply.',
    audience: 'Creators, students, podcasters, and everyday users',
    featuredSectors: ['Audio Recording', 'Media Utilities'],
    relatedCategories: ['Image', 'Developer & Code', 'Converters'],
  },
  {
    id: 'Business & Operations',
    slug: 'business-and-operations',
    name: 'Business & Operations',
    headline: 'Accounting, GST, SaaS, HR, logistics, cybersecurity, and AI planning utilities.',
    description:
      'Practical calculators and validators built for operators, finance teams, marketers, founders, educators, and engineers across 20 operational sectors. Every formula executes deterministically in browser memory.',
    audience: 'Founders, finance analysts, marketers, HR/payroll leads, and operations managers',
    featuredSectors: [
      'Accounting & GST',
      'Finance & Sales',
      'Marketing & SEO',
      'HR & Payroll',
      'E-Commerce & Logistics',
      'IT, Cybersecurity & AI',
    ],
    relatedCategories: ['Calculators', 'Developer & Code', 'Security'],
  },
  {
    id: 'Image',
    slug: 'image',
    name: 'Image',
    headline: 'Client-side compression, resizing, format conversion, and Canvas edits.',
    description:
      'Compress photos, resize social/PWA assets, convert between PNG, JPEG, and WebP, and apply crops or color filters locally inside HTML5 Canvas without sending files to a server.',
    audience: 'Designers, web developers, photographers, and content editors',
    featuredSectors: ['Compression', 'Resizing & Presets', 'Format Conversion', 'Canvas Effects'],
    relatedCategories: ['Color & CSS', 'Developer & Code'],
  },
  {
    id: 'Developer & Code',
    slug: 'developer-and-code',
    name: 'Developer & Code',
    headline: 'JSON formatting, codecs, Web Crypto hashes, JWT decoding, and network helpers.',
    description:
      'Format and validate JSON, encode Base64/URL/HTML strings, inspect JWT headers and claims, test regular expressions, parse cron syntax, and compute CIDR subnets locally.',
    audience: 'Backend engineers, frontend developers, QA analysts, and DevOps teams',
    featuredSectors: ['JSON & Data', 'Encoding & Ciphers', 'Hashing & Web Crypto', 'Web & Network'],
    relatedCategories: ['Security', 'Business & Operations'],
  },
  {
    id: 'Converters',
    slug: 'converters',
    name: 'Converters',
    headline: 'Bidirectional precision unit conversion across 13 measurement systems.',
    description:
      'Convert instantaneously across length, mass, temperature, area, volume, speed, binary/decimal data storage, duration, pressure, energy, power, angles, and frequency.',
    audience: 'Engineers, scientists, students, trades, and international teams',
    featuredSectors: ['Length & Area', 'Weight & Volume', 'Temperature & Energy', 'Data Storage'],
    relatedCategories: ['Calculators', 'Business & Operations'],
  },
  {
    id: 'Calculators',
    slug: 'calculators',
    name: 'Calculators',
    headline: 'Mathematical, financial, statistical, geometric, and date calculators.',
    description:
      'Evaluate percentages, compound interest, loan EMI, profit margins, geometry areas, standard deviation, calendar durations, and health formulas with tabular numeric output.',
    audience: 'Students, analysts, homeowners, and everyday problem solvers',
    featuredSectors: ['Finance & Percentages', 'Geometry & Math', 'Statistics', 'Dates & Health'],
    relatedCategories: ['Business & Operations', 'Converters'],
  },
  {
    id: 'Text & Writing',
    slug: 'text-and-writing',
    name: 'Text & Writing',
    headline: 'Case converters, word/readability counters, and line-level cleanup utilities.',
    description:
      'Transform naming conventions (camelCase, snake_case, kebab-case, Title Case), inspect reading time and keyword density, sort or deduplicate lines, and sanitize whitespace offline.',
    audience: 'Writers, editors, SEO specialists, and software developers',
    featuredSectors: ['Word & Readability', 'Case Transforms', 'Line Cleanup', 'String Tools'],
    relatedCategories: ['Developer & Code', 'Business & Operations'],
  },
  {
    id: 'Color & CSS',
    slug: 'color-and-css',
    name: 'Color & CSS',
    headline: 'Color space converters, WCAG contrast auditing, and CSS generators.',
    description:
      'Translate HEX, RGB, HSL, HSV, and CMYK codes, audit W3C WCAG AA/AAA contrast ratios, build harmonic color palettes, and export copy-ready CSS gradients, shadows, and clamp rules.',
    audience: 'UI designers, design system engineers, and frontend developers',
    featuredSectors: ['Color Spaces', 'WCAG Accessibility', 'Palettes', 'CSS Generators'],
    relatedCategories: ['Image', 'Developer & Code'],
  },
  {
    id: 'Security',
    slug: 'security',
    name: 'Security',
    headline: 'Web Crypto password, passphrase, PIN, UUID, and token generators.',
    description:
      'Generate unbiased cryptographic passwords, Diceware-style passphrases, hex/Base64 keys, UUIDv4, ULID, and NanoID tokens strictly via window.crypto.getRandomValues().',
    audience: 'Security engineers, sysadmins, developers, and privacy-focused users',
    featuredSectors: ['Passwords & Passphrases', 'API Keys & Tokens', 'UUID & IDs', 'Entropy Audits'],
    relatedCategories: ['Developer & Code', 'Business & Operations'],
  },
];

export const TOOL_CATEGORIES: ToolCategory[] = CATEGORY_DIRECTORY.map((c) => c.id);

export const CATEGORY_MAP: Record<ToolCategory, CategoryMetadata> = CATEGORY_DIRECTORY.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ToolCategory, CategoryMetadata>,
);

export function slugToCategory(slug: string): ToolCategory | undefined {
  return CATEGORY_DIRECTORY.find((cat) => cat.slug === slug)?.id;
}
