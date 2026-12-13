import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { BRAND_INFO, ECOSYSTEM_PRODUCTS } from '@/src/data/brand';

interface AboutPageProps {
  totalTools: number;
  onNavigateHome: () => void;
  onNavigatePage: (page: 'ecosystem' | 'privacy' | 'contact') => void;
}

export function AboutPage({ totalTools, onNavigateHome, onNavigatePage }: AboutPageProps) {
  return (
    <article className="space-y-10 max-w-4xl">
      <header className="space-y-4 pb-6 border-b border-[#292929]">
        <div className="flex items-center gap-3">
          <ArnzoLogo className="h-11 w-11 shrink-0" />
          <div className="text-xs text-[#A3A3A3]">
            <span>{BRAND_INFO.parentName}</span>
            <span aria-hidden="true" className="mx-2">·</span>
            <span>{BRAND_INFO.location}</span>
          </div>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5] text-balance">
          About ARNZO and the ARNZO Tools platform
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3A3A3] max-w-3xl">
          {BRAND_INFO.parentSummary}
        </p>
      </header>

      <section aria-labelledby="about-philosophy" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 id="about-philosophy" className="font-display text-base font-semibold text-[#F5F5F5]">
            What ARNZO builds
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            Based in New Delhi, India, ARNZO develops practical software across business websites, mobile applications, custom operational CRMs, SaaS platforms, and dedicated browser utilities. Rather than shipping generic templates, each build starts with the actual workflow of the people using it.
          </p>
        </div>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
            ARNZO Tools as a product
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            ARNZO Tools ({BRAND_INFO.platformUrl.replace('https://', '')}) brings together {totalTools} single-purpose browser utilities under one fast, static interface. Instead of burying everyday tasks behind logins, upload queues, or multi-step popups, each tool opens straight to an interactive workspace.
          </p>
        </div>
      </section>

      <section aria-labelledby="about-principles" className="space-y-4">
        <h2 id="about-principles" className="font-display text-lg font-semibold text-[#F5F5F5]">
          Development philosophy and usability
        </h2>
        <div className="rounded-xl bg-[#141414] border border-[#292929] divide-y divide-white/[0.06]">
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#E6E9EF]">
              01. Practical software before decoration
            </h3>
            <p className="text-sm leading-relaxed text-[#A3A3A3]">
              Every interface prioritizes the core calculation, image transform, or code codec above the fold. Navigation, keyboard search (<kbd className="font-mono text-xs text-[#F5F5F5]">Ctrl/Cmd + K</kbd>), and clear copy or download actions replace unnecessary visual noise.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#E6E9EF]">
              02. Local browser execution wherever possible
            </h3>
            <p className="text-sm leading-relaxed text-[#A3A3A3]">
              All {totalTools} utilities currently inside ARNZO Tools execute inside your browser using HTML5 Canvas 2D, the Web Crypto API, and deterministic JavaScript. Files stay in local browser memory, and passwords or tokens are never sent to our servers.
            </p>
          </div>
          <div className="p-5 sm:p-6 space-y-1.5">
            <h3 className="text-sm font-semibold text-[#E6E9EF]">
              03. Honest architecture and privacy documentation
            </h3>
            <p className="text-sm leading-relaxed text-[#A3A3A3]">
              Privacy claims should reflect real code paths. You can inspect how files, <span className="font-mono text-xs text-[#F5F5F5]">localStorage</span>, static fonts, and edge hosting actually behave across this platform on the{' '}
              <a
                href="/privacy/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('privacy');
                  }
                }}
                className="text-[#FF0033] hover:underline"
              >
                Privacy Policy
              </a>{' '}
              page.
            </p>
          </div>
        </div>
      </section>

      <section aria-labelledby="about-ecosystem" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 id="about-ecosystem" className="font-display text-lg font-semibold text-[#F5F5F5]">
            Digital product ecosystem
          </h2>
          <a
            href="/ecosystem/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('ecosystem');
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FF0033] hover:underline"
          >
            <span>View verified products</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
        <p className="text-sm leading-relaxed text-[#A3A3A3]">
          Beyond ARNZO Tools, ARNZO builds focused single-purpose subdomains such as <span className="text-[#E6E9EF]">pdf.arnzo.com</span> and <span className="text-[#E6E9EF]">json-formatter.arnzo.com</span> alongside domain software products ({ECOSYSTEM_PRODUCTS.length} verified entries in our ecosystem directory). Separating utilities onto dedicated subdomains keeps bundles small and workflows focused.
        </p>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-5 sm:p-6 space-y-3 text-sm text-[#A3A3A3]">
          <h3 className="font-semibold text-[#E6E9EF]">3,000+ Client-Side Browser Utilities Architecture</h3>
          <p>
            Every utility on <span className="text-[#E6E9EF]">tools.arnzo.com</span> (operated by ARNZO, New Delhi, India) executes 100% locally in your browser using deterministic TypeScript math engines, HTML5 Canvas 2D/WebGL2, Web Audio API, W3C Web Crypto (<span className="font-mono text-xs text-[#F5F5F5]">SubtleCrypto</span>), and local <span className="font-mono text-xs text-[#F5F5F5]">pdf-lib</span> processing across all 9 categories: Business &amp; Operations, Calculators, Developer &amp; Code, Converters, Security, Color &amp; CSS, Image, Audio &amp; Video, and Text &amp; Writing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-4 pt-2">
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateHome();
              }
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] px-4 py-2 text-xs font-semibold text-[#090B0E] hover:bg-[#7DD3FC] transition-colors whitespace-nowrap"
          >
            <span>Browse all {totalTools} tools</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <a
            href={BRAND_INFO.parentLinks.about}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#292929] bg-[#141414] px-4 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors whitespace-nowrap"
          >
            <span>Visit arnzo.com/about</span>
            <ArrowUpRight className="h-3.5 w-3.5 text-[#A3A3A3]" />
          </a>
        </div>
      </section>
    </article>
  );
}
