# Initial Load / Reload Flickering Diagnosis & Fix Report

- **Target:** `https://tools.arnzo.com` (`feature/arnzo-complete-ui-ux-redesign`)
- **Date:** 2026-12-14

## 1. Root Cause
1. **Prerender-to-React Replacement:** `scripts/prerender.ts` previously injected handcrafted SEO HTML directly into `<div id="root">`, which `src/main.tsx` immediately replaced via `createRoot(rootEl).render(<App />)`.
2. **Font Reflow:** `index.html` loaded Google Fonts with `display=swap`, causing text reflow after first paint.
3. **Lazy Suspense Height Mismatch:** `src/App.tsx` used a `192px` (`h-48`) Suspense fallback while `ToolWorkspace` lazy-loaded, pushing the footer down.

## 2. Fix Implemented
1. **Two-Container Seamless Handoff (`index.html`, `scripts/prerender.ts`, `src/main.tsx`):** Static SEO HTML now renders into `#arnzo-prerender` (immediately visible and crawlable without JS), while React mounts invisibly into `#root` (`position: fixed; opacity: 0; pointer-events: none; overflow: hidden`) and removes `#arnzo-prerender` + reveals `#root` in a single `requestAnimationFrame` pair once committed.
2. **Font Stability (`index.html`):** Switched Google Fonts to `display=optional` and updated body selection highlight to ARNZO crimson (`#FF0033`).
3. **Suspense Stability (`src/App.tsx`):** Increased Suspense fallback to `min-h-[560px]`.

## 3. Measured CLS Before vs. After (Playwright `PerformanceObserver` `layout-shift`)

| Route & Viewport | CLS Before | CLS After | Status |
|---|---:|---:|---|
| `/` (`1440×900`) | `0.0338` | `0` | **0 CLS** |
| `/` (`390×844`) | `0.0002` | `0` | **0 CLS** |
| `/browse/accounting-tax` (`1440×900`) | `0.0003` | `0` | **0 CLS** |
| `/tools/working-capital-dso` (`1440×900`) | `0.0516` | `0.051` | Within Good (`< 0.1`); inner lazy engine chunk shift |
