# ARNZO Tools — UI/UX Redesign Specification

**Project:** ARNZO Tools  
**Repository:** `ashukumar-tech/arnzo-tools`  
**Target branch:** `feature/arnzo-complete-ui-ux-redesign`  
**Production site:** `https://tools.arnzo.com`  
**Reference source:** User-provided Jellykit UI export (Markdown snapshot, 13 December 2026)

> This document translates the supplied reference export into requirements for ARNZO Tools. Use the reference for information architecture and interaction patterns only. Do not copy its brand, visual identity, wording, illustrations, exact layout, colors, privacy claims, sponsorships, or tool counts.

---

## 1. Primary objective

Make a large catalogue of approximately 3,000 ARNZO utilities easy to discover and navigate. The present catalogue is too difficult to browse when thousands of tools are grouped into only a handful of broad families. For example, a very large Business & Operations group should be discoverable through meaningful subcategories and tasks rather than one oversized list.

The redesign must improve:
- Finding a tool by name, purpose, sector, file type, or task.
- Browsing a large catalogue without overwhelming users.
- Returning to recently used and favourite tools.
- Moving naturally between the homepage, all-tools directory, category pages, and individual tools.
- Understanding the product on desktop, tablet, mobile browser, and installed PWA.

**This is an information-architecture and UI/UX redesign, not a tool-registry rewrite.**

## 2. Brand and technical constraints

1. Keep ARNZO's existing black/charcoal and crimson-red brand direction. Inspect the current design tokens and reuse them; do not introduce Jellykit's colors or branding.
2. Keep the existing ARNZO logo, typography choices, icon style, component conventions, and visual assets unless a documented defect requires a change.
3. Do not change tool implementations, tool IDs, slugs, publication status, registry records, or working tool URLs as part of this UI task.
4. Preserve existing routing, SEO metadata, canonical URLs, structured data, sitemap generation, prerendering, robots rules, and Cloudflare Pages compatibility.
5. Do not fabricate tool counts, ratings, popularity, usage statistics, supported file types, or privacy/security claims.
6. Use the actual published registry as the single source of truth. Planned, draft, disabled, or unverified entries must not appear as live tools.
7. Avoid adding a new backend, authentication requirement, external analytics dependency, or paid service merely to implement the interface.
8. Any browser-local feature must use the project's existing safe persistence approach where possible. Do not persist file contents or sensitive user data just to support Recent/Favorites.

## 3. Global navigation and search

### Desktop
- Provide a clear top header with ARNZO identity, a prominent global tool-search control, and primary destinations.
- Primary destinations should cover **Home**, **All Tools**, **Recent**, and **Favorites**. Add About or other informational links only where they already exist and fit the current product structure.
- Keep category discovery visible through a structured sidebar or equivalent navigation panel.
- Category labels should be understandable, and counts must be computed from eligible published tools.

### Search
- Search across the complete published catalogue.
- Support matching by tool name and, where the registry contains the data, description, tags, subcategory, sector, and supported task.
- Include keyboard access (for example, Ctrl/Cmd + K), clear focus states, an empty state, and a useful no-results state.
- Search results should show enough context to distinguish similar tools; do not return duplicate records for one tool.

### Mobile and PWA
- Mobile browser layout must behave as a responsive website. Do not draw fake browser chrome.
- Installed standalone PWA may use a compact bottom navigation, with safe-area padding and a clear active state. Do not show the PWA-only navigation in a normal mobile browser.
- Mobile search must be easy to reach and usable without a desktop keyboard shortcut.
- Navigation must not consume excessive vertical space or hide the actual tool catalogue.

## 4. Homepage information architecture

Arrange the homepage as a useful discovery dashboard, not a long undifferentiated wall of tool cards. Use the following sections where the existing registry and product capabilities support them:

1. **Hero and global search** — concise explanation of ARNZO Tools, a strong search entry point, and a truthful live-tool count derived from the registry.
2. **Quick Actions** — a compact, curated row/grid of frequently useful, genuinely published tools. Every card must navigate to a working ARNZO tool route.
3. **Universal file entry (optional, capability-gated)** — a drag/drop or choose-file entry point only if ARNZO can reliably identify file types and route users to compatible tools. Show supported types based on implemented capabilities. Never imply that every file type is supported.
4. **Recent Tools / Recent Files** — show useful local history only when the product can implement it safely. Include a meaningful first-use empty state and a way to clear the history.
5. **Favorites** — allow users to pin/star tools and return to them. Persist only the minimum required metadata locally; include empty and populated states.
6. **Featured Tools** — manually or data-curated tools with useful descriptions. Do not label tools “popular” without evidence.
7. **Explore by Purpose** — make the granular taxonomy a major homepage section. Each category card should show a clear title, short description, and computed published-tool count.
8. **Popular / Most Used (conditional)** — show this only when reliable, consent-appropriate usage data already exists. Otherwise use a neutral label such as “Recommended Tools” or omit the ranking entirely.
9. **Common Tasks** — task-oriented links such as file conversion, compression, formatting, calculation, document work, image work, and other tasks that actually exist in the registry.
10. **All Tools / Browse Directory** — a clear route to the full searchable catalogue.

Do not force every section onto every screen. Prioritize hierarchy, spacing, scanning, and a clear next action.

## 5. Granular taxonomy and category discovery

The reference export demonstrates that users benefit from focused category groupings instead of one giant “Utilities” or “Business” bucket. ARNZO should use a deeper, registry-driven taxonomy.

### Candidate discovery areas

Treat the following as candidate areas to validate against the real ARNZO tool registry, not as a mandate to create empty categories:

