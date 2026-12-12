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
} from '@/src/utils/expansion/types';

export const SECTORS_BATCH_3: ExpansionTopicSpec[] = [
  // ==================== 11. E-COMMERCE (10) ====================
  {
    id: slugifyTopic('E-commerce', 'COD vs Prepaid RTO Margin Impact'),
    name: 'COD vs Prepaid RTO Margin Impact',
    sector: 'E-commerce',
    shortDescription: 'Quantify Cash-on-Delivery return-to-origin (RTO) losses versus prepaid checkout discounts per 100 orders.',
    usageNote: 'Enter AOV, gross margin %, COD share %, and RTO return rate vs. prepaid discount to compare net contribution.',
    benchmarkLabel: 'COD Contribution Margin (%)',
    defaultFloor: 8,
    defaultCeiling: 60,
    checklistItems: [
      'COD WhatsApp/OTP confirmation flow enabled before dispatch',
      'Pin-code RTO risk blocking rules calibrated monthly',
      'Two-way reverse courier charge baked into unit economics',
      'Prepaid checkout discount stays below average RTO savings',
      'High-value SKUs restricted to prepaid or partial COD deposit',
    ],
    templateBody: (org, owner, period) =>
      `# COD vs Prepaid RTO Margin Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Baseline AOV: $45 | Target COD RTO Cap: <= 18%\n- Prepaid Incentive: 5% instant checkout discount\n- Action: Enforce OTP verification for first-time COD buyers.`,
    fields: [
      numField('aov', 'Average Order Value ($)', '48'),
      numField('marginPct', 'Gross Margin Before Shipping (%)', '55'),
      numField('rtoRatePct', 'COD RTO Return Rate (%)', '24'),
      numField('shipCost', 'Two-Way RTO Logistics Cost ($)', '9'),
      numField('prepaidDiscPct', 'Prepaid Discount Offered (%)', '5'),
    ],
    compute: (i) => {
      const aov = Math.max(1, pNum(i, 'aov', 48));
      const gm = Math.max(0, Math.min(95, pNum(i, 'marginPct', 55))) / 100;
      const rto = Math.max(0, Math.min(90, pNum(i, 'rtoRatePct', 24))) / 100;
      const ship = Math.max(0, pNum(i, 'shipCost', 9));
      const pDisc = Math.max(0, Math.min(50, pNum(i, 'prepaidDiscPct', 5))) / 100;
      const codDeliveredProfit = (1 - rto) * (aov * gm - ship * 0.55);
      const codRtoLoss = rto * ship;
      const codNetPerOrder = codDeliveredProfit - codRtoLoss;
      const codMarginPct = (codNetPerOrder / aov) * 100;
      const prepaidNetPerOrder = aov * (1 - pDisc) * gm - ship * 0.55 - aov * pDisc * (1 - gm);
      const breakEvenDiscPct = ((prepaidNetPerOrder - codNetPerOrder) / aov + pDisc) * 100;
      return {
        rows: [
          mkRow('COD Contribution Margin %', fmtPctVal(codMarginPct), true, codMarginPct < 10 ? 'warning' : 'positive'),
          mkRow('COD Net Contribution / Order', fmtCurr(codNetPerOrder), true),
          mkRow('Prepaid Net Contribution / Order', fmtCurr(prepaidNetPerOrder)),
          mkRow('Max Prepaid Discount Breakeven', fmtPctVal(Math.max(0, breakEvenDiscPct))),
        ],
        warnings: rto > 0.25 ? ['High COD RTO (>25%) severely erodes unit economics—enforce OTP confirmation or partial COD fee.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Subscription Churn & Box LTV Model'),
    name: 'Subscription Churn & Box LTV Model',
    sector: 'E-commerce',
    shortDescription: 'Project recurring D2C replenishment box lifetime value, expected cycles, and payback threshold.',
    usageNote: 'Input monthly box price, landed COGS + fulfillment, monthly churn %, and customer acquisition cost.',
    benchmarkLabel: 'Subscription LTV ($)',
    defaultFloor: 40,
    defaultCeiling: 1200,
    checklistItems: [
      'Pre-renewal reminder email sent 3 days before charge',
      'Skip-a-month self-serve portal live to reduce hard cancels',
      'Dunning retries scheduled across failed card declines',
      'First-box acquisition CAC recovers inside 2.5 cycles',
      'Cohort retention tracked cleanly by SKU flavor/size',
    ],
    templateBody: (org, owner, period) =>
      `# Subscription Box LTV Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Box Price: $42 | COGS+Ship: $19\n- Monthly Churn Target: <= 10%\n- Guardrail: Maintain LTV:CAC >= 3.0x on cold social traffic.`,
    fields: [
      numField('price', 'Monthly Box Price ($)', '42'),
      numField('cost', 'COGS + Pick/Pack/Ship ($)', '19'),
      numField('churnPct', 'Monthly Subscriber Churn (%)', '11', '0.5'),
      numField('cac', 'Subscriber CAC ($)', '52'),
    ],
    compute: (i) => {
      const price = Math.max(1, pNum(i, 'price', 42));
      const cost = Math.max(0, pNum(i, 'cost', 19));
      const churn = Math.max(0.5, Math.min(90, pNum(i, 'churnPct', 11))) / 100;
      const cac = Math.max(0, pNum(i, 'cac', 52));
      const contrib = price - cost;
      const avgCycles = 1 / churn;
      const ltv = contrib * avgCycles;
      const netProfit = ltv - cac;
      const paybackCycles = contrib > 0 ? cac / contrib : Infinity;
      return {
        rows: [
          mkRow('Projected Gross Margin LTV', fmtCurr(ltv), true, ltv > cac * 3 ? 'positive' : 'warning'),
          mkRow('Average Active Box Cycles', `${fmtDec(avgCycles, 1)} months`),
          mkRow('CAC Payback Period', Number.isFinite(paybackCycles) ? `${fmtDec(paybackCycles, 1)} cycles` : 'Never'),
          mkRow('Net LTV After CAC', fmtCurr(netProfit), false, netProfit <= 0 ? 'danger' : 'positive'),
        ],
        warnings: contrib <= 0 ? ['Box contribution margin is non-positive; subscription scales losses per shipment.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Packaging Dimensional Box Optimizer'),
    name: 'Packaging Dimensional Box Optimizer',
    sector: 'E-commerce',
    shortDescription: 'Calculate carrier dimensional weight (DIM) vs. actual weight and pinpoint billable weight surcharges.',
    usageNote: 'Enter parcel L×W×H in inches, actual scale weight in lbs, and carrier DIM divisor (139 or 166).',
    benchmarkLabel: 'Billable Weight (lb)',
    defaultFloor: 1,
    defaultCeiling: 70,
    checklistItems: [
      'Carton dimensions stay within carrier 1-cu-ft cutoff where possible',
      'Right-sized poly mailers replace rigid boxes for softlines',
      'DIM divisor (139 FedEx/UPS commercial vs 166 USPS) verified',
      'Void-fill buffer kept <= 1.0 inch per side',
      'Top 20 SKUs audited annually for custom cartonization',
    ],
    templateBody: (org, owner, period) =>
      `# Dimensional Packaging Spec — ${org}\nOwner: ${owner} | Period: ${period}\n- Carrier Divisor: 139 (Commercial Air/Ground)\n- Standard Threshold: Keep DIM <= Actual + 2 lb\n- Cost Rule: Downsize box if DIM triggers next whole-pound jump.`,
    fields: [
      numField('len', 'Length (in)', '14', '1'),
      numField('wid', 'Width (in)', '10', '1'),
      numField('hgt', 'Height (in)', '8', '1'),
      numField('actualLb', 'Actual Scale Weight (lb)', '4.2', '0.1'),
      selField('divisor', 'Carrier DIM Divisor', '139', [
        { value: '139', label: '139 (UPS / FedEx Commercial)' },
        { value: '166', label: '166 (USPS / Retail Rate)' },
      ]),
    ],
    compute: (i) => {
      const l = Math.max(0.5, pNum(i, 'len', 14));
      const w = Math.max(0.5, pNum(i, 'wid', 10));
      const h = Math.max(0.5, pNum(i, 'hgt', 8));
      const actual = Math.max(0.1, pNum(i, 'actualLb', 4.2));
      const div = Math.max(1, pNum(i, 'divisor', 139));
      const cuIn = l * w * h;
      const rawDim = cuIn / div;
      const dimBilled = Math.ceil(rawDim);
      const actualBilled = Math.ceil(actual);
      const billable = Math.max(dimBilled, actualBilled);
      const penaltyLb = Math.max(0, billable - actualBilled);
      return {
        rows: [
          mkRow('Carrier Billable Weight', `${fmtDec(billable, 0)} lb`, true, penaltyLb > 2 ? 'warning' : 'positive'),
          mkRow('Calculated DIM Weight', `${fmtDec(rawDim, 2)} lb`),
          mkRow('Cubic Volume', `${fmtDec(cuIn, 0)} in³`),
          mkRow('Excess DIM Weight Penalty', `${fmtDec(penaltyLb, 0)} lb`),
        ],
        warnings: penaltyLb >= 3 ? [`Parcel pays for ${penaltyLb} extra phantom lbs due to carton volume—reduce box height or switch to mailer.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Influencer Discount Code Margin Check'),
    name: 'Influencer Discount Code Margin Check',
    sector: 'E-commerce',
    shortDescription: 'Test creator promo discounts plus affiliate commission stacking against landed SKU gross margin.',
    usageNote: 'Verify remaining contribution margin after customer discount, creator payout %, payment fees, and fulfillment.',
    benchmarkLabel: 'Post-Promo Margin (%)',
    defaultFloor: 10,
    defaultCeiling: 65,
    checklistItems: [
      'Promo discount excluded from clearance and bundled SKUs',
      'Creator commission paid on net post-discount merchandise value',
      'Gateway fees (2.9% + $0.30) included in margin sheet',
      'Minimum order subtotal gate active for deep-discount codes',
      'Post-promo gross margin stays >= 15% on first orders',
    ],
    templateBody: (org, owner, period) =>
      `# Creator Promo Margin Approval — ${org}\nOwner: ${owner} | Period: ${period}\n- Max Customer Code: 15% OFF | Affiliate Payout: 10% net\n- Margin Floor: >= 15% contribution after gateway & shipping.`,
    fields: [
      numField('mrp', 'Order Merchandise Price ($)', '85'),
      numField('cogs', 'Landed SKU COGS + Ship ($)', '32'),
      numField('custDiscPct', 'Customer Promo Discount (%)', '15'),
      numField('affPct', 'Creator Commission (% of Net Sale)', '10'),
      numField('gatewayPct', 'Payment Gateway Fee (%)', '2.9'),
    ],
    compute: (i) => {
      const mrp = Math.max(1, pNum(i, 'mrp', 85));
      const cogs = Math.max(0, pNum(i, 'cogs', 32));
      const disc = Math.max(0, Math.min(90, pNum(i, 'custDiscPct', 15))) / 100;
      const aff = Math.max(0, Math.min(50, pNum(i, 'affPct', 10))) / 100;
      const gw = Math.max(0, Math.min(15, pNum(i, 'gatewayPct', 2.9))) / 100;
      const netSale = mrp * (1 - disc);
      const commission = netSale * aff;
      const fee = netSale * gw + 0.3;
      const profit = netSale - cogs - commission - fee;
      const marginPct = (profit / netSale) * 100;
      return {
        rows: [
          mkRow('Post-Promo Margin %', fmtPctVal(marginPct), true, marginPct < 10 ? 'danger' : marginPct < 18 ? 'warning' : 'positive'),
          mkRow('Contribution Profit / Order', fmtCurr(profit), true),
          mkRow('Customer Net Paid', fmtCurr(netSale)),
          mkRow('Creator Commission + Fees', fmtCurr(commission + fee)),
        ],
        warnings: profit <= 0 ? ['Discount + commission stacking creates negative contribution per order!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Multi-Warehouse Split Ship Cost'),
    name: 'Multi-Warehouse Split Ship Cost',
    sector: 'E-commerce',
    shortDescription: 'Evaluate cost overhead of splitting multi-SKU baskets across regional warehouses vs. single hub.',
    usageNote: 'Compare single-FC Zone 6 shipping against split-shipment pick/pack and Zone 2 parcel costs.',
    benchmarkLabel: 'Split Fulfillment Margin Hit (%)',
    defaultFloor: 0,
    defaultCeiling: 12,
    checklistItems: [
      'SKU affinity pairs co-located in top 2 regional nodes',
      'Order router holds split shipments when freight > margin threshold',
      'Secondary carton & label fee modeled separately from postage',
      'Inventory transfer frequency balanced vs. split parcel rate',
      'Monthly split-order % tracked cleanly below 12% cap',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-FC Order Routing Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- Split Shipment Ceiling: 10% of multi-item baskets\n- Rule: Route single-node Zone 5 when split surcharge exceeds $4.50.`,
    fields: [
      numField('aov', 'Multi-Item Order Value ($)', '110'),
      numField('singleZoneShip', 'Single-Hub Long-Zone Postage ($)', '12.50'),
      numField('splitParcelCost', 'Avg Local Parcel Cost per Split ($)', '7.40'),
      numField('pickPackFee', 'Extra Carton + Pick/Pack Fee ($)', '3.25'),
      numField('splitsCount', 'Total Parcels Generated', '2', '1'),
    ],
    compute: (i) => {
      const aov = Math.max(1, pNum(i, 'aov', 110));
      const single = Math.max(0, pNum(i, 'singleZoneShip', 12.5));
      const splitEach = Math.max(0, pNum(i, 'splitParcelCost', 7.4));
      const extraFee = Math.max(0, pNum(i, 'pickPackFee', 3.25));
      const count = Math.max(1, Math.round(pNum(i, 'splitsCount', 2)));
      const totalSplitCost = count * splitEach + Math.max(0, count - 1) * extraFee;
      const delta = totalSplitCost - single;
      const aovPct = (Math.max(0, delta) / aov) * 100;
      return {
        rows: [
          mkRow('Split Cost vs Single Hub Hit %', fmtPctVal(aovPct), true, delta > 4 ? 'warning' : 'positive'),
          mkRow('Total Split Fulfillment Cost', fmtCurr(totalSplitCost), true),
          mkRow('Net Variance vs Single Ship', `${delta >= 0 ? '+' : '-'}${fmtCurr(Math.abs(delta))}`),
          mkRow('Parcel Count', `${count} cartons`),
        ],
        warnings: delta > 5 ? ['Split-shipping adds >$5 vs single hub—co-locate frequent bundle SKUs or delay route.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Chargeback Ratio Risk Monitor'),
    name: 'Chargeback Ratio Risk Monitor',
    sector: 'E-commerce',
    shortDescription: 'Check monthly card dispute counts against Visa 0.9% and Mastercard 1.0% monitoring thresholds.',
    usageNote: 'Enter monthly settled card orders and total chargebacks filed (plus $15-$25 dispute fees) to inspect compliance risk.',
    benchmarkLabel: 'Chargeback Rate (%)',
    defaultFloor: 0,
    defaultCeiling: 0.9,
    checklistItems: [
      'Recognizable billing descriptor matches storefront brand name',
      'Ethoca / Verifi rapid dispute alerts active before chargeback settles',
      'Tracking numbers auto-uploaded to payment gateway on fulfillment',
      'AVS & CVV strict checks enforced on high-ticket orders',
      'Dispute rate monitored weekly below 0.65% early-warning cap',
    ],
    templateBody: (org, owner, period) =>
      `# Card Network Dispute Compliance — ${org}\nOwner: ${owner} | Period: ${period}\n- Hard Network Limit: 0.90% (Visa VDMP) / 1.00% (Mastercard)\n- Internal Early Warning: >= 0.55% triggers manual fraud review.`,
    fields: [
      numField('orders', 'Monthly Card Transactions', '6500', '1'),
      numField('disputes', 'Total Chargebacks Filed', '38', '0'),
      numField('avgAmt', 'Average Disputed Order ($)', '78'),
      numField('feePerDispute', 'Processor Chargeback Fee ($)', '20'),
    ],
    compute: (i) => {
      const orders = Math.max(1, pNum(i, 'orders', 6500));
      const disputes = Math.max(0, pNum(i, 'disputes', 38));
      const amt = Math.max(0, pNum(i, 'avgAmt', 78));
      const fee = Math.max(0, pNum(i, 'feePerDispute', 20));
      const ratioPct = (disputes / orders) * 100;
      const headroom = Math.max(0, Math.floor(orders * 0.009) - disputes);
      const totalExposure = disputes * (amt + fee);
      const status = ratioPct >= 0.9 ? 'BREACH (Monitoring Program)' : ratioPct >= 0.6 ? 'ELEVATED WARNING' : 'HEALTHY';
      return {
        rows: [
          mkRow('Monthly Chargeback Rate', fmtPctVal(ratioPct), true, ratioPct >= 0.9 ? 'danger' : ratioPct >= 0.6 ? 'warning' : 'positive'),
          mkRow('Network Program Status', status, true),
          mkRow('Disputes Remaining Below 0.9%', `${headroom} disputes`),
          mkRow('Total Dispute Loss + Fees', fmtCurr(totalExposure)),
        ],
        warnings: ratioPct >= 0.9 ? ['Exceeded Visa 0.90% monitoring threshold—risk of excessive dispute fines or reserve hold!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Black Friday Tiered Cart Margin'),
    name: 'Black Friday Tiered Cart Margin',
    sector: 'E-commerce',
    shortDescription: 'Validate spend-and-save promo tiers stay comfortably above contribution margin floor.',
    usageNote: 'Enter spend threshold, flat $ off discount, gross margin %, and paid ad CPA / shipping subsidy.',
    benchmarkLabel: 'Net Tier Margin ($)',
    defaultFloor: 5,
    defaultCeiling: 120,
    checklistItems: [
      'Promo threshold set >= 15% above baseline AOV to force basket expansion',
      'Free shipping threshold aligned cleanly above top promo tier',
      'Gift cards and low-margin electronics excluded from coupon rules',
      'Bundle margin checked against peak Q4 CPM/CPA ad inflation',
      'Automatic tier logic tested in cart prior to Black Friday launch',
    ],
    templateBody: (org, owner, period) =>
      `# BFCM Tiered Discount Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Tier 1: Spend $100 Save $15 | Tier 2: Spend $150 Save $30\n- Guardrail: Keep net order contribution >= $18 after shipping & CPA.`,
    fields: [
      numField('spendThreshold', 'Tier Spend Threshold ($)', '150'),
      numField('flatOff', 'Tier Discount Amount ($)', '30'),
      numField('gmPct', 'Merchandise Gross Margin (%)', '62'),
      numField('fulfill', 'Shipping & Packaging Cost ($)', '11'),
      numField('cpa', 'Blended Ad Acquisition Cost ($)', '24'),
    ],
    compute: (i) => {
      const spend = Math.max(1, pNum(i, 'spendThreshold', 150));
      const off = Math.max(0, pNum(i, 'flatOff', 30));
      const gm = Math.max(0, Math.min(95, pNum(i, 'gmPct', 62))) / 100;
      const ship = Math.max(0, pNum(i, 'fulfill', 11));
      const cpa = Math.max(0, pNum(i, 'cpa', 24));
      const cogs = spend * (1 - gm);
      const netRev = spend - off;
      const contribBeforeAd = netRev - cogs - ship;
      const finalProfit = contribBeforeAd - cpa;
      const effectiveDisc = (off / spend) * 100;
      return {
        rows: [
          mkRow('Net Tier Profit After Ad CPA', fmtCurr(finalProfit), true, finalProfit < 5 ? 'warning' : 'positive'),
          mkRow('Contribution Before Ad Spend', fmtCurr(contribBeforeAd)),
          mkRow('Effective Customer Discount', fmtPctVal(effectiveDisc)),
          mkRow('Customer Net Checkout Total', fmtCurr(netRev)),
        ],
        warnings: finalProfit <= 0 ? ['Tier discount + shipping + ad CPA exceeds merchandise gross profit—raise spend threshold!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Landed Import Unit Cost Breakdown'),
    name: 'Landed Import Unit Cost Breakdown',
    sector: 'E-commerce',
    shortDescription: 'Aggregate factory FOB unit price, ocean freight, customs duty %, broker fees, and 3PL receiving cost.',
    usageNote: 'Calculate true landed warehouse unit cost per SKU before setting retail MSRP or Amazon FBA pricing.',
    benchmarkLabel: 'Landed Cost / Unit ($)',
    defaultFloor: 1,
    defaultCeiling: 250,
    checklistItems: [
      'HS tariff code & customs duty percentage verified with broker',
      'Marine cargo insurance included on high-value container POs',
      '3PL pallet breakdown and FNSKU labeling fees budgeted',
      'Drayage, chassis, and port demurrage contingencies buffered',
      'Landed cost updated in ERP whenever freight spot rates swing >15%',
    ],
    templateBody: (org, owner, period) =>
      `# Import SKU Landed Cost Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Batch Size: 2,500 units | Incoterm: FOB Ningbo\n- Components: Factory Unit + Freight/Carton + Duty% + Port/3PL Inbound`,
    fields: [
      numField('units', 'Shipment Quantity (Units)', '2500', '1'),
      numField('fobUnit', 'Factory FOB Price / Unit ($)', '7.20'),
      numField('freightTotal', 'Ocean/Air Freight + Insurance ($)', '4800'),
      numField('dutyPct', 'Customs Duty & Tariff Rate (%)', '12.5'),
      numField('localFees', 'Customs Broker + Port + 3PL Inbound ($)', '1350'),
    ],
    compute: (i) => {
      const units = Math.max(1, pNum(i, 'units', 2500));
      const fob = Math.max(0, pNum(i, 'fobUnit', 7.2));
      const freight = Math.max(0, pNum(i, 'freightTotal', 4800));
      const dutyPct = Math.max(0, pNum(i, 'dutyPct', 12.5)) / 100;
      const local = Math.max(0, pNum(i, 'localFees', 1350));
      const totalFob = units * fob;
      const dutyTotal = totalFob * dutyPct;
      const grandTotal = totalFob + freight + dutyTotal + local;
      const landedUnit = grandTotal / units;
      const upliftPct = fob > 0 ? ((landedUnit - fob) / fob) * 100 : 0;
      return {
        rows: [
          mkRow('True Landed Cost / Unit', fmtCurr(landedUnit), true, 'positive'),
          mkRow('Total PO Cash Outlay', fmtCurr(grandTotal), true),
          mkRow('Freight + Duty + Fee Uplift over FOB', fmtPctVal(upliftPct)),
          mkRow('Total Customs Duty Payable', fmtCurr(dutyTotal)),
        ],
        warnings: upliftPct > 65 ? ['Logistics & duty add >65% above factory FOB—evaluate denser master cartons or FCL consolidation.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'Gift With Purchase Breakeven Calc'),
    name: 'Gift With Purchase Breakeven Calc',
    sector: 'E-commerce',
    shortDescription: 'Calculate minimum qualifying cart threshold required to fund a complimentary gift item cleanly.',
    usageNote: 'Enter free gift landed COGS, extra shipping weight cost, gross margin %, and required net margin buffer.',
    benchmarkLabel: 'Required Min Cart ($)',
    defaultFloor: 25,
    defaultCeiling: 300,
    checklistItems: [
      'Promo cart threshold anchored >= 20% above current average order value',
      'Incremental postage bracket jump factored into gift cost',
      'Gift SKU stock allocation capped cleanly in storefront inventory',
      'Gift promo excluded from stackable percentage discount codes',
      'Post-campaign net margin lift verified vs. flat discount test',
    ],
    templateBody: (org, owner, period) =>
      `# Gift With Purchase (GWP) Qualifier — ${org}\nOwner: ${owner} | Period: ${period}\n- Gift Landed COGS + Extra Weight: modeled per threshold\n- Target: Hold net campaign gross margin >= 45% across qualified baskets.`,
    fields: [
      numField('giftCost', 'Gift Item Landed COGS ($)', '6.50'),
      numField('extraShip', 'Extra Postage / Packing ($)', '1.80'),
      numField('gmPct', 'Store Gross Margin (%)', '60'),
      numField('netFloorPct', 'Minimum Retained Net Margin (%)', '40'),
    ],
    compute: (i) => {
      const gCost = Math.max(0, pNum(i, 'giftCost', 6.5));
      const eShip = Math.max(0, pNum(i, 'extraShip', 1.8));
      const gm = Math.max(1, Math.min(95, pNum(i, 'gmPct', 60))) / 100;
      const floor = Math.max(0, Math.min(gm * 100 - 1, pNum(i, 'netFloorPct', 40))) / 100;
      const totalGiftBurden = gCost + eShip;
      const marginSpread = Math.max(0.01, gm - floor);
      const minCart = totalGiftBurden / marginSpread;
      const pureBreakeven = totalGiftBurden / gm;
      return {
        rows: [
          mkRow('Recommended Qualifying Cart Threshold', fmtCurr(minCart), true, 'positive'),
          mkRow('Zero-Profit Pure Cost Breakeven', fmtCurr(pureBreakeven)),
          mkRow('Total Gift Cost Burden', fmtCurr(totalGiftBurden)),
          mkRow('Target Net Margin Cushion', fmtPctVal(floor * 100)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('E-commerce', 'SKU ABC-XYZ Pareto Classifier'),
    name: 'SKU ABC-XYZ Pareto Classifier',
    sector: 'E-commerce',
    shortDescription: 'Classify SKU stock priority into ABC revenue tiers and XYZ demand-volatility bands (CV%).',
    usageNote: 'Enter SKU annual revenue share %, mean monthly demand units, and monthly standard deviation.',
    benchmarkLabel: 'Demand CV (%)',
    defaultFloor: 0,
    defaultCeiling: 50,
    checklistItems: [
      'Class AX SKUs receive weekly safety stock & vendor SLA audits',
      'Class AZ volatile stars paired with expedited replenishment contracts',
      'Class CZ slow-moving erratic items slated for bundle clearance',
      'Cumulative 80% / 15% / 5% revenue bands refreshed every quarter',
      'Zero-sales >180-day SKUs quarantined from automatic PO reorders',
    ],
    templateBody: (org, owner, period) =>
      `# Inventory ABC-XYZ Policy — ${org}\nOwner: ${owner} | Period: ${period}\n- ABC: Cumulative Revenue (A top 80% | B next 15% | C bottom 5%)\n- XYZ: Demand CV = StdDev / Mean (X < 20% | Y 20-50% | Z > 50%).`,
    fields: [
      numField('cumRevRankPct', 'Cumulative Revenue Rank Percentile (%)', '35'),
      numField('meanUnits', 'Mean Monthly Units Sold', '420', '1'),
      numField('stdUnits', 'Monthly Demand Std Dev (Units)', '65'),
    ],
    compute: (i) => {
      const rank = Math.max(0, Math.min(100, pNum(i, 'cumRevRankPct', 35)));
      const mean = Math.max(1, pNum(i, 'meanUnits', 420));
      const std = Math.max(0, pNum(i, 'stdUnits', 65));
      const cv = (std / mean) * 100;
      const abc = rank <= 80 ? 'A' : rank <= 95 ? 'B' : 'C';
      const xyz = cv < 20 ? 'X' : cv <= 50 ? 'Y' : 'Z';
      const tier = `${abc}${xyz}`;
      const policy =
        tier === 'AX'
          ? 'Continuous Kanban / High Service Level (99%)'
          : abc === 'A'
          ? 'Weekly Review + Safety Buffer'
          : abc === 'C' && xyz === 'Z'
          ? 'Make-to-Order or Clear Excess Stock'
          : 'Standard Bi-weekly Reorder Cycle';
      return {
        rows: [
          mkRow('ABC-XYZ Matrix Class', tier, true, tier === 'CZ' ? 'warning' : 'positive'),
          mkRow('Demand Coefficient of Variation (CV)', fmtPctVal(cv), true),
          mkRow('Recommended Replenishment Policy', policy),
        ],
        warnings: tier === 'CZ' ? ['CZ classification: low revenue contribution paired with erratic demand—avoid stocking deep reserve inventory.'] : [],
      };
    },
  },

  // ==================== 12. INVENTORY (10) ====================
  {
    id: slugifyTopic('Inventory', 'GMROI (Gross Margin ROI on Stock)'),
    name: 'GMROI (Gross Margin ROI on Stock)',
    sector: 'Inventory',
    shortDescription: 'Evaluate gross margin dollars generated per dollar invested in average inventory cost.',
    usageNote: 'Enter annual net sales, COGS (or gross margin %), and average inventory valuation at cost.',
    benchmarkLabel: 'GMROI Ratio (x)',
    defaultFloor: 2.0,
    defaultCeiling: 6.0,
    checklistItems: [
      'Average inventory calculated across all 12 month-end balances',
      'Target retail GMROI benchmark >= 2.5x enforced on key categories',
      'Slow turns balanced with higher vendor markup rebates',
      'Seasonal clearance markdowns deducted from gross margin dollars',
      'Landed cost basis stays consistent across inventory & COGS',
    ],
    templateBody: (org, owner, period) =>
      `# GMROI Merchandise Scorecard — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: GMROI = Annual Gross Margin $ / Average Inventory Cost $\n- Healthy Retail Benchmark: >= 2.50x return per inventory dollar.`,
    fields: [
      numField('sales', 'Annual Net Sales ($)', '950000'),
      numField('gmPct', 'Gross Margin Percentage (%)', '44'),
      numField('avgInv', 'Average Inventory at Cost ($)', '145000', '1'),
    ],
    compute: (i) => {
      const sales = Math.max(0, pNum(i, 'sales', 950000));
      const gmPct = Math.max(0, Math.min(100, pNum(i, 'gmPct', 44))) / 100;
      const avgInv = Math.max(1, pNum(i, 'avgInv', 145000));
      const gmDollars = sales * gmPct;
      const gmroi = gmDollars / avgInv;
      const cogs = sales * (1 - gmPct);
      const turns = cogs / avgInv;
      return {
        rows: [
          mkRow('GMROI ($ Margin / $ Inventory)', `${fmtDec(gmroi, 2)}x`, true, gmroi >= 2.5 ? 'positive' : 'warning'),
          mkRow('Annual Gross Margin Dollars', fmtCurr(gmDollars)),
          mkRow('Annual Inventory Turns', `${fmtDec(turns, 2)}x`),
          mkRow('Days Inventory Outstanding (DIO)', `${fmtDec(turns > 0 ? 365 / turns : 0, 1)} days`),
        ],
        warnings: gmroi < 2.0 ? ['GMROI below 2.0x—capital tied in stock earns weak gross return; increase turns or retail markup.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Dead Stock Carrying Cost Calculator'),
    name: 'Dead Stock Carrying Cost Calculator',
    sector: 'Inventory',
    shortDescription: 'Compute monthly warehouse storage, insurance, obsolescence risk, and capital carrying cost on stagnant SKUs.',
    usageNote: 'Enter idle stock value at cost, annual carrying cost rate %, and expected salvage recovery % if liquidated.',
    benchmarkLabel: 'Monthly Carrying Burn ($)',
    defaultFloor: 0,
    defaultCeiling: 15000,
    checklistItems: [
      'Aging buckets >180 days flagged automatically in WMS reports',
      'Warehouse pallet slot fees + cost of capital included in rate',
      'Liquidation recovery threshold modeled vs. 12-month holding drain',
      'Aged SKUs bundled into promotional free-gift / outlet campaigns',
      'Root cause tagged cleanly (over-MOQ buy, trend miss, seasonality)',
    ],
    templateBody: (org, owner, period) =>
      `# Dead Stock Liquidation Analysis — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard Annual Carrying Cost: 22%–28% (Capital + Space + Shrink)\n- Decision Rule: Liquidate if 12m carrying drain exceeds recovery discount.`,
    fields: [
      numField('deadVal', 'Aged / Dead Stock Cost Value ($)', '48000'),
      numField('carryPct', 'Annual Carrying Cost Rate (%)', '24'),
      numField('salvagePct', 'Liquidation Recovery (% of Cost)', '45'),
      numField('monthsHold', 'Expected Unsold Hold Months', '12', '1'),
    ],
    compute: (i) => {
      const val = Math.max(0, pNum(i, 'deadVal', 48000));
      const carry = Math.max(0, pNum(i, 'carryPct', 24)) / 100;
      const salvage = Math.max(0, Math.min(100, pNum(i, 'salvagePct', 45))) / 100;
      const months = Math.max(1, pNum(i, 'monthsHold', 12));
      const annualCost = val * carry;
      const monthlyCost = annualCost / 12;
      const holdDrain = monthlyCost * months;
      const cashToday = val * salvage;
      return {
        rows: [
          mkRow('Monthly Carrying Burn', fmtCurr(monthlyCost), true, 'warning'),
          mkRow('Total Hold Cost Over Window', fmtCurr(holdDrain), true),
          mkRow('Immediate Liquidation Cash', fmtCurr(cashToday)),
          mkRow('Months Until Holding = Liquidation Haircut', fmtDec(monthlyCost > 0 ? (val - cashToday) / monthlyCost : 0, 1)),
        ],
        warnings: holdDrain > val * 0.25 ? ['Projected holding burn exceeds 25% of cost—liquidate quickly to free warehouse bins and working capital.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'MOQ (Minimum Order Quantity) Months'),
    name: 'MOQ (Minimum Order Quantity) Months',
    sector: 'Inventory',
    shortDescription: 'Check how many months of forward demand a supplier Minimum Order Quantity (MOQ) locks up in inventory.',
    usageNote: 'Compare vendor MOQ unit requirement against monthly sales run rate, unit cost, and shelf-life cap.',
    benchmarkLabel: 'Months of Supply Locked',
    defaultFloor: 1,
    defaultCeiling: 12,
    checklistItems: [
      'Vendor MOQ negotiated against realistic 90–120 day sales velocity',
      'Shared raw material variants negotiated across colorways/sizes',
      'Shelf-life / battery degradation cap checks out below MOQ cover',
      'Pilot test PO fee weighed against full MOQ dead-stock exposure',
      'Warehouse pallet capacity reserved ahead of MOQ container arrival',
    ],
    templateBody: (org, owner, period) =>
      `# Supplier MOQ Cash Lock Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Guardrail: Avoid PO MOQs exceeding 6 months of proven sell-through.\n- Mitigation: Split multi-SKU dye lots or test smaller air-freight batch.`,
    fields: [
      numField('moqUnits', 'Vendor MOQ (Units)', '3000', '1'),
      numField('monthlySales', 'Forecast Monthly Demand (Units)', '350', '1'),
      numField('unitCost', 'Landed Unit Cost ($)', '8.50'),
      numField('shelfCapMonths', 'Shelf-Life / Obsolescence Cap (Mo)', '12', '1'),
    ],
    compute: (i) => {
      const moq = Math.max(1, pNum(i, 'moqUnits', 3000));
      const rate = Math.max(1, pNum(i, 'monthlySales', 350));
      const cost = Math.max(0, pNum(i, 'unitCost', 8.5));
      const cap = Math.max(1, pNum(i, 'shelfCapMonths', 12));
      const monthsCover = moq / rate;
      const capitalLocked = moq * cost;
      const excessUnits = Math.max(0, moq - rate * cap);
      return {
        rows: [
          mkRow('Months of Demand Locked by MOQ', `${fmtDec(monthsCover, 1)} months`, true, monthsCover > 6 ? 'warning' : 'positive'),
          mkRow('Upfront PO Cash Required', fmtCurr(capitalLocked), true),
          mkRow('Units Exceeding Shelf-Life Cap', `${fmtDec(excessUnits, 0)} units`, false, excessUnits > 0 ? 'danger' : 'positive'),
        ],
        warnings: monthsCover > cap ? [`MOQ exceeds ${cap}-month shelf-life cap by ${fmtDec(excessUnits, 0)} units—high spoilage/markdown risk!`] : monthsCover > 6 ? ['MOQ locks >6 months of cash—negotiate split shipments or tiered trial MOQ.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'FIFO Shelf-Life Expiry Risk Calc'),
    name: 'FIFO Shelf-Life Expiry Risk Calc',
    sector: 'Inventory',
    shortDescription: 'Estimate perishable batch expiry write-off risk from FIFO stock on hand vs. daily consumption.',
    usageNote: 'Enter remaining batch units, daily sell-through rate, and days remaining until expiration/markdown cutoff.',
    benchmarkLabel: 'At-Risk Units (%)',
    defaultFloor: 0,
    defaultCeiling: 10,
    checklistItems: [
      'WMS FEFO (First-Expired, First-Out) pick wave rule strictly enforced',
      'Minimum 60%–70% remaining shelf-life clause in vendor receiving SOP',
      'Auto-markdown trigger fired 45 days before retail sell-by limit',
      'Batch lot codes scanned cleanly at both inbound and outbound gates',
      'Sample temperature logs retained cleanly for regulated goods',
    ],
    templateBody: (org, owner, period) =>
      `# FEFO Shelf-Life Risk Log — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Clear batch before remaining shelf-life drops below customer guarantee window.\n- Metric: Expected Expiring Units × Unit Cost.`,
    fields: [
      numField('batchUnits', 'Batch Inventory on Hand (Units)', '1800', '1'),
      numField('dailyUse', 'Daily Sell-Through / Usage (Units)', '32', '0.1'),
      numField('daysLeft', 'Days Until Sell-By Cutoff', '45', '1'),
      numField('unitCost', 'Batch Unit Cost ($)', '5.40'),
    ],
    compute: (i) => {
      const units = Math.max(1, pNum(i, 'batchUnits', 1800));
      const daily = Math.max(0.1, pNum(i, 'dailyUse', 32));
      const days = Math.max(0, pNum(i, 'daysLeft', 45));
      const cost = Math.max(0, pNum(i, 'unitCost', 5.4));
      const expectedSold = Math.min(units, daily * days);
      const expiringUnits = Math.max(0, units - expectedSold);
      const riskPct = (expiringUnits / units) * 100;
      const writeOff = expiringUnits * cost;
      const reqDaily = days > 0 ? units / days : units;
      return {
        rows: [
          mkRow('Projected Expiring Units', `${fmtDec(expiringUnits, 0)} units (${fmtPctVal(riskPct)})`, true, expiringUnits > 0 ? 'warning' : 'positive'),
          mkRow('Potential Cost Write-Off', fmtCurr(writeOff), true),
          mkRow('Daily Pace Needed to Clear Zero', `${fmtDec(reqDaily, 1)} units/day`),
        ],
        warnings: expiringUnits > 0 ? [`Current velocity leaves ~${fmtDec(expiringUnits, 0)} unsold units at cutoff—launch clearance promo immediately.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Warehouse Pick-Path Productivity'),
    name: 'Warehouse Pick-Path Productivity',
    sector: 'Inventory',
    shortDescription: 'Benchmark warehouse lines picked per labor hour, unit pick cost, and daily picker capacity.',
    usageNote: 'Enter total order lines picked per shift, paid picker hours, hourly fully-burdened wage, and walk% overhead.',
    benchmarkLabel: 'Lines / Labor Hour',
    defaultFloor: 20,
    defaultCeiling: 180,
    checklistItems: [
      'Top 20% velocity SKUs forward-slotted near pack stations (Golden Zone)',
      'Batch / cluster picking waves enabled for single-line D2C orders',
      'Scanner RF barcode confirmation reduces mis-pick rework < 0.3%',
      'Carton replenishment shifts scheduled ahead of morning pick waves',
      'Ergonomic bin heights standardized cleanly across zone aisles',
    ],
    templateBody: (org, owner, period) =>
      `# Warehouse Pick Productivity Benchmark — ${org}\nOwner: ${owner} | Period: ${period}\n- Benchmark Targets: Discrete 25-40 LPH | Batch/Cart 65-110 LPH\n- Cost Formula: Hourly Burdened Wage / Lines Per Hour.`,
    fields: [
      numField('lines', 'Total Order Lines Picked', '2100', '1'),
      numField('hours', 'Total Picking Labor Hours', '38', '0.5'),
      numField('hourlyWage', 'Burdened Picker Wage ($/hr)', '24'),
      numField('walkPct', 'Travel / Walk Share of Shift (%)', '48'),
    ],
    compute: (i) => {
      const lines = Math.max(0, pNum(i, 'lines', 2100));
      const hours = Math.max(0.5, pNum(i, 'hours', 38));
      const wage = Math.max(0, pNum(i, 'hourlyWage', 24));
      const walkPct = Math.max(0, Math.min(95, pNum(i, 'walkPct', 48)));
      const lph = lines / hours;
      const costPerLine = lph > 0 ? wage / lph : 0;
      const slottingGainLph = walkPct > 30 ? lph * (1 + (walkPct - 30) * 0.008) : lph;
      return {
        rows: [
          mkRow('Throughput (Lines / Labor Hour)', `${fmtDec(lph, 1)} LPH`, true, lph >= 45 ? 'positive' : 'neutral'),
          mkRow('Direct Labor Cost per Line', fmtCurr(costPerLine), true),
          mkRow('Hours Spent Walking', `${fmtDec((hours * walkPct) / 100, 1)} hrs`),
          mkRow('Est. LPH if Walk Reduced to 30%', `${fmtDec(slottingGainLph, 1)} LPH`),
        ],
        warnings: walkPct > 55 ? ['Travel accounts for >55% of shift—re-slot A-movers near pack tables or adopt batch pick carts.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Cycle Count Accuracy Tolerance'),
    name: 'Cycle Count Accuracy Tolerance',
    sector: 'Inventory',
    shortDescription: 'Calculate Inventory Record Accuracy (IRA%), net dollar variance, and gross absolute shrinkage.',
    usageNote: 'Compare system book quantity & value against physical warehouse bin counts across A/B/C tolerance bands.',
    benchmarkLabel: 'Inventory Record Accuracy (%)',
    defaultFloor: 97,
    defaultCeiling: 100,
    checklistItems: [
      'A-items counted monthly, B-items quarterly, C-items semi-annually',
      'Open pick/receiving movements frozen prior to bin verification',
      'Variances exceeding tolerance trigger blind second recount',
      'Root cause adjustments logged by code (Shrink, Receive, Mis-pick)',
      'Executive IRA benchmark maintained >= 98% before Q4 peak',
    ],
    templateBody: (org, owner, period) =>
      `# Cycle Count Variance Report — ${org}\nOwner: ${owner} | Period: ${period}\n- Accuracy Targets: Class A >= 99.0% | Class B >= 97.5% | Class C >= 95.0%\n- Tolerance Rule: Recount any bin outside +/- 1% unit variance.`,
    fields: [
      numField('bookQty', 'Book Ledger Units Checked', '12000', '1'),
      numField('absVarUnits', 'Gross Absolute Variance Units (|Δ|)', '145', '0'),
      numField('netVarUnits', 'Net Signed Variance Units', '-65'),
      numField('avgUnitCost', 'Average Weighted Unit Cost ($)', '14.50'),
    ],
    compute: (i) => {
      const book = Math.max(1, pNum(i, 'bookQty', 12000));
      const absVar = Math.max(0, pNum(i, 'absVarUnits', 145));
      const netVar = pNum(i, 'netVarUnits', -65);
      const cost = Math.max(0, pNum(i, 'avgUnitCost', 14.5));
      const iraPct = Math.max(0, (1 - absVar / book) * 100);
      const grossDollars = absVar * cost;
      const netDollars = netVar * cost;
      return {
        rows: [
          mkRow('Inventory Record Accuracy (IRA%)', fmtPctVal(iraPct), true, iraPct >= 98 ? 'positive' : iraPct >= 95 ? 'neutral' : 'warning'),
          mkRow('Gross Absolute Error Valuation', fmtCurr(grossDollars)),
          mkRow('Net Ledger Adjustment Value', fmtCurr(netDollars), false, netDollars < 0 ? 'warning' : 'neutral'),
        ],
        warnings: iraPct < 97 ? ['IRA fell below 97% target—audit receiving dock scans and high-shrink A-bins.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Vendor Lead-Time Reliability Index'),
    name: 'Vendor Lead-Time Reliability Index',
    sector: 'Inventory',
    shortDescription: 'Measure On-Time In-Full (OTIF%) supplier performance and lead-time standard deviation buffer.',
    usageNote: 'Enter total PO lines delivered on schedule & complete, quoted vs. actual days, and target service Z-score.',
    benchmarkLabel: 'Supplier OTIF Score (%)',
    defaultFloor: 85,
    defaultCeiling: 100,
    checklistItems: [
      'PO delivery window (+/- 2 business days) defined cleanly in vendor MSA',
      'Short-shipped split deliveries penalized separately in In-Full metric',
      'Lead-time variance updates ERP safety stock buffer every quarter',
      'Suppliers scoring <85% OTIF placed on quarterly QBR corrective plan',
      'Dual-source backup qualified for critical single-vendor inputs',
    ],
    templateBody: (org, owner, period) =>
      `# Supplier OTIF & Lead-Time Review — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: OTIF = (On-Time & In-Full Lines / Total PO Lines) × 100\n- SLA Target: >= 92% OTIF on Tier-1 suppliers.`,
    fields: [
      numField('totalPos', 'Total PO Lines Evaluated', '120', '1'),
      numField('otifPos', 'On-Time & In-Full Lines', '104', '0'),
      numField('avgDelayDays', 'Avg Delay When Late (Days)', '6.5'),
      numField('dailyDemand', 'SKU Daily Demand (Units)', '85'),
    ],
    compute: (i) => {
      const total = Math.max(1, pNum(i, 'totalPos', 120));
      const otif = Math.max(0, Math.min(total, pNum(i, 'otifPos', 104)));
      const delay = Math.max(0, pNum(i, 'avgDelayDays', 6.5));
      const demand = Math.max(0, pNum(i, 'dailyDemand', 85));
      const otifPct = (otif / total) * 100;
      const lateShare = 1 - otif / total;
      const safetyBufferUnits = delay * demand * (0.5 + lateShare);
      return {
        rows: [
          mkRow('Supplier OTIF Score', fmtPctVal(otifPct), true, otifPct >= 92 ? 'positive' : otifPct >= 85 ? 'neutral' : 'warning'),
          mkRow('Late / Short-Shipped Lines', `${fmtDec(total - otif, 0)} PO lines`),
          mkRow('Suggested Safety Buffer Units', `${fmtDec(safetyBufferUnits, 0)} units`),
        ],
        warnings: otifPct < 85 ? ['Supplier OTIF < 85% creates elevated stockout risk—escalate vendor QBR or add safety buffer.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Seasonality Index Forecast Adjuster'),
    name: 'Seasonality Index Forecast Adjuster',
    sector: 'Inventory',
    shortDescription: 'Apply seasonal demand multipliers to baseline monthly unit forecasts cleanly for peak inventory buys.',
    usageNote: 'Enter 12-month average unit demand, target month historical peak index, and current YoY growth rate %.',
    benchmarkLabel: 'Seasonally Adjusted Demand',
    defaultFloor: 50,
    defaultCeiling: 100000,
    checklistItems: [
      'Outlier one-off flash promotions stripped from baseline seasonal index',
      'Indices normalized so sum across all 12 calendar months equals 12.0',
      'YoY organic trend multiplier applied cleanly over seasonal shape',
      'Lead time back-dated to determine factory PO release deadline',
      'Post-season markdown markdown reserve synced with peak purchase volume',
    ],
    templateBody: (org, owner, period) =>
      `# Seasonal Demand Forecast Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Forecast = Base Monthly Avg × (Seasonal Index) × (1 + YoY Growth%)\n- Note: Ensure sum of 12 monthly indices = 12.0.`,
    fields: [
      numField('baseMonthly', '12-Month Avg Monthly Units', '2400', '1'),
      numField('seasonIdx', 'Target Month Seasonal Index (1.0 = Avg)', '1.65', '0.05'),
      numField('yoyPct', 'YoY Trend Growth (%)', '14'),
      numField('unitCost', 'Unit Landed Cost ($)', '11'),
    ],
    compute: (i) => {
      const base = Math.max(0, pNum(i, 'baseMonthly', 2400));
      const idx = Math.max(0.1, pNum(i, 'seasonIdx', 1.65));
      const yoy = pNum(i, 'yoyPct', 14) / 100;
      const cost = Math.max(0, pNum(i, 'unitCost', 11));
      const adjUnits = base * idx * (1 + yoy);
      const poBudget = adjUnits * cost;
      const upliftPct = base > 0 ? ((adjUnits - base) / base) * 100 : 0;
      return {
        rows: [
          mkRow('Adjusted Target Month Units', `${fmtDec(adjUnits, 0)} units`, true, 'positive'),
          mkRow('Required Inventory Cost Budget', fmtCurr(poBudget), true),
          mkRow('Net Multiplier vs Avg Month', fmtPctVal(upliftPct)),
        ],
        warnings: idx > 2.2 ? ['High seasonal spike (>2.2x)—verify supplier factory surge capacity early.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Kitting & BOM Component Shortage'),
    name: 'Kitting & BOM Component Shortage',
    sector: 'Inventory',
    shortDescription: 'Determine maximum buildable bundle/kitted units across multi-component Bill of Materials (BOM) bottlenecks.',
    usageNote: 'Compare stock on hand vs. units-per-kit across three critical components to reveal bottleneck short parts.',
    benchmarkLabel: 'Max Buildable Kits',
    defaultFloor: 10,
    defaultCeiling: 50000,
    checklistItems: [
      'BOM yields include standard 1%–2% assembly scrap allowance',
      'Sub-component allocations deduct reserved replacement warranty spares',
      'Limiting bottleneck component triggers expedited rush PO immediately',
      'Kitting labor work order released only when 100% parts clear QC',
      'Virtual Shopify/ERP bundle SKU availability synced dynamically to min-part',
    ],
    templateBody: (org, owner, period) =>
      `# BOM Kitting Bottleneck Report — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Max Kits = MIN(Stock_i / QtyPerKit_i) across all active BOM lines\n- Action: Replenish limiting component before assembly start.`,
    fields: [
      numField('targetKits', 'Target Assembly Build Run (Kits)', '500', '1'),
      numField('c1Stock', 'Part A On-Hand / Required (500:1)', '620', '0'),
      numField('c1Req', 'Part A Qty per Kit', '1', '1'),
      numField('c2Stock', 'Part B On-Hand', '780', '0'),
      numField('c2Req', 'Part B Qty per Kit', '2', '1'),
      numField('c3Stock', 'Part C On-Hand', '460', '0'),
      numField('c3Req', 'Part C Qty per Kit', '1', '1'),
    ],
    compute: (i) => {
      const target = Math.max(1, pNum(i, 'targetKits', 500));
      const aMax = Math.floor(Math.max(0, pNum(i, 'c1Stock', 620)) / Math.max(1, pNum(i, 'c1Req', 1)));
      const bMax = Math.floor(Math.max(0, pNum(i, 'c2Stock', 780)) / Math.max(1, pNum(i, 'c2Req', 2)));
      const cMax = Math.floor(Math.max(0, pNum(i, 'c3Stock', 460)) / Math.max(1, pNum(i, 'c3Req', 1)));
      const buildable = Math.min(aMax, bMax, cMax);
      const bottleneck = buildable === aMax ? 'Part A' : buildable === bMax ? 'Part B' : 'Part C';
      const shortfall = Math.max(0, target - buildable);
      return {
        rows: [
          mkRow('Maximum Buildable Kits Now', `${fmtDec(buildable, 0)} kits`, true, buildable >= target ? 'positive' : 'warning'),
          mkRow('Constraining BOM Bottleneck', `${bottleneck} (supports ${buildable} kits)`),
          mkRow('Target Shortfall Gap', `${fmtDec(shortfall, 0)} kits`),
          mkRow('Component Coverage (A / B / C)', `${aMax} / ${bMax} / ${cMax}`),
        ],
        warnings: shortfall > 0 ? [`Short by ${shortfall} kits—expedite ${bottleneck} before releasing kitting work order.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Inventory', 'Stockout Lost Margin Estimator'),
    name: 'Stockout Lost Margin Estimator',
    sector: 'Inventory',
    shortDescription: 'Estimate contribution gross profit lost during vendor out-of-stock backorder windows.',
    usageNote: 'Enter hero SKU daily sales velocity, out-of-stock days, unit gross profit, and permanent churn spill rate.',
    benchmarkLabel: 'Lost Gross Profit ($)',
    defaultFloor: 0,
    defaultCeiling: 10000,
    checklistItems: [
      'Ad campaigns paused automatically when SKU stock drops below 3 days',
      'Back-in-stock SMS/email capture widget displayed cleanly on PDP',
      'Re-order point alert triggers ahead of vendor production + transit lead time',
      'Air-freight split rush cost compared cleanly against daily lost profit',
      'Substitution / cross-sell recommendations shown on unavailable variants',
    ],
    templateBody: (org, owner, period) =>
      `# Stockout Impact Assessment — ${org}\nOwner: ${owner} | Period: ${period}\n- Lost Gross Profit = Daily Units × Outage Days × Unit Margin × (1 - Substitution%)\n- Use result to justify partial air-freight expedite.`,
    fields: [
      numField('dailyUnits', 'Avg Daily Sales Velocity (Units)', '45', '0.5'),
      numField('oosDays', 'Out-of-Stock Duration (Days)', '14', '1'),
      numField('unitMargin', 'Gross Margin Profit / Unit ($)', '22'),
      numField('subRecoveryPct', 'Sales Saved via Substitute SKU (%)', '20'),
    ],
    compute: (i) => {
      const vel = Math.max(0, pNum(i, 'dailyUnits', 45));
      const days = Math.max(0, pNum(i, 'oosDays', 14));
      const gm = Math.max(0, pNum(i, 'unitMargin', 22));
      const sub = Math.max(0, Math.min(100, pNum(i, 'subRecoveryPct', 20))) / 100;
      const missedUnits = vel * days * (1 - sub);
      const lostProfit = missedUnits * gm;
      const dailyBurn = vel * (1 - sub) * gm;
      return {
        rows: [
          mkRow('Estimated Lost Gross Profit', fmtCurr(lostProfit), true, lostProfit > 3000 ? 'warning' : 'neutral'),
          mkRow('Lost Daily Profit Run-Rate', `${fmtCurr(dailyBurn)} / day`),
          mkRow('Unfulfilled Unit Demand', `${fmtDec(missedUnits, 0)} units`),
        ],
        warnings: lostProfit > 2500 ? ['Evaluate partial air-freight batch if expedite surcharge < lost gross margin dollars.'] : [],
      };
    },
  },

  // ==================== 13. REAL ESTATE (10) ====================
  {
    id: slugifyTopic('Real Estate', 'Cash-on-Cash Leveraged Return'),
    name: 'Cash-on-Cash Leveraged Return',
    sector: 'Real Estate',
    shortDescription: 'Calculate pre-tax annual Cash-on-Cash yield on actual down payment, closing costs, and rehab invested.',
    usageNote: 'Enter purchase price, down payment %, closing/rehab cash, net operating income (NOI), and annual debt service.',
    benchmarkLabel: 'Cash-on-Cash Yield (%)',
    defaultFloor: 6,
    defaultCeiling: 20,
    checklistItems: [
      'Property management, vacancy %, and CapEx reserves deducted inside NOI',
      'Closing title, lender points, and immediate make-ready CapEx counted in cash-in',
      'Debt Service Coverage Ratio (DSCR) stays comfortably >= 1.25x',
      'Property tax reassessment modeled based on new purchase price',
      'Variable-rate refinance stress tested at +150 bps interest rate',
    ],
    templateBody: (org, owner, period) =>
      `# Leveraged Deal Cash-on-Cash Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Annual Pre-Tax Cash Flow / Total Cash Invested\n- Target Minimum: >= 8.0% Cash-on-Cash on stabilized rentals.`,
    fields: [
      numField('price', 'Purchase Price ($)', '450000'),
      numField('downPct', 'Down Payment (%)', '25'),
      numField('closingRehab', 'Closing Costs + Initial Rehab ($)', '22000'),
      numField('annualNoi', 'Annual Net Operating Income NOI ($)', '34500'),
      numField('annualDebt', 'Annual Mortgage Principal + Interest ($)', '24200'),
    ],
    compute: (i) => {
      const price = Math.max(1, pNum(i, 'price', 450000));
      const dp = Math.max(0, Math.min(100, pNum(i, 'downPct', 25))) / 100;
      const extra = Math.max(0, pNum(i, 'closingRehab', 22000));
      const noi = pNum(i, 'annualNoi', 34500);
      const debt = Math.max(0, pNum(i, 'annualDebt', 24200));
      const cashInvested = Math.max(1, price * dp + extra);
      const preTaxCash = noi - debt;
      const coc = (preTaxCash / cashInvested) * 100;
      const capRate = (noi / price) * 100;
      const dscr = debt > 0 ? noi / debt : 99;
      return {
        rows: [
          mkRow('Cash-on-Cash Return (CoC)', fmtPctVal(coc), true, coc >= 8 ? 'positive' : coc < 4 ? 'warning' : 'neutral'),
          mkRow('Annual Pre-Tax Cash Flow', fmtCurr(preTaxCash), true),
          mkRow('Total Cash Invested', fmtCurr(cashInvested)),
          mkRow('Unlevered Cap Rate / DSCR', `${fmtPctVal(capRate)} · ${fmtDec(dscr, 2)}x DSCR`),
        ],
        warnings: dscr < 1.2 ? ['DSCR below 1.20x—lender underwriting or negative-leverage cash flow risk!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Gross Rent Multiplier (GRM) Screen'),
    name: 'Gross Rent Multiplier (GRM) Screen',
    sector: 'Real Estate',
    shortDescription: 'Screen residential and multifamily listings quickly by dividing purchase price by gross annual rent.',
    usageNote: 'Enter asking price, gross monthly rent potential, and estimated operating expense ratio % for rapid screening.',
    benchmarkLabel: 'Gross Rent Multiplier (GRM)',
    defaultFloor: 5,
    defaultCeiling: 16,
    checklistItems: [
      'Compare subject GRM strictly against same-neighborhood recent comps',
      'Confirm utility responsibility (master vs tenant sub-metered)',
      'Adjust pro-forma rents strictly by current in-place lease roll schedule',
      'Follow GRM screen with detailed NOI and CapEx inspection',
      'Flag listings with >18x GRM unless clear value-add rent upside exists',
    ],
    templateBody: (org, owner, period) =>
      `# Multifamily GRM Quick Screen — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: GRM = Property Price / Gross Annual Scheduled Rent\n- Screen Rule: Lower GRM signals faster gross payback.`,
    fields: [
      numField('price', 'Asking Purchase Price ($)', '640000'),
      numField('monthlyRent', 'Gross Monthly Rent ($)', '5800'),
      numField('opexPct', 'Estimated Expense Ratio (% of Rent)', '38'),
    ],
    compute: (i) => {
      const price = Math.max(1, pNum(i, 'price', 640000));
      const mRent = Math.max(1, pNum(i, 'monthlyRent', 5800));
      const opex = Math.max(0, Math.min(90, pNum(i, 'opexPct', 38))) / 100;
      const annualRent = mRent * 12;
      const grm = price / annualRent;
      const rule1Pct = (mRent / price) * 100;
      const estCap = ((annualRent * (1 - opex)) / price) * 100;
      return {
        rows: [
          mkRow('Gross Rent Multiplier (GRM)', `${fmtDec(grm, 2)} yrs`, true, grm <= 10 ? 'positive' : grm > 15 ? 'warning' : 'neutral'),
          mkRow('1% Monthly Rent Rule Ratio', fmtPctVal(rule1Pct)),
          mkRow('Implied Cap Rate After OpEx', fmtPctVal(estCap)),
          mkRow('Gross Annual Scheduled Rent', fmtCurr(annualRent)),
        ],
        warnings: grm > 16 ? ['High GRM (>16x)—confirm deep value-add upside before spending due-diligence fees.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Commercial NNN CAM Pass-Through Calc'),
    name: 'Commercial NNN CAM Pass-Through Calc',
    sector: 'Real Estate',
    shortDescription: 'Prorate Triple-Net (NNN) Common Area Maintenance, property tax, and insurance expenses by tenant sq ft.',
    usageNote: 'Enter leased suite sq ft, total building GLA sq ft, annual NNN pool expenses, and admin management cap.',
    benchmarkLabel: 'Monthly NNN Add-On ($/sq ft)',
    defaultFloor: 2,
    defaultCeiling: 35,
    checklistItems: [
      'Tenant pro-rata share = Leased Area / Total Leasable Building GLA',
      'Verify CAM controllable expense annual escalation caps (3%–5%)',
      'Audit landlord administrative management fee clause (typically 5%–15%)',
      'Gross-up clause checked carefully for partially occupied multi-tenant towers',
      'Annual year-end CAM reconciliation true-up scheduled cleanly in Q1',
    ],
    templateBody: (org, owner, period) =>
      `# NNN Lease CAM Reconciliation — ${org}\nOwner: ${owner} | Period: ${period}\n- Tenant Pro-Rata Share: Suite Sq Ft / Total Center GLA\n- Pass-Through: Property Tax + Insurance + Common Maintenance + Admin.`,
    fields: [
      numField('suiteSqft', 'Tenant Leased Sq Ft', '3600', '1'),
      numField('totalSqft', 'Total Building GLA Sq Ft', '24000', '1'),
      numField('camTaxIns', 'Annual Building NNN Pool ($)', '192000'),
      numField('baseRentPsf', 'Base Annual Rent ($ / sq ft)', '26'),
    ],
    compute: (i) => {
      const suite = Math.max(1, pNum(i, 'suiteSqft', 3600));
      const total = Math.max(suite, pNum(i, 'totalSqft', 24000));
      const pool = Math.max(0, pNum(i, 'camTaxIns', 192000));
      const basePsf = Math.max(0, pNum(i, 'baseRentPsf', 26));
      const proRata = suite / total;
      const annualNnn = pool * proRata;
      const nnnPsf = annualNnn / suite;
      const monthlyTotalRent = (suite * basePsf + annualNnn) / 12;
      return {
        rows: [
          mkRow('Tenant Pro-Rata Building Share', fmtPctVal(proRata * 100), true),
          mkRow('Monthly All-In Rent + NNN', fmtCurr(monthlyTotalRent), true, 'positive'),
          mkRow('Annual NNN Pass-Through ($ / sq ft)', `${fmtCurr(nnnPsf)} / sq ft`),
          mkRow('Monthly NNN Escrow Payment', fmtCurr(annualNnn / 12)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Rent vs Buy 5-Year Net Worth Bridge'),
    name: 'Rent vs Buy 5-Year Net Worth Bridge',
    sector: 'Real Estate',
    shortDescription: 'Compare 5-year net worth from home ownership equity buildup versus renting and investing down payment.',
    usageNote: 'Model home price, down payment %, mortgage APR, appreciation %, vs. monthly rent & investment return.',
    benchmarkLabel: '5-Yr Buy vs Rent Advantage ($)',
    defaultFloor: -150000,
    defaultCeiling: 300000,
    checklistItems: [
      'Seller closing commissions (5%–6%) deducted cleanly at Year 5 exit',
      'Annual maintenance (1% home value) and HOA fees included in Buy outflow',
      'Opportunity cost invested return modeled realistically after inflation',
      'Rent annual escalation % matched to local multi-year lease CPI trends',
      'Break-even holding horizon verified (>= 5–7 yrs typically favors buying)',
    ],
    templateBody: (org, owner, period) =>
      `# 5-Year Housing Buy vs Rent Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Compares: Home Equity Net Selling Cost vs. S&P/Index Invested Down Payment\n- Key Sensitivity: Mortgage Rate vs. Home Appreciation.`,
    fields: [
      numField('homePrice', 'Purchase Price ($)', '500000'),
      numField('downPct', 'Down Payment (%)', '20'),
      numField('mortApr', '30-Yr Fixed Mortgage Rate (%)', '6.5'),
      numField('apprecPct', 'Annual Home Appreciation (%)', '4.0'),
      numField('monthlyRent', 'Comparable Monthly Rent ($)', '2750'),
      numField('investPct', 'Alternative Equity Investment Return (%)', '7.5'),
    ],
    compute: (i) => {
      const price = Math.max(10000, pNum(i, 'homePrice', 500000));
      const dpPct = Math.max(0, Math.min(100, pNum(i, 'downPct', 20))) / 100;
      const apr = Math.max(0, pNum(i, 'mortApr', 6.5)) / 100 / 12;
      const apprec = pNum(i, 'apprecPct', 4.0) / 100;
      const rent0 = Math.max(0, pNum(i, 'monthlyRent', 2750));
      const inv = pNum(i, 'investPct', 7.5) / 100;
      const down = price * dpPct;
      const loan0 = price - down;
      const n = 360;
      const pmt = apr > 0 ? (loan0 * (apr * Math.pow(1 + apr, n))) / (Math.pow(1 + apr, n) - 1) : loan0 / n;
      // Balance at month 60
      const bal60 = apr > 0 ? loan0 * ((Math.pow(1 + apr, n) - Math.pow(1 + apr, 60)) / (Math.pow(1 + apr, n) - 1)) : loan0 * (300 / 360);
      const valY5 = price * Math.pow(1 + apprec, 5);
      const sellNet = valY5 * 0.94 - bal60; // 6% selling cost
      const taxMaintY5 = price * 0.022 * 5;
      const buyCashOut = pmt * 60 + taxMaintY5 + price * 0.025;
      const rentPaid5 = rent0 * 12 * ((Math.pow(1.03, 5) - 1) / 0.03);
      const renterPortfolio = (down + price * 0.025) * Math.pow(1 + inv, 5);
      const buyNetWealth = sellNet - (buyCashOut - rentPaid5);
      const advantage = buyNetWealth - renterPortfolio;
      return {
        rows: [
          mkRow('5-Yr Net Advantage (Buy minus Rent)', fmtCurr(advantage), true, advantage >= 0 ? 'positive' : 'warning'),
          mkRow('Projected Home Equity Net Selling Cost', fmtCurr(sellNet)),
          mkRow('Monthly Mortgage P&I', fmtCurr(pmt)),
          mkRow('Renter Invested Portfolio @ Year 5', fmtCurr(renterPortfolio)),
        ],
        warnings: advantage < 0 ? ['Over a 5-year horizon at current mortgage/rent spread, renting + investing builds higher net wealth.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Stamp Duty & Registration Fee Est'),
    name: 'Stamp Duty & Registration Fee Est',
    sector: 'Real Estate',
    shortDescription: 'Model buyer transfer stamp duties, deed registration %, and legal closing surcharges by transaction value.',
    usageNote: 'Enter property agreement value, statutory stamp duty %, registration %, and municipal transfer surcharges.',
    benchmarkLabel: 'Total Government & Closing Fees ($)',
    defaultFloor: 0,
    defaultCeiling: 150000,
    checklistItems: [
      'Confirm first-time buyer or female co-owner stamp concession eligibility',
      'Check local municipal circle/guideline rate vs. contract price floor',
      'Add lender mortgage deed registration charge separately if financed',
      'Budget legal title search and escrow settlement disbursements',
      'Reserve closing cash in cleared liquid checking account >= 5 days prior',
    ],
    templateBody: (org, owner, period) =>
      `# Closing Stamp Duty & Deed Budget — ${org}\nOwner: ${owner} | Period: ${period}\n- Total Upfront Cash = Down Payment + Stamp Duty + Registration + Legal Fees.`,
    fields: [
      numField('value', 'Property Agreement / Valuation ($)', '320000'),
      numField('stampPct', 'Stamp Duty / Transfer Tax (%)', '5.0'),
      numField('regPct', 'Deed Registration Fee (%)', '1.0'),
      numField('legalFlat', 'Title Search & Legal Disbursements ($)', '1800'),
    ],
    compute: (i) => {
      const val = Math.max(0, pNum(i, 'value', 320000));
      const st = Math.max(0, pNum(i, 'stampPct', 5.0)) / 100;
      const rg = Math.max(0, pNum(i, 'regPct', 1.0)) / 100;
      const legal = Math.max(0, pNum(i, 'legalFlat', 1800));
      const stampAmt = val * st;
      const regAmt = val * rg;
      const total = stampAmt + regAmt + legal;
      const effPct = val > 0 ? (total / val) * 100 : 0;
      return {
        rows: [
          mkRow('Total Transfer & Closing Taxes', fmtCurr(total), true, 'neutral'),
          mkRow('Effective Closing Cost %', fmtPctVal(effPct), true),
          mkRow('Stamp Duty Amount', fmtCurr(stampAmt)),
          mkRow('Registration + Legal Fees', fmtCurr(regAmt + legal)),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Tenant Improvement Payback Calc'),
    name: 'Tenant Improvement Payback Calc',
    sector: 'Real Estate',
    shortDescription: 'Evaluate commercial landlord Tenant Improvement (TI) allowance payback period and net effective yield.',
    usageNote: 'Enter leased sq ft, TI allowance $/sq ft, base rent $/sq ft, lease term months, and leasing commission.',
    benchmarkLabel: 'TI + Commission Payback (Mo)',
    defaultFloor: 3,
    defaultCeiling: 48,
    checklistItems: [
      'Require corporate or personal guaranty covering unamortized TI balance',
      'Tie TI disbursement strictly to paid contractor lien waivers & inspections',
      'Ensure net effective rent after TI concession beats submarket hurdle',
      'Exclude movable tenant FF&E/signage from permanent building TI scope',
      'Amortize excess build-out over primary term if tenant seeks custom layout',
    ],
    templateBody: (org, owner, period) =>
      `# Commercial TI Allowance Underwriting — ${org}\nOwner: ${owner} | Period: ${period}\n- Guardrail: Keep upfront TI + Brokerage Commission payback <= 30% of primary lease term.`,
    fields: [
      numField('sqft', 'Leased Area (Sq Ft)', '4000', '1'),
      numField('tiPsf', 'TI Allowance ($ / sq ft)', '25'),
      numField('rentPsf', 'Annual NNN Base Rent ($ / sq ft)', '28'),
      numField('termMo', 'Primary Lease Term (Months)', '60', '1'),
      numField('commPct', 'Leasing Brokerage Commission (%)', '4'),
    ],
    compute: (i) => {
      const sqft = Math.max(1, pNum(i, 'sqft', 4000));
      const tiPsf = Math.max(0, pNum(i, 'tiPsf', 25));
      const rentPsf = Math.max(1, pNum(i, 'rentPsf', 28));
      const term = Math.max(1, pNum(i, 'termMo', 60));
      const commPct = Math.max(0, pNum(i, 'commPct', 4)) / 100;
      const totalTi = sqft * tiPsf;
      const grossTermRent = sqft * rentPsf * (term / 12);
      const commission = grossTermRent * commPct;
      const upfront = totalTi + commission;
      const monthlyRent = grossTermRent / term;
      const paybackMo = monthlyRent > 0 ? upfront / monthlyRent : 0;
      const effAnnualPsf = ((grossTermRent - upfront) / (term / 12)) / sqft;
      return {
        rows: [
          mkRow('Upfront TI + Commission Payback', `${fmtDec(paybackMo, 1)} months`, true, paybackMo > term * 0.35 ? 'warning' : 'positive'),
          mkRow('Net Effective Rent ($ / sq ft / yr)', fmtCurr(effAnnualPsf), true),
          mkRow('Total Landlord Upfront Outlay', fmtCurr(upfront)),
          mkRow('Gross Lease Contract Value', fmtCurr(grossTermRent)),
        ],
        warnings: paybackMo > term * 0.4 ? ['TI & commission eat >40% of lease term—shorten rent-free concessions or ask for longer term.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Escalating Lease Effective Rent'),
    name: 'Escalating Lease Effective Rent',
    sector: 'Real Estate',
    shortDescription: 'Compute ASC 842 straight-line effective monthly rent across multi-year annual escalations and free months.',
    usageNote: 'Enter Year-1 monthly rent, annual % escalation step, lease term in years, and initial rent-free abatement months.',
    benchmarkLabel: 'Straight-Line Effective Rent ($/mo)',
    defaultFloor: 500,
    defaultCeiling: 100000,
    checklistItems: [
      'Free rent abatement months deducted straight from total contractual cash',
      'ASC 842 / IFRS 16 straight-line expense schedule shared with controller',
      'Distinguish fixed % step bumps from uncapped CPI index escalators',
      'Check renewal option notice cutoff dates (typically 180–270 days prior)',
      'Verify CAM escalation base year matches lease commencement date',
    ],
    templateBody: (org, owner, period) =>
      `# Multi-Year Escalating Lease Schedule — ${org}\nOwner: ${owner} | Period: ${period}\n- Effective Monthly Rent = Total Net Contractual Payments / Total Term Months.`,
    fields: [
      numField('y1Monthly', 'Year 1 Base Monthly Rent ($)', '8500'),
      numField('escPct', 'Annual Escalation Bump (%)', '3.5'),
      numField('years', 'Lease Term (Years)', '5', '1'),
      numField('freeMo', 'Free Rent Abatement (Months)', '2', '0'),
    ],
    compute: (i) => {
      const m1 = Math.max(0, pNum(i, 'y1Monthly', 8500));
      const esc = Math.max(0, pNum(i, 'escPct', 3.5)) / 100;
      const yrs = Math.max(1, Math.min(30, Math.round(pNum(i, 'years', 5))));
      const freeMo = Math.max(0, Math.min(yrs * 12 - 1, pNum(i, 'freeMo', 2)));
      let totalCash = 0;
      let finalYearMonthly = m1;
      for (let y = 0; y < yrs; y++) {
        const moRent = m1 * Math.pow(1 + esc, y);
        finalYearMonthly = moRent;
        const paidMonths = y === 0 ? Math.max(0, 12 - freeMo) : 12;
        totalCash += moRent * paidMonths;
      }
      const effMonthly = totalCash / (yrs * 12);
      return {
        rows: [
          mkRow('Straight-Line Effective Monthly Rent', fmtCurr(effMonthly), true, 'positive'),
          mkRow(`Year ${yrs} Monthly Rent`, fmtCurr(finalYearMonthly)),
          mkRow('Total Contractual Cash Commitment', fmtCurr(totalCash), true),
          mkRow('Free-Rent Concession Value', fmtCurr(m1 * freeMo)),
        ],
        warnings: esc > 0.05 ? ['Annual escalation >5% compounds steeply—cap multi-year rent bumps or tie to CPI cap.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Airbnb Short-Term Break-Even Occ %'),
    name: 'Airbnb Short-Term Break-Even Occ %',
    sector: 'Real Estate',
    shortDescription: 'Find minimum monthly occupancy nights and percentage needed to cover STR mortgage, utilities, and cleaning.',
    usageNote: 'Input Average Daily Rate (ADR), platform + PM fee %, monthly fixed PITI/utilities, and variable turnover cost.',
    benchmarkLabel: 'Break-Even Occupancy (%)',
    defaultFloor: 20,
    defaultCeiling: 80,
    checklistItems: [
      'Dynamic pricing calendar synchronized cleanly across Airbnb, Vrbo & direct',
      'Local STR permit fees, hotel occupancy tax, and HOA rules verified',
      'Turnover laundry/cleaning buffer accounted if guest fee does not cover 100%',
      'Low-season off-peak occupancy stress checked separately from peak summer',
      'Reserve 8% gross bookings for furniture replacement and maintenance',
    ],
    templateBody: (org, owner, period) =>
      `# Short-Term Rental (STR) Break-Even Model — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Break-Even Nights = Monthly Fixed Overhead / Net Contribution per Night\n- Target Ceiling: Keep break-even occupancy <= 48% across a 30-day month.`,
    fields: [
      numField('adr', 'Average Daily Rate / ADR ($)', '215'),
      numField('fixedMo', 'Monthly Fixed PITI + Utilities ($)', '3100'),
      numField('feePct', 'Host Platform + Management Fee (%)', '18'),
      numField('varNight', 'Linen / Supplies Cost per Night ($)', '15'),
    ],
    compute: (i) => {
      const adr = Math.max(1, pNum(i, 'adr', 215));
      const fixed = Math.max(0, pNum(i, 'fixedMo', 3100));
      const fee = Math.max(0, Math.min(80, pNum(i, 'feePct', 18))) / 100;
      const varN = Math.max(0, pNum(i, 'varNight', 15));
      const netNight = adr * (1 - fee) - varN;
      const beNights = netNight > 0 ? fixed / netNight : 99;
      const beOccPct = (beNights / 30) * 100;
      const profitAt65 = netNight * (30 * 0.65) - fixed;
      return {
        rows: [
          mkRow('Break-Even Occupancy Rate', fmtPctVal(beOccPct), true, beOccPct <= 50 ? 'positive' : beOccPct <= 75 ? 'warning' : 'danger'),
          mkRow('Break-Even Booked Nights / Mo', `${fmtDec(beNights, 1)} / 30 nights`, true),
          mkRow('Net Margin per Occupied Night', fmtCurr(netNight)),
          mkRow('Est. Cash Flow @ 65% Occupancy', fmtCurr(profitAt65)),
        ],
        warnings: beOccPct > 65 ? ['Break-even occupancy >65% leaves thin seasonal margin—confirm market comps or lower debt load.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'FSI / FAR Buildable Floor Area'),
    name: 'FSI / FAR Buildable Floor Area',
    sector: 'Real Estate',
    shortDescription: 'Compute maximum permitted gross buildable floor area, ground coverage footprint, and typical story count.',
    usageNote: 'Enter plot land area (sq ft or sq m), municipal Floor Area Ratio (FAR/FSI), and maximum ground coverage %.',
    benchmarkLabel: 'Max Buildable Floor Area',
    defaultFloor: 500,
    defaultCeiling: 1000000,
    checklistItems: [
      'Confirm road-width setback bonus or TDR rules with city zoning code',
      'Check exemptions for basement parking, stairwells, and mechanical shafts',
      'Validate height limit aircraft/fire-code restrictions against implied floors',
      'Verify minimum open green space and permeable site drainage ratio',
      'Compute net leasable / saleable efficiency (typically 75%–85% of GFA)',
    ],
    templateBody: (org, owner, period) =>
      `# Zoning FAR / FSI Capacity Brief — ${org}\nOwner: ${owner} | Period: ${period}\n- Max GFA = Plot Land Area × Permitted FAR/FSI\n- Implied Stories = Max GFA / Permitted Ground Footprint.`,
    fields: [
      numField('plotArea', 'Net Plot Area (sq ft)', '10000', '1'),
      numField('far', 'Permitted FAR / FSI Ratio', '2.5', '0.1'),
      numField('groundCovPct', 'Max Ground Coverage (%)', '45'),
      numField('effPct', 'Net Saleable Efficiency (% of GFA)', '80'),
    ],
    compute: (i) => {
      const plot = Math.max(1, pNum(i, 'plotArea', 10000));
      const far = Math.max(0.1, pNum(i, 'far', 2.5));
      const cov = Math.max(5, Math.min(100, pNum(i, 'groundCovPct', 45))) / 100;
      const eff = Math.max(30, Math.min(100, pNum(i, 'effPct', 80))) / 100;
      const maxGfa = plot * far;
      const maxFootprint = plot * cov;
      const impliedFloors = maxGfa / maxFootprint;
      const netSaleable = maxGfa * eff;
      return {
        rows: [
          mkRow('Max Gross Buildable Area (GFA)', `${fmtDec(maxGfa, 0)} sq ft`, true, 'positive'),
          mkRow('Estimated Net Saleable Area', `${fmtDec(netSaleable, 0)} sq ft`, true),
          mkRow('Max Single-Floor Ground Footprint', `${fmtDec(maxFootprint, 0)} sq ft`),
          mkRow('Typical Implied Storeys @ Max Footprint', `${fmtDec(impliedFloors, 1)} floors`),
        ],
        warnings: [],
      };
    },
  },
  {
    id: slugifyTopic('Real Estate', 'Home Renovation ROI & Equity Est'),
    name: 'Home Renovation ROI & Equity Est',
    sector: 'Real Estate',
    shortDescription: 'Model rehab renovation budget against expected After-Repair Value (ARV) spread and MAO flip ceiling.',
    usageNote: 'Enter purchase price, rehab budget, holding + selling closing %, and conservative comp-supported ARV.',
    benchmarkLabel: 'Projected Flip ROI (%)',
    defaultFloor: 10,
    defaultCeiling: 60,
    checklistItems: [
      'ARV verified using >= 3 sold comps within 0.5 miles over last 90 days',
      'Rehab estimate includes 15% hidden structural/permit contingency',
      'Hard money / bridge loan points and 5-month carry interest included',
      'Listing realtor + buyer closing concessions (~8% ARV) deducted',
      'Enforce 70% Rule Maximum Allowable Offer discipline before bidding',
    ],
    templateBody: (org, owner, period) =>
      `# Fix & Flip Underwriting Sheet — ${org}\nOwner: ${owner} | Period: ${period}\n- 70% Rule Ceiling: MAO = (ARV × 0.70) - Rehab Budget\n- Guardrail: Require >= 15% net cash ROI to absorb market delays.`,
    fields: [
      numField('arv', 'After-Repair Value ARV ($)', '420000'),
      numField('purchase', 'Purchase Acquisition Price ($)', '245000'),
      numField('rehab', 'All-In Rehab + 15% Buffer ($)', '62000'),
      numField('holdSellPct', 'Holding + Selling Fees (% of ARV)', '10'),
    ],
    compute: (i) => {
      const arv = Math.max(1, pNum(i, 'arv', 420000));
      const buy = Math.max(1, pNum(i, 'purchase', 245000));
      const rehab = Math.max(0, pNum(i, 'rehab', 62000));
      const costPct = Math.max(0, Math.min(35, pNum(i, 'holdSellPct', 10))) / 100;
      const fees = arv * costPct;
      const totalIn = buy + rehab;
      const netProfit = arv - totalIn - fees;
      const roiPct = totalIn > 0 ? (netProfit / totalIn) * 100 : 0;
      const mao70 = arv * 0.7 - rehab;
      return {
        rows: [
          mkRow('Projected Net Cash ROI', fmtPctVal(roiPct), true, roiPct >= 15 ? 'positive' : roiPct >= 8 ? 'neutral' : 'warning'),
          mkRow('Estimated Net Flip Profit', fmtCurr(netProfit), true),
          mkRow('70% Rule Max Allowable Offer (MAO)', fmtCurr(mao70)),
          mkRow('Holding & Exit Fees', fmtCurr(fees)),
        ],
        warnings: buy > mao70 ? [`Acquisition exceeds 70% Rule ceiling (${fmtCurr(mao70)}) by ${fmtCurr(buy - mao70)}—thin safety spread.`] : [],
      };
    },
  },

  // ==================== 14. PROJECT MANAGEMENT (10) ====================
  {
    id: slugifyTopic('Project Management', 'Earned Value Management (CPI & SPI)'),
    name: 'Earned Value Management (CPI & SPI)',
    sector: 'Project Management',
    shortDescription: 'Calculate Cost Performance Index (CPI), Schedule Performance Index (SPI), and variances from PV, EV, AC.',
    usageNote: 'Enter Planned Value (PV), Earned Value (EV) of completed work, and Actual Cost (AC) incurred to date.',
    benchmarkLabel: 'Cost Performance Index (CPI)',
    defaultFloor: 0.9,
    defaultCeiling: 1.3,
    checklistItems: [
      'Work Breakdown Structure (WBS) baselines frozen before sprint kickoff',
      'Earned Value credited strictly on verified "Done" deliverable gates',
      'CPI or SPI dropping below 0.90 triggers executive recovery review',
      'Time-tracking labor actuals reconciled cleanly against AC invoices',
      'Change orders update PV/BAC formally via Change Control Board',
    ],
    templateBody: (org, owner, period) =>
      `# EVM Project Control Dashboard — ${org}\nOwner: ${owner} | Period: ${period}\n- CPI = EV / AC (>= 1.0 Under Budget)\n- SPI = EV / PV (>= 1.0 Ahead of Schedule)`,
    fields: [
      numField('pv', 'Planned Value PV ($)', '120000'),
      numField('ev', 'Earned Value EV ($)', '108000'),
      numField('ac', 'Actual Cost AC ($)', '118000'),
    ],
    compute: (i) => {
      const pv = Math.max(1, pNum(i, 'pv', 120000));
      const ev = Math.max(0, pNum(i, 'ev', 108000));
      const ac = Math.max(1, pNum(i, 'ac', 118000));
      const cpi = ev / ac;
      const spi = ev / pv;
      const cv = ev - ac;
      const sv = ev - pv;
      return {
        rows: [
          mkRow('Cost Performance Index (CPI)', fmtDec(cpi, 2), true, cpi >= 1 ? 'positive' : cpi >= 0.9 ? 'neutral' : 'warning'),
          mkRow('Schedule Performance Index (SPI)', fmtDec(spi, 2), true, spi >= 1 ? 'positive' : spi >= 0.9 ? 'neutral' : 'warning'),
          mkRow('Cost Variance (CV = EV - AC)', fmtCurr(cv)),
          mkRow('Schedule Variance (SV = EV - PV)', fmtCurr(sv)),
        ],
        warnings: cpi < 0.9 || spi < 0.9 ? ['EVM index below 0.90 threshold—evaluate scope trade-offs or resource reallocation.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Critical Path Slack / Float Checker'),
    name: 'Critical Path Slack / Float Checker',
    sector: 'Project Management',
    shortDescription: 'Calculate Total Float, Early Finish, and Late Start to pinpoint zero-slack critical path bottlenecks.',
    usageNote: 'Enter Early Start (ES), Task Duration, Late Finish (LF) allowed before project slip, and buffer threshold.',
    benchmarkLabel: 'Task Total Float (Days)',
    defaultFloor: 0,
    defaultCeiling: 20,
    checklistItems: [
      'Zero-float tasks (Slack <= 0) monitored daily in team standup',
      'External vendor dependencies padded with explicit feeding buffers',
      'No parallel critical tasks share the exact same bottleneck specialist',
      'Float consumed >50% escalates dependency review immediately',
      'Milestone dates locked cleanly against contractual launch penalties',
    ],
    templateBody: (org, owner, period) =>
      `# Critical Path Float Check — ${org}\nOwner: ${owner} | Period: ${period}\n- Total Float = Late Finish (LF) - Early Finish (EF)\n- Status: Float <= 0 indicates Critical Path dependency.`,
    fields: [
      numField('es', 'Early Start Day (ES)', '10', '0'),
      numField('dur', 'Task Duration (Days)', '8', '1'),
      numField('lf', 'Latest Allowable Finish Day (LF)', '20', '1'),
    ],
    compute: (i) => {
      const es = Math.max(0, pNum(i, 'es', 10));
      const dur = Math.max(1, pNum(i, 'dur', 8));
      const lf = Math.max(0, pNum(i, 'lf', 20));
      const ef = es + dur;
      const ls = lf - dur;
      const totalFloat = lf - ef;
      const isCrit = totalFloat <= 0;
      return {
        rows: [
          mkRow('Task Total Float / Slack', `${fmtDec(totalFloat, 0)} days`, true, isCrit ? 'danger' : totalFloat <= 2 ? 'warning' : 'positive'),
          mkRow('Critical Path Status', isCrit ? 'CRITICAL PATH (Zero Buffer)' : 'Non-Critical (Has Slack)', true),
          mkRow('Early Finish (EF) / Late Start (LS)', `Day ${ef} / Day ${ls}`),
        ],
        warnings: totalFloat < 0 ? [`Negative float (${totalFloat}d): task already slips milestone unless duration is crashed or fast-tracked.`] : isCrit ? ['Zero float: any 1-day slip delays the final milestone date directly.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Brooks Law Communication Channels'),
    name: 'Brooks Law Communication Channels',
    sector: 'Project Management',
    shortDescription: 'Calculate N(N-1)/2 human coordination paths and onboarding tax as engineering pod headcount grows.',
    usageNote: 'Compare current team headcount vs. proposed larger team size and weekly sync hours per path.',
    benchmarkLabel: 'Communication Channels (Pairs)',
    defaultFloor: 3,
    defaultCeiling: 120,
    checklistItems: [
      'Two-pizza squad ceiling kept at 5–8 engineers per autonomous pod',
      'Sub-teams split cleanly along well-defined API ownership boundaries',
      'Shared RFCs and async docs replace all-hands alignment syncs',
      'Adding headcount late in delivery paired with explicit ramp-up lag',
      'Track coordination hours vs. net maker coding capacity quarterly',
    ],
    templateBody: (org, owner, period) =>
      `# Brooks Law Team Scaling Check — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Pairwise Channels = N × (N - 1) / 2\n- Guideline: Split pods above 8–9 contributors to prevent coordination drag.`,
    fields: [
      numField('currentN', 'Current Team Size (People)', '6', '1'),
      numField('newN', 'Proposed Team Size (People)', '12', '1'),
      numField('hrsPerPath', 'Weekly Sync Overhead / Path (Hrs)', '0.25', '0.05'),
    ],
    compute: (i) => {
      const n1 = Math.max(1, Math.round(pNum(i, 'currentN', 6)));
      const n2 = Math.max(1, Math.round(pNum(i, 'newN', 12)));
      const hrs = Math.max(0, pNum(i, 'hrsPerPath', 0.25));
      const ch1 = (n1 * (n1 - 1)) / 2;
      const ch2 = (n2 * (n2 - 1)) / 2;
      const deltaCh = ch2 - ch1;
      const overheadHrs = ch2 * hrs;
      return {
        rows: [
          mkRow('New Communication Channels', `${fmtDec(ch2, 0)} pairs`, true, ch2 > 36 ? 'warning' : 'positive'),
          mkRow('Channel Surge vs Current', `+${fmtDec(deltaCh, 0)} new links (from ${ch1})`, true),
          mkRow('Est. Total Team Alignment Hours/Wk', `${fmtDec(overheadHrs, 1)} hrs/wk`),
          mkRow('Average Alignment Load / Person', `${fmtDec(overheadHrs / n2, 1)} hrs/wk`),
        ],
        warnings: n2 > 9 ? ['Squad >9 people crosses 36 pairwise channels—split into independent API-owning two-pizza pods.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'WSJF Priority Backlog Scorer'),
    name: 'WSJF Priority Backlog Scorer',
    sector: 'Project Management',
    shortDescription: 'Rank SAFe backlog epics transparently via Weighted Shortest Job First (Cost of Delay / Job Size).',
    usageNote: 'Score User-Business Value, Time Criticality, Risk Reduction/OE (1–20 Fibonacci), and Job Duration.',
    benchmarkLabel: 'WSJF Priority Score',
    defaultFloor: 1,
    defaultCeiling: 30,
    checklistItems: [
      'Modified Fibonacci scale (1,2,3,5,8,13,20) applied consistently by PM',
      'Small quick-win jobs prioritized ahead of bloated low-urgency epics',
      'Cost of Delay components scored collaboratively across Product & Ops',
      'Tie-breakers favor lower job size to improve weekly release throughput',
      'WSJF queue re-scored cleanly ahead of each quarterly PI planning',
    ],
    templateBody: (org, owner, period) =>
      `# WSJF Backlog Scoring Card — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: WSJF = (User Value + Time Criticality + Risk/OE) / Job Size\n- Rule: Execute highest WSJF score first to maximize value velocity.`,
    fields: [
      numField('bizVal', 'User-Business Value (1–20)', '13', '1'),
      numField('timeCrit', 'Time Criticality (1–20)', '8', '1'),
      numField('riskOp', 'Risk Reduction / Opportunity (1–20)', '5', '1'),
      numField('jobSize', 'Estimated Job Size / Duration (1–20)', '3', '1'),
    ],
    compute: (i) => {
      const bv = Math.max(1, pNum(i, 'bizVal', 13));
      const tc = Math.max(1, pNum(i, 'timeCrit', 8));
      const ro = Math.max(1, pNum(i, 'riskOp', 5));
      const size = Math.max(1, pNum(i, 'jobSize', 3));
      const cod = bv + tc + ro;
      const wsjf = cod / size;
      return {
        rows: [
          mkRow('WSJF Priority Score', fmtDec(wsjf, 2), true, wsjf >= 6 ? 'positive' : 'neutral'),
          mkRow('Total Cost of Delay (CoD)', `${fmtDec(cod, 0)} points`, true),
          mkRow('Priority Band', wsjf >= 8 ? 'P1 — Immediate Next Sprint' : wsjf >= 4 ? 'P2 — Upcoming Backlog' : 'P3 — Defer / De-scope'),
        ],
        warnings: size >= 13 && wsjf < 3 ? ['Large job with weak WSJF—break epic into smaller deliverable thin-slices first.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Bug Triage SLA Capacity Reserve'),
    name: 'Bug Triage SLA Capacity Reserve',
    sector: 'Project Management',
    shortDescription: 'Allocate sprint engineering points cleanly for unplanned support defects, P1 incidents, and SRE toil.',
    usageNote: 'Enter total sprint team story points, incoming weekly bug SLA points, and safety buffer percentage.',
    benchmarkLabel: 'Unplanned Bug Reserve (%)',
    defaultFloor: 5,
    defaultCeiling: 35,
    checklistItems: [
      'Unplanned support interrupt work explicitly carved out before sprint commit',
      'Rotating bug-marshal role shields feature developers from context switches',
      'Incident SLAs (P1 4h, P2 48h) mapped accurately to team headcount',
      'Support bug trend exceeding 25% triggers tech-debt stabilization sprint',
      'Feature roadmap commitments communicate net available capacity cleanly',
    ],
    templateBody: (org, owner, period) =>
      `# Sprint Interrupt Capacity Allocation — ${org}\nOwner: ${owner} | Period: ${period}\n- Gross Velocity: Total Dev Days / Points\n- Guardrail: Hold bug interrupt tax <= 20% of sprint capacity.`,
    fields: [
      numField('grossPts', 'Gross Team Sprint Capacity (Points)', '80', '1'),
      numField('bugPts', 'Trailing 3-Sprint Avg Bug Load (Pts)', '14', '0'),
      numField('techDebtPct', 'Mandatory Refactoring Share (%)', '15'),
    ],
    compute: (i) => {
      const gross = Math.max(1, pNum(i, 'grossPts', 80));
      const bugs = Math.max(0, pNum(i, 'bugPts', 14));
      const debt = Math.max(0, Math.min(80, pNum(i, 'techDebtPct', 15))) / 100;
      const bugPct = (bugs / gross) * 100;
      const debtPts = gross * debt;
      const netFeaturePts = Math.max(0, gross - bugs - debtPts);
      return {
        rows: [
          mkRow('Net Feature Roadmap Capacity', `${fmtDec(netFeaturePts, 1)} pts`, true, 'positive'),
          mkRow('Unplanned Bug Reserve %', fmtPctVal(bugPct), true, bugPct > 25 ? 'warning' : 'neutral'),
          mkRow('Tech Debt Allocation', `${fmtDec(debtPts, 1)} pts`),
          mkRow('Total Non-Feature Buffer', `${fmtPctVal(((bugs + debtPts) / gross) * 100)}`),
        ],
        warnings: bugPct > 25 ? ['Bug reserve exceeds 25%—schedule dedicated stabilization fixes to protect feature velocity.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Estimate at Completion (EAC) Predictor'),
    name: 'Estimate at Completion (EAC) Predictor',
    sector: 'Project Management',
    shortDescription: 'Forecast final project budget at completion (EAC) and To-Complete CPI across BAC, EV, and AC.',
    usageNote: 'Enter Total Approved Budget (BAC), Earned Value (EV), and Actual Cost (AC) to model three EAC formulas.',
    benchmarkLabel: 'Typical CPI EAC Forecast ($)',
    defaultFloor: 1000,
    defaultCeiling: 10000000,
    checklistItems: [
      'Verify whether cost overrun stems from one-time anomaly or systemic burn',
      'Compute TCPI (To-Complete Performance Index) to assess recovery feasibility',
      'TCPI > 1.15 flagged early as unrealistically aggressive without scope cuts',
      'Include remaining contractor purchase commitments inside AC',
      'Submit formal contingency draw request when VAC drops below -10%',
    ],
    templateBody: (org, owner, period) =>
      `# EAC Budget Forecast Review — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard CPI Formula: EAC = BAC / CPI\n- Metric: Variance at Completion (VAC) = BAC - EAC.`,
    fields: [
      numField('bac', 'Total Approved Budget at Completion BAC ($)', '500000'),
      numField('ev', 'Earned Value to Date EV ($)', '210000'),
      numField('ac', 'Actual Cost Spent to Date AC ($)', '245000'),
    ],
    compute: (i) => {
      const bac = Math.max(1, pNum(i, 'bac', 500000));
      const ev = Math.max(0, pNum(i, 'ev', 210000));
      const ac = Math.max(1, pNum(i, 'ac', 245000));
      const cpi = ev / ac;
      const eacCpi = cpi > 0 ? bac / cpi : bac * 2;
      const eacAtypical = ac + (bac - ev);
      const vac = bac - eacCpi;
      const tcpi = bac - ac > 0 ? (bac - ev) / (bac - ac) : 9.99;
      return {
        rows: [
          mkRow('Projected EAC (Current CPI Trend)', fmtCurr(eacCpi), true, vac < -bac * 0.1 ? 'warning' : 'neutral'),
          mkRow('Projected Overrun / Savings (VAC)', fmtCurr(vac), true),
          mkRow('Required Recovery TCPI', `${fmtDec(tcpi, 2)} (Current CPI ${fmtDec(cpi, 2)})`),
          mkRow('Optimistic EAC (One-Time Variance)', fmtCurr(eacAtypical)),
        ],
        warnings: tcpi > 1.15 ? [`TCPI ${fmtDec(tcpi, 2)} requires unrealistic >15% cost efficiency improvement—escalate budget or trim scope.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'RICE Feature Prioritization Scorer'),
    name: 'RICE Feature Prioritization Scorer',
    sector: 'Project Management',
    shortDescription: 'Score product roadmap features objectively using Intercom RICE (Reach × Impact × Confidence / Effort).',
    usageNote: 'Enter users reached/quarter, Impact tier (0.25–3), Confidence %, and Person-Months effort.',
    benchmarkLabel: 'RICE Score',
    defaultFloor: 10,
    defaultCeiling: 10000,
    checklistItems: [
      'Reach anchored strictly to real quarterly active user cohort counts',
      'Impact scale standardized (3=Massive, 2=High, 1=Medium, 0.5=Low)',
      'Unvalidated guesses discounted cleanly using Confidence <= 50%',
      'Effort captures design + backend + QA + rollout person-months',
      'Keep scoring criteria calibrated quarterly across PM pods',
    ],
    templateBody: (org, owner, period) =>
      `# RICE Product Prioritization Matrix — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: RICE = (Reach × Impact × Confidence%) / Person-Months Effort.`,
    fields: [
      numField('reach', 'Estimated Quarterly Reach (Users)', '4500', '1'),
      selField('impact', 'Customer Impact Multiplier', '2', [
        { value: '3', label: '3.0 (Massive Impact)' },
        { value: '2', label: '2.0 (High Impact)' },
        { value: '1', label: '1.0 (Medium Impact)' },
        { value: '0.5', label: '0.5 (Low Impact)' },
      ]),
      numField('confPct', 'Estimate Confidence (%)', '80'),
      numField('effort', 'Total Engineering + Design (Person-Mo)', '1.5', '0.25'),
    ],
    compute: (i) => {
      const reach = Math.max(1, pNum(i, 'reach', 4500));
      const imp = Math.max(0.25, pNum(i, 'impact', 2));
      const conf = Math.max(10, Math.min(100, pNum(i, 'confPct', 80))) / 100;
      const eff = Math.max(0.1, pNum(i, 'effort', 1.5));
      const rice = (reach * imp * conf) / eff;
      return {
        rows: [
          mkRow('Final RICE Priority Score', fmtDec(rice, 0), true, 'positive'),
          mkRow('Confidence-Adjusted Impacted Users', fmtDec(reach * conf, 0)),
          mkRow('Value Efficiency / Effort Week', fmtDec(rice / 4.33, 0)),
        ],
        warnings: conf < 0.6 ? ['Low confidence (<60%)—run a quick prototype or customer interview sprint before committing engineering months.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Meeting Cost & Focus Time Calculator'),
    name: 'Meeting Cost & Focus Time Calculator',
    sector: 'Project Management',
    shortDescription: 'Quantify fully-burdened salary spend and annualized focus-hour drain of recurring team meetings.',
    usageNote: 'Enter attendee count, meeting minutes, weekly frequency, and average burdened hourly compensation.',
    benchmarkLabel: 'Annual Meeting Spend ($)',
    defaultFloor: 0,
    defaultCeiling: 250000,
    checklistItems: [
      'Require written agenda + decision owner 24h prior or auto-cancel meeting',
      'Convert recurring status readouts into async Loom / Slack summaries',
      'Include post-meeting context-switch recovery penalty for makers',
      'Limit attendance strictly to decision-makers and active contributors',
      'Prune zombie recurring calendar invites every quarter',
    ],
    templateBody: (org, owner, period) =>
      `# Meeting Overhead Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Every 1h recurring 8-person sync consumes ~416 person-hours annually.\n- Target: Keep non-maker alignment load < 20% of weekly focus time.`,
    fields: [
      numField('attendees', 'Number of Attendees', '9', '1'),
      numField('mins', 'Meeting Duration (Minutes)', '60', '5'),
      numField('freqYr', 'Occurrences per Year', '50', '1'),
      numField('hourly', 'Avg Burdened Hourly Rate ($/hr)', '85'),
    ],
    compute: (i) => {
      const att = Math.max(1, pNum(i, 'attendees', 9));
      const mins = Math.max(5, pNum(i, 'mins', 60));
      const freq = Math.max(1, pNum(i, 'freqYr', 50));
      const rate = Math.max(0, pNum(i, 'hourly', 85));
      const hrsSingle = (att * mins) / 60;
      const costSingle = hrsSingle * rate;
      const annualCost = costSingle * freq;
      const annualHrs = hrsSingle * freq;
      return {
        rows: [
          mkRow('Annual Salary Cost of Meeting Series', fmtCurr(annualCost), true, annualCost > 25000 ? 'warning' : 'neutral'),
          mkRow('Single Session Cost', fmtCurr(costSingle), true),
          mkRow('Annual Focus Time Consumed', `${fmtDec(annualHrs, 0)} person-hours`),
        ],
        warnings: annualCost > 30000 ? ['High-cost recurring sync (>$30k/yr)—audit whether status updates can move to async docs.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Release Cutover Rollback Window'),
    name: 'Release Cutover Rollback Window',
    sector: 'Project Management',
    shortDescription: 'Verify deployment steps, DB migration, smoke tests, and emergency rollback point fit your maintenance window.',
    usageNote: 'Enter total approved maintenance window (mins) alongside pre-checks, deploy, smoke tests, and rollback time.',
    benchmarkLabel: 'Go/No-Go Reserve Buffer (Min)',
    defaultFloor: 15,
    defaultCeiling: 120,
    checklistItems: [
      'Point-in-time DB snapshot confirmed valid before running schema DDL',
      'Explicit Go/No-Go rollback timestamp agreed across SRE & Product lead',
      'Smoke tests verify core checkout/auth flows inside production slice',
      'Feature flags allow instant sub-minute toggle without binary redeploy',
      'Customer status page notice scheduled >= 48 hours ahead if downtime occurs',
    ],
    templateBody: (org, owner, period) =>
      `# Release Cutover Runbook Timing — ${org}\nOwner: ${owner} | Period: ${period}\n- Safe Go/No-Go Deadline = Total Window - Rollback Duration\n- Guardrail: Keep >= 20% emergency contingency buffer.`,
    fields: [
      numField('windowMin', 'Approved Maintenance Window (Min)', '120', '10'),
      numField('deployMin', 'Backup + Code + Schema Deploy (Min)', '45', '1'),
      numField('smokeMin', 'Verification & Smoke Tests (Min)', '25', '1'),
      numField('rollbackMin', 'Worst-Case Rollback Execution (Min)', '30', '1'),
    ],
    compute: (i) => {
      const win = Math.max(10, pNum(i, 'windowMin', 120));
      const dep = Math.max(0, pNum(i, 'deployMin', 45));
      const smoke = Math.max(0, pNum(i, 'smokeMin', 25));
      const rb = Math.max(0, pNum(i, 'rollbackMin', 30));
      const usedWithRollback = dep + smoke + rb;
      const reserve = win - usedWithRollback;
      const goNoGoAt = win - rb;
      return {
        rows: [
          mkRow('Safety Contingency Buffer Left', `${fmtDec(reserve, 0)} mins`, true, reserve < 10 ? 'danger' : reserve < 20 ? 'warning' : 'positive'),
          mkRow('Mandatory Go/No-Go Cutoff', `T + ${fmtDec(goNoGoAt, 0)} mins`, true),
          mkRow('Nominal Forward Deploy Time', `${fmtDec(dep + smoke, 0)} mins`),
        ],
        warnings: reserve < 0 ? ['Deploy + Smoke + Rollback exceeds maintenance window—request wider slot or stage blue-green swap!'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Project Management', 'Multitasking Context-Switch Loss'),
    name: 'Multitasking Context-Switch Loss',
    sector: 'Project Management',
    shortDescription: 'Model Weinberg effective delivery capacity lost when contributors juggle concurrent projects simultaneously.',
    usageNote: 'Choose concurrent active project count per contributor to view effective value time vs. cognitive switch drag.',
    benchmarkLabel: 'Effective Value Output (%)',
    defaultFloor: 50,
    defaultCeiling: 100,
    checklistItems: [
      'Cap active Work-in-Progress (WIP) per engineer to <= 2 concurrent threads',
      'Finish & ship current priority before pulling fresh backlog stories',
      'Batch code reviews and Slack triage into fixed twice-daily windows',
      'Measure cycle time drop alongside strict WIP limits',
      'Protect deep-work no-meeting morning blocks across maker pods',
    ],
    templateBody: (org, owner, period) =>
      `# WIP & Context-Switch Capacity Audit — ${org}\nOwner: ${owner} | Period: ${period}\n- Gerald Weinberg Rule: Each concurrent project above 1 levies ~20% switching overhead.\n- Best Practice: Enforce max WIP = 1–2 items per maker.`,
    fields: [
      numField('projects', 'Concurrent Active Projects / Person', '4', '1'),
      numField('teamSize', 'Contributors in Pod', '8', '1'),
      numField('weeklyHrs', 'Nominal Work Hours / Week', '40', '1'),
    ],
    compute: (i) => {
      const p = Math.max(1, Math.round(pNum(i, 'projects', 4)));
      const team = Math.max(1, pNum(i, 'teamSize', 8));
      const hrs = Math.max(1, pNum(i, 'weeklyHrs', 40));
      // Classic Weinberg table approximation: N=1->100%, N=2->80%, N=3->60%, N=4->40%, N>=5->max(15, 100 - (N-1)*20)
      const lossPct = Math.min(80, Math.max(0, (p - 1) * 20));
      const effPct = 100 - lossPct;
      const effectiveTeamHrs = (team * hrs * effPct) / 100;
      const perProjectHrs = effectiveTeamHrs / p;
      return {
        rows: [
          mkRow('Effective Value-Creating Capacity', fmtPctVal(effPct), true, effPct >= 80 ? 'positive' : effPct >= 60 ? 'warning' : 'danger'),
          mkRow('Context-Switch Overhead Loss', fmtPctVal(lossPct), true),
          mkRow('Net Productive Hours / Project / Wk', `${fmtDec(perProjectHrs, 1)} hrs`),
        ],
        warnings: p >= 3 ? [`At ${p} concurrent projects, ${lossPct}% of weekly engineering time evaporates to task switching—enforce WIP limits!`] : [],
      };
    },
  },

  // ==================== 15. LOGISTICS (10) ====================
  {
    id: slugifyTopic('Logistics', 'Pallet Ti-Hi Layer & Load Optimizer'),
    name: 'Pallet Ti-Hi Layer & Load Optimizer',
    sector: 'Logistics',
    shortDescription: 'Calculate cartons per tier (Ti), vertical layers high (Hi), and total palletized cube utilization cleanly.',
    usageNote: 'Enter pallet base footprint (48×40 GMA), max stack height, carton L×W×H, and box weight to check capacity.',
    benchmarkLabel: 'Total Cartons / Pallet',
    defaultFloor: 10,
    defaultCeiling: 400,
    checklistItems: [
      'Avoid carton overhang >0.5 inch beyond pallet deck edges',
      'Verify top-layer crush strength (ECT) handles stacked column weight',
      'Interlock alternating Ti patterns or apply corner boards + stretch wrap',
      'Keep loaded pallet total height <= 60–72 in for double-deck ocean/LTL',
      'Check gross pallet weight remains well within standard 2,500 lb forklift limit',
    ],
    templateBody: (org, owner, period) =>
      `# Pallet Ti-Hi Configuration Spec — ${org}\nOwner: ${owner} | Period: ${period}\n- Standard GMA Pallet: 48" × 40" | Max Stack Height: 60" net freight\n- Ti = Max boxes fitted per footprint | Hi = Vertical tiers.`,
    fields: [
      numField('pLen', 'Pallet Length (in)', '48', '1'),
      numField('pWid', 'Pallet Width (in)', '40', '1'),
      numField('maxStackH', 'Max Freight Stack Height (in)', '60', '1'),
      numField('cLen', 'Carton Length (in)', '16', '1'),
      numField('cWid', 'Carton Width (in)', '12', '1'),
      numField('cHgt', 'Carton Height (in)', '10', '1'),
      numField('cWt', 'Carton Gross Weight (lb)', '22', '0.5'),
    ],
    compute: (i) => {
      const pL = Math.max(1, pNum(i, 'pLen', 48));
      const pW = Math.max(1, pNum(i, 'pWid', 40));
      const maxH = Math.max(1, pNum(i, 'maxStackH', 60));
      const cL = Math.max(1, pNum(i, 'cLen', 16));
      const cW = Math.max(1, pNum(i, 'cWid', 12));
      const cH = Math.max(1, pNum(i, 'cHgt', 10));
      const cWt = Math.max(0.1, pNum(i, 'cWt', 22));
      const fitA = Math.floor(pL / cL) * Math.floor(pW / cW);
      const fitB = Math.floor(pL / cW) * Math.floor(pW / cL);
      const ti = Math.max(1, Math.max(fitA, fitB));
      const hi = Math.max(1, Math.floor(maxH / cH));
      const totalBoxes = ti * hi;
      const cargoWt = totalBoxes * cWt + 45;
      const areaEff = ((ti * cL * cW) / (pL * pW)) * 100;
      return {
        rows: [
          mkRow('Total Cartons per Pallet (Ti × Hi)', `${totalBoxes} boxes (${ti} Ti × ${hi} Hi)`, true, areaEff >= 80 ? 'positive' : 'neutral'),
          mkRow('Deck Footprint Utilization', fmtPctVal(Math.min(100, areaEff)), true),
          mkRow('Gross Loaded Weight (incl. 45lb wood)', `${fmtDec(cargoWt, 0)} lb`),
        ],
        warnings: cargoWt > 2500 ? ['Loaded pallet exceeds 2,500 lb standard handling threshold—reduce Hi tiers or verify rack rating.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'LTL Freight Density & Class Helper'),
    name: 'LTL Freight Density & Class Helper',
    sector: 'Logistics',
    shortDescription: 'Compute palletized PCF (lb/ft³) cargo density to determine estimated NMFC US LTL freight class.',
    usageNote: 'Enter overall palletized L×W×H including wood skid height and gross shipment weight in pounds.',
    benchmarkLabel: 'Cargo Density (lb / ft³)',
    defaultFloor: 2,
    defaultCeiling: 50,
    checklistItems: [
      'Measure height from warehouse floor to highest carton peak (include pallet)',
      'Double-check gross weight on calibrated floor scale to dodge re-weigh fees',
      'List NMFC density sub-tier clearly on Bill of Lading (BOL)',
      'Take timestamped dimensions photo before LTL carrier pickup',
      'Compare FAK (Freight All Kinds) contract bracket against density class',
    ],
    templateBody: (org, owner, period) =>
      `# LTL Density & NMFC Class Check — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Cubic Ft = (L × W × H) / 1728 | Density (PCF) = Gross Weight / Cubic Ft\n- Note: Higher PCF density lowers LTL shipping class and tariff.`,
    fields: [
      numField('len', 'Palletized Length (in)', '48', '1'),
      numField('wid', 'Palletized Width (in)', '40', '1'),
      numField('hgt', 'Palletized Height incl. Skid (in)', '54', '1'),
      numField('wtLb', 'Gross Shipment Weight (lb)', '920', '1'),
    ],
    compute: (i) => {
      const l = Math.max(1, pNum(i, 'len', 48));
      const w = Math.max(1, pNum(i, 'wid', 40));
      const h = Math.max(1, pNum(i, 'hgt', 54));
      const wt = Math.max(1, pNum(i, 'wtLb', 920));
      const cuFt = (l * w * h) / 1728;
      const pcf = wt / cuFt;
      const nmfcClass =
        pcf >= 50 ? '50' :
        pcf >= 35 ? '55' :
        pcf >= 30 ? '60' :
        pcf >= 22.5 ? '65' :
        pcf >= 15 ? '70' :
        pcf >= 13.5 ? '77.5' :
        pcf >= 12 ? '85' :
        pcf >= 10.5 ? '92.5' :
        pcf >= 9 ? '100' :
        pcf >= 8 ? '110' :
        pcf >= 7 ? '125' :
        pcf >= 6 ? '150' :
        pcf >= 5 ? '175' :
        pcf >= 4 ? '200' :
        pcf >= 3 ? '250' :
        pcf >= 2 ? '300' : '400';
      return {
        rows: [
          mkRow('Estimated NMFC Freight Class', `Class ${nmfcClass}`, true, pcf >= 12 ? 'positive' : 'warning'),
          mkRow('Calculated Density (PCF)', `${fmtDec(pcf, 2)} lb/ft³`, true),
          mkRow('Palletized Cubic Volume', `${fmtDec(cuFt, 1)} ft³`),
        ],
        warnings: pcf < 6 ? ['Low cargo density (<6 PCF) draws expensive Class 150–400 rates—compress packaging or consolidate loads.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Fuel Surcharge & Deadhead Cost Calc'),
    name: 'Fuel Surcharge & Deadhead Cost Calc',
    sector: 'Logistics',
    shortDescription: 'Factor empty return deadhead miles and diesel fuel surcharge (FSC) into per-loaded-mile truckload quotes.',
    usageNote: 'Enter loaded miles, empty deadhead miles, diesel MPG, fuel $/gal, and fixed driver/truck cost per total mile.',
    benchmarkLabel: 'True Cost / Loaded Mile ($)',
    defaultFloor: 1.5,
    defaultCeiling: 8.0,
    checklistItems: [
      'Factor deadhead miles >= 15% when quoting one-way low-backhaul lanes',
      'Tie fuel surcharge table cleanly to weekly DOE regional diesel index',
      'Audit idle tractor hours & reefer fuel separately from linehaul MPG',
      'Charge layover / TONU / detention fees beyond standard 2h dock window',
      'Review lane profitability after subtracting factoring & toll expenses',
    ],
    templateBody: (org, owner, period) =>
      `# Trucking Linehaul & Deadhead Quote — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Breakeven Rate = (Total All-Miles Fuel + Fixed Operating Cost) / Paid Loaded Miles.`,
    fields: [
      numField('loadedMi', 'Paid Loaded Miles', '650', '1'),
      numField('deadheadMi', 'Empty Deadhead Miles', '110', '0'),
      numField('mpg', 'Tractor Avg MPG', '6.8', '1'),
      numField('dieselPrice', 'Diesel Price ($ / gallon)', '4.10', '0.1'),
      numField('nonFuelPerMi', 'Driver + Insurance + Maint ($ / total mi)', '1.55', '0.1'),
    ],
    compute: (i) => {
      const loaded = Math.max(1, pNum(i, 'loadedMi', 650));
      const dead = Math.max(0, pNum(i, 'deadheadMi', 110));
      const mpg = Math.max(1, pNum(i, 'mpg', 6.8));
      const diesel = Math.max(0, pNum(i, 'dieselPrice', 4.1));
      const opMi = Math.max(0, pNum(i, 'nonFuelPerMi', 1.55));
      const totalMiles = loaded + dead;
      const fuelCost = (totalMiles / mpg) * diesel;
      const nonFuelCost = totalMiles * opMi;
      const totalTripCost = fuelCost + nonFuelCost;
      const costPerLoaded = totalTripCost / loaded;
      const deadheadPct = (dead / totalMiles) * 100;
      return {
        rows: [
          mkRow('True Cost per Paid Loaded Mile', fmtCurr(costPerLoaded), true, 'positive'),
          mkRow('Total All-In Trip Breakeven Cost', fmtCurr(totalTripCost), true),
          mkRow('Empty Deadhead Ratio', fmtPctVal(deadheadPct), false, deadheadPct > 20 ? 'warning' : 'neutral'),
          mkRow('Effective Fuel Cost / Loaded Mile', fmtCurr(fuelCost / loaded)),
        ],
        warnings: deadheadPct > 22 ? ['Deadhead exceeds 22% of trip miles—source closer reload or raise backhaul quote.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Last-Mile Route Stop Cost Estimator'),
    name: 'Last-Mile Route Stop Cost Estimator',
    sector: 'Logistics',
    shortDescription: 'Calculate cost per delivered stop and cost per parcel from driver shift wages, van miles, and drop density.',
    usageNote: 'Enter daily van stops completed, packages delivered, route miles, driver day wage, and van fixed+fuel cost.',
    benchmarkLabel: 'Cost per Delivered Stop ($)',
    defaultFloor: 2,
    defaultCeiling: 30,
    checklistItems: [
      'Route clustering keeps drop density >= 14–20 stops per route hour',
      'First-attempt delivery rate tracked >= 96% via SMS ETA alerts',
      'EV delivery vans evaluated against urban stop-and-go diesel MPG loss',
      'Compare in-house fleet cost/drop cleanly against regional parcel carrier rate',
      'Include vehicle depreciation, commercial insurance, and workers comp',
    ],
    templateBody: (org, owner, period) =>
      `# Last-Mile Fleet Unit Economics — ${org}\nOwner: ${owner} | Period: ${period}\n- Metric: Cost/Stop = (Driver Burdened Shift + Vehicle Daily Cost + Route Fuel) / Successful Stops.`,
    fields: [
      numField('stops', 'Successful Stops / Route Shift', '95', '1'),
      numField('parcels', 'Total Parcels Delivered', '128', '1'),
      numField('driverShift', 'Burdened Driver Day Cost ($)', '240'),
      numField('vanCost', 'Van Lease + Insurance + Maint / Day ($)', '85'),
      numField('fuelDaily', 'Daily Route Fuel / Charging ($)', '32'),
    ],
    compute: (i) => {
      const stops = Math.max(1, pNum(i, 'stops', 95));
      const parcels = Math.max(1, pNum(i, 'parcels', 128));
      const driver = Math.max(0, pNum(i, 'driverShift', 240));
      const van = Math.max(0, pNum(i, 'vanCost', 85));
      const fuel = Math.max(0, pNum(i, 'fuelDaily', 32));
      const total = driver + van + fuel;
      const perStop = total / stops;
      const perParcel = total / parcels;
      const stemDensity = stops / 8;
      return {
        rows: [
          mkRow('All-In Cost per Delivered Stop', fmtCurr(perStop), true, perStop <= 5 ? 'positive' : 'neutral'),
          mkRow('Cost per Parcel Delivered', fmtCurr(perParcel), true),
          mkRow('Total Daily Route Operating Cost', fmtCurr(total)),
          mkRow('Avg Hourly Drop Density (8h)', `${fmtDec(stemDensity, 1)} stops/hr`),
        ],
        warnings: stemDensity < 10 ? ['Low drop density (<10 stops/hr)—tighten delivery zip geofences or partner with parcel consolidator.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Ocean FCL vs LCL Break-Even CBM'),
    name: 'Ocean FCL vs LCL Break-Even CBM',
    sector: 'Logistics',
    shortDescription: 'Determine exact shipment Cubic Meters (CBM) where a full 20ft FCL container beats consolidated LCL quotes.',
    usageNote: 'Enter LCL variable rate per CBM, LCL flat destination port fees, and full 20ft/40ft FCL all-in quote.',
    benchmarkLabel: 'FCL Break-Even Volume (CBM)',
    defaultFloor: 5,
    defaultCeiling: 30,
    checklistItems: [
      'Compare full door-to-door inclusive quotes (LCL CFS unpack fees add quickly)',
      'Verify cargo volume against usable 20ft (~28 CBM) vs 40ft (~58 CBM) capacity',
      'Note FCL avoids multi-party customs exam holds at CFS deconsolidation',
      'Check palletized loss of stowage (~10%–15% floor gap inside container)',
      'Lock FCL carrier free-time (5–7 days) ahead of vessel arrival',
    ],
    templateBody: (org, owner, period) =>
      `# Ocean Freight FCL vs LCL Breakeven — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Switch to 20ft FCL once Volume >= (FCL All-In - LCL Fixed Fees) / LCL Rate per CBM.`,
    fields: [
      numField('shipmentCbm', 'Current Shipment Volume (CBM)', '16', '0.5'),
      numField('lclPerCbm', 'LCL Ocean + Haulage ($ / CBM)', '145'),
      numField('lclFixed', 'LCL Fixed CFS & Port Docs ($)', '620'),
      numField('fclAllIn', '20ft FCL All-In Quote ($)', '2450'),
    ],
    compute: (i) => {
      const cbm = Math.max(0.5, pNum(i, 'shipmentCbm', 16));
      const rate = Math.max(1, pNum(i, 'lclPerCbm', 145));
      const lclFixed = Math.max(0, pNum(i, 'lclFixed', 620));
      const fcl = Math.max(1, pNum(i, 'fclAllIn', 2450));
      const lclTotal = lclFixed + cbm * rate;
      const beCbm = Math.max(0, (fcl - lclFixed) / rate);
      const savings = lclTotal - fcl;
      const rec = cbm >= beCbm ? 'Book 20ft FCL Container' : 'Ship via LCL Consolidation';
      return {
        rows: [
          mkRow('Break-Even Volume for 20ft FCL', `${fmtDec(beCbm, 1)} CBM`, true),
          mkRow('Recommended Mode', rec, true, savings >= 0 ? 'positive' : 'neutral'),
          mkRow('LCL Quote vs FCL Quote', `${fmtCurr(lclTotal)} vs ${fmtCurr(fcl)}`),
          mkRow('Net FCL Savings / Extra', `${savings >= 0 ? '+' : '-'}${fmtCurr(Math.abs(savings))}`),
        ],
        warnings: cbm >= beCbm ? [`Shipment (${cbm} CBM) beats break-even (${fmtDec(beCbm, 1)} CBM)—book sole-use FCL for faster customs clearance.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Cold-Chain Ice Pack Hold Duration'),
    name: 'Cold-Chain Ice Pack Hold Duration',
    sector: 'Logistics',
    shortDescription: 'Estimate insulated shipper gel-pack thermal mass needed across transit hours and peak ambient heat.',
    usageNote: 'Model box surface area, insulation wall thickness (EPS/VIP), target internal vs. ambient temp, and hours.',
    benchmarkLabel: 'Recommended Gel Mass (lb)',
    defaultFloor: 1,
    defaultCeiling: 60,
    checklistItems: [
      'Pre-condition PCM / gel packs in -20°C blast freezer >= 48 hours',
      'Eliminate air gaps inside cooler walls with thermal bubble liner',
      'Place insulated barrier sheet to avoid direct dry-ice burn on sensitive goods',
      'Add +12–24 hour transit delay margin for carrier weather hubs',
      'Validate lane profile seasonally across summer vs. winter ZIP bands',
    ],
    templateBody: (org, owner, period) =>
      `# Cold-Chain Thermal Sizing Note — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule of Thumb: Latent melt capacity (~144 BTU/lb water-gel) counters wall heat ingress over hours.`,
    fields: [
      numField('transitHrs', 'Max Transit Duration (Hours)', '48', '1'),
      numField('ambTempF', 'Peak External Ambient Temp (°F)', '88'),
      numField('targetTempF', 'Target Internal Payload Cap (°F)', '40'),
      numField('insulFactor', 'Cooler Box Heat Leak (BTU/hr·°F)', '0.28', '0.02'),
    ],
    compute: (i) => {
      const hrs = Math.max(1, pNum(i, 'transitHrs', 48));
      const amb = pNum(i, 'ambTempF', 88);
      const tgt = pNum(i, 'targetTempF', 40);
      const uVal = Math.max(0.05, pNum(i, 'insulFactor', 0.28));
      const deltaT = Math.max(1, amb - tgt);
      const totalBtu = uVal * deltaT * hrs;
      const gelLb = totalBtu / 144; // ~144 BTU/lb latent fusion
      const bufferedLb = gelLb * 1.2; // 20% safety buffer
      return {
        rows: [
          mkRow('Recommended Gel Pack Mass (+20% Buffer)', `${fmtDec(bufferedLb, 1)} lb`, true, 'positive'),
          mkRow('Theoretical Minimum Latent Mass', `${fmtDec(gelLb, 1)} lb`),
          mkRow('Estimated Box Heat Ingress', `${fmtDec(totalBtu, 0)} BTU over ${hrs}h`),
        ],
        warnings: bufferedLb > 18 ? ['High refrigerant weight (>18 lb)—upgrading to thicker EPS/VIP panels cuts freight dimensional costs.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Forklift Fleet Utilization Calculator'),
    name: 'Forklift Fleet Utilization Calculator',
    sector: 'Logistics',
    shortDescription: 'Right-size warehouse forklift headcount cleanly from shift pallet movements, cycle minutes, and uptime %.',
    usageNote: 'Enter daily pallet moves required, average minutes per dock/rack cycle, shift hours, and fleet uptime %.',
    benchmarkLabel: 'Forklifts Needed',
    defaultFloor: 1,
    defaultCeiling: 50,
    checklistItems: [
      'Separate fast reach-truck putaway moves from dock counterbalance unloads',
      'Track battery swap / opportunity fast-charge downtime during breaks',
      'Target 75%–82% fleet utilization to absorb inbound trailer wave peaks',
      'Monitor telematics impact alerts and deadhead empty travel %',
      'Audit lease vs. short-term seasonal peak rental mix annually',
    ],
    templateBody: (org, owner, period) =>
      `# Material Handling Fleet Sizer — ${org}\nOwner: ${owner} | Period: ${period}\n- Required Trucks = CEIL((Daily Moves × Cycle Min) / (Shift Min × Effective Availability%))`,
    fields: [
      numField('moves', 'Total Pallet Moves / Shift', '420', '1'),
      numField('cycleMin', 'Avg Minutes / Pallet Move Cycle', '3.6', '0.1'),
      numField('shiftHrs', 'Paid Shift Duration (Hours)', '8', '1'),
      numField('availPct', 'Operational Uptime / Utilization Target (%)', '80'),
    ],
    compute: (i) => {
      const moves = Math.max(1, pNum(i, 'moves', 420));
      const cyc = Math.max(0.2, pNum(i, 'cycleMin', 3.6));
      const shift = Math.max(1, pNum(i, 'shiftHrs', 8));
      const avail = Math.max(20, Math.min(95, pNum(i, 'availPct', 80))) / 100;
      const reqWorkMin = moves * cyc;
      const netTruckMin = shift * 60 * avail;
      const exactTrucks = reqWorkMin / netTruckMin;
      const needed = Math.ceil(exactTrucks);
      const actualUtil = (exactTrucks / needed) * avail * 100;
      return {
        rows: [
          mkRow('Recommended Active Forklifts', `${needed} trucks`, true, 'positive'),
          mkRow('Exact Fractional Demand', `${fmtDec(exactTrucks, 2)} FTE trucks`),
          mkRow('Resulting Peak Fleet Utilization', fmtPctVal(actualUtil), false, actualUtil > 85 ? 'warning' : 'neutral'),
        ],
        warnings: actualUtil > 85 ? ['Fleet utilization >85% leaves slim buffer for PM charging or double trailer arrivals.'] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Driver HOS Transit ETA Estimator'),
    name: 'Driver HOS Transit ETA Estimator',
    sector: 'Logistics',
    shortDescription: 'Add mandatory FMCSA Hours-of-Service (11h drive / 10h off-duty rest) cycles to long-haul highway ETAs.',
    usageNote: 'Enter highway route miles, average truck speed mph, dock load/unload time, and ELD HOS cycle rules.',
    benchmarkLabel: 'Realistic Total Transit (Hours)',
    defaultFloor: 2,
    defaultCeiling: 180,
    checklistItems: [
      'FMCSA 11-hour daily driving cap & mandatory 10-hour sleeper reset modeled',
      'Mandatory 30-minute break added for every 8 cumulative driving hours',
      'Factor urban rush-hour and weigh-station speed drag into avg mph (~56 mph)',
      'Confirm receiver appointment hours align with post-rest arrival window',
      'Switch to 2-driver Team service for >1,000-mile expedited SLA lanes',
    ],
    templateBody: (org, owner, period) =>
      `# Solo Driver HOS Transit Estimator — ${org}\nOwner: ${owner} | Period: ${period}\n- FMCSA Limits: Max 11h Driving per shift followed by 10h Mandatory Off-Duty Rest.`,
    fields: [
      numField('miles', 'Highway Linehaul Distance (Miles)', '1350', '10'),
      numField('avgMph', 'Avg Effective Highway Speed (MPH)', '56', '5'),
      numField('dockHrs', 'Load + Unload Dwell Time (Hours)', '3', '0'),
    ],
    compute: (i) => {
      const mi = Math.max(1, pNum(i, 'miles', 1350));
      const mph = Math.max(10, pNum(i, 'avgMph', 56));
      const dock = Math.max(0, pNum(i, 'dockHrs', 3));
      const driveHrs = mi / mph;
      const rests10h = Math.max(0, Math.ceil(driveHrs / 11) - 1);
      const breaks30m = Math.floor(driveHrs / 8) * 0.5;
      const totalHrs = driveHrs + rests10h * 10 + breaks30m + dock;
      return {
        rows: [
          mkRow('Total Solo Transit Time (HOS-Compliant)', `${fmtDec(totalHrs, 1)} hrs (${fmtDec(totalHrs / 24, 1)} days)`, true, 'positive'),
          mkRow('Pure Wheel-Turning Drive Hours', `${fmtDec(driveHrs, 1)} hrs`),
          mkRow('Mandatory 10h Rest Resets Needed', `${rests10h} sleeper cycles`),
          mkRow('Est. Team Driver Transit (No 10h Stops)', `${fmtDec(driveHrs + dock, 1)} hrs`),
        ],
        warnings: rests10h >= 2 ? [`Requires ${rests10h} mandatory 10h sleeper rests—book appointment slot cleanly with buffer or quote Team service.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Cross-Dock Dwell Time Monitor'),
    name: 'Cross-Dock Dwell Time Monitor',
    sector: 'Logistics',
    shortDescription: 'Benchmark yard trailer turn times against carrier detention cutoffs and estimate monthly detention penalty exposure.',
    usageNote: 'Enter average dock turn minutes, free detention cutoff minutes, carrier detention $/hr, and late trailers/month.',
    benchmarkLabel: 'Excess Dwell Over Cutoff (Min)',
    defaultFloor: 0,
    defaultCeiling: 240,
    checklistItems: [
      'Yard check-in / dock-out timestamps logged digitally in YMS',
      'Pre-staged outbound lanes reserved ahead of inbound live unloads',
      'Send automatic floor-supervisor escalation alert at T-30 min before cutoff',
      'Charge back shipper/carrier faults separately via timestamped POD log',
      'Target live unload turn times cleanly under 75–90 minutes',
    ],
    templateBody: (org, owner, period) =>
      `# Cross-Dock Detention Monitor — ${org}\nOwner: ${owner} | Period: ${period}\n- Rule: Track Turn Minutes above Carrier Free Window (typically 120 min) to prevent billing penalties.`,
    fields: [
      numField('avgTurnMin', 'Avg Late Trailer Turn Time (Min)', '165', '5'),
      numField('freeMin', 'Carrier Free Detention Window (Min)', '120', '15'),
      numField('lateLoads', 'Detained Trailers per Month', '28', '0'),
      numField('detRateHr', 'Carrier Detention Fee ($ / hour)', '75'),
    ],
    compute: (i) => {
      const turn = Math.max(0, pNum(i, 'avgTurnMin', 165));
      const free = Math.max(0, pNum(i, 'freeMin', 120));
      const loads = Math.max(0, pNum(i, 'lateLoads', 28));
      const rate = Math.max(0, pNum(i, 'detRateHr', 75));
      const excessMin = Math.max(0, turn - free);
      const feePerLate = (excessMin / 60) * rate;
      const monthlyExposure = feePerLate * loads;
      return {
        rows: [
          mkRow('Excess Dwell Over Free Cutoff', `${fmtDec(excessMin, 0)} mins`, true, excessMin > 30 ? 'warning' : 'positive'),
          mkRow('Estimated Monthly Detention Fees', fmtCurr(monthlyExposure), true),
          mkRow('Detention Fee per Delayed Trailer', fmtCurr(feePerLate)),
        ],
        warnings: excessMin > 0 ? [`Trailers exceed free cutoff by ${excessMin} min—stage fork crews earlier or enforce drop-trailer agreements.`] : [],
      };
    },
  },
  {
    id: slugifyTopic('Logistics', 'Packaging Drop-Zone Void Fill Calc'),
    name: 'Packaging Drop-Zone Void Fill Calc',
    sector: 'Logistics',
    shortDescription: 'Calculate protective void-fill cushioning volume between outer shipping carton and product box dimensions.',
    usageNote: 'Enter inner product L×W×H and outer shipping carton L×W×H in inches to size kraft/air-pillow dunnage.',
    benchmarkLabel: 'Empty Void Fill Ratio (%)',
    defaultFloor: 5,
    defaultCeiling: 45,
    checklistItems: [
      'Maintain minimum 1.0–1.5 inch cushioned clearance on fragile faces',
      'Right-size outer carton whenever void share consistently exceeds 45%',
      'Measure inflatable air-pillow fill yield per roll for monthly PO budget',
      'Drop-test outer packed carton per ISTA-3A fragile parcel standards',
      'Avoid loose-fill shifting by top-loading kraft pads on heavy items',
    ],
    templateBody: (org, owner, period) =>
      `# Carton Void-Fill Material Spec — ${org}\nOwner: ${owner} | Period: ${period}\n- Formula: Void Volume = Outer Carton Cube - Product Cube\n- Target: Keep fragile clearance adequate while avoiding >45% wasted void.`,
    fields: [
      numField('oLen', 'Outer Carton Length (in)', '14', '1'),
      numField('oWid', 'Outer Carton Width (in)', '10', '1'),
      numField('oHgt', 'Outer Carton Height (in)', '8', '1'),
      numField('pLen', 'Inner Product Length (in)', '10', '1'),
      numField('pWid', 'Inner Product Width (in)', '7', '1'),
      numField('pHgt', 'Inner Product Height (in)', '5', '1'),
    ],
    compute: (i) => {
      const oVol = Math.max(1, pNum(i, 'oLen', 14)) * Math.max(1, pNum(i, 'oWid', 10)) * Math.max(1, pNum(i, 'oHgt', 8));
      const pVol = Math.max(1, pNum(i, 'pLen', 10)) * Math.max(1, pNum(i, 'pWid', 7)) * Math.max(1, pNum(i, 'pHgt', 5));
      const voidCuIn = Math.max(0, oVol - pVol);
      const voidPct = (voidCuIn / oVol) * 100;
      const voidGal = voidCuIn / 231;
      return {
        rows: [
          mkRow('Carton Void Fill Percentage', fmtPctVal(voidPct), true, voidPct > 55 ? 'warning' : 'positive'),
          mkRow('Void Volume to Cushioned Fill', `${fmtDec(voidCuIn, 0)} in³ (${fmtDec(voidGal, 2)} gal)`, true),
          mkRow('Product Cube vs Outer Carton Cube', `${fmtDec(pVol, 0)} / ${fmtDec(oVol, 0)} in³`),
        ],
        warnings: voidPct > 55 ? ['>55% of shipping box is empty air—select smaller outer carton to cut DIM freight & dunnage spend!'] : [],
      };
    },
  },
];
