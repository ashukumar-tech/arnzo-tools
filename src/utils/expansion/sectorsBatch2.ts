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

export const SECTORS_BATCH_2: ExpansionTopicSpec[] = [
  // ==================== 6. CRM (10) ====================
  {
    id: slugifyTopic('CRM', 'Cohort Retention Curve Decay Estimator'),
    name: 'Cohort Retention Curve Decay Estimator',
    sector: 'CRM',
    shortDescription: 'Project Month-6, Month-12, and Month-24 revenue retention decay from monthly churn and expansion.',
    usageNote: 'Enter starting cohort MRR, monthly logo churn %, and monthly net seat expansion %.',
    benchmarkLabel: 'Month-12 Net Retention %',
    defaultFloor: 75,
    defaultCeiling: 150,
    checklistItems: [
      'Voluntary vs involuntary credit-card churn tracked separately',
      'Cohort tracked cleanly by signup month without mixing vintages',
      'Expansion upsells attributed accurately to original cohort',
      'Month-3 cliff drop analyzed via onboarding completion logs',
      'Annual contract mix monitored to flatten decay curve',
    ],
    templateBody: (org, owner, period) =>
      `# Cohort Retention Curve — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Monthly Factor = (1 - Churn% + Expansion%)`,
    fields: [
      numField('startMrr', 'Cohort Starting MRR ($)', '50000'),
      numField('churn', 'Monthly Gross Churn (%)', '3.0'),
      numField('exp', 'Monthly Expansion Rate (%)', '2.0'),
    ],
    compute: (i) => {
      const m0 = Math.max(0, pNum(i, 'startMrr', 50000));
      const c = Math.max(0, pNum(i, 'churn', 3)) / 100;
      const e = Math.max(0, pNum(i, 'exp', 2)) / 100;
      const netRate = Math.max(0, 1 - c + e);
      const m6 = m0 * Math.pow(netRate, 6);
      const m12 = m0 * Math.pow(netRate, 12);
      const m24 = m0 * Math.pow(netRate, 24);
      const ret12 = m0 > 0 ? (m12 / m0) * 100 : 0;
      return {
        rows: [
          mkRow('Month-6 Cohort MRR', fmtCurr(m6)),
          mkRow('Month-12 Cohort MRR', fmtCurr(m12), true),
          mkRow('Month-12 Net Retention %', fmtPctVal(ret12, 1), true, ret12 >= 90 ? 'positive' : 'warning'),
          mkRow('Month-24 Cohort MRR', fmtCurr(m24)),
        ],
        warnings: ret12 < 75 ? ['12-month cohort retention drops under 75%; prioritize early activation.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'CSM Account Load Capacity Sizer'),
    name: 'CSM Account Load Capacity Sizer',
    sector: 'CRM',
    shortDescription: 'Calculate Customer Success Manager headcount needed for ARR book size and high-touch ratio targets.',
    usageNote: 'Enter total ARR under management, target ARR book per CSM, and total active accounts.',
    benchmarkLabel: 'Accounts per CSM',
    defaultFloor: 10,
    defaultCeiling: 60,
    checklistItems: [
      'Enterprise vs SMB touch tiers segmented explicitly',
      'Onboarding specialist workload separated from renewals',
      'Max $2M–$3M high-touch ARR book cap enforced',
      'CSM hiring triggers tied to 60-day forward pipeline',
      'Health alert automation lowers reactive ticket load',
    ],
    templateBody: (org, owner, period) =>
      `# CSM Staffing Blueprint — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: CSM Headcount = ceil(Total ARR / Target ARR per CSM)`,
    fields: [
      numField('totalArr', 'Total Managed ARR ($)', '12000000'),
      numField('arrPerCsm', 'Target ARR Book / CSM ($)', '2000000', '1'),
      numField('accounts', 'Active Customer Accounts', '180'),
    ],
    compute: (i) => {
      const arr = Math.max(0, pNum(i, 'totalArr', 12000000));
      const book = Math.max(1, pNum(i, 'arrPerCsm', 2000000));
      const accts = Math.max(0, pNum(i, 'accounts', 180));
      const needed = Math.max(1, Math.ceil(arr / book));
      const acctsPerCsm = accts / needed;
      return {
        rows: [
          mkRow('Required CSM Headcount', `${needed} CSMs`, true, 'positive'),
          mkRow('Average Accounts / CSM', `${fmtDec(acctsPerCsm, 1)} accounts`, true),
          mkRow('Actual ARR Book / CSM', fmtCurr(arr / needed)),
        ],
        warnings: acctsPerCsm > 50 ? ['Account load >50 per CSM risks reactive churn on high-touch tiers.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'NPS Score & Margin Promoter Calc'),
    name: 'NPS Score & Margin Promoter Calc',
    sector: 'CRM',
    shortDescription: 'Calculate Net Promoter Score (-100 to +100) from Promoter (9–10), Passive (7–8), and Detractor (0–6) counts.',
    usageNote: 'Enter survey respondent counts for Promoters, Passives, and Detractors.',
    benchmarkLabel: 'Net Promoter Score (NPS)',
    defaultFloor: 20,
    defaultCeiling: 90,
    checklistItems: [
      'Survey sample size statistically representative (>100 replies)',
      'Detractor responses routed to CSM within 24 hours',
      'Promoters invited selectively for G2/case-study outreach',
      'Transactional post-ticket NPS separated from relationship NPS',
      'Quarterly score trend segmented by customer tenure',
    ],
    templateBody: (org, owner, period) =>
      `# Voice of Customer (NPS) — ${org}\nOwner: ${owner} | Period: ${period}\n- NPS = %Promoters (9-10) - %Detractors (0-6)`,
    fields: [
      numField('promoters', 'Promoters (Score 9–10)', '145'),
      numField('passives', 'Passives (Score 7–8)', '60'),
      numField('detractors', 'Detractors (Score 0–6)', '35'),
    ],
    compute: (i) => {
      const p = Math.max(0, pNum(i, 'promoters', 145));
      const pa = Math.max(0, pNum(i, 'passives', 60));
      const d = Math.max(0, pNum(i, 'detractors', 35));
      const tot = Math.max(1, p + pa + d);
      const nps = ((p - d) / tot) * 100;
      return {
        rows: [
          mkRow('Net Promoter Score (NPS)', `${nps >= 0 ? '+' : ''}${fmtDec(nps, 1)}`, true, nps >= 30 ? 'positive' : nps >= 0 ? 'warning' : 'danger'),
          mkRow('Promoter Share %', fmtPctVal((p / tot) * 100, 1)),
          mkRow('Detractor Share %', fmtPctVal((d / tot) * 100, 1)),
          mkRow('Total Respondents', `${fmtDec(p + pa + d, 0)} replies`),
        ],
        warnings: nps < 0 ? ['Negative NPS signals detractors outnumber promoters.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Lead Scoring Threshold Calibrator'),
    name: 'Lead Scoring Threshold Calibrator',
    sector: 'CRM',
    shortDescription: 'Calibrate weighted CRM lead score from ICP Firmographic fit, Intent signals, and Engagement activity.',
    usageNote: 'Enter points for Firmographic Fit (0–40), High-Intent Actions (0–40), and Content Engagement (0–20).',
    benchmarkLabel: 'Composite MQL Lead Score',
    defaultFloor: 65,
    defaultCeiling: 100,
    checklistItems: [
      'Negative points applied for personal domains or students',
      'Score decay (-10 pts/month) enforced on dormant leads',
      'MQL routing cutoff aligned with SDR acceptance SLA',
      'Demo/pricing page intent weighted higher than whitepapers',
      'Closed-won vs closed-lost score correlation audited quarterly',
    ],
    templateBody: (org, owner, period) =>
      `# CRM Lead Scoring Rubric — ${org}\nOwner: ${owner} | Period: ${period}\n- Routing Cutoff: >= 70 points triggers immediate SDR SLA`,
    fields: [
      numField('fit', 'ICP Firmographic Fit Score (0–40)', '32'),
      numField('intent', 'Pricing/Demo Intent Score (0–40)', '30'),
      numField('eng', 'Email/Web Engagement Score (0–20)', '14'),
    ],
    compute: (i) => {
      const f = Math.min(40, Math.max(0, pNum(i, 'fit', 32)));
      const int = Math.min(40, Math.max(0, pNum(i, 'intent', 30)));
      const eng = Math.min(20, Math.max(0, pNum(i, 'eng', 14)));
      const score = f + int + eng;
      const stage = score >= 70 ? 'MQL — Route to AE/SDR' : score >= 45 ? 'Nurture Sequence' : 'Marketing Raw';
      return {
        rows: [
          mkRow('Composite Lead Score', `${fmtDec(score, 0)} / 100`, true, score >= 70 ? 'positive' : 'warning'),
          mkRow('Recommended CRM Routing', stage, true),
        ],
        warnings: f < 15 ? ['Low firmographic fit score; verify ICP company size before sales outreach.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Support Ticket SLA Breach Cost'),
    name: 'Support Ticket SLA Breach Cost',
    sector: 'CRM',
    shortDescription: 'Quantify SLA credit liabilities and support staffing impact from P1/P2 ticket response breaches.',
    usageNote: 'Enter monthly customer contracts covered, breached tickets, avg contract MRR, and SLA credit %.',
    benchmarkLabel: 'SLA Compliance Rate %',
    defaultFloor: 95,
    defaultCeiling: 100,
    checklistItems: [
      'Business-hours vs 24/7 SLA clock definition unambiguous',
      'P1 severity routing escalates within 15 minutes',
      'Customer-wait pause statuses audited properly',
      'Contractual fee credits capped in Master Services Agreement',
      'Root-cause backlog fixes tracked alongside SLA breaches',
    ],
    templateBody: (org, owner, period) =>
      `# Support SLA Compliance Log — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard SLA Target: >= 98% on-time response/resolution`,
    fields: [
      numField('tickets', 'Total Monthly Priority Tickets', '400', '1'),
      numField('breaches', 'Tickets Breaching SLA', '18'),
      numField('avgMrr', 'Affected Account Avg MRR ($)', '2500'),
      numField('creditPct', 'Contractual SLA Credit (%)', '10'),
    ],
    compute: (i) => {
      const tot = Math.max(1, pNum(i, 'tickets', 400));
      const br = Math.min(tot, Math.max(0, pNum(i, 'breaches', 18)));
      const mrr = Math.max(0, pNum(i, 'avgMrr', 2500));
      const cr = Math.max(0, pNum(i, 'creditPct', 10)) / 100;
      const compliance = ((tot - br) / tot) * 100;
      const exposure = br * mrr * cr;
      return {
        rows: [
          mkRow('SLA Compliance Rate %', fmtPctVal(compliance, 2), true, compliance >= 97 ? 'positive' : 'danger'),
          mkRow('Max Potential Fee Credit Exposure', fmtCurr(exposure), true, exposure > 0 ? 'warning' : 'positive'),
          mkRow('Breach Rate %', fmtPctVal((br / tot) * 100, 2)),
        ],
        warnings: compliance < 95 ? ['SLA compliance falls below 95%; review tier-1 escalation staffing.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Seat Expansion Elasticity Estimator'),
    name: 'Seat Expansion Elasticity Estimator',
    sector: 'CRM',
    shortDescription: 'Model annual net expansion ARR uplift from user seat growth across active customer accounts.',
    usageNote: 'Enter active accounts, average initial seats, price per seat/month, and annual seat growth %.',
    benchmarkLabel: 'Annual Seat Expansion ARR ($)',
    defaultFloor: 5000,
    defaultCeiling: 10000000,
    checklistItems: [
      'True-up seat billing triggers automated cleanly',
      'Volume tier discount cliffs aligned with seat expansion',
      'License utilization telemetry shared in QBRs',
      'Admin invite friction removed inside product UX',
      'CSM compensated fairly on net seat expansion ARR',
    ],
    templateBody: (org, owner, period) =>
      `# Seat Expansion Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Expansion ARR = Accounts * Seats * Growth% * SeatPrice * 12`,
    fields: [
      numField('accts', 'Active B2B Accounts', '120'),
      numField('seats', 'Avg Seats per Account', '12'),
      numField('price', 'Monthly Price per Seat ($)', '35'),
      numField('growthPct', 'Expected Annual Seat Expansion (%)', '18'),
    ],
    compute: (i) => {
      const a = Math.max(0, pNum(i, 'accts', 120));
      const s = Math.max(0, pNum(i, 'seats', 12));
      const p = Math.max(0, pNum(i, 'price', 35));
      const g = Math.max(0, pNum(i, 'growthPct', 18)) / 100;
      const baseArr = a * s * p * 12;
      const expArr = baseArr * g;
      return {
        rows: [
          mkRow('Current Base Seat ARR', fmtCurr(baseArr)),
          mkRow('Projected Seat Expansion ARR', fmtCurr(expArr), true, 'positive'),
          mkRow('Ending ARR Post-Expansion', fmtCurr(baseArr + expArr), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Duplicate Contact Merge Hygiene Calc'),
    name: 'Duplicate Contact Merge Hygiene Calc',
    sector: 'CRM',
    shortDescription: 'Quantify CRM tier savings and email bounce reduction from deduplicating dirty contact records.',
    usageNote: 'Enter total CRM contacts, estimated duplicate/stale %, and monthly CRM fee per 1,000 contacts.',
    benchmarkLabel: 'Annual CRM License Savings ($)',
    defaultFloor: 0,
    defaultCeiling: 500000,
    checklistItems: [
      'Unique email + domain composite key enforced on import',
      'Hard-bounced and unsubscribed contacts archived cleanly',
      'Open opportunity history preserved during record merges',
      'Webhook sync loops throttled to prevent duplicate creation',
      'Monthly CRM hygiene audit automated on 1st of month',
    ],
    templateBody: (org, owner, period) =>
      `# CRM Database Hygiene Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Identifies duplicate tier overages before annual CRM renewal`,
    fields: [
      numField('contacts', 'Total CRM Marketing Contacts', '85000'),
      numField('dupPct', 'Duplicate / Stale Record Rate (%)', '18'),
      numField('costPerK', 'Monthly Cost per 1k Contacts ($)', '15'),
    ],
    compute: (i) => {
      const c = Math.max(0, pNum(i, 'contacts', 85000));
      const dup = Math.min(90, Math.max(0, pNum(i, 'dupPct', 18))) / 100;
      const cpk = Math.max(0, pNum(i, 'costPerK', 15));
      const removed = Math.round(c * dup);
      const annSaved = (removed / 1000) * cpk * 12;
      return {
        rows: [
          mkRow('Purgeable Duplicate Records', `${fmtDec(removed, 0)} contacts`),
          mkRow('Clean Net Active Contacts', `${fmtDec(c - removed, 0)} contacts`, true),
          mkRow('Annual CRM Tier Cost Savings', fmtCurr(annSaved), true, 'positive'),
        ],
        warnings: dup > 0.15 ? ['Over 15% duplicate/stale records degrades sender reputation and inflates CRM fees.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Time-to-Value Onboarding Tracker'),
    name: 'Time-to-Value Onboarding Tracker',
    sector: 'CRM',
    shortDescription: 'Measure average Time-to-First-Value (TTFV) days against target onboarding SLA and churn risk.',
    usageNote: 'Enter kickoff lag days, data migration/setup days, training days, and target TTFV SLA days.',
    benchmarkLabel: 'Total Time-to-Value (Days)',
    defaultFloor: 3,
    defaultCeiling: 45,
    checklistItems: [
      'Warm AE-to-CSM handoff completed within 24 hours of close',
      'Customer data import checklist sent automatically upon close',
      'First live workflow milestone tracked explicitly in CRM',
      'Blocked customers (>14 days idle) escalated to manager',
      'Onboarding CSAT surveyed immediately upon go-live',
    ],
    templateBody: (org, owner, period) =>
      `# Onboarding SLA Tracker — ${org}\nOwner: ${owner} | Period: ${period}\n- TTFV = Kickoff Lag + Setup Days + Training Days`,
    fields: [
      numField('kickoff', 'Close-to-Kickoff Lag (Days)', '4'),
      numField('setup', 'Technical Setup & Migration (Days)', '14'),
      numField('train', 'Team Enablement & Go-Live (Days)', '6'),
      numField('sla', 'Target Onboarding SLA (Days)', '21', '1'),
    ],
    compute: (i) => {
      const tot = Math.max(0, pNum(i, 'kickoff', 4)) + Math.max(0, pNum(i, 'setup', 14)) + Math.max(0, pNum(i, 'train', 6));
      const sla = Math.max(1, pNum(i, 'sla', 21));
      const delta = tot - sla;
      return {
        rows: [
          mkRow('Total Time-to-First-Value', `${fmtDec(tot, 0)} days`, true, delta <= 0 ? 'positive' : 'warning'),
          mkRow('Variance vs Target SLA', `${delta > 0 ? '+' : ''}${fmtDec(delta, 0)} days`),
          mkRow('SLA Status', delta <= 0 ? 'Within SLA Target' : 'Over SLA Budget', true, delta <= 0 ? 'positive' : 'danger'),
        ],
        warnings: delta > 0 ? [`Onboarding takes ${delta} days longer than target SLA—check kickoff lag & setup templates.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Customer Health Index Composite'),
    name: 'Customer Health Index Composite',
    sector: 'CRM',
    shortDescription: 'Weight product adoption, support friction, executive engagement, and billing health into a Red/Amber/Green score.',
    usageNote: 'Enter scores (0–100) for Product Adoption (40% wt), Engagement (25%), Support (20%), and Billing (15%).',
    benchmarkLabel: 'Composite Health Score (/100)',
    defaultFloor: 65,
    defaultCeiling: 100,
    checklistItems: [
      'Adoption telemetry normalized by licensed seat tier',
      'Recent P1/P2 unresolved ticket penalty applied automatically',
      'Executive sponsor turnover triggers Amber alert immediately',
      'Accounts scoring <60 enter 90-day pre-renewal save plan',
      'Health weighting validated quarterly against actual churn',
    ],
    templateBody: (org, owner, period) =>
      `# Customer Health Formula — ${org}\nOwner: ${owner} | Period: ${period}\n- Weights: 40% Adoption + 25% Engagement + 20% Support + 15% Billing`,
    fields: [
      numField('adopt', 'Product Usage & Adoption (0–100)', '82'),
      numField('engage', 'QBR & Champion Engagement (0–100)', '70'),
      numField('support', 'Low Support Friction Score (0–100)', '85'),
      numField('billing', 'On-Time Payment Health (0–100)', '95'),
    ],
    compute: (i) => {
      const a = Math.min(100, Math.max(0, pNum(i, 'adopt', 82)));
      const e = Math.min(100, Math.max(0, pNum(i, 'engage', 70)));
      const s = Math.min(100, Math.max(0, pNum(i, 'support', 85)));
      const b = Math.min(100, Math.max(0, pNum(i, 'billing', 95)));
      const score = a * 0.4 + e * 0.25 + s * 0.2 + b * 0.15;
      const band = score >= 75 ? 'Green (Healthy / Expand)' : score >= 55 ? 'Amber (Monitor Closely)' : 'Red (Save Playbook)';
      return {
        rows: [
          mkRow('Composite Health Index', `${fmtDec(score, 1)} / 100`, true, score >= 75 ? 'positive' : score >= 55 ? 'warning' : 'danger'),
          mkRow('Account Risk Band', band, true),
        ],
        warnings: score < 60 ? ['Red/Amber health score; trigger executive save review prior to renewal window.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('CRM', 'Renewal Uplift vs CPI Cap Simulator'),
    name: 'Renewal Uplift vs CPI Cap Simulator',
    sector: 'CRM',
    shortDescription: 'Model multi-year renewal ARR growth honoring contractual CPI + uplift caps cleanly.',
    usageNote: 'Enter expiring ARR, standard list uplift %, contractual cap %, and renewal retention probability %.',
    benchmarkLabel: 'Effective Renewed ARR ($)',
    defaultFloor: 1000,
    defaultCeiling: 50000000,
    checklistItems: [
      'Auto-renewal notice window (30/60/90 days) respected on calendar',
      'Contractual price-increase cap checked in original MSA',
      'Uplift notice letter sent politely ahead of lock-in date',
      'Multi-year lock-in offered in exchange for capped uplift',
      'Expected net renewal ARR synced to Finance forecast',
    ],
    templateBody: (org, owner, period) =>
      `# Renewal Price Uplift Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Effective Uplift = min(StandardUplift%, ContractualCap%)`,
    fields: [
      numField('arr', 'Expiring Cohort ARR ($)', '800000'),
      numField('stdUplift', 'Standard List Uplift (%)', '8.0'),
      numField('capPct', 'MSA Contractual Cap (%)', '5.0'),
      numField('renewProb', 'Expected Retention Rate (%)', '92'),
    ],
    compute: (i) => {
      const arr = Math.max(0, pNum(i, 'arr', 800000));
      const std = Math.max(0, pNum(i, 'stdUplift', 8));
      const cap = Math.max(0, pNum(i, 'capPct', 5));
      const prob = Math.min(100, Math.max(0, pNum(i, 'renewProb', 92))) / 100;
      const effUp = Math.min(std, cap);
      const renewedArr = arr * prob * (1 + effUp / 100);
      return {
        rows: [
          mkRow('Applied Contractual Uplift %', fmtPctVal(effUp, 1)),
          mkRow('Expected Renewed ARR', fmtCurr(renewedArr), true, renewedArr >= arr ? 'positive' : 'warning'),
          mkRow('Net Renewal Change', fmtCurr(renewedArr - arr)),
        ],
        warnings: [],
      };
    },
  },

  // ==================== 7. MARKETING (10) ====================
  {
    id: slugifyTopic('Marketing', 'MER (Marketing Efficiency Ratio)'),
    name: 'MER (Marketing Efficiency Ratio)',
    sector: 'Marketing',
    shortDescription: 'Calculate holistic Marketing Efficiency Ratio (Total Store Revenue / Total Blended Paid Ad Spend).',
    usageNote: 'Enter total gross revenue across all channels, blended paid ad spend, and average gross margin %.',
    benchmarkLabel: 'Blended MER Multiple (x)',
    defaultFloor: 2.5,
    defaultCeiling: 15,
    checklistItems: [
      'All paid media channels (Meta, Google, TikTok, Affiliates) summed',
      'Refunds and sales tax excluded from net revenue numerator',
      'Organic/brand halo revenue monitored alongside paid MER',
      'Contribution margin MER (aMER) verified above break-even',
      'Weekly pacing reviewed against seasonal spend caps',
    ],
    templateBody: (org, owner, period) =>
      `# Holistic MER Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- MER = Total Revenue / Total Paid Ad Spend`,
    fields: [
      numField('rev', 'Total Monthly Revenue ($)', '240000'),
      numField('adSpend', 'Total Paid Ad Spend ($)', '60000', '1'),
      numField('gmPct', 'Gross Margin Before Ads (%)', '62'),
    ],
    compute: (i) => {
      const rev = Math.max(0, pNum(i, 'rev', 240000));
      const ad = Math.max(1, pNum(i, 'adSpend', 60000));
      const gm = Math.min(100, Math.max(0, pNum(i, 'gmPct', 62))) / 100;
      const mer = rev / ad;
      const contrib = rev * gm - ad;
      const beMer = gm > 0 ? 1 / gm : Infinity;
      return {
        rows: [
          mkRow('Blended MER Multiple', `${fmtDec(mer, 2)}x`, true, mer >= beMer ? 'positive' : 'danger'),
          mkRow('Break-Even MER Floor', Number.isFinite(beMer) ? `${fmtDec(beMer, 2)}x` : 'N/A'),
          mkRow('Contribution Profit After Ads', fmtCurr(contrib), true, contrib >= 0 ? 'positive' : 'danger'),
        ],
        warnings: mer < beMer ? ['Blended MER trails gross-margin break-even floor.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'A/B Test Statistical Significance Calc'),
    name: 'A/B Test Statistical Significance Calc',
    sector: 'Marketing',
    shortDescription: 'Evaluate two-proportion Z-score, statistical confidence %, and relative lift for A/B conversion tests.',
    usageNote: 'Enter Control visitors & conversions and Variant visitors & conversions.',
    benchmarkLabel: 'Statistical Confidence %',
    defaultFloor: 95,
    defaultCeiling: 100,
    checklistItems: [
      'Sample ratio mismatch (SRM ~50/50 split) checked first',
      'Full weekly business cycle (7–14 days) completed before calling',
      'Primary conversion goal locked before launching experiment',
      'Confidence threshold >= 95% (two-tailed p < 0.05) met',
      'Downstream revenue/retention guardrail metrics checked',
    ],
    templateBody: (org, owner, period) =>
      `# A/B Experiment Readout — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Ship winner only at >= 95% two-tailed statistical confidence`,
    fields: [
      numField('nA', 'Control Visitors', '10000', '1'),
      numField('cA', 'Control Conversions', '320'),
      numField('nB', 'Variant Visitors', '10000', '1'),
      numField('cB', 'Variant Conversions', '385'),
    ],
    compute: (i) => {
      const nA = Math.max(1, pNum(i, 'nA', 10000));
      const cA = Math.min(nA, Math.max(0, pNum(i, 'cA', 320)));
      const nB = Math.max(1, pNum(i, 'nB', 10000));
      const cB = Math.min(nB, Math.max(0, pNum(i, 'cB', 385)));
      const pA = cA / nA;
      const pB = cB / nB;
      const pool = (cA + cB) / (nA + nB);
      const se = Math.sqrt(Math.max(1e-12, pool * (1 - pool) * (1 / nA + 1 / nB)));
      const z = Math.abs(pB - pA) / se;
      // Abramowitz & Stegun normal CDF approximation
      const t = 1 / (1 + 0.2316419 * z);
      const poly = t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))));
      const oneTailP = (1 / Math.sqrt(2 * Math.PI)) * Math.exp(-0.5 * z * z) * poly;
      const conf = Math.max(0, Math.min(99.99, (1 - 2 * oneTailP) * 100));
      const lift = pA > 0 ? ((pB - pA) / pA) * 100 : 0;
      return {
        rows: [
          mkRow('Control Conversion Rate', fmtPctVal(pA * 100, 2)),
          mkRow('Variant Conversion Rate', fmtPctVal(pB * 100, 2)),
          mkRow('Relative Lift', `${lift >= 0 ? '+' : ''}${fmtPctVal(lift, 1)}`, true, lift > 0 ? 'positive' : 'warning'),
          mkRow('Statistical Confidence', fmtPctVal(conf, 2), true, conf >= 95 ? 'positive' : 'warning'),
        ],
        warnings: conf < 95 ? ['Experiment has not yet reached 95% statistical confidence.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'CPM / CPC / CPA Rate Bridge'),
    name: 'CPM / CPC / CPA Rate Bridge',
    sector: 'Marketing',
    shortDescription: 'Translate media buying CPM, link Click-Through Rate (CTR %), and Landing Page CVR % into effective CPA.',
    usageNote: 'Enter CPM ($ per 1,000 impressions), link CTR %, and landing-page conversion rate %.',
    benchmarkLabel: 'Implied Effective CPA ($)',
    defaultFloor: 1,
    defaultCeiling: 500,
    checklistItems: [
      'Link CTR separated from broad engagement/reaction clicks',
      'Landing page load speed under 2.5s to preserve CVR',
      'Ad creative frequency capped before CTR fatigue hits',
      'UTM tracking validated cleanly end-to-end',
      'Effective CPA stays below product contribution margin',
    ],
    templateBody: (org, owner, period) =>
      `# Paid Media Rate Bridge — ${org}\nOwner: ${owner} | Period: ${period}\n- CPC = CPM / (1000 * CTR) | CPA = CPC / CVR`,
    fields: [
      numField('cpm', 'Media CPM ($ / 1k Impr)', '18'),
      numField('ctr', 'Link Click-Through Rate (%)', '1.5', '0.01'),
      numField('cvr', 'Landing Page Conversion (%)', '3.2', '0.01'),
    ],
    compute: (i) => {
      const cpm = Math.max(0, pNum(i, 'cpm', 18));
      const ctr = Math.max(0.0001, pNum(i, 'ctr', 1.5) / 100);
      const cvr = Math.max(0.0001, pNum(i, 'cvr', 3.2) / 100);
      const cpc = cpm / (1000 * ctr);
      const cpa = cpc / cvr;
      return {
        rows: [
          mkRow('Implied Cost Per Click (CPC)', fmtCurr(cpc), true),
          mkRow('Implied Cost Per Acquisition (CPA)', fmtCurr(cpa), true, 'positive'),
          mkRow('Clicks per 100k Impressions', fmtDec(100000 * ctr, 0)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Email List Deliverability Decay Est'),
    name: 'Email List Deliverability Decay Est',
    sector: 'Marketing',
    shortDescription: 'Project active reachable email list size over 12 months factoring subscriber churn and annual decay.',
    usageNote: 'Enter starting valid email subscribers, monthly new opt-ins, and monthly unsubscribe/bounce churn %.',
    benchmarkLabel: '12-Month Active Subscribers',
    defaultFloor: 100,
    defaultCeiling: 10000000,
    checklistItems: [
      'SPF, DKIM, and DMARC alignment verified for sending domain',
      'Hard bounces and 180-day unengaged contacts suppressed',
      'One-click List-Unsubscribe RFC 8058 header enabled',
      'Spam complaint rate maintained strictly under 0.1%',
      'Double opt-in active for high-risk lead magnets',
    ],
    templateBody: (org, owner, period) =>
      `# Email List Growth & Decay — ${org}\nOwner: ${owner} | Period: ${period}\n- Industry average list decay runs ~22% per year without sunsetting`,
    fields: [
      numField('list', 'Starting Active Subscribers', '25000'),
      numField('adds', 'Monthly New Opt-Ins', '1200'),
      numField('decayPct', 'Monthly Churn + Bounce Decay (%)', '2.2'),
    ],
    compute: (i) => {
      let cur = Math.max(0, pNum(i, 'list', 25000));
      const start = cur;
      const adds = Math.max(0, pNum(i, 'adds', 1200));
      const dec = Math.min(50, Math.max(0, pNum(i, 'decayPct', 2.2))) / 100;
      for (let m = 0; m < 12; m++) {
        cur = cur * (1 - dec) + adds;
      }
      return {
        rows: [
          mkRow('Projected 12-Month Active List', fmtDec(cur, 0), true, cur >= start ? 'positive' : 'warning'),
          mkRow('Net Annual Subscriber Change', `${cur >= start ? '+' : ''}${fmtDec(cur - start, 0)}`),
          mkRow('Steady-State Saturation Ceiling', dec > 0 ? fmtDec(adds / dec, 0) : 'Unlimited'),
        ],
        warnings: cur < start ? ['Monthly opt-in velocity trails list decay; expand top-of-funnel capture.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Influencer Sponsorship Cost per Click'),
    name: 'Influencer Sponsorship Cost per Click',
    sector: 'Marketing',
    shortDescription: 'Benchmark creator sponsorship flat fees against expected views, link clicks, effective eCPM, and CPC.',
    usageNote: 'Enter sponsorship flat fee, creator average views, expected link CTR %, and conversion rate %.',
    benchmarkLabel: 'Effective Creator CPC ($)',
    defaultFloor: 0.25,
    defaultCeiling: 15,
    checklistItems: [
      'Average views calculated from trailing 10 non-viral posts',
      'Dedicated UTM link or vanity promo code assigned uniquely',
      'Usage rights (whitelisting paid ads) negotiated in contract',
      'FTC #ad / paid partnership disclosure mandated cleanly',
      'Audience geography verified against shipping regions',
    ],
    templateBody: (org, owner, period) =>
      `# Creator Sponsorship Brief — ${org}\nOwner: ${owner} | Period: ${period}\n- Tracks effective eCPM, CPC, and break-even conversions`,
    fields: [
      numField('fee', 'Creator Sponsorship Fee ($)', '2500'),
      numField('views', 'Expected Organic Views', '50000', '1'),
      numField('ctr', 'Expected Bio/Link CTR (%)', '1.8', '0.01'),
      numField('cvr', 'Click-to-Order CVR (%)', '3.0', '0.01'),
    ],
    compute: (i) => {
      const fee = Math.max(0, pNum(i, 'fee', 2500));
      const views = Math.max(1, pNum(i, 'views', 50000));
      const ctr = Math.max(0.0001, pNum(i, 'ctr', 1.8) / 100);
      const cvr = Math.max(0.0001, pNum(i, 'cvr', 3) / 100);
      const clicks = views * ctr;
      const orders = clicks * cvr;
      const ecpm = (fee / views) * 1000;
      const cpc = fee / Math.max(1, clicks);
      return {
        rows: [
          mkRow('Effective Creator eCPM', fmtCurr(ecpm)),
          mkRow('Effective Cost Per Click (CPC)', fmtCurr(cpc), true, cpc <= 3 ? 'positive' : 'warning'),
          mkRow('Projected Conversions', `${fmtDec(orders, 1)} orders`),
          mkRow('Estimated Creator CPA', fmtCurr(fee / Math.max(0.1, orders)), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Podcast & Newsletter CPM Pricer'),
    name: 'Podcast & Newsletter CPM Pricer',
    sector: 'Marketing',
    shortDescription: 'Price B2B/consumer newsletter or podcast sponsorship placements cleanly from verified reach and CPM.',
    usageNote: 'Enter verified opens/downloads per episode, target CPM rate ($), and multi-slot bundle discount %.',
    benchmarkLabel: 'Sponsorship Package Price ($)',
    defaultFloor: 200,
    defaultCeiling: 100000,
    checklistItems: [
      'Verified unique 30-day downloads or non-bot email opens used',
      'Primary vs secondary slot CPM tier priced transparently',
      '4-issue multi-drop discount incentives frequency',
      'Sponsor landing page & tracking pixel confirmed live',
      'Post-campaign click/impression proof PDF delivered cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# Sponsorship Rate Card — ${org}\nOwner: ${owner} | Period: ${period}\n- Slot Price = (Verified Reach / 1000) * CPM`,
    fields: [
      numField('reach', 'Verified Opens / Downloads per Drop', '35000'),
      numField('cpm', 'Target Rate Card CPM ($)', '40'),
      numField('slots', 'Booked Drops in Package', '4', '1'),
      numField('disc', 'Bundle Discount (%)', '10'),
    ],
    compute: (i) => {
      const reach = Math.max(0, pNum(i, 'reach', 35000));
      const cpm = Math.max(0, pNum(i, 'cpm', 40));
      const slots = Math.max(1, Math.round(pNum(i, 'slots', 4)));
      const disc = Math.min(50, Math.max(0, pNum(i, 'disc', 10))) / 100;
      const single = (reach / 1000) * cpm;
      const pkg = single * slots * (1 - disc);
      return {
        rows: [
          mkRow('Single Placement List Price', fmtCurr(single)),
          mkRow(`${slots}-Drop Package Quote`, fmtCurr(pkg), true, 'positive'),
          mkRow('Effective Blended CPM', reach > 0 ? fmtCurr(((pkg / slots) / reach) * 1000) : '$0.00'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Attribution Decay Weighting Model'),
    name: 'Attribution Decay Weighting Model',
    sector: 'Marketing',
    shortDescription: 'Compare First-Touch, Linear, and Position-Based (40/20/40) revenue credit splits across touchpoints.',
    usageNote: 'Enter deal revenue, total marketing touches before close, and compare attribution credit models.',
    benchmarkLabel: 'First/Last Anchor Credit ($)',
    defaultFloor: 100,
    defaultCeiling: 1000000,
    checklistItems: [
      'Dark-social / self-reported attribution paired with UTMs',
      'Bot clicks excluded from multi-touch journey logs',
      'Lookback window (30/60/90 days) matched to sales cycle',
      'Linear credit does not inflate zero-intent retargeting',
      'Channel budget shifts validated via incrementality tests',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-Touch Attribution Matrix — ${org}\nOwner: ${owner} | Period: ${period}\n- U-Shaped Model: 40% First Touch / 20% Middle Touches / 40% Lead Conversion`,
    fields: [
      numField('dealVal', 'Attributed Deal Value ($)', '20000'),
      numField('touches', 'Total Marketing Touchpoints', '5', '2'),
    ],
    compute: (i) => {
      const val = Math.max(0, pNum(i, 'dealVal', 20000));
      const t = Math.max(2, Math.round(pNum(i, 'touches', 5)));
      const linear = val / t;
      const uFirstLast = val * 0.4;
      const uMidEach = t > 2 ? (val * 0.2) / (t - 2) : 0;
      return {
        rows: [
          mkRow('Linear Credit per Touch', fmtCurr(linear)),
          mkRow('U-Shaped First & Last Touch (40% ea)', fmtCurr(uFirstLast), true, 'positive'),
          mkRow(`U-Shaped Middle Touch (${t - 2} touches)`, fmtCurr(uMidEach)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Event / Trade Show Pipeline ROI'),
    name: 'Event / Trade Show Pipeline ROI',
    sector: 'Marketing',
    shortDescription: 'Calculate total event all-in cost (booth, travel, swag), Cost per SQL, and expected closed pipeline ROI.',
    usageNote: 'Enter booth sponsorship, travel/lodging + swag spend, qualified SQLs scanned, ACV, and win rate %.',
    benchmarkLabel: 'Expected Event ROI %',
    defaultFloor: 100,
    defaultCeiling: 2000,
    checklistItems: [
      'Pre-booked booth meetings secured 3 weeks prior to show',
      'Lead badge scanner tags qualified tier vs swag hunters',
      'SDR follow-up sequence triggered within 24 hours of close',
      'Booth + T&E + shipping fully loaded into denominator',
      '6-month pipeline progression tracked separately in CRM',
    ],
    templateBody: (org, owner, period) =>
      `# Trade Show ROI Post-Mortem — ${org}\nOwner: ${owner} | Period: ${period}\n- ROI % = ((Expected Closed Revenue - AllInCost) / AllInCost) * 100`,
    fields: [
      numField('booth', 'Booth & Sponsorship Fee ($)', '18000'),
      numField('tne', 'Travel, Swag & Logistics ($)', '9500'),
      numField('sqls', 'Qualified SQL Meetings Booked', '22'),
      numField('acv', 'Average Deal ACV ($)', '25000'),
      numField('winPct', 'Historical Win Rate (%)', '20'),
    ],
    compute: (i) => {
      const cost = Math.max(1, pNum(i, 'booth', 18000) + pNum(i, 'tne', 9500));
      const sqls = Math.max(0, pNum(i, 'sqls', 22));
      const acv = Math.max(0, pNum(i, 'acv', 25000));
      const win = Math.min(100, Math.max(0, pNum(i, 'winPct', 20))) / 100;
      const pipe = sqls * acv;
      const expectedRev = pipe * win;
      const roi = ((expectedRev - cost) / cost) * 100;
      return {
        rows: [
          mkRow('All-In Event Investment', fmtCurr(cost)),
          mkRow('Generated Qualified Pipeline', fmtCurr(pipe), true),
          mkRow('Expected Closed Revenue', fmtCurr(expectedRev)),
          mkRow('Projected Net Event ROI', fmtPctVal(roi, 1), true, roi >= 100 ? 'positive' : roi >= 0 ? 'warning' : 'danger'),
        ],
        warnings: roi < 50 ? ['Projected event ROI <50%; tighten pre-booked SQL targets before rebooking.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Affiliate Program Margin Impact'),
    name: 'Affiliate Program Margin Impact',
    sector: 'Marketing',
    shortDescription: 'Model affiliate commission payout cost vs. net customer gross profit after product COGS.',
    usageNote: 'Enter order/LTV gross revenue, gross margin before affiliate %, and affiliate commission rate %.',
    benchmarkLabel: 'Post-Affiliate Net Margin %',
    defaultFloor: 20,
    defaultCeiling: 85,
    checklistItems: [
      'Brand-bidding PPC restrictions enforced in partner terms',
      'Commission paid on net post-refund, pre-tax order value',
      '30-day refund lock period precedes affiliate payout release',
      'Last-click coupon extension hijacking blocked cleanly',
      'Incremental new-customer share tracked separately',
    ],
    templateBody: (org, owner, period) =>
      `# Affiliate Economics — ${org}\nOwner: ${owner} | Period: ${period}\n- Net Contribution = Gross Revenue * (GrossMargin% - AffiliateCut%)`,
    fields: [
      numField('rev', 'Referred Order / LTV Revenue ($)', '300'),
      numField('gmPct', 'Gross Margin Pre-Affiliate (%)', '65'),
      numField('commPct', 'Affiliate Commission Rate (%)', '20'),
    ],
    compute: (i) => {
      const rev = Math.max(0, pNum(i, 'rev', 300));
      const gm = Math.max(0, pNum(i, 'gmPct', 65));
      const comm = Math.max(0, pNum(i, 'commPct', 20));
      const netMarginPct = gm - comm;
      const netProfit = (rev * netMarginPct) / 100;
      return {
        rows: [
          mkRow('Affiliate Commission Payout', fmtCurr((rev * comm) / 100)),
          mkRow('Post-Affiliate Net Margin %', fmtPctVal(netMarginPct, 1), true, netMarginPct >= 25 ? 'positive' : 'danger'),
          mkRow('Net Dollar Contribution', fmtCurr(netProfit), true),
        ],
        warnings: netMarginPct < 15 ? ['Affiliate payout leaves under 15% net margin—cap recurring commission term.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Marketing', 'Share of Voice Budget Allocator'),
    name: 'Share of Voice Budget Allocator',
    sector: 'Marketing',
    shortDescription: 'Calculate Excess Share of Voice (ESOV = SOV - SOM) and required ad budget to capture target market share.',
    usageNote: 'Enter total category paid ad spend, your brand monthly spend, and current market share %.',
    benchmarkLabel: 'Excess Share of Voice (ESOV %)',
    defaultFloor: 0,
    defaultCeiling: 40,
    checklistItems: [
      'Category competitor spend benchmarked conservatively',
      'Brand creative distinctiveness validated before scaling SOV',
      'Positive ESOV (+5% to +10%) maintained for market growth',
      'Mental availability balanced across broad & bottom funnel',
      'Market share tracked via brand search + panel benchmarks',
    ],
    templateBody: (org, owner, period) =>
      `# Share of Voice (ESOV) Plan — ${org}\nOwner: ${owner} | Period: ${period}\n- Binet & Field Rule: +10% ESOV yields ~0.5%–1% annual share gain`,
    fields: [
      numField('catSpend', 'Total Category Monthly Ad Spend ($)', '500000', '1'),
      numField('brandSpend', 'Your Brand Monthly Ad Spend ($)', '85000'),
      numField('somPct', 'Current Share of Market SOM (%)', '12'),
    ],
    compute: (i) => {
      const cat = Math.max(1, pNum(i, 'catSpend', 500000));
      const brand = Math.max(0, pNum(i, 'brandSpend', 85000));
      const som = Math.max(0, pNum(i, 'somPct', 12));
      const sov = (brand / cat) * 100;
      const esov = sov - som;
      return {
        rows: [
          mkRow('Share of Voice (SOV %)', fmtPctVal(sov, 1), true),
          mkRow('Excess Share of Voice (ESOV)', `${esov >= 0 ? '+' : ''}${fmtPctVal(esov, 1)}`, true, esov >= 0 ? 'positive' : 'warning'),
          mkRow('Equilibrium Maintenance Spend', fmtCurr((cat * som) / 100)),
        ],
        warnings: esov < 0 ? ['Negative ESOV means brand voice trails current market share (risk of gradual erosion).'] : [],
      };
    },
  },

  // ==================== 8. SEO (10) ====================
  {
    id: slugifyTopic('SEO', 'Keyword Difficulty vs Traffic ROI'),
    name: 'Keyword Difficulty vs Traffic ROI',
    sector: 'SEO',
    shortDescription: 'Estimate potential monthly organic clicks and CPC-equivalent traffic value for a target keyword cluster.',
    usageNote: 'Enter monthly search volume, target rank #1–#10 CTR %, paid Google Ads CPC ($), and content cost.',
    benchmarkLabel: 'Monthly Organic Traffic Value ($)',
    defaultFloor: 50,
    defaultCeiling: 100000,
    checklistItems: [
      'Search intent verified directly against live SERP results',
      'Realistic CTR curve selected matching SERP features (ads/AI)',
      'Zero-click query cannibalization discounted honestly',
      'Commercial conversion intent prioritized over vanity volume',
      'Internal hub links planned to accelerate crawl ranking',
    ],
    templateBody: (org, owner, period) =>
      `# Keyword ROI Brief — ${org}\nOwner: ${owner} | Period: ${period}\n- Traffic Value = MonthlyVolume * ExpectedCTR * PaidCPC`,
    fields: [
      numField('vol', 'Monthly Search Volume', '8000'),
      numField('ctr', 'Target Rank Expected CTR (%)', '12', '0.1'),
      numField('cpc', 'Equivalent Paid CPC ($)', '3.50'),
      numField('cost', 'One-Time Content Production ($)', '900'),
    ],
    compute: (i) => {
      const vol = Math.max(0, pNum(i, 'vol', 8000));
      const ctr = Math.max(0, pNum(i, 'ctr', 12)) / 100;
      const cpc = Math.max(0, pNum(i, 'cpc', 3.5));
      const cost = Math.max(1, pNum(i, 'cost', 900));
      const clicks = vol * ctr;
      const valMo = clicks * cpc;
      const paybackMo = valMo > 0 ? cost / valMo : Infinity;
      return {
        rows: [
          mkRow('Estimated Monthly Clicks', `${fmtDec(clicks, 0)} visits`),
          mkRow('Monthly Equivalent Ad Value', fmtCurr(valMo), true, 'positive'),
          mkRow('Annualized Traffic Value', fmtCurr(valMo * 12)),
          mkRow('Content Payback Once Ranked', Number.isFinite(paybackMo) ? `${fmtDec(paybackMo, 1)} months` : 'N/A', true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Crawl Budget Log Efficiency Helper'),
    name: 'Crawl Budget Log Efficiency Helper',
    sector: 'SEO',
    shortDescription: 'Estimate Googlebot crawl budget efficiency % by comparing productive 200 HTML hits vs. parameter/404 waste.',
    usageNote: 'Enter total daily Googlebot hits, productive canonical 200 HTML hits, and parameter/redirect/4xx hits.',
    benchmarkLabel: 'Productive Crawl Ratio %',
    defaultFloor: 75,
    defaultCeiling: 100,
    checklistItems: [
      'Faceted filter query strings blocked cleanly or canonicalized',
      '404/410 dead internal links fixed inside navigation',
      'Sitemap XML lists strictly indexable 200 OK canonicals',
      'Redirect chains collapsed into single direct targets',
      'Static pre-rendered HTML avoids expensive render queues',
    ],
    templateBody: (org, owner, period) =>
      `# Crawl Budget Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Target: >= 85% of bot hits land on canonical 200 HTML pages`,
    fields: [
      numField('good', 'Canonical 200 HTML Bot Hits', '8500'),
      numField('params', 'Faceted / Duplicate Query Hits', '900'),
      numField('err', '4xx / 301 Redirect Hop Hits', '600'),
    ],
    compute: (i) => {
      const g = Math.max(0, pNum(i, 'good', 8500));
      const p = Math.max(0, pNum(i, 'params', 900));
      const e = Math.max(0, pNum(i, 'err', 600));
      const tot = Math.max(1, g + p + e);
      const ratio = (g / tot) * 100;
      return {
        rows: [
          mkRow('Total Audited Bot Hits', fmtDec(tot, 0)),
          mkRow('Productive Crawl Efficiency', fmtPctVal(ratio, 1), true, ratio >= 85 ? 'positive' : 'warning'),
          mkRow('Wasted Crawl Hits', `${fmtDec(p + e, 0)} (${fmtPctVal(((p + e) / tot) * 100, 1)})`, false, 'warning'),
        ],
        warnings: ratio < 75 ? ['Over 25% of crawl budget is lost to redirects, 4xx errors, or duplicate URLs.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'BreadcrumbList Schema Generator'),
    name: 'BreadcrumbList Schema Generator',
    sector: 'SEO',
    shortDescription: 'Generate valid Schema.org BreadcrumbList JSON-LD script tags for multi-level site hierarchies.',
    usageNote: 'Enter origin domain plus Level 1, Level 2, and Level 3 breadcrumb labels and paths.',
    benchmarkLabel: 'Breadcrumb Depth Items',
    defaultFloor: 2,
    defaultCeiling: 6,
    checklistItems: [
      'Absolute HTTPS canonical URLs used in every ListItem',
      'Sequential 1-based positions verified without gaps',
      'JSON-LD matches visible breadcrumb trail on page',
      'Final breadcrumb reflects exact canonical page URL',
      'Escaped cleanly inside application/ld+json script block',
    ],
    templateBody: (org, owner, period) =>
      `# BreadcrumbList Governance — ${org}\nOwner: ${owner} | Period: ${period}\n- Ensures search snippets display clean hierarchical paths`,
    fields: [
      textField('origin', 'Site Origin (https://...)', 'https://tools.arnzo.com'),
      textField('catName', 'Level 2 Category Name', 'Business & Operations'),
      textField('catPath', 'Level 2 Category Path', '/category/business-and-operations'),
      textField('pageName', 'Level 3 Page Title', 'GST Split Calculator'),
      textField('pagePath', 'Level 3 Page Path', '/tools/gst-cgst-sgst-igst'),
    ],
    compute: (i) => {
      const origin = (i.origin || 'https://tools.arnzo.com').replace(/\/+$/, '');
      const catName = i.catName || 'Category';
      const catPath = i.catPath || '/category/general';
      const pageName = i.pageName || 'Tool';
      const pagePath = i.pagePath || '/tools/sample';
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'BreadcrumbList',
        itemListElement: [
          { '@type': 'ListItem', position: 1, name: 'Home', item: `${origin}/` },
          { '@type': 'ListItem', position: 2, name: catName, item: `${origin}${catPath}` },
          { '@type': 'ListItem', position: 3, name: pageName, item: `${origin}${pagePath}` },
        ],
      };
      return {
        rows: [
          mkRow('Breadcrumb Hierarchy Depth', '3 levels', true, 'positive'),
          mkRow('Canonical Leaf URL', `${origin}${pagePath}`),
        ],
        warnings: [],
        codeLabel: 'BreadcrumbList JSON-LD',
        codeOutput: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`,
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Hreflang Tag Matrix Validator'),
    name: 'Hreflang Tag Matrix Validator',
    sector: 'SEO',
    shortDescription: 'Generate bi-directional HTML <link rel="alternate" hreflang="..."> tags including x-default fallback.',
    usageNote: 'Enter canonical page path alongside primary English, regional India English, and default domains.',
    benchmarkLabel: 'Generated Hreflang Links',
    defaultFloor: 2,
    defaultCeiling: 20,
    checklistItems: [
      'ISO 639-1 language + ISO 3166-1 alpha-2 region codes valid',
      'Self-referencing hreflang tag included on every locale',
      'Return links present symmetrically on all target variants',
      'x-default points cleanly to global fallback selector',
      'Every hreflang target returns HTTP 200 canonical OK',
    ],
    templateBody: (org, owner, period) =>
      `# International Hreflang Matrix — ${org}\nOwner: ${owner} | Period: ${period}\n- Enforces self-referencing + reciprocal alternate annotations`,
    fields: [
      textField('enUrl', 'Global English URL (en)', 'https://tools.arnzo.com/'),
      textField('inUrl', 'India English URL (en-IN)', 'https://tools.arnzo.com/in/'),
      textField('esUrl', 'Spanish URL (es)', 'https://tools.arnzo.com/es/'),
    ],
    compute: (i) => {
      const en = i.enUrl || 'https://tools.arnzo.com/';
      const enIn = i.inUrl || 'https://tools.arnzo.com/in/';
      const es = i.esUrl || 'https://tools.arnzo.com/es/';
      const html = [
        `<link rel="alternate" hreflang="en" href="${en}" />`,
        `<link rel="alternate" hreflang="en-IN" href="${enIn}" />`,
        `<link rel="alternate" hreflang="es" href="${es}" />`,
        `<link rel="alternate" hreflang="x-default" href="${en}" />`,
      ].join('\n');
      return {
        rows: [
          mkRow('Alternate Link Count', '4 tags (incl. x-default)', true, 'positive'),
          mkRow('Reciprocal Symmetry Reminder', 'Include identical block on all 3 locales'),
        ],
        warnings: [],
        codeLabel: 'HTML <head> Hreflang Tags',
        codeOutput: html,
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Internal Link Equity Flow Estimator'),
    name: 'Internal Link Equity Flow Estimator',
    sector: 'SEO',
    shortDescription: 'Model classic PageRank damping (0.85) link equity division across hub page outbound links.',
    usageNote: 'Enter hub page normalized authority score, outbound internal link count, and damping factor (0.85).',
    benchmarkLabel: 'Equity Passed per Link',
    defaultFloor: 0.01,
    defaultCeiling: 50,
    checklistItems: [
      'Navigation keeps click depth <= 3 clicks from homepage',
      'Every orphan page linked from relevant category hub',
      'Footer boilerplate links kept minimal and purposeful',
      'Broken internal links removed to preserve equity flow',
      'Contextual anchor text describes target intent clearly',
    ],
    templateBody: (org, owner, period) =>
      `# Internal Link Equity Model — ${org}\nOwner: ${owner} | Period: ${period}\n- PassedPerLink = (PageEquity * 0.85) / OutboundLinks`,
    fields: [
      numField('equity', 'Source Hub Page Authority (1–100)', '60'),
      numField('links', 'Total Outbound Links on Page', '48', '1'),
      numField('damp', 'Damping Factor (Standard 0.85)', '0.85'),
    ],
    compute: (i) => {
      const eq = Math.max(0, pNum(i, 'equity', 60));
      const links = Math.max(1, pNum(i, 'links', 48));
      const damp = Math.min(0.99, Math.max(0.1, pNum(i, 'damp', 0.85)));
      const perLink = (eq * damp) / links;
      return {
        rows: [
          mkRow('Total Equity Transferred', fmtDec(eq * damp, 2)),
          mkRow('Equity Passed per Outbound Link', fmtDec(perLink, 4), true, 'positive'),
          mkRow('Dilution Factor', `1 / ${fmtDec(links, 0)}`),
        ],
        warnings: links > 150 ? ['High link count (>150) heavily dilutes equity passed to individual pages.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Core Web Vitals LCP Budget Check'),
    name: 'Core Web Vitals LCP Budget Check',
    sector: 'SEO',
    shortDescription: 'Budget critical HTML, CSS, font, and hero asset transfer time against Google 2,500ms Good LCP threshold.',
    usageNote: 'Enter TTFB ms, total blocking CSS+JS KB, hero asset KB, and target connection speed Mbps.',
    benchmarkLabel: 'Estimated LCP (ms)',
    defaultFloor: 300,
    defaultCeiling: 2500,
    checklistItems: [
      'Edge CDN TTFB stays consistently under 200ms',
      'Hero image / font resources preloaded cleanly without render delay',
      'Initial JS shell stays under 100 KB gzip via code-splitting',
      'Critical CSS avoids blocking third-party stylesheets',
      'Field CrUX P75 LCP tracked below 2,500ms',
    ],
    templateBody: (org, owner, period) =>
      `# CWV LCP Performance Budget — ${org}\nOwner: ${owner} | Period: ${period}\n- Google Good LCP Ceiling: <= 2,500 ms on simulated Fast 4G`,
    fields: [
      numField('ttfb', 'Edge TTFB Latency (ms)', '120'),
      numField('kb', 'Critical Above-Fold Payload (KB)', '220'),
      numField('mbps', 'Client Connection Speed (Mbps)', '10', '0.5'),
      numField('parseMs', 'Main-Thread Hydration / Paint (ms)', '180'),
    ],
    compute: (i) => {
      const ttfb = Math.max(0, pNum(i, 'ttfb', 120));
      const kb = Math.max(0, pNum(i, 'kb', 220));
      const mbps = Math.max(0.5, pNum(i, 'mbps', 10));
      const parse = Math.max(0, pNum(i, 'parseMs', 180));
      const transferMs = (kb * 8) / mbps; // kb*8 kilobits / (mbps*1000 kbps)*1000 ms
      const lcp = ttfb + transferMs + parse;
      return {
        rows: [
          mkRow('Estimated Critical Transfer', `${fmtDec(transferMs, 0)} ms`),
          mkRow('Estimated LCP Timing', `${fmtDec(lcp, 0)} ms`, true, lcp <= 2500 ? 'positive' : lcp <= 4000 ? 'warning' : 'danger'),
          mkRow('CWV Rating', lcp <= 2500 ? 'Good (<=2.5s)' : lcp <= 4000 ? 'Needs Improvement' : 'Poor (>4.0s)', true),
        ],
        warnings: lcp > 2500 ? ['Estimated LCP exceeds 2,500ms; trim critical KB or compress hero assets.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Canonical Redirect Hop Checker'),
    name: 'Canonical Redirect Hop Checker',
    sector: 'SEO',
    shortDescription: 'Audit HTTP/HTTPS, www/apex, and trailing-slash rules to verify single-hop 301 canonical convergence.',
    usageNote: 'Enter canonical origin, test path, and toggle trailing slash rule to preview clean redirect rules.',
    benchmarkLabel: 'Redirect Hop Count',
    defaultFloor: 0,
    defaultCeiling: 1,
    checklistItems: [
      'HTTP -> HTTPS + non-www -> apex collapsed in 1 hop',
      'Zero trailing-slash 308 chains on pre-rendered static HTML',
      'Sitemap XML URLs match final 200 OK canonicals 100%',
      'Internal href links point directly to final canonical URL',
      'Cross-domain canonicals tested explicitly before launch',
    ],
    templateBody: (org, owner, period) =>
      `# Canonical URL Normalization — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Enforce single-hop 301/308 convergence; zero multi-hop chains`,
    fields: [
      textField('origin', 'Preferred Canonical Origin', 'https://tools.arnzo.com'),
      textField('path', 'Target Route Path', '/tools/gst-cgst-sgst-igst'),
      numField('hops', 'Observed Redirect Hops (http->www->slash)', '1'),
    ],
    compute: (i) => {
      const origin = (i.origin || 'https://tools.arnzo.com').replace(/\/+$/, '');
      const path = (i.path || '/').trim();
      const hops = Math.max(0, Math.round(pNum(i, 'hops', 1)));
      const full = `${origin}${path.startsWith('/') ? path : `/${path}`}`;
      return {
        rows: [
          mkRow('Canonical Target URL', full, true),
          mkRow('Redirect Chain Hygiene', hops <= 1 ? 'Clean (0–1 hop)' : `${hops} hops (Chain Warning)`, true, hops <= 1 ? 'positive' : 'danger'),
        ],
        warnings: hops > 1 ? ['Multi-hop redirect chain detected; collapse directly to final HTTPS canonical URL.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Content Refresh Traffic Decay Calc'),
    name: 'Content Refresh Traffic Decay Calc',
    sector: 'SEO',
    shortDescription: 'Identify decaying evergreen pages from year-over-year click drops and prioritize refresh ROI.',
    usageNote: 'Enter trailing prior-period monthly clicks, current monthly clicks, and average click value ($).',
    benchmarkLabel: 'YoY Traffic Change %',
    defaultFloor: -15,
    defaultCeiling: 200,
    checklistItems: [
      'Google Search Console 12-month click comparison exported',
      'Seasonality adjusted before flagging decay',
      'New competitor SERP features & updated stats checked',
      'DateModified schema updated only after substantive edits',
      'High-conversion decaying pages refreshed first',
    ],
    templateBody: (org, owner, period) =>
      `# Content Refresh Triage — ${org}\nOwner: ${owner} | Period: ${period}\n- Trigger: Pages down >= 20% YoY enter editorial refresh sprint`,
    fields: [
      numField('prevClicks', 'Prior Period Monthly Clicks', '4200', '1'),
      numField('currClicks', 'Current Period Monthly Clicks', '2650'),
      numField('val', 'Avg Value per Organic Click ($)', '1.25'),
    ],
    compute: (i) => {
      const prev = Math.max(1, pNum(i, 'prevClicks', 4200));
      const curr = Math.max(0, pNum(i, 'currClicks', 2650));
      const val = Math.max(0, pNum(i, 'val', 1.25));
      const deltaPct = ((curr - prev) / prev) * 100;
      const lostVal = Math.max(0, (prev - curr) * val);
      return {
        rows: [
          mkRow('Traffic Change %', `${deltaPct >= 0 ? '+' : ''}${fmtPctVal(deltaPct, 1)}`, true, deltaPct >= 0 ? 'positive' : deltaPct <= -20 ? 'danger' : 'warning'),
          mkRow('Monthly Recoverable Value', fmtCurr(lostVal)),
          mkRow('Refresh Priority', deltaPct <= -20 ? 'High Priority Refresh' : 'Monitor'),
        ],
        warnings: deltaPct <= -20 ? ['Traffic decayed over 20%; schedule content & SERP intent refresh.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'LocalBusiness JSON-LD Builder'),
    name: 'LocalBusiness JSON-LD Builder',
    sector: 'SEO',
    shortDescription: 'Generate valid Schema.org LocalBusiness JSON-LD with verified NAP address, geo URL, and opening hours.',
    usageNote: 'Enter business name, website URL, street city/country, phone/email, and openingHours string.',
    benchmarkLabel: 'Verified Schema Properties',
    defaultFloor: 5,
    defaultCeiling: 20,
    checklistItems: [
      'Name, Address, Phone (NAP) matches Google Business Profile 100%',
      'Accurate sub-type selected (LocalBusiness / ProfessionalService)',
      'Zero fake aggregateRating or review counts injected',
      'Telephone formatted in international E.164 syntax',
      'Validated cleanly via Rich Results & Schema Validator',
    ],
    templateBody: (org, owner, period) =>
      `# LocalBusiness Schema Standards — ${org}\nOwner: ${owner} | Period: ${period}\n- Only declare factual verified address, URL, and hours`,
    fields: [
      textField('bizName', 'Business Name', 'ARNZO Technologies'),
      textField('url', 'Official Website URL', 'https://arnzo.com/'),
      textField('city', 'City & Country', 'New Delhi, India'),
      textField('email', 'Public Contact Email', 'contact@arnzo.com'),
      textField('hours', 'Opening Hours (Schema Syntax)', 'Mo-Fr 09:30-18:30'),
    ],
    compute: (i) => {
      const schema = {
        '@context': 'https://schema.org',
        '@type': 'LocalBusiness',
        name: i.bizName || 'ARNZO Technologies',
        url: i.url || 'https://arnzo.com/',
        email: i.email || 'contact@arnzo.com',
        address: {
          '@type': 'PostalAddress',
          addressLocality: i.city || 'New Delhi, India',
        },
        openingHours: i.hours || 'Mo-Fr 09:30-18:30',
      };
      return {
        rows: [
          mkRow('Schema Entity Type', 'LocalBusiness', true, 'positive'),
          mkRow('Included Properties', '5 verified fields'),
        ],
        warnings: [],
        codeLabel: 'LocalBusiness JSON-LD',
        codeOutput: `<script type="application/ld+json">\n${JSON.stringify(schema, null, 2)}\n</script>`,
      };
    },
  },
  {
    id: slugifyTopic('SEO', 'Robots Disallow Path Simulator'),
    name: 'Robots Disallow Path Simulator',
    sector: 'SEO',
    shortDescription: 'Test URL path precedence against robots.txt Allow and Disallow prefix rules before deploying.',
    usageNote: 'Enter a test URL path (e.g. /tools/sample) and your Allow/Disallow path prefixes.',
    benchmarkLabel: 'Crawl Verdict Status',
    defaultFloor: 1,
    defaultCeiling: 1,
    checklistItems: [
      'Longest matching pattern wins under Googlebot RFC 9309 rules',
      'Static JS/CSS bundles never blocked by Disallow rules',
      'Noindex meta robots used instead of disallow to drop indexed URLs',
      'Absolute Sitemap URL directive placed cleanly at bottom',
      'Tested safely on staging before pushing to root',
    ],
    templateBody: (org, owner, period) =>
      `# Robots.txt Policy Check — ${org}\nOwner: ${owner} | Period: ${period}\n- RFC 9309 Precedence: Most specific (longest) matching path wins`,
    fields: [
      textField('testPath', 'Test URL Path', '/tools/gst-cgst-sgst-igst'),
      textField('allowRule', 'Allow Rule Prefix', '/tools/'),
      textField('disallowRule', 'Disallow Rule Prefix', '/admin/'),
    ],
    compute: (i) => {
      const path = i.testPath || '/';
      const allow = (i.allowRule || '/').trim();
      const disallow = (i.disallowRule || '').trim();
      const allowLen = allow && path.startsWith(allow) ? allow.length : -1;
      const disLen = disallow && path.startsWith(disallow) ? disallow.length : -1;
      const allowed = allowLen >= disLen;
      return {
        rows: [
          mkRow('RFC 9309 Crawl Verdict', allowed ? 'ALLOWED (Indexable)' : 'BLOCKED BY DISALLOW', true, allowed ? 'positive' : 'danger'),
          mkRow('Longest Matching Rule', allowLen >= disLen ? `Allow: ${allow || '(default)'}` : `Disallow: ${disallow}`),
        ],
        warnings: !allowed ? ['Target path matches Disallow precedence; bots will not crawl this URL.'] : [],
      };
    },
  },

  // ==================== 9. HR (10) ====================
  {
    id: slugifyTopic('HR', 'Cost-per-Hire Recruitment Breakdown'),
    name: 'Cost-per-Hire Recruitment Breakdown',
    sector: 'HR',
    shortDescription: 'Calculate total SHRM Cost-per-Hire combining agency/job-board spend, internal recruiter time, and signing bonuses.',
    usageNote: 'Enter external agency/board fees, internal recruiter + interviewer labor cost, and total hires made.',
    benchmarkLabel: 'Cost per Hire ($)',
    defaultFloor: 500,
    defaultCeiling: 25000,
    checklistItems: [
      'External job-board and agency contingency fees included',
      'Hiring manager + engineering interview hours quantified cleanly',
      'Employee referral bonuses included in external/internal pool',
      'Segmented separately across technical vs G&A roles',
      '90-day quality-of-hire tracked alongside Cost-per-Hire',
    ],
    templateBody: (org, owner, period) =>
      `# Recruiting Cost Summary — ${org}\nOwner: ${owner} | Period: ${period}\n- SHRM Formula: (External Recruiting Spend + Internal Labor Cost) / Total Hires`,
    fields: [
      numField('ext', 'External Agency / Job Ads ($)', '18000'),
      numField('intl', 'Internal HR + Interview Time ($)', '12000'),
      numField('hires', 'Total Completed Hires', '6', '1'),
    ],
    compute: (i) => {
      const ext = Math.max(0, pNum(i, 'ext', 18000));
      const intl = Math.max(0, pNum(i, 'intl', 12000));
      const hires = Math.max(1, pNum(i, 'hires', 6));
      const cph = (ext + intl) / hires;
      return {
        rows: [
          mkRow('Blended Cost per Hire', fmtCurr(cph), true, 'positive'),
          mkRow('Total Recruiting Spend', fmtCurr(ext + intl)),
          mkRow('External Share of Spend', fmtPctVal((ext / Math.max(1, ext + intl)) * 100, 1)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Time-to-Fill Bottleneck Analyzer'),
    name: 'Time-to-Fill Bottleneck Analyzer',
    sector: 'HR',
    shortDescription: 'Break down hiring pipeline velocity across Sourcing, Interviewing, and Offer Closing stages.',
    usageNote: 'Enter days spent in Sourcing, Interview Loops, and Offer Approval/Acceptance.',
    benchmarkLabel: 'Total Time-to-Fill (Days)',
    defaultFloor: 14,
    defaultCeiling: 60,
    checklistItems: [
      'Requisition approval lag separated from active sourcing days',
      'Interview panel SLAs enforce 48-hour scorecard submission',
      'Compensation band pre-approved before final round',
      'Single longest bottleneck stage assigned improvement owner',
      'Candidate drop-off rate correlated with loop duration',
    ],
    templateBody: (org, owner, period) =>
      `# Hiring Pipeline Velocity — ${org}\nOwner: ${owner} | Period: ${period}\n- Benchmark Target: <= 45 calendar days open-to-accepted`,
    fields: [
      numField('source', 'Sourcing & Screen Stage (Days)', '14'),
      numField('loop', 'Technical & Panel Loops (Days)', '22'),
      numField('offer', 'Offer Approval & Closing (Days)', '8'),
    ],
    compute: (i) => {
      const s = Math.max(0, pNum(i, 'source', 14));
      const l = Math.max(0, pNum(i, 'loop', 22));
      const o = Math.max(0, pNum(i, 'offer', 8));
      const tot = s + l + o;
      const bottleneck = l >= s && l >= o ? 'Interview Panel Loop' : s >= o ? 'Sourcing Pipeline' : 'Offer Approval';
      return {
        rows: [
          mkRow('Total Time-to-Fill', `${fmtDec(tot, 0)} days`, true, tot <= 45 ? 'positive' : 'warning'),
          mkRow('Primary Pipeline Bottleneck', bottleneck, true),
        ],
        warnings: tot > 55 ? ['Hiring cycle exceeds 55 days; risk losing top candidates to faster offers.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Offer Acceptance & Drop-off Rate'),
    name: 'Offer Acceptance & Drop-off Rate',
    sector: 'HR',
    shortDescription: 'Measure formal offer acceptance rate % and ghosting/renege drop-off impact on hiring quotas.',
    usageNote: 'Enter formal offers extended, offers signed/accepted, and pre-start candidate drop-offs.',
    benchmarkLabel: 'Net Start Acceptance %',
    defaultFloor: 75,
    defaultCeiling: 100,
    checklistItems: [
      'Compensation expectations calibrated upfront during screen',
      'Competing counter-offer risks flagged prior to written offer',
      'Executive warm welcome outreach sent after offer issue',
      'Pre-boarding check-ins prevent 30-day notice reneges',
      'Declined offer reasons categorized systematically',
    ],
    templateBody: (org, owner, period) =>
      `# Offer Yield Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- Healthy Target: >= 85% gross acceptance, < 5% post-sign drop-off`,
    fields: [
      numField('issued', 'Formal Written Offers Issued', '20', '1'),
      numField('signed', 'Offers Signed', '17'),
      numField('reneged', 'Pre-Joining Drop-offs / Reneges', '2'),
    ],
    compute: (i) => {
      const iss = Math.max(1, pNum(i, 'issued', 20));
      const sig = Math.min(iss, Math.max(0, pNum(i, 'signed', 17)));
      const ren = Math.min(sig, Math.max(0, pNum(i, 'reneged', 2)));
      const net = sig - ren;
      const netRate = (net / iss) * 100;
      return {
        rows: [
          mkRow('Gross Offer Acceptance %', fmtPctVal((sig / iss) * 100, 1)),
          mkRow('Net Day-One Join Rate %', fmtPctVal(netRate, 1), true, netRate >= 75 ? 'positive' : 'danger'),
          mkRow('Net Joined Hires', `${net} hires`),
        ],
        warnings: netRate < 75 ? ['Net offer-to-start yield trails 75%; audit comp competitiveness and notice engagement.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Hybrid Office Desk Occupancy Ratio'),
    name: 'Hybrid Office Desk Occupancy Ratio',
    sector: 'HR',
    shortDescription: 'Size peak hybrid workspace desk count and real-estate footprint from weekly in-office attendance patterns.',
    usageNote: 'Enter total local headcount, peak weekday attendance %, and hot-desk safety buffer %.',
    benchmarkLabel: 'Recommended Desks Needed',
    defaultFloor: 10,
    defaultCeiling: 5000,
    checklistItems: [
      'Tuesday–Thursday peak attendance spike measured via badge logs',
      'Fixed-seat teams (Ops/Reception) excluded from hot-desk pool',
      '10%–15% buffer accommodates all-hands and visitor peaks',
      'Focus phone booths scaled with open seating ratio',
      'Excess unused desks evaluated for lease downsizing',
    ],
    templateBody: (org, owner, period) =>
      `# Hybrid Space Sizing — ${org}\nOwner: ${owner} | Period: ${period}\n- Desks = ceil(Headcount * PeakAttendance% * (1 + Buffer%))`,
    fields: [
      numField('hc', 'Local Office Headcount', '180'),
      numField('peakPct', 'Peak Day Attendance (Tue–Thu %)', '65'),
      numField('bufPct', 'Peak Safety Buffer (%)', '10'),
    ],
    compute: (i) => {
      const hc = Math.max(0, pNum(i, 'hc', 180));
      const peak = Math.min(100, Math.max(0, pNum(i, 'peakPct', 65))) / 100;
      const buf = Math.max(0, pNum(i, 'bufPct', 10)) / 100;
      const desks = Math.ceil(hc * peak * (1 + buf));
      const ratio = desks > 0 ? hc / desks : 1;
      return {
        rows: [
          mkRow('Recommended Total Desks', `${desks} desks`, true, 'positive'),
          mkRow('Employee-to-Desk Sharing Ratio', `${fmtDec(ratio, 2)} : 1`),
          mkRow('Saved Desks vs 1:1 Floorplan', `${Math.max(0, hc - desks)} desks saved`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'PTO Accrual & Carryover Cap Calc'),
    name: 'PTO Accrual & Carryover Cap Calc',
    sector: 'HR',
    shortDescription: 'Compute earned Paid Time Off hours across pay periods while enforcing maximum annual carryover caps.',
    usageNote: 'Enter annual PTO grant hours, elapsed months, hours already taken, and policy rollover cap.',
    benchmarkLabel: 'Available Net PTO Balance (Hrs)',
    defaultFloor: 0,
    defaultCeiling: 400,
    checklistItems: [
      'Local statutory vacation carryover minimums honored cleanly',
      'Use-it-or-lose-it forfeiture reminders sent 60 days prior',
      'Accrual pauses cleanly during unpaid leave if policy dictates',
      'Unused balance accrued on balance sheet as liability',
      'Employee self-service portal displays real-time cap limit',
    ],
    templateBody: (org, owner, period) =>
      `# PTO Accrual Policy Check — ${org}\nOwner: ${owner} | Period: ${period}\n- Ensures earned accrual respects annual cap ceiling`,
    fields: [
      numField('grant', 'Annual PTO Entitlement (Hours)', '160'),
      numField('months', 'Months Worked in Year', '9'),
      numField('used', 'PTO Hours Taken YTD', '64'),
      numField('cap', 'Maximum Accrual / Carryover Cap (Hrs)', '120'),
    ],
    compute: (i) => {
      const grant = Math.max(0, pNum(i, 'grant', 160));
      const mo = Math.min(12, Math.max(0, pNum(i, 'months', 9)));
      const used = Math.max(0, pNum(i, 'used', 64));
      const cap = Math.max(0, pNum(i, 'cap', 120));
      const accrued = (grant * mo) / 12;
      const rawBal = Math.max(0, accrued - used);
      const cappedBal = Math.min(cap, rawBal);
      const forfeited = Math.max(0, rawBal - cap);
      return {
        rows: [
          mkRow('Accrued PTO YTD', `${fmtDec(accrued, 1)} hrs`),
          mkRow('Net Available PTO Balance', `${fmtDec(cappedBal, 1)} hrs`, true, 'positive'),
          mkRow('Excess Above Rollover Cap', `${fmtDec(forfeited, 1)} hrs`, false, forfeited > 0 ? 'warning' : 'positive'),
        ],
        warnings: forfeited > 0 ? [`Employee exceeds cap by ${fmtDec(forfeited, 1)} hours; schedule PTO before reset.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Training & L&D ROI Estimator'),
    name: 'Training & L&D ROI Estimator',
    sector: 'HR',
    shortDescription: 'Evaluate net return on employee upskilling investments from productivity uplift vs. course + time cost.',
    usageNote: 'Enter cohort headcount, course tuition/seat, training hours, hourly wage, and annual productivity gain ($).',
    benchmarkLabel: 'L&D Net Program ROI %',
    defaultFloor: 50,
    defaultCeiling: 1000,
    checklistItems: [
      'Both direct program fee and participant time-off included',
      'Post-training skill retention measured at 60 & 90 days',
      'Productivity gain validated against real output metrics',
      'Internal peer knowledge-share amplifies training reach',
      'Retention improvement credited cautiously alongside output',
    ],
    templateBody: (org, owner, period) =>
      `# Learning & Development ROI — ${org}\nOwner: ${owner} | Period: ${period}\n- Net ROI % = ((Total Benefit - Total Cost) / Total Cost) * 100`,
    fields: [
      numField('seats', 'Trained Employees', '20', '1'),
      numField('fee', 'Course / Trainer Fee per Person ($)', '600'),
      numField('hrs', 'Training Hours per Employee', '12'),
      numField('wage', 'Employee Hourly Loaded Rate ($)', '55'),
      numField('gain', 'Annual Productivity Gain / Person ($)', '2400'),
    ],
    compute: (i) => {
      const n = Math.max(1, pNum(i, 'seats', 20));
      const fee = Math.max(0, pNum(i, 'fee', 600));
      const hrs = Math.max(0, pNum(i, 'hrs', 12));
      const wage = Math.max(0, pNum(i, 'wage', 55));
      const gain = Math.max(0, pNum(i, 'gain', 2400));
      const totalCost = n * (fee + hrs * wage);
      const totalBenefit = n * gain;
      const roi = totalCost > 0 ? ((totalBenefit - totalCost) / totalCost) * 100 : 0;
      return {
        rows: [
          mkRow('All-In Training Cost', fmtCurr(totalCost)),
          mkRow('Projected Annual Value Gain', fmtCurr(totalBenefit), true),
          mkRow('Net Program ROI %', fmtPctVal(roi, 1), true, roi >= 100 ? 'positive' : 'warning'),
        ],
        warnings: roi < 0 ? ['Training cost exceeds modeled productivity benefit.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Absenteeism Bradford Factor Calc'),
    name: 'Absenteeism Bradford Factor Calc',
    sector: 'HR',
    shortDescription: 'Calculate the S² × D Bradford Factor absenteeism score to distinguish frequent short absences from single illnesses.',
    usageNote: 'Enter total separate absence spells (S) and cumulative absent days (D) over a rolling 52 weeks.',
    benchmarkLabel: 'Bradford Factor Score',
    defaultFloor: 0,
    defaultCeiling: 200,
    checklistItems: [
      'Protected medical / ADA / maternity leave excluded fairly',
      'Rolling 52-week lookback window applied uniformly',
      'Threshold tiers (>=200 amber, >=450 formal review) documented',
      'Supportive return-to-work check-in precedes discipline',
      'Score applied consistently across all departments',
    ],
    templateBody: (org, owner, period) =>
      `# Bradford Attendance Index — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: B = S^2 * D (Spells squared times total days)`,
    fields: [
      numField('spells', 'Separate Unplanned Absence Spells (S)', '4'),
      numField('days', 'Total Absent Days in 52 Weeks (D)', '7'),
    ],
    compute: (i) => {
      const s = Math.max(0, pNum(i, 'spells', 4));
      const d = Math.max(0, pNum(i, 'days', 7));
      const b = s * s * d;
      const tier = b >= 450 ? 'High Concern (>=450)' : b >= 200 ? 'Monitor / Review (>=200)' : 'Normal Range (<200)';
      return {
        rows: [
          mkRow('Bradford Factor (S² × D)', fmtDec(b, 0), true, b < 200 ? 'positive' : b < 450 ? 'warning' : 'danger'),
          mkRow('Attendance Review Tier', tier, true),
        ],
        warnings: b >= 200 ? ['Score crosses 200-point review threshold—conduct supportive wellness check-in.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Diversity & Pay Equity Compa-Ratio'),
    name: 'Diversity & Pay Equity Compa-Ratio',
    sector: 'HR',
    shortDescription: 'Compute salary Compa-Ratio and Range Penetration % relative to job grade Min, Midpoint, and Max.',
    usageNote: 'Enter employee base salary plus salary band Minimum, Market Midpoint, and Maximum.',
    benchmarkLabel: 'Compa-Ratio (%)',
    defaultFloor: 85,
    defaultCeiling: 115,
    checklistItems: [
      'Compensation bands benchmarked annually against market surveys',
      'Tenure and performance adjustments tracked inside band',
      'Outliers below 85% or above 115% flagged in merit cycle',
      'Same-level demographic compa-ratio parity audited cleanly',
      'Promotion eligibility triggered cleanly near 105%+ ratio',
    ],
    templateBody: (org, owner, period) =>
      `# Compensation Band Parity — ${org}\nOwner: ${owner} | Period: ${period}\n- Compa-Ratio = (Actual Salary / Band Midpoint) * 100`,
    fields: [
      numField('salary', 'Employee Base Salary ($)', '108000'),
      numField('min', 'Band Minimum ($)', '90000'),
      numField('mid', 'Band Market Midpoint ($)', '112000', '1'),
      numField('max', 'Band Maximum ($)', '134000'),
    ],
    compute: (i) => {
      const sal = Math.max(0, pNum(i, 'salary', 108000));
      const min = Math.max(0, pNum(i, 'min', 90000));
      const mid = Math.max(1, pNum(i, 'mid', 112000));
      const max = Math.max(min + 1, pNum(i, 'max', 134000));
      const compa = (sal / mid) * 100;
      const pen = ((sal - min) / (max - min)) * 100;
      return {
        rows: [
          mkRow('Salary Compa-Ratio', fmtPctVal(compa, 1), true, compa >= 85 && compa <= 115 ? 'positive' : 'warning'),
          mkRow('Band Range Penetration', fmtPctVal(pen, 1)),
          mkRow('Delta to Band Midpoint', fmtCurr(sal - mid)),
        ],
        warnings: compa < 85 ? ['Compa-ratio sits below 85% minimum equity floor; prioritize market adjustment.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Severance Package Estimator'),
    name: 'Severance Package Estimator',
    sector: 'HR',
    shortDescription: 'Calculate tenure-based severance cash payout, COBRA/benefit bridge cost, and total offboarding budget.',
    usageNote: 'Enter annual base salary, completed tenure years, severance weeks per year, and benefit bridge ($).',
    benchmarkLabel: 'Total Severance Package ($)',
    defaultFloor: 1000,
    defaultCeiling: 500000,
    checklistItems: [
      'WARN Act / statutory notice minimums satisfied cleanly',
      'Minimum base weeks (e.g. 4 weeks) + tenure weeks honored',
      'Release-of-claims consideration period (21/45 days) observed',
      'Accrued unused PTO paid out separately where mandated',
      'Employer payroll taxes budgeted atop gross cash payout',
    ],
    templateBody: (org, owner, period) =>
      `# Severance Schedule Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard Policy: 4 Weeks Base + 2 Weeks per Completed Year`,
    fields: [
      numField('salary', 'Annual Base Salary ($)', '104000'),
      numField('years', 'Completed Tenure Years', '4'),
      numField('wksPerYr', 'Weeks Severance per Year', '2'),
      numField('baseWks', 'Minimum Base Weeks', '4'),
      numField('benefits', 'Health / Outplacement Bridge ($)', '2400'),
    ],
    compute: (i) => {
      const weekly = Math.max(0, pNum(i, 'salary', 104000)) / 52;
      const yrs = Math.max(0, pNum(i, 'years', 4));
      const totalWks = Math.max(0, pNum(i, 'baseWks', 4)) + yrs * Math.max(0, pNum(i, 'wksPerYr', 2));
      const cash = weekly * totalWks;
      const ben = Math.max(0, pNum(i, 'benefits', 2400));
      return {
        rows: [
          mkRow('Total Severance Weeks', `${fmtDec(totalWks, 1)} weeks`),
          mkRow('Gross Severance Cash', fmtCurr(cash), true),
          mkRow('Total Package incl. Benefits', fmtCurr(cash + ben), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('HR', 'Internship Stipend Conversion Calc'),
    name: 'Internship Stipend Conversion Calc',
    sector: 'HR',
    shortDescription: 'Model cost-per-converted-FTE from campus internship cohort size, stipend spend, and full-time conversion %.',
    usageNote: 'Enter intern cohort size, monthly stipend, program months, and expected FTE conversion %.',
    benchmarkLabel: 'Internship Conversion Yield %',
    defaultFloor: 40,
    defaultCeiling: 100,
    checklistItems: [
      'Structured mentor ratios keep intern productivity positive',
      'Return offer criteria shared clearly in Week 1 onboarding',
      'Agency fee savings credited against intern stipend pool',
      '90-day post-conversion retention benchmarked annually',
      'Stipend complies with local minimum wage / labor rules',
    ],
    templateBody: (org, owner, period) =>
      `# Campus Intern Pipeline — ${org}\nOwner: ${owner} | Period: ${period}\n- Measures net recruiting cost per full-time return hire`,
    fields: [
      numField('interns', 'Intern Cohort Size', '10', '1'),
      numField('stipend', 'Monthly Stipend / Intern ($)', '2500'),
      numField('months', 'Program Duration (Months)', '3', '1'),
      numField('convPct', 'FTE Return Offer Conversion (%)', '60'),
    ],
    compute: (i) => {
      const n = Math.max(1, pNum(i, 'interns', 10));
      const st = Math.max(0, pNum(i, 'stipend', 2500));
      const m = Math.max(1, pNum(i, 'months', 3));
      const conv = Math.min(100, Math.max(0, pNum(i, 'convPct', 60))) / 100;
      const totalSpend = n * st * m;
      const ftes = Math.max(1, Math.round(n * conv));
      return {
        rows: [
          mkRow('Total Cohort Stipend Spend', fmtCurr(totalSpend)),
          mkRow('Projected Full-Time Hires', `${ftes} FTEs`, true, 'positive'),
          mkRow('Gross Program Cost / Converted FTE', fmtCurr(totalSpend / ftes), true),
        ],
        warnings: conv < 0.4 ? ['Low (<40%) intern-to-FTE conversion; tighten entry bar and project mentorship.'] : [],
      };
    },
  },

  // ==================== 10. PAYROLL (10) ====================
  {
    id: slugifyTopic('Payroll', 'Semi-Monthly vs Biweekly Paycheck'),
    name: 'Semi-Monthly vs Biweekly Paycheck',
    sector: 'Payroll',
    shortDescription: 'Convert annual gross salary across 24 Semi-Monthly vs. 26 Biweekly pay runs accurately.',
    usageNote: 'Enter annual gross salary and total pre-tax deductions per year to compare paycheck sizes.',
    benchmarkLabel: 'Biweekly Gross Paycheck ($)',
    defaultFloor: 500,
    defaultCeiling: 100000,
    checklistItems: [
      '26 biweekly pay periods vs 24 semi-monthly clarified cleanly',
      'Benefit deductions split cleanly across 24 vs 26 cycles',
      'Two 3-paycheck months budgeted in biweekly cash flow',
      'Overtime FLSA workweek boundaries aligned with biweekly cycles',
      'Year-end 27-pay-period leap years checked on calendar',
    ],
    templateBody: (org, owner, period) =>
      `# Pay Frequency Conversion — ${org}\nOwner: ${owner} | Period: ${period}\n- Semi-Monthly = Annual / 24 | Biweekly = Annual / 26`,
    fields: [
      numField('annual', 'Annual Gross Salary ($)', '96000'),
      numField('dedPct', 'Total Tax + Benefit Withholding (%)', '24'),
    ],
    compute: (i) => {
      const ann = Math.max(0, pNum(i, 'annual', 96000));
      const ded = Math.min(70, Math.max(0, pNum(i, 'dedPct', 24))) / 100;
      const netAnn = ann * (1 - ded);
      return {
        rows: [
          mkRow('Semi-Monthly Gross (24/yr)', fmtCurr(ann / 24)),
          mkRow('Semi-Monthly Net Check', fmtCurr(netAnn / 24), true),
          mkRow('Biweekly Gross (26/yr)', fmtCurr(ann / 26)),
          mkRow('Biweekly Net Check', fmtCurr(netAnn / 26), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Gratuity Eligibility & Payout Calc'),
    name: 'Gratuity Eligibility & Payout Calc',
    sector: 'Payroll',
    shortDescription: 'Compute statutory Indian Payment of Gratuity Act payout using (15 × Last Basic+DA × Years) / 26.',
    usageNote: 'Enter last drawn monthly Basic + DA salary and completed tenure years (5+ years eligibility).',
    benchmarkLabel: 'Statutory Gratuity Payout (₹)',
    defaultFloor: 0,
    defaultCeiling: 2000000,
    checklistItems: [
      'Minimum 4 years 240 days / 5-year service threshold verified',
      'Basic + Dearness Allowance used cleanly as wage base',
      'Tenure > 6 months in final year rounded up to next year',
      '26-day divisor applied strictly per statutory formula',
      'Tax exemption cap (₹20 Lakh) verified at full & final',
    ],
    templateBody: (org, owner, period) =>
      `# Statutory Gratuity Calculation — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: (15 / 26) * Last_Basic_Plus_DA * Completed_Years`,
    fields: [
      numField('basicDa', 'Last Drawn Monthly Basic + DA (₹)', '45000'),
      numField('years', 'Completed Service Years', '7'),
    ],
    compute: (i) => {
      const b = Math.max(0, pNum(i, 'basicDa', 45000));
      const yrs = Math.max(0, Math.round(pNum(i, 'years', 7)));
      const eligible = yrs >= 5;
      const gratuity = (15 * b * yrs) / 26;
      return {
        rows: [
          mkRow('Eligibility Status (5-Yr Rule)', eligible ? 'Eligible' : 'Below 5-Year Minimum', true, eligible ? 'positive' : 'warning'),
          mkRow('Calculated Gratuity Amount', fmtCurr(gratuity, '₹'), true),
          mkRow('Tax-Exempt Ceiling Check', gratuity <= 2000000 ? 'Within ₹20L Exempt Limit' : 'Excess Taxable'),
        ],
        warnings: !eligible ? ['Statutory gratuity generally requires 5 years of continuous service (except death/disablement).'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Bonus Gross-Up Tax Calculator'),
    name: 'Bonus Gross-Up Tax Calculator',
    sector: 'Payroll',
    shortDescription: 'Compute exact gross bonus payout required so an employee receives a clean target net cash amount.',
    usageNote: 'Enter desired net take-home cash bonus and combined withholding tax + FICA %.',
    benchmarkLabel: 'Required Gross Bonus ($)',
    defaultFloor: 100,
    defaultCeiling: 500000,
    checklistItems: [
      'Federal supplemental tax + FICA + state rate summed cleanly',
      'Social Security wage base cap checked for high earners',
      'Gross-up tax offset booked cleanly to payroll tax liability',
      '401(k) / PF auto-deferral rules excluded or factored explicitly',
      'Paystub clearly shows gross-up supplement vs net payout',
    ],
    templateBody: (org, owner, period) =>
      `# Bonus Gross-Up Worksheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Gross = Desired_Net / (1 - TotalTaxRate)`,
    fields: [
      numField('netTarget', 'Target Net Take-Home Bonus ($)', '5000'),
      numField('taxPct', 'Combined Tax Withholding Rate (%)', '32'),
    ],
    compute: (i) => {
      const net = Math.max(0, pNum(i, 'netTarget', 5000));
      const tax = Math.min(75, Math.max(0, pNum(i, 'taxPct', 32))) / 100;
      const gross = net / (1 - tax);
      return {
        rows: [
          mkRow('Required Gross Payroll Bonus', fmtCurr(gross), true, 'positive'),
          mkRow('Taxes Withheld on Paycheck', fmtCurr(gross - net)),
          mkRow('Employee Net Cash Received', fmtCurr(net), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Prorated First-Month Salary Calc'),
    name: 'Prorated First-Month Salary Calc',
    sector: 'Payroll',
    shortDescription: 'Calculate mid-month joining first paycheck using exact calendar days or working-day proration.',
    usageNote: 'Enter monthly gross salary, total days in joining month, and active payable days from start date.',
    benchmarkLabel: 'Prorated Gross Pay ($)',
    defaultFloor: 0,
    defaultCeiling: 100000,
    checklistItems: [
      'Calendar-day vs working-day proration rule matches handbook',
      'Exact joining date confirmed by onboarding check-in',
      'Fixed monthly allowances prorated consistently with Basic',
      'Statutory PT / PF minimum thresholds checked for partial pay',
      'Joining bonus scheduled separately if applicable',
    ],
    templateBody: (org, owner, period) =>
      `# First-Month Salary Proration — ${org}\nOwner: ${owner} | Period: ${period}\n- Prorated Pay = Monthly Gross * (Payable Days / Days in Month)`,
    fields: [
      numField('monthly', 'Monthly Gross Salary ($)', '6500'),
      numField('monthDays', 'Days in Joining Month', '30', '1'),
      numField('workedDays', 'Payable Days From Start Date', '19'),
    ],
    compute: (i) => {
      const m = Math.max(0, pNum(i, 'monthly', 6500));
      const tot = Math.max(1, pNum(i, 'monthDays', 30));
      const w = Math.min(tot, Math.max(0, pNum(i, 'workedDays', 19)));
      const pay = (m * w) / tot;
      return {
        rows: [
          mkRow('Prorated First-Month Gross', fmtCurr(pay), true, 'positive'),
          mkRow('Daily Rate Applied', fmtCurr(m / tot)),
          mkRow('Payable Share of Month', fmtPctVal((w / tot) * 100, 1)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Payroll Funding Cash Reserve Check'),
    name: 'Payroll Funding Cash Reserve Check',
    sector: 'Payroll',
    shortDescription: 'Compute total bank cash sweep required per pay run including gross wages plus employer taxes and benefits.',
    usageNote: 'Enter gross employee payroll run, employer payroll tax burden %, and flat employer benefit contributions.',
    benchmarkLabel: 'Total Cash Sweep Required ($)',
    defaultFloor: 1000,
    defaultCeiling: 10000000,
    checklistItems: [
      'Employer FICA/FUTA/SUTA/PF burden added atop gross wages',
      'ACH settlement clearing lead time (2–3 banking days) met',
      'Commission and reimbursement run included in sweep',
      'Dedicated payroll bank balance verified above sweep + 10%',
      'Reconciled cleanly against payroll register journal entry',
    ],
    templateBody: (org, owner, period) =>
      `# Payroll Cash Sweep Approval — ${org}\nOwner: ${owner} | Period: ${period}\n- Total Funding = Gross Wages + Employer Taxes + Benefit Contributions`,
    fields: [
      numField('gross', 'Gross Employee Wages ($)', '85000'),
      numField('erTaxPct', 'Employer Tax Burden (%)', '9.5'),
      numField('benefits', 'Employer Benefits / Match ($)', '6500'),
    ],
    compute: (i) => {
      const g = Math.max(0, pNum(i, 'gross', 85000));
      const erTax = g * (Math.max(0, pNum(i, 'erTaxPct', 9.5)) / 100);
      const ben = Math.max(0, pNum(i, 'benefits', 6500));
      const total = g + erTax + ben;
      return {
        rows: [
          mkRow('Employer Payroll Taxes', fmtCurr(erTax)),
          mkRow('Total Bank Cash Sweep Needed', fmtCurr(total), true, 'positive'),
          mkRow('Fully-Loaded Multiplier', g > 0 ? `${fmtDec(total / g, 3)}x` : '1.000x'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Shift Differential Pay Calculator'),
    name: 'Shift Differential Pay Calculator',
    sector: 'Payroll',
    shortDescription: 'Calculate total shift pay combining regular hours, night/weekend differential %, and overtime.',
    usageNote: 'Enter base hourly rate, regular night/weekend shift hours, differential premium %, and OT hours.',
    benchmarkLabel: 'Effective Blended Rate ($/hr)',
    defaultFloor: 10,
    defaultCeiling: 300,
    checklistItems: [
      'Shift differential hours verified via timeclock punch logs',
      'FLSA overtime 1.5x computed on regular rate incl. differential',
      'Night vs weekend tier percentages match shift policy',
      'Unpaid meal breaks deducted accurately from shift length',
      'Payroll code mapped cleanly on employee paystub',
    ],
    templateBody: (org, owner, period) =>
      `# Shift Differential Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Includes differential premium inside FLSA 1.5x overtime base`,
    fields: [
      numField('baseRate', 'Base Hourly Wage ($)', '24'),
      numField('hours', 'Eligible Shift Hours', '40'),
      numField('diffPct', 'Night / Weekend Premium (%)', '15'),
      numField('otHours', 'Overtime Hours (1.5x)', '6'),
    ],
    compute: (i) => {
      const base = Math.max(0, pNum(i, 'baseRate', 24));
      const hrs = Math.max(0, pNum(i, 'hours', 40));
      const diff = Math.max(0, pNum(i, 'diffPct', 15)) / 100;
      const ot = Math.max(0, pNum(i, 'otHours', 6));
      const shiftRate = base * (1 + diff);
      const regPay = hrs * shiftRate;
      const otPay = ot * shiftRate * 1.5;
      const total = regPay + otPay;
      return {
        rows: [
          mkRow('Adjusted Shift Hourly Rate', fmtCurr(shiftRate)),
          mkRow('Overtime Pay (1.5x Blended)', fmtCurr(otPay)),
          mkRow('Total Gross Shift Earnings', fmtCurr(total), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Expense Reimbursement Tax Split'),
    name: 'Expense Reimbursement Tax Split',
    sector: 'Payroll',
    shortDescription: 'Separate non-taxable receipt-backed accountable reimbursements from taxable flat stipends.',
    usageNote: 'Enter total allowance paid, receipt-substantiated business expenses, and marginal tax rate %.',
    benchmarkLabel: 'Tax-Free Accountable Share %',
    defaultFloor: 50,
    defaultCeiling: 100,
    checklistItems: [
      'Valid itemized receipts uploaded within 60-day window',
      'Business purpose documented clearly per IRS accountable rules',
      'Unreceipted excess treated cleanly as taxable W-2 wages',
      'Mileage reimbursed strictly at/below statutory IRS rate',
      'Non-taxable payouts coded separately from taxable wages',
    ],
    templateBody: (org, owner, period) =>
      `# Accountable Plan Expense Split — ${org}\nOwner: ${owner} | Period: ${period}\n- Receipt-backed expenses remain tax-free; unsubstantiated stipends are taxed`,
    fields: [
      numField('stipend', 'Total Stipend / Allowance ($)', '800'),
      numField('receipts', 'Verified Business Receipts ($)', '550'),
      numField('taxPct', 'Employee Marginal Tax Rate (%)', '25'),
    ],
    compute: (i) => {
      const total = Math.max(0, pNum(i, 'stipend', 800));
      const rec = Math.min(total, Math.max(0, pNum(i, 'receipts', 550)));
      const taxable = total - rec;
      const tax = taxable * (Math.max(0, pNum(i, 'taxPct', 25)) / 100);
      return {
        rows: [
          mkRow('Non-Taxable Reimbursement', fmtCurr(rec), true, 'positive'),
          mkRow('Taxable Unsubstantiated Stipend', fmtCurr(taxable), false, taxable > 0 ? 'warning' : 'positive'),
          mkRow('Net Cash After Withholding', fmtCurr(total - tax), true),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Leave Without Pay (LWP) Deduction'),
    name: 'Leave Without Pay (LWP) Deduction',
    sector: 'Payroll',
    shortDescription: 'Calculate exact unpaid absence salary deduction for monthly salaried payroll runs.',
    usageNote: 'Enter monthly gross salary, pay period day divisor (26/30/31), and approved unpaid leave days.',
    benchmarkLabel: 'Net Adjusted Gross Pay ($)',
    defaultFloor: 0,
    defaultCeiling: 200000,
    checklistItems: [
      'Earned PTO balance verified exhausted prior to LWP',
      'Divisor matches employment contract / state wage law',
      'Unpaid absence dates signed off by reporting manager',
      'Statutory social security/PF pro-rated accurately',
      'Paystub clearly itemizes LWP days and deducted figure',
    ],
    templateBody: (org, owner, period) =>
      `# Unpaid Leave (LWP) Deduction — ${org}\nOwner: ${owner} | Period: ${period}\n- Deduction = (MonthlyGross / MonthDivisor) * UnpaidDays`,
    fields: [
      numField('salary', 'Monthly Gross Salary ($)', '5400'),
      numField('divisor', 'Month Day Divisor (30 / 26 / 22)', '30', '1'),
      numField('lwpDays', 'Unpaid Leave Days (LWP)', '3'),
    ],
    compute: (i) => {
      const sal = Math.max(0, pNum(i, 'salary', 5400));
      const div = Math.max(1, pNum(i, 'divisor', 30));
      const days = Math.min(div, Math.max(0, pNum(i, 'lwpDays', 3)));
      const ded = (sal / div) * days;
      return {
        rows: [
          mkRow('Per-Day Deduction Rate', fmtCurr(sal / div)),
          mkRow('Total LWP Deduction', fmtCurr(ded), false, 'warning'),
          mkRow('Adjusted Gross Pay', fmtCurr(sal - ded), true, 'positive'),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'Remote Multi-State Nexus Cost Check'),
    name: 'Remote Multi-State Nexus Cost Check',
    sector: 'Payroll',
    shortDescription: 'Estimate annual state registration, payroll filing, and SUTA compliance overhead for remote hires.',
    usageNote: 'Enter remote employee count in new state, base salary, SUTA rate %, and annual compliance filing cost.',
    benchmarkLabel: 'Total Incremental State Burden ($)',
    defaultFloor: 100,
    defaultCeiling: 100000,
    checklistItems: [
      'State withholding & unemployment tax IDs registered prior to start',
      'Workers compensation policy extended to remote state',
      'Local city/county occupational taxes checked for zip code',
      'State-specific paid sick leave & break rules added to handbook',
      'Corporate income/franchise tax nexus reviewed with CPA',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-State Remote Compliance — ${org}\nOwner: ${owner} | Period: ${period}\n- Captures SUTA + Payroll Seat + Registered Agent compliance fees`,
    fields: [
      numField('hc', 'Employees in Remote State', '2', '1'),
      numField('wageBase', 'State SUTA Taxable Wage Cap ($)', '14000'),
      numField('sutaPct', 'New-Employer SUTA Rate (%)', '3.4'),
      numField('adminCost', 'Annual Filing + Agent + WC Fee ($)', '1800'),
    ],
    compute: (i) => {
      const hc = Math.max(1, pNum(i, 'hc', 2));
      const base = Math.max(0, pNum(i, 'wageBase', 14000));
      const suta = Math.max(0, pNum(i, 'sutaPct', 3.4)) / 100;
      const admin = Math.max(0, pNum(i, 'adminCost', 1800));
      const sutaCost = hc * base * suta;
      const tot = sutaCost + admin;
      return {
        rows: [
          mkRow('Annual SUTA Tax Estimate', fmtCurr(sutaCost)),
          mkRow('Admin & Registration Overhead', fmtCurr(admin)),
          mkRow('Total Incremental State Cost', fmtCurr(tot), true, 'positive'),
          mkRow('Incremental Cost / Remote FTE', fmtCurr(tot / hc)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Payroll', 'ESOP Vesting Schedule Shares Helper'),
    name: 'ESOP Vesting Schedule Shares Helper',
    sector: 'Payroll',
    shortDescription: 'Compute vested vs. unvested equity option shares across standard 4-year / 1-year cliff schedules.',
    usageNote: 'Enter total granted options, total vesting months (48), cliff months (12), and completed months.',
    benchmarkLabel: 'Vested Equity Percentage (%)',
    defaultFloor: 0,
    defaultCeiling: 100,
    checklistItems: [
      'Board option grant date & 409A strike price signed cleanly',
      '83(b) election filed within 30 days if early-exercised',
      '1-year cliff status verified strictly on anniversary date',
      'Post-termination exercise window (90 days vs extended) noted',
      'Cap table ledger synced with monthly vested share counts',
    ],
    templateBody: (org, owner, period) =>
      `# Equity Vesting Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard 4-Year Monthly Vesting with 12-Month (25%) Cliff`,
    fields: [
      numField('shares', 'Total Granted Option Shares', '24000'),
      numField('totalMo', 'Total Vesting Term (Months)', '48', '1'),
      numField('cliffMo', 'Cliff Period (Months)', '12'),
      numField('elapsedMo', 'Completed Service Months', '18'),
    ],
    compute: (i) => {
      const sh = Math.max(0, pNum(i, 'shares', 24000));
      const tot = Math.max(1, pNum(i, 'totalMo', 48));
      const cliff = Math.max(0, pNum(i, 'cliffMo', 12));
      const el = Math.min(tot, Math.max(0, pNum(i, 'elapsedMo', 18)));
      const vested = el < cliff ? 0 : Math.floor((sh * el) / tot);
      const pct = sh > 0 ? (vested / sh) * 100 : 0;
      return {
        rows: [
          mkRow('Cliff Status', el >= cliff ? 'Cliff Met' : `Pre-Cliff (${cliff - el} mo left)`, true, el >= cliff ? 'positive' : 'warning'),
          mkRow('Vested Options', `${fmtDec(vested, 0)} shares (${fmtPctVal(pct, 1)})`, true),
          mkRow('Remaining Unvested Shares', `${fmtDec(sh - vested, 0)} shares`),
        ],
        warnings: el < cliff ? ['Zero shares vested prior to completing the initial cliff period.'] : [],
      };
    },
  },
];
