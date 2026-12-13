import type { ToolDefinition } from '@/src/types/tool';
export interface DiscoveryCategory { id: string; slug: string; name: string; description: string; }
export const DISCOVERY_CATEGORY_DIRECTORY: DiscoveryCategory[] = [
  { id: 'accounting-tax', slug: 'accounting-tax', name: 'Accounting & Tax', description: 'GST, tax, accounting, compliance and statutory finance utilities.' },
  { id: 'finance-investment', slug: 'finance-investment', name: 'Finance & Investment', description: 'Loans, investment, treasury, banking, valuation and financial planning tools.' },
  { id: 'billing-pricing', slug: 'billing-pricing', name: 'Billing & Pricing', description: 'Invoices, billing, quotes, receipts, pricing and commercial calculations.' },
  { id: 'sales-crm', slug: 'sales-crm', name: 'Sales & CRM', description: 'Sales pipelines, customer relationships, retention and revenue operations.' },
  { id: 'marketing-growth', slug: 'marketing-growth', name: 'Marketing & Growth', description: 'SEO, campaigns, paid ads, growth, affiliate and content marketing utilities.' },
  { id: 'hr-payroll', slug: 'hr-payroll', name: 'HR & Payroll', description: 'Hiring, workforce, compensation, payroll and people operations tools.' },
  { id: 'ecommerce-retail', slug: 'ecommerce-retail', name: 'E-commerce & Retail', description: 'Marketplace, store, retail and online selling operations.' },
  { id: 'inventory-supply-chain', slug: 'inventory-supply-chain', name: 'Inventory & Supply Chain', description: 'Inventory, procurement, warehousing, manufacturing and supply chain tools.' },
  { id: 'real-estate', slug: 'real-estate', name: 'Real Estate & Property', description: 'Property, rental, RERA, valuation and real estate operations.' },
  { id: 'project-operations', slug: 'project-operations', name: 'Project & Operations', description: 'Project planning, productivity, quality, events and operational workflows.' },
  { id: 'logistics-trade', slug: 'logistics-trade', name: 'Logistics & Trade', description: 'Shipping, freight, import, export, customs and transport utilities.' },
  { id: 'education-academic', slug: 'education-academic', name: 'Education & Academic', description: 'Student, exam, grade, academic and learning utilities.' },
  { id: 'it-cloud', slug: 'it-cloud', name: 'IT & Cloud', description: 'Infrastructure, cloud, networking, storage and IT operations tools.' },
  { id: 'cybersecurity', slug: 'cybersecurity', name: 'Cybersecurity & Privacy', description: 'Security, vulnerability, privacy, cryptography and forensic utilities.' },
  { id: 'ai-automation', slug: 'ai-automation', name: 'AI & Automation', description: 'AI, LLM, automation, prompt and model planning utilities.' },
  { id: 'legal-compliance', slug: 'legal-compliance', name: 'Legal & Compliance', description: 'Legal operations, contracts, regulatory and compliance helpers.' },
  { id: 'data-analytics', slug: 'data-analytics', name: 'Data & Analytics', description: 'Structured data, datasets, CSV, analytics, charts and reporting tools.' },
  { id: 'productivity-work', slug: 'productivity-work', name: 'Productivity & Work', description: 'Everyday workflow, scheduling, planning and workplace utilities.' },
  { id: 'pdf-documents', slug: 'pdf-documents', name: 'PDF & Documents', description: 'PDF, document preparation, page handling and document utilities.' },
  { id: 'files-archives', slug: 'files-archives', name: 'Files & Archives', description: 'File inspection, file formats, folders, ZIP and archive utilities.' },
  { id: 'qr-sharing', slug: 'qr-sharing', name: 'QR, Contacts & Sharing', description: 'QR codes, contact cards, sharing and handoff utilities.' },
  { id: 'image-graphics', slug: 'image-graphics', name: 'Image & Graphics', description: 'Image editing, optimization, resizing, conversion and graphics tools.' },
  { id: 'audio-tools', slug: 'audio-tools', name: 'Audio Tools', description: 'Audio recording, inspection, processing and sound utilities.' },
  { id: 'video-tools', slug: 'video-tools', name: 'Video Tools', description: 'Video inspection, editing, conversion and frame utilities.' },
  { id: 'developer-code', slug: 'developer-code', name: 'Developer & Code', description: 'Code formatting, API helpers, encoders, validators and developer utilities.' },
  { id: 'text-writing', slug: 'text-writing', name: 'Text & Writing', description: 'Text cleanup, writing, word counts, readability and text transformation.' },
  { id: 'social-creator', slug: 'social-creator', name: 'Social Media & Creator', description: 'Social content, platform assets, captions, hashtags and creator workflows.' },
  { id: 'design-color', slug: 'design-color', name: 'Design & Color', description: 'Color systems, gradients, CSS, accessibility and visual design utilities.' },
  { id: 'unit-measurement', slug: 'unit-measurement', name: 'Unit & Measurement', description: 'Length, mass, temperature, area, volume, speed and measurement converters.' },
  { id: 'financial-calculators', slug: 'financial-calculators', name: 'Financial Calculators', description: 'Interest, EMI, tax, percentage, salary, profit and investment calculations.' },
  { id: 'math-statistics', slug: 'math-statistics', name: 'Math & Statistics', description: 'Mathematics, geometry, probability, statistics and scientific calculations.' },
  { id: 'date-time', slug: 'date-time', name: 'Date & Time', description: 'Age, date differences, durations, countdowns and time calculations.' },
  { id: 'health-fitness', slug: 'health-fitness', name: 'Health & Fitness', description: 'BMI, BMR, fitness and everyday health calculations.' },
  { id: 'business-essentials', slug: 'business-essentials', name: 'Business Essentials', description: 'General business utilities that do not fit a more specific operational domain.' },
];
const CATEGORY_BY_ID = new Map(DISCOVERY_CATEGORY_DIRECTORY.map((item) => [item.id, item]));
const CATEGORY_BY_SLUG = new Map(DISCOVERY_CATEGORY_DIRECTORY.map((item) => [item.slug, item]));
function normalize(value: string): string { return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim(); }
function has(text: string, pattern: RegExp): boolean { return pattern.test(text); }
export function getDiscoveryCategoryId(tool: ToolDefinition): string {
  const sector = normalize(tool.sector ?? '');
  const subcategory = normalize(tool.subcategory ?? '');
  const text = normalize([tool.name, tool.shortDescription, ...(tool.tags ?? [])].join(' '));
  const all = sector + ' ' + subcategory + ' ' + text;
  if (tool.category === 'Business & Operations') {
    if (has(all, /archive|zip|tar\.gz|file inspection|files studio/)) return 'files-archives';
    if (has(all, /pdf|document/)) return 'pdf-documents';
    if (has(all, /qr|vcard|contact card|sharing/)) return 'qr-sharing';
    if (has(all, /cybersecurity|cyber security|forensic|vulnerability|infosec/)) return 'cybersecurity';
    if (has(all, /legal|law |contract|labour law|labor law/)) return 'legal-compliance';
    if (has(all, /accounting|gst|tax|customs duty|statutory compliance/)) return 'accounting-tax';
    if (has(all, /real estate|property|rera|rental|construction/)) return 'real-estate';
    if (has(all, /human resources|\bhr\b|payroll|recruit|talent|workforce|compensation/)) return 'hr-payroll';
    if (has(all, /e commerce|ecommerce|marketplace|retail|online store/)) return 'ecommerce-retail';
    if (has(all, /inventory|supply chain|warehouse|procurement|manufactur|quality control|packaging|textile/)) return 'inventory-supply-chain';
    if (has(all, /logistics|shipping|freight|maritime|air cargo|import|export|trade|transport/)) return 'logistics-trade';
    if (has(all, /sales|crm|customer|pipeline|account executive|retention/)) return 'sales-crm';
    if (has(all, /marketing|seo|paid ads|paid search|growth|affiliate|email marketing|creator economy|content ops|social media|d2c/)) return 'marketing-growth';
    if (has(all, /finance|treasury|investment|portfolio|loan|banking|insurance|retirement|equity|fixed income|forex|derivative|valuation|credit risk|wealth|capital budget|commodit/)) return 'finance-investment';
    if (has(all, /invoice|billing|pricing|quote|receipt|subscription/)) return 'billing-pricing';
    if (has(all, /education|academic|student|school|training|learning/)) return 'education-academic';
    if (has(all, /cloud|\bit\b|information technology|telecom|finops|infrastructure/)) return 'it-cloud';
    if (has(all, /\bai\b|artificial intelligence|llm|machine learning|automation/)) return 'ai-automation';
    if (has(all, /analytics|data|reporting|statistics/)) return 'data-analytics';
    if (has(all, /productivity|pomodoro|habit|calendar|ics|schedule|meeting/)) return 'productivity-work';
    if (has(all, /project|operations|event|hospitality|quality/)) return 'project-operations';
    return 'business-essentials';
  }
  if (tool.category === 'Calculators') {
    if (has(all, /bmi|bmr|tdee|calorie|hydration|water intake|ideal weight|fitness/)) return 'health-fitness';
    if (has(all, /cgpa|gpa|grade|exam|academic|student|school/)) return 'education-academic';
    if (has(all, /date|time|age calculator|countdown|duration|days between|calendar|timestamp|weekday/)) return 'date-time';
    if (has(all, /emi|sip|loan|tax|gst|interest|cagr|investment|finance|profit|margin|discount|salary|pay|budget|roi|mortgage|annuity|compound/)) return 'financial-calculators';
    return 'math-statistics';
  }
  if (tool.category === 'Image') return 'image-graphics';
  if (tool.category === 'Audio & Video') {
    if (has(all, /video|gif|frame|clip|movie/)) return 'video-tools';
    return 'audio-tools';
  }
  if (tool.category === 'Developer & Code') {
    if (has(all, /zip|archive|tar|har file|file inspector/)) return 'files-archives';
    if (has(all, /csv|spreadsheet|dataset|data analytics|data analysis|chart|tabular|sql query/)) return 'data-analytics';
    return 'developer-code';
  }
  if (tool.category === 'Converters') return 'unit-measurement';
  if (tool.category === 'Text & Writing') {
    if (has(all, /instagram|youtube|tiktok|linkedin|caption|hashtag|social media|creator/)) return 'social-creator';
    return 'text-writing';
  }
  if (tool.category === 'Color & CSS') return 'design-color';
  if (tool.category === 'Security') return 'cybersecurity';
  return 'business-essentials';
}
export function getDiscoveryCategoryById(id: string): DiscoveryCategory | undefined { return CATEGORY_BY_ID.get(id); }
export function getDiscoveryCategoryBySlug(slug: string): DiscoveryCategory | undefined { return CATEGORY_BY_SLUG.get(slug); }
export function getDiscoveryCategoryCounts(tools: ToolDefinition[]): Record<string, number> {
  const counts: Record<string, number> = Object.fromEntries(DISCOVERY_CATEGORY_DIRECTORY.map((category) => [category.id, 0]));
  for (const tool of tools) {
    const id = getDiscoveryCategoryId(tool);
    counts[id] = (counts[id] ?? 0) + 1;
  }
  return counts;
}
export function getAvailableDiscoveryCategories(tools: ToolDefinition[]): DiscoveryCategory[] {
  const counts = getDiscoveryCategoryCounts(tools);
  return DISCOVERY_CATEGORY_DIRECTORY.filter((category) => counts[category.id] > 0);
}
