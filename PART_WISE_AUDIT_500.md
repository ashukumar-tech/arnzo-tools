# ARNZO Tools — Part-Wise & Sub-Function Audit (`500` Published Tools)

**Scope:** Read-only audit of all `500` entries in `PUBLISHED_TOOLS` (`src/data/tools.config.ts`).  
**Status:** No files, routes, or GSC settings were modified.

---

## 1. Exact Engine Breakdown (`500` Tools)

| Engine | Count | Nature |
|---|---:|---|
| `business-suite` | 240 | Distinct sector/financial calculators |
| `dev-codec` | 108 | Codecs, hashes, parsers (includes inverse `encode`/`decode` pairs) |
| `calculator` | 80 | Math, finance, health formulas (includes `percent-*` slices) |
| `color-css` | 16 | Core color & CSS generators |
| `utility-suite` | 15 | Specialized browser utilities |
| `core-batch1` | 14 | Batch 1 distinct core tools |
| `unit-converter` | 13 | Unified category unit-converter hubs |
| `video-suite` | 3 | Distinct video utilities |
| `audio-suite` | 3 | Distinct audio utilities |
| `image-compressor`, `image-resizer`, `image-converter`, `image-effects`, `json-formatter`, `text-case`, `password-generator`, `tts-suite` | 8 | 1 canonical tool per engine |
| **Total** | **500** | |

---

## 2. Part-Split & Narrow Slice Clusters Found

### A. Inverse `encode` / `decode` & `escape` / `unescape` Pairs (`dev-codec`, `15` entries)
- **Slugs:** `json-escape` / `json-unescape`, `base64-encode` / `base64-decode`, `base64url-encode` / `base64url-decode`, `url-encode` / `url-decode`, `html-encode` / `html-decode` (+5 more).
- **Assessment:** Each pair shares one underlying codec/escape algorithm with opposite direction. Can be kept separate for direct search intent or merged into bidirectional `<Codec> Encoder/Decoder` tools (~7–8 merges).

### B. Percentage Formula Slices (`calculator`, `5` entries)
- **Slugs:** `percent-of-number`, `percent-increase`, `percent-decrease`, `percent-change`, `percent-difference`.
- **Assessment:** All 5 are narrow slices of basic percentage arithmetic (`(a/b)*100`, `(b-a)/a*100`). Could be consolidated into 1 `percentage-calculator` with mode tabs.

---

## 3. Verdict
- **Truly Standalone / Distinct:** `~475+` tools (`core-batch1` 14, `unit-converter` 13 category hubs, `business-suite` 240, `utility-suite` 15, `color-css` 16, `video/audio/tts` 7, `image-*/json/text/password` 8, plus core `calculator` & `dev-codec` tools).
- **Optional Part-Split Consolidations:** `~20` entries (`encode`/`decode` pairs + `5` `percent-*` slices) if you want zero inverse/slice splits.
