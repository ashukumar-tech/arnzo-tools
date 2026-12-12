import { BUSINESS_EXPANSION_TOPICS } from '@/src/data/catalog/businessExpansionMeta';
import { buildTool } from '@/src/data/catalog/helpers';
import type { ToolDefinition } from '@/src/types/tool';
import type { BusinessSector } from '@/src/utils/businessMath';

interface BusinessSeed {
  id: string;
  name: string;
  sector: BusinessSector;
  shortDescription: string;
  usageNote: string;
  popular?: boolean;
  featured?: boolean;
  tags: string[];
  limitations?: string[];
}

const BUSINESS_SEEDS: BusinessSeed[] = [
  // 1. Accounting (2)
  {
    id: 'asset-depreciation-schedule',
    name: 'Fixed Asset Depreciation Calculator',
    sector: 'Accounting',
    shortDescription:
      'Compare Straight-Line and Double-Declining Balance annual asset depreciation and Year 1 book value.',
    usageNote:
      'Enter purchase cost, salvage value, and useful life in years to compare Straight-Line vs. Double-Declining schedules.',
    tags: ['accounting', 'depreciation', 'straight-line', 'ddb', 'capex'],
  },
  {
    id: 'working-capital-dso',
    name: 'Working Capital & DSO Cycle Calculator',
    sector: 'Accounting',
    shortDescription:
      'Evaluate Net Working Capital, Current Ratio, and Days Sales Outstanding (DSO) receivables velocity.',
    usageNote:
      'Measure short-term balance sheet liquidity and how many days it takes on average to collect credit invoices.',
    popular: true,
    tags: ['working-capital', 'dso', 'liquidity', 'receivables', 'accounting'],
  },

  // 2. Finance (2)
  {
    id: 'startup-runway-burn',
    name: 'Startup Cash Runway & Burn Estimator',
    sector: 'Finance',
    shortDescription:
      'Calculate net monthly burn rate, remaining cash runway months, projected zero-cash date, and 20% cut savings.',
    usageNote:
      'Enter cash balance, gross operating spend, and recurring monthly revenue to model runway and default-alive status.',
    popular: true,
    tags: ['startup', 'runway', 'burn-rate', 'finance', 'treasury'],
  },
  {
    id: 'npv-payback-calculator',
    name: 'Project NPV & Payback Calculator',
    sector: 'Finance',
    shortDescription:
      'Evaluate Net Present Value (NPV), Present Value inflows, simple payback years, and Profitability Index.',
    usageNote:
      'Discount future annual project cash flows against your hurdle WACC rate to validate capital allocation.',
    tags: ['npv', 'payback', 'wacc', 'capex', 'finance'],
  },

  // 3. GST (2)
  {
    id: 'gst-cgst-sgst-igst',
    name: 'GST Tax Split Calculator (CGST / SGST / IGST)',
    sector: 'GST',
    shortDescription:
      'Calculate exclusive or inclusive GST across 5%, 12%, 18%, and 28% slabs split into CGST+SGST or IGST.',
    usageNote:
      'Select GST slab rate, intrastate vs. interstate supply, and whether your entered figure is tax-exclusive or inclusive.',
    popular: true,
    tags: ['gst', 'cgst', 'sgst', 'igst', 'india-tax'],
  },
  {
    id: 'gst-itc-net-payable',
    name: 'GST Net Payable & ITC Offset Calculator',
    sector: 'GST',
    shortDescription:
      'Compute net cash GST payable and excess Input Tax Credit (ITC) carry-forward against CGST, SGST, and IGST output.',
    usageNote:
      'Reconcile monthly output GST liabilities against available eligible Input Tax Credit locally.',
    tags: ['gst', 'itc', 'input-tax-credit', 'tax-return', 'compliance'],
  },

  // 4. Invoicing (2)
  {
    id: 'invoice-line-totalizer',
    name: 'Multi-Line Invoice & Tax Totalizer',
    sector: 'Invoicing',
    shortDescription:
      'Calculate multi-line item subtotals, invoice-level percentage discounts, taxable base, and grand invoice total.',
    usageNote:
      'Verify multi-line invoice arithmetic, discount deductions, and final tax-inclusive totals before issuing client bills.',
    tags: ['invoicing', 'billing', 'subtotal', 'tax', 'quotes'],
  },
  {
    id: 'invoice-due-late-fee',
    name: 'Invoice Net-Terms & Late Fee Calculator',
    sector: 'Invoicing',
    shortDescription:
      'Compute exact Net-30/45/60 due dates and daily accrued overdue interest charges for late client payments.',
    usageNote:
      'Enter invoice amount, issue date, payment terms, overdue days, and annual interest APR to compute late fees.',
    tags: ['net-30', 'overdue', 'late-fee', 'invoicing', 'collections'],
  },

  // 5. Sales (2)
  {
    id: 'sales-pipeline-coverage',
    name: 'Weighted Sales Pipeline Coverage',
    sector: 'Sales',
    shortDescription:
      'Score Discovery, Proposal, and Commit stages into weighted expected revenue and quarterly quota coverage ratio.',
    usageNote:
      'Track whether active unweighted and stage-weighted pipeline covers quarterly revenue targets.',
    tags: ['sales', 'pipeline', 'quota', 'forecast', 'revops'],
  },
  {
    id: 'discount-margin-floor',
    name: 'Sales Discount & Gross Margin Floor',
    sector: 'Sales',
    shortDescription:
      'Measure how promotional discounts erode gross profit % and compute the break-even discount ceiling.',
    usageNote:
      'Protect unit profitability by checking margin erosion and required extra unit volume before approving deal discounts.',
    tags: ['discount', 'margin-floor', 'pricing', 'sales', 'deal-desk'],
  },

  // 6. CRM (2)
  {
    id: 'saas-ltv-cac-ratio',
    name: 'SaaS Customer LTV & CAC Payback',
    sector: 'CRM',
    shortDescription:
      'Calculate gross-margin-adjusted Customer Lifetime Value, LTV:CAC multiple, and CAC payback period in months.',
    usageNote:
      'Enter monthly ARPA, gross margin %, logo churn %, and acquisition cost to evaluate CRM cohort efficiency.',
    popular: true,
    tags: ['ltv', 'cac', 'payback', 'saas', 'crm'],
  },
  {
    id: 'nrr-churn-retention',
    name: 'Net Revenue Retention (NRR) & GRR Calculator',
    sector: 'CRM',
    shortDescription:
      'Compute SaaS Net Revenue Retention (NRR %), Gross Revenue Retention (GRR %), and cohort ending MRR.',
    usageNote:
      'Combine starting MRR, expansion, contraction, and churn to track account expansion health.',
    tags: ['nrr', 'grr', 'mrr', 'churn', 'crm'],
  },

  // 7. Marketing (2)
  {
    id: 'roas-breakeven-cpa',
    name: 'Ad ROAS & Break-Even CPA Calculator',
    sector: 'Marketing',
    shortDescription:
      'Calculate Return on Ad Spend (ROAS), margin-based break-even ROAS target, and maximum allowable CPA.',
    usageNote:
      'Compare actual ad performance against product gross margin to find your true profitable CPA ceiling.',
    popular: true,
    tags: ['roas', 'cpa', 'paid-ads', 'marketing', 'performance'],
  },
  {
    id: 'campaign-funnel-roi',
    name: 'Campaign Funnel Conversion & ROI',
    sector: 'Marketing',
    shortDescription:
      'Measure full-funnel CTR, visitor-to-lead rate, SQL close rate, cost per lead, and net campaign ROI.',
    usageNote:
      'Input impressions, clicks, leads, closed deals, and campaign spend to spot conversion bottlenecks.',
    tags: ['funnel', 'ctr', 'cpl', 'roi', 'marketing'],
  },

  // 8. SEO (2)
  {
    id: 'serp-title-meta-audit',
    name: 'SERP Title & Meta Snippet Width Checker',
    sector: 'SEO',
    shortDescription:
      'Check Google desktop SERP title and meta description character counts and pixel widths against truncation limits.',
    usageNote:
      'Test your page title and meta description length in real time to avoid mid-word search snippet truncation.',
    popular: true,
    tags: ['seo', 'serp', 'title-tag', 'meta-description', 'pixel-width'],
  },
  {
    id: 'faq-schema-jsonld-builder',
    name: 'FAQPage JSON-LD Schema Generator',
    sector: 'SEO',
    shortDescription:
      'Build valid Schema.org FAQPage JSON-LD script tags from question and answer pairs ready to copy into HTML.',
    usageNote:
      'Enter questions and answers to emit clean, escaped Schema.org FAQPage structured markup locally.',
    tags: ['json-ld', 'faqpage', 'schema', 'seo', 'aeo'],
  },

  // 9. HR (2)
  {
    id: 'employee-attrition-cost',
    name: 'Employee Attrition & Turnover Cost',
    sector: 'HR',
    shortDescription:
      'Calculate workforce attrition percentage, average period headcount, and total replacement cost impact.',
    usageNote:
      'Quantify annual turnover rate and replacement recruiting/onboarding expense across departments.',
    tags: ['hr', 'attrition', 'turnover', 'retention', 'people-ops'],
  },
  {
    id: 'notice-period-pto-payout',
    name: 'Notice Period & Leave Encashment Estimator',
    sector: 'HR',
    shortDescription:
      'Compute contractual last working day from resignation date and prorated payout for unused encashable PTO.',
    usageNote:
      'Enter resignation notice date, contractual notice duration, annual base salary, and unused leave days.',
    tags: ['notice-period', 'pto', 'leave-payout', 'hr', 'offboarding'],
  },

  // 10. Payroll (2)
  {
    id: 'ctc-takehome-estimator',
    name: 'Annual CTC to Monthly Take-Home Estimator',
    sector: 'Payroll',
    shortDescription:
      'Break down annual Cost-to-Company (CTC) into basic pay, employer/employee PF contributions, tax, and monthly net.',
    usageNote:
      'Estimate monthly net salary take-home from an annual CTC package after PF and estimated effective tax.',
    tags: ['ctc', 'payroll', 'take-home', 'pf', 'compensation'],
  },
  {
    id: 'contractor-vs-fte-cost',
    name: 'Contractor Hourly vs. Burdened FTE Cost',
    sector: 'Payroll',
    shortDescription:
      'Compare fully loaded W-2/FTE employment cost (salary + benefits/tax burden) against hourly contractor spend.',
    usageNote:
      'Evaluate hiring economics by comparing burdened full-time headcount against projected contractor hours.',
    tags: ['payroll', 'contractor', 'fte', 'hiring', 'compensation'],
  },

  // 11. E-commerce (2)
  {
    id: 'marketplace-net-margin',
    name: 'Marketplace Net Unit Margin Calculator',
    sector: 'E-commerce',
    shortDescription:
      'Calculate exact net profit per order after COGS, marketplace commission, gateway fees, shipping, and returns.',
    usageNote:
      'Account for hidden marketplace deductions and RTO reserves before setting retail SKU prices.',
    popular: true,
    tags: ['ecommerce', 'marketplace', 'unit-economics', 'fees', 'sku'],
  },
  {
    id: 'aov-bundle-lift',
    name: 'AOV Bundle & Free-Shipping Threshold Lift',
    sector: 'E-commerce',
    shortDescription:
      'Simulate incremental monthly gross profit when lifting Average Order Value via bundles or shipping thresholds.',
    usageNote:
      'Check whether higher order value offsets extra free-shipping subsidies on your net monthly contribution.',
    tags: ['aov', 'bundles', 'free-shipping', 'ecommerce', 'cart'],
  },

  // 12. Inventory (2)
  {
    id: 'eoq-reorder-point',
    name: 'EOQ & Inventory Reorder Point Calculator',
    sector: 'Inventory',
    shortDescription:
      'Compute Economic Order Quantity (EOQ), purchase Reorder Point (ROP), and optimal annual ordering cadence.',
    usageNote:
      'Balance purchase order fixed costs against warehouse holding costs using the Wilson EOQ model.',
    tags: ['eoq', 'reorder-point', 'inventory', 'supply-chain', 'procurement'],
  },
  {
    id: 'safety-stock-dsi',
    name: 'Safety Stock & Days Sales of Inventory',
    sector: 'Inventory',
    shortDescription:
      'Calculate buffer safety stock for demand/lead-time spikes, Days Sales of Inventory (DSI), and annual turns.',
    usageNote:
      'Enter average vs. peak daily demand and supplier lead time variance to avoid SKU stockouts.',
    tags: ['safety-stock', 'dsi', 'inventory-turns', 'warehouse', 'stock'],
  },

  // 13. Real Estate (2)
  {
    id: 'rental-yield-cap-rate',
    name: 'Property Rental Yield & Cap Rate Calculator',
    sector: 'Real Estate',
    shortDescription:
      'Compute Gross Rental Yield, Net Operating Income (NOI), and unlevered Capitalization Rate (Cap Rate).',
    usageNote:
      'Factor expected vacancy loss and annual OpEx taxes/HOA into investment property yield projections.',
    tags: ['real-estate', 'cap-rate', 'rental-yield', 'noi', 'property'],
  },
  {
    id: 'carpet-super-builtup-area',
    name: 'Carpet Area to Super Built-Up Converter',
    sector: 'Real Estate',
    shortDescription:
      'Calculate Super Built-Up Area from RERA Carpet Area and builder loading %, plus effective price per carpet sq ft.',
    usageNote:
      'Compare true usable space cost across residential or commercial listings quoting Super Built-Up rates.',
    tags: ['carpet-area', 'rera', 'super-builtup', 'real-estate', 'sqft'],
  },

  // 14. Project Management (2)
  {
    id: 'pert-three-point-estimate',
    name: 'PERT 3-Point Duration & Risk Estimator',
    sector: 'Project Management',
    shortDescription:
      'Calculate PERT Expected Duration (O + 4M + P)/6, schedule standard deviation, and 95% confidence timeline.',
    usageNote:
      'Replace single-number project guesses with weighted Optimistic, Most Likely, and Pessimistic schedules.',
    tags: ['pert', 'project-management', 'schedule', 'estimation', 'pmp'],
  },
  {
    id: 'sprint-velocity-capacity',
    name: 'Agile Sprint Capacity & Commitment Planner',
    sector: 'Project Management',
    shortDescription:
      'Calculate realistic sprint story-point capacity from contributor count, working days, PTO, and focus factor.',
    usageNote:
      'Adjust raw engineering days for meetings and unplanned work before locking sprint commitments.',
    tags: ['agile', 'sprint', 'velocity', 'scrum', 'capacity'],
  },

  // 15. Logistics (2)
  {
    id: 'dimensional-weight-calc',
    name: 'Air & Courier Dimensional Weight Calculator',
    sector: 'Logistics',
    shortDescription:
      'Compute volumetric weight (L × W × H / divisor) vs. actual scale weight to determine carrier billable weight.',
    usageNote:
      'Enter carton dimensions in centimeters, actual kg weight, and carrier divisor (5000 air/express standard).',
    tags: ['dimensional-weight', 'volumetric', 'shipping', 'logistics', 'courier'],
  },
  {
    id: 'container-cbm-load-calc',
    name: 'Freight CBM & Container Fill Estimator',
    sector: 'Logistics',
    shortDescription:
      'Calculate single-carton and total shipment Cubic Meters (CBM) and utilization % for 20ft and 40ft containers.',
    usageNote:
      'Plan pallet/carton shipments against standard practical container load capacities (28 CBM / 58 CBM).',
    tags: ['cbm', 'container', 'freight', 'logistics', 'cargo'],
  },

  // 16. Education (2)
  {
    id: 'final-exam-target-score',
    name: 'Final Exam Target Score Calculator',
    sector: 'Education',
    shortDescription:
      'Calculate the exact percentage required on a weighted final exam to achieve your desired semester course grade.',
    usageNote:
      'Enter your current coursework grade, final exam weighting %, and target final average.',
    popular: true,
    tags: ['final-exam', 'grade', 'education', 'students', 'academic'],
  },
  {
    id: 'cgpa-percentage-scale',
    name: '10-Point CGPA to Percentage & GPA Scale',
    sector: 'Education',
    shortDescription:
      'Convert 10.0-scale CGPA into equivalent percentage using institutional multipliers and proportional 4.0 GPA.',
    usageNote:
      'Select your institution multiplier (default 9.5) to translate CGPA transcripts for applications.',
    tags: ['cgpa', 'percentage', 'gpa', 'transcript', 'education'],
  },

  // 17. IT (2)
  {
    id: 'raid-usable-capacity',
    name: 'RAID Usable Storage & Redundancy Estimator',
    sector: 'IT',
    shortDescription:
      'Calculate usable TB/TiB storage capacity, array efficiency %, and drive fault tolerance for RAID 0, 1, 5, 6, and 10.',
    usageNote:
      'Compare parity overhead and hardware fault tolerance before provisioning NAS or server disk arrays.',
    tags: ['raid', 'storage', 'nas', 'infrastructure', 'it'],
  },
  {
    id: 'cloud-egress-bandwidth',
    name: 'Cloud Storage & Egress Cost Estimator',
    sector: 'IT',
    shortDescription:
      'Model monthly object storage vs. internet outbound egress bandwidth bills and zero-egress migration savings.',
    usageNote:
      'Separate fixed storage TB fees from variable GB egress charges to forecast cloud bandwidth costs.',
    tags: ['cloud', 'egress', 'bandwidth', 'storage', 'finops'],
  },

  // 18. Cybersecurity (2)
  {
    id: 'cvss-base-score-calc',
    name: 'CVSS v3.1 Base Severity Score Estimator',
    sector: 'Cybersecurity',
    shortDescription:
      'Calculate CVSS v3.1 Exploitability, Impact, and Base Severity scores (Low/Medium/High/Critical) locally.',
    usageNote:
      'Configure Attack Vector, Complexity, Privileges, User Interaction, and CIA impact metrics to score vulnerabilities.',
    tags: ['cvss', 'vulnerability', 'cybersecurity', 'appsec', 'triage'],
  },
  {
    id: 'keyspace-crack-time',
    name: 'Keyspace Entropy & Hash Crack Time Estimator',
    sector: 'Cybersecurity',
    shortDescription:
      'Estimate password/key entropy bits, keyspace magnitude, and median offline GPU brute-force crack duration.',
    usageNote:
      'Test charset size, secret length, and attacker hash guesses/sec to audit key resilience locally.',
    tags: ['entropy', 'brute-force', 'keyspace', 'cybersecurity', 'cracking'],
  },

  // 19. AI (2)
  {
    id: 'llm-token-api-cost',
    name: 'LLM API Token Spend & Prompt Cache Estimator',
    sector: 'AI',
    shortDescription:
      'Project daily and 30-day monthly LLM API costs from token counts, request volume, and prompt caching discounts.',
    usageNote:
      'Enter expected input/output token sizes and current per-million-token pricing to forecast AI run-rate spend.',
    popular: true,
    tags: ['llm', 'tokens', 'ai-cost', 'prompt-caching', 'finops'],
  },
  {
    id: 'llm-vram-kv-sizing',
    name: 'LLM GPU VRAM & KV Cache Sizer',
    sector: 'AI',
    shortDescription:
      'Estimate GPU VRAM memory needed for model weights (INT4/FP8/BF16), KV context cache, and multi-GPU sizing.',
    usageNote:
      'Model parameter count, quantization bit width, context window, and concurrency before renting GPUs.',
    tags: ['vram', 'kv-cache', 'quantization', 'llm', 'gpu'],
  },

  // 20. Operations (2)
  {
    id: 'oee-equipment-efficiency',
    name: 'OEE (Overall Equipment Effectiveness) Calculator',
    sector: 'Operations',
    shortDescription:
      'Compute Availability, Performance, Quality yield, composite OEE %, and primary production loss bottleneck.',
    usageNote:
      'Track shift downtime, ideal cycle speeds, and scrap defects to pinpoint line efficiency losses.',
    tags: ['oee', 'manufacturing', 'operations', 'lean', 'six-sigma'],
  },
  {
    id: 'littles-law-queue-wait',
    name: "Little's Law WIP & Queue Wait Calculator",
    sector: 'Operations',
    shortDescription:
      "Calculate average lead/wait time (W = L / λ), resource utilization (ρ), and queue stability for service workflows.",
    usageNote:
      'Apply queueing fundamentals to support desks, fulfillment lines, or engineering sprint WIP limits.',
    tags: ['littles-law', 'wip', 'queueing', 'operations', 'throughput'],
  },
];

