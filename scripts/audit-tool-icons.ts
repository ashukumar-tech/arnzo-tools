import { PUBLISHED_TOOLS } from '../src/data/tools.config';
import { resolveToolIcon } from '../src/utils/resolveToolIcon';

const rawCounts: Record<string, number> = {};
const resolvedCounts: Record<string, number> = {};

for (const tool of PUBLISHED_TOOLS) {
  rawCounts[tool.icon] = (rawCounts[tool.icon] || 0) + 1;
  const resolved = resolveToolIcon(tool);
  resolvedCounts[resolved] = (resolvedCounts[resolved] || 0) + 1;
}

const sortedAfter = Object.entries(resolvedCounts).sort((a, b) => b[1] - a[1]);
const total = PUBLISHED_TOOLS.length;

const sampleQueries = [
  /depreciation/i,
  /working capital/i,
  /gst tax split/i,
  /pythagorean/i,
  /mean.*median/i,
  /json formatter/i,
  /password generator/i,
  /hash generator/i,
  /payroll/i,
  /ecommerce|margin/i,
  /logistics|freight/i,
  /age calculator/i,
];

const samples = sampleQueries.map((re) => {
  const match = PUBLISHED_TOOLS.find((t) => re.test(t.name));
  return match
    ? { name: match.name, category: match.category, rawIcon: match.icon, resolvedIcon: resolveToolIcon(match) }
    : null;
}).filter(Boolean);

console.log(
  JSON.stringify(
    {
      totalPublishedTools: total,
      distinctRawIcons: Object.keys(rawCounts).length,
      distinctResolvedIcons: sortedAfter.length,
      top1PctAfter: Number(((sortedAfter[0][1] / total) * 100).toFixed(1)),
      top3PctAfter: Number((((sortedAfter[0][1] + sortedAfter[1][1] + sortedAfter[2][1]) / total) * 100).toFixed(1)),
      top5PctAfter: Number(
        (
          ((sortedAfter[0][1] + sortedAfter[1][1] + sortedAfter[2][1] + sortedAfter[3][1] + sortedAfter[4][1]) /
            total) *
          100
        ).toFixed(1),
      ),
      samples,
      top10After: sortedAfter.slice(0, 10),
    },
    null,
    2,
  ),
);
