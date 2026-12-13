import fs from 'fs';
import path from 'path';
import {
  BRAND_INFO,
  ECOSYSTEM_PRODUCTS,
  PROCESSING_MODE_LABELS,
} from '../src/data/brand.ts';
import { CATEGORY_MAP, categoryToSlug, TOOL_CATEGORIES } from '../src/data/categories.ts';
import {
  DISCOVERY_CATEGORY_DIRECTORY,
  getAvailableDiscoveryCategories,
  getDiscoveryCategoryCounts,
  getDiscoveryCategoryId,
} from '../src/data/discoveryCategories.ts';
import { getHubFaqs } from '../src/data/hubFaqs.ts';
import { PUBLISHED_TOOLS } from '../src/data/tools.config.ts';
import type { ToolCategory, ToolDefinition } from '../src/types/tool.ts';
import {
  buildEditorialPageSeo,
  buildHubSeo,
  buildBrowseCategorySeo,
  buildToolSeo,
  type EditorialPageType,
  type SeoPayload,
} from '../src/utils/seo.ts';
import { hydrateToolDetails } from '../src/utils/toolContent.ts';

const SITE_ORIGIN = (process.env.SITE_URL || BRAND_INFO.platformUrl).replace(/\/+$/, '');
const DIST_DIR = path.resolve(process.cwd(), 'dist');

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function safeJsonLd(schemas: Record<string, unknown>[]): string {
  return schemas
    .map(
      (schema) =>
        `    <script type="application/ld+json" data-arnzo-jsonld="true">${JSON.stringify(schema).replace(/</g, '\\u003c')}</script>`,
    )
    .join('\n');
}

function injectHeadAndBody(templateHtml: string, seo: SeoPayload, bodyHtml: string): string {
  let html = templateHtml;

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${escapeHtml(seo.title)}</title>`);

  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${escapeHtml(seo.description)}" />`,
  );

  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${escapeHtml(seo.title)}" />`,
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${escapeHtml(seo.description)}" />`,
  );

  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/?>/i,
    `<link rel="canonical" href="${escapeHtml(seo.canonicalUrl)}" />`,
  );

  html = html.replace(/<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>\s*/gi, '');
  html = html.replace(/<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>\s*/gi, '');
  html = html.replace(/<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>\s*/gi, '');

  const extraMeta = [
    `<meta property="og:url" content="${escapeHtml(seo.canonicalUrl)}" />`,
    `<meta name="twitter:title" content="${escapeHtml(seo.title)}" />`,
    `<meta name="twitter:description" content="${escapeHtml(seo.description)}" />`,
    safeJsonLd(seo.jsonLd),
  ].join('\n    ');

  html = html.replace(
    /<script\s+type="application\/ld\+json"\s+data-arnzo-jsonld="true">[\s\S]*?<\/script>/i,
    extraMeta,
  );

  html = html.replace('<div id="root"></div>', `<div id="root">${bodyHtml}</div>`);

  return html;
}

function renderShellHeader(): string {
  return `
      <header class="pb-5 border-b border-white/10 flex flex-wrap items-center justify-between gap-4">
        <div>
          <a href="/" class="font-bold text-base text-[#F8FAFC]">${escapeHtml(BRAND_INFO.platformName)}</a>
          <a href="${escapeHtml(BRAND_INFO.parentUrl)}" class="ml-2 text-xs text-[#7B8598]">${escapeHtml(BRAND_INFO.attributionLabel)}</a>
        </div>
        <nav aria-label="Primary navigation" class="flex flex-wrap gap-4 text-xs text-[#94A3B8]">
          <a href="/">Home</a>
          <a href="/#directory">All Tools</a>
          <a href="/#categories">Categories</a>
          <a href="/about/">About</a>
        </nav>
      </header>`;
}

