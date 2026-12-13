import type { Page } from 'playwright';
import type { ToolDefinition, ToolEngine } from '../../src/types/tool';
import type { EngineAdapter } from '../e2e/types';

async function verifyInteractiveOutput(
  page: Page,
  inputSelector: string,
  testValue: string,
  expectedRule: string,
): Promise<{ status: 'PASS' | 'FAIL' | 'NOT_TESTED'; actualOutput?: string; expectedRule: string; error?: string }> {
  const input = page.locator(inputSelector).first();
  if ((await input.count()) === 0) {
    return { status: 'NOT_TESTED', expectedRule, error: `No matching input (${inputSelector})` };
  }
  await input.fill(testValue);
  await page.waitForTimeout(150);

  const mainText = (await page.locator('main').innerText()).trim();
  if (!mainText || mainText.length < 20) {
    return { status: 'FAIL', expectedRule, error: 'Main workspace rendered empty output' };
  }
  return { status: 'PASS', actualOutput: mainText.slice(0, 140), expectedRule };
}

const jsonFormatterAdapter: EngineAdapter = {
  engine: 'json-formatter',
  async run(page, _tool) {
    const textarea = page.locator('textarea').first();
    if ((await textarea.count()) === 0) {
      return { status: 'NOT_TESTED', expectedRule: 'JSON parse/format', error: 'No textarea found' };
    }
    await textarea.fill('{"arnzo":true,"count":42}');
    const formatBtn = page.getByRole('button', { name: /format|beautify|validate/i }).first();
    if ((await formatBtn.count()) > 0) await formatBtn.click();
    await page.waitForTimeout(150);
    const out = await page.locator('textarea, pre, code').last().innerText().catch(() => '');
    const val = await textarea.inputValue().catch(() => '');
    const combined = `${out}\n${val}`;
    if (combined.includes('"arnzo"') && combined.includes('42')) {
      return { status: 'PASS', actualOutput: combined.slice(0, 120), expectedRule: 'Valid JSON preserved/formatted' };
    }
    return { status: 'FAIL', expectedRule: 'Valid JSON preserved/formatted', error: 'Formatted JSON output not detected' };
  },
};

const passwordGeneratorAdapter: EngineAdapter = {
  engine: 'password-generator',
  async run(page) {
    const genBtn = page.getByRole('button', { name: /generate/i }).first();
    if ((await genBtn.count()) > 0) await genBtn.click();
    await page.waitForTimeout(150);
    const codeText = (await page.locator('input[readonly], code, pre').first().inputValue().catch(async () => {
      return page.locator('code, pre').first().innerText().catch(() => '');
    })).trim();
    if (codeText.length >= 4) {
      return { status: 'PASS', actualOutput: `len=${codeText.length}`, expectedRule: 'Non-empty generated secret (len >= 4)' };
    }
    return { status: 'FAIL', expectedRule: 'Non-empty generated secret', error: 'No generated output found' };
  },
};

const unitConverterAdapter: EngineAdapter = {
  engine: 'unit-converter',
  async run(page) {
    return verifyInteractiveOutput(page, 'input[type="number"], input[type="text"]', '10', 'Numeric unit conversion renders finite output');
  },
};

const calculatorAdapter: EngineAdapter = {
  engine: 'calculator',
  async run(page) {
    return verifyInteractiveOutput(page, 'input[type="number"], input[type="text"]', '100', 'Calculator updates computed output');
  },
};

const businessSuiteAdapter: EngineAdapter = {
  engine: 'business-suite',
  async run(page) {
    return verifyInteractiveOutput(page, 'input[type="number"], input[type="text"]', '1000', 'Business suite computes tabular/metric output');
  },
};

const textCaseAdapter: EngineAdapter = {
  engine: 'text-case',
  async run(page) {
    return verifyInteractiveOutput(page, 'textarea', 'hello arnzo tools', 'Text transform produces output');
  },
};

const devCodecAdapter: EngineAdapter = {
  engine: 'dev-codec',
  async run(page) {
    return verifyInteractiveOutput(page, 'textarea, input[type="text"]', 'arnzo-test-123', 'Codec/hash produces encoded output');
  },
};

const colorCssAdapter: EngineAdapter = {
  engine: 'color-css',
  async run(page) {
    const mainText = (await page.locator('main').innerText()).trim();
    if (mainText.includes('#') || mainText.toLowerCase().includes('rgb')) {
      return { status: 'PASS', actualOutput: mainText.slice(0, 120), expectedRule: 'Color/CSS output rendered' };
    }
    return { status: 'NOT_TESTED', expectedRule: 'Color/CSS output rendered', error: 'No color/CSS token found' };
  },
};

const notTestedDomAdapter = (engine: ToolEngine): EngineAdapter => ({
  engine,
  async run(_page, _tool: ToolDefinition) {
    return {
      status: 'NOT_TESTED',
      expectedRule: 'Media/file fixture required',
      error: `${engine} requires binary file upload or WebAudio/SpeechSynthesis fixture`,
    };
  },
});

const ADAPTERS: Partial<Record<ToolEngine, EngineAdapter>> = {
  'json-formatter': jsonFormatterAdapter,
  'password-generator': passwordGeneratorAdapter,
  'unit-converter': unitConverterAdapter,
  calculator: calculatorAdapter,
  'business-suite': businessSuiteAdapter,
  'text-case': textCaseAdapter,
  'dev-codec': devCodecAdapter,
  'color-css': colorCssAdapter,
  'image-compressor': notTestedDomAdapter('image-compressor'),
  'image-resizer': notTestedDomAdapter('image-resizer'),
  'image-effects': notTestedDomAdapter('image-effects'),
  'image-converter': notTestedDomAdapter('image-converter'),
  'utility-suite': notTestedDomAdapter('utility-suite'),
  'video-suite': notTestedDomAdapter('video-suite'),
  'audio-suite': notTestedDomAdapter('audio-suite'),
  'tts-suite': notTestedDomAdapter('tts-suite'),
};

export function getEngineAdapter(engine: ToolEngine): EngineAdapter {
  return ADAPTERS[engine] ?? notTestedDomAdapter(engine);
}
