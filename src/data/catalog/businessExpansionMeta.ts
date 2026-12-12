import type { BusinessSector } from '@/src/utils/businessMath';

/**
 * Pure metadata tuples for all 200 core expansion tools across 20 business sectors.
 * Zero computation closures live here so the eager tool catalog bundle stays lean;
 * runtime formulas and workflow modes resolve lazily inside `@/src/utils/businessMath`.
 */
export const BUSINESS_EXPANSION_TOPICS: ReadonlyArray<
  readonly [sector: BusinessSector, name: string, shortDescription: string]
> = [
  // 1. Accounting (10)
  ['Accounting', 'MACRS Tax Depreciation Lookup', 'Compare IRS MACRS class recovery schedules across 3, 5, 7, and 15-year properties.'],
  ['Accounting', 'FIFO vs LIFO Inventory Valuation', 'Compare Cost of Goods Sold and ending inventory value between FIFO and LIFO layers.'],
  ['Accounting', 'Accrued Revenue Proration', 'Prorate multi-month contract revenue accurately across active billing days per ASC 606.'],
  ['Accounting', 'Prepaid Expense Amortization', 'Generate monthly prepaid insurance or annual SaaS license expense amortization tables.'],
  ['Accounting', 'Bad Debt Allowance Estimator', 'Estimate aging-bucket Allowance for Doubtful Accounts reserves against total AR.'],
  ['Accounting', 'General Ledger Trial Balance Check', 'Verify debit versus credit column balance totals and spot ledger out-of-balance deltas.'],
  ['Accounting', 'Fixed vs Variable Cost Mix', 'Compute operating leverage multiplier and contribution ratio across fixed/variable costs.'],
  ['Accounting', 'Quick Ratio & Cash Acid Test', 'Measure cash plus liquid receivables coverage excluding slower-turning stock inventory.'],
  ['Accounting', 'Retained Earnings Rollforward', 'Reconcile opening equity, net profit, and shareholder dividends to ending retained earnings.'],
  ['Accounting', 'Lease Right-of-Use PV Estimator', 'Estimate ASC 842 operating lease Right-of-Use present value liability cleanly.'],

  // 2. Finance (10)
  ['Finance', 'Weighted Average Cost of Capital (WACC)', 'Compute blended cost of equity and after-tax debt hurdle rate for capital budgeting.'],
  ['Finance', 'Debt Service Coverage Ratio (DSCR)', 'Evaluate commercial loan coverage margin from Net Operating Income and debt payments.'],
  ['Finance', 'Monte Carlo Runway Sensitivity', 'Stress-test startup cash runway months across optimistic and downside burn variance.'],
  ['Finance', 'Convertible Note & SAFE Dilution', 'Simulate post-money valuation cap, discount rate conversion price, and equity dilution %.'],
  ['Finance', 'Treasury Yield vs T-Bill After-Tax', 'Compare taxable corporate bond yields cleanly against sovereign Treasury net yields.'],
  ['Finance', 'EBITDA Multiple Enterprise Value', 'Estimate Enterprise Value and equity share value from normalized EBITDA and net debt.'],
  ['Finance', 'Free Cash Flow (FCF) Bridge', 'Derive unlevered free cash flow cleanly from EBIT, taxes, D&A, CapEx, and working capital.'],
  ['Finance', 'FX Forward Hedging Break-Even', 'Evaluate currency forward hedge premium against spot FX rate swings on receivables.'],
  ['Finance', 'Rule of 40 SaaS Scorer', 'Combine YoY ARR revenue growth % and free cash flow margin % into Rule of 40 score.'],
  ['Finance', 'Bond Yield to Maturity (YTM)', 'Approximate fixed-income coupon bond annual Yield to Maturity against par face value.'],

  // 3. GST (10)
  ['GST', 'Reverse Charge Mechanism (RCM) GST', 'Compute self-assessed RCM output GST payable and eligible input tax credit claims.'],
  ['GST', 'Composition Scheme Turnover Tax', 'Calculate quarterly 1%, 5%, or 6% GST Composition Scheme liability across taxable sales.'],
  ['GST', 'E-Way Bill Distance Validity Helper', 'Estimate statutory E-Way Bill cargo transit validity days strictly by dispatch distance km.'],
  ['GST', 'HSN / SAC Slab Verification Guide', 'Calculate multi-slab HSN goods and SAC service GST breakdown across CGST/SGST or IGST.'],
  ['GST', 'GSTR-2B ITC Mismatch Reconciliation', 'Flag vendor invoice ITC tax mismatches against GSTR-2B before filing monthly returns.'],
  ['GST', 'TCS E-Commerce Operator Deduction', 'Compute 0.5% / 1% e-commerce TCS deduction on net taxable marketplace supplies.'],
  ['GST', 'GST Late Fee & Interest Calculator', 'Estimate 18% annual late interest plus statutory daily return late fee accruals.'],
  ['GST', 'Export LUT Zero-Rated Refund Calc', 'Model accumulated Input Tax Credit refund eligibility on zero-rated LUT export sales.'],
  ['GST', 'Credit Note Taxable Value Adjuster', 'Recalculate taxable value and GST output reversal on customer sales-return credit notes.'],
  ['GST', 'Import IGST & Basic Customs Duty', 'Compute landed import customs duty stack including BCD, SWS surcharge, and IGST.'],

  // 4. Invoicing (10)
  ['Invoicing', 'Retainer Proration Invoice Helper', 'Prorate mid-month client retainers accurately across active billing cycle calendar days.'],
  ['Invoicing', 'Milestone Billing Schedule Splitter', 'Split fixed-bid agency contracts cleanly into percentage milestone invoice tranches.'],
  ['Invoicing', 'Early-Payment Discount (2/10 Net 30)', 'Evaluate annualized implicit return of capturing 2/10 Net-30 early invoice discounts.'],
  ['Invoicing', 'Withholding TDS Net Receivable Calc', 'Compute exact net cash bank receivable after statutory TDS withholding deductions.'],
  ['Invoicing', 'Multi-Currency FX Invoice Buffer', 'Protect international USD/EUR contractor invoices cleanly with FX spread buffers.'],
  ['Invoicing', 'Recurring Subscription Proration Credit', 'Compute mid-cycle plan upgrade or seat expansion pro-rata billing adjustment cleanly.'],
  ['Invoicing', 'Billable Utilization Rate Tracker', 'Measure billable versus non-billable agency capacity and effective hourly realization.'],
  ['Invoicing', 'SOW Change Order Budget Delta', 'Calculate revised project contract value and gross margin impact after scope additions.'],
  ['Invoicing', 'Purchase Order 3-Way Match Helper', 'Verify PO quantity, goods receipt count, and vendor invoice totals within tolerance.'],
  ['Invoicing', 'Annual Contract TCV vs ACV Converter', 'Normalize multi-year SaaS Total Contract Value bookings cleanly into annual ACV.'],

  // 5. Sales (10)
  ['Sales', 'Ramp-Adjusted Quota Capacity Model', 'Project quarterly bookings capacity accounting for new AE ramp-up productivity months.'],
  ['Sales', 'Accelerator Commission Tier Calculator', 'Compute tiered AE commission payouts and accelerators above 100% quota attainment.'],
  ['Sales', 'Win-Rate & Sales Cycle Velocity', 'Calculate pipeline revenue velocity per working day from opps, ACV, win rate, and cycle.'],
  ['Sales', 'SDR Dial-to-Meeting Funnel Planner', 'Reverse-engineer daily outbound calls and emails required to hit monthly pipeline targets.'],
  ['Sales', 'Multi-Year Deal Ramp Discount Audit', 'Check blended ACV margin across stepped Year 1–3 SaaS discount ramps cleanly.'],
  ['Sales', 'MEDDPICC Deal Qualification Scorer', 'Score enterprise deal win readiness across all eight MEDDPICC qualification criteria.'],
  ['Sales', 'Territory Account Tier Capacity', 'Balance named Tier-1/Tier-2 account loads fairly across regional AE territories.'],
  ['Sales', 'POC / Pilot Conversion Cost ROI', 'Compare custom solutions-engineering pilot hours directly against expected deal ACV.'],
  ['Sales', 'Churn-Adjusted Net Bookings Tracker', 'Calculate net new ARR momentum subtracting in-period customer contractions and churn.'],
  ['Sales', 'Channel Partner Margin Split Calc', 'Model distributor, reseller tier margin cuts, and net vendor realization per sale.'],

  // 6. CRM (10)
  ['CRM', 'Cohort Retention Curve Decay Estimator', 'Project Month-1 through Month-24 recurring customer revenue retention decay curves.'],
  ['CRM', 'CSM Account Load Capacity Sizer', 'Balance recurring ARR book-of-business and active accounts fairly across CSM tiers.'],
  ['CRM', 'NPS Score & Margin Promoter Calc', 'Compute Net Promoter Score directly from Promoter, Passive, and Detractor respondent counts.'],
  ['CRM', 'Lead Scoring Threshold Calibrator', 'Combine firmographic fit and behavioral intent points cleanly for MQL sales routing.'],
  ['CRM', 'Support Ticket SLA Breach Cost', 'Quantify enterprise SLA response breach credits and overtime triage hours cleanly.'],
  ['CRM', 'Seat Expansion Elasticity Estimator', 'Model net account ARR expansion uplift from license seat growth across customer cohorts.'],
  ['CRM', 'Duplicate Contact Merge Hygiene Calc', 'Estimate CRM marketing tier savings from deduplicating redundant contact database records.'],
  ['CRM', 'Time-to-Value Onboarding Tracker', 'Measure customer onboarding Time-to-Value lag versus target renewal protection thresholds.'],
  ['CRM', 'Customer Health Index Composite', 'Combine product usage depth, open support escalations, and NPS into health risk bands.'],
  ['CRM', 'Renewal Uplift vs CPI Cap Simulator', 'Model multi-year SaaS contract renewal uplift scenarios bounded by CPI inflation caps.'],

  // 7. Marketing (10)
  ['Marketing', 'MER (Marketing Efficiency Ratio)', 'Calculate blended store revenue divided by total paid advertising spend across channels.'],
  ['Marketing', 'A/B Test Statistical Significance Calc', 'Evaluate conversion lift statistical z-score significance and confidence across variants.'],
  ['Marketing', 'CPM / CPC / CPA Rate Bridge', 'Translate ad impression CPM, link CTR %, and landing CVR % into true acquisition CPA.'],
  ['Marketing', 'Email List Deliverability Decay Est', 'Project active subscriber engagement decay and bounce hygiene savings per send list.'],
  ['Marketing', 'Influencer Sponsorship Cost per Click', 'Benchmark flat creator sponsorship retainers against verified clicks and break-even CVR.'],
  ['Marketing', 'Podcast & Newsletter CPM Pricer', 'Calculate sponsor flat insertion pricing and blended CPA across subscriber impression tiers.'],
  ['Marketing', 'Attribution Decay Weighting Model', 'Compare First-Touch, Linear, and Time-Decay revenue credit across multi-touch paths.'],
  ['Marketing', 'Event / Trade Show Pipeline ROI', 'Evaluate booth sponsorship, travel, and swag spend against qualified event SQL pipeline.'],
  ['Marketing', 'Affiliate Program Margin Impact', 'Model recurring versus first-order affiliate payouts against net product gross profit.'],
  ['Marketing', 'Share of Voice Budget Allocator', 'Compare brand paid Share of Voice against market Share of Market growth headroom.'],

  // 8. SEO (10)
  ['SEO', 'Keyword Difficulty vs Traffic ROI', 'Estimate organic traffic clicks and PPC equivalent value from search volume and rank CTR.'],
  ['SEO', 'Crawl Budget Log Efficiency Helper', 'Measure static content versus parameterized URL crawl waste ratio in server access logs.'],
  ['SEO', 'BreadcrumbList Schema Generator', 'Build valid Schema.org BreadcrumbList JSON-LD hierarchy markup cleanly for static pages.'],
  ['SEO', 'Hreflang Tag Matrix Validator', 'Generate valid bi-directional hreflang link alternate tags including x-default targets.'],
  ['SEO', 'Internal Link Equity Flow Estimator', 'Model internal PageRank transfer efficiency across hub-and-spoke site click depths.'],
  ['SEO', 'Core Web Vitals LCP Budget Check', 'Estimate critical HTML, font, and hero image transfer ms against the 2.5s LCP threshold.'],
  ['SEO', 'Canonical Redirect Hop Checker', 'Audit multi-step redirect chains and model crawl latency saved via single-hop 301s.'],
  ['SEO', 'Content Refresh Traffic Decay Calc', 'Identify aging SEO articles suffering steep YoY organic click decay needing updates.'],
  ['SEO', 'LocalBusiness JSON-LD Builder', 'Generate valid Schema.org LocalBusiness NAP and opening hours structured markup.'],
  ['SEO', 'Robots Disallow Path Simulator', 'Test wildcard robots.txt User-Agent and longest-match Allow/Disallow precedence rules.'],

  // 9. HR (10)
  ['HR', 'Cost-per-Hire Recruitment Breakdown', 'Aggregate external agency fees, job boards, and interviewer time into Cost-per-Hire.'],
  ['HR', 'Time-to-Fill Bottleneck Analyzer', 'Measure hiring requisition aging across sourcing, screening, onsite, and offer stages.'],
  ['HR', 'Offer Acceptance & Drop-off Rate', 'Track candidate offer acceptance yield, ghosting leakage, and recruiting capacity impact.'],
  ['HR', 'Hybrid Office Desk Occupancy Ratio', 'Right-size office desk seats cleanly under hybrid in-office attendance policies.'],
  ['HR', 'PTO Accrual & Carryover Cap Calc', 'Compute monthly earned PTO vacation hours and year-end forfeited balance under caps.'],
  ['HR', 'Training & L&D ROI Estimator', 'Evaluate measurable employee productivity value lifted versus L&D workshop tuition cost.'],
  ['HR', 'Absenteeism Bradford Factor Calc', 'Compute standard S² × D Bradford absenteeism disruption score across absence spells.'],
  ['HR', 'Diversity & Pay Equity Compa-Ratio', 'Calculate employee salary relative to compensation grade midpoint compa-ratio cleanly.'],
  ['HR', 'Severance Package Estimator', 'Compute tenure-indexed severance payout weeks, COBRA bridge, and accrued PTO cashout.'],
  ['HR', 'Internship Stipend Conversion Calc', 'Model intern-to-full-time conversion efficiency against cold external agency hiring fees.'],

  // 10. Payroll (10)
  ['Payroll', 'Semi-Monthly vs Biweekly Paycheck', 'Convert annual gross compensation accurately across 24 semi-monthly vs 26 biweekly runs.'],
  ['Payroll', 'Gratuity Eligibility & Payout Calc', 'Estimate statutory service gratuity entitlement from tenure years and last basic wage.'],
  ['Payroll', 'Bonus Gross-Up Tax Calculator', 'Determine exact gross employer bonus payout needed so staff net a flat target cash sum.'],
  ['Payroll', 'Prorated First-Month Salary Calc', 'Compute fair mid-month joining salary proration using calendar vs business workdays.'],
  ['Payroll', 'Payroll Funding Cash Reserve Check', 'Include employer FICA, PF, and benefit matching inside total biweekly cash sweeps.'],
  ['Payroll', 'Shift Differential Pay Calculator', 'Calculate night, weekend, and overtime percentage hourly premiums accurately.'],
  ['Payroll', 'Expense Reimbursement Tax Split', 'Separate non-taxable accountable business expenses cleanly from taxable flat stipends.'],
  ['Payroll', 'Leave Without Pay (LWP) Deduction', 'Compute exact daily unpaid leave salary deduction across standard month day divisors.'],
  ['Payroll', 'Remote Multi-State Nexus Cost Check', 'Estimate employer SUI, registration, and statutory compliance cost across remote states.'],
  ['Payroll', 'ESOP Vesting Schedule Shares Helper', 'Project 4-year stock option cliff and monthly vested equity shares accurately.'],

  // 11. E-commerce (10)
  ['E-commerce', 'COD vs Prepaid RTO Margin Impact', 'Quantify Cash-on-Delivery return-to-origin (RTO) losses versus prepaid checkout discounts.'],
  ['E-commerce', 'Subscription Churn & Box LTV Model', 'Project recurring D2C replenishment box lifetime value, active cycles, and CAC payback.'],
  ['E-commerce', 'Packaging Dimensional Box Optimizer', 'Calculate carrier dimensional weight (DIM) vs actual weight to dodge extra pound fees.'],
  ['E-commerce', 'Influencer Discount Code Margin Check', 'Test customer promo code + affiliate payout stacking cleanly against SKU gross margin.'],
  ['E-commerce', 'Multi-Warehouse Split Ship Cost', 'Evaluate cost overhead of splitting multi-SKU baskets across regional warehouses.'],
  ['E-commerce', 'Chargeback Ratio Risk Monitor', 'Check monthly card dispute ratios cleanly against Visa 0.9% and Mastercard 1.0% caps.'],
  ['E-commerce', 'Black Friday Tiered Cart Margin', 'Validate spend-and-save BFCM promos stay cleanly above contribution margin floor.'],
  ['E-commerce', 'Landed Import Unit Cost Breakdown', 'Aggregate FOB unit cost, ocean freight, customs duty %, broker, and 3PL receiving cost.'],
  ['E-commerce', 'Gift With Purchase Breakeven Calc', 'Calculate minimum qualifying cart value needed to fund complimentary GWP items profitably.'],
  ['E-commerce', 'SKU ABC-XYZ Pareto Classifier', 'Classify catalog SKUs into ABC 80/15/5 revenue tiers and XYZ demand-volatility bands.'],

  // 12. Inventory (10)
  ['Inventory', 'GMROI (Gross Margin ROI on Stock)', 'Evaluate annual gross margin dollars generated per dollar invested in average stock.'],
  ['Inventory', 'Dead Stock Carrying Cost Calculator', 'Compute monthly warehouse storage, insurance, and capital carrying drain on slow SKUs.'],
  ['Inventory', 'MOQ (Minimum Order Quantity) Months', 'Check how many forward months of demand a vendor Minimum Order Quantity locks up.'],
  ['Inventory', 'FIFO Shelf-Life Expiry Risk Calc', 'Estimate perishable batch expiry write-off risk from FIFO stock vs daily run rate.'],
  ['Inventory', 'Warehouse Pick-Path Productivity', 'Benchmark lines picked per labor hour, pick labor unit cost, and walk overhead share.'],
  ['Inventory', 'Cycle Count Accuracy Tolerance', 'Calculate Inventory Record Accuracy (IRA%) and absolute vs net variance dollars cleanly.'],
  ['Inventory', 'Vendor Lead-Time Reliability Index', 'Measure supplier On-Time In-Full (OTIF%) delivery score and safety stock buffer days.'],
  ['Inventory', 'Seasonality Index Forecast Adjuster', 'Apply historical monthly seasonal multipliers and YoY trend growth to baseline demand.'],
  ['Inventory', 'Kitting & BOM Component Shortage', 'Find maximum buildable bundle kits cleanly across multi-component BOM stock constraints.'],
  ['Inventory', 'Stockout Lost Margin Estimator', 'Estimate contribution gross profit lost during SKU out-of-stock backorder windows.'],

  // 13. Real Estate (10)
  ['Real Estate', 'Cash-on-Cash Leveraged Return', 'Calculate annual pre-tax Cash-on-Cash yield on down payment and closing rehab cash.'],
  ['Real Estate', 'Gross Rent Multiplier (GRM) Screen', 'Screen residential and multifamily deals fast using asking price over annual rent.'],
  ['Real Estate', 'Commercial NNN CAM Pass-Through Calc', 'Prorate Triple-Net Common Area Maintenance, tax, and insurance by tenant sq ft.'],
  ['Real Estate', 'Rent vs Buy 5-Year Net Worth Bridge', 'Compare 5-year home ownership equity buildup against renting and investing capital.'],
  ['Real Estate', 'Stamp Duty & Registration Fee Est', 'Model buyer transfer stamp duty %, deed registration fees, and legal closing costs.'],
  ['Real Estate', 'Tenant Improvement Payback Calc', 'Evaluate commercial landlord TI allowance + brokerage commission payback months cleanly.'],
  ['Real Estate', 'Escalating Lease Effective Rent', 'Compute ASC 842 straight-line effective rent across annual step bumps and free months.'],
  ['Real Estate', 'Airbnb Short-Term Break-Even Occ %', 'Find minimum monthly STR occupancy nights needed to cover mortgage, utilities, and fees.'],
  ['Real Estate', 'FSI / FAR Buildable Floor Area', 'Compute max permitted built-up floor area, ground footprint, and net saleable sq ft.'],
  ['Real Estate', 'Home Renovation ROI & Equity Est', 'Model fix-and-flip rehab budget against After-Repair Value spread and 70% Rule ceiling.'],

  // 14. Project Management (10)
  ['Project Management', 'Earned Value Management (CPI & SPI)', 'Calculate Cost & Schedule Performance Index (CPI & SPI) cleanly from PV, EV, and AC.'],
  ['Project Management', 'Critical Path Slack / Float Checker', 'Calculate task Total Float to isolate zero-slack dependencies governing finish dates.'],
  ['Project Management', 'Brooks Law Communication Channels', 'Calculate n(n-1)/2 human coordination paths and sync overhead as headcount grows.'],
  ['Project Management', 'WSJF Priority Backlog Scorer', 'Rank SAFe backlog epics transparently via Weighted Shortest Job First (CoD / Size).'],
  ['Project Management', 'Bug Triage SLA Capacity Reserve', 'Allocate sprint story-point capacity reserve cleanly for support bugs and tech debt.'],
  ['Project Management', 'Estimate at Completion (EAC) Predictor', 'Forecast final project budget at completion (EAC) and recovery TCPI from burn rate.'],
  ['Project Management', 'RICE Feature Prioritization Scorer', 'Score product roadmap initiatives objectively using Reach, Impact, Confidence, and Effort.'],
  ['Project Management', 'Meeting Cost & Focus Time Calculator', 'Quantify fully-burdened salary spend and annualized focus drain of recurring meetings.'],
  ['Project Management', 'Release Cutover Rollback Window', 'Verify deployment steps, smoke tests, and emergency rollback buffer fit SLA window.'],
  ['Project Management', 'Multitasking Context-Switch Loss', 'Model Weinberg productive delivery capacity lost across concurrent active projects.'],

  // 15. Logistics (10)
  ['Logistics', 'Pallet Ti-Hi Layer & Load Optimizer', 'Calculate cartons per tier (Ti) × vertical layers high (Hi) on GMA/EUR freight pallets.'],
  ['Logistics', 'LTL Freight Density & Class Helper', 'Compute PCF lb/ft³ palletized cargo density and estimate US NMFC LTL freight class.'],
  ['Logistics', 'Fuel Surcharge & Deadhead Cost Calc', 'Factor empty return deadhead miles and diesel fuel surcharge into loaded-mile quotes.'],
  ['Logistics', 'Last-Mile Route Stop Cost Estimator', 'Calculate cost per delivered stop and parcel from driver shift wages, van, and miles.'],
  ['Logistics', 'Ocean FCL vs LCL Break-Even CBM', 'Determine exact cargo CBM where a full 20ft FCL container beats consolidated LCL.'],
  ['Logistics', 'Cold-Chain Ice Pack Hold Duration', 'Estimate insulated shipper gel-pack thermal mass needed across transit hours and heat.'],
  ['Logistics', 'Forklift Fleet Utilization Calculator', 'Right-size warehouse forklift fleet count cleanly from pallet moves and cycle minutes.'],
  ['Logistics', 'Driver HOS Transit ETA Estimator', 'Add mandatory FMCSA 11h drive and 10h off-duty rest breaks to long-haul highway ETAs.'],
  ['Logistics', 'Cross-Dock Dwell Time Monitor', 'Benchmark yard trailer turn times against carrier detention cutoffs and monthly penalties.'],
  ['Logistics', 'Packaging Drop-Zone Void Fill Calc', 'Calculate protective void-fill cushioning volume between product and shipping carton.'],

  // 16. Education (10)
  ['Education', 'Cumulative GPA Semester Projector', 'Calculate weighted impact of current semester course grades and credits on cumulative GPA.'],
  ['Education', 'Attendance Threshold Margin Calc', 'Find exact classes safely skippable or consecutive sessions required for 75% attendance.'],
  ['Education', 'Curve / Z-Score Exam Normalizer', 'Rescale raw exam marks onto a target class mean and standard deviation cleanly.'],
  ['Education', 'Spaced Repetition Review Load', 'Estimate steady-state Anki/SRS daily flashcard queue volume and daily study minutes.'],
  ['Education', 'Student Loan Grace Interest Accrual', 'Model accrued simple interest during college and 6-month grace before capitalization.'],
  ['Education', 'Course Completion Time Planner', 'Break total video lectures and practice exercises cleanly into weekly study schedules.'],
  ['Education', 'Weighted Rubric Grader Helper', 'Combine multi-category course assessment marks and percentage weights into final grades.'],
  ['Education', 'Class Rank Percentile Estimator', 'Convert academic class rank position and cohort headcount into top percentile standing.'],
  ['Education', 'Scholarship Net Tuition Gap Calc', 'Compare total university COA against merit scholarships, grants, and out-of-pocket gap.'],
  ['Education', 'Pomodoro Focus Session Planner', 'Calculate completed Pomodoro sprint cycles, breaks, and net deep-study minutes cleanly.'],

  // 17. IT (10)
  ['IT', 'Backup Retention Storage (GFS)', 'Calculate total cloud backup storage TB across Grandfather-Father-Son retention snapshots.'],
  ['IT', 'Error Budget Burn Rate Calculator', 'Translate 99.9% / 99.95% SLO targets into remaining monthly downtime error budget minutes.'],
  ['IT', 'UPS Battery Runtime & Load VA Sizer', 'Estimate server rack UPS battery backup minutes cleanly from Watt draw and Volt-Ah bank.'],
  ['IT', 'DNS TTL Propagation Window Helper', 'Plan pre-migration DNS record TTL lowering timeline ahead of zero-downtime IP flips.'],
  ['IT', 'IPv6 /64 Subnet Allocation Planner', 'Calculate exact /64 LAN VLAN blocks available inside ISP /48, /52, or /56 prefixes.'],
  ['IT', 'Database Connection Pool Sizer', 'Size optimal PostgreSQL connection limits cleanly across DB CPU cores and app pods.'],
  ['IT', 'Log Ingestion Daily GB Cost Check', 'Project monthly observability log ingest + retention spend and collector filter savings.'],
  ['IT', 'IOPS Throughput & Queue Depth Calc', 'Relate NVMe/SAN random IOPS, block size KB, MB/s bandwidth, and in-flight queue depth.'],
  ['IT', 'SaaS Seat License Unused Waste Calc', 'Quantify annual cloud SaaS budget recoverable by reclaiming dormant inactive licenses.'],
  ['IT', 'RTO vs RPO Disaster Recovery Cost', 'Benchmark hourly production outage business loss cleanly against HA redundancy spend.'],

  // 18. Cybersecurity (10)
  ['Cybersecurity', 'ALE / SLE Cyber Risk Loss Model', 'Quantify Single Loss Expectancy and Annualized Loss Expectancy for security control ROI.'],
  ['Cybersecurity', 'CSP Header Directive Linter', 'Audit Content-Security-Policy header syntax locally for unsafe-inline and wildcard XSS risks.'],
  ['Cybersecurity', 'SOC Analyst Alert Fatigue Capacity', 'Model daily SIEM alert load against analyst MTTI triage minutes to uncover queue overload.'],
  ['Cybersecurity', 'TLS Certificate Expiry Countdown', 'Calculate remaining days before X.509 SSL/TLS certificate expiration against SLA buffers.'],
  ['Cybersecurity', 'Symmetric Key Rotation Data Limit', 'Check NIST SP 800-38D AES-GCM invocation bounds to schedule crypto DEK rotation safely.'],
  ['Cybersecurity', 'Phishing Click-Rate Risk Score', 'Benchmark simulated phishing link click and credential-entry failure rates across staff.'],
  ['Cybersecurity', 'MITRE ATT&CK Coverage Gap Score', 'Calculate telemetry visibility and active SIEM alert coverage across ATT&CK TTPs.'],
  ['Cybersecurity', 'Bug Bounty Tier Payout Matrix', 'Budget annual vulnerability disclosure payout pools cleanly across P1–P4 severities.'],
  ['Cybersecurity', 'MFA Coverage Gap Exposure Calc', 'Estimate residual account takeover risk from legacy non-MFA and weak SMS endpoints.'],
  ['Cybersecurity', 'Ransomware Backup Immutability Est', 'Verify immutable WORM Object-Lock retention exceeds worst-case attacker dwell windows.'],

  // 19. AI (10)
  ['AI', 'Vector Embedding Storage & RAM Sizer', 'Calculate FP32 / Int8 quantized vector index footprint and HNSW graph RAM requirements.'],
  ['AI', 'RAG Chunk Count & Overlap Planner', 'Estimate document corpus chunk count, sliding overlap multiplier, and embedding tokens.'],
  ['AI', 'Batch API 50% Discount Cost Saver', 'Compare synchronous LLM inference bills cleanly against async 24h Batch API 50% savings.'],
  ['AI', 'Audio Transcription Minute Cost Calc', 'Forecast monthly Speech-to-Text ASR bills factoring VAD silence trimming savings.'],
  ['AI', 'Image Generation Credit Burn Calc', 'Model monthly AI image synthesis API burn across active creators, variants, and tiers.'],
  ['AI', 'Model Throughput Tokens/Sec SLA', 'Calculate LLM cluster token/sec demand and max concurrent chats before TTFT degrades.'],
  ['AI', 'LoRA Fine-Tuning Dataset Cost Est', 'Estimate multi-epoch training token volume and fine-tuning API budget cleanly.'],
  ['AI', 'Semantic Cache Hit-Rate Savings', 'Model monthly LLM API cost reduction net of cache infra across 20%–50% hit rates.'],
  ['AI', 'Agent Tool-Call Loop Cost Ceiling', 'Cap worst-case autonomous ReAct agent spend across growing multi-turn context loops.'],
  ['AI', 'Synthetic Eval Dataset Grading Cost', 'Budget LLM-as-a-judge CI evaluation runs cleanly across test cases and rubric metrics.'],

  // 20. Operations (10)
  ['Operations', 'Takt Time Customer Pace Calculator', 'Divide net available shift seconds cleanly by customer demand to set assembly line pace.'],
  ['Operations', 'Six Sigma DPMO & Sigma Level Calc', 'Convert quality defects per opportunity cleanly into DPMO, yield %, and Sigma score.'],
  ['Operations', 'Erlang-C Call Center Staffing Sizer', 'Estimate required support agents cleanly to hit 80/20 speed-of-answer SLA targets.'],
  ['Operations', 'Shift Handover Roster Coverage Grid', 'Verify continuous 24/7 168-hour shift coverage FTE headcount factoring PTO and relief.'],
  ['Operations', 'SLA Penalty Exposure Estimator', 'Calculate B2B customer service-credit refunds across tiered monthly uptime breaches.'],
  ['Operations', 'Mean Time Between Failures (MTBF)', 'Calculate equipment reliability MTBF, repair MTTR, and steady-state uptime ratio.'],
  ['Operations', 'Bottleneck Line Balancing Efficiency', 'Compute multi-station assembly balance efficiency and idle balance-loss percentage.'],
  ['Operations', 'Fleet EV vs Diesel Total Cost/Km', 'Compare electricity kWh/km + maintenance cleanly against diesel TCO across fleets.'],
  ['Operations', 'SOP Audit Compliance Rate Calc', 'Track multi-site operational quality pass percentages and critical safety breaches.'],
  ['Operations', 'Vendor Single-Source Risk Scorer', 'Quantify annual product revenue exposed to sole-source supplier lead-time gaps cleanly.'],
];
