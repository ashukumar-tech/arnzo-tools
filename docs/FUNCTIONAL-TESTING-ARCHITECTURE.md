# ARNZO Tools — Automated Functional Testing Architecture

## 1. Overview
Playwright (Chromium) based functional testing infrastructure designed to validate all **2,038** published tools in `src/data/tools.config.ts` without modifying production behavior, routes, or SEO metadata.

## 2. Directory Structure
- `tests/e2e/types.ts` — `ToolTestStatus` (`PASS | FAIL | NOT_TESTED | INFRA_ERROR`), `ToolTestResult`, and `EngineAdapter` interfaces.
- `tests/e2e/harness.ts` — Chromium browser lifecycle, route navigation, console/pageerror collection, failure screenshots (`tests/reports/screenshots/`).
- `tests/adapters/index.ts` — Engine-specific adapters for all 16 engines (`json-formatter`, `password-generator`, `unit-converter`, `calculator`, `business-suite`, `text-case`, `dev-codec`, `color-css`, plus `NOT_TESTED` placeholders for binary media/file engines until fixtures are attached).
- `scripts/run-functional-audit.ts` — CLI runner supporting `--limit=N`, `--engine=<engine>`, and `--base-url=<url>`.
- `tests/reports/functional-audit-report.json` — Structured JSON output.

## 3. Execution Commands
```bash
# Run representative sample across engines (default 16)
npm run test:e2e

# Run with custom limit or engine filter
npx tsx scripts/run-functional-audit.ts --limit=50 --engine=unit-converter

# Print latest JSON report
npm run test:functional:report
```

## 4. Limitations
- Media/file engines (`image-*`, `video-suite`, `audio-suite`, `tts-suite`, `utility-suite`) are explicitly marked `NOT_TESTED` until binary file fixtures are added, ensuring no false `PASS` results.
