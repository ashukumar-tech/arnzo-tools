import fs from 'node:fs';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';
import { hydrateToolDetails } from '../src/utils/toolContent';

type QualityState =
  | 'STRUCTURALLY_COMPLETE'
  | 'NEEDS_IMPROVEMENT'
  | 'THIN'
  | 'DUPLICATED'
  | 'INACCURATE'
  | 'UNVERIFIED';

const stateCounts: Record<QualityState, number> = {
  STRUCTURALLY_COMPLETE: 0,
  NEEDS_IMPROVEMENT: 0,
  THIN: 0,
  DUPLICATED: 0,
  INACCURATE: 0,
  UNVERIFIED: 0,
};

const seenSummaries = new Map<string, string>();
const exampleGroups = new Map<string, string[]>();
const highRiskQueue: Array<{
  toolId: string;
  name: string;
  route: string;
  category: string;
  riskDomain: string;
  reviewStatus: 'PENDING_REVIEW';
  reviewer: null;
  formulaVerificationStatus: 'NOT_VERIFIED';
  exampleVerificationStatus: 'NOT_VERIFIED';
  notes: string;
}> = [];
const flaggedRecords: Array<{ id: string; route: string; qualityState: QualityState; reasons: string[] }> = [];

const PLACEHOLDER_RE = /\b(lorem ipsum|todo|tbd|coming soon|placeholder)\b/i;
const HIGH_RISK_RE = /\b(gst|tax|tds|itr|hra|loan|emi|sip|mortgage|payroll|salary|legal|contract|gdpr|dpdp|medical|clinical|dosage|bmi|bmr|password|encrypt|hash|jwt|aes|rsa)\b/i;

for (const tool of PUBLISHED_TOOLS) {
  const details = hydrateToolDetails(tool);
  const missing: string[] = [];
  const reasons: string[] = [];

  if (!details.title || details.title.length < 15) missing.push('title');
  if (!details.metaDescription || details.metaDescription.length < 120) missing.push('metaDescription');
  if (!details.quickAnswer || details.quickAnswer.length < 40) missing.push('quickAnswer');
  if (!details.howToSteps || details.howToSteps.length < 3) missing.push('howToSteps');
  if (!details.technicalDetails || details.technicalDetails.length < 60) missing.push('technicalDetails');
  if (!details.examples || details.examples.length < 1) missing.push('examples');
  if (!details.limitations || details.limitations.length < 2) missing.push('limitations');
  if (!details.faqs || details.faqs.length < 4) missing.push('faqs');

  const combinedText = `${details.quickAnswer} ${details.technicalDetails} ${details.usageNote}`;
  if (PLACEHOLDER_RE.test(combinedText)) {
    reasons.push('placeholder-text-detected');
  }
  if (tool.engine === 'tts-suite' && /no uploads|100% local/i.test(details.processingSummary)) {
    reasons.push('processing-claim-mismatch-tts-downloads-weights');
  }

  const exSig = (details.examples ?? []).map((e) => `${e.input}=>${e.output}`).join('|');
  if (exSig) {
    const arr = exampleGroups.get(exSig) ?? [];
    arr.push(tool.id);
    exampleGroups.set(exSig, arr);
  }

  const isHighRisk = HIGH_RISK_RE.test(`${tool.name} ${tool.subcategory} ${tool.sector ?? ''}`);
  if (isHighRisk) {
    highRiskQueue.push({
      toolId: tool.id,
      name: tool.name,
      route: `/tools/${tool.slug}`,
      category: tool.category,
      riskDomain: tool.subcategory,
      reviewStatus: 'PENDING_REVIEW',
      reviewer: null,
      formulaVerificationStatus: 'NOT_VERIFIED',
      exampleVerificationStatus: 'NOT_VERIFIED',
      notes: 'Queued for subject-matter expert formula and worked-example review.',
    });
  }

  const sig = `${details.quickAnswer.slice(0, 80)}|${details.technicalDetails.slice(0, 80)}`;
  let state: QualityState = 'STRUCTURALLY_COMPLETE';
  if (reasons.some((r) => r.includes('mismatch'))) {
    state = 'INACCURATE';
  } else if (seenSummaries.has(sig)) {
    state = 'DUPLICATED';
    reasons.push(`duplicate-summary-of:${seenSummaries.get(sig)}`);
  } else {
    seenSummaries.set(sig, tool.id);
    if (missing.length >= 3) {
      state = 'THIN';
    } else if (missing.length >= 1 || reasons.length > 0) {
      state = 'NEEDS_IMPROVEMENT';
    } else if (isHighRisk) {
      state = 'UNVERIFIED';
      reasons.push('high-risk-domain-awaiting-manual-formula-verification');
    }
  }

  stateCounts[state]++;
  if (state !== 'STRUCTURALLY_COMPLETE') {
    flaggedRecords.push({ id: tool.id, route: `/tools/${tool.slug}`, qualityState: state, reasons: [...missing, ...reasons] });
  }
}

