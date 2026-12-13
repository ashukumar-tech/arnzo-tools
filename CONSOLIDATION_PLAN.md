# ARNZO Tools — Preset & Variant Consolidation Plan

**Baseline:** `1,238` published entries in `PUBLISHED_TOOLS` (`src/data/tools.config.ts`).  
**Status:** Read-only plan. No entries in `PUBLISHED_TOOLS` or `public/_redirects` have been modified.

---

## 1. Preset & Variant Clusters Proposed for Consolidation

| Engine / Cluster | Current Entries | Canonical Tool(s) | Variants to Consolidate (`301` Redirects) | Built-in Controls |
|---|---:|---:|---:|---|
| `json-formatter` | 5 | 1 (`/tools/json-formatter`) | 4 | Mode tabs: Format, Validate, Minify, One-Line |
| `password-generator` | 15 | 1 (`/tools/password-generator`) | 14 | Presets: Password, PIN, Passphrase, API Key, Length/Charset |
| `image-compressor` | 13 | 1 (`/tools/image-compressor`) | 12 | Target KB/MB & quality slider |
| `image-resizer` | 25 | 1 (`/tools/image-resizer`) | 24 | Social/document dimension presets + custom W×H |
| `image-converter` | 13 | 1 (`/tools/image-format-converter`) | 12 | Source/target format selector (PNG, JPEG, WebP, etc.) |
| `image-effects` | 16 | 1 (`/tools/image-effects`) | 15 | Filter, crop, rotate, flip controls |
| `text-case` | 50 | 1 (`/tools/text-case-converter`) | 49 | Case/count/line transform mode selector |
| `color-css` | 50 | 16 core | 34 | Unified color/gradient/shadow/CSS controls |
| **Subtotal (Non-Unit)** | **187** | **23** | **164** | **164 `301` redirects** |
| `unit-converter` (Optional) | 600 | ~15 category hubs | ~585 | Category + From/To unit selectors |

---

## 2. Duplicate Image FAQ Fix (`audit:seo`)
- **Affected Tools (`3`):** `image-color-picker`, `image-watermark-tool`, `image-border-maker` (currently sharing `image-dimensions-inspector` fallback FAQs in `src/utils/toolContent.ts`).
- **Fix:** Add distinct, tool-specific FAQs for each of the 3 tools so `uniqueFaqSets` reaches `100%`.

---

## 3. Safe Execution & Redirect Rules
1. Add explicit `301` redirects in `public/_redirects` (`/tools/<old-slug> /tools/<canonical-slug> 301`) and append them to `docs/REMOVED-URLS-LOG.md`.
2. Update `PUBLISHED_TOOLS` in `src/data/tools.config.ts`.
3. Run `npm run build` and `npm run audit:seo` to regenerate `sitemap.xml`, `llms.txt`, and `dist/`.

**Waiting for your approval:** Should I execute the **164 non-unit consolidations** (keeping `600` unit-converter SEO pages), or **all 749 consolidations** (including unit-converter hubs)?