function slugifyTopicId(sector: string, name: string): string {
  const s = sector.toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const n = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  return `${s}-${n}`;
}

function buildExpansionBusinessTools(): ToolDefinition[] {
  const out: ToolDefinition[] = [];
  const modes = [
    {
      suffix: 'template-generator',
      label: 'Template Generator',
      desc: (sector: string, name: string) =>
        `Generate copy-ready Markdown or JSON runbook templates for ${sector.toLowerCase()} ${name.toLowerCase()}.`,
      usage: (name: string) =>
        `Customize organization, owner, period, target, and export format inside ${name} (Template Generator).`,
      tag: 'template-generator',
    },
    {
      suffix: 'audit-checklist',
      label: 'Audit Checklist',
      desc: (sector: string, name: string) =>
        `Score operational readiness across five verified checkpoints for ${sector.toLowerCase()} ${name.toLowerCase()}.`,
      usage: (name: string) =>
        `Rate each verified control inside ${name} (Audit Checklist) to score readiness out of 100 and export gaps.`,
      tag: 'audit-checklist',
    },
    {
      suffix: 'sensitivity-matrix',
      label: 'Sensitivity Matrix',
      desc: (sector: string, name: string) =>
        `Model downside, base, and upside stress scenarios cleanly for ${sector.toLowerCase()} ${name.toLowerCase()}.`,
      usage: (name: string) =>
        `Configure baseline metrics and shock step % in ${name} (Sensitivity Matrix) to compare 5-point scenarios.`,
      tag: 'sensitivity-matrix',
    },
    {
      suffix: 'threshold-validator',
      label: 'Threshold Validator',
      desc: (sector: string, name: string) =>
        `Validate observed metrics against minimum floor and ceiling limits for ${sector.toLowerCase()} ${name.toLowerCase()}.`,
      usage: (name: string) =>
        `Compare observed values against floor, ceiling, and edge warning buffers in ${name} (Threshold Validator).`,
      tag: 'threshold-validator',
    },
  ] as const;

  for (const [sector, name, shortDescription] of BUSINESS_EXPANSION_TOPICS) {
    const baseId = slugifyTopicId(sector, name);
    const sectorTag = sector.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const nameTags = name
      .toLowerCase()
      .split(/[^a-z0-9]+/)
      .filter((w) => w.length >= 3)
      .slice(0, 3);

    out.push(
      buildTool({
        id: baseId,
        name,
        category: 'Business & Operations',
        subcategory: sector,
        sector,
        shortDescription,
        usageNote: `Enter ${sector.toLowerCase()} operational inputs into ${name} for instant client-side calculations and alerts.`,
        tags: [sectorTag, ...nameTags, 'business-ops'],
        icon: 'briefcase',
        engine: 'business-suite',
        presetKey: baseId,
        status: 'PUBLISHED',
      }),
    );

    for (const mode of modes) {
      const modeId = `${baseId}-${mode.suffix}`;
      out.push(
        buildTool({
          id: modeId,
          name: `${name} (${mode.label})`,
          category: 'Business & Operations',
          subcategory: sector,
          sector,
          shortDescription: mode.desc(sector, name),
          usageNote: mode.usage(name),
          tags: [sectorTag, mode.tag, ...nameTags.slice(0, 2)],
          icon: 'briefcase',
          engine: 'business-suite',
          presetKey: modeId,
          status: 'PUBLISHED',
        }),
      );
    }
  }

  return out;
}

const CORE_BUSINESS_TOOLS: ToolDefinition[] = BUSINESS_SEEDS.map((seed) =>
  buildTool({
    id: seed.id,
    name: seed.name,
    category: 'Business & Operations',
    subcategory: seed.sector,
    sector: seed.sector,
    shortDescription: seed.shortDescription,
    usageNote: seed.usageNote,
    popular: Boolean(seed.popular),
    featured: Boolean(seed.featured),
    tags: seed.tags,
    icon: 'briefcase',
    engine: 'business-suite',
    presetKey: seed.id,
    status: 'PUBLISHED',
    limitations: seed.limitations,
  }),
);

export const BUSINESS_TOOLS: ToolDefinition[] = [
  ...CORE_BUSINESS_TOOLS,
  ...buildExpansionBusinessTools(),
];