const repeatedExampleSets = [...exampleGroups.entries()]
  .filter(([, ids]) => ids.length > 1)
  .map(([signature, toolIds]) => ({ signature, count: toolIds.length, toolIds }));

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync(
  'reports/high-risk-manual-review-queue.json',
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalQueued: highRiskQueue.length,
      humanExpertReviewed: 0,
      items: highRiskQueue,
    },
    null,
    2,
  ),
  'utf8',
);

const csvEscape = (v: string | null) => `"${String(v ?? '').replace(/"/g, '""')}"`;
const csvLines = [
  'toolId,name,route,category,riskDomain,reviewStatus,reviewer,formulaVerificationStatus,exampleVerificationStatus,notes',
  ...highRiskQueue.map((item) =>
    [
      csvEscape(item.toolId),
      csvEscape(item.name),
      csvEscape(item.route),
      csvEscape(item.category),
      csvEscape(item.riskDomain),
      csvEscape(item.reviewStatus),
      csvEscape(item.reviewer),
      csvEscape(item.formulaVerificationStatus),
      csvEscape(item.exampleVerificationStatus),
      csvEscape(item.notes),
    ].join(','),
  ),
];
fs.writeFileSync('reports/high-risk-manual-review-queue.csv', csvLines.join('\n') + '\n', 'utf8');

fs.writeFileSync(
  'reports/content-quality-audit.json',
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      auditScope:
        'Automated structural, uniqueness, placeholder, and claim-consistency checks across hydrated records. Does NOT constitute manual domain-expert verification.',
      totalAudited: PUBLISHED_TOOLS.length,
      stateCounts,
      repeatedExampleSets,
      manualVerificationStatus: {
        automatedChecksRun: PUBLISHED_TOOLS.length,
        humanExpertReviewed: 0,
        highRiskManualReviewQueueSize: highRiskQueue.length,
        fullQueueExportJson: 'reports/high-risk-manual-review-queue.json',
        fullQueueExportCsv: 'reports/high-risk-manual-review-queue.csv',
      },
      flaggedRecords,
    },
    null,
    2,
  ),
  'utf8',
);

const md = `# Content Quality Audit Report

- **Generated:** ${new Date().toISOString()}
- **Total Published Tools Audited (Automated):** ${PUBLISHED_TOOLS.length}
- **Human Domain-Expert Reviewed:** 0 (automated checks only; high-risk tools are classified \`UNVERIFIED\` until manually reviewed)

## Automated Quality Classification Summary

| Quality State | Count | Meaning |
|---|---:|---|
| STRUCTURALLY_COMPLETE | ${stateCounts.STRUCTURALLY_COMPLETE} | All required SEO/AEO/GEO sections, FAQs, examples, and limitations present and non-duplicated |
| NEEDS_IMPROVEMENT | ${stateCounts.NEEDS_IMPROVEMENT} | Minor missing fields or placeholder flags |
| THIN | ${stateCounts.THIN} | 3+ missing content sections |
| DUPLICATED | ${stateCounts.DUPLICATED} | Substantially repeated summary signature |
| INACCURATE | ${stateCounts.INACCURATE} | Copy contradicts implementation/processing behavior |
| UNVERIFIED | ${stateCounts.UNVERIFIED} | High-risk domain (finance, tax, legal, medical, security) awaiting manual expert formula verification |

- **Repeated Example Sets:** ${repeatedExampleSets.length} (affected tool IDs recorded in \`reports/content-quality-audit.json\`)
- **High-Risk Manual Review Queue:** ${highRiskQueue.length} tools exported to \`reports/high-risk-manual-review-queue.json\` and \`reports/high-risk-manual-review-queue.csv\`.
`;

fs.writeFileSync('reports/content-quality-audit.md', md, 'utf8');
console.log(JSON.stringify({ totalAudited: PUBLISHED_TOOLS.length, stateCounts, repeatedExampleSetsCount: repeatedExampleSets.length, highRiskQueueSize: highRiskQueue.length }, null, 2));
