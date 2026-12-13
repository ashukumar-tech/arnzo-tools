import fs from 'node:fs';
import path from 'node:path';
import { chromium, type Browser } from 'playwright';
import type { ToolDefinition } from '../../src/types/tool';
import { getEngineAdapter } from '../adapters';
import type { ToolTestResult } from './types';

export async function runFunctionalHarness(
  tools: ToolDefinition[],
  baseUrl: string,
): Promise<ToolTestResult[]> {
  const screenshotDir = path.resolve('tests/reports/screenshots');
  fs.mkdirSync(screenshotDir, { recursive: true });

  let browser: Browser | null = null;
  const results: ToolTestResult[] = [];

  try {
    browser = await chromium.launch({ headless: true });
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();

    for (const tool of tools) {
      const start = Date.now();
      const consoleErrors: string[] = [];
      const pageErrors: string[] = [];

      const onConsole = (msg: { type: () => string; text: () => string }) => {
        if (msg.type() === 'error') consoleErrors.push(msg.text());
      };
      const onPageError = (err: Error) => pageErrors.push(err.message);

      page.on('console', onConsole);
      page.on('pageerror', onPageError);

      try {
        await page.goto(`${baseUrl}/tools/${tool.slug}`, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await page.locator('main').waitFor({ state: 'visible', timeout: 10000 });

        const adapter = getEngineAdapter(tool.engine);
        const outcome = await adapter.run(page, tool);

        const hasRuntimeErrors = consoleErrors.length > 0 || pageErrors.length > 0;
        const finalStatus = outcome.status === 'PASS' && hasRuntimeErrors ? 'FAIL' : outcome.status;

        let screenshotPath: string | undefined;
        if (finalStatus === 'FAIL') {
          screenshotPath = path.join(screenshotDir, `${tool.id}.png`);
          await page.screenshot({ path: screenshotPath, fullPage: false });
        }

        results.push({
          toolId: tool.id,
          slug: tool.slug,
          engine: tool.engine,
          presetKey: tool.presetKey || '',
          status: finalStatus,
          durationMs: Date.now() - start,
          actualOutput: outcome.actualOutput,
          expectedRule: outcome.expectedRule,
          consoleErrors,
          pageErrors,
          screenshotPath,
          error: outcome.error,
        });
      } catch (err) {
        const screenshotPath = path.join(screenshotDir, `${tool.id}-error.png`);
        await page.screenshot({ path: screenshotPath }).catch(() => {});
        results.push({
          toolId: tool.id,
          slug: tool.slug,
          engine: tool.engine,
          presetKey: tool.presetKey || '',
          status: 'INFRA_ERROR',
          durationMs: Date.now() - start,
          consoleErrors,
          pageErrors,
          screenshotPath,
          error: err instanceof Error ? err.message : String(err),
        });
      } finally {
        page.off('console', onConsole);
        page.off('pageerror', onPageError);
      }
    }
  } finally {
    if (browser) await browser.close();
  }

  return results;
}
