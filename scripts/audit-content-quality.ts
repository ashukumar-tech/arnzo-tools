import fs from 'node:fs';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';
import { hydrateToolDetails } from '../src/utils/toolContent';

type QualityState =
  | 'GOOD'
  | 'NEEDS_IMPROVEMENT'
  | 'THIN'
  | 'DUPLICATED'
  | 'INACCURATE'
  | 'BROKEN_OR_UNVERIFIED';

const stateCounts: Record<QualityState, number> = {
  GOOD: 0,
  NEEDS_IMPROVEMENT: 0,
  THIN: 0,
  DUPLICATED: 0,
  INACCURATE: 0,
  BROKEN_OR_UNVERIFIED: 0,
};

const seenSummaries = new Map<string, string>();
const records: Array<{
  id: string;
  name: string;
  route: string;
  category: string;
  qualityState: QualityState;
  missingAreas: string[];
}> = [];

for (const tool of PUBLISHED_TOOLS) {
  const details = hydrateToolDetails(tool);
  const missing: string[] = [];

  if (!details.title || details.title.length < 15) missing.push('title');
  if (!details.metaDescription || details.metaDescription.length < 120) missing.push('metaDescription');
  if (!details.quickAnswer || details.quickAnswer.length < 40) missing.push('quickAnswer');
  if (!details.howToSteps || details.howToSteps.length < 3) missing.push('howToSteps');
  if (!details.technicalDetails || details.technicalDetails.length < 60) missing.push('technicalDetails');
  if (!details.examples || details.examples.length < 1) missing.push('examples');
  if (!details.limitations || details.limitations.length < 2) missing.push('limitations');
  if (!details.faqs || details.faqs.length < 4) missing.push('faqs');

  const sig = `${details.quickAnswer.slice(0, 80)}|${details.technicalDetails.slice(0, 80)}`;
  let state: QualityState = 'GOOD';
  if (seenSummaries.has(sig)) {
    state = 'DUPLICATED';
  } else {
    seenSummaries.set(sig, tool.id);
    if (missing.length >= 3) state = 'THIN';
    else if (missing.length >= 1) state = 'NEEDS_IMPROVEMENT';
  }

  stateCounts[state]++;
  records.push({
    id: tool.id,
    name: tool.name,
    route: `/tools/${tool.slug}`,
    category: tool.category,
    qualityState: state,
    missingAreas: missing,
  });
}

fs.mkdirSync('reports', { recursive: true });
fs.writeFileSync(
  'reports/content-quality-audit.json',
  JSON.stringify(
    {
      generatedAt: new Date().toISOString(),
      totalAudited: PUBLISHED_TOOLS.length,
      stateCounts,
      sampleNonGood: records.filter((r) => r.qualityState !== 'GOOD').slice(0, 50),
    },
    null,
    2,
  ),
  'utf8',
);

const md = `# Content Quality Audit Report

- **Generated:** ${new Date().toISOString()}
- **Total Published Tools Audited:** ${PUBLISHED_TOOLS.length}

## Quality Classification Summary

| Quality State | Count |
|---|---:|
${Object.entries(stateCounts)
  .map(([k, v]) => `| ${k} | ${v} |`)
  .join('\n')}

> Note: This is an automated structural & uniqueness audit across all ${PUBLISHED_TOOLS.length} hydrated tool records; manual domain-expert review of formulas and worked examples is recommended for high-risk finance, tax, medical, and legal tools.
`;

fs.writeFileSync('reports/content-quality-audit.md', md, 'utf8');
console.log(JSON.stringify({ totalAudited: PUBLISHED_TOOLS.length, stateCounts }, null, 2));
