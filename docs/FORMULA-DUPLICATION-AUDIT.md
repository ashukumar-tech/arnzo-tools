# ARNZO Tools — Formula Duplication Audit Report

**Repository:** `ashukumar-tech/arnzo-tools`  
**Production:** `https://tools.arnzo.com`  
**Scope:** Read-only audit of all **2,038** published tools in `PUBLISHED_TOOLS` (`src/data/tools.config.ts`).

---

## 1. Executive Summary

- **Total Published Tools Scanned:** `2,038` (across `9` categories and `16` shared engine components)
- **Architectural Finding:** ARNZO Tools already routes all 2,038 tools through **16 shared engine components** (`src/tools/*.tsx`) rather than 2,038 separate React components.
- **Confirmed Duplicate Groups:** **11** primary consolidation groups (where multiple published tool routes share the exact same underlying engine/formula with different `presetKey` labels or unit/presentation presets).
- **Unique Formula / Algorithm Engines Required:** **16** canonical engines (already consolidated at the component level, with opportunities to further deduplicate shared math/preset tables).

---

## 2. Inventory by Engine (`src/tools/*.tsx`)

| Engine ID | Published Tools | Implementation File |
|---|---:|---|
| `business-suite` | 1,040 | `src/tools/BusinessSuiteEngine.tsx` + `src/utils/businessMath.ts` |
| `unit-converter` | 600 | `src/tools/UnitConverterEngine.tsx` + `src/utils/unitMath.ts` |
| `dev-codec` | 109 | `src/tools/DevCodecEngine.tsx` |
| `calculator` | 80 | `src/tools/CalculatorEngine.tsx` |
| `text-case` | 50 | `src/tools/TextCaseCounterTool.tsx` |
| `color-css` | 50 | `src/tools/ColorCssEngine.tsx` |
| `image-resizer` | 25 | `src/tools/ImageResizerTool.tsx` + `src/utils/canvasImage.ts` |
| `image-effects` | 16 | `src/tools/ImageEffectsTool.tsx` + `src/utils/canvasImage.ts` |
| `utility-suite` | 15 | `src/tools/UtilitySuiteEngine.tsx` |
| `password-generator` | 15 | `src/tools/PasswordGeneratorTool.tsx` |
| `image-compressor` | 13 | `src/tools/ImageCompressorTool.tsx` + `src/utils/canvasImage.ts` |
| `image-converter` | 13 | `src/tools/ImageFormatConverterTool.tsx` + `src/utils/canvasImage.ts` |
| `json-formatter` | 5 | `src/tools/JsonFormatterTool.tsx` |
| `video-suite` | 3 | `src/tools/VideoSuiteEngine.tsx` |
| `audio-suite` | 3 | `src/tools/AudioSuiteEngine.tsx` |
| `tts-suite` | 1 | `src/tools/LocalTtsEngine.tsx` |
| **Total** | **2,038** | **16 canonical engine files** |

---

## 3. Duplicate Classification

### Group A & B: Same Formula / Different Presentation & Presets

| Canonical Tool / Engine | Duplicate / Preset Tools | Formula / Algorithm | Evidence | Recommended Action |
|---|---|---|---|---|
| `ImageCompressorTool` | 13 image compression tools | HTML5 Canvas `toBlob(mime, quality)` | All 13 route to `engine: 'image-compressor'` | Keep 1 canonical engine; preserve SEO routes as thin preset wrappers |
| `ImageResizerTool` | 25 image resize/crop tools | Affine Canvas `drawImage` scaling | All 25 route to `engine: 'image-resizer'` | Keep 1 canonical engine; preserve SEO routes as thin preset wrappers |
| `ImageFormatConverterTool` | 13 image format tools | Canvas `toBlob` MIME transcoding | All 13 route to `engine: 'image-converter'` | Keep 1 canonical engine; preserve SEO routes as thin preset wrappers |
| `ImageEffectsTool` | 16 image filter/rotate tools | Canvas `ctx.filter` & affine matrix | All 16 route to `engine: 'image-effects'` | Keep 1 canonical engine; preserve SEO routes as thin preset wrappers |
| `JsonFormatterTool` | 5 JSON format/validate tools | `JSON.parse` + `JSON.stringify` | All 5 route to `engine: 'json-formatter'` | Keep 1 canonical engine with mode presets |
| `PasswordGeneratorTool` | 15 password/key/PIN tools | `crypto.getRandomValues` charset sampling | All 15 route to `engine: 'password-generator'` | Keep 1 canonical engine with charset presets |
| `TextCaseCounterTool` | 50 text case/counter tools | Regex/Unicode case & word/char counting | All 50 route to `engine: 'text-case'` | Keep 1 canonical engine with transform presets |
| `ColorCssEngine` | 50 color/CSS tools | HEX/RGB/HSL math & CSS generators | All 50 route to `engine: 'color-css'` | Keep 1 canonical engine |

### Group C: Same Algorithm, Different Units

| Canonical Tool / Engine | Duplicate / Preset Tools | Formula / Algorithm | Evidence | Recommended Action |
|---|---|---|---|---|
| `UnitConverterEngine` | 600 unit converter tools | Linear factor & offset conversion (`unitMath.ts`) | All 600 route to `engine: 'unit-converter'` | Already consolidated into 1 engine + `unitMath.ts` |

### Group D: Related but Not Identical

