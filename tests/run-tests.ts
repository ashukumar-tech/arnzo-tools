import assert from 'node:assert/strict';
import { TOOL_CATEGORIES } from '../src/data/categories.ts';
import { getHubFaqs } from '../src/data/hubFaqs.ts';
import { MASTER_INVENTORY, PLANNED_TOOLS } from '../src/data/masterInventory.ts';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import {
  buildCssPresetOutput,
  CSS_GEN_PRESETS,
  contrastRatio,
} from '../src/tools/ColorCssEngine.tsx';
import { getSampleForPreset } from '../src/tools/DevCodecEngine.tsx';
import type { ToolDefinition } from '../src/types/tool.ts';
import { getConfiguredCfAnalyticsToken } from '../src/utils/analytics.ts';
import { computeBusinessTool, getBusinessFields } from '../src/utils/businessMath.ts';
import { searchCategories, searchPublishedTools } from '../src/utils/searchEngine.ts';
import { buildHubSeo, buildToolSeo } from '../src/utils/seo.ts';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';
import { convertUnitValue, UNIT_GROUPS } from '../src/utils/unitMath.ts';

let passed = 0;

function test(name: string, fn: () => void) {
  try {
    fn();
    passed++;
  } catch (err) {
    console.error(`FAIL: ${name}`);
    throw err;
  }
}

// 1. Master Inventory & Lifecycle Tests
test('PUBLISHED_TOOLS contains 3,154 tools and zero PLANNED/DEPRECATED entries', () => {
  assert.equal(PUBLISHED_TOOLS.length, 3154);
  assert.equal(PLANNED_TOOLS.length, 800);
  for (const t of PUBLISHED_TOOLS) {
    assert.ok(t.status === 'READY' || t.status === 'PUBLISHED');
  }
});

test('MASTER_INVENTORY scales to 2,000+ tools with unique IDs and slugs', () => {
  assert.ok(MASTER_INVENTORY.length >= 2000, `Expected >=2000, got ${MASTER_INVENTORY.length}`);
  const ids = new Set(MASTER_INVENTORY.map((i) => i.id));
  const slugs = new Set(MASTER_INVENTORY.map((i) => i.slug));
  assert.equal(ids.size, MASTER_INVENTORY.length);
  assert.equal(slugs.size, MASTER_INVENTORY.length);
  assert.equal(TOOL_CATEGORIES.length, 9);
});

// 2. Unit Converter Math Verification
test('Unit conversions evaluate linear SI factors and affine temperature accurately', () => {
  const len = UNIT_GROUPS.find((g) => g.groupId === 'length')!;
  const cm = len.units.find((u) => u.id === 'cm')!;
  const inch = len.units.find((u) => u.id === 'in')!;
  assert.ok(Math.abs(convertUnitValue(25.4, len, cm, inch) - 10) < 1e-9);

  const temp = UNIT_GROUPS.find((g) => g.groupId === 'temperature')!;
  const c = temp.units.find((u) => u.id === 'c')!;
  const f = temp.units.find((u) => u.id === 'f')!;
  const k = temp.units.find((u) => u.id === 'k')!;
  assert.equal(convertUnitValue(100, temp, c, f), 212);
  assert.equal(convertUnitValue(0, temp, c, k), 273.15);
});

// 3. Search Engine & Lifecycle Isolation Tests
test('searchPublishedTools excludes PLANNED/DEPRECATED tools and supports URL & partial matches', () => {
  const plannedFakeTool: ToolDefinition = {
    ...(PUBLISHED_TOOLS[0] as ToolDefinition),
    id: 'secret-planned-xyz',
    slug: 'secret-planned-xyz',
    name: 'Unpublished Planned Alpha Widget',
    status: 'PLANNED',
  };
  const combined = [...PUBLISHED_TOOLS, plannedFakeTool];
  const hiddenResults = searchPublishedTools(combined, 'secret-planned-xyz');
  assert.equal(hiddenResults.length, 0);

  const gstMatches = searchPublishedTools(PUBLISHED_TOOLS, 'cgst igst');
  assert.ok(gstMatches.some((t) => t.id === 'gst-cgst-sgst-igst'));

  const urlMatch = searchPublishedTools(PUBLISHED_TOOLS, '/tools/llm-token-api-cost');
  assert.equal(urlMatch[0]?.id, 'llm-token-api-cost');

  const catMatch = searchCategories('GST');
  assert.ok(catMatch.some((c) => c.id === 'Business & Operations'));
});

