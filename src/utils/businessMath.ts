import { computeExpansionTool, getExpansionFields } from '@/src/utils/expansion/workflowEngine';

export interface BusinessFieldDef {
  key: string;
  label: string;
  type: 'number' | 'text' | 'textarea' | 'date' | 'select';
  defaultValue: string;
  options?: Array<{ value: string; label: string }>;
  step?: string;
  min?: string;
  placeholder?: string;
}

export interface BusinessMetricRow {
  label: string;
  value: string;
  highlight?: boolean;
  tone?: 'neutral' | 'positive' | 'warning' | 'danger';
}

export interface BusinessComputationOutput {
  rows: BusinessMetricRow[];
  warnings: string[];
  codeOutput?: string;
  codeLabel?: string;
}

export type BusinessSector =
  | 'Accounting'
  | 'Finance'
  | 'GST'
  | 'Invoicing'
  | 'Sales'
  | 'CRM'
  | 'Marketing'
  | 'SEO'
  | 'HR'
  | 'Payroll'
  | 'E-commerce'
  | 'Inventory'
  | 'Real Estate'
  | 'Project Management'
  | 'Logistics'
  | 'Education'
  | 'IT'
  | 'Cybersecurity'
  | 'AI'
  | 'Operations';

function num(inputs: Record<string, string>, key: string, fallback = 0): number {
  const raw = inputs[key];
  if (raw === undefined || raw === '') return fallback;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : NaN;
}

export function fmtNum(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return Number(value.toFixed(decimals)).toLocaleString('en-US', {
    minimumFractionDigits: decimals === 0 ? 0 : undefined,
    maximumFractionDigits: decimals,
  });
}

export function fmtCurrency(value: number, symbol = '$', decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  const sign = value < 0 ? '-' : '';
  return `${sign}${symbol}${Math.abs(value).toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  })}`;
}

export function fmtPercent(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—';
  return `${value.toFixed(decimals)}%`;
}

function addDaysIso(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return 'Invalid date';
  d.setUTCDate(d.getUTCDate() + Math.round(days));
  return d.toISOString().slice(0, 10);
}

function formatDurationSeconds(sec: number): string {
  if (!Number.isFinite(sec) || sec <= 0) return '< 1 second';
  if (sec < 60) return `${sec.toFixed(1)} seconds`;
  const min = sec / 60;
  if (min < 60) return `${min.toFixed(1)} minutes`;
  const hr = min / 60;
  if (hr < 24) return `${hr.toFixed(1)} hours`;
  const days = hr / 24;
  if (days < 365.25) return `${days.toFixed(1)} days`;
  const years = days / 365.25;
  if (years < 1e6) return `${fmtNum(years, 1)} years`;
  return `${years.toExponential(2)} years`;
}

// CVSS v3.1 roundup helper (nearest 0.1 up)
function cvssRoundUp(x: number): number {
  const intInput = Math.round(x * 100000);
  if (intInput % 10000 === 0) return intInput / 100000;
  return (Math.floor(intInput / 10000) + 1) / 10;
}

