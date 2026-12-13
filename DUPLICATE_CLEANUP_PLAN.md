# ARNZO Tools — Remaining Duplicate & FAQ Cleanup Plan

**Baseline:** `1,088` published entries in `PUBLISHED_TOOLS` (`src/data/tools.config.ts`).  
**Status:** Read-only plan. `PUBLISHED_TOOLS` and `public/_redirects` have **not** been modified.

---

## 1. Remaining Overlapping / Near-Duplicate Pairs (`2` Candidates)

| Tool to Review / Merge | Canonical Tool | Reason | Proposed `301` Redirect |
|---|---|---|---|
| `jwt-signing-secret` (`password-generator` / `security`) | `jwt-generator-hs256` (`/tools/jwt-generator-hs256`) | Overlapping HS256 JWT secret/token workflow | `/tools/jwt-signing-secret /tools/jwt-generator-hs256 301` |
| `env-secret-masker` (`dev-codec`) | `env-file-validator` (`/tools/env-file-validator`) | Overlapping `.env` inspection/validation workflow | `/tools/env-secret-masker /tools/env-file-validator 301` |

- **Post-Cleanup Count (if approved):** `1,088 - 2 = 1,086` published tools (`1,100` pre-rendered routes).
- **Note:** All `600` directional `unit-converter` pairs, `240` `business-suite` tools, and `80` `calculator` tools have distinct `(engine, presetKey)` configurations and are kept intact.

---

## 2. Duplicate FAQ Fix (`uniqueFaqSets: 1,085 / 1,088` -> `1,088 / 1,088`)
- **Root Cause:** `image-color-picker`, `image-watermark-tool`, and `image-border-maker` (`engine: 'utility-suite'`) share the same fallback FAQ set as `image-dimensions-inspector` in `src/utils/toolContent.ts`.
- **Fix:** Add `${tool.name}` / tool-specific answers to the `utility-suite` FAQ branch in `src/utils/toolContent.ts` so `uniqueFaqSets` reaches `100%` (`0` duplicate FAQ sets in `npm run audit:seo`).

---

**Waiting for your approval** to apply the `2` consolidations (`301` redirects in `public/_redirects` + `docs/REMOVED-URLS-LOG.md`) and the `3` Image FAQ fixes.
