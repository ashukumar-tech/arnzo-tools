import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const require = createRequire(new URL('../../package.json', import.meta.url));
const { chromium } = require('playwright');

const base = process.env.BASE_URL || 'http://localhost:4173';
const browser = await chromium.launch();
const consoleErrors = [];

const routes = [
  { path: '/', delayPattern: null, readySelector: 'main h1' },
  { path: '/browse/accounting-tax', delayPattern: null, readySelector: 'main h1' },
  { path: '/tools/working-capital-dso', delayPattern: '**/assets/*BusinessSuiteEngine*.js', readySelector: 'main input' },
  { path: '/about/', delayPattern: '**/assets/AboutPage*.js', readySelector: 'main h1' },
  { path: '/privacy/', delayPattern: '**/assets/PrivacyPage*.js', readySelector: 'main h1' },
  { path: '/contact/', delayPattern: '**/assets/ContactPage*.js', readySelector: 'main h1' },
  { path: '/ecosystem/', delayPattern: '**/assets/EcosystemPage*.js', readySelector: 'main h1' },
];

const routeResults = {};

for (const route of routes) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  page.on('console', (m) => {
    if (m.type() === 'error') consoleErrors.push(`${route.path}: ${m.text()}`);
  });
  await page.addInitScript(() => {
    window.__cls = 0;
    new PerformanceObserver((list) => {
      for (const e of list.getEntries()) {
        if (!e.hadRecentInput) window.__cls += e.value;
      }
    }).observe({ type: 'layout-shift', buffered: true });
  });

  if (route.delayPattern) {
    await page.route(route.delayPattern, async (r) => {
      await new Promise((res) => setTimeout(res, 500));
      await r.continue();
    });
  }

  await page.goto(`${base}${route.path}`, { waitUntil: 'domcontentloaded' });
  let duringDelayPrerender = null;
  if (route.delayPattern) {
    await page.waitForTimeout(150);
    duringDelayPrerender = (await page.locator('#arnzo-prerender').count()) === 1;
    assert.equal(duringDelayPrerender, true, `${route.path}: #arnzo-prerender should remain during lazy delay`);
  }

  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(150);

  const prerenderCount = await page.locator('#arnzo-prerender').count();
  assert.equal(prerenderCount, 0, `${route.path}: #arnzo-prerender must be removed after ready`);

  const rootAriaHidden = await page.locator('#root').getAttribute('aria-hidden');
  assert.equal(rootAriaHidden, null, `${route.path}: #root must not remain aria-hidden`);

  const primaryVisible = await page.locator(route.readySelector).first().isVisible();
  assert.equal(primaryVisible, true, `${route.path}: primary route content must be visible`);

  const navCount = await page.locator('nav[aria-label="Primary navigation"]').count();
  assert.equal(navCount, 1, `${route.path}: must have exactly 1 primary navigation landmark`);

  const cls = await page.evaluate(() => Number(window.__cls.toFixed(4)));
  routeResults[route.path] = { duringDelayPrerender, prerenderRemoved: true, primaryVisible, navCount, cls };
  await page.close();
}

// Simulated lazy-load failure test -> ErrorBoundary fallback must become visible and prerender removed
const errPage = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await errPage.route('**/assets/*BusinessSuiteEngine*.js', (r) => r.abort('failed'));
await errPage.goto(`${base}/tools/working-capital-dso`, { waitUntil: 'networkidle' });
await errPage.waitForTimeout(200);
const errorHeading = await errPage.locator('text=Unable to load this utility').isVisible();
const errPrerenderCount = await errPage.locator('#arnzo-prerender').count();
assert.equal(errorHeading, true, 'ErrorBoundary fallback must be visible on lazy chunk failure');
assert.equal(errPrerenderCount, 0, 'Prerender must be removed so ErrorBoundary is accessible');
await errPage.close();

// JS-disabled prerender verification
const noJsCtx = await browser.newContext({ javaScriptEnabled: false });
const noJsPage = await noJsCtx.newPage();
await noJsPage.goto(`${base}/tools/working-capital-dso`, { waitUntil: 'domcontentloaded' });
const noJsH1 = await noJsPage.locator('#arnzo-prerender h1').textContent();
assert.ok(noJsH1 && noJsH1.includes('Working Capital'), 'JS-disabled prerender H1 must be present');
await noJsCtx.close();

assert.equal(consoleErrors.length, 0, `Unexpected console errors: ${consoleErrors.join('; ')}`);

console.log(
  JSON.stringify(
    {
      base,
      routeResults,
      lazyFailureFallbackVisible: errorHeading,
      noJsPrerenderH1: noJsH1,
      consoleErrors,
    },
    null,
    2,
  ),
);
await browser.close();