// 4. All 1,040 Business & Operations Tools: Nominal + Boundary/Warning + Workflow Coverage
const businessTools = PUBLISHED_TOOLS.filter((t) => t.category === 'Business & Operations');

test('All 947 Business & Operations tools execute cleanly with default inputs', () => {
  assert.equal(businessTools.length, 947);
  const sectors = new Set(businessTools.map((t) => t.sector ?? t.subcategory));
  assert.ok(sectors.size >= 20);

  for (const tool of businessTools.filter((t) => t.engine === 'business-suite')) {
    const fields = getBusinessFields(tool.presetKey ?? tool.id);
    assert.ok(fields.length >= 1, `${tool.id} must define >=1 field`);
    const defaults: Record<string, string> = {};
    for (const f of fields) defaults[f.key] = f.defaultValue;
    const result = computeBusinessTool(tool.presetKey ?? tool.id, defaults);
    assert.ok(result.rows.length >= 2, `${tool.id} should return >=2 structured result rows`);
    const details = hydrateToolDetails(tool);
    assert.ok(
      details.title.length <= 60 &&
        details.metaDescription.length >= 110 &&
        details.metaDescription.length <= 155,
      `${tool.id} must have valid title <= 60 and meta 110-155`,
    );
  }
});

test('Expansion core formulas and 4 workflow modes compute accurate domain outputs', () => {
  const macrs = computeBusinessTool('accounting-macrs-tax-depreciation-lookup', {
    basis: '25000',
    life: '5',
    year: '1',
  });
  assert.equal(macrs.rows[0]?.value, '20%');
  assert.equal(macrs.rows[1]?.value, '$5,000');

  const vecRam = computeBusinessTool('ai-vector-embedding-storage-ram-sizer', {
    vectors: '1000000',
    dims: '1536',
    bytesPerDim: '4',
  });
  assert.ok(vecRam.rows[0]?.value.includes('GB RAM'));

  const sixSigma = computeBusinessTool('operations-six-sigma-dpmo-sigma-level-calc', {
    units: '10000',
    opps: '10',
    defects: '0',
  });
  assert.equal(sixSigma.rows[0]?.value, '6 σ');

  const tpl = computeBusinessTool('finance-weighted-average-cost-of-capital-wacc-template-generator', {
    orgName: 'ARNZO Labs',
    ownerName: 'CFO',
    periodLabel: '2026 Q4',
    targetMetric: '9.5',
    outputFormat: 'json',
  });
  assert.ok((tpl.codeOutput ?? '').includes('ARNZO Labs'));

  const chk = computeBusinessTool('cybersecurity-ale-sle-cyber-risk-loss-model-audit-checklist', {
    chk0: '20',
    chk1: '20',
    chk2: '0',
    chk3: '20',
    chk4: '10',
  });
  assert.ok(chk.rows[0]?.value.startsWith('70 / 100'));
  assert.equal(chk.warnings.length, 1);

  const sens = computeBusinessTool('logistics-ltl-freight-density-class-helper-sensitivity-matrix', {
    len: '48',
    wid: '40',
    hgt: '48',
    wtLb: '800',
    shockPct: '20',
  });
  assert.ok((sens.codeOutput ?? '').includes('Best (+40%)'));

  const thr = computeBusinessTool('seo-core-web-vitals-lcp-budget-check-threshold-validator', {
    observed: '3100',
    minFloor: '500',
    maxCeiling: '2500',
    warnBufferPct: '10',
  });
  assert.ok(thr.rows[0]?.value.includes('BREACH'));
  assert.ok(thr.warnings.length >= 1);
});