function renderShellFooter(): string {
  return `
      <footer class="pt-8 mt-10 border-t border-white/10 text-xs text-[#94A3B8] grid grid-cols-1 md:grid-cols-3 gap-6">
        <div>
          <strong class="text-[#F8FAFC]">${escapeHtml(BRAND_INFO.platformName)}</strong>
          <p class="mt-1">${escapeHtml(BRAND_INFO.tagline)}</p>
          <p class="mt-1 text-[#7B8598]">${escapeHtml(BRAND_INFO.privacyStatement)}</p>
          <p class="mt-1 text-[#64748B]">${escapeHtml(BRAND_INFO.copyright)}</p>
        </div>
        <div>
          <strong class="text-[#F8FAFC]">Explore</strong>
          <ul class="mt-1 space-y-1">
            <li><a href="/">Home</a></li>
            <li><a href="/#directory">All Tools</a></li>
            <li><a href="/#categories">Categories</a></li>
            <li><a href="/ecosystem/">Ecosystem</a></li>
          </ul>
        </div>
        <div>
          <strong class="text-[#F8FAFC]">ARNZO &amp; Trust</strong>
          <ul class="mt-1 space-y-1">
            <li><a href="/about/">About ARNZO</a></li>
            <li><a href="/privacy/">Privacy Policy</a></li>
            <li><a href="/contact/">Contact</a></li>
            <li><a href="${escapeHtml(BRAND_INFO.parentUrl)}">arnzo.com</a></li>
          </ul>
        </div>
      </footer>`;
}

function renderCategoryLinksHtml(): string {
  const coreLinks = TOOL_CATEGORIES.map(
    (cat) =>
      `<a href="/category/${categoryToSlug(cat)}">${escapeHtml(cat)} (${PUBLISHED_TOOLS.filter((t) => t.category === cat).length})</a>`,
  );
  const browseCounts = getDiscoveryCategoryCounts(PUBLISHED_TOOLS);
  const browseLinks = getAvailableDiscoveryCategories(PUBLISHED_TOOLS).map(
    (cat) => `<a href="/browse/${cat.slug}">${escapeHtml(cat.name)} (${browseCounts[cat.id] ?? 0})</a>`,
  );
  return [...browseLinks, ...coreLinks].join(' · ');
}

function renderBrowseBody(categoryId: string): string {
  const category = DISCOVERY_CATEGORY_DIRECTORY.find((item) => item.id === categoryId);
  if (!category) throw new Error('Unknown browse category: ' + categoryId);
  const list = PUBLISHED_TOOLS.filter((tool) => getDiscoveryCategoryId(tool) === category.id);
  const featuredLinks = list.slice(0, 80)
    .map((tool) => '<li><a href="/tools/' + escapeHtml(tool.slug) + '">' + escapeHtml(tool.name) + '</a> — ' + escapeHtml(tool.shortDescription) + '</li>')
    .join('\\n          ');
  return `
    <div class="min-h-screen bg-[#0B0D10] text-[#E6E9EF] px-6 py-8 max-w-5xl mx-auto">
      ${renderShellHeader()}
      <main class="py-8 space-y-6">
        <nav aria-label="Breadcrumb" class="text-xs text-[#94A3B8]"><a href="/">Home</a> / <a href="/#categories">Browse categories</a> / ${escapeHtml(category.name)}</nav>
        <h1 class="text-2xl font-semibold text-[#F8FAFC]">${escapeHtml(category.name)} Tools (${list.length})</h1>
        <p class="text-sm text-[#94A3B8]">${escapeHtml(category.description)}</p>
        <ul class="space-y-2 text-sm text-[#CBD5E1]">${featuredLinks}</ul>
      </main>
      ${renderShellFooter()}
    </div>`;
}

