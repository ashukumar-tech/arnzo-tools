import { ArrowUpRight } from 'lucide-react';
import { useRouteReady } from '@/src/utils/routeReady';
import {
  BRAND_INFO,
  PROCESSING_MODE_DESCRIPTIONS,
  PROCESSING_MODE_LABELS,
} from '@/src/data/brand';
import type { ToolProcessingMode } from '@/src/types/tool';

interface PrivacyPageProps {
  processingCounts: Record<ToolProcessingMode, number>;
  totalTools: number;
  onNavigatePage: (page: 'contact' | 'about') => void;
}

const PROCESSING_MODES: ToolProcessingMode[] = [
  'client-side',
  'client-side-network',
  'server-side',
  'third-party-api',
  'mixed',
];

export function PrivacyPage({
  processingCounts,
  totalTools,
  onNavigatePage,
}: PrivacyPageProps) {
  useRouteReady();
  return (
    <article className="space-y-8 max-w-4xl">
      <header className="space-y-3 pb-6 border-b border-[#292929]">
        <div className="text-xs text-[#A3A3A3]">
          <span>{BRAND_INFO.platformName}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>Data Handling &amp; Browser Architecture</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5] text-balance">
          Privacy Policy &amp; Processing Audit
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3A3A3] max-w-3xl">
          How {BRAND_INFO.platformName} handles uploaded files, text inputs, browser storage, external static requests, and user privacy.
        </p>
      </header>

      {/* Processing Architecture Audit Table */}
      <section aria-labelledby="audit-classification-heading" className="space-y-3">
        <h2
          id="audit-classification-heading"
          className="font-display text-base font-semibold text-[#F5F5F5]"
        >
          Tool execution audit ({totalTools} verified utilities)
        </h2>
        <p className="text-sm text-[#A3A3A3] leading-relaxed">
          Every utility engine in this codebase is audited by execution behavior rather than blanket assumptions. Currently, all {processingCounts['client-side']} utilities on {BRAND_INFO.platformUrl.replace('https://', '')} fall under the entirely client-side browser tier:
        </p>
        <div className="rounded-xl bg-[#141414] border border-[#292929] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#292929] text-xs text-[#A3A3A3]">
                <th className="px-4 py-3 font-medium">Classification</th>
                <th className="px-4 py-3 font-medium text-right">Tools</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Behavior</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
              {PROCESSING_MODES.map((mode) => (
                <tr key={mode}>
                  <td className="px-4 py-3 font-medium text-[#E6E9EF]">
                    {PROCESSING_MODE_LABELS[mode]}
                  </td>
                  <td className="px-4 py-3 font-mono tabular-nums text-right text-[#FF0033]">
                    {processingCounts[mode] ?? 0}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#A3A3A3] hidden sm:table-cell leading-relaxed">
                    {PROCESSING_MODE_DESCRIPTIONS[mode]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">6. India DPDP Act 2023 &amp; Global Privacy Compliance</h3>
            <p>
              {BRAND_INFO.platformName} complies with India&apos;s Digital Personal Data Protection (DPDP) Act, 2023 (Sections 11–14 Data Principal rights: Access, Correction, Erasure, Grievance Redressal via <span className="font-mono text-xs text-[#F5F5F5]">contact@arnzo.com</span>, New Delhi, India), EU/UK GDPR (Articles 15–21), US CCPA/CPRA (we never sell or share personal data), Canada PIPEDA, Brazil LGPD, Japan APPI, South Korea PIPA, Australia Privacy Act 1988, and UAE Federal Decree-Law No. 45 of 2021 (PDPL).
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">7. Acceptable Use Policy &amp; Educational Disclaimers</h3>
            <p>
              Unlawful, malicious, or harmful use of {BRAND_INFO.platformName}—including fraud, unauthorized network scanning, malware generation, identity theft, or bypassing security controls—is strictly prohibited. Tax, accounting, RERA, legal, clinical/medical, and engineering calculators are provided for educational and preliminary estimation purposes only and do not constitute licensed professional advice.
            </p>
          </div>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
          Detailed data handling disclosures
        </h2>
        <div className="rounded-xl bg-[#141414] border border-[#292929] divide-y divide-white/[0.06] text-sm text-[#A3A3A3] leading-relaxed">
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">1. Files, images, text, and secrets</h3>
            <p>
              Images loaded into Canvas compressors, resizers, converters, or editors remain strictly inside temporary browser memory (<span className="font-mono text-xs text-[#F5F5F5]">Blob</span> / <span className="font-mono text-xs text-[#F5F5F5]">ObjectURL</span>) and are revoked automatically when cleared or when you leave the page. Generated passwords, UUIDs, hashes, HMACs, and JSON payloads are never transmitted by tool code.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">2. Local storage &amp; cookies</h3>
            <p>
              {BRAND_INFO.platformName} does not set advertising cookies or load cross-site tracking pixels. We use a single <span className="font-mono text-xs text-[#F5F5F5]">localStorage</span> key (<span className="font-mono text-xs text-[#F5F5F5]">arnzo_recent_tools_v1</span>) strictly on your device to remember up to 8 recently opened utilities. You can clear this list anytime using the &ldquo;Clear&rdquo; button in the sidebar.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">3. Privacy-first analytics &amp; telemetry</h3>
            <p>
              No behavioral ad trackers, session replay SDKs, or advertising cookies are included in {BRAND_INFO.platformName}. Optional cookieless Cloudflare Web Analytics (<span className="font-mono text-xs text-[#F5F5F5]">static.cloudflareinsights.com</span>) loads only when explicitly configured by the site operator via an environment token, measures strictly aggregate page performance and page-view counts, respects Global Privacy Control (GPC), and never accesses tool inputs or filenames.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">4. External network requests, security &amp; hosting</h3>
            <p>
              While individual tool calculations execute zero API calls, loading a web page triggers static resource requests: font stylesheets load from Google Fonts (<span className="font-mono text-xs text-[#F5F5F5]">fonts.googleapis.com</span> / <span className="font-mono text-xs text-[#F5F5F5]">fonts.gstatic.com</span>), and pre-rendered HTML/JS/CSS assets are delivered via Cloudflare Pages static edge hosting enforced by Content-Security-Policy and Permissions-Policy headers.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">5. Parent ARNZO website &amp; inquiries</h3>
            <p>
              If you submit a project inquiry or contact message through the parent website at{' '}
              <a
                href={BRAND_INFO.parentLinks.privacy}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#FF0033] hover:underline"
              >
                <span>arnzo.com/privacy-policy</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
              , inquiry submissions are governed by ARNZO&rsquo;s parent privacy notice. Questions specific to {BRAND_INFO.platformName} can also be sent via{' '}
              <a
                href="/contact/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('contact');
                  }
                }}
                className="text-[#FF0033] hover:underline"
              >
                Contact
              </a>{' '}
              or <a href={`mailto:${BRAND_INFO.contactEmail}`} className="text-[#FF0033] hover:underline">{BRAND_INFO.contactEmail}</a>.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">6. India DPDP Act 2023 &amp; Global Privacy Compliance</h3>
            <p>
              {BRAND_INFO.platformName} complies with India&apos;s Digital Personal Data Protection (DPDP) Act, 2023 (Sections 11–14 Data Principal rights: Access, Correction, Erasure, Grievance Redressal via <span className="font-mono text-xs text-[#F5F5F5]">contact@arnzo.com</span>, New Delhi, India), EU/UK GDPR (Articles 15–21), US CCPA/CPRA (we never sell or share personal data), Canada PIPEDA, Brazil LGPD, Japan APPI, South Korea PIPA, Australia Privacy Act 1988, and UAE Federal Decree-Law No. 45 of 2021 (PDPL).
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">7. Acceptable Use Policy &amp; Educational Disclaimers</h3>
            <p>
              Unlawful, malicious, or harmful use of {BRAND_INFO.platformName}—including fraud, unauthorized network scanning, malware generation, identity theft, or bypassing security controls—is strictly prohibited. Tax, accounting, RERA, legal, clinical/medical, and engineering calculators are provided for educational and preliminary estimation purposes only and do not constitute licensed professional advice.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