test('Business formulas compute exact expected outputs and boundary warnings', () => {
  const gstIntra = computeBusinessTool('gst-cgst-sgst-igst', {
    amount: '10000',
    rate: '18',
    supplyType: 'intra',
    mode: 'exclusive',
  });
  assert.ok(gstIntra.rows.some((r) => r.label.includes('CGST') && r.value === '₹900.00'));
  assert.ok(gstIntra.rows.some((r) => r.label.includes('Gross') && r.value === '₹11,800.00'));

  const gstInc = computeBusinessTool('gst-cgst-sgst-igst', {
    amount: '11800',
    rate: '18',
    supplyType: 'inter',
    mode: 'inclusive',
  });
  assert.ok(gstInc.rows.some((r) => r.label.includes('Taxable base') && r.value === '₹10,000.00'));

  const profitable = computeBusinessTool('startup-runway-burn', {
    cash: '500000',
    monthlyBurn: '40000',
    monthlyRevenue: '55000',
  });
  assert.ok(profitable.rows[1].value.includes('Infinite'));
  assert.equal(profitable.warnings.length, 0);

  const critical = computeBusinessTool('startup-runway-burn', {
    cash: '100000',
    monthlyBurn: '50000',
    monthlyRevenue: '10000',
  });
  assert.ok(critical.warnings.some((w) => w.includes('under 6 months')));

  const lossDiscount = computeBusinessTool('discount-margin-floor', {
    unitPrice: '100',
    unitCost: '70',
    discountPct: '35',
  });
  assert.ok(lossDiscount.warnings.some((w) => w.includes('breaches cost floor')));

  const eoq = computeBusinessTool('eoq-reorder-point', {
    annualDemand: '10000',
    orderCost: '50',
    holdingCost: '4',
    leadTimeDays: '10',
    safetyStock: '100',
  });
  assert.equal(eoq.rows[0].value, '500 units');

  const cvss = computeBusinessTool('cvss-base-score-calc', {
    av: '0.85',
    ac: '0.77',
    pr: '0.85',
    ui: '0.85',
    cia: '0.56',
  });
  assert.ok(cvss.rows[0].value.startsWith('9.8 / 10.0 (Critical)'));

  const exam = computeBusinessTool('final-exam-target-score', {
    currentGrade: '70',
    finalWeight: '20',
    targetGrade: '95',
  });
  assert.ok(exam.warnings.some((w) => w.includes('exceeds 100%')));

  const queue = computeBusinessTool('littles-law-queue-wait', {
    arrivalRateHr: '60',
    serviceRateHr: '50',
    currentWip: '30',
  });
  assert.ok(queue.warnings.some((w) => w.includes('Unstable queue')));

  const badRaid = computeBusinessTool('raid-usable-capacity', {
    raidLevel: 'raid5',
    driveCount: '2',
    driveTb: '4',
  });
  assert.ok(badRaid.warnings.some((w) => w.includes('requires at least 3 drives')));
});

// 5. Cloudflare Analytics Token Validation Tests
test('Cloudflare analytics strictly ignores missing or malformed tokens and accepts valid hex', () => {
  assert.equal(getConfiguredCfAnalyticsToken(undefined), null);
  assert.equal(getConfiguredCfAnalyticsToken(''), null);
  assert.equal(getConfiguredCfAnalyticsToken('fake-token-placeholder'), null);
  assert.equal(
    getConfiguredCfAnalyticsToken('0123456789abcdef0123456789abcdef'),
    '0123456789abcdef0123456789abcdef',
  );
  assert.equal(PLANNED_TOOLS.length, 800);
});

