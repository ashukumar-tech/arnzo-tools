---
name: seo-geo-aeo-audit
description: Three-pillar Technical SEO, Generative Engine Optimization (GEO), and Answer Engine Optimization (AEO) audit specification for all pre-rendered static HTML routes.
---

# SEO + GEO + AEO 3-Pillar Audit Specification

## Pillar 1: Technical & On-Page SEO (0–100)
- Single non-empty `<h1>` matching page intent.
- Unique `<title>` (30–65 chars, zero duplicates).
- Unique `<meta name="description">` (120–160 chars, zero duplicates).
- Valid `<link rel="canonical" href="https://tools.arnzo.com/...">` matching route path.
- Indexable `robots` meta, Open Graph (`og:title`, `og:description`, `og:url`, `og:type`), and Twitter Card tags.
- Zero broken internal `/tools/...` links and 3–5 contextual internal links per tool page.
- `sitemap.xml` and `robots.txt` completeness.

## Pillar 2: GEO — Generative Engine Optimization (0–100)
- `WebApplication` / `SoftwareApplication` + `Organization` JSON-LD linking `ARNZO Tools` (`https://tools.arnzo.com`) with `applicationCategory`, `operatingSystem`, and `offers` (`price: "0"`).
- Plain-text presence of formulas, standards, worked examples, or reference tables (`<table>`).
- `public/llms.txt` and `public/llms-full.txt` indexing all 3,000 tools cleanly.

## Pillar 3: AEO — Answer Engine Optimization (0–100)
- Crisp 40–65 word direct-answer summary block rendered visibly in HTML.
- Valid `FAQPage` JSON-LD with unique Q&A pairs matching visible question-phrased headings.
- Valid `HowTo` JSON-LD (`HowToStep` array) synchronized with visible numbered usage steps.
