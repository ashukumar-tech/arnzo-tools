# Data Processing & Privacy Audit Report

- **Generated:** 2026-12-13T21:38:51.522Z
- **Total Published Tools:** 3000

## A. Registry-Declared Processing Modes
- `client-side`: 3000

## B. Static Source Scan Findings (`src/tools/*`)
- `CoreBatch15Engine.tsx`: external-url-literal — Static string templates/examples for code generators; no runtime network call executed by engine.
- `DevCodecEngine.tsx`: external-url-literal — Static string templates/examples for code generators; no runtime network call executed by engine.

## C. Shared App-Level Network Behavior
- Google Fonts stylesheet and WOFF2 font requests (fonts.googleapis.com, fonts.gstatic.com)
- Cloudflare Pages static HTML/JS/CSS asset delivery
- Optional Cloudflare Web Analytics (only active when explicit hex token is configured)

## D. Static Classification by Tool Count (Not User Traffic %)
- `LOCAL_ONLY` (by static engine scan + registry): 2999 (99.97%)
- `CLIENT_WITH_NETWORK` (`tts-suite` voice model download): 1 (0.03%)
- `SERVER_SIDE` / `THIRD_PARTY_API` / `HYBRID`: 0

## E. Limitations & Runtime Verification Scope
- A static source scan does not prove runtime behavior for all 3,000 tools individually.
- Representative runtime network monitoring is performed via Playwright across sampled engines.
