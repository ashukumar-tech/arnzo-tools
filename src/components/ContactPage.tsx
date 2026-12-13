import { useState } from 'react';
import { useRouteReady } from '@/src/utils/routeReady';
import { ArrowUpRight, Check, Copy, Mail, MapPin } from 'lucide-react';
import { BRAND_INFO } from '@/src/data/brand';
import { copyToClipboard } from '@/src/utils/format';

interface ContactPageProps {
  onNavigatePage: (page: 'about' | 'privacy' | 'ecosystem') => void;
}

export function ContactPage({ onNavigatePage }: ContactPageProps) {
  useRouteReady();
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    const ok = await copyToClipboard(BRAND_INFO.contactEmail);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <header className="space-y-3 pb-6 border-b border-[#292929]">
        <div className="text-xs text-[#A3A3A3]">
          <span>{BRAND_INFO.parentName}</span>
          <span aria-hidden="true" className="mx-2">·</span>
          <span>Support &amp; Inquiries</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5] text-balance">
          Contact ARNZO
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3A3A3] max-w-2xl">
          Reach the ARNZO team directly to report a bug on any utility, request unit or formula corrections, or discuss website and software projects.
        </p>
      </header>

      <section className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F5F5]">
            <Mail className="h-4 w-4 text-[#FF0033]" />
            <span>Direct Email</span>
          </div>
          <p className="text-xs leading-relaxed text-[#A3A3A3]">
            For tool bug reports, conversion formula verification, accessibility feedback, or privacy inquiries:
          </p>
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <a
              href={`mailto:${BRAND_INFO.contactEmail}`}
              className="font-mono text-sm text-[#FF0033] hover:underline"
            >
              {BRAND_INFO.contactEmail}
            </a>
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[#292929] bg-[#0E1116] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:text-white transition-colors"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-[#22C55E]" /> : <Copy className="h-3.5 w-3.5" />}
              <span>{copied ? 'Copied' : 'Copy'}</span>
            </button>
          </div>
        </div>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
          <div className="flex items-center gap-2.5 text-sm font-semibold text-[#F5F5F5]">
            <MapPin className="h-4 w-4 text-[#FF0033]" />
            <span>Studio Location &amp; Project Portal</span>
          </div>
          <p className="text-xs leading-relaxed text-[#A3A3A3]">
            {BRAND_INFO.location} — Serving {BRAND_INFO.serviceArea}. Use the official parent portal on arnzo.com for tracked project inquiries and client portal access.
          </p>
          <a
            href={BRAND_INFO.parentLinks.contact}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#FF0033] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#7DD3FC] transition-colors whitespace-nowrap"
          >
            <span>Open arnzo.com/contact</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </section>

      <section className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
        <h2 className="font-display text-sm font-semibold text-[#F5F5F5]">
          Helpful details when reporting a tool issue
        </h2>
        <ul className="space-y-1.5 text-xs sm:text-sm text-[#A3A3A3] list-disc pl-4 leading-relaxed">
          <li>Include the exact tool URL (for example, <span className="font-mono text-xs text-[#F5F5F5]">/tools/json-formatter</span>).</li>
          <li>Mention your browser name/version and whether the issue occurred with a specific file type or input format.</li>
          <li>Avoid emailing confidential keys or private source files when a small redacted sample reproduces the issue.</li>
        </ul>
        <div className="pt-3 border-t border-[#292929] flex flex-wrap gap-4 text-xs">
          <a
            href="/about/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('about');
              }
            }}
            className="text-[#F5F5F5] hover:text-[#FF0033] transition-colors"
          >
            About ARNZO
          </a>
          <a
            href="/ecosystem/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('ecosystem');
              }
            }}
            className="text-[#F5F5F5] hover:text-[#FF0033] transition-colors"
          >
            Product Ecosystem
          </a>
          <a
            href="/privacy/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('privacy');
              }
            }}
            className="text-[#F5F5F5] hover:text-[#FF0033] transition-colors"
          >
            Privacy Policy
          </a>
        </div>
      </section>
    </div>
  );
}
