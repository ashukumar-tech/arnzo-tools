# ARNZO Tools — Cloudflare Architecture, Analytics & Cost-Protection Guide

## 1. Current Infrastructure Inspection
- **Deployment Target**: Pure static pre-rendered hosting on **Cloudflare Pages** (`dist/`).
- **Cloudflare Workers / Functions**: None (`0` server functions; zero `wrangler.toml`, zero `functions/`).
- **Cloudflare KV / D1 / R2**: None provisioned or consumed.
- **External API Calls at Tool Runtime**: None (`0`). All `1,016` published tools execute strictly inside client browser APIs.
- **Static Delivery Files**:
  - `public/_headers`: Security headers (`Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `X-Frame-Options: SAMEORIGIN`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`) plus 1-year `immutable` caching on `/assets/*`.
  - `public/_redirects`: Single SPA fallback (`/* /index.html 200`) for unmatched client paths, while Cloudflare Pages serves pre-rendered `dist/tools/<slug>.html`, `dist/category/<slug>.html`, and `dist/<page>/index.html` directly with HTTP 200 and zero trailing-slash `308` redirects.

---

## 2. Privacy-First Cloudflare Analytics Setup

### Option A — Cloudflare Zone-Level Web & Traffic Analytics (Recommended Default)
- Requires **zero client JavaScript**, zero third-party script requests, and zero CSP additions.
- Automatically available in the Cloudflare Dashboard (`Analytics & Logs -> Traffic / Web Analytics`) once DNS for `tools.arnzo.com` is proxied (orange cloud).

### Option B — Cloudflare Web Analytics Client Beacon (Opt-In)
- Configured safely via environment variable **`VITE_CF_ANALYTICS_TOKEN`** (see `.env.example`).
- Implemented in `src/utils/analytics.ts` and initialized in `src/main.tsx`.
- **Guardrails**:
  - Never hardcodes or invents a fake token.
  - Validates token shape (`^[a-f0-9]{16,64}$`) before injecting `https://static.cloudflareinsights.com/beacon.min.js`.
  - Respects browser **Global Privacy Control (`navigator.globalPrivacyControl`)**.
  - Collects zero cookies, zero user input payloads, and zero file metadata.

---

## 3. Cloudflare Free-Plan Safeguards & Cost-Protection Checklist

Because **ARNZO Tools (`tools.arnzo.com`)** intentionally serves 100% static pre-rendered HTML and client-side JS chunks:

| Resource | Free Plan Posture | Active Usage on ARNZO Tools | Safeguard |
| :--- | :--- | :--- | :--- |
| **Pages Static Bandwidth** | Unlimited | High-cacheability HTML + immutable `/assets/*` | `Cache-Control: public, max-age=31536000, immutable` on hashed JS/CSS chunks |
| **Pages Static Requests** | Unlimited | Static edge responses | No origin server hit per tool execution |
| **Pages Build Quota** | 500 builds/month | CI/CD on release branches only | Avoid auto-deploying work-in-progress commits; batch releases cleanly |
| **Cloudflare Workers** | 100,000 req/day free | **0 req/day** | Pure static Pages = `$0` Worker billing risk and zero infinite-loop exposure |
| **KV / D1 / R2 Storage** | Free tier caps | **0 operations** | Any future feature requiring persistence must enforce rate limiting and explicit opt-in quota caps |

### Rules if Workers / Functions Are Ever Added in the Future
1. Keep all pure-math and Canvas/WebCrypto utilities **100% static client-side** — never move local calculators behind Worker calls.
2. Add explicit Cloudflare WAF Rate Limiting rules before exposing any future API endpoint.
3. Bound execution loops, avoid self-referencing `fetch` calls (prevents Worker recursion billing), and disable unauthenticated writes to KV/D1/R2.
