# ARNZO Tools — Category Quality & Client-Side Engineering Playbook

## 1. Non-Negotiable Rules

- **Keep 100% of existing URLs/slugs live** in routes, category counts, and `sitemap.xml`. Never delete, `301` redirect, deprecate, or `noindex` an existing tool URL to hide a broken or stubbed runner.
- **100% client-side execution:** zero server uploads, zero external paid APIs, and zero backend dependencies.
- **Zero dummy outputs:** zero `Processed "..." locally in browser` / `Executed 100% locally in browser` echo strings, zero generic `valA/valB` fallbacks, and accurate `src/utils/toolContent.ts` copy matching the actual runtime engine of every tool.

---

## 2. UX Benchmark (Modelled on `/tools/ai-subtitle-adder-caption-studio`)

- **Instant 3-step studio shell above the fold:** render clear `1 -> 2 -> 3` workflow steps immediately on first paint, paired with a **1-click sample / preset button** (e.g., `Try Sample Clip`) so users can test the tool without hunting for files.
- **Stage-by-stage progress & cancellation:** display explicit processing stages (e.g., `EXTRACT` -> `DOWNLOAD` -> `TRANSCRIBE` -> `BURN`) with percentage progress, a **Cancel** button, and explicit capability / error / cache recovery actions (`Retry`, `Clear Cache`, `Manual Fallback`).
- **Honest format & browser-API caveats:** clearly state when a feature depends on browser permissions (`getUserMedia`, `getDisplayMedia`, `requestMIDIAccess`), codec support (`MediaRecorder`, `captureStream`), or first-run WASM/ONNX model downloads, and provide a working fallback wherever possible.

---

## 3. Category Rollout Queue (Smallest First)

1. **Audio & Video (85)** — **DONE** (`593b5f4`, `4cc11c1`, `ba87366`, `1ae2984`)
2. **Converters (67)**
3. **Text & Writing (99)**
4. **Image (149)**
5. **Security (150)**
6. **Color & CSS (108)** *(108 live in `validate:inventory`)*
7. **Developer & Code (433)**
8. **Business & Ops (947)**
9. **Calculators (1,117)**

---

## 4. Per-Category Execution Protocol

### Phase 1 — Read-Only Audit (No Edits)
1. Locate the category's registry entries, routes, and runner components.
2. Classify every slug in the category into:
   - `REAL_ENGINE`: genuine interactive client-side engine / Web API implementation.
   - `MATH_OR_TEXT_ONLY`: functional deterministic math or text transform, if applicable.
   - `FAKE_ECHO_OR_FALLBACK`: returns `Processed "..."`, `Executed 100%`, or generic `valA/valB` fallback.
   - `MISMATCHED_BOILERPLATE`: `src/utils/toolContent.ts` runtime/privacy copy does not match the tool's real engine.
3. Output a summary table + exact file/slug list and **wait for user approval** before editing.

### Phase 2 — Scoped Fix & Verification Gate (After Approval)
1. Build real, 100% client-side runners, domain calculators, or interactive studios for every `FAKE_ECHO_OR_FALLBACK` slug without changing URLs or touching unrelated categories.
2. Fix `src/utils/toolContent.ts` copy so Quick Answer and Browser Execution descriptions match each tool's real engine.
3. Add a dedicated category verification script (`scripts/verify-<category>.ts`) asserting zero unhandled fallbacks, zero dummy echo outputs, zero mismatched boilerplate, and 100% `dist/tools/<slug>.html` + `dist/sitemap.xml` parity.
4. Run the full verification gate before deploying:
   - `npm run lint` (`tsc --noEmit`)
   - `npm run validate:inventory`
   - `npm run build`
   - `npm run audit:seo`
   - `npm test`
   - `npx tsx scripts/verify-<category>.ts`
