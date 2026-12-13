import fs from 'fs';
import path from 'path';
import { BRAND_INFO, ECOSYSTEM_PRODUCTS } from '../src/data/brand.ts';
import { categoryToSlug, TOOL_CATEGORIES } from '../src/data/categories.ts';
import { getAvailableDiscoveryCategories, getDiscoveryCategoryCounts } from '../src/data/discoveryCategories.ts';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const SITE_ORIGIN = (process.env.SITE_URL || BRAND_INFO.platformUrl).replace(/\/+$/, '');
const TODAY = new Date().toISOString().slice(0, 10);
const PUBLIC_DIR = path.resolve(process.cwd(), 'public');

const EDITORIAL_PATHS = ['/about/', '/ecosystem/', '/privacy/', '/contact/'] as const;
const BROWSE_CATEGORIES = getAvailableDiscoveryCategories(PUBLISHED_TOOLS);
const BROWSE_COUNTS = getDiscoveryCategoryCounts(PUBLISHED_TOOLS);

function escapeXml(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function generateSitemap(): string {
  const urls: Array<{ loc: string; priority: string; changefreq: string }> = [
    { loc: `${SITE_ORIGIN}/`, priority: '1.0', changefreq: 'weekly' },
    ...EDITORIAL_PATHS.map((p) => ({
      loc: `${SITE_ORIGIN}${p}`,
      priority: '0.8',
      changefreq: 'monthly',
    })),
  ];

  for (const cat of TOOL_CATEGORIES) {
    urls.push({
      loc: `${SITE_ORIGIN}/category/${categoryToSlug(cat)}`,
      priority: '0.9',
      changefreq: 'weekly',
    });
  }

  for (const category of BROWSE_CATEGORIES) {
    urls.push({ loc: `${SITE_ORIGIN}/browse/${category.slug}`, priority: '0.85', changefreq: 'weekly' });
  }

  for (const tool of PUBLISHED_TOOLS) {
    urls.push({
      loc: `${SITE_ORIGIN}/tools/${tool.slug}`,
      priority: tool.featured || tool.popular ? '0.9' : '0.8',
      changefreq: 'monthly',
    });
  }

  const lines = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls.map(
      (u) =>
        `  <url><loc>${escapeXml(u.loc)}</loc><lastmod>${TODAY}</lastmod><changefreq>${u.changefreq}</changefreq><priority>${u.priority}</priority></url>`,
    ),
    '</urlset>',
    '',
  ];

  return lines.join('\n');
}

function generateRobots(): string {
  return [
    'User-agent: *',
    'Allow: /',
    '',
    `Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

function generateLlmsTxt(): string {
  const categoryLines = TOOL_CATEGORIES.map((cat) => {
    const count = PUBLISHED_TOOLS.filter((t) => t.category === cat).length;
    return `- [${cat} (${count} tools)](${SITE_ORIGIN}/category/${categoryToSlug(cat)})`;
  });

  const browseCategoryLines = BROWSE_CATEGORIES.map((category) =>
    `- [${category.name} (${BROWSE_COUNTS[category.id] ?? 0} tools)](${SITE_ORIGIN}/browse/${category.slug}): ${category.description}`,
  );

  const featuredLines = PUBLISHED_TOOLS.filter((t) => t.featured || t.popular)
    .slice(0, 30)
    .map((t) => {
      const details = hydrateToolDetails(t);
      return `- [${t.name}](${SITE_ORIGIN}/tools/${t.slug}): ${details.quickAnswer}`;
    });

  const ecosystemLines = ECOSYSTEM_PRODUCTS.map(
    (p) => `- [${p.name}](${p.url}): ${p.tagline} (${p.status})`,
  );

  return [
    `# ${BRAND_INFO.platformName}`,
    '',
    `> A browser utilities platform built and maintained by [${BRAND_INFO.parentName}](${BRAND_INFO.parentUrl}/), featuring ${PUBLISHED_TOOLS.length} published tools across ${TOOL_CATEGORIES.length} categories executed locally in your browser.`,
    '',
    '## Parent Organization & Identity',
    `- Parent Brand: ${BRAND_INFO.parentName} (${BRAND_INFO.organizationName})`,
    `- Parent Website: ${BRAND_INFO.parentUrl}/`,
    `- Platform URL: ${SITE_ORIGIN}/`,
    `- Location: ${BRAND_INFO.location}`,
    `- Contact: ${BRAND_INFO.contactEmail}`,
    '',
    '## Platform Pages',
    `- [Home](${SITE_ORIGIN}/)`,
    `- [About ARNZO](${SITE_ORIGIN}/about/)`,
    `- [ARNZO Ecosystem](${SITE_ORIGIN}/ecosystem/)`,
    `- [Privacy Policy & Processing Audit](${SITE_ORIGIN}/privacy/)`,
    `- [Contact](${SITE_ORIGIN}/contact/)`,
    '',
    '## Processing Architecture & Privacy Audit',
    `- Audited Published Tools: ${PUBLISHED_TOOLS.length}`,
    `- Entirely client-side: ${PUBLISHED_TOOLS.filter((t) => t.processingMode === 'client-side').length}`,
    '- Execution APIs: HTML5 Canvas 2D, Web Crypto API, and deterministic browser JavaScript.',
    '- Storage & Telemetry: Stores up to 8 recent tool IDs in localStorage (`arnzo_recent_tools_v1`); optional cookieless Cloudflare Web Analytics loads only when explicitly configured via environment token.',
    '- External Requests on Page Load: Static font stylesheets (fonts.googleapis.com / fonts.gstatic.com) and Cloudflare Pages CDN static delivery.',
    '',
    '## Tool Categories',
    ...categoryLines,
    '',
    '## Browse by Purpose',
    ...browseCategoryLines,
    '',
    '## Verified ARNZO Product Ecosystem',
    ...ecosystemLines,
    '',
    '## Popular & Featured Utilities',
    ...featuredLines,
    '',
    '## Full Index',
    `- Sitemap: ${SITE_ORIGIN}/sitemap.xml`,
    '',
  ].join('\n');
}

const totalSitemapUrls = 1 + EDITORIAL_PATHS.length + TOOL_CATEGORIES.length + BROWSE_CATEGORIES.length + PUBLISHED_TOOLS.length;

fs.mkdirSync(PUBLIC_DIR, { recursive: true });
fs.writeFileSync(path.join(PUBLIC_DIR, 'sitemap.xml'), generateSitemap(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'robots.txt'), generateRobots(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms.txt'), generateLlmsTxt(), 'utf8');
fs.writeFileSync(path.join(PUBLIC_DIR, 'llms-full.txt'), generateLlmsTxt(), 'utf8');

console.log(
  `Generated sitemap.xml (${totalSitemapUrls} URLs), robots.txt, and llms.txt in public/`,
);