// 6. Color & CSS Preset Generator Coverage
test('All 15 CSS/Tailwind generators output valid distinct CSS snippets and WCAG contrast math passes', () => {
  assert.equal(CSS_GEN_PRESETS.size, 15);
  const outputs = new Set<string>();
  for (const preset of CSS_GEN_PRESETS) {
    const css = buildCssPresetOutput(preset, {
      hex: '#38BDF8',
      bgHex: '#0B0D10',
      paramA: 16,
      paramB: 12,
      paramC: 24,
      paramD: 12,
      direction: 'up',
      align: 'space-between',
    });
    assert.ok(css.trim().length > 15, `Empty output for CSS preset ${preset}`);
    outputs.add(css);
  }
  assert.equal(outputs.size, 15, 'Each CSS generator preset must produce distinct CSS output');
  assert.ok(contrastRatio('#38BDF8', '#0B0D10') > 9);
  assert.equal(Number(contrastRatio('#FFFFFF', '#000000').toFixed(0)), 21);
});

// 7. DevCodec Dynamic Sample Presets
test('DevCodec presets return tailored sample configurations for security & dev templates', () => {
  const checked = [
    'robots-txt-gen',
    'csp-header-builder',
    'cloudflare-headers-gen',
    'security-txt-gen',
    'dns-spf-builder',
    'dmarc-record-builder',
    'mock-json-users',
    'mock-csv-rows',
  ];
  for (const preset of checked) {
    const sample = getSampleForPreset(preset);
    assert.ok(sample.length > 15, `Missing structured sample for ${preset}`);
    assert.notEqual(sample, 'ARNZO Browser Utilities', `${preset} must not fall back to generic sample`);
  }
});

// 8. SEO Schema & Canonical Parity
test('SEO payloads synchronize homepage FAQPage, normalize canonicals, and omit fabricated Offer nodes', () => {
  const homeSeo = buildHubSeo(2016, null, 'https://tools.arnzo.com', '/');
  assert.equal(homeSeo.canonicalUrl, 'https://tools.arnzo.com/');
  const homeGraph = (homeSeo.jsonLd[0]['@graph'] as Array<Record<string, unknown>>) ?? [];
  const homeFaq = homeGraph.find((n) => n['@type'] === 'FAQPage') as { mainEntity?: unknown[] };
  assert.ok(homeFaq);
  assert.equal(homeFaq.mainEntity?.length, getHubFaqs(2016).length);

  const catSeo = buildHubSeo(2016, 'Image', 'https://tools.arnzo.com', '/category/image/');
  assert.equal(catSeo.canonicalUrl, 'https://tools.arnzo.com/category/image');
  const catGraph = (catSeo.jsonLd[0]['@graph'] as Array<Record<string, unknown>>) ?? [];
  assert.equal(catGraph.some((n) => n['@type'] === 'FAQPage'), false);

  const tool = PUBLISHED_TOOLS[0];
  const details = hydrateToolDetails(tool);
  const toolSeo = buildToolSeo(tool, details, 'https://tools.arnzo.com');
  const toolGraph = (toolSeo.jsonLd[0]['@graph'] as Array<Record<string, unknown>>) ?? [];
  const webApp = toolGraph.find((n) => n['@type'] === 'WebApplication')!;
  assert.equal(webApp.isAccessibleForFree, true);
  assert.equal('offers' in webApp, false);
});

// 9. Content Quality & Anti-Spam Audit Across All Published Tools
test('All published tools enforce <=60 title, 110-155 meta, zero wrong JSON examples, and zero fluff FAQs', () => {
  const fluffPattern = /Can I share or bookmark|free to use without an account|useful for .* workflows\?/i;
  for (const tool of PUBLISHED_TOOLS) {
    const details = hydrateToolDetails(tool);
    assert.ok(details.title.length <= 60, `${tool.id} title exceeds 60 chars: ${details.title.length}`);
    assert.ok(
      details.metaDescription.length >= 110 && details.metaDescription.length <= 155,
      `${tool.id} meta outside 110-155 chars: ${details.metaDescription.length}`,
    );
    if (tool.engine !== 'json-formatter') {
      assert.equal(
        details.examples.some((e) => e.input.includes('"b":2,"a":1')),
        false,
        `${tool.id} has unrelated JSON example`,
      );
    }
    for (const f of details.faqs) {
      assert.equal(fluffPattern.test(f.question), false, `Fluff FAQ detected on ${tool.id}: ${f.question}`);
    }
  }
});

console.log(`All ${passed} automated test suites passed successfully!`);