export function getBusinessFields(preset: string): BusinessFieldDef[] {
  switch (preset) {
    // 1. Accounting
    case 'asset-depreciation-schedule':
      return [
        { key: 'cost', label: 'Asset purchase cost ($)', type: 'number', defaultValue: '25000', min: '0' },
        { key: 'salvage', label: 'Salvage / residual value ($)', type: 'number', defaultValue: '3000', min: '0' },
        { key: 'life', label: 'Useful life (years)', type: 'number', defaultValue: '5', min: '1' },
      ];
    case 'working-capital-dso':
      return [
        { key: 'currentAssets', label: 'Current assets ($)', type: 'number', defaultValue: '420000' },
        { key: 'currentLiabilities', label: 'Current liabilities ($)', type: 'number', defaultValue: '240000' },
        { key: 'receivables', label: 'Accounts receivable ($)', type: 'number', defaultValue: '110000' },
        { key: 'annualCreditSales', label: 'Annual credit revenue ($)', type: 'number', defaultValue: '960000' },
      ];

    // 2. Finance
    case 'startup-runway-burn':
      return [
        { key: 'cash', label: 'Cash balance on hand ($)', type: 'number', defaultValue: '650000' },
        { key: 'monthlyBurn', label: 'Gross monthly operating spend ($)', type: 'number', defaultValue: '72000' },
        { key: 'monthlyRevenue', label: 'Monthly recurring revenue ($)', type: 'number', defaultValue: '28000' },
      ];
    case 'npv-payback-calculator':
      return [
        { key: 'capex', label: 'Initial investment / CapEx ($)', type: 'number', defaultValue: '100000' },
        { key: 'annualCashFlow', label: 'Expected annual net cash flow ($)', type: 'number', defaultValue: '32000' },
        { key: 'discountRate', label: 'Annual discount rate / WACC (%)', type: 'number', defaultValue: '10' },
        { key: 'years', label: 'Projection horizon (years)', type: 'number', defaultValue: '5', min: '1' },
      ];

    // 3. GST
    case 'gst-cgst-sgst-igst':
      return [
        { key: 'amount', label: 'Taxable or gross amount (₹)', type: 'number', defaultValue: '10000' },
        {
          key: 'rate',
          label: 'GST slab rate (%)',
          type: 'select',
          defaultValue: '18',
          options: [
            { value: '5', label: '5% GST' },
            { value: '12', label: '12% GST' },
            { value: '18', label: '18% GST' },
            { value: '28', label: '28% GST' },
          ],
        },
        {
          key: 'supplyType',
          label: 'Supply type',
          type: 'select',
          defaultValue: 'intra',
          options: [
            { value: 'intra', label: 'Intrastate (CGST + SGST)' },
            { value: 'inter', label: 'Interstate (IGST)' },
          ],
        },
        {
          key: 'mode',
          label: 'Amount mode',
          type: 'select',
          defaultValue: 'exclusive',
          options: [
            { value: 'exclusive', label: 'Exclusive (add GST)' },
            { value: 'inclusive', label: 'Inclusive (extract GST)' },
          ],
        },
      ];
    case 'gst-itc-net-payable':
      return [
        { key: 'outCgst', label: 'Output CGST liability (₹)', type: 'number', defaultValue: '18000' },
        { key: 'outSgst', label: 'Output SGST liability (₹)', type: 'number', defaultValue: '18000' },
        { key: 'outIgst', label: 'Output IGST liability (₹)', type: 'number', defaultValue: '9000' },
        { key: 'itcTotal', label: 'Eligible Input Tax Credit (₹)', type: 'number', defaultValue: '31000' },
      ];

    // 4. Invoicing
    case 'invoice-line-totalizer':
      return [
        { key: 'qty1', label: 'Item 1 qty', type: 'number', defaultValue: '10' },
        { key: 'rate1', label: 'Item 1 rate ($)', type: 'number', defaultValue: '120' },
        { key: 'qty2', label: 'Item 2 qty', type: 'number', defaultValue: '4' },
        { key: 'rate2', label: 'Item 2 rate ($)', type: 'number', defaultValue: '250' },
        { key: 'discountPct', label: 'Invoice discount (%)', type: 'number', defaultValue: '5' },
        { key: 'taxPct', label: 'Tax rate (%)', type: 'number', defaultValue: '18' },
      ];
    case 'invoice-due-late-fee':
      return [
        { key: 'invoiceAmount', label: 'Invoice total ($)', type: 'number', defaultValue: '4800' },
        { key: 'issueDate', label: 'Issue date', type: 'date', defaultValue: '2026-01-15' },
        { key: 'netTerms', label: 'Payment terms (days)', type: 'number', defaultValue: '30' },
        { key: 'overdueDays', label: 'Days past due date', type: 'number', defaultValue: '18' },
        { key: 'annualApr', label: 'Annual late interest rate (%)', type: 'number', defaultValue: '18' },
      ];

    // 5. Sales
    case 'sales-pipeline-coverage':
      return [
        { key: 'quota', label: 'Quarterly revenue quota ($)', type: 'number', defaultValue: '250000' },
        { key: 'discoveryPipe', label: 'Discovery stage pipeline (20% prob, $)', type: 'number', defaultValue: '300000' },
        { key: 'proposalPipe', label: 'Proposal stage pipeline (50% prob, $)', type: 'number', defaultValue: '220000' },
        { key: 'commitPipe', label: 'Commit stage pipeline (80% prob, $)', type: 'number', defaultValue: '110000' },
      ];
    case 'discount-margin-floor':
      return [
        { key: 'unitPrice', label: 'List selling price ($)', type: 'number', defaultValue: '200' },
        { key: 'unitCost', label: 'Unit COGS / delivery cost ($)', type: 'number', defaultValue: '120' },
        { key: 'discountPct', label: 'Proposed customer discount (%)', type: 'number', defaultValue: '15' },
      ];

    // 6. CRM
    case 'saas-ltv-cac-ratio':
      return [
        { key: 'arpa', label: 'Monthly ARPA / account ($)', type: 'number', defaultValue: '199' },
        { key: 'grossMarginPct', label: 'Gross margin (%)', type: 'number', defaultValue: '80' },
        { key: 'monthlyChurnPct', label: 'Monthly logo churn (%)', type: 'number', defaultValue: '2.5' },
        { key: 'cac', label: 'Customer Acquisition Cost ($)', type: 'number', defaultValue: '1200' },
      ];
    case 'nrr-churn-retention':
      return [
        { key: 'startingMrr', label: 'Starting MRR ($)', type: 'number', defaultValue: '80000' },
        { key: 'expansionMrr', label: 'Expansion MRR ($)', type: 'number', defaultValue: '9500' },
        { key: 'contractionMrr', label: 'Contraction / downgrade MRR ($)', type: 'number', defaultValue: '2200' },
        { key: 'churnedMrr', label: 'Churned MRR ($)', type: 'number', defaultValue: '3100' },
      ];

    // 7. Marketing
    case 'roas-breakeven-cpa':
      return [
        { key: 'adSpend', label: 'Total ad spend ($)', type: 'number', defaultValue: '5000' },
        { key: 'adRevenue', label: 'Attributed ad revenue ($)', type: 'number', defaultValue: '18500' },
        { key: 'conversions', label: 'Purchases / conversions', type: 'number', defaultValue: '140' },
        { key: 'grossMarginPct', label: 'Product gross margin (%)', type: 'number', defaultValue: '60' },
      ];
    case 'campaign-funnel-roi':
      return [
        { key: 'impressions', label: 'Ad impressions', type: 'number', defaultValue: '150000' },
        { key: 'clicks', label: 'Clicks', type: 'number', defaultValue: '3600' },
        { key: 'leads', label: 'Qualified leads (SQL)', type: 'number', defaultValue: '180' },
        { key: 'deals', label: 'Closed deals', type: 'number', defaultValue: '24' },
        { key: 'dealValue', label: 'Avg deal value ($)', type: 'number', defaultValue: '950' },
        { key: 'campaignCost', label: 'Campaign total cost ($)', type: 'number', defaultValue: '6500' },
      ];

    // 8. SEO
    case 'serp-title-meta-audit':
      return [
        {
          key: 'seoTitle',
          label: 'Page title tag',
          type: 'text',
          defaultValue: 'GST Invoice Split Calculator – Free Browser Utility | ARNZO',
        },
        {
          key: 'metaDesc',
          label: 'Meta description',
          type: 'textarea',
          defaultValue:
            'Calculate CGST, SGST, or IGST splits on exclusive or inclusive GST invoices instantly inside your browser with zero uploads.',
        },
      ];
    case 'faq-schema-jsonld-builder':
      return [
        { key: 'q1', label: 'Question 1', type: 'text', defaultValue: 'How is GST split between CGST and SGST?' },
        {
          key: 'a1',
          label: 'Answer 1',
          type: 'textarea',
          defaultValue: 'Intrastate supplies split the GST slab evenly into 50% CGST and 50% SGST.',
        },
        { key: 'q2', label: 'Question 2', type: 'text', defaultValue: 'Does this calculator upload my invoice amounts?' },
        {
          key: 'a2',
          label: 'Answer 2',
          type: 'textarea',
          defaultValue: 'No. Every calculation executes locally in browser memory with zero network uploads.',
        },
      ];

    // 9. HR
    case 'employee-attrition-cost':
      return [
        { key: 'startHeadcount', label: 'Headcount at period start', type: 'number', defaultValue: '120' },
        { key: 'endHeadcount', label: 'Headcount at period end', type: 'number', defaultValue: '128' },
        { key: 'separations', label: 'Total employee departures', type: 'number', defaultValue: '14' },
        { key: 'avgSalary', label: 'Average annual salary ($)', type: 'number', defaultValue: '75000' },
        { key: 'replacementPct', label: 'Replacement cost (% of salary)', type: 'number', defaultValue: '50' },
      ];
    case 'notice-period-pto-payout':
      return [
        { key: 'resignDate', label: 'Resignation notice date', type: 'date', defaultValue: '2026-03-01' },
        { key: 'noticeDays', label: 'Contract notice period (days)', type: 'number', defaultValue: '60' },
        { key: 'annualBase', label: 'Annual base salary ($)', type: 'number', defaultValue: '84000' },
        { key: 'unusedPtoDays', label: 'Unused encashable PTO days', type: 'number', defaultValue: '11' },
      ];

    // 10. Payroll
    case 'ctc-takehome-estimator':
      return [
        { key: 'annualCtc', label: 'Annual Cost to Company (₹)', type: 'number', defaultValue: '1200000' },
        { key: 'basicPct', label: 'Basic pay (% of CTC)', type: 'number', defaultValue: '40' },
        { key: 'pfRatePct', label: 'Employee + Employer PF (% of Basic each)', type: 'number', defaultValue: '12' },
        { key: 'effectiveTaxPct', label: 'Estimated effective income tax (%)', type: 'number', defaultValue: '8' },
      ];
    case 'contractor-vs-fte-cost':
      return [
        { key: 'fteSalary', label: 'FTE annual base salary ($)', type: 'number', defaultValue: '95000' },
        { key: 'burdenPct', label: 'Benefits, payroll tax & overhead (%)', type: 'number', defaultValue: '24' },
        { key: 'contractorHourly', label: 'Contractor hourly rate ($)', type: 'number', defaultValue: '75' },
        { key: 'annualHours', label: 'Engaged billable hours / year', type: 'number', defaultValue: '1600' },
      ];

    // 11. E-commerce
    case 'marketplace-net-margin':
      return [
        { key: 'salePrice', label: 'Customer selling price ($)', type: 'number', defaultValue: '49.99' },
        { key: 'cogs', label: 'Product landed cost COGS ($)', type: 'number', defaultValue: '14.50' },
        { key: 'commissionPct', label: 'Marketplace fee (%)', type: 'number', defaultValue: '15' },
        { key: 'paymentPct', label: 'Payment gateway fee (%)', type: 'number', defaultValue: '2.9' },
        { key: 'shippingCost', label: 'Fulfillment & shipping ($)', type: 'number', defaultValue: '6.25' },
        { key: 'returnRatePct', label: 'Return / RTO reserve (%)', type: 'number', defaultValue: '4' },
      ];
    case 'aov-bundle-lift':
      return [
        { key: 'monthlyOrders', label: 'Monthly orders', type: 'number', defaultValue: '1400' },
        { key: 'currentAov', label: 'Current Average Order Value ($)', type: 'number', defaultValue: '54' },
        { key: 'targetAov', label: 'Projected AOV after bundle/threshold ($)', type: 'number', defaultValue: '66' },
        { key: 'grossMarginPct', label: 'Gross margin (%)', type: 'number', defaultValue: '58' },
        { key: 'shippingSubsidy', label: 'Extra free-shipping subsidy/order ($)', type: 'number', defaultValue: '2.50' },
      ];

    // 12. Inventory
    case 'eoq-reorder-point':
      return [
        { key: 'annualDemand', label: 'Annual unit demand (D)', type: 'number', defaultValue: '12000' },
        { key: 'orderCost', label: 'Fixed ordering cost / PO ($)', type: 'number', defaultValue: '85' },
        { key: 'holdingCost', label: 'Annual holding cost / unit ($)', type: 'number', defaultValue: '4.5' },
        { key: 'leadTimeDays', label: 'Supplier lead time (days)', type: 'number', defaultValue: '12' },
        { key: 'safetyStock', label: 'Safety stock buffer (units)', type: 'number', defaultValue: '250' },
      ];
    case 'safety-stock-dsi':
      return [
        { key: 'avgDailyDemand', label: 'Average daily sales (units)', type: 'number', defaultValue: '45' },
        { key: 'maxDailyDemand', label: 'Peak daily sales (units)', type: 'number', defaultValue: '75' },
        { key: 'avgLeadDays', label: 'Average lead time (days)', type: 'number', defaultValue: '10' },
        { key: 'maxLeadDays', label: 'Worst-case lead time (days)', type: 'number', defaultValue: '15' },
        { key: 'onHandUnits', label: 'Current on-hand inventory (units)', type: 'number', defaultValue: '1800' },
      ];

    // 13. Real Estate
    case 'rental-yield-cap-rate':
      return [
        { key: 'propertyPrice', label: 'Property purchase price ($)', type: 'number', defaultValue: '450000' },
        { key: 'monthlyRent', label: 'Monthly gross rent ($)', type: 'number', defaultValue: '3100' },
        { key: 'vacancyPct', label: 'Expected vacancy allowance (%)', type: 'number', defaultValue: '5' },
        { key: 'annualOpEx', label: 'Annual HOA, tax, insurance & maintenance ($)', type: 'number', defaultValue: '7800' },
      ];
    case 'carpet-super-builtup-area':
      return [
        { key: 'carpetSqFt', label: 'RERA Carpet Area (sq ft)', type: 'number', defaultValue: '1150' },
        { key: 'loadingPct', label: 'Builder loading factor (%)', type: 'number', defaultValue: '28' },
        { key: 'quotedPriceSqFt', label: 'Quoted rate per Super Built-Up sq ft', type: 'number', defaultValue: '9200' },
      ];

    // 14. Project Management
    case 'pert-three-point-estimate':
      return [
        { key: 'optimistic', label: 'Optimistic duration O (days)', type: 'number', defaultValue: '8' },
        { key: 'likely', label: 'Most likely duration M (days)', type: 'number', defaultValue: '14' },
        { key: 'pessimistic', label: 'Pessimistic duration P (days)', type: 'number', defaultValue: '26' },
      ];
    case 'sprint-velocity-capacity':
      return [
        { key: 'engineers', label: 'Contributors in sprint', type: 'number', defaultValue: '6' },
        { key: 'sprintWorkDays', label: 'Working days in sprint', type: 'number', defaultValue: '10' },
        { key: 'ptoDays', label: 'Total team PTO/holiday days', type: 'number', defaultValue: '4' },
        { key: 'focusPct', label: 'Engineering focus factor (%)', type: 'number', defaultValue: '75' },
        { key: 'ptsPerIdealDay', label: 'Avg points per ideal focus day', type: 'number', defaultValue: '0.85', step: '0.05' },
      ];

    // 15. Logistics
    case 'dimensional-weight-calc':
      return [
        { key: 'lengthCm', label: 'Box length (cm)', type: 'number', defaultValue: '50' },
        { key: 'widthCm', label: 'Box width (cm)', type: 'number', defaultValue: '40' },
        { key: 'heightCm', label: 'Box height (cm)', type: 'number', defaultValue: '30' },
        { key: 'actualKg', label: 'Actual deadweight (kg)', type: 'number', defaultValue: '9.5', step: '0.1' },
        { key: 'divisor', label: 'Carrier volumetric divisor (5000 standard)', type: 'number', defaultValue: '5000' },
      ];
    case 'container-cbm-load-calc':
      return [
        { key: 'cartonL', label: 'Carton length (cm)', type: 'number', defaultValue: '60' },
        { key: 'cartonW', label: 'Carton width (cm)', type: 'number', defaultValue: '40' },
        { key: 'cartonH', label: 'Carton height (cm)', type: 'number', defaultValue: '35' },
        { key: 'cartonQty', label: 'Total cartons', type: 'number', defaultValue: '240' },
      ];

    // 16. Education
    case 'final-exam-target-score':
      return [
        { key: 'currentGrade', label: 'Current coursework average (%)', type: 'number', defaultValue: '84.5', step: '0.1' },
        { key: 'finalWeight', label: 'Final exam weight (% of total grade)', type: 'number', defaultValue: '30' },
        { key: 'targetGrade', label: 'Desired final course grade (%)', type: 'number', defaultValue: '90' },
      ];
    case 'cgpa-percentage-scale':
      return [
        { key: 'cgpa', label: 'CGPA (0.0 – 10.0 scale)', type: 'number', defaultValue: '8.65', step: '0.01' },
        { key: 'multiplier', label: 'Institutional conversion multiplier', type: 'number', defaultValue: '9.5', step: '0.1' },
      ];

    // 17. IT
    case 'raid-usable-capacity':
      return [
        {
          key: 'raidLevel',
          label: 'RAID level',
          type: 'select',
          defaultValue: 'raid5',
          options: [
            { value: 'raid0', label: 'RAID 0 (Striping)' },
            { value: 'raid1', label: 'RAID 1 (Mirroring)' },
            { value: 'raid5', label: 'RAID 5 (Single Parity)' },
            { value: 'raid6', label: 'RAID 6 (Dual Parity)' },
            { value: 'raid10', label: 'RAID 10 (Mirrored Stripe)' },
          ],
        },
        { key: 'driveCount', label: 'Number of drives', type: 'number', defaultValue: '6', min: '2' },
        { key: 'driveTb', label: 'Single drive size (TB)', type: 'number', defaultValue: '8' },
      ];
    case 'cloud-egress-bandwidth':
      return [
        { key: 'storageTb', label: 'Object storage footprint (TB)', type: 'number', defaultValue: '15' },
        { key: 'storageRate', label: 'Storage price ($ / TB / mo)', type: 'number', defaultValue: '15' },
        { key: 'egressGb', label: 'Monthly internet egress (GB)', type: 'number', defaultValue: '2500' },
        { key: 'egressRate', label: 'Egress rate ($ / GB)', type: 'number', defaultValue: '0.09', step: '0.01' },
      ];

    // 18. Cybersecurity
    case 'cvss-base-score-calc':
      return [
        {
          key: 'av',
          label: 'Attack Vector (AV)',
          type: 'select',
          defaultValue: '0.85',
          options: [
            { value: '0.85', label: 'Network (N)' },
            { value: '0.62', label: 'Adjacent (A)' },
            { value: '0.55', label: 'Local (L)' },
            { value: '0.2', label: 'Physical (P)' },
          ],
        },
        {
          key: 'ac',
          label: 'Attack Complexity (AC)',
          type: 'select',
          defaultValue: '0.77',
          options: [
            { value: '0.77', label: 'Low (L)' },
            { value: '0.44', label: 'High (H)' },
          ],
        },
        {
          key: 'pr',
          label: 'Privileges Required (PR)',
          type: 'select',
          defaultValue: '0.85',
          options: [
            { value: '0.85', label: 'None (N)' },
            { value: '0.62', label: 'Low (L)' },
            { value: '0.27', label: 'High (H)' },
          ],
        },
        {
          key: 'ui',
          label: 'User Interaction (UI)',
          type: 'select',
          defaultValue: '0.85',
          options: [
            { value: '0.85', label: 'None (N)' },
            { value: '0.62', label: 'Required (R)' },
          ],
        },
        {
          key: 'cia',
          label: 'CIA Impact Triad (C / I / A uniform)',
          type: 'select',
          defaultValue: '0.56',
          options: [
            { value: '0.56', label: 'High Impact (H/H/H)' },
            { value: '0.22', label: 'Low Impact (L/L/L)' },
            { value: '0', label: 'None (N/N/N)' },
          ],
        },
      ];
    case 'keyspace-crack-time':
      return [
        { key: 'charsetSize', label: 'Character set size (e.g. 62, 94, 16)', type: 'number', defaultValue: '94' },
        { key: 'length', label: 'Secret / key length (chars)', type: 'number', defaultValue: '12' },
        { key: 'guessesPerSec', label: 'Attacker guesses per second', type: 'number', defaultValue: '100000000000' },
      ];

    // 19. AI
    case 'llm-token-api-cost':
      return [
        { key: 'dailyRequests', label: 'Requests per day', type: 'number', defaultValue: '5000' },
        { key: 'inputTokens', label: 'Avg input tokens / request', type: 'number', defaultValue: '1800' },
        { key: 'outputTokens', label: 'Avg output tokens / request', type: 'number', defaultValue: '450' },
        { key: 'inputPricePerM', label: 'Input price ($ / 1M tokens)', type: 'number', defaultValue: '0.30', step: '0.01' },
        { key: 'outputPricePerM', label: 'Output price ($ / 1M tokens)', type: 'number', defaultValue: '2.50', step: '0.01' },
      ];
    case 'llm-vram-kv-sizing':
      return [
        { key: 'paramsB', label: 'Model parameters (Billions)', type: 'number', defaultValue: '8' },
        {
          key: 'bits',
          label: 'Weight precision (quantization)',
          type: 'select',
          defaultValue: '4',
          options: [
            { value: '4', label: 'INT4 / Q4 (4-bit)' },
            { value: '8', label: 'FP8 / INT8 (8-bit)' },
            { value: '16', label: 'BF16 / FP16 (16-bit)' },
          ],
        },
        { key: 'contextK', label: 'Context window (k tokens)', type: 'number', defaultValue: '32' },
        { key: 'batchSize', label: 'Concurrent batch sequences', type: 'number', defaultValue: '4' },
      ];

    // 20. Operations
    case 'oee-equipment-efficiency':
      return [
        { key: 'plannedMin', label: 'Planned production time (min)', type: 'number', defaultValue: '480' },
        { key: 'downtimeMin', label: 'Unplanned + changeover downtime (min)', type: 'number', defaultValue: '42' },
        { key: 'idealCycleSec', label: 'Ideal cycle time per unit (sec)', type: 'number', defaultValue: '12' },
        { key: 'totalUnits', label: 'Total units produced', type: 'number', defaultValue: '1920' },
        { key: 'defectUnits', label: 'Rejected / scrap units', type: 'number', defaultValue: '38' },
      ];
    case 'littles-law-queue-wait':
      return [
        { key: 'arrivalRateHr', label: 'Incoming arrival rate λ (items / hr)', type: 'number', defaultValue: '42' },
        { key: 'serviceRateHr', label: 'Total team capacity μ (items / hr)', type: 'number', defaultValue: '50' },
        { key: 'currentWip', label: 'Current Work-In-Progress WIP (items)', type: 'number', defaultValue: '28' },
      ];

    default:
      return (
        getExpansionFields(preset) ?? [
          { key: 'val', label: 'Input value', type: 'number', defaultValue: '100' },
        ]
      );
  }
}

