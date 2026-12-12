import { ArrowUpRight } from 'lucide-react';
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
  return (
    <article className="space-y-8 max-w-4xl">
      <header className="space-y-3 pb-6 border-b border-white/[0.08]">
        <div className="text-xs text-[#8A94A6]">
          <span>{BRAND_INFO.platformName}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>Data Handling &amp; Browser Architecture</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F8FAFC] text-balance">
          Privacy Policy &amp; Processing Audit
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#94A3B8] max-w-3xl">
          How {BRAND_INFO.platformName} handles uploaded files, text inputs, browser storage, external static requests, and user privacy.
        </p>
      </header>

      {/* Processing Architecture Audit Table */}
      <section aria-labelledby="audit-classification-heading" className="space-y-3">
        <h2
          id="audit-classification-heading"
          className="font-display text-base font-semibold text-[#F8FAFC]"
        >
          Tool execution audit ({totalTools} verified utilities)
        </h2>
        <p className="text-sm text-[#94A3B8] leading-relaxed">
          Every utility engine in this codebase is audited by execution behavior rather than blanket assumptions. Currently, all {processingCounts['client-side']} utilities on {BRAND_INFO.platformUrl.replace('https://', '')} fall under the entirely client-side browser tier:
        </p>
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs text-[#8A94A6]">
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
                  <td className="px-4 py-3 font-mono tabular-nums text-right text-[#38BDF8]">
                    {processingCounts[mode] ?? 0}
                  </td>
                  <td className="px-4 py-3 text-xs text-[#94A3B8] hidden sm:table-cell leading-relaxed">
                    {PROCESSING_MODE_DESCRIPTIONS[mode]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-4">
        <h2 className="font-display text-base font-semibold text-[#F8FAFC]">
          Detailed data handling disclosures
        </h2>
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] divide-y divide-white/[0.06] text-sm text-[#94A3B8] leading-relaxed">
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">1. Files, images, text, and secrets</h3>
            <p>
              Images loaded into Canvas compressors, resizers, converters, or editors remain strictly inside temporary browser memory (<span className="font-mono text-xs text-[#CBD5E1]">Blob</span> / <span className="font-mono text-xs text-[#CBD5E1]">ObjectURL</span>) and are revoked automatically when cleared or when you leave the page. Generated passwords, UUIDs, hashes, HMACs, and JSON payloads are never transmitted by tool code.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">2. Local storage &amp; cookies</h3>
            <p>
              {BRAND_INFO.platformName} does not set advertising cookies or load cross-site tracking pixels. We use a single <span className="font-mono text-xs text-[#CBD5E1]">localStorage</span> key (<span className="font-mono text-xs text-[#CBD5E1]">arnzo_recent_tools_v1</span>) strictly on your device to remember up to 8 recently opened utilities. You can clear this list anytime using the &ldquo;Clear&rdquo; button in the sidebar.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">3. Privacy-first analytics &amp; telemetry</h3>
            <p>
              No behavioral ad trackers, session replay SDKs, or advertising cookies are included in {BRAND_INFO.platformName}. Optional cookieless Cloudflare Web Analytics (<span className="font-mono text-xs text-[#CBD5E1]">static.cloudflareinsights.com</span>) loads only when explicitly configured by the site operator via an environment token, measures strictly aggregate page performance and page-view counts, respects Global Privacy Control (GPC), and never accesses tool inputs or filenames.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="font-semibold text-[#E6E9EF]">4. External network requests, security &amp; hosting</h3>
            <p>
              While individual tool calculations execute zero API calls, loading a web page triggers static resource requests: font stylesheets load from Google Fonts (<span className="font-mono text-xs text-[#CBD5E1]">fonts.googleapis.com</span> / <span className="font-mono text-xs text-[#CBD5E1]">fonts.gstatic.com</span>), and pre-rendered HTML/JS/CSS assets are delivered via Cloudflare Pages static edge hosting enforced by Content-Security-Policy and Permissions-Policy headers.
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
                className="inline-flex items-center gap-1 text-[#38BDF8] hover:underline"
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
                className="text-[#38BDF8] hover:underline"
              >
                Contact
              </a>{' '}
              or <a href={`mailto:${BRAND_INFO.contactEmail}`} className="text-[#38BDF8] hover:underline">{BRAND_INFO.contactEmail}</a>.
            </p>
          </div>
        </div>
      </section>
    </article>
  );
}