- Accounting & Tax
- Finance & Investment
- Billing, Invoices & Pricing
- Sales, CRM & Customer Management
- Marketing, SEO & Growth
- HR, Payroll & People Operations
- E-commerce & Retail
- Inventory & Supply Chain
- Real Estate & Property
- Project & Business Operations
- Logistics & Trade
- Education & Academic
- IT, Networking & Cloud
- Cybersecurity & Privacy
- AI & Automation
- Legal & Compliance
- Data, CSV & Analytics
- Productivity & Workflow
- PDF & Documents
- Files, Archives & Storage
- QR, Contacts & Sharing
- Images & Graphics
- Audio
- Video
- Developer & Code
- Text & Writing
- Social Media & Creator
- Design & Color
- Units & Measurement
- Financial Calculators
- Mathematics & Statistics
- Date & Time
- Health & Fitness
- General Business Essentials

### Taxonomy rules
- Audit the full published registry before finalizing the categories.
- Derive the primary category from reliable registry metadata first; use name/description/tag heuristics only as a fallback.
- Validate each tool's placement. Do not silently treat a keyword match as a confirmed classification.
- Calculate and display category counts dynamically from published records.
- Hide categories with zero eligible tools. Do not create fake category pages or empty navigation entries.
- Avoid duplicate placement unless the product intentionally supports secondary tags; each tool should still have one canonical primary category.
- Split oversized groups into meaningful subcategories, sectors, and task filters. Do not solve the problem by creating dozens of tiny categories with only one unrelated tool each.
- Preserve existing category IDs, slugs, and URLs. Add discovery URLs only when they are stable, unique, and compatible with the current router.
- Provide a clear All Tools route and breadcrumbs/back navigation from category pages.

The current branch contains a first-pass discovery-category mapping. Consider it provisional until a full published-registry count and manual sample audit are completed. Report the number of mapped, unmapped, ambiguous, and zero-result tools; do not claim 100% accuracy without evidence.

## 6. Category page experience

Each category landing page should include:
- Category title and a concise description of what belongs there.
- Dynamic count of published tools in that category.
- A small set of genuinely useful featured tools, if there are enough suitable tools.
- Subcategory, sector, or task filters where they help users narrow a large group.
- Search/filter controls that operate on the selected category without unexpectedly resetting the user's context.
- A responsive tool grid/list with tool name, concise purpose, and clear open action.
- Pagination, progressive loading, or another performant approach for large categories.
- A useful empty state and a route back to All Tools.

Do not show the homepage's unrelated sections (for example, global FAQs or homepage promotional content) as if they were part of every category directory page.

## 7. Tool cards and visual hierarchy

- Use consistent cards with readable names, one-line or two-line descriptions, and clear interaction affordance.
- Distinguish featured tools from ordinary directory entries without excessive badges.
- Keep category labels and metadata secondary to the tool name and purpose.
- Use responsive grids appropriate to the actual viewport; avoid fixed-width cards that overflow on mobile.
- Provide loading, hover, focus, active, empty, and disabled states where applicable.
- Use accessible contrast, semantic buttons/links, visible keyboard focus, and adequate touch targets.

## 8. Functional requirements

- Search, navigation, category filters, sort controls, Recent, Favorites, and Quick Actions must all work; do not ship decorative controls.
- Recent/Favorites must survive a refresh when local persistence is intended, and clearing/resetting them must work.
- Preserve current working routes and direct URL navigation.
- Avoid unnecessary full-page resets when navigating between discovery states.
- Keep the interface responsive and performant with a catalogue of thousands of entries.
- Use real registry data; never hardcode stale totals into UI labels.

## 9. Trust, privacy, and claims

The reference site makes strong claims about local processing and files never leaving the device. ARNZO must not copy those statements globally. Each ARNZO tool's privacy statement must reflect how that specific tool actually processes data. Only say “processed locally”, “works offline”, “no uploads”, or similar when verified for the relevant functionality.

Do not copy third-party sponsorship blocks, creator details, links, testimonials, audience numbers, or proprietary copy from the reference site.

## 10. Responsive acceptance criteria

Verify the complete experience at minimum at these viewport classes:
- **Desktop:** 1280px and 1440px wide.
- **Tablet:** 768px and 820px wide, portrait and landscape where practical.
- **Mobile browser:** 360px, 375px, 390px, and 430px wide.
- **Installed PWA:** standalone mode with top/bottom safe-area handling and PWA-only navigation.

For each surface, verify:
- No horizontal overflow, clipped cards, overlapping navigation, or hidden primary actions.
- Search, sidebar/menu, category navigation, tool cards, and filters remain usable.
- Text is readable and touch targets are practical.
- Active states and focus states are visible.
- No console errors or broken internal links in the changed experience.

## 11. QA and delivery checklist

Before calling the UI work complete:

- [ ] Confirm the exact remote branch and latest commit before editing.
- [ ] Read the current app structure, design tokens, registry schema, routing, PWA behavior, and SEO/prerender scripts.
- [ ] Audit actual published registry categories and produce category counts plus unmapped/ambiguous totals.
- [ ] Implement the reference-inspired discovery flow using ARNZO's own visual identity.
- [ ] Confirm every visible navigation item and tool card opens a real route.
- [ ] Confirm existing tool IDs, slugs, publication states, and tool implementations are unchanged.
- [ ] Run the repository's lint, type-check, tests, production build, prerender, and SEO audit scripts that are available.
- [ ] Test desktop, tablet, mobile browser, and installed PWA behavior.
- [ ] Review screenshots at representative viewports and correct layout defects.
- [ ] Summarize files changed, tests actually run, test results, known gaps, and the commit/PR link.

**Do not merge into main or deploy production as part of this task.** Prepare the implementation on a feature branch and report the preview/PR status honestly. A successful commit is not proof that the UI is complete.
