import fs from 'node:fs';
import path from 'node:path';
import { PUBLISHED_TOOLS } from '../src/data/tools.config';
import { runFunctionalHarness } from '../tests/e2e/harness';

function parseArg(name: string): string | undefined {
  const prefix = `--${name}=`;
  const found = process.argv.find((a) => a.startsWith(prefix));
  return found ? found.slice(prefix.length) : undefined;
}

async function main() {
  const limit = Number(parseArg('limit') ?? '10');
  const engineFilter = parseArg('engine');
  const baseUrl = parseArg('base-url') || 'https://arnzo-tools.pages.dev';

  let targets = PUBLISHED_TOOLS;
  if (engineFilter) {
    targets = targets.filter((t) => t.engine === engineFilter);
  } else {
    // Representative sample across distinct engines
    const seen = new Set<string>();
    const sample = [];
    for (const t of targets) {
      if (!seen.has(t.engine)) {
        seen.add(t.engine);
        sample.push(t);
      }
    }
    targets = sample;
  }

  if (Number.isFinite(limit) && limit > 0) {
    targets = targets.slice(0, limit);
  }

  console.log(`Running Playwright functional audit on ${targets.length} tool(s) against ${baseUrl}...`);
  const results = await runFunctionalHarness(targets, baseUrl);

  const reportDir = path.resolve('tests/reports');
  fs.mkdirSync(reportDir, { recursive: true });
  const reportPath = path.join(reportDir, 'functional-audit-report.json');

  const summary = {
    timestamp: new Date().toISOString(),
    baseUrl,
    totalTested: results.length,
    pass: results.filter((r) => r.status === 'PASS').length,
    fail: results.filter((r) => r.status === 'FAIL').length,
    notTested: results.filter((r) => r.status === 'NOT_TESTED').length,
    infraError: results.filter((r) => r.status === 'INFRA_ERROR').length,
    results,
  };

  fs.writeFileSync(reportPath, JSON.stringify(summary, null, 2), 'utf8');
  console.log(JSON.stringify({ ...summary, results: undefined }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
