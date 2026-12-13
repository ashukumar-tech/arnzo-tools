# ARNZO Tools — Complete UI/UX Redesign Audit & Design System Plan

**Branch:** `feature/arnzo-complete-ui-ux-redesign`  
**Production Status:** Untouched (`main` / `tools.arnzo.com` preserved)  
**Scope:** Desktop, Tablet, Mobile Browser, and Installed PWA  
**Contact Rule:** Zero login/registration; Contact ARNZO via `mailto:contact@ranzo.com` (no phone numbers).

---

## 1. Phase 1 — Screen-by-Screen Audit (Verified Codebase)

| Screen / Surface | Current State & Verified Findings | Proposed Redesign Improvement | Preserved Functionality |
|---|---|---|---|
| **Desktop Header & Sidebar** | `Header.tsx` + `Sidebar.tsx` render a clean dark shell, but `Sidebar.tsx` footer links (`arnzo.com`, `sitemap.xml`) are compact. | Single unified brand mark, `Ctrl+K` command search, Contact ARNZO (`mailto:contact@ranzo.com`) icon, and padded sidebar footer. | All category counts (`3,000` tools), `Recently Used`, and `All Tools` routing. |
| **Homepage (`/`)** | `HubView.tsx` has hero, search, categories, and directory grid. | Compact command-first hero (`All Your Daily Tools in One Place`), live search suggestions, popular shortcuts, Featured Tools, Explore Categories, Starred/Favorites, Recently Used. | Existing hero background image, `PUBLISHED_TOOLS` registry, `seo.ts` metadata. |
| **Search Experience** | Live filtering works in-memory; mobile search needs dedicated full-screen/overlay focus. | YouTube-style live suggestions dropdown with highlighted matches, category badges, keyboard navigation, Escape-to-close, and full Search Results view on Enter. | In-memory search across `name`, `category`, `subcategory`, `shortDescription`, `tags`. |
| **Category Pages (`/category/<slug>`)** | Fixed 100+ tag wall into single-row pill bar + `All Topics (N)` select dropdown. | Add breadcrumbs, category description, search within category, clean sorting (`All`, `Popular`, `Recently Used`, `A-Z`), and pagination. | Exact category slugs and `3,014` pre-rendered routes. |
| **Tool Workspace (`/tools/<slug>`)** | `ToolWorkspace.tsx` + 35 lazy-loaded engines. | 2-column workbench (`lg:grid-cols-12`) with grouped inputs, live output card, Copy/Download/Reset actions, plus AEO/GEO/FAQ sections below. | 100% of calculation formulas, `CoreBatch1..35Engine.tsx`, and JSON-LD schemas. |
| **Favorites & Recently Used** | `favorites.ts` (`arnzo_favorite_tools_v1`) + `arnzo_recent_tools_v1` in `localStorage`. | Dedicated Starred Tools & Recently Used sections with empty states and one-click remove/clear. | `localStorage` persistence without any login. |
| **Contact ARNZO** | `ContactPage.tsx` exists. | Replace any account/login icon with Contact ARNZO mail icon; clickable `mailto:contact@ranzo.com` with subject presets (General Enquiry, Feedback, Tool Request, Bug Report, Business Enquiry, Partnership, Promotion). | Zero fake forms, zero phone numbers. |
| **Mobile Browser & Installed PWA** | `PwaBottomNav.tsx` exists. | Distinct mobile browser header + dedicated mobile search overlay; standalone PWA bottom nav (`Home`, `Explore`, `Search`, `Saved`, `Contact`) with safe-area insets. | Existing `manifest.webmanifest` and service worker. |

---

## 2. Complete ARNZO Design System (Tokens)

- **Main Background:** `#08090C` / `#090B0E`
- **Secondary / Surface:** `#0F1117` / `#111114`
- **Elevated Surface:** `#141821` / `#1B1B20`
- **Primary Brand Accent:** `#E11D48` / `#FF0033` (ARNZO Crimson)
- **Primary Text:** `#F8FAFC` / `#F5F5F5`
- **Secondary Text:** `#94A3B8` / `#A3A3A3`
- **Hairline Borders:** `rgba(255, 255, 255, 0.08)`
- **Typography:** `Plus Jakarta Sans` (display), `DM Sans` / `Inter` (UI), `JetBrains Mono` (`tabular-nums` for numbers/code).

---

## 3. Next Implementation Phases (Ready on `feature/arnzo-complete-ui-ux-redesign`)
1. **Phase 2 & 3:** Upgrade `Header.tsx`, `Sidebar.tsx`, `HubView.tsx`, `ToolWorkspace.tsx`, `ContactPage.tsx`, and `Footer.tsx`.
2. **Phase 4 & 5:** Verify Mobile Browser, Tablet, Desktop, and Installed PWA layouts + accessibility.
3. **Phase 6:** Run `npm run build` and `npm run audit:seo` on the branch without touching production.