function renderHubBody(category: ToolCategory | null): string {
  const list = category
    ? PUBLISHED_TOOLS.filter((t) => t.category === category)
    : PUBLISHED_TOOLS;
  const catMeta = category ? CATEGORY_MAP[category] : null;
  const heading = catMeta
    ? `${catMeta.name} Utilities (${list.length})`
    : `${BRAND_INFO.platformName} (${PUBLISHED_TOOLS.length}+ Client-Side Tools)`;
  const intro = catMeta
    ? catMeta.description
    : 'Focused everyday browser utilities by ARNZO with zero file uploads. Explore dedicated tool pages below:';

  const featuredLinks = list
    .slice(0, 60)
    .map(
      (t) =>
        `<li><a href="/tools/${escapeHtml(t.slug)}">${escapeHtml(t.name)}</a> — ${escapeHtml(t.shortDescription)}</li>`,
    )
    .join('\n          ');

  const hubFaqHtml = !category
    ? `\n        <section aria-labelledby="hub-faq-heading">\n          <h2 id="hub-faq-heading">About ARNZO Utilities Hub</h2>\n          ${getHubFaqs(PUBLISHED_TOOLS.length)
            .map(
              (f, idx) =>
                `<details${idx === 0 ? ' open' : ''}><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`,
            )
            .join('\n          ')}\n        </section>`
    : '';

  return `
    <div class="min-h-screen bg-[#0B0D10] text-[#E6E9EF] px-6 py-8 max-w-5xl mx-auto">
      ${renderShellHeader()}
      <main class="py-8 space-y-6">
        <nav aria-label="Categories" class="text-xs text-[#94A3B8]">${renderCategoryLinksHtml()}</nav>
        <h1 class="text-2xl font-semibold text-[#F8FAFC]">${escapeHtml(heading)}</h1>
        <p class="text-sm text-[#94A3B8]">${escapeHtml(intro)}</p>
        <ul class="space-y-2 text-sm text-[#CBD5E1]">
          ${featuredLinks}
        </ul>${hubFaqHtml}
      </main>
      ${renderShellFooter()}
    </div>`;
}

function renderToolBody(tool: ToolDefinition, related: ToolDefinition[]): string {
  const details = hydrateToolDetails(tool);

  const stepsHtml = details.howToSteps
    .map((s, idx) => `<li><strong>0${idx + 1}.</strong> ${escapeHtml(s)}</li>`)
    .join('\n            ');

  const limitationsHtml = details.limitations
    .map((l) => `<li>${escapeHtml(l)}</li>`)
    .join('\n            ');

  const examplesHtml = details.examples
    .map(
      (ex) =>
        `<tr><td>${escapeHtml(ex.input)}</td><td>${escapeHtml(ex.output)}</td><td>${escapeHtml(ex.note ?? '')}</td></tr>`,
    )
    .join('\n            ');

  const faqsHtml = details.faqs
    .map(
      (f, idx) =>
        `<details${idx < 2 ? ' open' : ''}><summary>${escapeHtml(f.question)}</summary><p>${escapeHtml(f.answer)}</p></details>`,
    )
    .join('\n          ');

  const relatedHtml = related
    .map((r) => `<li><a href="/tools/${escapeHtml(r.slug)}">${escapeHtml(r.name)}</a></li>`)
    .join('\n          ');

  return `
    <div class="min-h-screen bg-[#0B0D10] text-[#E6E9EF] px-6 py-8 max-w-5xl mx-auto">
      ${renderShellHeader()}
      <main class="py-8 space-y-8">
        <nav aria-label="Breadcrumb" class="text-xs text-[#94A3B8]">
          <a href="/">${escapeHtml(BRAND_INFO.platformName)}</a> / <a href="/category/${categoryToSlug(tool.category)}">${escapeHtml(tool.category)}</a> / <span>${escapeHtml(tool.name)}</span>
        </nav>
        <section>
          <h1 class="text-2xl font-semibold text-[#F8FAFC]">${escapeHtml(details.h1)}</h1>
          <p class="mt-1 text-xs text-[#7B8598]">${escapeHtml(tool.category)} · ${escapeHtml(tool.subcategory)} · ${escapeHtml(PROCESSING_MODE_LABELS[tool.processingMode])}</p>
          <p class="mt-2 text-sm text-[#94A3B8]">${escapeHtml(details.usageNote)}</p>
        </section>
        <section aria-label="Interactive workspace">
          <p class="text-xs text-[#8A94A6]">Loading interactive ${escapeHtml(tool.name)} workspace…</p>
        </section>
        <section>
          <h2>Quick Answer: What does ${escapeHtml(tool.name)} do?</h2>
          <p>${escapeHtml(details.aeoQuickAnswer)}</p>
          <h2>Browser Execution &amp; Privacy Architecture</h2>
          <p>${escapeHtml(details.geoSummary)}</p>
        </section>
        <section>
          <h2>How to use ${escapeHtml(tool.name)}</h2>
          <ol>${stepsHtml}</ol>
          <h2>Technical Guide &amp; Limitations</h2>
          <p>${escapeHtml(details.technicalDetails)}</p>
          <ul>${limitationsHtml}</ul>
        </section>
        <section>
          <h2>${escapeHtml(tool.name)} Examples &amp; Reference Values</h2>
          <table>
            <thead><tr><th>Input / Scenario</th><th>Output</th><th>Notes</th></tr></thead>
            <tbody>${examplesHtml}</tbody>
          </table>
        </section>
        <section>
          <h2>Frequently Asked Questions about ${escapeHtml(tool.name)}</h2>
          ${faqsHtml}
        </section>
        <section>
          <h2>Common Searches &amp; Related Topics</h2>
          <p>${escapeHtml(details.relatedKeywords.join(' · '))}</p>
        </section>
        <section>
          <h2>Related ${escapeHtml(tool.category)} utilities</h2>
          <ul>${relatedHtml}</ul>
        </section>
      </main>
      ${renderShellFooter()}
    </div>`;
}