| Canonical Tool / Engine | Tools | Formula / Algorithm | Evidence | Recommended Action |
|---|---|---|---|---|
| `BusinessSuiteEngine` | 1,040 business/GST/finance tools | Sector-specific formulas in `businessMath.ts` & `workflowEngine.ts` | Shared engine, distinct sector formulas | Audit `businessMath.ts` for identical percentage/margin helpers |
| `CalculatorEngine` | 80 calculator tools | Distinct math/finance/health formulas | Shared UI shell, distinct formula branches | Extract pure formula functions into `src/engines/formulas/` |

### Group E: Genuinely Different

- `DevCodecEngine` (109 encoding/hashing/crypto tools — distinct codecs/algorithms)
- `UtilitySuiteEngine` (15 specialized browser utilities)
- `VideoSuiteEngine` (3 video tools), `AudioSuiteEngine` (3 audio tools), `LocalTtsEngine` (1 TTS tool)

---

## 4. Proposed Canonical Architecture & Roadmap

1. **Preserve all 2,038 public routes & SEO metadata** (`scripts/prerender.ts`, `sitemap.xml`).
2. **Extract pure formula functions** from `CalculatorEngine.tsx` and `businessMath.ts` into `src/engines/formulas/` (e.g., `percentage.ts`, `compound-interest.ts`, `profit-margin.ts`) with deterministic unit tests in `tests/run-tests.ts`.
3. **Keep existing 16 lazy-loaded engines** (`src/tools/*.tsx`) as thin UI shells over the canonical formula modules.

---

## 5. Second-Stage Consolidation Validation

### 5.1 Group Count Reconciliation
- **11 Consolidation-Candidate Groups** (8 in Group A/B + 1 in Group C + 2 in Group D)
- **5 Distinct Engine Groups** (Group E: `dev-codec`, `utility-suite`, `video-suite`, `audio-suite`, `tts-suite`)
- **Total:** `16` engines covering all `2,038` published tools.

### 5.2 Page-Level Consolidation Decisions

| Engine / Group | Tools | Classification | Rationale |
|---|---:|---|---|
| `image-compressor` | 13 | **SHARED ENGINE, SEPARATE PAGES** | Same Canvas `toBlob` formula, but distinct SEO intent (e.g. "compress JPEG to 20KB" vs "WebP compressor"). |
| `image-resizer` | 25 | **SHARED ENGINE, SEPARATE PAGES** | Same Canvas scaling, distinct social/document preset dimensions & search intent. |
| `image-converter` | 13 | **ONE WORKSPACE** (or Shared Engine) | Format-to-format transcoding; can share one unified converter workspace with format presets. |
| `image-effects` | 16 | **SHARED ENGINE, SEPARATE PAGES** | Distinct user intent (rotate vs grayscale vs blur vs flip). |
| `json-formatter` | 5 | **ONE PAGE** | Identical workflow (`JSON.parse` / `JSON.stringify`); consolidate into `/tools/json-formatter` with mode tabs. |
| `password-generator` | 15 | **ONE PAGE** | Identical `crypto.getRandomValues` engine; consolidate into `/tools/password-generator` with charset presets. |
| `text-case` | 50 | **SHARED ENGINE, SEPARATE PAGES** | Same string transform engine, distinct single-purpose search intents (slugify, camelCase, word counter). |
| `color-css` | 50 | **SHARED ENGINE, SEPARATE PAGES** | Distinct CSS/color utilities sharing conversion helpers. |
| `unit-converter` | 600 | **SHARED ENGINE, SEPARATE PAGES** | Same `unitMath.ts` factor/offset engine, distinct unit-pair search intents (e.g. kg to lbs). |
| `business-suite` | 1,040 | **SHARED ENGINE, SEPARATE PAGES** | Distinct sector/domain calculators; deduplicate shared math helpers in `businessMath.ts`. |
| `calculator` | 80 | **KEEP SEPARATE** (extract shared formulas) | Materially different math/finance/health formulas; extract pure functions to `src/engines/formulas/`. |
| `dev-codec`, `utility-suite`, `video-suite`, `audio-suite`, `tts-suite` | 131 | **KEEP SEPARATE** | Distinct algorithms and user workflows. |

### 5.3 Route Migration Matrix (For `ONE PAGE` Candidates)

| Existing Tool ID / Slug | Canonical Tool ID / Slug | Decision | Required Preset / Mode | Old Route Compatibility | SEO Impact |
|---|---|---|---|---|---|
| `json-validator`, `json-minifier`, `json-beautifier`, `json-to-one-line` | `json-formatter` (`/tools/json-formatter`) | **ONE PAGE** | `mode: format \| validate \| minify \| oneline` | 301/client redirect + canonical tag | Consolidates 5 thin pages into 1 authoritative JSON workspace |
| `pin-generator`, `passphrase-generator`, `api-key-generator`, `random-string-generator` (+10) | `password-generator` (`/tools/password-generator`) | **ONE PAGE** | `preset: password \| pin \| passphrase \| apikey` | 301/client redirect + canonical tag | Consolidates 15 overlapping generator routes |

### 5.4 Prioritized Implementation Plan (Pending Approval)
1. **Phase 1 (Zero SEO Risk):** Extract pure formula helpers from `CalculatorEngine.tsx` and `businessMath.ts` into `src/engines/formulas/` with unit tests.
2. **Phase 2 (Low Risk):** Consolidate `json-formatter` (5 -> 1) and `password-generator` (15 -> 1) with backward-compatible redirects in `public/_redirects`.
3. **Phase 3 (Preserve SEO):** Keep `unit-converter` (600), `business-suite` (1,040), `image-*` (67), `text-case` (50), and `color-css` (50) on their shared engines with separate pre-rendered SEO pages.

