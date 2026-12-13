# DPDP Act 2023 & DPDP Rules 2025 — Engineering Readiness Matrix

> **Disclaimer:** This is an engineering and privacy-architecture readiness assessment for `https://tools.arnzo.com`, not a legal opinion or certification of compliance. Qualified Indian privacy counsel should review before making formal legal representations.

## 1. Staged Commencement Context (as of 14 December 2026)
- **Immediate commencement group (13 November 2025):** Definitions, Data Protection Board establishment provisions, and initial framework rules.
- **One-year commencement group (13 November 2026):** Rule 4 and corresponding one-year provisions now in force.
- **Eighteen-month commencement group (scheduled 13 May 2027):** Main substantive Data Fiduciary obligations, consent/notice mechanics, and breach notification workflows.
- **Removal of Difficulties Order 2026 (S.O. 5458(E), 5 Oct 2026 / published 6 Oct 2026):** Corrected wording in sections 9(1) and 10(2)(c)(ii); does not alter the staged commencement dates.

## 2. Data Roles & Vendors
- **Data Fiduciary (operating brand/studio):** ARNZO Technologies (Founder: Ashu Kumar, New Delhi, India). *Legal entity form (proprietorship vs incorporated entity) requires owner confirmation.*
- **Hosting / CDN Processor:** Cloudflare Pages (`tools.arnzo.com`).
- **Font Delivery:** Google Fonts (`fonts.googleapis.com` / `fonts.gstatic.com`).
- **Analytics:** Optional cookieless Cloudflare Web Analytics (disabled unless explicit hex token is configured).
- **Tool Processing:** `2,999 / 3,000` tools execute strictly in-browser (`LOCAL_ONLY`); `1 / 3,000` (`tts-suite`) fetches Piper ONNX voice model weights over HTTPS (`CLIENT_WITH_NETWORK`). No user tool inputs are sent to ARNZO servers.

## 3. Readiness Matrix

| Provision / Obligation | Commencement Status | Applicability to ARNZO Tools | Current Technical State | Gap / Owner & Counsel Review |
|---|---|---|---|---|
| **Personal Data Inventory & Minimization** | Framework active; main duties 13 May 2027 | Low footprint (no accounts/login; Favorites & Recent IDs in browser `localStorage`) | Documented in `reports/data-processing-audit.json` & Privacy page | Counsel review of CDN access-log & support-email retention |
| **Notice & Consent (Sec 5–6, Rule 3–4)** | Rule 4 active (13 Nov 2026); Sec 5–6 main 13 May 2027 | No server-side personal data collection on tool execution; `mailto:` contact is user-initiated | Privacy Policy & tool-level processing disclosures aligned | Counsel review on whether CDN/font requests require notice refinement |
| **Data Principal Rights (Sec 11–14)** | Scheduled 13 May 2027 | Users can clear `localStorage` Favorites & Recent Tools directly in UI | Clear Recent button + unstar controls + email contact channel | Formalize internal SOP for email erasure/correction requests |
| **Grievance Redressal (Sec 13)** | Scheduled 13 May 2027 | Public contact channel required | Contact page + Privacy Policy link to `BRAND_INFO.contactEmail` | **Owner confirmation needed:** resolve `contact@arnzo.com` vs `contact@ranzo.com` & assign monitored inbox owner |
| **Security Safeguards (Sec 8(5))** | Scheduled 13 May 2027 | HTTPS via Cloudflare Pages; zero server-side input storage | HSTS/TLS, CSP/security headers (`public/_headers`), no server DB | Maintain dependency audits (`npm audit`) and header checks |
| **Breach Notification (Sec 8(6))** | Scheduled 13 May 2027 | Applies if personal data in support emails or hosting logs is compromised | Internal incident response & vendor coordination needed | Draft formal breach-triage SOP before 13 May 2027 |
| **Children's Data (Sec 9(1), S.O. 5458(E))** | Scheduled 13 May 2027 | General-audience utility site; no account creation or profiling | Zero account/age-gate data collection | Counsel review of applicability under corrected Sec 9(1) |
| **Significant Data Fiduciary (Sec 10)** | Notified entities only | Not designated as an SDF | N/A unless notified by Central Government | Monitor MeitY notifications |
