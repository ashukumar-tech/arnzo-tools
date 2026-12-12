import {
  type ExpansionTopicSpec,
  fmtCurr,
  fmtDec,
  fmtPctVal,
  mkRow,
  numField,
  pNum,
  selField,
  slugifyTopic,
  textField,
} from '@/src/utils/expansion/types';

export const SECTORS_BATCH_1: ExpansionTopicSpec[] = [
  // ==================== 1. ACCOUNTING (10) ====================
  {
    id: slugifyTopic('Accounting', 'MACRS Tax Depreciation Lookup'),
    name: 'MACRS Tax Depreciation Lookup',
    sector: 'Accounting',
    shortDescription: 'Compare IRS MACRS half-year recovery schedules across 3, 5, 7, 15, and 27.5-year asset classes.',
    usageNote: 'Enter asset basis, MACRS property class, and current recovery year to compute Year-N tax depreciation.',
    benchmarkLabel: 'Year 1 Deduction %',
    defaultFloor: 5,
    defaultCeiling: 40,
    checklistItems: [
      'Asset MACRS recovery class matches IRS Pub 946',
      'Placed-in-service quarter convention verified',
      'Section 179 / Bonus depreciation elections documented',
      'Zero salvage value assumed per MACRS rules',
      'Book vs. tax deferred liability reconciled',
    ],
    templateBody: (org, owner, period) =>
      `# MACRS Asset Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Asset Class: 5-Year (Computers & Vehicles)\n- Convention: Half-Year (200% Declining Balance -> SL)\n- Basis: $25,000 | Year 1 Rate: 20.00% ($5,000)`,
    fields: [
      numField('basis', 'Depreciable Cost Basis ($)', '25000'),
      selField('life', 'MACRS Class', '5', [
        { value: '3', label: '3-Year (200% DB)' },
        { value: '5', label: '5-Year (200% DB)' },
        { value: '7', label: '7-Year (200% DB)' },
        { value: '15', label: '15-Year (150% DB)' },
      ]),
      numField('year', 'Recovery Year (1..N)', '1', '1'),
    ],
    compute: (i) => {
      const basis = Math.max(0, pNum(i, 'basis', 25000));
      const life = Math.max(3, pNum(i, 'life', 5));
      const yr = Math.max(1, Math.min(life + 1, Math.round(pNum(i, 'year', 1))));
      const rates: Record<number, number[]> = {
        3: [33.33, 44.45, 14.81, 7.41],
        5: [20.0, 32.0, 19.2, 11.52, 11.52, 5.76],
        7: [14.29, 24.49, 17.49, 12.49, 8.93, 8.92, 8.93, 4.46],
        15: [5.0, 9.5, 8.55, 7.7, 6.93, 6.23, 5.9, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 5.9, 5.91, 2.95],
      };
      const table = rates[life] ?? rates[5];
      const pct = table[yr - 1] ?? 0;
      const ded = (basis * pct) / 100;
      const cumPct = table.slice(0, yr).reduce((a, b) => a + b, 0);
      return {
        rows: [
          mkRow(`Year ${yr} MACRS Rate`, fmtPctVal(pct), true, 'positive'),
          mkRow(`Year ${yr} Tax Deduction`, fmtCurr(ded), true),
          mkRow('Cumulative Depreciation', fmtCurr((basis * cumPct) / 100)),
          mkRow('Remaining Tax Basis', fmtCurr(Math.max(0, basis - (basis * cumPct) / 100))),
        ],
        warnings: yr > life ? ['Final half-year recovery tail year applies under IRS convention.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'FIFO vs LIFO Inventory Valuation'),
    name: 'FIFO vs LIFO Inventory Valuation',
    sector: 'Accounting',
    shortDescription: 'Compare Cost of Goods Sold (COGS) and ending inventory value between FIFO and LIFO costing layers.',
    usageNote: 'Enter beginning and new purchase lot unit counts/costs alongside units sold to compare FIFO vs. LIFO.',
    benchmarkLabel: 'COGS Layer Variance ($)',
    defaultFloor: 0,
    defaultCeiling: 50000,
    checklistItems: [
      'Purchase lot unit costs match supplier invoices',
      'Physical count matches perpetual stock ledger',
      'Accounting standard (GAAP LIFO vs IFRS FIFO) confirmed',
      'LIFO reserve footnote disclosure updated',
      'Obsolescence write-down tested against NRV',
    ],
    templateBody: (org, owner, period) =>
      `# Inventory Costing Memo — ${org}\nOwner: ${owner} | Period: ${period}\n- Opening Layer: 200 units @ $12.00\n- Purchase Layer: 300 units @ $15.00\n- Method Selected: FIFO (IFRS/GAAP compliant)`,
    fields: [
      numField('u1', 'Layer 1 Units (Opening)', '200'),
      numField('c1', 'Layer 1 Unit Cost ($)', '12'),
      numField('u2', 'Layer 2 Units (Purchase)', '300'),
      numField('c2', 'Layer 2 Unit Cost ($)', '15'),
      numField('sold', 'Total Units Sold', '350'),
    ],
    compute: (i) => {
      const u1 = Math.max(0, pNum(i, 'u1', 200));
      const c1 = Math.max(0, pNum(i, 'c1', 12));
      const u2 = Math.max(0, pNum(i, 'u2', 300));
      const c2 = Math.max(0, pNum(i, 'c2', 15));
      const total = u1 + u2;
      const sold = Math.min(total, Math.max(0, pNum(i, 'sold', 350)));
      const totalPool = u1 * c1 + u2 * c2;
      const fifoCogs = Math.min(sold, u1) * c1 + Math.max(0, sold - u1) * c2;
      const lifoCogs = Math.min(sold, u2) * c2 + Math.max(0, sold - u2) * c1;
      const warnings: string[] = [];
      if (pNum(i, 'sold', 350) > total) warnings.push('Units sold capped at total available units.');
      return {
        rows: [
          mkRow('FIFO COGS', fmtCurr(fifoCogs), true),
          mkRow('LIFO COGS', fmtCurr(lifoCogs), true),
          mkRow('FIFO Ending Inventory', fmtCurr(totalPool - fifoCogs)),
          mkRow('LIFO Ending Inventory', fmtCurr(totalPool - lifoCogs)),
          mkRow('LIFO Reserve Delta', fmtCurr(Math.abs(lifoCogs - fifoCogs)), false, 'warning'),
        ],
        warnings,
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Accrued Revenue Proration'),
    name: 'Accrued Revenue Proration',
    sector: 'Accounting',
    shortDescription: 'Prorate multi-month contract fees into recognized vs. deferred revenue per ASC 606 / IFRS 15.',
    usageNote: 'Enter total contract value, contract term days, and elapsed service days to compute earned revenue.',
    benchmarkLabel: 'Recognized Revenue %',
    defaultFloor: 10,
    defaultCeiling: 100,
    checklistItems: [
      'Contract start and end dates verified against signed SOW',
      'Distinct performance obligations separated',
      'Elapsed delivery days match billing cut-off date',
      'Deferred liability balance tied to general ledger',
      'Contract modifications adjusted prospectively',
    ],
    templateBody: (org, owner, period) =>
      `# ASC 606 Revenue Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Contract Value: $36,000 | Term: 365 days\n- Recognition Basis: Straight-line daily accrual`,
    fields: [
      numField('tcv', 'Contract Value ($)', '36000'),
      numField('totalDays', 'Total Contract Days', '365', '1'),
      numField('elapsedDays', 'Elapsed Service Days', '120'),
    ],
    compute: (i) => {
      const tcv = Math.max(0, pNum(i, 'tcv', 36000));
      const totalDays = Math.max(1, pNum(i, 'totalDays', 365));
      const elapsed = Math.min(totalDays, Math.max(0, pNum(i, 'elapsedDays', 120)));
      const rec = (tcv * elapsed) / totalDays;
      const def = tcv - rec;
      return {
        rows: [
          mkRow('Recognized Revenue', fmtCurr(rec), true, 'positive'),
          mkRow('Deferred Revenue Balance', fmtCurr(def), true),
          mkRow('Daily Recognition Rate', fmtCurr(tcv / totalDays)),
          mkRow('Completion %', fmtPctVal((elapsed / totalDays) * 100)),
        ],
        warnings: elapsed >= totalDays ? ['Contract fully recognized; zero deferred balance remaining.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Prepaid Expense Amortization'),
    name: 'Prepaid Expense Amortization',
    sector: 'Accounting',
    shortDescription: 'Calculate monthly amortization journal amounts and remaining unamortized balance for prepaid policies.',
    usageNote: 'Input upfront annual invoice amount, coverage months, and months expensed to date.',
    benchmarkLabel: 'Monthly Amortization ($)',
    defaultFloor: 50,
    defaultCeiling: 25000,
    checklistItems: [
      'Vendor invoice paid and posted to Prepaid Asset account',
      'Coverage start and expiry dates verified',
      'Materiality capitalization threshold satisfied',
      'Monthly recurring journal entry automated',
      'Rollforward schedule ties to Balance Sheet',
    ],
    templateBody: (org, owner, period) =>
      `# Prepaid Amortization Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Policy Amount: $12,000 | Term: 12 months\n- Monthly Expense Entry: DR Expense $1,000 / CR Prepaid $1,000`,
    fields: [
      numField('amount', 'Prepaid Invoice Amount ($)', '12000'),
      numField('months', 'Coverage Term (Months)', '12', '1'),
      numField('used', 'Months Expensed So Far', '4'),
    ],
    compute: (i) => {
      const amt = Math.max(0, pNum(i, 'amount', 12000));
      const months = Math.max(1, pNum(i, 'months', 12));
      const used = Math.min(months, Math.max(0, pNum(i, 'used', 4)));
      const perMo = amt / months;
      const expensed = perMo * used;
      return {
        rows: [
          mkRow('Monthly Expense Journal', fmtCurr(perMo), true),
          mkRow('Cumulative Expensed', fmtCurr(expensed)),
          mkRow('Remaining Prepaid Asset', fmtCurr(amt - expensed), true, 'positive'),
          mkRow('Remaining Months', `${fmtDec(months - used, 1)} mo`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Bad Debt Allowance Estimator'),
    name: 'Bad Debt Allowance Estimator',
    sector: 'Accounting',
    shortDescription: 'Estimate allowance for doubtful accounts using weighted Accounts Receivable aging risk buckets.',
    usageNote: 'Enter AR balances across 0–30, 31–60, 61–90, and 90+ day aging buckets to compute expected credit loss.',
    benchmarkLabel: 'Allowance % of AR',
    defaultFloor: 0.5,
    defaultCeiling: 12,
    checklistItems: [
      'AR aging subledger reconciled to Trial Balance',
      'Historical default rates updated per CECL / IFRS 9',
      'Specific insolvent customer balances reserved 100%',
      'Write-offs properly authorized before reversal',
      'Bad debt expense variance reviewed quarterly',
    ],
    templateBody: (org, owner, period) =>
      `# AR Credit Loss Reserve — ${org}\nOwner: ${owner} | Period: ${period}\n- Buckets: 0-30 (1%), 31-60 (4%), 61-90 (12%), 90+ (40%)\n- Compliance: ASC 326 CECL`,
    fields: [
      numField('b30', '0–30 Days Current AR ($)', '120000'),
      numField('b60', '31–60 Days Past Due ($)', '35000'),
      numField('b90', '61–90 Days Past Due ($)', '15000'),
      numField('bOver', '90+ Days Overdue ($)', '8000'),
    ],
    compute: (i) => {
      const b30 = Math.max(0, pNum(i, 'b30', 120000));
      const b60 = Math.max(0, pNum(i, 'b60', 35000));
      const b90 = Math.max(0, pNum(i, 'b90', 15000));
      const bOver = Math.max(0, pNum(i, 'bOver', 8000));
      const totalAr = b30 + b60 + b90 + bOver;
      const allowance = b30 * 0.01 + b60 * 0.04 + b90 * 0.12 + bOver * 0.4;
      const pct = totalAr > 0 ? (allowance / totalAr) * 100 : 0;
      return {
        rows: [
          mkRow('Required Bad Debt Allowance', fmtCurr(allowance), true, pct > 8 ? 'warning' : 'positive'),
          mkRow('Net Realizable AR', fmtCurr(totalAr - allowance), true),
          mkRow('Total Gross Receivables', fmtCurr(totalAr)),
          mkRow('Blended Reserve Rate', fmtPctVal(pct)),
        ],
        warnings: pct > 10 ? ['Allowance exceeds 10% of receivables; escalate 90+ day collections.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'General Ledger Trial Balance Check'),
    name: 'General Ledger Trial Balance Check',
    sector: 'Accounting',
    shortDescription: 'Verify total debits equal total credits and compute exact out-of-balance journal variance.',
    usageNote: 'Input Assets/Expense debit totals and Liability/Equity/Revenue credit totals to validate balance.',
    benchmarkLabel: 'Out-of-Balance Delta ($)',
    defaultFloor: 0,
    defaultCeiling: 0,
    checklistItems: [
      'Subledgers (AP, AR, Payroll) posted completely',
      'Suspense and clearing accounts zeroed out',
      'Foreign currency revaluation entries posted',
      'Intercompany eliminations balanced to zero',
      'Net debit minus credit discrepancy equals $0.00',
    ],
    templateBody: (org, owner, period) =>
      `# Month-End Trial Balance Sign-Off — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Sum(Debits) == Sum(Credits)\n- Tolerance: $0.00`,
    fields: [
      numField('assetDebits', 'Assets + Dividends Debits ($)', '480000'),
      numField('expenseDebits', 'Expense Debits ($)', '120000'),
      numField('liabCredits', 'Liabilities + Equity Credits ($)', '445000'),
      numField('revCredits', 'Revenue Credits ($)', '155000'),
    ],
    compute: (i) => {
      const debits = pNum(i, 'assetDebits', 480000) + pNum(i, 'expenseDebits', 120000);
      const credits = pNum(i, 'liabCredits', 445000) + pNum(i, 'revCredits', 155000);
      const diff = debits - credits;
      const balanced = Math.abs(diff) < 0.01;
      return {
        rows: [
          mkRow('Total Debits', fmtCurr(debits)),
          mkRow('Total Credits', fmtCurr(credits)),
          mkRow('Trial Balance Status', balanced ? 'BALANCED ($0.00)' : 'OUT OF BALANCE', true, balanced ? 'positive' : 'danger'),
          mkRow('Variance (Dr - Cr)', fmtCurr(diff), false, balanced ? 'positive' : 'danger'),
        ],
        warnings: balanced ? [] : [`Imbalance of ${fmtCurr(Math.abs(diff))} detected—check one-sided manual journals.`],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Fixed vs Variable Cost Mix'),
    name: 'Fixed vs Variable Cost Mix',
    sector: 'Accounting',
    shortDescription: 'Measure Degree of Operating Leverage (DOL), contribution margin %, and break-even sales volume.',
    usageNote: 'Enter revenue, total variable costs, and fixed operating overhead to measure operating leverage.',
    benchmarkLabel: 'Contribution Margin %',
    defaultFloor: 35,
    defaultCeiling: 90,
    checklistItems: [
      'Direct COGS separated cleanly from fixed G&A',
      'Mixed utilities/sales commissions split accurately',
      'Break-even revenue exceeds current floor demand',
      'Operating leverage stress-tested for -15% volume drop',
      'Unit pricing covers variable fulfillment cost',
    ],
    templateBody: (org, owner, period) =>
      `# Cost Structure Analysis — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: DOL = Contribution Margin / Operating Income`,
    fields: [
      numField('rev', 'Monthly Revenue ($)', '150000'),
      numField('varCost', 'Total Variable Costs ($)', '52500'),
      numField('fixedCost', 'Fixed Operating Costs ($)', '62500'),
    ],
    compute: (i) => {
      const rev = Math.max(0, pNum(i, 'rev', 150000));
      const vc = Math.max(0, pNum(i, 'varCost', 52500));
      const fc = Math.max(0, pNum(i, 'fixedCost', 62500));
      const cm = rev - vc;
      const cmPct = rev > 0 ? (cm / rev) * 100 : 0;
      const ebit = cm - fc;
      const dol = ebit > 0 ? cm / ebit : 0;
      const beRev = cmPct > 0 ? fc / (cmPct / 100) : Infinity;
      return {
        rows: [
          mkRow('Contribution Margin %', fmtPctVal(cmPct), true, 'positive'),
          mkRow('Operating Profit (EBIT)', fmtCurr(ebit), true, ebit >= 0 ? 'positive' : 'danger'),
          mkRow('Break-Even Revenue', Number.isFinite(beRev) ? fmtCurr(beRev) : 'N/A'),
          mkRow('Degree of Operating Leverage', ebit > 0 ? `${fmtDec(dol, 2)}x` : 'Negative EBIT'),
        ],
        warnings: ebit < 0 ? ['Operating profit is negative; revenue sits below fixed-cost break-even.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Quick Ratio & Cash Acid Test'),
    name: 'Quick Ratio & Cash Acid Test',
    sector: 'Accounting',
    shortDescription: 'Calculate Quick Ratio (Acid Test) and Cash Ratio excluding illiquid inventory and prepaids.',
    usageNote: 'Enter cash, marketable securities, receivables, and current liabilities due within 12 months.',
    benchmarkLabel: 'Quick Ratio (x)',
    defaultFloor: 1.0,
    defaultCeiling: 5.0,
    checklistItems: [
      'Restricted cash excluded from unrestricted liquidity',
      'Stale or disputed receivables deducted cleanly',
      'Short-term revolver draws included in current liabilities',
      'Deferred revenue non-cash liability noted separately',
      'Bank debt covenant minimum liquidity threshold checked',
    ],
    templateBody: (org, owner, period) =>
      `# Liquidity Covenant Test — ${org}\nOwner: ${owner} | Period: ${period}\n- Quick Ratio Target: >= 1.00x\n- Cash Ratio Floor: >= 0.40x`,
    fields: [
      numField('cash', 'Cash & Marketable Securities ($)', '95000'),
      numField('ar', 'Net Accounts Receivable ($)', '65000'),
      numField('currLiab', 'Current Liabilities ($)', '110000', '1'),
    ],
    compute: (i) => {
      const cash = Math.max(0, pNum(i, 'cash', 95000));
      const ar = Math.max(0, pNum(i, 'ar', 65000));
      const cl = Math.max(1, pNum(i, 'currLiab', 110000));
      const qr = (cash + ar) / cl;
      const cr = cash / cl;
      return {
        rows: [
          mkRow('Quick Ratio (Acid Test)', `${fmtDec(qr, 2)}x`, true, qr >= 1 ? 'positive' : 'danger'),
          mkRow('Cash Ratio', `${fmtDec(cr, 2)}x`),
          mkRow('Quick Liquid Buffer', fmtCurr(cash + ar - cl)),
        ],
        warnings: qr < 1 ? ['Quick Ratio is below 1.0x; short-term obligations exceed liquid quick assets.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Retained Earnings Rollforward'),
    name: 'Retained Earnings Rollforward',
    sector: 'Accounting',
    shortDescription: 'Reconcile beginning retained earnings, net income/loss, and cash/stock dividends to ending equity.',
    usageNote: 'Enter opening retained earnings, period net income, and declared dividends.',
    benchmarkLabel: 'Ending Retained Earnings ($)',
    defaultFloor: 0,
    defaultCeiling: 10000000,
    checklistItems: [
      'Opening balance agrees with audited prior-year closing equity',
      'Prior-period adjustments separated clearly',
      'Net income ties directly to Income Statement bottom line',
      'Dividend declarations verified against Board minutes',
      'Ending retained earnings matches Balance Sheet equity section',
    ],
    templateBody: (org, owner, period) =>
      `# Equity Rollforward Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Equation: Ending RE = Beginning RE + Net Income - Dividends`,
    fields: [
      numField('begRe', 'Beginning Retained Earnings ($)', '320000', '-10000000'),
      numField('netInc', 'Period Net Income ($)', '84000', '-10000000'),
      numField('dividends', 'Dividends Declared ($)', '20000'),
    ],
    compute: (i) => {
      const beg = pNum(i, 'begRe', 320000);
      const ni = pNum(i, 'netInc', 84000);
      const div = Math.max(0, pNum(i, 'dividends', 20000));
      const end = beg + ni - div;
      const retention = ni > 0 ? ((ni - div) / ni) * 100 : 0;
      return {
        rows: [
          mkRow('Ending Retained Earnings', fmtCurr(end), true, end >= 0 ? 'positive' : 'danger'),
          mkRow('Net Equity Change', fmtCurr(ni - div)),
          mkRow('Earnings Retention Ratio', ni > 0 ? fmtPctVal(retention) : 'N/A'),
        ],
        warnings: div > ni && ni > 0 ? ['Dividends exceed period net income, drawing down historical reserves.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Accounting', 'Lease Right-of-Use PV Estimator'),
    name: 'Lease Right-of-Use PV Estimator',
    sector: 'Accounting',
    shortDescription: 'Estimate ASC 842 / IFRS 16 Right-of-Use (ROU) lease liability present value from monthly rent payments.',
    usageNote: 'Input monthly base lease rent, remaining lease months, and incremental borrowing rate (IBR %).',
    benchmarkLabel: 'Lease Liability PV ($)',
    defaultFloor: 1000,
    defaultCeiling: 5000000,
    checklistItems: [
      'Non-lease CAM service fees excluded unless combined',
      'Reasonably certain renewal options included in term',
      'Incremental borrowing rate (IBR) benchmarked cleanly',
      'Initial direct costs & prepayments adjusted in ROU Asset',
      'Short-term (<12 mo) practical expedient evaluated',
    ],
    templateBody: (org, owner, period) =>
      `# ASC 842 Lease Liability Abstract — ${org}\nOwner: ${owner} | Period: ${period}\n- Discount Method: Monthly Ordinary Annuity PV`,
    fields: [
      numField('rent', 'Monthly Lease Payment ($)', '4500'),
      numField('months', 'Remaining Lease Months', '36', '1'),
      numField('ibr', 'Annual Incremental Borrowing Rate (%)', '6.5'),
    ],
    compute: (i) => {
      const pmt = Math.max(0, pNum(i, 'rent', 4500));
      const n = Math.max(1, pNum(i, 'months', 36));
      const r = Math.max(0, pNum(i, 'ibr', 6.5)) / 100 / 12;
      const pv = r === 0 ? pmt * n : pmt * ((1 - Math.pow(1 + r, -n)) / r);
      const totalUndiscounted = pmt * n;
      return {
        rows: [
          mkRow('Initial Lease Liability (PV)', fmtCurr(pv), true, 'positive'),
          mkRow('Total Undiscounted Payments', fmtCurr(totalUndiscounted)),
          mkRow('Imputed Interest Over Term', fmtCurr(totalUndiscounted - pv)),
        ],
        warnings: n <= 12 ? ['Leases <= 12 months may qualify for off-balance-sheet short-term election.'] : [],
      };
    },
  },

  // ==================== 2. FINANCE (10) ====================
  {
    id: slugifyTopic('Finance', 'Weighted Average Cost of Capital (WACC)'),
    name: 'Weighted Average Cost of Capital (WACC)',
    sector: 'Finance',
    shortDescription: 'Compute blended after-tax corporate hurdle rate (WACC) from market equity, debt, and tax shield.',
    usageNote: 'Enter market equity, debt balance, cost of equity %, pre-tax debt rate %, and marginal tax rate %.',
    benchmarkLabel: 'Blended WACC (%)',
    defaultFloor: 5,
    defaultCeiling: 16,
    checklistItems: [
      'Market capitalization used rather than book equity',
      'Cost of equity reflects current risk-free rate and beta',
      'Pre-tax debt cost reflects marginal refinancing yield',
      'Statutory corporate tax shield applied consistently',
      'Capital weights (E/V + D/V) sum strictly to 100%',
    ],
    templateBody: (org, owner, period) =>
      `# Corporate Hurdle Rate (WACC) — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: (E/V)*Re + (D/V)*Rd*(1 - T)`,
    fields: [
      numField('eq', 'Market Value of Equity ($)', '8000000'),
      numField('debt', 'Market Value of Debt ($)', '2000000'),
      numField('re', 'Cost of Equity (%)', '11.5'),
      numField('rd', 'Pre-Tax Cost of Debt (%)', '6.0'),
      numField('tax', 'Corporate Tax Rate (%)', '25'),
    ],
    compute: (i) => {
      const e = Math.max(0, pNum(i, 'eq', 8000000));
      const d = Math.max(0, pNum(i, 'debt', 2000000));
      const v = Math.max(1, e + d);
      const re = pNum(i, 're', 11.5);
      const rd = pNum(i, 'rd', 6.0);
      const tax = Math.min(99, Math.max(0, pNum(i, 'tax', 25))) / 100;
      const wacc = (e / v) * re + (d / v) * rd * (1 - tax);
      return {
        rows: [
          mkRow('Blended WACC Hurdle Rate', fmtPctVal(wacc), true, 'positive'),
          mkRow('After-Tax Cost of Debt', fmtPctVal(rd * (1 - tax))),
          mkRow('Equity Weight (E/V)', fmtPctVal((e / v) * 100)),
          mkRow('Debt Weight (D/V)', fmtPctVal((d / v) * 100)),
        ],
        warnings: d / v > 0.7 ? ['High leverage (>70% debt) may elevate financial distress risk premiums.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Debt Service Coverage Ratio (DSCR)'),
    name: 'Debt Service Coverage Ratio (DSCR)',
    sector: 'Finance',
    shortDescription: 'Measure commercial loan safety cushion from Net Operating Income (NOI) divided by annual debt service.',
    usageNote: 'Enter annual Net Operating Income (NOI) and annual principal + interest debt payments.',
    benchmarkLabel: 'DSCR Multiple (x)',
    defaultFloor: 1.25,
    defaultCeiling: 5.0,
    checklistItems: [
      'NOI excludes non-cash depreciation and taxes cleanly',
      'Both principal and interest included in Debt Service',
      'Lender covenant minimum (typically 1.25x) checked',
      'Interest rate reset sensitivity modeled',
      'Replacement capex reserve deducted where required',
    ],
    templateBody: (org, owner, period) =>
      `# Debt Covenant Compliance — ${org}\nOwner: ${owner} | Period: ${period}\n- Minimum Lender Covenant: 1.25x DSCR`,
    fields: [
      numField('noi', 'Annual Net Operating Income ($)', '240000'),
      numField('debtSvc', 'Annual Principal + Interest ($)', '160000', '1'),
    ],
    compute: (i) => {
      const noi = pNum(i, 'noi', 240000);
      const ds = Math.max(1, pNum(i, 'debtSvc', 160000));
      const dscr = noi / ds;
      return {
        rows: [
          mkRow('DSCR Ratio', `${fmtDec(dscr, 2)}x`, true, dscr >= 1.25 ? 'positive' : dscr >= 1 ? 'warning' : 'danger'),
          mkRow('Excess Cash Cushion', fmtCurr(noi - ds)),
          mkRow('Max Loan Service @ 1.25x', fmtCurr(noi / 1.25)),
        ],
        warnings: dscr < 1.25 ? ['DSCR sits below standard 1.25x commercial lender underwriting threshold.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Monte Carlo Runway Sensitivity'),
    name: 'Monte Carlo Runway Sensitivity',
    sector: 'Finance',
    shortDescription: 'Stress-test startup cash runway across bear (-20%), base, and bull (+20%) revenue bands.',
    usageNote: 'Enter cash reserves, gross monthly burn, base revenue, and volatility spread %.',
    benchmarkLabel: 'Downside Runway (Months)',
    defaultFloor: 9,
    defaultCeiling: 48,
    checklistItems: [
      'Committed credit facilities separated from unrestricted cash',
      'Gross monthly payroll & vendor commitments locked',
      'Revenue downside shock (-20%) covers seasonal troughs',
      'Hiring freeze trigger month documented at 9-month runway',
      'Collections lag factored into cash timing',
    ],
    templateBody: (org, owner, period) =>
      `# Runway Stress Memo — ${org}\nOwner: ${owner} | Period: ${period}\n- Trigger Policy: Initiate bridge or cost cuts if Bear Runway < 9 months`,
    fields: [
      numField('cash', 'Cash on Hand ($)', '900000'),
      numField('burn', 'Gross Monthly Spend ($)', '110000'),
      numField('rev', 'Monthly Revenue Base ($)', '65000'),
      numField('shock', 'Revenue Variance Band (%)', '20'),
    ],
    compute: (i) => {
      const cash = Math.max(0, pNum(i, 'cash', 900000));
      const burn = Math.max(0, pNum(i, 'burn', 110000));
      const rev = Math.max(0, pNum(i, 'rev', 65000));
      const shock = Math.max(0, pNum(i, 'shock', 20)) / 100;
      const calcRunway = (r: number) => {
        const net = burn - r;
        return net <= 0 ? 'Cash Positive' : `${fmtDec(cash / net, 1)} mo`;
      };
      const bearNet = burn - rev * (1 - shock);
      const bearMo = bearNet <= 0 ? 999 : cash / bearNet;
      return {
        rows: [
          mkRow(`Bear Case (-${fmtDec(shock * 100, 0)}% Rev)`, calcRunway(rev * (1 - shock)), true, bearMo < 9 ? 'danger' : 'warning'),
          mkRow('Base Case Runway', calcRunway(rev), true),
          mkRow(`Bull Case (+${fmtDec(shock * 100, 0)}% Rev)`, calcRunway(rev * (1 + shock)), false, 'positive'),
        ],
        warnings: bearMo < 9 ? ['Downside scenario drops cash runway under 9 months.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Convertible Note & SAFE Dilution'),
    name: 'Convertible Note & SAFE Dilution',
    sector: 'Finance',
    shortDescription: 'Model SAFE/convertible note conversion price and founder equity dilution under Valuation Cap vs. Discount.',
    usageNote: 'Input SAFE investment, valuation cap, discount %, and priced Series A pre-money valuation.',
    benchmarkLabel: 'SAFE Conversion Ownership %',
    defaultFloor: 2,
    defaultCeiling: 25,
    checklistItems: [
      'Post-money vs pre-money SAFE structure verified',
      'Valuation cap vs discount conversion takes lower price',
      'Option pool refresh sizing factored into Series A pre-money',
      'Pro-rata side letter rights tracked cleanly',
      'Accrued simple interest (if convertible note) included',
    ],
    templateBody: (org, owner, period) =>
      `# SAFE Dilution Summary — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Effective Valuation = min(Cap, PreMoney * (1 - Discount))`,
    fields: [
      numField('safeAmt', 'SAFE Investment Raised ($)', '750000'),
      numField('cap', 'SAFE Valuation Cap ($)', '8000000', '1'),
      numField('disc', 'Conversion Discount (%)', '20'),
      numField('seriesA', 'Priced Round Pre-Money ($)', '12000000', '1'),
    ],
    compute: (i) => {
      const safe = Math.max(0, pNum(i, 'safeAmt', 750000));
      const cap = Math.max(1, pNum(i, 'cap', 8000000));
      const disc = Math.min(90, Math.max(0, pNum(i, 'disc', 20))) / 100;
      const pre = Math.max(1, pNum(i, 'seriesA', 12000000));
      const discVal = pre * (1 - disc);
      const effVal = Math.min(cap, discVal);
      const ownership = (safe / (effVal + safe)) * 100;
      return {
        rows: [
          mkRow('Effective Conversion Valuation', fmtCurr(effVal, '$', 0), true),
          mkRow('Governing Mechanism', cap <= discVal ? 'Valuation Cap Applies' : 'Discount Rate Applies'),
          mkRow('Implied SAFE Investor %', fmtPctVal(ownership), true, 'warning'),
        ],
        warnings: ownership > 25 ? ['SAFE dilution exceeds 25%—review cap sizing before next raise.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Treasury Yield vs T-Bill After-Tax'),
    name: 'Treasury Yield vs T-Bill After-Tax',
    sector: 'Finance',
    shortDescription: 'Compare corporate savings/CD APY against state-tax-exempt US Treasury Bill after-tax yield.',
    usageNote: 'Enter corporate HYSA yield, T-Bill yield, federal tax %, and state/local marginal tax %.',
    benchmarkLabel: 'After-Tax Spread (bps)',
    defaultFloor: -50,
    defaultCeiling: 300,
    checklistItems: [
      'State/local tax exemption of US Treasuries verified',
      'FDIC / SIPC sweep limits verified for corporate cash',
      'Maturity ladder aligned with quarterly cash needs',
      'Brokerage basis-point custody fee deducted',
      'Net Tax-Equivalent Yield compared cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# Corporate Cash Treasury Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Note: US T-Bills are exempt from state and local income tax`,
    fields: [
      numField('bankYield', 'Taxable Bank / CD Yield (%)', '4.8'),
      numField('tbillYield', 'US T-Bill Yield (%)', '4.6'),
      numField('fedTax', 'Federal Marginal Tax (%)', '21'),
      numField('stateTax', 'State & Local Tax (%)', '8'),
    ],
    compute: (i) => {
      const bank = pNum(i, 'bankYield', 4.8);
      const tb = pNum(i, 'tbillYield', 4.6);
      const fed = Math.max(0, pNum(i, 'fedTax', 21)) / 100;
      const state = Math.max(0, pNum(i, 'stateTax', 8)) / 100;
      const bankNet = bank * (1 - fed - state);
      const tbillNet = tb * (1 - fed);
      const bps = (tbillNet - bankNet) * 100;
      return {
        rows: [
          mkRow('T-Bill Net After-Tax Yield', fmtPctVal(tbillNet), true, 'positive'),
          mkRow('Bank / CD Net After-Tax Yield', fmtPctVal(bankNet)),
          mkRow('T-Bill Advantage (bps)', `${fmtDec(bps, 1)} bps`, true, bps >= 0 ? 'positive' : 'warning'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'EBITDA Multiple Enterprise Value'),
    name: 'EBITDA Multiple Enterprise Value',
    sector: 'Finance',
    shortDescription: 'Estimate Enterprise Value (EV) and Equity Value bridge from normalized EBITDA, debt, and cash.',
    usageNote: 'Enter normalized TTM EBITDA, EV/EBITDA valuation multiple, total debt, and unrestricted cash.',
    benchmarkLabel: 'Implied Equity Value ($)',
    defaultFloor: 0,
    defaultCeiling: 100000000,
    checklistItems: [
      'Non-recurring owner add-backs substantiated in QoE',
      'Comparable transaction EBITDA multiple verified',
      'Debt-like items (unfunded liabilities) included in net debt',
      'Normalized Net Working Capital peg checked separately',
      'Cash vs trapped foreign cash separated',
    ],
    templateBody: (org, owner, period) =>
      `# Valuation Bridge — ${org}\nOwner: ${owner} | Period: ${period}\n- Equity Value = (EBITDA * Multiple) - Total Debt + Cash`,
    fields: [
      numField('ebitda', 'Normalized TTM EBITDA ($)', '1200000'),
      numField('mult', 'EV / EBITDA Multiple (x)', '7.5'),
      numField('debt', 'Total Interest-Bearing Debt ($)', '1800000'),
      numField('cash', 'Unrestricted Cash ($)', '450000'),
    ],
    compute: (i) => {
      const ebitda = pNum(i, 'ebitda', 1200000);
      const mult = Math.max(0, pNum(i, 'mult', 7.5));
      const debt = Math.max(0, pNum(i, 'debt', 1800000));
      const cash = Math.max(0, pNum(i, 'cash', 450000));
      const ev = ebitda * mult;
      const eq = ev - debt + cash;
      return {
        rows: [
          mkRow('Implied Enterprise Value (EV)', fmtCurr(ev), true),
          mkRow('Implied Equity Value', fmtCurr(eq), true, eq >= 0 ? 'positive' : 'danger'),
          mkRow('Net Debt (Debt - Cash)', fmtCurr(debt - cash)),
        ],
        warnings: eq < 0 ? ['Net debt exceeds Enterprise Value, yielding zero residual equity value.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Free Cash Flow (FCF) Bridge'),
    name: 'Free Cash Flow (FCF) Bridge',
    sector: 'Finance',
    shortDescription: 'Derive Unlevered Free Cash Flow (UFCF) from EBIT, taxes, D&A, CapEx, and working capital delta.',
    usageNote: 'Input EBIT, effective tax %, D&A add-back, capital expenditures, and increase in Net Working Capital.',
    benchmarkLabel: 'Unlevered FCF Margin %',
    defaultFloor: 5,
    defaultCeiling: 45,
    checklistItems: [
      'NOPAT excludes non-operating interest income/expense',
      'Non-cash D&A verified against cash flow statement',
      'Maintenance vs growth CapEx separated cleanly',
      'Increase in NWC subtracted as cash outflow',
      'Cash conversion ratio (FCF / EBITDA) benchmarked',
    ],
    templateBody: (org, owner, period) =>
      `# UFCF Bridge — ${org}\nOwner: ${owner} | Period: ${period}\n- UFCF = EBIT*(1-T) + D&A - CapEx - Delta_NWC`,
    fields: [
      numField('ebit', 'Operating Profit EBIT ($)', '500000', '-10000000'),
      numField('tax', 'Effective Tax Rate (%)', '25'),
      numField('da', 'Depreciation & Amortization ($)', '75000'),
      numField('capex', 'Capital Expenditures ($)', '60000'),
      numField('dnwc', 'Increase in Working Capital ($)', '25000', '-1000000'),
    ],
    compute: (i) => {
      const ebit = pNum(i, 'ebit', 500000);
      const t = Math.min(90, Math.max(0, pNum(i, 'tax', 25))) / 100;
      const da = Math.max(0, pNum(i, 'da', 75000));
      const capex = Math.max(0, pNum(i, 'capex', 60000));
      const dnwc = pNum(i, 'dnwc', 25000);
      const nopat = ebit * (1 - t);
      const ufcf = nopat + da - capex - dnwc;
      const ebitda = ebit + da;
      return {
        rows: [
          mkRow('Unlevered Free Cash Flow', fmtCurr(ufcf), true, ufcf >= 0 ? 'positive' : 'danger'),
          mkRow('NOPAT (After-Tax EBIT)', fmtCurr(nopat)),
          mkRow('FCF / EBITDA Conversion', ebitda > 0 ? fmtPctVal((ufcf / ebitda) * 100) : 'N/A'),
        ],
        warnings: ufcf < 0 ? ['Negative Free Cash Flow; CapEx + NWC expansion exceeds operating cash generation.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'FX Forward Hedging Break-Even'),
    name: 'FX Forward Hedging Break-Even',
    sector: 'Finance',
    shortDescription: 'Calculate forward hedge premium/discount points and break-even spot FX rate for cross-border receipts.',
    usageNote: 'Enter notional foreign exposure, current spot rate, forward locked rate, and bank spread fee %.',
    benchmarkLabel: 'Hedge Cost %',
    defaultFloor: 0,
    defaultCeiling: 3.5,
    checklistItems: [
      'Underlying foreign invoice exposure matched in tenor',
      'Forward points reflect interest rate differential cleanly',
      'Mark-to-market credit line requirement confirmed',
      'Natural FX revenue/cost offsets netted prior to hedging',
      'Hedge accounting documentation logged under ASC 815',
    ],
    templateBody: (org, owner, period) =>
      `# FX Treasury Hedge — ${org}\nOwner: ${owner} | Period: ${period}\n- Coverage Policy: Lock 75% of 90-day confirmed receivables`,
    fields: [
      numField('notional', 'Foreign Receivable Notional', '250000'),
      numField('spot', 'Current Spot Rate', '84.50', '0.0001'),
      numField('fwd', 'Locked Forward Rate', '85.10', '0.0001'),
      numField('feePct', 'Bank Execution Spread (%)', '0.25'),
    ],
    compute: (i) => {
      const not = Math.max(0, pNum(i, 'notional', 250000));
      const spot = Math.max(0.0001, pNum(i, 'spot', 84.5));
      const fwd = Math.max(0.0001, pNum(i, 'fwd', 85.1));
      const fee = Math.max(0, pNum(i, 'feePct', 0.25)) / 100;
      const netRate = fwd * (1 - fee);
      const hedgedOut = not * netRate;
      const spotOut = not * spot;
      const diffPct = ((netRate - spot) / spot) * 100;
      return {
        rows: [
          mkRow('Effective Net Locked Rate', fmtDec(netRate, 4), true),
          mkRow('Guaranteed Local Settlement', fmtDec(hedgedOut, 2), true, 'positive'),
          mkRow('Delta vs Current Spot', fmtDec(hedgedOut - spotOut, 2)),
          mkRow('Forward Gain / (Cost) %', fmtPctVal(diffPct)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Rule of 40 SaaS Scorer'),
    name: 'Rule of 40 SaaS Scorer',
    sector: 'Finance',
    shortDescription: 'Combine annual recurring revenue (ARR) growth % and Free Cash Flow margin % against the 40% benchmark.',
    usageNote: 'Enter YoY revenue growth %, Free Cash Flow (or EBITDA) margin %, and current ARR.',
    benchmarkLabel: 'Rule of 40 Score (%)',
    defaultFloor: 40,
    defaultCeiling: 120,
    checklistItems: [
      'YoY organic ARR growth excludes inorganic M&A spikes',
      'FCF margin measured on consistent GAAP/cash basis',
      'Score >= 40% achieved via balanced growth & efficiency',
      'Burn multiple checked alongside Rule of 40',
      'Multi-quarter trajectory reviewed with Board',
    ],
    templateBody: (org, owner, period) =>
      `# SaaS Rule of 40 Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule of 40 = YoY Growth % + FCF Margin %`,
    fields: [
      numField('growth', 'YoY ARR Growth Rate (%)', '32', '-100'),
      numField('fcfMargin', 'FCF / Operating Margin (%)', '12', '-200'),
      numField('arr', 'Current ARR ($)', '4500000'),
    ],
    compute: (i) => {
      const g = pNum(i, 'growth', 32);
      const m = pNum(i, 'fcfMargin', 12);
      const arr = Math.max(0, pNum(i, 'arr', 4500000));
      const score = g + m;
      const fcfDollars = (arr * m) / 100;
      return {
        rows: [
          mkRow('Rule of 40 Composite Score', fmtPctVal(score, 1), true, score >= 40 ? 'positive' : score >= 25 ? 'warning' : 'danger'),
          mkRow('Benchmark Gap vs 40%', `${score >= 40 ? '+' : ''}${fmtDec(score - 40, 1)} pts`),
          mkRow('Implied Annual FCF Run-Rate', fmtCurr(fcfDollars)),
        ],
        warnings: score < 40 ? ['Combined score trails the 40% institutional SaaS benchmark.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Finance', 'Bond Yield to Maturity (YTM)'),
    name: 'Bond Yield to Maturity (YTM)',
    sector: 'Finance',
    shortDescription: 'Approximate annual Bond Yield to Maturity (YTM) and current yield from price, coupon, and years left.',
    usageNote: 'Enter bond par value, market clean price, annual coupon rate %, and years to maturity.',
    benchmarkLabel: 'Approx YTM (%)',
    defaultFloor: 2,
    defaultCeiling: 15,
    checklistItems: [
      'Clean bond price excludes accrued unpaid coupon interest',
      'Annual vs semi-annual compounding convention aligned',
      'Callable bond yield-to-worst checked if callable',
      'Credit rating and default spread benchmarked',
      'After-tax equivalent yield checked for municipal issues',
    ],
    templateBody: (org, owner, period) =>
      `# Fixed Income YTM Note — ${org}\nOwner: ${owner} | Period: ${period}\n- Approx YTM = [C + (F - P)/n] / [(F + P)/2]`,
    fields: [
      numField('par', 'Face / Par Value ($)', '1000', '1'),
      numField('price', 'Current Market Price ($)', '940', '1'),
      numField('coupon', 'Annual Coupon Rate (%)', '5.0'),
      numField('years', 'Years to Maturity', '5', '0.5'),
    ],
    compute: (i) => {
      const f = Math.max(1, pNum(i, 'par', 1000));
      const p = Math.max(1, pNum(i, 'price', 940));
      const c = f * (Math.max(0, pNum(i, 'coupon', 5)) / 100);
      const n = Math.max(0.5, pNum(i, 'years', 5));
      const approxYtm = ((c + (f - p) / n) / ((f + p) / 2)) * 100;
      const curYield = (c / p) * 100;
      return {
        rows: [
          mkRow('Approximate YTM', fmtPctVal(approxYtm), true, 'positive'),
          mkRow('Current Coupon Yield', fmtPctVal(curYield)),
          mkRow('Annual Dollar Coupon', fmtCurr(c)),
          mkRow('Trading Status', p < f ? 'Discount Bond' : p > f ? 'Premium Bond' : 'At Par'),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 3. GST (10) ====================
  {
    id: slugifyTopic('GST', 'Reverse Charge Mechanism (RCM) GST'),
    name: 'Reverse Charge Mechanism (RCM) GST',
    sector: 'GST',
    shortDescription: 'Compute self-assessed RCM GST payable in cash and eligible subsequent Input Tax Credit (ITC).',
    usageNote: 'Enter taxable value of notified RCM inward service/goods, GST slab %, and intrastate vs. interstate supply.',
    benchmarkLabel: 'RCM Cash Tax Payable (₹)',
    defaultFloor: 0,
    defaultCeiling: 500000,
    checklistItems: [
      'Self-invoice issued for unregistered RCM supplier',
      'Payment voucher prepared at time of supplier settlement',
      'RCM tax liability paid strictly in cash ledger (not ITC)',
      'Eligible RCM tax claimed as ITC in same/subsequent period',
      'GSTR-3B Table 3.1(d) reconciled accurately',
    ],
    templateBody: (org, owner, period) =>
      `# GST RCM Compliance Log — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: RCM Liability must be discharged via Electronic Cash Ledger`,
    fields: [
      numField('val', 'Inward Taxable Value (₹)', '50000'),
      selField('rate', 'GST Slab (%)', '18', [
        { value: '5', label: '5% (GTA / Specified)' },
        { value: '12', label: '12%' },
        { value: '18', label: '18% (Legal / Import / Director)' },
        { value: '28', label: '28%' },
      ]),
      selField('supply', 'Supply Type', 'intra', [
        { value: 'intra', label: 'Intrastate (CGST + SGST)' },
        { value: 'inter', label: 'Interstate / Import (IGST)' },
      ]),
    ],
    compute: (i) => {
      const val = Math.max(0, pNum(i, 'val', 50000));
      const rate = pNum(i, 'rate', 18);
      const supply = i.supply ?? 'intra';
      const tax = (val * rate) / 100;
      return {
        rows: [
          mkRow('Total Cash GST Payable (RCM)', fmtCurr(tax, '₹'), true, 'warning'),
          ...(supply === 'intra'
            ? [
                mkRow(`CGST (${rate / 2}%)`, fmtCurr(tax / 2, '₹')),
                mkRow(`SGST (${rate / 2}%)`, fmtCurr(tax / 2, '₹')),
              ]
            : [mkRow(`IGST (${rate}%)`, fmtCurr(tax, '₹'))]),
          mkRow('Reclaimable Eligible ITC (Post-Cash Payment)', fmtCurr(tax, '₹'), false, 'positive'),
        ],
        warnings: ['RCM output liability cannot be offset using existing Electronic Credit Ledger balance.'],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'Composition Scheme Turnover Tax'),
    name: 'Composition Scheme Turnover Tax',
    sector: 'GST',
    shortDescription: 'Calculate quarterly GST liability under Section 10 Composition Scheme (1%, 5%, or 6% flat turnover).',
    usageNote: 'Enter quarterly gross taxable + exempt turnover and select eligible composition trader/restaurant/service tier.',
    benchmarkLabel: 'Quarterly Composition Tax (₹)',
    defaultFloor: 0,
    defaultCeiling: 150000,
    checklistItems: [
      'Aggregate annual turnover below ₹1.5 Cr (or ₹50L services)',
      'Zero interstate outward supplies made during quarter',
      'Bill of Supply issued without collecting GST from buyers',
      'No Input Tax Credit claimed on inward purchases',
      'CMP-08 quarterly return filed before the 18th',
    ],
    templateBody: (org, owner, period) =>
      `# GST CMP-08 Quarterly Summary — ${org}\nOwner: ${owner} | Period: ${period}\n- Note: Composition dealers issue Bill of Supply and cannot collect GST`,
    fields: [
      numField('turnover', 'Quarterly Turnover (₹)', '1200000'),
      selField('tier', 'Dealer Category', '1', [
        { value: '1', label: '1% — Manufacturers & Traders' },
        { value: '5', label: '5% — Restaurants (Non-Alcohol)' },
        { value: '6', label: '6% — Service Providers (Sec 10(2A))' },
      ]),
    ],
    compute: (i) => {
      const turn = Math.max(0, pNum(i, 'turnover', 1200000));
      const rate = pNum(i, 'tier', 1);
      const tax = (turn * rate) / 100;
      return {
        rows: [
          mkRow('Total Quarterly GST Payable', fmtCurr(tax, '₹'), true),
          mkRow(`CGST (${rate / 2}%)`, fmtCurr(tax / 2, '₹')),
          mkRow(`SGST (${rate / 2}%)`, fmtCurr(tax / 2, '₹')),
        ],
        warnings: turn * 4 > 15000000 ? ['Annualized turnover exceeds ₹1.5 Cr composition threshold.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'E-Way Bill Distance Validity Helper'),
    name: 'E-Way Bill Distance Validity Helper',
    sector: 'GST',
    shortDescription: 'Estimate statutory E-Way Bill transit validity days from consignment distance and cargo mode.',
    usageNote: 'Enter consignment value, transit distance in kilometers, and cargo category (Normal vs ODC).',
    benchmarkLabel: 'Statutory Validity (Days)',
    defaultFloor: 1,
    defaultCeiling: 30,
    checklistItems: [
      'Consignment value > ₹50,000 threshold verified',
      'Part-B vehicle number updated prior to road dispatch',
      'Pin-to-Pin road distance verified cleanly',
      'Validity extension filed within 8 hours of expiry if delayed',
      'HSN and invoice reference match physical challan',
    ],
    templateBody: (org, owner, period) =>
      `# E-Way Bill Dispatch Rule — ${org}\nOwner: ${owner} | Period: ${period}\n- Normal Cargo Rule: 1 day per 200 km (or part thereof)`,
    fields: [
      numField('val', 'Consignment Value (₹)', '125000'),
      numField('km', 'Transit Distance (km)', '450', '1'),
      selField('cargo', 'Cargo Type', 'normal', [
        { value: 'normal', label: 'Normal Cargo (200 km/day)' },
        { value: 'odc', label: 'Over Dimensional Cargo (20 km/day)' },
      ]),
    ],
    compute: (i) => {
      const val = Math.max(0, pNum(i, 'val', 125000));
      const km = Math.max(1, pNum(i, 'km', 450));
      const step = i.cargo === 'odc' ? 20 : 200;
      const days = Math.max(1, Math.ceil(km / step));
      return {
        rows: [
          mkRow('E-Way Bill Required?', val > 50000 ? 'Yes (> ₹50,000)' : 'Optional (<= ₹50,000)', true, val > 50000 ? 'warning' : 'positive'),
          mkRow('Statutory Validity Period', `${days} day${days === 1 ? '' : 's'}`, true),
          mkRow('Distance Rule Applied', `${step} km per day slab`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'HSN / SAC Slab Verification Guide'),
    name: 'HSN / SAC Slab Verification Guide',
    sector: 'GST',
    shortDescription: 'Validate HSN/SAC tax rate slabs, turnover digit length rules (4 vs 6 digits), and invoice split.',
    usageNote: 'Enter annual turnover (₹ Cr), invoice taxable amount, and applicable HSN/SAC GST rate %.',
    benchmarkLabel: 'Required HSN Digits',
    defaultFloor: 4,
    defaultCeiling: 8,
    checklistItems: [
      'Annual turnover > ₹5 Cr enforces 6-digit HSN codes',
      'HSN chapter matches actual product description',
      'SAC 99xxxx prefix used consistently for services',
      'Exempt vs nil-rated classification checked against notification',
      'GSTR-1 Table 12 HSN summary matches tax registers',
    ],
    templateBody: (org, owner, period) =>
      `# HSN/SAC Governance — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: <=₹5 Cr = 4 digits (B2B); >₹5 Cr = 6 digits mandatory`,
    fields: [
      numField('turnoverCr', 'Aggregate Annual Turnover (₹ Cr)', '6.5'),
      numField('taxable', 'Sample Taxable Line Amount (₹)', '25000'),
      selField('slab', 'Matched HSN / SAC Slab (%)', '18', [
        { value: '0', label: '0% (Exempt / Essential)' },
        { value: '5', label: '5%' },
        { value: '12', label: '12%' },
        { value: '18', label: '18%' },
        { value: '28', label: '28%' },
      ]),
    ],
    compute: (i) => {
      const cr = Math.max(0, pNum(i, 'turnoverCr', 6.5));
      const amt = Math.max(0, pNum(i, 'taxable', 25000));
      const slab = pNum(i, 'slab', 18);
      const digits = cr > 5 ? 6 : 4;
      const tax = (amt * slab) / 100;
      return {
        rows: [
          mkRow('Mandatory HSN Digit Length', `${digits} digits (${cr > 5 ? 'B2B + B2C' : 'B2B Mandatory'})`, true, 'positive'),
          mkRow('Sample Line GST', fmtCurr(tax, '₹')),
          mkRow('Gross Invoice Line', fmtCurr(amt + tax, '₹'), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'GSTR-2B ITC Mismatch Reconciliation'),
    name: 'GSTR-2B ITC Mismatch Reconciliation',
    sector: 'GST',
    shortDescription: 'Quantify Input Tax Credit deltas between purchase books and auto-drafted GSTR-2B before filing GSTR-3B.',
    usageNote: 'Enter ITC recorded in your purchase register vs. ITC reflecting in GSTR-2B portal statement.',
    benchmarkLabel: 'Unmatched ITC Holdback (₹)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Vendor GSTIN filing status checked for monthly vs QRMP',
      'Missing invoices flagged to vendors prior to cut-off',
      'Ineligible Section 17(5) blocked credits segregated',
      'Excess credit not claimed beyond GSTR-2B under Rule 36(4)',
      'Credit notes reflected accurately in net 2B balance',
    ],
    templateBody: (org, owner, period) =>
      `# GSTR-2B Reconciliation — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule 36(4): Claimable ITC strictly capped to GSTR-2B eligible reflection`,
    fields: [
      numField('booksItc', 'Purchase Register Eligible ITC (₹)', '185000'),
      numField('gstr2bItc', 'GSTR-2B Reflected Eligible ITC (₹)', '162000'),
      numField('blocked', 'Blocked Sec 17(5) Credits in 2B (₹)', '6000'),
    ],
    compute: (i) => {
      const books = Math.max(0, pNum(i, 'booksItc', 185000));
      const g2b = Math.max(0, pNum(i, 'gstr2bItc', 162000));
      const blocked = Math.max(0, pNum(i, 'blocked', 6000));
      const claimable = Math.max(0, Math.min(books, g2b - blocked));
      const gap = Math.max(0, books - claimable);
      return {
        rows: [
          mkRow('Net Claimable ITC in GSTR-3B', fmtCurr(claimable, '₹'), true, 'positive'),
          mkRow('Unmatched / Deferred ITC Gap', fmtCurr(gap, '₹'), true, gap > 0 ? 'warning' : 'positive'),
          mkRow('Match Ratio', books > 0 ? fmtPctVal((claimable / books) * 100) : '100%'),
        ],
        warnings: gap > 0 ? [`Hold back ${fmtCurr(gap, '₹')} until suppliers file GSTR-1.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'TCS E-Commerce Operator Deduction'),
    name: 'TCS E-Commerce Operator Deduction',
    sector: 'GST',
    shortDescription: 'Calculate 0.5% statutory GST TCS collection by marketplaces on net taxable seller supplies.',
    usageNote: 'Enter gross marketplace sales, customer returns, and select intrastate vs. interstate supply.',
    benchmarkLabel: 'Net Cash Settlement (₹)',
    defaultFloor: 0,
    defaultCeiling: 10000000,
    checklistItems: [
      'Taxable value excludes GST already charged to shopper',
      'Customer sales returns deducted before computing net TCS',
      'GSTR-8 marketplace credit accepted in Electronic Cash Ledger',
      'TCS rate (0.5% total = 0.25% CGST + 0.25% SGST) verified',
      'Monthly marketplace payout sheet tied to GSTR-1',
    ],
    templateBody: (org, owner, period) =>
      `# E-Commerce GST TCS Memo — ${org}\nOwner: ${owner} | Period: ${period}\n- Statutory Rate: 0.5% on Net Value of Taxable Supplies`,
    fields: [
      numField('grossSales', 'Gross Taxable Supplies (₹)', '400000'),
      numField('returns', 'Sales Returns in Period (₹)', '35000'),
      numField('tcsRate', 'Applicable TCS Rate (%)', '0.5'),
    ],
    compute: (i) => {
      const sales = Math.max(0, pNum(i, 'grossSales', 400000));
      const ret = Math.max(0, pNum(i, 'returns', 35000));
      const rate = Math.max(0, pNum(i, 'tcsRate', 0.5));
      const netTaxable = Math.max(0, sales - ret);
      const tcs = (netTaxable * rate) / 100;
      return {
        rows: [
          mkRow('Net Taxable Value', fmtCurr(netTaxable, '₹')),
          mkRow('GST TCS Deducted (Creditable)', fmtCurr(tcs, '₹'), true, 'warning'),
          mkRow('Net Taxable Payout Before Fees', fmtCurr(netTaxable - tcs, '₹'), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'GST Late Fee & Interest Calculator'),
    name: 'GST Late Fee & Interest Calculator',
    sector: 'GST',
    shortDescription: 'Calculate Section 50 daily 18% GST interest on net cash tax and statutory late return filing fees.',
    usageNote: 'Enter net cash GST payable (after ITC), days delayed beyond due date, and return type.',
    benchmarkLabel: 'Total Late Penalty & Interest (₹)',
    defaultFloor: 0,
    defaultCeiling: 50000,
    checklistItems: [
      'Interest computed on NET cash tax only (Sec 50 proviso)',
      'Exact calendar delay counted from statutory due date',
      'Nil-return lower ₹20/day late fee cap applied if zero tax',
      'Electronic Cash Ledger funded prior to GSTR-3B offset',
      'Delay root cause logged to prevent repeat penalties',
    ],
    templateBody: (org, owner, period) =>
      `# GST Sec 50 Interest & Late Fee — ${org}\nOwner: ${owner} | Period: ${period}\n- Interest Rate: 18% p.a. on Net Cash Liability`,
    fields: [
      numField('netCash', 'Net Cash GST Payable (₹)', '60000'),
      numField('days', 'Days Delayed Past Due Date', '12'),
      selField('nilReturn', 'Return Type', 'taxable', [
        { value: 'taxable', label: 'Taxable Return (₹50/day)' },
        { value: 'nil', label: 'Nil Return (₹20/day)' },
      ]),
    ],
    compute: (i) => {
      const cash = Math.max(0, pNum(i, 'netCash', 60000));
      const days = Math.max(0, Math.round(pNum(i, 'days', 12)));
      const perDay = i.nilReturn === 'nil' ? 20 : 50;
      const interest = (cash * 0.18 * days) / 365;
      const lateFee = Math.min(5000, days * perDay);
      return {
        rows: [
          mkRow('Sec 50 Interest (18% p.a.)', fmtCurr(interest, '₹'), true, 'warning'),
          mkRow('Statutory Late Filing Fee', fmtCurr(lateFee, '₹')),
          mkRow('Total Penalty + Interest', fmtCurr(interest + lateFee, '₹'), true, days > 0 ? 'danger' : 'positive'),
        ],
        warnings: days > 0 ? ['File GSTR-3B immediately; daily interest & late fees accrue until offset.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'Export LUT Zero-Rated Refund Calc'),
    name: 'Export LUT Zero-Rated Refund Calc',
    sector: 'GST',
    shortDescription: 'Calculate Rule 89(4) maximum eligible unutilized ITC cash refund for zero-rated LUT exports.',
    usageNote: 'Enter zero-rated export turnover, total adjusted turnover, and net period ITC.',
    benchmarkLabel: 'Eligible Export ITC Refund (₹)',
    defaultFloor: 0,
    defaultCeiling: 5000000,
    checklistItems: [
      'Letter of Undertaking (LUT) filed cleanly for fiscal year',
      'Shipping bills & e-BRC / FIRC realizations matched',
      'Capital goods ITC excluded from Net ITC numerator',
      'Adjusted total turnover excludes exempt supplies properly',
      'RFD-01 refund claim filed within 2 years of export date',
    ],
    templateBody: (org, owner, period) =>
      `# Export Refund Formula (Rule 89(4)) — ${org}\nOwner: ${owner} | Period: ${period}\n- Refund = (Zero-Rated Export Turnover * Net ITC) / Adjusted Total Turnover`,
    fields: [
      numField('expTurn', 'Zero-Rated Export Turnover (₹)', '1500000'),
      numField('adjTurn', 'Adjusted Total Turnover (₹)', '2000000', '1'),
      numField('netItc', 'Net Eligible Inputs/Services ITC (₹)', '160000'),
    ],
    compute: (i) => {
      const exp = Math.max(0, pNum(i, 'expTurn', 1500000));
      const adj = Math.max(exp || 1, pNum(i, 'adjTurn', 2000000));
      const itc = Math.max(0, pNum(i, 'netItc', 160000));
      const maxRefund = (exp * itc) / adj;
      return {
        rows: [
          mkRow('Max Eligible ITC Refund', fmtCurr(maxRefund, '₹'), true, 'positive'),
          mkRow('Export Share of Turnover', fmtPctVal((exp / adj) * 100)),
          mkRow('Remaining Domestic ITC', fmtCurr(itc - maxRefund)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'Credit Note Taxable Value Adjuster'),
    name: 'Credit Note Taxable Value Adjuster',
    sector: 'GST',
    shortDescription: 'Recalculate taxable value reduction and CGST/SGST/IGST tax reversal on Section 34 credit notes.',
    usageNote: 'Enter original invoice taxable amount, returned/discounted value, and applicable GST rate %.',
    benchmarkLabel: 'Total Credit Note Value (₹)',
    defaultFloor: 0,
    defaultCeiling: 2000000,
    checklistItems: [
      'Original tax invoice number and date linked on Credit Note',
      'Issued before November 30 statutory cut-off of next FY',
      'Recipient reversed corresponding ITC in their GSTR-3B',
      'Output tax reduction reported cleanly in GSTR-1 Table 9B',
      'Returned inventory received back into stock register',
    ],
    templateBody: (org, owner, period) =>
      `# Sec 34 GST Credit Note Memo — ${org}\nOwner: ${owner} | Period: ${period}\n- Ensures taxable value and GST output reverse proportionally`,
    fields: [
      numField('origBase', 'Original Taxable Invoice (₹)', '100000'),
      numField('retBase', 'Returned / Reduced Taxable Value (₹)', '25000'),
      numField('rate', 'GST Rate (%)', '18'),
    ],
    compute: (i) => {
      const orig = Math.max(0, pNum(i, 'origBase', 100000));
      const ret = Math.min(orig, Math.max(0, pNum(i, 'retBase', 25000)));
      const rate = Math.max(0, pNum(i, 'rate', 18));
      const taxRev = (ret * rate) / 100;
      return {
        rows: [
          mkRow('Total Credit Note Value', fmtCurr(ret + taxRev, '₹'), true),
          mkRow('GST Tax Reversal', fmtCurr(taxRev, '₹'), true, 'positive'),
          mkRow('Net Adjusted Invoice Base', fmtCurr(orig - ret, '₹')),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('GST', 'Import IGST & Basic Customs Duty'),
    name: 'Import IGST & Basic Customs Duty',
    sector: 'GST',
    shortDescription: 'Compute landed import tax stack including CIF Assessable Value, Basic Customs Duty, SWS, and IGST.',
    usageNote: 'Enter CIF assessable value, Basic Customs Duty (BCD %), Social Welfare Surcharge %, and IGST %.',
    benchmarkLabel: 'Effective Landed Tax %',
    defaultFloor: 5,
    defaultCeiling: 65,
    checklistItems: [
      'CIF assessable value includes international freight + insurance',
      'Social Welfare Surcharge (10% of BCD) compounded properly',
      'IGST computed on (AV + BCD + SWS) stacked base',
      'Bill of Entry IGST matched for ITC claim eligibility',
      'BCD treated as non-creditable landed inventory cost',
    ],
    templateBody: (org, owner, period) =>
      `# Import Customs Duty Stack — ${org}\nOwner: ${owner} | Period: ${period}\n- Stack: AV -> +BCD -> +SWS(10% BCD) -> +IGST`,
    fields: [
      numField('av', 'CIF Assessable Value (₹)', '500000'),
      numField('bcdRate', 'Basic Customs Duty (BCD %)', '10'),
      numField('swsRate', 'SWS (% of BCD)', '10'),
      numField('igstRate', 'IGST Slab (%)', '18'),
    ],
    compute: (i) => {
      const av = Math.max(0, pNum(i, 'av', 500000));
      const bcd = (av * Math.max(0, pNum(i, 'bcdRate', 10))) / 100;
      const sws = (bcd * Math.max(0, pNum(i, 'swsRate', 10))) / 100;
      const igstBase = av + bcd + sws;
      const igst = (igstBase * Math.max(0, pNum(i, 'igstRate', 18))) / 100;
      const totalDuty = bcd + sws + igst;
      return {
        rows: [
          mkRow('Basic Customs + SWS (Non-Creditable)', fmtCurr(bcd + sws, '₹')),
          mkRow('Import IGST (ITC Eligible)', fmtCurr(igst, '₹'), true, 'positive'),
          mkRow('Total Customs Payable', fmtCurr(totalDuty, '₹'), true, 'warning'),
          mkRow('Landed Cost After ITC', fmtCurr(av + bcd + sws, '₹')),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 4. INVOICING (10) ====================
  {
    id: slugifyTopic('Invoicing', 'Retainer Proration Invoice Helper'),
    name: 'Retainer Proration Invoice Helper',
    sector: 'Invoicing',
    shortDescription: 'Prorate partial-month client retainers accurately by active service days and billing cycle length.',
    usageNote: 'Enter full monthly retainer fee, days in billing month, and active billable days.',
    benchmarkLabel: 'Prorated Invoice Due ($)',
    defaultFloor: 100,
    defaultCeiling: 100000,
    checklistItems: [
      'Contract start/end date alignment verified',
      'Billing cycle length (28/30/31 calendar vs workdays) agreed',
      'Line-item date span printed clearly on invoice',
      'Subsequent full-month auto-billing scheduled cleanly',
      'Applicable sales tax / GST applied to prorated net',
    ],
    templateBody: (org, owner, period) =>
      `# Prorated Retainer Line — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Monthly Fee * (Active Days / Cycle Days)`,
    fields: [
      numField('fee', 'Full Monthly Retainer ($)', '4500'),
      numField('cycleDays', 'Days in Billing Month', '30', '1'),
      numField('activeDays', 'Active Service Days', '18'),
    ],
    compute: (i) => {
      const fee = Math.max(0, pNum(i, 'fee', 4500));
      const cycle = Math.max(1, pNum(i, 'cycleDays', 30));
      const active = Math.min(cycle, Math.max(0, pNum(i, 'activeDays', 18)));
      const due = (fee * active) / cycle;
      return {
        rows: [
          mkRow('Prorated Invoice Amount', fmtCurr(due), true, 'positive'),
          mkRow('Daily Retainer Rate', fmtCurr(fee / cycle)),
          mkRow('Billed Share of Month', fmtPctVal((active / cycle) * 100)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Milestone Billing Schedule Splitter'),
    name: 'Milestone Billing Schedule Splitter',
    sector: 'Invoicing',
    shortDescription: 'Split fixed-bid project contracts into 3 staged milestone draw invoices with retention tracking.',
    usageNote: 'Enter total contract price and percentage weights for Deposit, Mid-Project, and Final Acceptance.',
    benchmarkLabel: 'Milestone Sum Check %',
    defaultFloor: 100,
    defaultCeiling: 100,
    checklistItems: [
      'Milestone percentage splits sum strictly to 100%',
      'Objective acceptance criteria defined for each draw',
      'Upfront deposit collected prior to project kickoff',
      'Final milestone includes formal client sign-off window',
      'Tax applied separately upon each invoice trigger',
    ],
    templateBody: (org, owner, period) =>
      `# Milestone Payment Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard Split: 40% Kickoff / 30% UAT / 30% Go-Live`,
    fields: [
      numField('contract', 'Total Fixed-Bid Contract ($)', '40000'),
      numField('m1', 'Milestone 1 Kickoff (%)', '40'),
      numField('m2', 'Milestone 2 Delivery (%)', '30'),
      numField('m3', 'Milestone 3 Sign-Off (%)', '30'),
    ],
    compute: (i) => {
      const c = Math.max(0, pNum(i, 'contract', 40000));
      const m1 = pNum(i, 'm1', 40);
      const m2 = pNum(i, 'm2', 30);
      const m3 = pNum(i, 'm3', 30);
      const sum = m1 + m2 + m3;
      return {
        rows: [
          mkRow(`Milestone 1 (${m1}%)`, fmtCurr((c * m1) / 100), true),
          mkRow(`Milestone 2 (${m2}%)`, fmtCurr((c * m2) / 100)),
          mkRow(`Milestone 3 (${m3}%)`, fmtCurr((c * m3) / 100)),
          mkRow('Schedule Allocation Total', fmtPctVal(sum, 1), true, Math.abs(sum - 100) < 0.01 ? 'positive' : 'danger'),
        ],
        warnings: Math.abs(sum - 100) > 0.01 ? [`Milestone percentages sum to ${sum}%; adjust to equal 100%.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Early-Payment Discount (2/10 Net 30)'),
    name: 'Early-Payment Discount (2/10 Net 30)',
    sector: 'Invoicing',
    shortDescription: 'Calculate annualized financing cost/return of 2/10 Net 30 or custom early-settlement invoice discounts.',
    usageNote: 'Enter invoice total, early discount %, discount window days, and full net payment term days.',
    benchmarkLabel: 'Implied Annualized APR %',
    defaultFloor: 8,
    defaultCeiling: 60,
    checklistItems: [
      'Early discount applied strictly to pre-tax subtotal where required',
      'Settlement date clears within exact discount day window',
      'Implied APR compared against credit line borrowing rate',
      'Credit memo / discount adjustment posted to Discounts Taken',
      'Payment portal supports automated early-pay deduction',
    ],
    templateBody: (org, owner, period) =>
      `# Trade Credit APR Analysis — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: APR = [Disc / (1 - Disc)] * [365 / (NetDays - DiscDays)]`,
    fields: [
      numField('inv', 'Invoice Amount ($)', '25000'),
      numField('discPct', 'Early Settlement Discount (%)', '2'),
      numField('discDays', 'Discount Window (Days)', '10'),
      numField('netDays', 'Full Net Terms (Days)', '30', '2'),
    ],
    compute: (i) => {
      const inv = Math.max(0, pNum(i, 'inv', 25000));
      const d = Math.min(50, Math.max(0, pNum(i, 'discPct', 2))) / 100;
      const dDays = Math.max(0, pNum(i, 'discDays', 10));
      const nDays = Math.max(dDays + 1, pNum(i, 'netDays', 30));
      const apr = (d / (1 - d)) * (365 / (nDays - dDays)) * 100;
      const saved = inv * d;
      return {
        rows: [
          mkRow('Implied Annualized Cost (APR)', fmtPctVal(apr), true, apr > 15 ? 'positive' : 'warning'),
          mkRow('Immediate Dollar Discount', fmtCurr(saved), true),
          mkRow('Discounted Early Payoff', fmtCurr(inv - saved)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Withholding TDS Net Receivable Calc'),
    name: 'Withholding TDS Net Receivable Calc',
    sector: 'Invoicing',
    shortDescription: 'Compute exact bank remittance receivable after statutory TDS withholding on gross vs. base fees.',
    usageNote: 'Enter invoice base fee, GST %, and statutory TDS % (deducted strictly on pre-GST base).',
    benchmarkLabel: 'Net Cash Receivable (₹)',
    defaultFloor: 0,
    defaultCeiling: 10000000,
    checklistItems: [
      'TDS deducted solely on base taxable fee (excluding GST)',
      'Correct section rate (194J 10%, 194C 1%/2%) applied',
      'PAN verified cleanly to avoid 20% higher deduction',
      'TDS Receivable asset ledger matches Form 26AS / AIS',
      'Quarterly Form 16A certificate reconciled with client',
    ],
    templateBody: (org, owner, period) =>
      `# TDS Receivable Breakdown — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: TDS applies on Pre-GST Fee; Net Cash = (Base + GST) - TDS`,
    fields: [
      numField('base', 'Taxable Professional Fee (₹)', '100000'),
      numField('gstPct', 'GST Rate (%)', '18'),
      numField('tdsPct', 'TDS Withholding Rate (%)', '10'),
    ],
    compute: (i) => {
      const base = Math.max(0, pNum(i, 'base', 100000));
      const gst = (base * Math.max(0, pNum(i, 'gstPct', 18))) / 100;
      const tds = (base * Math.max(0, pNum(i, 'tdsPct', 10))) / 100;
      const gross = base + gst;
      const net = gross - tds;
      return {
        rows: [
          mkRow('Gross Invoice Total', fmtCurr(gross, '₹')),
          mkRow('TDS Withheld by Client', fmtCurr(tds, '₹'), false, 'warning'),
          mkRow('Expected Net Bank Receipt', fmtCurr(net, '₹'), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Multi-Currency FX Invoice Buffer'),
    name: 'Multi-Currency FX Invoice Buffer',
    sector: 'Invoicing',
    shortDescription: 'Calculate invoice markup buffer required to protect local margin from card/wire FX spreads.',
    usageNote: 'Enter target local net settlement, mid-market FX rate, and bank wire + FX conversion fee %.',
    benchmarkLabel: 'Effective Foreign Invoice ($)',
    defaultFloor: 50,
    defaultCeiling: 1000000,
    checklistItems: [
      'Mid-market spot rate fetched at invoice issue date',
      'SWIFT wire flat lifting fee factored into quote',
      'FX spread % buffer protects target gross margin',
      'Invoice currency clearly locked in SOW terms',
      'Realized FX gain/loss booked on settlement receipt',
    ],
    templateBody: (org, owner, period) =>
      `# Cross-Border Invoice Quote — ${org}\nOwner: ${owner} | Period: ${period}\n- Covers FX spread + incoming wire fee to guarantee net domestic revenue`,
    fields: [
      numField('targetLocal', 'Target Net Domestic Amount', '420000'),
      numField('fxRate', 'Mid-Market Spot Rate (Local / USD)', '84.0', '0.01'),
      numField('spreadPct', 'FX Conversion Spread (%)', '2.0'),
      numField('wireFee', 'Flat Wire Lifting Fee ($)', '25'),
    ],
    compute: (i) => {
      const target = Math.max(0, pNum(i, 'targetLocal', 420000));
      const fx = Math.max(0.01, pNum(i, 'fxRate', 84));
      const spread = Math.min(25, Math.max(0, pNum(i, 'spreadPct', 2))) / 100;
      const wire = Math.max(0, pNum(i, 'wireFee', 25));
      const usdClean = target / fx;
      const usdQuote = usdClean / (1 - spread) + wire;
      return {
        rows: [
          mkRow('Recommended Foreign Quote', fmtCurr(usdQuote), true, 'positive'),
          mkRow('Clean Spot Equivalent', fmtCurr(usdClean)),
          mkRow('FX & Wire Buffer Included', fmtCurr(usdQuote - usdClean), false, 'warning'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Recurring Subscription Proration Credit'),
    name: 'Recurring Subscription Proration Credit',
    sector: 'Invoicing',
    shortDescription: 'Compute net mid-cycle invoice adjustment when upgrading or downgrading SaaS subscription plans.',
    usageNote: 'Enter old monthly plan price, new plan price, cycle length days, and remaining days in cycle.',
    benchmarkLabel: 'Net Mid-Cycle Charge ($)',
    defaultFloor: -10000,
    defaultCeiling: 50000,
    checklistItems: [
      'Unused old-plan balance credited down to exact day',
      'New-plan fee prorated strictly for remaining cycle days',
      'Coupon/discount percentages carried cleanly onto upgrade',
      'Negative downgrade net carried as account credit memo',
      'Next renewal cycle resets to full new plan rate',
    ],
    templateBody: (org, owner, period) =>
      `# Mid-Cycle Plan Proration — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Adjustment = (NewPlan - OldPlan) * (RemainingDays / CycleDays)`,
    fields: [
      numField('oldPlan', 'Old Monthly Plan ($)', '99'),
      numField('newPlan', 'New Monthly Plan ($)', '249'),
      numField('cycleDays', 'Days in Billing Cycle', '30', '1'),
      numField('remDays', 'Remaining Days in Cycle', '14'),
    ],
    compute: (i) => {
      const oldP = Math.max(0, pNum(i, 'oldPlan', 99));
      const newP = Math.max(0, pNum(i, 'newPlan', 249));
      const cyc = Math.max(1, pNum(i, 'cycleDays', 30));
      const rem = Math.min(cyc, Math.max(0, pNum(i, 'remDays', 14)));
      const unusedCredit = (oldP * rem) / cyc;
      const newCharge = (newP * rem) / cyc;
      const net = newCharge - unusedCredit;
      return {
        rows: [
          mkRow('Unused Old Plan Credit', fmtCurr(-unusedCredit)),
          mkRow('Prorated New Plan Charge', fmtCurr(newCharge)),
          mkRow(net >= 0 ? 'Net Immediate Upgrade Due' : 'Account Credit Issued', fmtCurr(net), true, net >= 0 ? 'positive' : 'warning'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Billable Utilization Rate Tracker'),
    name: 'Billable Utilization Rate Tracker',
    sector: 'Invoicing',
    shortDescription: 'Measure client-billable hours %, effective hourly realization rate, and unbilled bench capacity.',
    usageNote: 'Enter available weekly team hours, client billable hours logged, and total weekly billed dollars.',
    benchmarkLabel: 'Billable Utilization %',
    defaultFloor: 65,
    defaultCeiling: 92,
    checklistItems: [
      'PTO and statutory holidays excluded from available base',
      'Unbilled scope creep separated from internal admin time',
      'Utilization target >= 72% maintained for delivery staff',
      'Effective realized rate compared against standard rate card',
      'Timesheets locked cleanly prior to monthly invoicing',
    ],
    templateBody: (org, owner, period) =>
      `# Agency Utilization Report — ${org}\nOwner: ${owner} | Period: ${period}\n- Target Delivery Utilization: 75% | Bench Floor Alert: 65%`,
    fields: [
      numField('availHrs', 'Available Capacity Hours', '160', '1'),
      numField('billHrs', 'Client Billable Hours Logged', '118'),
      numField('billedRev', 'Total Billed Revenue ($)', '14160'),
    ],
    compute: (i) => {
      const avail = Math.max(1, pNum(i, 'availHrs', 160));
      const bill = Math.min(avail * 1.5, Math.max(0, pNum(i, 'billHrs', 118)));
      const rev = Math.max(0, pNum(i, 'billedRev', 14160));
      const util = (bill / avail) * 100;
      return {
        rows: [
          mkRow('Billable Utilization %', fmtPctVal(util, 1), true, util >= 70 ? 'positive' : 'warning'),
          mkRow('Realized Rate / Billable Hr', bill > 0 ? fmtCurr(rev / bill) : '$0.00'),
          mkRow('Capacity Blended Rate / Hr', fmtCurr(rev / avail)),
          mkRow('Non-Billable / Bench Hours', `${fmtDec(Math.max(0, avail - bill), 1)} hrs`),
        ],
        warnings: util < 65 ? ['Utilization trails 65% target; inspect bench capacity and unbilled scope.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'SOW Change Order Budget Delta'),
    name: 'SOW Change Order Budget Delta',
    sector: 'Invoicing',
    shortDescription: 'Calculate revised project contract total and blended margin after client scope change orders.',
    usageNote: 'Enter original SOW fee, original delivery cost, change order fee, and additional delivery cost.',
    benchmarkLabel: 'Revised Blended Margin %',
    defaultFloor: 30,
    defaultCeiling: 85,
    checklistItems: [
      'Change order signed formally before extra work begins',
      'New delivery hours priced at or above target gross margin',
      'Milestone billing schedule amended with added draw',
      'Updated delivery deadline documented cleanly in SOW',
      'Project manager and client finance team copied on amendment',
    ],
    templateBody: (org, owner, period) =>
      `# SOW Change Order Addendum — ${org}\nOwner: ${owner} | Period: ${period}\n- Ensures incremental scope protects overall engagement gross margin`,
    fields: [
      numField('origFee', 'Original SOW Fee ($)', '30000'),
      numField('origCost', 'Original Delivery Cost ($)', '15000'),
      numField('coFee', 'Change Order Fee ($)', '7500'),
      numField('coCost', 'Change Order Delivery Cost ($)', '3000'),
    ],
    compute: (i) => {
      const of = Math.max(0, pNum(i, 'origFee', 30000));
      const oc = Math.max(0, pNum(i, 'origCost', 15000));
      const cf = Math.max(0, pNum(i, 'coFee', 7500));
      const cc = Math.max(0, pNum(i, 'coCost', 3000));
      const revTotal = of + cf;
      const costTotal = oc + cc;
      const margin = revTotal > 0 ? ((revTotal - costTotal) / revTotal) * 100 : 0;
      const coMargin = cf > 0 ? ((cf - cc) / cf) * 100 : 0;
      return {
        rows: [
          mkRow('Amended SOW Contract Total', fmtCurr(revTotal), true),
          mkRow('Revised Blended Gross Margin', fmtPctVal(margin), true, margin >= 40 ? 'positive' : 'warning'),
          mkRow('Incremental Change Order Margin', fmtPctVal(coMargin)),
          mkRow('Total Engagement Gross Profit', fmtCurr(revTotal - costTotal)),
        ],
        warnings: coMargin < 30 ? ['Change order margin sits under 30%; verify hourly estimate buffer.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Purchase Order 3-Way Match Helper'),
    name: 'Purchase Order 3-Way Match Helper',
    sector: 'Invoicing',
    shortDescription: 'Audit Purchase Order, Goods Receipt qty, and Vendor Invoice amounts to detect billing overcharges.',
    usageNote: 'Enter PO approved qty/price, warehouse goods received qty, and vendor billed qty/price.',
    benchmarkLabel: 'Invoice Overbill Variance ($)',
    defaultFloor: 0,
    defaultCeiling: 100,
    checklistItems: [
      'Vendor invoice PO reference matches approved procurement order',
      'Billed quantity does not exceed Goods Received Note (GRN)',
      'Unit price agrees with contracted PO rate within tolerance',
      'Freight/tax add-ons authorized separately before release',
      'Disputed variance placed on payment hold cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# AP 3-Way Match Control — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Approve payment only when BilledQty <= ReceivedQty and Price <= PO_Price`,
    fields: [
      numField('poQty', 'PO Approved Quantity', '100'),
      numField('poPrice', 'PO Unit Price ($)', '45'),
      numField('grnQty', 'Warehouse Received Qty (GRN)', '96'),
      numField('invQty', 'Vendor Invoice Qty', '100'),
      numField('invPrice', 'Vendor Invoice Unit Price ($)', '47'),
    ],
    compute: (i) => {
      const grnQty = Math.max(0, pNum(i, 'grnQty', 96));
      const poPrice = Math.max(0, pNum(i, 'poPrice', 45));
      const invQty = Math.max(0, pNum(i, 'invQty', 100));
      const invPrice = Math.max(0, pNum(i, 'invPrice', 47));
      const invTotal = invQty * invPrice;
      const payableApproved = Math.min(grnQty, invQty) * Math.min(poPrice, invPrice);
      const variance = invTotal - payableApproved;
      return {
        rows: [
          mkRow('Vendor Invoice Billed', fmtCurr(invTotal)),
          mkRow('3-Way Match Approved Payable', fmtCurr(payableApproved), true, variance === 0 ? 'positive' : 'warning'),
          mkRow('Overbill / Short-Ship Variance', fmtCurr(variance), true, variance > 0 ? 'danger' : 'positive'),
        ],
        warnings: variance > 0 ? [`Hold ${fmtCurr(variance)} dispute: qty or unit price exceeds GRN/PO.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Invoicing', 'Annual Contract TCV vs ACV Converter'),
    name: 'Annual Contract TCV vs ACV Converter',
    sector: 'Invoicing',
    shortDescription: 'Normalize multi-year SaaS/service Total Contract Value (TCV) and one-time onboarding fees into ACV.',
    usageNote: 'Enter Total Contract Value, contract duration in months, and one-time non-recurring setup fees.',
    benchmarkLabel: 'Normalized ACV ($)',
    defaultFloor: 1000,
    defaultCeiling: 10000000,
    checklistItems: [
      'One-time implementation fees stripped from recurring ACV',
      'Contract length measured accurately in total months',
      'Opt-out / termination-for-convenience clauses noted',
      'Multi-year ramp pricing normalized consistently',
      'Commission plan aligned with ACV vs billed cash',
    ],
    templateBody: (org, owner, period) =>
      `# TCV to ACV Normalization — ${org}\nOwner: ${owner} | Period: ${period}\n- ACV = ((TCV - OneTimeFees) / ContractMonths) * 12`,
    fields: [
      numField('tcv', 'Total Contract Value TCV ($)', '108000'),
      numField('months', 'Contract Term (Months)', '36', '1'),
      numField('setup', 'One-Time Implementation Fee ($)', '6000'),
    ],
    compute: (i) => {
      const tcv = Math.max(0, pNum(i, 'tcv', 108000));
      const m = Math.max(1, pNum(i, 'months', 36));
      const setup = Math.min(tcv, Math.max(0, pNum(i, 'setup', 6000)));
      const recTotal = tcv - setup;
      const mrr = recTotal / m;
      const acv = mrr * 12;
      return {
        rows: [
          mkRow('Annual Contract Value (ACV)', fmtCurr(acv), true, 'positive'),
          mkRow('Monthly Recurring Revenue (MRR)', fmtCurr(mrr)),
          mkRow('Recurring TCV Pool', fmtCurr(recTotal)),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 5. SALES (10) ====================
  {
    id: slugifyTopic('Sales', 'Ramp-Adjusted Quota Capacity Model'),
    name: 'Ramp-Adjusted Quota Capacity Model',
    sector: 'Sales',
    shortDescription: 'Model realistic quarterly team bookings capacity accounting for ramped vs. onboarding Account Executives.',
    usageNote: 'Enter ramped AE count, ramping AE count, quarterly quota/AE, and average ramp productivity %.',
    benchmarkLabel: 'Effective Quarterly Capacity ($)',
    defaultFloor: 50000,
    defaultCeiling: 50000000,
    checklistItems: [
      'New AE ramp schedules calibrated from historical cohorts',
      'Expected attrition / backfill lag buffered cleanly',
      '80% quota attainment safety factor modeled separately',
      'Pipeline generation targets matched to capacity plan',
      'Territory coverage reviewed prior to Q1 kickoff',
    ],
    templateBody: (org, owner, period) =>
      `# Sales Capacity Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Effective Reps = FullReps + (RampingReps * RampFactor)`,
    fields: [
      numField('fullReps', 'Fully Ramped AEs', '8'),
      numField('rampReps', 'Ramping / New AEs', '4'),
      numField('quota', 'Quarterly Quota per Ramped AE ($)', '150000'),
      numField('rampPct', 'Ramping Rep Productivity (%)', '50'),
    ],
    compute: (i) => {
      const full = Math.max(0, pNum(i, 'fullReps', 8));
      const ramp = Math.max(0, pNum(i, 'rampReps', 4));
      const quota = Math.max(0, pNum(i, 'quota', 150000));
      const rp = Math.min(100, Math.max(0, pNum(i, 'rampPct', 50))) / 100;
      const effReps = full + ramp * rp;
      const grossCap = effReps * quota;
      return {
        rows: [
          mkRow('Effective Ramped Headcount', `${fmtDec(effReps, 1)} FTEs`),
          mkRow('100% Street Quota Capacity', fmtCurr(grossCap), true, 'positive'),
          mkRow('80% Historical Attainment Plan', fmtCurr(grossCap * 0.8), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Accelerator Commission Tier Calculator'),
    name: 'Accelerator Commission Tier Calculator',
    sector: 'Sales',
    shortDescription: 'Compute progressive SaaS sales commission payouts across base (0–100%) and accelerated (>100%) quota bands.',
    usageNote: 'Enter quarterly quota, closed bookings, base commission rate %, and over-quota accelerator multiplier.',
    benchmarkLabel: 'Quota Attainment %',
    defaultFloor: 75,
    defaultCeiling: 200,
    checklistItems: [
      'Clawback rules verified for 90-day early customer churn',
      'Multi-year contract upfront bonus rules specified clearly',
      'Attainment tier thresholds documented in signed comp plan',
      'Split-deal commission credits approved prior to close',
      'Payroll tax withholdings matched to payout schedule',
    ],
    templateBody: (org, owner, period) =>
      `# AE Commission Worksheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Tier 1 (<=100%): 1.0x Base Rate | Tier 2 (>100%): 1.5x Accelerator`,
    fields: [
      numField('quota', 'Quarterly Quota ($)', '200000', '1'),
      numField('closed', 'Closed-Won Bookings ($)', '250000'),
      numField('baseRate', 'Base Commission Rate (%)', '10'),
      numField('accel', 'Accelerator Multiplier (>100%)', '1.5'),
    ],
    compute: (i) => {
      const q = Math.max(1, pNum(i, 'quota', 200000));
      const c = Math.max(0, pNum(i, 'closed', 250000));
      const rate = Math.max(0, pNum(i, 'baseRate', 10)) / 100;
      const mult = Math.max(1, pNum(i, 'accel', 1.5));
      const basePart = Math.min(c, q) * rate;
      const accelPart = Math.max(0, c - q) * rate * mult;
      const total = basePart + accelPart;
      const att = (c / q) * 100;
      return {
        rows: [
          mkRow('Quota Attainment %', fmtPctVal(att, 1), true, att >= 100 ? 'positive' : 'warning'),
          mkRow('Base Tier Commission', fmtCurr(basePart)),
          mkRow('Accelerator Bonus Commission', fmtCurr(accelPart)),
          mkRow('Total Commission Payout', fmtCurr(total), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Win-Rate & Sales Cycle Velocity'),
    name: 'Win-Rate & Sales Cycle Velocity',
    sector: 'Sales',
    shortDescription: 'Calculate Sales Velocity ($ pipeline revenue per day) from opportunities, ACV, win rate, and cycle days.',
    usageNote: 'Input active qualified opportunities, average deal ACV, historical win rate %, and sales cycle days.',
    benchmarkLabel: 'Daily Sales Velocity ($/day)',
    defaultFloor: 500,
    defaultCeiling: 500000,
    checklistItems: [
      'Qualified stage-2+ pipeline excludes unvetted raw leads',
      'Win rate reflects consistent trailing 12-month cohort',
      'Outlier mega-deals capped cleanly to prevent skew',
      'Sales cycle counted strictly from SQL creation to close',
      'Velocity levers prioritized (win rate vs cycle speed)',
    ],
    templateBody: (org, owner, period) =>
      `# Sales Velocity Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: (Opps * ACV * WinRate) / SalesCycleDays`,
    fields: [
      numField('opps', 'Qualified Open Opportunities', '45'),
      numField('acv', 'Average Deal Size ACV ($)', '24000'),
      numField('winPct', 'Historical Win Rate (%)', '25'),
      numField('cycleDays', 'Average Sales Cycle (Days)', '60', '1'),
    ],
    compute: (i) => {
      const opps = Math.max(0, pNum(i, 'opps', 45));
      const acv = Math.max(0, pNum(i, 'acv', 24000));
      const win = Math.min(100, Math.max(0, pNum(i, 'winPct', 25))) / 100;
      const days = Math.max(1, pNum(i, 'cycleDays', 60));
      const velDay = (opps * acv * win) / days;
      return {
        rows: [
          mkRow('Sales Velocity ($ / Day)', fmtCurr(velDay), true, 'positive'),
          mkRow('Projected Monthly Bookings', fmtCurr(velDay * 30), true),
          mkRow('Projected Quarterly Bookings', fmtCurr(velDay * 90)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'SDR Dial-to-Meeting Funnel Planner'),
    name: 'SDR Dial-to-Meeting Funnel Planner',
    sector: 'Sales',
    shortDescription: 'Reverse-engineer required daily outbound prospects/calls from monthly pipeline revenue targets.',
    usageNote: 'Enter monthly revenue goal, ACV, close %, qualified meeting-to-opp %, and touch-to-meeting %.',
    benchmarkLabel: 'Required Outbound Touches / Mo',
    defaultFloor: 100,
    defaultCeiling: 100000,
    checklistItems: [
      'ICP account list verified for clean phone/email enrichment',
      'Sequence cadence avoids spam domain reputation hits',
      'SQL definition signed off jointly by Sales & SDR leads',
      'No-show reschedule buffer included in held meeting rate',
      'Weekly SDR activity targets audited every Friday',
    ],
    templateBody: (org, owner, period) =>
      `# Outbound SDR Funnel Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Funnel: Touches -> Meetings -> SQLs -> Closed-Won Deals`,
    fields: [
      numField('targetRev', 'Monthly New ARR Goal ($)', '100000'),
      numField('acv', 'Average Deal ACV ($)', '20000', '1'),
      numField('winPct', 'Opp-to-Close Win Rate (%)', '25', '0.1'),
      numField('meetPct', 'Touch-to-Meeting Rate (%)', '2.5', '0.1'),
    ],
    compute: (i) => {
      const rev = Math.max(0, pNum(i, 'targetRev', 100000));
      const acv = Math.max(1, pNum(i, 'acv', 20000));
      const win = Math.max(0.001, pNum(i, 'winPct', 25) / 100);
      const meet = Math.max(0.001, pNum(i, 'meetPct', 2.5) / 100);
      const deals = rev / acv;
      const opps = deals / win;
      const touches = opps / meet;
      return {
        rows: [
          mkRow('Closed Deals Needed', `${fmtDec(deals, 1)} deals`),
          mkRow('Qualified Meetings Needed', `${fmtDec(opps, 0)} meetings`, true),
          mkRow('Monthly Outbound Touches', `${fmtDec(touches, 0)} touches`, true, 'positive'),
          mkRow('Daily Touches (21 Workdays)', `${fmtDec(touches / 21, 0)} / day`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Multi-Year Deal Ramp Discount Audit'),
    name: 'Multi-Year Deal Ramp Discount Audit',
    sector: 'Sales',
    shortDescription: 'Check blended effective discount and gross margin across stepped Year 1–3 SaaS ramp pricing.',
    usageNote: 'Enter list annual price, Year 1/2/3 quoted prices, and annual hosting/COGS cost.',
    benchmarkLabel: 'Blended 3-Year Margin %',
    defaultFloor: 60,
    defaultCeiling: 95,
    checklistItems: [
      'Year 1 promotional discount steps up cleanly in Year 2–3',
      'Non-cancellable multi-year commitment locked in MSA',
      'Annual CPI / 5–7% renewal uplift clause preserved',
      'Blended 3-year gross margin remains above target floor',
      'Billing team configured stepped invoice schedule',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-Year Ramp Pricing Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Ensures Year-1 entry concession recovers margin in Years 2–3`,
    fields: [
      numField('listPrice', 'Annual List Price ($)', '50000', '1'),
      numField('y1', 'Year 1 Quoted Price ($)', '35000'),
      numField('y2', 'Year 2 Quoted Price ($)', '45000'),
      numField('y3', 'Year 3 Quoted Price ($)', '50000'),
      numField('cogs', 'Annual COGS / Hosting Cost ($)', '9000'),
    ],
    compute: (i) => {
      const list = Math.max(1, pNum(i, 'listPrice', 50000));
      const y1 = Math.max(0, pNum(i, 'y1', 35000));
      const y2 = Math.max(0, pNum(i, 'y2', 45000));
      const y3 = Math.max(0, pNum(i, 'y3', 50000));
      const cogs = Math.max(0, pNum(i, 'cogs', 9000));
      const totalQuoted = y1 + y2 + y3;
      const blendedDisc = ((list * 3 - totalQuoted) / (list * 3)) * 100;
      const blendedMargin = totalQuoted > 0 ? ((totalQuoted - cogs * 3) / totalQuoted) * 100 : 0;
      return {
        rows: [
          mkRow('3-Year Total TCV', fmtCurr(totalQuoted)),
          mkRow('Blended Effective Discount', fmtPctVal(blendedDisc, 1)),
          mkRow('Blended 3-Year Gross Margin', fmtPctVal(blendedMargin, 1), true, blendedMargin >= 70 ? 'positive' : 'warning'),
        ],
        warnings: blendedDisc > 25 ? ['Blended discount exceeds 25%; require Deal Desk / VP sign-off.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'MEDDPICC Deal Qualification Scorer'),
    name: 'MEDDPICC Deal Qualification Scorer',
    sector: 'Sales',
    shortDescription: 'Score enterprise B2B deals across Metrics, Economic Buyer, Decision Process, Champion, and Pain.',
    usageNote: 'Rate each core MEDDPICC pillar from 0 (unknown) to 20 (verified) to gauge Commit forecast readiness.',
    benchmarkLabel: 'MEDDPICC Readiness (/100)',
    defaultFloor: 70,
    defaultCeiling: 100,
    checklistItems: [
      'Quantified ROI Metrics validated by customer team',
      'Direct Economic Buyer meeting completed cleanly',
      'Written Paper Process & Legal security steps mapped',
      'Internal Champion actively selling when AE is absent',
      'Identified Pain tied to urgent executive initiative',
    ],
    templateBody: (org, owner, period) =>
      `# MEDDPICC Deal Review — ${org}\nOwner: ${owner} | Period: ${period}\n- Commit Forecast Floor: >= 75 / 100`,
    fields: [
      numField('metrics', 'Metrics & ROI Verified (0–20)', '16'),
      numField('eb', 'Economic Buyer Access (0–20)', '15'),
      numField('process', 'Decision & Paper Process (0–20)', '14'),
      numField('pain', 'Urgent Compelling Pain (0–20)', '18'),
      numField('champ', 'Champion Strength (0–20)', '16'),
    ],
    compute: (i) => {
      const m = Math.min(20, Math.max(0, pNum(i, 'metrics', 16)));
      const e = Math.min(20, Math.max(0, pNum(i, 'eb', 15)));
      const p = Math.min(20, Math.max(0, pNum(i, 'process', 14)));
      const pa = Math.min(20, Math.max(0, pNum(i, 'pain', 18)));
      const c = Math.min(20, Math.max(0, pNum(i, 'champ', 16)));
      const score = m + e + p + pa + c;
      const tier = score >= 75 ? 'Commit Ready' : score >= 55 ? 'Best Case / Upside' : 'Early / At Risk';
      return {
        rows: [
          mkRow('MEDDPICC Score', `${fmtDec(score, 0)} / 100`, true, score >= 75 ? 'positive' : score >= 55 ? 'warning' : 'danger'),
          mkRow('Forecast Category Recommendation', tier, true),
        ],
        warnings: score < 70 ? ['Deal lacks full MEDDPICC verification; do not mark as Commit yet.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Territory Account Tier Capacity'),
    name: 'Territory Account Tier Capacity',
    sector: 'Sales',
    shortDescription: 'Balance named enterprise account books across reps based on weekly touch hours per account tier.',
    usageNote: 'Enter weekly selling hours per AE, Tier-1 strategic account count, and Tier-2 growth account count.',
    benchmarkLabel: 'Territory Load Utilization %',
    defaultFloor: 70,
    defaultCeiling: 105,
    checklistItems: [
      'Administrative CRM tasks excluded from active selling hours',
      'Tier-1 strategic accounts capped cleanly for deep focus',
      'Equal total TAM potential balanced across regions',
      'Mid-quarter re-assignment carve-out rules set clearly',
      'Account penetration checked monthly',
    ],
    templateBody: (org, owner, period) =>
      `# Territory Balancing Guide — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard Weights: Tier-1 = 2.5 hrs/wk | Tier-2 = 0.75 hrs/wk`,
    fields: [
      numField('sellHrs', 'Active Weekly Selling Hours / AE', '28', '1'),
      numField('t1', 'Tier-1 Named Accounts', '6'),
      numField('t2', 'Tier-2 Growth Accounts', '16'),
    ],
    compute: (i) => {
      const avail = Math.max(1, pNum(i, 'sellHrs', 28));
      const t1 = Math.max(0, pNum(i, 't1', 6));
      const t2 = Math.max(0, pNum(i, 't2', 16));
      const req = t1 * 2.5 + t2 * 0.75;
      const load = (req / avail) * 100;
      return {
        rows: [
          mkRow('Required Weekly Coverage', `${fmtDec(req, 1)} hrs`),
          mkRow('Territory Capacity Load', fmtPctVal(load, 1), true, load <= 100 ? 'positive' : 'danger'),
          mkRow('Headroom / (Overload)', `${fmtDec(avail - req, 1)} hrs/wk`),
        ],
        warnings: load > 105 ? ['Territory exceeds rep selling bandwidth; split Tier-2 accounts.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'POC / Pilot Conversion Cost ROI'),
    name: 'POC / Pilot Conversion Cost ROI',
    sector: 'Sales',
    shortDescription: 'Evaluate Solutions Engineering cost of running custom technical pilots vs. expected ACV win return.',
    usageNote: 'Enter SE/AE pilot hours, burdened hourly rate, pilot pass rate %, and deal ACV.',
    benchmarkLabel: 'Expected Pilot ROI (x)',
    defaultFloor: 3,
    defaultCeiling: 50,
    checklistItems: [
      'Written mutual success plan (MSP) signed before POC start',
      '30-day technical pilot time-box enforced strictly',
      'Paid pilot fee required when custom integration needed',
      'Executive sponsor engaged for Day-15 checkpoint',
      'Replicable sandbox templates used instead of bespoke builds',
    ],
    templateBody: (org, owner, period) =>
      `# Technical POC Approval — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Expected Value = ACV * PilotWinRate; Cost = BurdenedHours`,
    fields: [
      numField('hrs', 'SE + AE Pilot Hours', '32'),
      numField('rate', 'Blended Hourly Labor Cost ($)', '125'),
      numField('acv', 'Target Deal ACV ($)', '48000'),
      numField('winPct', 'Post-Pilot Win Probability (%)', '65'),
    ],
    compute: (i) => {
      const cost = Math.max(1, pNum(i, 'hrs', 32) * pNum(i, 'rate', 125));
      const acv = Math.max(0, pNum(i, 'acv', 48000));
      const win = Math.min(100, Math.max(0, pNum(i, 'winPct', 65))) / 100;
      const ev = acv * win;
      const roi = ev / cost;
      return {
        rows: [
          mkRow('Total Pilot Delivery Cost', fmtCurr(cost)),
          mkRow('Probability-Adjusted Expected ACV', fmtCurr(ev), true),
          mkRow('Expected Pilot Return Multiple', `${fmtDec(roi, 1)}x`, true, roi >= 4 ? 'positive' : 'warning'),
        ],
        warnings: roi < 3 ? ['Low expected return on custom pilot hours; consider paid pilot fee.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Churn-Adjusted Net Bookings Tracker'),
    name: 'Churn-Adjusted Net Bookings Tracker',
    sector: 'Sales',
    shortDescription: 'Compute Net New ARR added during the quarter after deducting logo churn and contraction.',
    usageNote: 'Enter New Logo ARR, Expansion ARR, Churned ARR, and Contraction ARR for the period.',
    benchmarkLabel: 'Net New ARR ($)',
    defaultFloor: 0,
    defaultCeiling: 50000000,
    checklistItems: [
      'New ARR recognized cleanly upon contract execution',
      'Expansion upsells separated from initial base bookings',
      'Downgrades and full churn netted accurately in period',
      'Net-to-Gross ARR ratio tracked above 70%',
      'Renewals team incentives aligned with retention floor',
    ],
    templateBody: (org, owner, period) =>
      `# Net ARR Bookings Bridge — ${org}\nOwner: ${owner} | Period: ${period}\n- Net New ARR = New + Expansion - Churn - Contraction`,
    fields: [
      numField('newArr', 'New Logo ARR Added ($)', '320000'),
      numField('expArr', 'Customer Expansion ARR ($)', '110000'),
      numField('churnArr', 'Lost / Churned ARR ($)', '45000'),
      numField('contArr', 'Seat Contraction ARR ($)', '15000'),
    ],
    compute: (i) => {
      const n = Math.max(0, pNum(i, 'newArr', 320000));
      const e = Math.max(0, pNum(i, 'expArr', 110000));
      const ch = Math.max(0, pNum(i, 'churnArr', 45000));
      const co = Math.max(0, pNum(i, 'contArr', 15000));
      const gross = n + e;
      const net = gross - ch - co;
      const ratio = gross > 0 ? (net / gross) * 100 : 0;
      return {
        rows: [
          mkRow('Gross New + Expansion ARR', fmtCurr(gross)),
          mkRow('Total Leaky Bucket (Churn + Cont)', fmtCurr(ch + co), false, 'warning'),
          mkRow('Net New ARR', fmtCurr(net), true, net > 0 ? 'positive' : 'danger'),
          mkRow('Net / Gross Retention Efficiency', fmtPctVal(ratio, 1)),
        ],
        warnings: net <= 0 ? ['Churn & contraction wipe out all new bookings; focus on retention.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Sales', 'Channel Partner Margin Split Calc'),
    name: 'Channel Partner Margin Split Calc',
    sector: 'Sales',
    shortDescription: 'Model distributor, reseller tier margin cuts, and vendor net ARR realization on indirect channel deals.',
    usageNote: 'Enter end-customer MSRP list price, reseller discount %, distributor fee %, and COGS.',
    benchmarkLabel: 'Vendor Net Realization %',
    defaultFloor: 55,
    defaultCeiling: 95,
    checklistItems: [
      'Deal registration protection verified cleanly in PRM',
      'Co-op MDF marketing funds excluded or tracked separately',
      'Reseller margin tier matches partner certification status',
      'Direct vs channel price parity rules respected',
      'Net realized price covers hosting COGS cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# Partner Channel Waterfall — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Vendor Price = List * (1 - Reseller%) * (1 - Dist%)`,
    fields: [
      numField('msrp', 'Customer List Price ($)', '50000'),
      numField('resDisc', 'Reseller Margin Cut (%)', '20'),
      numField('distCut', 'Distributor Margin Cut (%)', '8'),
      numField('cogs', 'Vendor Delivery COGS ($)', '8000'),
    ],
    compute: (i) => {
      const msrp = Math.max(0, pNum(i, 'msrp', 50000));
      const r = Math.min(80, Math.max(0, pNum(i, 'resDisc', 20))) / 100;
      const d = Math.min(50, Math.max(0, pNum(i, 'distCut', 8))) / 100;
      const cogs = Math.max(0, pNum(i, 'cogs', 8000));
      const vendorNet = msrp * (1 - r) * (1 - d);
      const gm = vendorNet > 0 ? ((vendorNet - cogs) / vendorNet) * 100 : 0;
      return {
        rows: [
          mkRow('Net Vendor Realized Revenue', fmtCurr(vendorNet), true, 'positive'),
          mkRow('Effective Channel Give-Up %', fmtPctVal(msrp > 0 ? ((msrp - vendorNet) / msrp) * 100 : 0, 1)),
          mkRow('Vendor Gross Margin %', fmtPctVal(gm, 1)),
        ],
        warnings: gm < 60 ? ['Channel discounts compress vendor gross margin below 60%.'] : [],
      };
    },
  },
];