function renderEditorialBody(page: EditorialPageType): string {
  let contentHtml = '';
  if (page === 'about') {
    contentHtml = `
        <h1>About ARNZO and the ARNZO Tools platform</h1>
        <p>${escapeHtml(BRAND_INFO.parentSummary)}</p>
        <h2>What ARNZO builds</h2>
        <p>Based in ${escapeHtml(BRAND_INFO.location)}, ARNZO develops practical software across business websites, mobile applications, custom operational CRMs, SaaS platforms, and dedicated browser utilities.</p>
        <h2>ARNZO Tools as a product</h2>
        <p>${escapeHtml(BRAND_INFO.platformName)} brings together ${PUBLISHED_TOOLS.length} focused browser utilities across ${TOOL_CATEGORIES.length} categories under one fast, static interface. All utilities currently hosted here run locally inside your browser using HTML5 Canvas, Web Crypto, and JavaScript.</p>
        <p><a href="/ecosystem/">Explore the ARNZO Ecosystem</a> · <a href="/privacy/">Read the Privacy Policy</a> · <a href="${escapeHtml(BRAND_INFO.parentLinks.about)}">Visit arnzo.com/about</a></p>`;
  } else if (page === 'ecosystem') {
    const cards = ECOSYSTEM_PRODUCTS.map(
      (p) =>
        `<li><h2>${escapeHtml(p.name)} (${escapeHtml(p.status)})</h2><p>${escapeHtml(p.purpose)}</p><p>Audience: ${escapeHtml(p.audience)}</p><p><a href="${escapeHtml(p.url)}">${escapeHtml(p.domainLabel)}</a></p></li>`,
    ).join('\n          ');
    contentHtml = `
        <h1>ARNZO Product Ecosystem</h1>
        <p>Verified web utilities and software platforms developed and operated by ARNZO.</p>
        <ul>
          ${cards}
        </ul>`;
  } else if (page === 'privacy') {
    const clientSideCount = PUBLISHED_TOOLS.filter((t) => t.processingMode === 'client-side').length;
    contentHtml = `
        <h1>Privacy Policy &amp; Processing Audit</h1>
        <p>Every tool on ${escapeHtml(BRAND_INFO.platformName)} is classified by execution behavior. Audited breakdown across ${PUBLISHED_TOOLS.length} published tools: Entirely client-side (${clientSideCount}), Client-side with external requests (0), Server-side (0), Third-party API dependent (0), Mixed processing (0).</p>
        <h2>Files, Storage, Cookies &amp; Analytics</h2>
        <p>Tool files stay in temporary browser memory and are not uploaded. Only up to 8 recent tool IDs are saved locally in localStorage (arnzo_recent_tools_v1), with zero advertising cookies or behavioral tracking pixels. Optional cookieless Cloudflare Web Analytics loads only when explicitly configured via environment token and respects Global Privacy Control.</p>
        <p>Parent privacy notice: <a href="${escapeHtml(BRAND_INFO.parentLinks.privacy)}">arnzo.com/privacy-policy</a></p>`;
  } else {
    contentHtml = `
        <h1>Contact ARNZO</h1>
        <p>Direct email: <a href="mailto:${escapeHtml(BRAND_INFO.contactEmail)}">${escapeHtml(BRAND_INFO.contactEmail)}</a></p>
        <p>Location: ${escapeHtml(BRAND_INFO.location)} — Serving ${escapeHtml(BRAND_INFO.serviceArea)}.</p>
        <p>Formal project inquiries: <a href="${escapeHtml(BRAND_INFO.parentLinks.contact)}">arnzo.com/contact</a></p>`;
  }

  return `
    <div class="min-h-screen bg-[#0B0D10] text-[#E6E9EF] px-6 py-8 max-w-5xl mx-auto">
      ${renderShellHeader()}
      <main class="py-8 space-y-6">
        ${contentHtml}
      </main>
      ${renderShellFooter()}
    </div>`;
}

