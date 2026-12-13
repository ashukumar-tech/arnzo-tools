# ARNZO Tools — Missing Client-Side Utilities Gap Analysis & Plan

**Baseline:** `VERIFIED_TOOLS_CATALOG.md` (`1,238` verified tools across `9` categories).  
**Status:** Read-only gap analysis. `PUBLISHED_TOOLS` has not been modified.

---

## 1. High-Value Missing Client-Side Utilities (Zero Duplicates)

### A. Developer & Code (`89` -> +6)
| Proposed Slug | Category | Target Engine | What It Does (100% Client-Side) |
|---|---|---|---|
| `cron-expression-parser` | Developer & Code | `dev-codec` (or `utility-suite`) | Parse 5-field cron expressions into human-readable schedules and next N run times. |
| `sql-formatter` | Developer & Code | `dev-codec` | Format, indent, and uppercase keywords in raw SQL queries locally. |
| `yaml-to-json-converter` | Developer & Code | `dev-codec` | Bidirectional YAML ↔ JSON conversion with syntax validation. |
| `toml-to-json-converter` | Developer & Code | `dev-codec` | Convert TOML configuration files to JSON and back in-browser. |
| `diff-checker` | Developer & Code | `text-case` / `utility-suite` | Side-by-side line/word diff comparison for two text or code snippets. |
| `jwt-generator-hs256` | Developer & Code | `dev-codec` | Sign and inspect HS256 JWT tokens locally using Web Crypto `SubtleCrypto`. |

### B. QR, Barcode & Document Utilities (`utility-suite`)
| Proposed Slug | Category | Target Engine | What It Does (100% Client-Side) |
|---|---|---|---|
| `qr-code-generator` | Business & Operations | `utility-suite` | Generate downloadable SVG/PNG QR codes for URLs, Wi-Fi, vCards, and plain text. |
| `barcode-generator-ean-code128` | Business & Operations | `utility-suite` | Render Code128 / EAN-13 SVG barcodes locally for labels and inventory. |
| `markdown-to-html-preview` | Text & Writing | `utility-suite` | Live Markdown editor with sanitized HTML export and copyable output. |

### C. Image & Media (`77` Image, `8` Audio & Video)
| Proposed Slug | Category | Target Engine | What It Does (100% Client-Side) |
|---|---|---|---|
| `svg-optimizer` | Image | `image-compressor` | Strip metadata, comments, and redundant whitespace from SVG markup. |
| `favicon-ico-generator` | Image | `image-resizer` | Generate multi-size (`16x16`, `32x32`, `180x180`, `512x512`) PNG/ICO favicon bundles from one image. |
| `screen-mic-recorder` | Audio & Video | `video-suite` | Record screen or microphone locally via `MediaRecorder` API and download WebM/WAV. |

### D. Security & Privacy (`40` -> +2)
| Proposed Slug | Category | Target Engine | What It Does (100% Client-Side) |
|---|---|---|---|
| `file-hash-checksum-verifier` | Security | `dev-codec` | Compute SHA-256 / SHA-512 checksums of local files using `SubtleCrypto.digest` without uploading. |
| `exif-metadata-stripper` | Security | `image-compressor` | Re-encode JPEG/PNG via Canvas to strip EXIF GPS/camera metadata locally. |

---

## 2. Architecture & Build Safety

- **Zero Bundle Bloat:** All new tools route through existing lazy-loaded engines (`src/tools/*.tsx`) via `React.lazy`, keeping the initial bundle unchanged.
- **SEO & Prerendering:** Adding entries to `src/data/catalog/*.ts` automatically updates `sitemap.xml`, `llms.txt`, and `dist/` static HTML pages during `npm run build` without touching `public/_redirects`.
- **Approval:** Confirm which of these 14 tools you would like implemented and added to `PUBLISHED_TOOLS`.
