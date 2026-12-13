# Initial Load / Reload Flickering Diagnosis & Fix Report

- **Target:** `https://tools.arnzo.com` (`feature/arnzo-complete-ui-ux-redesign`)
- **Date:** 2026-12-14

## 1. Root Cause
1. **Prerender-to-React Replacement:** `scripts/prerender.ts` previously injected handcrafted SEO HTML directly into `<div id="root">`, which `createRoot()` replaced on mount.
2. **Font Reflow:** `index.html` loaded Google Fonts with `display=swap`, causing text reflow after first paint.
3. **Lazy Suspense Height Mismatch:** `App.tsx` and `ToolWorkspace.tsx` Suspense fallbacks were shorter than the rendered workspace and below-fold SEO sections, pushing the footer down.

## 2. Fix Implemented (Route-Ready Commit-Aware Handoff)
1. **Route-Aware Readiness (`src/utils/routeReady.ts`, `src/main.tsx`):**
   - `scripts/prerender.ts` renders static SEO HTML into `#arnzo-prerender` (immediately visible and crawlable when JS is disabled).
   - `src/main.tsx` registers a one-time `arnzo-app-ready` listener before calling `createRoot(rootEl).render(<App />)` and hides `#root` (`position: fixed; inset: 0; opacity: 0; pointer-events: none; overflow: hidden; aria-hidden="true"`) until ready.
   - `useRouteReady()` (`useLayoutEffect`) fires `signalRouteReady()` only when the actual route's primary interactive content commits: `HubView` (hub/browse/category), `EngineReadyGate` inside `ToolWorkspace.tsx` (after the lazy tool engine chunk loads), `AboutPage`, `PrivacyPage`, `ContactPage`, `EcosystemPage`, or `ErrorBoundary.componentDidCatch` on lazy-load failure.
   - On `arnzo-app-ready`, `#arnzo-prerender` is removed and `#root` inline staging styles + `aria-hidden` are cleared. If React fails to mount, `#arnzo-prerender` remains visible.
2. **Font & Skeleton Stability (`index.html`, `src/App.tsx`, `src/components/ToolWorkspace.tsx`):** Switched Google Fonts to `display=optional`, set `min-h-[560px]` on `App.tsx` Suspense fallback, and `min-h-[340px]` / `min-h-[680px]` on `WorkspaceSkeleton` / `BelowFoldSkeleton`.

## 3. Measured CLS Before vs. After (Playwright `PerformanceObserver` `layout-shift`)

| Route & Viewport | CLS Before | CLS After | Status |
|---|---:|---:|---|
| `/` (`1440×900`) | `0.0338` | `0` | **0 CLS** |
| `/` (`390×844`) | `0.0002` | `0` | **0 CLS** |
| `/browse/accounting-tax` (`1440×900`) | `0.0003` | `0` | **0 CLS** |
| `/tools/working-capital-dso` (`1440×900`) | `0.0516` | `0` | **0 CLS** |