export function computeBusinessTool(
  preset: string,
  inputs: Record<string, string>,
): BusinessComputationOutput {
  const warnings: string[] = [];

  switch (preset) {
    // 1. Accounting
    case 'asset-depreciation-schedule': {
      const cost = num(inputs, 'cost');
      const salvage = num(inputs, 'salvage');
      const life = Math.floor(num(inputs, 'life'));
      if (cost < 0 || salvage < 0 || life < 1) {
        warnings.push('Cost and salvage must be >= 0 and useful life >= 1 year.');
        return { rows: [], warnings };
      }
      if (salvage > cost) {
        warnings.push('Salvage value exceeds purchase cost; depreciable base clamped to 0.');
      }
      const depreciable = Math.max(0, cost - salvage);
      const slAnnual = depreciable / life;
      const ddbRate = (2 / life) * 100;
      const ddbYear1 = Math.min(depreciable, cost * (2 / life));
      return {
        rows: [
          { label: 'Depreciable asset base', value: fmtCurrency(depreciable) },
          { label: 'Straight-line annual depreciation', value: fmtCurrency(slAnnual), highlight: true },
          { label: 'Straight-line monthly charge', value: fmtCurrency(slAnnual / 12) },
          { label: 'Double-declining rate (%)', value: fmtPercent(ddbRate) },
          { label: 'Double-declining Year 1 expense', value: fmtCurrency(ddbYear1) },
          { label: 'Year 1 ending book value (DDB)', value: fmtCurrency(cost - ddbYear1) },
        ],
        warnings,
      };
    }

    case 'working-capital-dso': {
      const ca = num(inputs, 'currentAssets');
      const cl = num(inputs, 'currentLiabilities');
      const ar = num(inputs, 'receivables');
      const sales = num(inputs, 'annualCreditSales');
      const nwc = ca - cl;
      const currentRatio = cl > 0 ? ca / cl : Infinity;
      const dso = sales > 0 ? (ar / sales) * 365 : Infinity;
      if (nwc < 0) warnings.push('Negative net working capital: short-term liabilities exceed current assets.');
      if (Number.isFinite(currentRatio) && currentRatio < 1) {
        warnings.push('Current ratio below 1.0 signals tight near-term liquidity.');
      }
      return {
        rows: [
          { label: 'Net Working Capital', value: fmtCurrency(nwc), highlight: true, tone: nwc >= 0 ? 'positive' : 'danger' },
          { label: 'Current Ratio', value: Number.isFinite(currentRatio) ? `${fmtNum(currentRatio, 2)}x` : '∞ (0 liabilities)' },
          { label: 'Days Sales Outstanding (DSO)', value: Number.isFinite(dso) ? `${fmtNum(dso, 1)} days` : 'N/A (0 sales)' },
          { label: 'Receivables % of Current Assets', value: ca > 0 ? fmtPercent((ar / ca) * 100) : '—' },
        ],
        warnings,
      };
    }

    // 2. Finance
    case 'startup-runway-burn': {
      const cash = num(inputs, 'cash');
      const burn = num(inputs, 'monthlyBurn');
      const rev = num(inputs, 'monthlyRevenue');
      const netBurn = burn - rev;
      if (cash < 0) warnings.push('Cash balance is negative.');
      const isDefaultAlive = netBurn <= 0 && cash >= 0;
      const runwayMonths = netBurn > 0 ? Math.max(0, cash / netBurn) : Infinity;
      const cutBurn = Math.max(0, burn * 0.8 - rev);
      const cutRunway = cutBurn > 0 ? Math.max(0, cash / cutBurn) : Infinity;
      if (Number.isFinite(runwayMonths) && runwayMonths < 6) {
        warnings.push('Runway under 6 months: consider cost cuts or bridge financing immediately.');
      }
      const zeroDate = Number.isFinite(runwayMonths)
        ? addDaysIso(new Date().toISOString().slice(0, 10), runwayMonths * 30.4375)
        : 'Cash-flow positive';
      return {
        rows: [
          { label: 'Net monthly burn', value: netBurn > 0 ? fmtCurrency(netBurn) : `+${fmtCurrency(Math.abs(netBurn))} net surplus`, highlight: true, tone: isDefaultAlive ? 'positive' : runwayMonths < 6 ? 'danger' : 'neutral' },
          { label: 'Estimated cash runway', value: isDefaultAlive ? 'Infinite (Profitable)' : `${fmtNum(runwayMonths, 1)} months` },
          { label: 'Projected zero-cash date', value: zeroDate },
          { label: 'Runway with 20% spend cut', value: cutBurn <= 0 ? 'Infinite (Profitable)' : `${fmtNum(cutRunway, 1)} months` },
        ],
        warnings,
      };
    }

    case 'npv-payback-calculator': {
      const capex = num(inputs, 'capex');
      const cf = num(inputs, 'annualCashFlow');
      const r = num(inputs, 'discountRate') / 100;
      const years = Math.max(1, Math.min(50, Math.floor(num(inputs, 'years'))));
      if (capex <= 0) warnings.push('Initial CapEx should be greater than 0 for Profitability Index.');
      let pvTotal = 0;
      for (let t = 1; t <= years; t++) {
        pvTotal += cf / Math.pow(1 + r, t);
      }
      const npv = pvTotal - capex;
      const payback = cf > 0 ? capex / cf : Infinity;
      const pi = capex > 0 ? pvTotal / capex : NaN;
      if (npv < 0) warnings.push('Negative NPV indicates returns fall below the discount hurdle rate.');
      return {
        rows: [
          { label: 'Net Present Value (NPV)', value: fmtCurrency(npv), highlight: true, tone: npv >= 0 ? 'positive' : 'danger' },
          { label: 'Present Value of cash inflows', value: fmtCurrency(pvTotal) },
          { label: 'Simple Payback Period', value: Number.isFinite(payback) ? `${fmtNum(payback, 2)} years` : 'Never (CF <= 0)' },
          { label: 'Profitability Index (PI)', value: Number.isFinite(pi) ? `${fmtNum(pi, 2)}x` : '—' },
        ],
        warnings,
      };
    }

    // 3. GST
    case 'gst-cgst-sgst-igst': {
      const amount = num(inputs, 'amount');
      const rate = num(inputs, 'rate');
      const supply = inputs.supplyType || 'intra';
      const mode = inputs.mode || 'exclusive';
      if (amount < 0) warnings.push('Amount cannot be negative.');
      const base = mode === 'inclusive' ? amount / (1 + rate / 100) : amount;
      const gst = mode === 'inclusive' ? amount - base : amount * (rate / 100);
      const gross = base + gst;
      return {
        rows: [
          { label: 'Taxable base value', value: fmtCurrency(base, '₹') },
          ...(supply === 'intra'
            ? [
                { label: `CGST (${rate / 2}%)`, value: fmtCurrency(gst / 2, '₹') },
                { label: `SGST (${rate / 2}%)`, value: fmtCurrency(gst / 2, '₹') },
              ]
            : [{ label: `IGST (${rate}%)`, value: fmtCurrency(gst, '₹') }]),
          { label: 'Total GST tax', value: fmtCurrency(gst, '₹') },
          { label: 'Gross invoice total', value: fmtCurrency(gross, '₹'), highlight: true },
        ],
        warnings,
      };
    }

    case 'gst-itc-net-payable': {
      const outCgst = Math.max(0, num(inputs, 'outCgst'));
      const outSgst = Math.max(0, num(inputs, 'outSgst'));
      const outIgst = Math.max(0, num(inputs, 'outIgst'));
      const itc = Math.max(0, num(inputs, 'itcTotal'));
      const totalOutput = outCgst + outSgst + outIgst;
      const netPayable = Math.max(0, totalOutput - itc);
      const carryForward = Math.max(0, itc - totalOutput);
      const utilizationPct = totalOutput > 0 ? Math.min(100, (itc / totalOutput) * 100) : 0;
      return {
        rows: [
          { label: 'Total output GST liability', value: fmtCurrency(totalOutput, '₹') },
          { label: 'Input Tax Credit applied', value: fmtCurrency(Math.min(totalOutput, itc), '₹') },
          { label: 'Net cash GST payable', value: fmtCurrency(netPayable, '₹'), highlight: true, tone: netPayable === 0 ? 'positive' : 'neutral' },
          { label: 'Excess ITC carried forward', value: fmtCurrency(carryForward, '₹') },
          { label: 'ITC tax offset coverage', value: fmtPercent(utilizationPct) },
        ],
        warnings,
      };
    }

    // 4. Invoicing
    case 'invoice-line-totalizer': {
      const q1 = num(inputs, 'qty1');
      const r1 = num(inputs, 'rate1');
      const q2 = num(inputs, 'qty2');
      const r2 = num(inputs, 'rate2');
      const disc = num(inputs, 'discountPct');
      const tax = num(inputs, 'taxPct');
      if (disc < 0 || disc > 100) warnings.push('Discount percentage should be between 0% and 100%.');
      const sub1 = q1 * r1;
      const sub2 = q2 * r2;
      const grossSub = sub1 + sub2;
      const discountAmt = grossSub * (Math.min(100, Math.max(0, disc)) / 100);
      const taxable = grossSub - discountAmt;
      const taxAmt = taxable * (Math.max(0, tax) / 100);
      const grand = taxable + taxAmt;
      return {
        rows: [
          { label: 'Line 1 subtotal', value: fmtCurrency(sub1) },
          { label: 'Line 2 subtotal', value: fmtCurrency(sub2) },
          { label: 'Discount deducted', value: `-${fmtCurrency(discountAmt)}` },
          { label: 'Taxable net subtotal', value: fmtCurrency(taxable) },
          { label: `Tax (${fmtNum(tax, 1)}%)`, value: fmtCurrency(taxAmt) },
          { label: 'Grand invoice total', value: fmtCurrency(grand), highlight: true },
        ],
        warnings,
      };
    }

    case 'invoice-due-late-fee': {
      const amt = num(inputs, 'invoiceAmount');
      const issueDate = inputs.issueDate || '2026-01-15';
      const netTerms = num(inputs, 'netTerms');
      const overdue = Math.max(0, num(inputs, 'overdueDays'));
      const apr = Math.max(0, num(inputs, 'annualApr')) / 100;
      const dueDate = addDaysIso(issueDate, netTerms);
      const interest = amt * apr * (overdue / 365);
      const totalDue = amt + interest;
      return {
        rows: [
          { label: 'Contractual due date', value: dueDate },
          { label: 'Overdue days accrued', value: `${fmtNum(overdue, 0)} days` },
          { label: 'Daily interest accrual', value: fmtCurrency((amt * apr) / 365) },
          { label: 'Total late fee accrued', value: fmtCurrency(interest) },
          { label: 'Updated total balance due', value: fmtCurrency(totalDue), highlight: true, tone: overdue > 0 ? 'warning' : 'positive' },
        ],
        warnings,
      };
    }

    // 5. Sales
    case 'sales-pipeline-coverage': {
      const quota = num(inputs, 'quota');
      const d = num(inputs, 'discoveryPipe');
      const p = num(inputs, 'proposalPipe');
      const c = num(inputs, 'commitPipe');
      const unweighted = d + p + c;
      const weighted = d * 0.2 + p * 0.5 + c * 0.8;
      const coverage = quota > 0 ? unweighted / quota : Infinity;
      const weightedCoverage = quota > 0 ? weighted / quota : Infinity;
      const gap = quota - weighted;
      if (weighted < quota) {
        warnings.push('Weighted pipeline is below quota — add top-of-funnel opportunities.');
      }
      return {
        rows: [
          { label: 'Weighted expected revenue', value: fmtCurrency(weighted), highlight: true, tone: weighted >= quota ? 'positive' : 'warning' },
          { label: 'Total unweighted pipeline', value: fmtCurrency(unweighted) },
          { label: 'Gross pipeline coverage', value: Number.isFinite(coverage) ? `${fmtNum(coverage, 2)}x` : '∞' },
          { label: 'Weighted quota coverage', value: Number.isFinite(weightedCoverage) ? `${fmtNum(weightedCoverage, 2)}x` : '∞' },
          { label: gap > 0 ? 'Weighted quota shortfall' : 'Weighted buffer above quota', value: fmtCurrency(Math.abs(gap)) },
        ],
        warnings,
      };
    }

    case 'discount-margin-floor': {
      const price = num(inputs, 'unitPrice');
      const cost = num(inputs, 'unitCost');
      const disc = num(inputs, 'discountPct');
      const discountedPrice = price * (1 - disc / 100);
      const origProfit = price - cost;
      const newProfit = discountedPrice - cost;
      const origMargin = price > 0 ? (origProfit / price) * 100 : 0;
      const newMargin = discountedPrice > 0 ? (newProfit / discountedPrice) * 100 : -100;
      const maxDiscountPct = price > 0 ? Math.max(0, ((price - cost) / price) * 100) : 0;
      const volumeLiftPct = newProfit > 0 ? (origProfit / newProfit - 1) * 100 : Infinity;
      if (newProfit <= 0) {
        warnings.push('Alert: Discount breaches cost floor — every discounted unit loses money.');
      }
      return {
        rows: [
          { label: 'Discounted unit price', value: fmtCurrency(discountedPrice) },
          { label: 'Original gross margin', value: `${fmtPercent(origMargin)} (${fmtCurrency(origProfit)}/unit)` },
          { label: 'Post-discount gross margin', value: `${fmtPercent(newMargin)} (${fmtCurrency(newProfit)}/unit)`, highlight: true, tone: newProfit > 0 ? 'neutral' : 'danger' },
          { label: 'Break-even max discount floor', value: fmtPercent(maxDiscountPct) },
          { label: 'Extra unit volume needed to match profit', value: Number.isFinite(volumeLiftPct) ? `+${fmtPercent(volumeLiftPct)}` : 'Impossible (negative margin)' },
        ],
        warnings,
      };
    }

    // 6. CRM
    case 'saas-ltv-cac-ratio': {
      const arpa = num(inputs, 'arpa');
      const gm = num(inputs, 'grossMarginPct') / 100;
      const churn = num(inputs, 'monthlyChurnPct') / 100;
      const cac = num(inputs, 'cac');
      if (churn <= 0) {
        warnings.push('Monthly churn must be greater than 0% for finite customer lifetime.');
        return { rows: [], warnings };
      }
      const lifetimeMonths = 1 / churn;
      const monthlyGp = arpa * gm;
      const ltv = monthlyGp * lifetimeMonths;
      const ltvCac = cac > 0 ? ltv / cac : Infinity;
      const paybackMonths = monthlyGp > 0 ? cac / monthlyGp : Infinity;
      if (Number.isFinite(ltvCac) && ltvCac < 3) {
        warnings.push('LTV:CAC ratio under 3.0x indicates constrained unit economics.');
      }
      return {
        rows: [
          { label: 'Gross-margin customer LTV', value: fmtCurrency(ltv), highlight: true },
          { label: 'LTV : CAC ratio', value: Number.isFinite(ltvCac) ? `${fmtNum(ltvCac, 2)}x` : '∞', tone: ltvCac >= 3 ? 'positive' : 'warning' },
          { label: 'CAC payback period', value: Number.isFinite(paybackMonths) ? `${fmtNum(paybackMonths, 1)} months` : '—' },
          { label: 'Expected customer lifespan', value: `${fmtNum(lifetimeMonths, 1)} months` },
        ],
        warnings,
      };
    }

    case 'nrr-churn-retention': {
      const start = num(inputs, 'startingMrr');
      const exp = num(inputs, 'expansionMrr');
      const cont = num(inputs, 'contractionMrr');
      const churn = num(inputs, 'churnedMrr');
      if (start <= 0) {
        warnings.push('Starting MRR must be greater than 0.');
        return { rows: [], warnings };
      }
      const ending = start + exp - cont - churn;
      const nrr = (ending / start) * 100;
      const grr = (Math.max(0, start - cont - churn) / start) * 100;
      return {
        rows: [
          { label: 'Net Revenue Retention (NRR)', value: fmtPercent(nrr), highlight: true, tone: nrr >= 100 ? 'positive' : 'warning' },
          { label: 'Gross Revenue Retention (GRR)', value: fmtPercent(grr) },
          { label: 'Cohort ending MRR', value: fmtCurrency(ending) },
          { label: 'Net MRR change', value: `${ending - start >= 0 ? '+' : ''}${fmtCurrency(ending - start)}` },
        ],
        warnings,
      };
    }

    // 7. Marketing
    case 'roas-breakeven-cpa': {
      const spend = num(inputs, 'adSpend');
      const rev = num(inputs, 'adRevenue');
      const conv = num(inputs, 'conversions');
      const gm = num(inputs, 'grossMarginPct') / 100;
      const roas = spend > 0 ? rev / spend : 0;
      const cpa = conv > 0 ? spend / conv : Infinity;
      const aov = conv > 0 ? rev / conv : 0;
      const breakEvenRoas = gm > 0 ? 1 / gm : Infinity;
      const maxCpa = aov * gm;
      const netProfit = rev * gm - spend;
      if (netProfit < 0) warnings.push('Net campaign contribution is negative after COGS and ad spend.');
      return {
        rows: [
          { label: 'Actual ROAS', value: `${fmtNum(roas, 2)}x`, highlight: true, tone: roas >= breakEvenRoas ? 'positive' : 'danger' },
          { label: 'Break-even ROAS target', value: Number.isFinite(breakEvenRoas) ? `${fmtNum(breakEvenRoas, 2)}x` : '—' },
          { label: 'Actual CPA vs Max Allowable CPA', value: `${Number.isFinite(cpa) ? fmtCurrency(cpa) : '—'} / ${fmtCurrency(maxCpa)}` },
          { label: 'Net contribution profit after ad spend', value: fmtCurrency(netProfit) },
        ],
        warnings,
      };
    }

    case 'campaign-funnel-roi': {
      const imp = num(inputs, 'impressions');
      const clicks = num(inputs, 'clicks');
      const leads = num(inputs, 'leads');
      const deals = num(inputs, 'deals');
      const dealVal = num(inputs, 'dealValue');
      const cost = num(inputs, 'campaignCost');
      const ctr = imp > 0 ? (clicks / imp) * 100 : 0;
      const leadCvr = clicks > 0 ? (leads / clicks) * 100 : 0;
      const closeRate = leads > 0 ? (deals / leads) * 100 : 0;
      const revenue = deals * dealVal;
      const roi = cost > 0 ? ((revenue - cost) / cost) * 100 : 0;
      const cpl = leads > 0 ? cost / leads : Infinity;
      return {
        rows: [
          { label: 'Campaign Revenue & Net ROI', value: `${fmtCurrency(revenue)} (${fmtPercent(roi)} ROI)`, highlight: true, tone: roi >= 0 ? 'positive' : 'danger' },
          { label: 'Click-Through Rate (CTR)', value: fmtPercent(ctr) },
          { label: 'Visitor-to-Lead Rate', value: fmtPercent(leadCvr) },
          { label: 'Lead-to-Close Rate', value: fmtPercent(closeRate) },
          { label: 'Cost per Qualified Lead (CPL)', value: Number.isFinite(cpl) ? fmtCurrency(cpl) : '—' },
        ],
        warnings,
      };
    }

    // 8. SEO
    case 'serp-title-meta-audit': {
      const title = (inputs.seoTitle ?? '').trim();
      const desc = (inputs.metaDesc ?? '').trim();
      const titlePx = Math.round(title.length * 8.9);
      const descPx = Math.round(desc.length * 5.9);
      const titleStatus = title.length === 0 ? 'Empty' : titlePx > 600 || title.length > 60 ? 'Likely truncated' : title.length < 30 ? 'Too short' : 'Optimal';
      const descStatus = desc.length === 0 ? 'Empty' : descPx > 920 || desc.length > 160 ? 'Likely truncated' : desc.length < 120 ? 'Underutilized' : 'Optimal';
      if (titleStatus !== 'Optimal') warnings.push(`Title status: ${titleStatus} (target 30–60 chars / <= 600px).`);
      if (descStatus !== 'Optimal') warnings.push(`Meta description status: ${descStatus} (target 120–160 chars / <= 920px).`);
      return {
        rows: [
          { label: 'Title length & est. pixel width', value: `${title.length} chars · ~${titlePx}px / 600px`, highlight: true, tone: titleStatus === 'Optimal' ? 'positive' : 'warning' },
          { label: 'Title SERP assessment', value: titleStatus },
          { label: 'Meta length & est. pixel width', value: `${desc.length} chars · ~${descPx}px / 920px`, tone: descStatus === 'Optimal' ? 'positive' : 'warning' },
          { label: 'Meta SERP assessment', value: descStatus },
        ],
        warnings,
      };
    }

    case 'faq-schema-jsonld-builder': {
      const pairs = [
        { q: (inputs.q1 ?? '').trim(), a: (inputs.a1 ?? '').trim() },
        { q: (inputs.q2 ?? '').trim(), a: (inputs.a2 ?? '').trim() },
      ].filter((p) => p.q && p.a);
      if (pairs.length === 0) warnings.push('Enter at least one question and answer pair.');
      const schemaObj = {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: pairs.map((p) => ({
          '@type': 'Question',
          name: p.q,
          acceptedAnswer: {
            '@type': 'Answer',
            text: p.a,
          },
        })),
      };
      const jsonOutput = `<script type="application/ld+json">\n${JSON.stringify(schemaObj, null, 2)}\n</script>`;
      return {
        rows: [
          { label: 'Valid Q&A entries serialized', value: `${pairs.length}`, highlight: true },
          { label: 'Schema.org type', value: 'FAQPage' },
          { label: 'Script byte size', value: `${new TextEncoder().encode(jsonOutput).length} bytes` },
        ],
        warnings,
        codeOutput: jsonOutput,
        codeLabel: 'Generated FAQPage JSON-LD Tag',
      };
    }

    // 9. HR
    case 'employee-attrition-cost': {
      const start = num(inputs, 'startHeadcount');
      const end = num(inputs, 'endHeadcount');
      const sep = num(inputs, 'separations');
      const sal = num(inputs, 'avgSalary');
      const repPct = num(inputs, 'replacementPct') / 100;
      const avgHc = (start + end) / 2;
      if (avgHc <= 0) {
        warnings.push('Average headcount must be positive.');
        return { rows: [], warnings };
      }
      const rate = (sep / avgHc) * 100;
      const costPerExit = sal * repPct;
      const totalTurnoverCost = costPerExit * sep;
      return {
        rows: [
          { label: 'Attrition rate (%)', value: fmtPercent(rate), highlight: true, tone: rate > 18 ? 'warning' : 'neutral' },
          { label: 'Average period headcount', value: fmtNum(avgHc, 1) },
          { label: 'Estimated cost per departure', value: fmtCurrency(costPerExit) },
          { label: 'Total annual turnover impact', value: fmtCurrency(totalTurnoverCost) },
        ],
        warnings,
      };
    }

    case 'notice-period-pto-payout': {
      const resignDate = inputs.resignDate || '2026-03-01';
      const noticeDays = Math.max(0, num(inputs, 'noticeDays'));
      const annualBase = Math.max(0, num(inputs, 'annualBase'));
      const pto = Math.max(0, num(inputs, 'unusedPtoDays'));
      const lastDay = addDaysIso(resignDate, noticeDays);
      const dailyRate = annualBase / 260;
      const grossPayout = dailyRate * pto;
      return {
        rows: [
          { label: 'Calculated last working day', value: lastDay, highlight: true },
          { label: 'Daily salary equivalent (260 workdays/yr)', value: fmtCurrency(dailyRate) },
          { label: 'Gross unused leave payout', value: fmtCurrency(grossPayout) },
        ],
        warnings,
      };
    }

    // 10. Payroll
    case 'ctc-takehome-estimator': {
      const ctc = Math.max(0, num(inputs, 'annualCtc'));
      const basicPct = Math.min(100, Math.max(0, num(inputs, 'basicPct'))) / 100;
      const pfRate = Math.min(30, Math.max(0, num(inputs, 'pfRatePct'))) / 100;
      const taxRate = Math.min(50, Math.max(0, num(inputs, 'effectiveTaxPct'))) / 100;
      const annualBasic = ctc * basicPct;
      const employerPf = annualBasic * pfRate;
      const employeePf = annualBasic * pfRate;
      const grossSalary = Math.max(0, ctc - employerPf);
      const annualTax = grossSalary * taxRate;
      const annualNet = Math.max(0, grossSalary - employeePf - annualTax);
      return {
        rows: [
          { label: 'Estimated monthly net take-home', value: fmtCurrency(annualNet / 12, '₹', 0), highlight: true },
          { label: 'Annual net take-home pay', value: fmtCurrency(annualNet, '₹', 0) },
          { label: 'Monthly Employer + Employee PF', value: fmtCurrency((employerPf + employeePf) / 12, '₹', 0) },
          { label: 'Monthly estimated TDS / income tax', value: fmtCurrency(annualTax / 12, '₹', 0) },
        ],
        warnings,
      };
    }

    case 'contractor-vs-fte-cost': {
      const fte = num(inputs, 'fteSalary');
      const burden = num(inputs, 'burdenPct') / 100;
      const rate = num(inputs, 'contractorHourly');
      const hours = num(inputs, 'annualHours');
      const totalFteCost = fte * (1 + burden);
      const totalContractor = rate * hours;
      const diff = totalContractor - totalFteCost;
      const fteEffectiveHourly = hours > 0 ? totalFteCost / hours : Infinity;
      return {
        rows: [
          { label: 'Fully burdened annual FTE cost', value: fmtCurrency(totalFteCost), highlight: true },
          { label: 'Annual contractor spend', value: fmtCurrency(totalContractor) },
          { label: 'FTE effective hourly cost', value: Number.isFinite(fteEffectiveHourly) ? fmtCurrency(fteEffectiveHourly) : '—' },
          { label: 'Cost delta (Contractor vs FTE)', value: `${diff >= 0 ? '+' : '-'}${fmtCurrency(Math.abs(diff))} (${diff > 0 ? 'FTE cheaper' : 'Contractor cheaper'})` },
        ],
        warnings,
      };
    }

    // 11. E-commerce
    case 'marketplace-net-margin': {
      const price = num(inputs, 'salePrice');
      const cogs = num(inputs, 'cogs');
      const comm = num(inputs, 'commissionPct') / 100;
      const pay = num(inputs, 'paymentPct') / 100;
      const ship = num(inputs, 'shippingCost');
      const rto = num(inputs, 'returnRatePct') / 100;
      const fees = price * (comm + pay);
      const rtoReserve = price * rto;
      const netProfit = price - cogs - fees - ship - rtoReserve;
      const netMargin = price > 0 ? (netProfit / price) * 100 : 0;
      if (netProfit <= 0) warnings.push('Net unit profit is zero or negative after marketplace and shipping fees.');
      return {
        rows: [
          { label: 'Net profit per unit sold', value: fmtCurrency(netProfit), highlight: true, tone: netProfit > 0 ? 'positive' : 'danger' },
          { label: 'Net contribution margin (%)', value: fmtPercent(netMargin) },
          { label: 'Marketplace + payment fees', value: fmtCurrency(fees) },
          { label: 'Return / RTO reserve / unit', value: fmtCurrency(rtoReserve) },
        ],
        warnings,
      };
    }

    case 'aov-bundle-lift': {
      const orders = num(inputs, 'monthlyOrders');
      const cur = num(inputs, 'currentAov');
      const tgt = num(inputs, 'targetAov');
      const gm = num(inputs, 'grossMarginPct') / 100;
      const sub = num(inputs, 'shippingSubsidy');
      const incrementalRev = orders * (tgt - cur);
      const incrementalProfit = incrementalRev * gm - orders * sub;
      const liftPct = cur > 0 ? ((tgt - cur) / cur) * 100 : 0;
      if (incrementalProfit < 0) warnings.push('Free-shipping subsidy outweighs the incremental gross margin lift.');
      return {
        rows: [
          { label: 'Net monthly profit impact', value: fmtCurrency(incrementalProfit), highlight: true, tone: incrementalProfit >= 0 ? 'positive' : 'danger' },
          { label: 'AOV percentage lift', value: fmtPercent(liftPct) },
          { label: 'Incremental monthly revenue', value: fmtCurrency(incrementalRev) },
          { label: 'Monthly shipping subsidy cost', value: fmtCurrency(orders * sub) },
        ],
        warnings,
      };
    }

    // 12. Inventory
    case 'eoq-reorder-point': {
      const demand = num(inputs, 'annualDemand');
      const orderCost = num(inputs, 'orderCost');
      const holdCost = num(inputs, 'holdingCost');
      const leadDays = num(inputs, 'leadTimeDays');
      const safety = num(inputs, 'safetyStock');
      if (demand <= 0 || holdCost <= 0 || orderCost < 0) {
        warnings.push('Annual demand and holding cost must be > 0.');
        return { rows: [], warnings };
      }
      const eoq = Math.sqrt((2 * demand * orderCost) / holdCost);
      const dailyDemand = demand / 365;
      const rop = dailyDemand * leadDays + safety;
      const ordersPerYear = demand / eoq;
      return {
        rows: [
          { label: 'Economic Order Quantity (EOQ)', value: `${fmtNum(eoq, 0)} units`, highlight: true },
          { label: 'Reorder Point (ROP)', value: `${fmtNum(rop, 0)} units` },
          { label: 'Optimal purchase orders / year', value: `${fmtNum(ordersPerYear, 1)} POs` },
          { label: 'Order cycle interval', value: `${fmtNum(365 / ordersPerYear, 1)} days` },
        ],
        warnings,
      };
    }

    case 'safety-stock-dsi': {
      const avgD = num(inputs, 'avgDailyDemand');
      const maxD = num(inputs, 'maxDailyDemand');
      const avgL = num(inputs, 'avgLeadDays');
      const maxL = num(inputs, 'maxLeadDays');
      const onHand = num(inputs, 'onHandUnits');
      if (maxD < avgD || maxL < avgL) warnings.push('Max daily sales or lead time is below average input.');
      const safety = Math.max(0, maxD * maxL - avgD * avgL);
      const dsi = avgD > 0 ? onHand / avgD : Infinity;
      const turns = dsi > 0 && Number.isFinite(dsi) ? 365 / dsi : 0;
      return {
        rows: [
          { label: 'Recommended Safety Stock', value: `${fmtNum(safety, 0)} units`, highlight: true },
          { label: 'Days Sales of Inventory (DSI)', value: Number.isFinite(dsi) ? `${fmtNum(dsi, 1)} days` : '—' },
          { label: 'Annualized Inventory Turnover', value: `${fmtNum(turns, 2)}x / year` },
        ],
        warnings,
      };
    }

    // 13. Real Estate
    case 'rental-yield-cap-rate': {
      const price = num(inputs, 'propertyPrice');
      const rent = num(inputs, 'monthlyRent');
      const vac = num(inputs, 'vacancyPct') / 100;
      const opex = num(inputs, 'annualOpEx');
      if (price <= 0) {
        warnings.push('Property purchase price must be > 0.');
        return { rows: [], warnings };
      }
      const grossAnnual = rent * 12;
      const effectiveGross = grossAnnual * (1 - vac);
      const noi = effectiveGross - opex;
      const grossYield = (grossAnnual / price) * 100;
      const capRate = (noi / price) * 100;
      return {
        rows: [
          { label: 'Net Cap Rate (%)', value: fmtPercent(capRate), highlight: true, tone: capRate >= 4 ? 'positive' : 'warning' },
          { label: 'Gross Rental Yield (%)', value: fmtPercent(grossYield) },
          { label: 'Annual Net Operating Income (NOI)', value: fmtCurrency(noi) },
          { label: 'Monthly Net Cash Flow (unlevered)', value: fmtCurrency(noi / 12) },
        ],
        warnings,
      };
    }

    case 'carpet-super-builtup-area': {
      const carpet = num(inputs, 'carpetSqFt');
      const loading = num(inputs, 'loadingPct') / 100;
      const quotedRate = num(inputs, 'quotedPriceSqFt');
      if (carpet <= 0) {
        warnings.push('Carpet area must be > 0 sq ft.');
        return { rows: [], warnings };
      }
      const superArea = carpet * (1 + loading);
      const totalPropertyPrice = superArea * quotedRate;
      const effectiveCarpetRate = totalPropertyPrice / carpet;
      const efficiencyRatio = (carpet / superArea) * 100;
      return {
        rows: [
          { label: 'Super Built-Up Area', value: `${fmtNum(superArea, 1)} sq ft`, highlight: true },
          { label: 'Carpet efficiency ratio', value: fmtPercent(efficiencyRatio) },
          { label: 'Total quoted property price', value: fmtCurrency(totalPropertyPrice, '₹', 0) },
          { label: 'Effective cost per Carpet sq ft', value: fmtCurrency(effectiveCarpetRate, '₹', 0) },
        ],
        warnings,
      };
    }

    // 14. Project Management
    case 'pert-three-point-estimate': {
      const o = num(inputs, 'optimistic');
      const m = num(inputs, 'likely');
      const p = num(inputs, 'pessimistic');
      if (o > m || m > p) warnings.push('Standard PERT order expects Optimistic <= Most Likely <= Pessimistic.');
      const expected = (o + 4 * m + p) / 6;
      const sd = Math.abs(p - o) / 6;
      const variance = sd * sd;
      const low95 = Math.max(0, expected - 2 * sd);
      const high95 = expected + 2 * sd;
      return {
        rows: [
          { label: 'PERT Expected Duration (E)', value: `${fmtNum(expected, 2)} days`, highlight: true },
          { label: 'Standard Deviation (σ)', value: `±${fmtNum(sd, 2)} days` },
          { label: 'Schedule Variance (σ²)', value: fmtNum(variance, 2) },
          { label: '95% Confidence Range (±2σ)', value: `${fmtNum(low95, 1)} – ${fmtNum(high95, 1)} days` },
        ],
        warnings,
      };
    }

    case 'sprint-velocity-capacity': {
      const eng = num(inputs, 'engineers');
      const days = num(inputs, 'sprintWorkDays');
      const pto = num(inputs, 'ptoDays');
      const focus = num(inputs, 'focusPct') / 100;
      const ptsDay = num(inputs, 'ptsPerIdealDay');
      const availableDays = Math.max(0, eng * days - pto);
      const focusDays = availableDays * focus;
      const targetPoints = focusDays * ptsDay;
      return {
        rows: [
          { label: 'Recommended sprint point commitment', value: `${fmtNum(targetPoints, 1)} pts`, highlight: true },
          { label: 'Net available engineering days', value: `${fmtNum(availableDays, 1)} person-days` },
          { label: 'Focus-adjusted delivery days', value: `${fmtNum(focusDays, 1)} ideal days` },
        ],
        warnings,
      };
    }

    // 15. Logistics
    case 'dimensional-weight-calc': {
      const l = num(inputs, 'lengthCm');
      const w = num(inputs, 'widthCm');
      const h = num(inputs, 'heightCm');
      const actual = num(inputs, 'actualKg');
      const div = num(inputs, 'divisor');
      if (div <= 0) {
        warnings.push('Volumetric divisor must be > 0 (e.g. 5000 or 6000).');
        return { rows: [], warnings };
      }
      const dimWeight = (l * w * h) / div;
      const chargeable = Math.max(actual, dimWeight);
      const billedBasis = dimWeight > actual ? 'Volumetric / Dimensional' : 'Actual Scale Weight';
      return {
        rows: [
          { label: 'Billable / Chargeable Weight', value: `${fmtNum(chargeable, 2)} kg`, highlight: true },
          { label: 'Dimensional Weight', value: `${fmtNum(dimWeight, 2)} kg` },
          { label: 'Billing Basis', value: billedBasis },
          { label: 'Parcel Volume', value: `${fmtNum((l * w * h) / 1000, 2)} liters` },
        ],
        warnings,
      };
    }

    case 'container-cbm-load-calc': {
      const l = num(inputs, 'cartonL');
      const w = num(inputs, 'cartonW');
      const h = num(inputs, 'cartonH');
      const qty = Math.max(0, num(inputs, 'cartonQty'));
      const unitCbm = (l * w * h) / 1_000_000;
      const totalCbm = unitCbm * qty;
      // Realistic max loadable CBM (accounting for void/packaging): 28 CBM for 20ft, 58 CBM for 40ft GP
      const pct20ft = (totalCbm / 28) * 100;
      const pct40ft = (totalCbm / 58) * 100;
      if (totalCbm > 58) warnings.push('Total cargo exceeds practical single 40ft container capacity (~58 CBM).');
      return {
        rows: [
          { label: 'Total Shipment Volume', value: `${fmtNum(totalCbm, 3)} CBM (m³)`, highlight: true },
          { label: 'Single Carton Volume', value: `${fmtNum(unitCbm, 4)} CBM` },
          { label: '20ft Container Fill (28 CBM usable)', value: fmtPercent(pct20ft, 1) },
          { label: '40ft Container Fill (58 CBM usable)', value: fmtPercent(pct40ft, 1) },
        ],
        warnings,
      };
    }

    // 16. Education
    case 'final-exam-target-score': {
      const cur = num(inputs, 'currentGrade');
      const w = num(inputs, 'finalWeight');
      const tgt = num(inputs, 'targetGrade');
      if (w <= 0 || w >= 100) {
        warnings.push('Final exam weight must be between 1% and 99%.');
        return { rows: [], warnings };
      }
      const wFrac = w / 100;
      const required = (tgt - cur * (1 - wFrac)) / wFrac;
      if (required > 100) warnings.push('Required score exceeds 100% — extra credit would be needed.');
      if (required < 0) warnings.push('Target grade is already secured even with 0% on the final.');
      return {
        rows: [
          { label: 'Required Final Exam Score', value: fmtPercent(required, 1), highlight: true, tone: required > 100 ? 'danger' : required <= 0 ? 'positive' : 'neutral' },
          { label: 'Coursework points already banked', value: `${fmtNum(cur * (1 - wFrac), 2)} / ${100 - w}` },
          { label: 'Max possible final course grade (if 100%)', value: fmtPercent(cur * (1 - wFrac) + w, 1) },
        ],
        warnings,
      };
    }

    case 'cgpa-percentage-scale': {
      const cgpa = num(inputs, 'cgpa');
      const mult = num(inputs, 'multiplier');
      if (cgpa < 0 || cgpa > 10) warnings.push('CGPA is expected on a 0.0 to 10.0 scale.');
      const pct = Math.min(100, Math.max(0, cgpa * mult));
      const gpa4 = Math.min(4.0, Math.max(0, (cgpa / 10) * 4.0));
      const standing = pct >= 75 ? 'First Class with Distinction' : pct >= 60 ? 'First Class' : pct >= 50 ? 'Second Class' : 'Pass / Below Benchmark';
      return {
        rows: [
          { label: 'Equivalent Percentage (%)', value: fmtPercent(pct, 2), highlight: true },
          { label: 'Proportional 4.0 GPA Estimate', value: `${fmtNum(gpa4, 2)} / 4.00` },
          { label: 'Academic Standing Band', value: standing },
        ],
        warnings,
      };
    }

    // 17. IT
    case 'raid-usable-capacity': {
      const level = inputs.raidLevel || 'raid5';
      const n = Math.floor(num(inputs, 'driveCount'));
      const tb = num(inputs, 'driveTb');
      const raw = n * tb;
      let usable = 0;
      let tolerance = '';
      if (level === 'raid0') {
        usable = raw;
        tolerance = '0 drives (no redundancy)';
        warnings.push('RAID 0 provides zero fault tolerance; single drive failure loses all data.');
      } else if (level === 'raid1') {
        usable = tb;
        tolerance = `${Math.max(0, n - 1)} drive(s)`;
      } else if (level === 'raid5') {
        if (n < 3) warnings.push('RAID 5 requires at least 3 drives.');
        usable = n >= 3 ? (n - 1) * tb : 0;
        tolerance = '1 drive';
      } else if (level === 'raid6') {
        if (n < 4) warnings.push('RAID 6 requires at least 4 drives.');
        usable = n >= 4 ? (n - 2) * tb : 0;
        tolerance = '2 drives';
      } else {
        if (n < 4 || n % 2 !== 0) warnings.push('RAID 10 requires an even drive count >= 4.');
        usable = n >= 4 ? (Math.floor(n / 2) * tb) : 0;
        tolerance = '1 drive per mirrored pair';
      }
      const efficiency = raw > 0 ? (usable / raw) * 100 : 0;
      return {
        rows: [
          { label: 'Usable Array Capacity', value: `${fmtNum(usable, 2)} TB (${fmtNum(usable * 0.909495, 2)} TiB)`, highlight: true },
          { label: 'Raw Drive Pool', value: `${fmtNum(raw, 2)} TB` },
          { label: 'Storage Efficiency', value: fmtPercent(efficiency, 1) },
          { label: 'Fault Tolerance', value: tolerance },
        ],
        warnings,
      };
    }

    case 'cloud-egress-bandwidth': {
      const storageTb = Math.max(0, num(inputs, 'storageTb'));
      const storageRate = Math.max(0, num(inputs, 'storageRate'));
      const egressGb = Math.max(0, num(inputs, 'egressGb'));
      const egressRate = Math.max(0, num(inputs, 'egressRate'));
      const storageCost = storageTb * storageRate;
      const egressCost = egressGb * egressRate;
      const total = storageCost + egressCost;
      const r2ZeroEgressSavings = egressCost;
      return {
        rows: [
          { label: 'Total Monthly Cloud Bill', value: fmtCurrency(total), highlight: true },
          { label: 'Storage footprint cost', value: fmtCurrency(storageCost) },
          { label: 'Internet egress bandwidth fee', value: fmtCurrency(egressCost), tone: egressCost > storageCost ? 'warning' : 'neutral' },
          { label: 'Potential zero-egress storage savings', value: `${fmtCurrency(r2ZeroEgressSavings)} / mo` },
        ],
        warnings,
      };
    }

    // 18. Cybersecurity
    case 'cvss-base-score-calc': {
      const av = num(inputs, 'av');
      const ac = num(inputs, 'ac');
      const pr = num(inputs, 'pr');
      const ui = num(inputs, 'ui');
      const cia = num(inputs, 'cia');
      const exploitability = 8.22 * av * ac * pr * ui;
      const iss = 1 - Math.pow(1 - cia, 3);
      const impact = 6.42 * iss;
      const base = impact <= 0 ? 0 : cvssRoundUp(Math.min(impact + exploitability, 10));
      const rating =
        base === 0 ? 'None' : base < 4 ? 'Low' : base < 7 ? 'Medium' : base < 9 ? 'High' : 'Critical';
      return {
        rows: [
          { label: 'CVSS v3.1 Base Score (Scope Unchanged)', value: `${base.toFixed(1)} / 10.0 (${rating})`, highlight: true, tone: base >= 9 ? 'danger' : base >= 7 ? 'warning' : 'neutral' },
          { label: 'Exploitability Sub-Score', value: fmtNum(exploitability, 2) },
          { label: 'Impact Sub-Score', value: fmtNum(impact, 2) },
        ],
        warnings,
      };
    }

    case 'keyspace-crack-time': {
      const charset = Math.max(2, num(inputs, 'charsetSize'));
      const len = Math.max(1, num(inputs, 'length'));
      const gps = Math.max(1, num(inputs, 'guessesPerSec'));
      const entropyBits = len * Math.log2(charset);
      const log10Space = len * Math.log10(charset);
      const medianSec = (0.5 * Math.pow(charset, len)) / gps;
      if (entropyBits < 64) warnings.push('Low entropy (< 64 bits): vulnerable to offline GPU cracking clusters.');
      return {
        rows: [
          { label: 'Theoretical Key Entropy', value: `${fmtNum(entropyBits, 1)} bits`, highlight: true, tone: entropyBits >= 80 ? 'positive' : 'danger' },
          { label: 'Keyspace Magnitude', value: log10Space < 12 ? fmtNum(Math.pow(charset, len), 0) : `~10^${log10Space.toFixed(1)} combinations` },
          { label: 'Median Brute-Force Time (50% keyspace)', value: formatDurationSeconds(medianSec) },
        ],
        warnings,
      };
    }

    // 19. AI
    case 'llm-token-api-cost': {
      const reqs = Math.max(0, num(inputs, 'dailyRequests'));
      const inTok = Math.max(0, num(inputs, 'inputTokens'));
      const outTok = Math.max(0, num(inputs, 'outputTokens'));
      const inPrice = Math.max(0, num(inputs, 'inputPricePerM'));
      const outPrice = Math.max(0, num(inputs, 'outputPricePerM'));
      const costPerReq = (inTok / 1_000_000) * inPrice + (outTok / 1_000_000) * outPrice;
      const daily = costPerReq * reqs;
      const monthly = daily * 30;
      const cachedMonthly = ((inTok * 0.25) / 1_000_000 * inPrice + (outTok / 1_000_000) * outPrice) * reqs * 30;
      return {
        rows: [
          { label: 'Estimated 30-Day Monthly Spend', value: fmtCurrency(monthly), highlight: true },
          { label: 'Daily Run-Rate Cost', value: fmtCurrency(daily) },
          { label: 'Cost per Single Request', value: `$${costPerReq.toFixed(5)}` },
          { label: 'Monthly with 75% Prompt Caching', value: fmtCurrency(cachedMonthly) },
        ],
        warnings,
      };
    }

    case 'llm-vram-kv-sizing': {
      const paramsB = Math.max(0.1, num(inputs, 'paramsB'));
      const bits = num(inputs, 'bits');
      const ctxK = Math.max(1, num(inputs, 'contextK'));
      const batch = Math.max(1, num(inputs, 'batchSize'));
      const weightsGb = paramsB * (bits / 8) * 1.05; // 5% quantization metadata overhead
      // Approximate FP16 KV cache ~ 0.12 GB per 1k tokens per 8B scaled by paramsB/8 * batch * 0.14 GB
      const kvGb = (paramsB / 8) * (ctxK / 1) * batch * 0.125;
      const overheadGb = 1.5;
      const totalVram = weightsGb + kvGb + overheadGb;
      const cards80 = Math.ceil(totalVram / 80);
      const cards24 = Math.ceil(totalVram / 24);
      return {
        rows: [
          { label: 'Estimated Total GPU VRAM Needed', value: `${fmtNum(totalVram, 1)} GB`, highlight: true },
          { label: 'Model Weights + Quant Overhead', value: `${fmtNum(weightsGb, 1)} GB` },
          { label: 'Active KV Cache Footprint', value: `${fmtNum(kvGb, 1)} GB` },
          { label: 'Hardware Fit Estimate', value: `${cards24}× 24GB GPU or ${cards80}× 80GB GPU` },
        ],
        warnings,
      };
    }

    // 20. Operations
    case 'oee-equipment-efficiency': {
      const planned = num(inputs, 'plannedMin');
      const down = num(inputs, 'downtimeMin');
      const idealSec = num(inputs, 'idealCycleSec');
      const total = num(inputs, 'totalUnits');
      const defects = num(inputs, 'defectUnits');
      const runTime = Math.max(0, planned - down);
      if (planned <= 0 || runTime <= 0 || total <= 0 || idealSec <= 0) {
        warnings.push('Planned time, operating runtime, ideal cycle time, and total units must be > 0.');
        return { rows: [], warnings };
      }
      const availability = runTime / planned;
      const performance = Math.min(1.5, (idealSec * total) / (runTime * 60));
      const goodUnits = Math.max(0, total - defects);
      const quality = goodUnits / total;
      const oee = availability * performance * quality * 100;
      const weakest =
        availability <= performance && availability <= quality
          ? 'Availability (Downtime)'
          : performance <= availability && performance <= quality
          ? 'Performance (Speed Loss)'
          : 'Quality (Scrap/Defects)';
      return {
        rows: [
          { label: 'Overall Equipment Effectiveness (OEE)', value: fmtPercent(oee), highlight: true, tone: oee >= 85 ? 'positive' : oee >= 65 ? 'neutral' : 'warning' },
          { label: 'Availability', value: fmtPercent(availability * 100) },
          { label: 'Performance Efficiency', value: fmtPercent(performance * 100) },
          { label: 'Quality Yield Rate', value: fmtPercent(quality * 100) },
          { label: 'Primary Loss Bottleneck', value: weakest },
        ],
        warnings,
      };
    }

    case 'littles-law-queue-wait': {
      const lambda = num(inputs, 'arrivalRateHr');
      const mu = num(inputs, 'serviceRateHr');
      const wip = num(inputs, 'currentWip');
      if (lambda <= 0 || mu <= 0) {
        warnings.push('Arrival rate λ and service capacity μ must be > 0.');
        return { rows: [], warnings };
      }
      const utilization = (lambda / mu) * 100;
      const leadTimeHours = wip / lambda;
      if (lambda >= mu) {
        warnings.push('Unstable queue: arrival rate λ >= service capacity μ — backlog will grow without bound.');
      }
      return {
        rows: [
          { label: 'Average WIP Lead Time (W = L / λ)', value: `${fmtNum(leadTimeHours * 60, 1)} mins (${fmtNum(leadTimeHours, 2)} hrs)`, highlight: true, tone: utilization >= 100 ? 'danger' : utilization > 85 ? 'warning' : 'positive' },
          { label: 'Resource Utilization (ρ = λ / μ)', value: fmtPercent(utilization) },
          { label: 'Daily Throughput Ceiling (8h)', value: `${fmtNum(Math.min(lambda, mu) * 8, 0)} items` },
        ],
        warnings,
      };
    }

    default:
      return (
        computeExpansionTool(preset, inputs) ?? {
          rows: [{ label: 'Value', value: String(num(inputs, 'val')) }],
          warnings,
        }
      );
  }
}