function main(): void {
  const indexHtmlPath = path.join(DIST_DIR, 'index.html');
  if (!fs.existsSync(indexHtmlPath)) {
    throw new Error(`dist/index.html not found at ${indexHtmlPath}. Run vite build first.`);
  }

  const templateHtml = fs.readFileSync(indexHtmlPath, 'utf8');
  let generatedCount = 0;

  // 1. Pre-render Home (/)
  const homeSeo = buildHubSeo(PUBLISHED_TOOLS.length, null, SITE_ORIGIN, '/');
  fs.writeFileSync(indexHtmlPath, injectHeadAndBody(templateHtml, homeSeo, renderHubBody(null)), 'utf8');
  generatedCount++;

  // 2. Pre-render Editorial & Trust routes (/about/, /ecosystem/, /privacy/, /contact/)
  const editorialPages: EditorialPageType[] = ['about', 'ecosystem', 'privacy', 'contact'];
  for (const page of editorialPages) {
    const pageSeo = buildEditorialPageSeo(page, PUBLISHED_TOOLS.length, SITE_ORIGIN);
    const outDir = path.join(DIST_DIR, page);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, 'index.html'),
      injectHeadAndBody(templateHtml, pageSeo, renderEditorialBody(page)),
      'utf8',
    );
    generatedCount++;
  }

  // 3. Pre-render Category pages (/category/<slug>.html for Cloudflare Pages Clean URLs)
  const categoryDir = path.join(DIST_DIR, 'category');
  fs.mkdirSync(categoryDir, { recursive: true });
  for (const category of TOOL_CATEGORIES) {
    const slug = categoryToSlug(category);
    const catPath = `/category/${slug}`;
    const catSeo = buildHubSeo(PUBLISHED_TOOLS.length, category, SITE_ORIGIN, catPath);
    fs.writeFileSync(
      path.join(categoryDir, `${slug}.html`),
      injectHeadAndBody(templateHtml, catSeo, renderHubBody(category)),
      'utf8',
    );
    generatedCount++;
  }

  // 4. Pre-render task-oriented browse category pages
  const browseDir = path.join(DIST_DIR, 'browse');
  fs.mkdirSync(browseDir, { recursive: true });
  const browseCounts = getDiscoveryCategoryCounts(PUBLISHED_TOOLS);
  for (const category of getAvailableDiscoveryCategories(PUBLISHED_TOOLS)) {
    const categorySeo = buildBrowseCategorySeo(category, browseCounts[category.id] ?? 0, SITE_ORIGIN);
    fs.writeFileSync(
      path.join(browseDir, category.slug + '.html'),
      injectHeadAndBody(templateHtml, categorySeo, renderBrowseBody(category.id)),
      'utf8',
    );
    generatedCount++;
  }

  // 5. Pre-render all PUBLISHED Tool pages (/tools/<slug>.html for Cloudflare Pages Clean URLs)
  const toolsDir = path.join(DIST_DIR, 'tools');
  fs.mkdirSync(toolsDir, { recursive: true });
  for (const tool of PUBLISHED_TOOLS) {
    const details = hydrateToolDetails(tool);
    const toolSeo = buildToolSeo(tool, details, SITE_ORIGIN);
    const sameSub = PUBLISHED_TOOLS.filter(
      (t) => t.id !== tool.id && t.subcategory === tool.subcategory,
    );
    const sameCat = PUBLISHED_TOOLS.filter(
      (t) => t.id !== tool.id && t.category === tool.category && t.subcategory !== tool.subcategory,
    );
    const related = [...sameSub, ...sameCat].slice(0, 6);

    fs.writeFileSync(
      path.join(toolsDir, `${tool.slug}.html`),
      injectHeadAndBody(templateHtml, toolSeo, renderToolBody(tool, related)),
      'utf8',
    );
    generatedCount++;
  }

  console.log(`Pre-rendered ${generatedCount} static HTML pages into dist/`);
}

main();
