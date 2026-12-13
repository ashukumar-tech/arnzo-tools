import type { Page } from 'playwright';
import type { ToolDefinition, ToolEngine } from '../../src/types/tool';

export type ToolTestStatus = 'PASS' | 'FAIL' | 'NOT_TESTED' | 'INFRA_ERROR';

export interface ToolTestResult {
  toolId: string;
  slug: string;
  engine: ToolEngine;
  presetKey: string;
  status: ToolTestStatus;
  durationMs: number;
  actualOutput?: string;
  expectedRule?: string;
  consoleErrors: string[];
  pageErrors: string[];
  screenshotPath?: string;
  error?: string;
}

export interface EngineAdapter {
  engine: ToolEngine;
  run: (page: Page, tool: ToolDefinition) => Promise<{
    status: ToolTestStatus;
    actualOutput?: string;
    expectedRule?: string;
    error?: string;
  }>;
}
