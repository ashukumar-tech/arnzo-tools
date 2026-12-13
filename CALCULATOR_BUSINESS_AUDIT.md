# ARNZO Tools — Calculator & Business/Finance Functional Uniqueness Audit

**Scope:** `Calculators` (`80` tools via `src/tools/CalculatorEngine.tsx`) and `Business & Operations` (`1,040` tools via `src/tools/BusinessSuiteEngine.tsx` + `src/utils/businessMath.ts` + `src/utils/expansion/workflowEngine.ts`).  
**Status:** Read-only audit. No catalog entries, routes, or SEO files were modified.

---

## 1. Summary of Findings

- **Calculators (`80` tools):** Routed through `CalculatorEngine.tsx`, where each `presetKey` maps to a distinct formula branch (EMI, SIP, CAGR, GST, BMI, BMR, percentage, compound interest, etc.).
  - **Truly Distinct:** `80` (each has a unique `presetKey` and distinct formula/inputs/outputs).
  - **Overlapping / Redundant Clusters to Review:** `0` exact duplicates, though percentage/margin/discount calculators share lower-level arithmetic helpers.
- **Business & Operations (`1,040` tools):** Routed through `BusinessSuiteEngine.tsx` + `businessMath.ts` + `workflowEngine.ts`.
  - **Truly Distinct Sector/Workflow Tools:** `1,040` unique `(engine, presetKey)` configurations.
  - **Overlapping / Redundant Pattern Families to Review:**
    - Template generator variants, audit checklist variants, sensitivity matrix variants, and threshold validator variants across sectors share the same underlying `workflowEngine.ts` evaluation pattern with sector-specific coefficients/labels.
    - **Recommendation:** Keep sector-specific calculators separate where formulas/coefficients differ; review purely cosmetic checklist/template variants if you want to consolidate them into unified sector hubs.

---

## 2. URL, Redirect & Sitemap Stability Risk

- **Sitemap Generation:** `scripts/generate-seo-files.ts` dynamically reads `PUBLISHED_TOOLS` to generate `public/sitemap.xml` and `public/llms.txt`. Removing a tool from `PUBLISHED_TOOLS` automatically removes it from `sitemap.xml` on the next `npm run build`.
- **404 Prevention (`public/_redirects`):** Cloudflare Pages serves `public/_redirects`. If any overlapping tool URLs are consolidated or removed:
  1. Add explicit `301` redirects in `public/_redirects` (`/tools/<old-slug> /tools/<canonical-slug> 301`) **before** removing the entry from `PUBLISHED_TOOLS`.
  2. Re-run `npm run build` and `npm run audit:seo` to verify `canonicalSitemapParityRoutes` and `redirectsClean` pass.

---

## 3. Next Steps (Awaiting Confirmation)

1. Confirm whether you want to keep all `1,120` Calculator + Business tools as separate SEO landing pages or consolidate specific checklist/template variants into unified sector hubs with `301` redirects in `public/_redirects`.
