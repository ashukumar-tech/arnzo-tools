import fs from 'fs';
import path from 'path';
import { BRAND_INFO } from '../src/data/brand.ts';
import { categoryToSlug, TOOL_CATEGORIES } from '../src/data/categories.ts';
import { getAvailableDiscoveryCategories } from '../src/data/discoveryCategories.ts';
import { PLANNED_TOOLS } from '../src/data/masterInventory.ts';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const EDITORIAL_PAGES = ['about', 'ecosystem', 'privacy', 'contact'] as const;

function countWords(text: string): number {
  const clean = text.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  return clean ? clean.split(' ').length : 0;
}

const FLUFF_FAQ_PATTERN =
  /Can I share or bookmark|free to use without an account|useful for .* workflows\?/i;

function runAudit() {
  const totalTools = PUBLISHED_TOOLS.length;
  const browseCategories = getAvailableDiscoveryCategories(PUBLISHED_TOOLS);
  const totalRoutes = 1 + EDITORIAL_PAGES.length + TOOL_CATEGORIES.length + browseCategories.length + totalTools;

  const titles = new Set<string>();
  const metas = new Set<string>();
  const h1s = new Set<string>();
  const slugs = new Set<string>();
  const faqSets = new Set<string>();
  const aeoAnswers = new Set<string>();

  let titlesOver60 = 0;
  let metaInRange = 0;
  let metaOutside110to155 = 0;
  let wrongJsonExamplePages = 0;
  let malformedMetaEndings = 0;
  let minMetaLen = Infinity;
  let maxMetaLen = 0;
  let fluffFaqCount = 0;
  let minKeywordCount = Infinity;
  let maxKeywordCount = 0;
  let toolsWithProcessingClassification = 0;

  for (const tool of PUBLISHED_TOOLS) {
    const details = hydrateToolDetails(tool);

    titles.add(details.title);
    if (details.title.length > 60) titlesOver60++;
    metas.add(details.metaDescription);
    h1s.add(details.h1);
    slugs.add(tool.slug);
    aeoAnswers.add(details.aeoQuickAnswer);
    faqSets.add(JSON.stringify(details.faqs));

    for (const faq of details.faqs) {
      if (FLUFF_FAQ_PATTERN.test(faq.question)) {
        fluffFaqCount++;
      }
    }

    if (tool.processingMode) toolsWithProcessingClassification++;
    if (
      tool.engine !== 'json-formatter' &&
      details.examples.some((e) => e.input.includes('"b":2,"a":1'))
    ) {
      wrongJsonExamplePages++;
    }

    const metaLen = details.metaDescription.length;
    if (metaLen >= 110 && metaLen <= 155) metaInRange++;
    else metaOutside110to155++;
    if (metaLen < minMetaLen) minMetaLen = metaLen;
    if (metaLen > maxMetaLen) maxMetaLen = metaLen;
    if (/\b(and|or|with|for|on|in|to|of|the|a|an|zero)\.$/i.test(details.metaDescription)) {
      malformedMetaEndings++;
    }

    if (details.relatedKeywords.length < minKeywordCount) minKeywordCount = details.relatedKeywords.length;
    if (details.relatedKeywords.length > maxKeywordCount) maxKeywordCount = details.relatedKeywords.length;
  }

  const expectedRoutes: Array<{ filePath: string; expectedUrl: string; kind: 'home' | 'editorial' | 'category' | 'tool' }> = [
    { filePath: path.join(DIST_DIR, 'index.html'), expectedUrl: `${BRAND_INFO.platformUrl}/`, kind: 'home' },
    ...EDITORIAL_PAGES.map((p) => ({
      filePath: path.join(DIST_DIR, `${p}.html`),
      expectedUrl: `${BRAND_INFO.platformUrl}/${p}`,
      kind: 'editorial' as const,
    })),
    ...TOOL_CATEGORIES.map((c) => {
      const slug = categoryToSlug(c);
      return {
        filePath: path.join(DIST_DIR, 'category', `${slug}.html`),
        expectedUrl: `${BRAND_INFO.platformUrl}/category/${slug}`,
        kind: 'category' as const,
      };
    }),
    ...browseCategories.map((c) => ({
      filePath: path.join(DIST_DIR, 'browse', `${c.slug}.html`),
      expectedUrl: `${BRAND_INFO.platformUrl}/browse/${c.slug}`,
      kind: 'category' as const,
    })),
    ...PUBLISHED_TOOLS.map((t) => ({
      filePath: path.join(DIST_DIR, 'tools', `${t.slug}.html`),
      expectedUrl: `${BRAND_INFO.platformUrl}/tools/${t.slug}`,
      kind: 'tool' as const,
    })),
  ];

  const sitemapPath = path.join(DIST_DIR, 'sitemap.xml');
  const robotsPath = path.join(DIST_DIR, 'robots.txt');
  const llmsPath = path.join(DIST_DIR, 'llms.txt');
  const logoPath = path.join(DIST_DIR, 'arnzo-logo.svg');
  const manifestPath = path.join(DIST_DIR, 'manifest.json');
  const headersPath = path.join(DIST_DIR, '_headers');
  const redirectsPath = path.join(DIST_DIR, '_redirects');

  const sitemapXml = fs.existsSync(sitemapPath) ? fs.readFileSync(sitemapPath, 'utf8') : '';
  const robotsTxt = fs.existsSync(robotsPath) ? fs.readFileSync(robotsPath, 'utf8') : '';
  const llmsTxt = fs.existsSync(llmsPath) ? fs.readFileSync(llmsPath, 'utf8') : '';
  const headersTxt = fs.existsSync(headersPath) ? fs.readFileSync(headersPath, 'utf8') : '';
  const redirectsTxt = fs.existsSync(redirectsPath) ? fs.readFileSync(redirectsPath, 'utf8') : '';

  const sitemapLocSet = new Set(
    [...sitemapXml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim()),
  );

  let htmlPresent = 0;
  let jsonLdValidRoutes = 0;
  let organizationIdPresentRoutes = 0;
  let duplicateOrganizationRoutes = 0;
  let duplicateHeadTagRoutes = 0;
  let canonicalPresent = 0;
  let canonicalSitemapParityRoutes = 0;
  let fabricatedOfferNodes = 0;
  let faqParityMismatches = 0;
  let h1Present = 0;
  const distTitles = new Set<string>();
  const distMetas = new Set<string>();

  const paraCounts = new Map<string, number>();
  let totalToolParas = 0;

  for (const route of expectedRoutes) {
    if (!fs.existsSync(route.filePath)) continue;
    htmlPresent++;
    const content = fs.readFileSync(route.filePath, 'utf8');

    if (route.kind === 'tool') {
      const toolName = (content.match(/<h1[^>]*>([^<]+)<\/h1>/i)?.[1] || '').trim();
      const paras = [...content.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)]
        .map((m) => m[1].replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim())
        .filter(Boolean);
      for (const p of paras) {
        totalToolParas++;
        const norm = toolName ? p.split(toolName).join('{TOOL}') : p;
        paraCounts.set(norm, (paraCounts.get(norm) ?? 0) + 1);
      }
    }

    const titleMatches = [...content.matchAll(/<title>([^<]+)<\/title>/gi)];
    if (titleMatches[0]?.[1]) distTitles.add(titleMatches[0][1].trim());

    const metaMatches = [...content.matchAll(/<meta\s+name="description"\s+content="([^"]+)"/gi)];
    if (metaMatches[0]?.[1]) distMetas.add(metaMatches[0][1].trim());

    const canonicalMatches = [
      ...content.matchAll(/<link\s+rel="canonical"\s+href="(https?:\/\/[^"]+)"/gi),
    ];
    if (canonicalMatches.length >= 1) {
      canonicalPresent++;
      const canonicalHref = canonicalMatches[0][1];
      if (canonicalHref === route.expectedUrl && sitemapLocSet.has(canonicalHref)) {
        canonicalSitemapParityRoutes++;
      }
    }
    if (titleMatches.length > 1 || metaMatches.length > 1 || canonicalMatches.length > 1) {
      duplicateHeadTagRoutes++;
    }

    if (/<h1[^>]*>[^<]+<\/h1>/i.test(content)) {
      h1Present++;
    }

    const visibleDetailsCount = (content.match(/<details(?:\s+open)?>/gi) ?? []).length;

    const ldMatches = [...content.matchAll(/<script\s+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
    if (ldMatches.length >= 1) {
      try {
        let orgCount = 0;
        let hasOrgId = false;
        let schemaFaqCount = 0;

        for (const m of ldMatches) {
          const parsed = JSON.parse(m[1]) as {
            '@type'?: string;
            '@id'?: string;
            offers?: unknown;
            mainEntity?: unknown[];
            '@graph'?: Array<{
              '@type'?: string;
              '@id'?: string;
              offers?: unknown;
              mainEntity?: unknown[];
            }>;
          };
          const nodes = Array.isArray(parsed['@graph']) ? parsed['@graph'] : [parsed];
          for (const node of nodes) {
            if (node['@type'] === 'Organization') {
              orgCount++;
              if (node['@id'] === BRAND_INFO.organizationId) {
                hasOrgId = true;
              }
            }
            if (node.offers) {
              fabricatedOfferNodes++;
            }
            if (node['@type'] === 'FAQPage' && Array.isArray(node.mainEntity)) {
              schemaFaqCount += node.mainEntity.length;
            }
          }
        }

        if (route.kind === 'category' && (schemaFaqCount > 0 || visibleDetailsCount > 0)) {
          faqParityMismatches++;
        } else if ((route.kind === 'home' || route.kind === 'tool') && schemaFaqCount !== visibleDetailsCount) {
          faqParityMismatches++;
        }

        if (hasOrgId && orgCount === 1) {
          organizationIdPresentRoutes++;
        } else if (orgCount > 1) {
          duplicateOrganizationRoutes++;
        }
        jsonLdValidRoutes++;
      } catch {
        // invalid JSON-LD
      }
    }
  }

  let repeatedToolParas = 0;
  for (const [, c] of paraCounts) {
    if (c > 2) repeatedToolParas += c;
  }
  const boilerplateSharePct =
    totalToolParas > 0 ? Math.round((repeatedToolParas / totalToolParas) * 1000) / 10 : 0;

  const homeHtml = fs.existsSync(path.join(DIST_DIR, 'index.html'))
    ? fs.readFileSync(path.join(DIST_DIR, 'index.html'), 'utf8')
    : '';
  let countMismatches = 0;
  if (!homeHtml.includes(String(totalTools)) || !llmsTxt.includes(String(totalTools))) {
    countMismatches++;
  }
  for (const cat of TOOL_CATEGORIES) {
    const expectedCount = PUBLISHED_TOOLS.filter((t) => t.category === cat).length;
    if (!llmsTxt.includes(`${cat} (${expectedCount} tools)`)) {
      countMismatches++;
    }
  }

  const sitemapUrls = (sitemapXml.match(/<loc>/g) ?? []).length;
  const robotsHasSitemap = /Sitemap:\s*https?:\/\/[^\s]+\/sitemap\.xml/i.test(robotsTxt);
  const llmsAligned =
    llmsTxt.includes('ARNZO') && llmsTxt.includes('arnzo.com') && llmsTxt.includes('/about');

  const headersValid =
    headersTxt.includes('Content-Security-Policy:') &&
    headersTxt.includes('X-Content-Type-Options: nosniff') &&
    headersTxt.includes('X-Frame-Options: SAMEORIGIN');
  const redirectLines = redirectsTxt
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l && !l.startsWith('#'));
  const redirectsClean =
    redirectLines.includes('/* /index.html 200') &&
    redirectLines.every(
      (l) => l === '/* /index.html 200' || /^\/tools\/[a-z0-9-]+\s+\/[a-z0-9/-]+\s+301$/.test(l),
    );

  // Ensure zero PLANNED tool routes leaked into sitemap or dist
  const leakedPlannedInDistOrSitemap = PLANNED_TOOLS.filter(
    (p) =>
      sitemapXml.includes(`/tools/${p.slug}`) ||
      fs.existsSync(path.join(DIST_DIR, 'tools', `${p.slug}.html`)) ||
      fs.existsSync(path.join(DIST_DIR, 'tools', p.slug, 'index.html')),
  ).length;

  const report = {
    totalPublishedTools: totalTools,
    totalCategories: TOOL_CATEGORIES.length + browseCategories.length,
    totalRoutes,
    uniqueSlugs: slugs.size,
    uniqueTitles: titles.size,
    titlesOver60,
    uniqueMetaDescriptions: metas.size,
    metaDescriptions110to155: metaInRange,
    metaOutside110to155,
    malformedMetaEndings,
    minMetaLen,
    maxMetaLen,
    uniqueH1s: h1s.size,
    fluffFaqCount,
    wrongJsonExamplePages,
    boilerplateSharePct,
    countMismatches,
    minKeywordCount,
    maxKeywordCount,
    toolsWithProcessingClassification,
    staticHtmlFilesInDist: htmlPresent,
    uniqueDistTitles: distTitles.size,
    uniqueDistMetas: distMetas.size,
    canonicalTagsInDist: canonicalPresent,
    canonicalSitemapParityRoutes,
    h1TagsInDist: h1Present,
    jsonLdValidRoutes,
    organizationIdPresentRoutes,
    duplicateOrganizationRoutes,
    duplicateHeadTagRoutes,
    fabricatedOfferNodes,
    faqParityMismatches,
    sitemapUrlsInDist: sitemapUrls,
    leakedPlannedInDistOrSitemap,
    robotsTxtInDist: Boolean(robotsTxt),
    robotsPointsToSitemap: robotsHasSitemap,
    llmsTxtInDist: Boolean(llmsTxt),
    llmsTxtAligned: llmsAligned,
    brandLogoAssetInDist: fs.existsSync(logoPath),
    manifestInDist: fs.existsSync(manifestPath),
    securityHeadersValid: headersValid,
    redirectsClean,
  };

  console.log(JSON.stringify(report, null, 2));

  if (
    slugs.size !== totalTools ||
    titles.size !== totalTools ||
    titlesOver60 > 0 ||
    metas.size !== totalTools ||
    metaInRange !== totalTools ||
    metaOutside110to155 > 0 ||
    malformedMetaEndings > 0 ||
    fluffFaqCount > 0 ||
    wrongJsonExamplePages > 0 ||
    boilerplateSharePct > 25 ||
    countMismatches > 0 ||
    toolsWithProcessingClassification !== totalTools ||
    htmlPresent !== totalRoutes ||
    distTitles.size !== totalRoutes ||
    distMetas.size !== totalRoutes ||
    canonicalPresent !== totalRoutes ||
    canonicalSitemapParityRoutes !== totalRoutes ||
    h1Present !== totalRoutes ||
    jsonLdValidRoutes !== totalRoutes ||
    organizationIdPresentRoutes !== totalRoutes ||
    duplicateOrganizationRoutes > 0 ||
    duplicateHeadTagRoutes > 0 ||
    fabricatedOfferNodes > 0 ||
    faqParityMismatches > 0 ||
    sitemapUrls !== totalRoutes ||
    leakedPlannedInDistOrSitemap > 0 ||
    !robotsHasSitemap ||
    !llmsAligned ||
    !fs.existsSync(logoPath) ||
    !fs.existsSync(manifestPath) ||
    !headersValid ||
    !redirectsClean
  ) {
    process.exitCode = 1;
  }
}

runAudit();
