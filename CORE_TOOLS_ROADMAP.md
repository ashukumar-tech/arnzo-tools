# ARNZO Tools — Core Tools Expansion Roadmap (Deduplicated)

**Baseline:** `1,238` published entries in `PUBLISHED_TOOLS` (`src/data/tools.config.ts`) across `9` categories (`color-css`: `50` total tools).  
**Status:** Read-only roadmap. `PUBLISHED_TOOLS` has **not** been modified.

---

## 1. Deduplication Summary (`71` Candidates Checked)

- **SKIP (Already Exists):** `0` (0 exact slug/logic collisions in `PUBLISHED_TOOLS`)
- **UPGRADE EXISTING:** `3` (`favicon-ico-generator` alongside `resize-favicon-16`/`32`, `cron-expression-parser` -> extend `cron-explainer`, `code-unified-diff-checker` -> extend text diff)
- **NEW CORE TOOLS:** `68` genuinely distinct 100% client-side utilities, split into **4 batches of 17 tools**.

---

## 2. Prioritized Implementation Batches (15–20 Tools / Batch)

### Batch 1 — High-Utility Developer, QR & Data Tools (17 Tools) — *Awaiting Approval*
1. `yaml-to-json` (Developer & Code)
2. `json-to-yaml` (Developer & Code)
3. `toml-to-json` (Developer & Code)
4. `xml-to-json` (Developer & Code)
5. `json-schema-validator` (Developer & Code)
6. `json-structural-diff` (Developer & Code)
7. `env-file-validator` (Developer & Code)
8. `graphql-formatter` (Developer & Code)
9. `curl-to-fetch-converter` (Developer & Code)
10. `qr-code-generator` (Business & Operations)
11. `wifi-qr-generator` (Business & Operations)
12. `upi-qr-generator` (Business & Operations)
13. `vcard-generator` (Business & Operations)
14. `markdown-to-html-preview` (Text & Writing)
15. `jwt-generator-hs256` (Security)
16. `file-hash-checksum-verifier` (Security)
17. `svg-optimizer` (Image)

### Batch 2 — India Offline Finance, Date/Geo & Security (17 Tools)
- `sip-stepup-calculator`, `swp-calculator`, `ppf-maturity-calculator`, `fd-rd-maturity-calculator`, `hra-exemption-calculator`, `number-to-words-indian`, `pan-ifsc-format-validator`, `world-timezone-meeting-planner`, `iso8601-duration-calculator`, `gps-haversine-distance-calc`, `coordinate-dd-dms-converter`, `geojson-validator-viewer`, `aes-gcm-text-encrypt-decrypt`, `webcrypto-keypair-generator`, `totp-2fa-debugger`, `x509-pem-cert-decoder`, `ipv6-compress-expand`.

### Batch 3 — Math, Stats & Electronics/Science (17 Tools)
- `matrix-calculator`, `linear-equation-solver`, `complex-number-calculator`, `boolean-truth-table-generator`, `permutation-combination-calc`, `probability-distribution-calc`, `linear-regression-calc`, `exact-fraction-calculator`, `roman-numeral-converter`, `resistor-color-code-decoder`, `ohms-law-power-calc`, `led-resistor-calc`, `rc-filter-cutoff-calc`, `molar-mass-calculator`, `ideal-gas-law-calc`, `projectile-motion-calc`, `lens-mirror-equation-calc`.

### Batch 4 — Media, Files & Remaining Utilities (17 Tools)
- `ini-to-json`, `har-file-inspector`, `qr-code-scanner`, `barcode-generator-code128-ean`, `ics-calendar-generator`, `zip-archive-inspector`, `subtitle-srt-vtt-converter`, `chmod-umask-calculator`, `latex-math-renderer`, `bibtex-formatter`, `html-dom-tree-inspector`, `solar-sunrise-sunset-calc`, `screen-mic-recorder`, `audio-trimmer-wav`, `tone-frequency-metronome`, `sprite-sheet-slicer`, `image-to-ascii-converter`, `cidr-overlap-merger`.

---

## 3. Anti-Spam SEO / AEO / GEO Gate (Mandatory for Every New Tool)
1. **Lazy-loaded 100% client-side engine** handling empty, invalid, and boundary inputs.
2. **Unique, human-written documentation** (exact formula/spec, usage steps, limitations, privacy note, 3–5 unique FAQs).
3. **Static HTML pre-rendering** in `dist/` + `sitemap.xml` + `llms.txt` + deterministic unit test.

**Ready for your approval to implement Batch 1 (17 tools).**
