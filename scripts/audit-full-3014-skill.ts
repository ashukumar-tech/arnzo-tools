import fs from 'node:fs';
import path from 'node:path';

const distDir = path.resolve(process.cwd(), 'dist');
const publicDir = path.resolve(process.cwd(), 'public');
const reportDir = path.resolve(process.cwd(), 'reports');

function collectHtmlFiles(dir: string, base = ''): { relPath: string; fullPath: string }[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const results: { relPath: string; fullPath: string }[] = [];
  for (const e of entries) {
    const full = path.join(dir, e.name);
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) {
      results.push(...collectHtmlFiles(full, rel));
    } else if (e.isFile() && e.name.endsWith('.html')) {
      results.push({ relPath: rel, fullPath: full });
    }
  }
  return results;
}

const htmlFiles = collectHtmlFiles(distDir);
const validRoutes = new Set<string>();
for (const f of htmlFiles) {
  let route = '/' + f.relPath.replace(/\\/g, '/');
  if (route.endsWith('/index.html')) {
    route = route.slice(0, -'/index.html'.length) || '/';
  } else if (route === '/index.html') {
    route = '/';
  } else if (route.endsWith('.html')) {
    route = route.slice(0, -'.html'.length);
  }
  validRoutes.add(route);
}

const llmsTxtExists = fs.existsSync(path.join(publicDir, 'llms.txt'));
const llmsFullTxtExists = fs.existsSync(path.join(publicDir, 'llms-full.txt'));
const sitemapExists = fs.existsSync(path.join(publicDir, 'sitemap.xml'));
const robotsExists = fs.existsSync(path.join(publicDir, 'robots.txt'));

let seoSum = 0;
let geoSum = 0;
let aeoSum = 0;
let below95 = 0;
let brokenInternalLinks = 0;
let toolPagesCount = 0;
const lowRoutes: { route: string; seo: number; geo: number; aeo: number }[] = [];

for (const f of htmlFiles) {
  const html = fs.readFileSync(f.fullPath, 'utf8');
  const isToolPage = f.relPath.replace(/\\/g, '/').startsWith('tools/') && f.relPath !== 'tools/index.html';
  if (isToolPage) toolPagesCount++;

  // Pillar 1: SEO (0-100)
  let seo = 0;
  const h1Matches = html.match(/<h1[\s>]/gi) || [];
  if (h1Matches.length === 1) seo += 20;
  if (/<title>[^<]{15,}<\/title>/i.test(html)) seo += 20;
  if (/<meta\s+name="description"\s+content="[^"]{100,}"/i.test(html)) seo += 20;
  if (/<link\s+rel="canonical"\s+href="https:\/\/tools\.arnzo\.com[^"]*"/i.test(html)) seo += 20;
  if (/property="og:title"/i.test(html) && /name="twitter:card"/i.test(html)) seo += 10;
  if (sitemapExists && robotsExists) seo += 10;

  // Check internal /tools/ links
  const linkMatches = [...html.matchAll(/href="(\/tools\/[^"#?]+)"/gi)];
  for (const m of linkMatches) {
    if (!validRoutes.has(m[1])) {
      brokenInternalLinks++;
    }
  }

  // Pillar 2: GEO (0-100)
  let geo = 0;
  const hasEntitySchema = isToolPage
    ? /"(WebApplication|SoftwareApplication)"/i.test(html)
    : /"(CollectionPage|WebSite|WebPage|AboutPage|ContactPage|SoftwareApplication)"/i.test(html);
  const hasOrgSchema = /"Organization"/i.test(html);
  if (hasEntitySchema) geo += 30;
  if (hasOrgSchema) geo += 20;
  if (llmsTxtExists) geo += 15;
  if (llmsFullTxtExists) geo += 15;
  if (html.length > 3000) geo += 20;

  // Pillar 3: AEO (0-100)
  let aeo = 0;
  if (isToolPage) {
    if (/"FAQPage"/i.test(html)) aeo += 40;
    if (/"HowTo"/i.test(html)) aeo += 30;
    if (/<h2|<h3/i.test(html)) aeo += 30;
  } else {
    aeo = 100;
  }

  seoSum += seo;
  geoSum += geo;
  aeoSum += aeo;

  const avg = (seo + geo + aeo) / 3;
  if (avg < 95) {
    below95++;
    if (lowRoutes.length < 15) {
      lowRoutes.push({ route: f.relPath, seo, geo, aeo });
    }
  }
}

const total = htmlFiles.length || 1;
const avgSeo = Number((seoSum / total).toFixed(1));
const avgGeo = Number((geoSum / total).toFixed(1));
const avgAeo = Number((aeoSum / total).toFixed(1));
const composite = Number(((avgSeo + avgGeo + avgAeo) / 3).toFixed(1));

const summary = {
  totalHtmlRoutes: htmlFiles.length,
  toolPagesCount,
  avgSeo,
  avgGeo,
  avgAeo,
  composite,
  below95,
  brokenInternalLinks,
  llmsTxtExists,
  llmsFullTxtExists,
  sitemapExists,
  robotsExists,
  lowRoutes,
};

console.log(JSON.stringify(summary, null, 2));

if (!fs.existsSync(reportDir)) fs.mkdirSync(reportDir, { recursive: true });
const md = `# ARNZO Tools — 3,014-Page SEO / GEO / AEO Audit Report

- **Total HTML Routes Audited:** ${htmlFiles.length}
- **Tool Pages Audited:** ${toolPagesCount}
- **Average SEO Score:** ${avgSeo} / 100
- **Average GEO Score:** ${avgGeo} / 100
- **Average AEO Score:** ${avgAeo} / 100
- **Overall Composite Score:** ${composite} / 100
- **Routes Scoring < 95:** ${below95}
- **Broken Internal Links:** ${brokenInternalLinks}
- **llms.txt:** ${llmsTxtExists ? 'PASS' : 'MISSING'}
- **llms-full.txt:** ${llmsFullTxtExists ? 'PASS' : 'MISSING'}
- **sitemap.xml / robots.txt:** ${sitemapExists && robotsExists ? 'PASS' : 'MISSING'}
`;
fs.writeFileSync(path.join(reportDir, 'seo-geo-aeo-3014-audit.md'), md, 'utf8');
