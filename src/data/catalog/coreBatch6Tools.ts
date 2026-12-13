import type { ToolDefinition } from '@/src/types/tool';

const b6 = (id: string, name: string, category: ToolDefinition['category'], subcategory: string, shortDescription: string): ToolDefinition => ({
  id, slug: id, name, category, subcategory, shortDescription,
  tags: ['client-side', id.replace(/-/g, ' ')], icon: 'code', engine: 'core-batch6', presetKey: id, processingMode: 'client-side', status: 'PUBLISHED',
});

export const CORE_BATCH6_TOOLS: ToolDefinition[] = [
  b6('zip-archive-maker', 'ZIP Archive Maker', 'Business & Operations', 'Files & Archives', 'Bundle multiple local files into a downloadable .zip archive in-browser.'),
  b6('zip-archive-extractor', 'ZIP Archive Extractor', 'Developer & Code', 'Files & Archives', 'Inspect ZIP folder trees and extract files locally in browser memory.'),
  b6('csv-to-sql-insert-generator', 'CSV to SQL INSERT Generator', 'Developer & Code', 'SQL & Data', 'Parse CSV data into CREATE TABLE DDL and batched INSERT INTO SQL.'),
  b6('json-to-csv-flattened', 'JSON to CSV (Flattened)', 'Developer & Code', 'Data Formats', 'Recursively flatten nested JSON objects into RFC-4180 CSV exports.'),
  b6('base64-to-file-downloader', 'Base64 to File Downloader', 'Converters', 'Binary & Base64', 'Decode Base64 strings or Data URLs into downloadable binary files.'),
  b6('text-file-splitter-by-lines', 'Text File Splitter by Lines', 'Text & Writing', 'File Utilities', 'Split large .txt, .csv, or .log files locally by line count.'),
  b6('instagram-username-generator', 'Instagram Username Generator', 'Text & Writing', 'Creator & Social', 'Generate brandable Instagram handles from seed keywords locally.'),
  b6('youtube-timestamp-chapter-maker', 'YouTube Timestamp Chapter Maker', 'Audio & Video', 'Creator & Social', 'Format YouTube-compliant 00:00 video chapters locally.'),
  b6('tweet-thread-splitter', 'Tweet & X Thread Splitter', 'Text & Writing', 'Creator & Social', 'Split long text into numbered 1/N posts within 280 characters.'),
  b6('hashtag-mixer-deduplicator', 'Hashtag Mixer & Deduplicator', 'Text & Writing', 'Creator & Social', 'Merge hashtag lists, remove duplicates, and enforce 30-tag limits.'),
  b6('open-graph-meta-tag-generator', 'Open Graph & Twitter Meta Generator', 'Developer & Code', 'SEO & Meta', 'Generate valid og:* and twitter:* HTML meta tags locally.'),
  b6('keyword-density-readability-analyzer', 'Keyword Density & Readability', 'Text & Writing', 'SEO & Writing', 'Analyze word frequency, keyword density %, and readability locally.'),
  b6('income-tax-old-vs-new-regime', 'India Income Tax: Old vs New Regime', 'Calculators', 'Tax & Finance', 'Compare Indian Income Tax liability under Old vs New Tax Regimes.'),
  b6('sukanya-samriddhi-yojana-calc', 'Sukanya Samriddhi Yojana (SSY)', 'Calculators', 'Tax & Finance', 'Project 21-year SSY maturity corpus and annual interest growth.'),
  b6('nps-pension-corpus-calculator', 'NPS Pension Corpus Calculator', 'Calculators', 'Tax & Finance', 'Calculate NPS retirement corpus, 60% lump sum, and 40% annuity.'),
  b6('freelancer-section-44ada-tax-calc', 'Section 44ADA Freelancer Tax', 'Business & Operations', 'Tax & Finance', 'Compute 50% presumptive taxable profit under Section 44ADA.'),
  b6('car-auto-loan-amortization-calc', 'Car & Auto Loan Amortization', 'Calculators', 'Loans & EMI', 'Calculate monthly car loan EMI and principal vs interest schedule.'),
  b6('css-glassmorphism-generator', 'CSS Glassmorphism Generator', 'Color & CSS', 'CSS Effects', 'Design frosted-glass backdrop-filter CSS cards with live output.'),
  b6('css-box-shadow-layer-maker', 'CSS Box-Shadow Layer Maker', 'Color & CSS', 'CSS Effects', 'Build multi-layer smooth CSS box-shadow rules locally.'),
  b6('css-grid-layout-builder', 'CSS Grid Layout Builder', 'Color & CSS', 'CSS Layout', 'Configure CSS Grid columns, rows, and gaps with copyable code.'),
  b6('svg-wave-divider-generator', 'SVG Wave Divider Generator', 'Image', 'Vector & SVG', 'Generate customizable SVG wave section dividers for web pages.'),
  b6('tailwind-color-shade-generator', 'Tailwind 50-950 Shade Generator', 'Color & CSS', 'Color Systems', 'Generate 50-950 Tailwind CSS color shades from any base HEX.'),
  b6('css-cubic-bezier-easing-editor', 'CSS Cubic-Bezier Easing Editor', 'Color & CSS', 'CSS Animation', 'Build custom CSS transition-timing-function cubic-bezier curves.'),
  b6('dockerfile-generator-node-python', 'Dockerfile Generator (Node/Python/Go)', 'Developer & Code', 'DevOps & Containers', 'Generate multi-stage Dockerfiles for Node.js, Python, and Go.'),
];
