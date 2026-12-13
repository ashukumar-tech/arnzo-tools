import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { useRouteReady } from '@/src/utils/routeReady';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { BRAND_INFO, ECOSYSTEM_PRODUCTS } from '@/src/data/brand';
import { DISCOVERY_CATEGORY_DIRECTORY } from '@/src/data/discoveryCategories';
import { TOOL_CATEGORIES } from '@/src/data/categories';

interface AboutPageProps {
  totalTools: number;
  onNavigateHome: () => void;
  onNavigatePage: (page: 'ecosystem' | 'privacy' | 'contact') => void;
}

export function AboutPage({ totalTools, onNavigateHome, onNavigatePage }: AboutPageProps) {
  useRouteReady();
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

      {/* 1. About ARNZO & 2. Founder */}
      <section aria-labelledby="about-philosophy" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 id="about-philosophy" className="font-display text-base font-semibold text-[#F5F5F5]">
            1. About ARNZO
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            Based in {BRAND_INFO.location}, {BRAND_INFO.parentName} ({BRAND_INFO.organizationName}) is a software product studio building focused web utilities, SaaS products, custom CRMs, and mobile applications. Our goal is to replace cluttered, ad-heavy utility sites with fast, predictable, browser-first tools.
          </p>
        </div>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
            2. Founder &amp; Product Direction
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            ARNZO is founded and led by <strong className="text-[#F5F5F5]">{BRAND_INFO.founderName}</strong>, focusing on practical software engineering, clear user workflows, and accessible browser utilities that work reliably without mandatory sign-up walls.
          </p>
        </div>
      </section>

      {/* 3. Company Identity & 5. ARNZO Tools Platform */}
      <section aria-labelledby="platform-overview" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 id="platform-overview" className="font-display text-base font-semibold text-[#F5F5F5]">
            3. Studio &amp; Platform Identity
          </h2>
          <ul className="space-y-2 text-sm text-[#A3A3A3]">
            <li><strong className="text-[#F5F5F5]">Brand / Studio:</strong> {BRAND_INFO.organizationName} ({BRAND_INFO.parentName})</li>
            <li><strong className="text-[#F5F5F5]">Platform:</strong> {BRAND_INFO.platformName} ({BRAND_INFO.platformUrl})</li>
            <li><strong className="text-[#F5F5F5]">Location:</strong> {BRAND_INFO.location}</li>
            <li><strong className="text-[#F5F5F5]">Official Contact:</strong> {BRAND_INFO.contactEmail}</li>
          </ul>
        </div>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
            4. ARNZO Tools Catalogue
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            The live registry currently publishes <strong className="text-[#F5F5F5]">{totalTools.toLocaleString()}</strong> tools organized across <strong className="text-[#F5F5F5]">{TOOL_CATEGORIES.length}</strong> tool families and <strong className="text-[#F5F5F5]">{DISCOVERY_CATEGORY_DIRECTORY.length}</strong> purpose-led discovery categories, with unified global search, local Favorites, Recent Tools, PDF Suite links, and responsive PWA support.
          </p>
        </div>
      </section>

      {/* 5. Ecosystem */}
      <section aria-labelledby="about-ecosystem" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 id="about-ecosystem" className="font-display text-base font-semibold text-[#F5F5F5]">
            5. ARNZO Product Ecosystem
          </h2>
          <button
            type="button"
            onClick={() => onNavigatePage('ecosystem')}
            className="text-xs font-medium text-[#FF0033] hover:underline"
          >
            View full ecosystem
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ECOSYSTEM_PRODUCTS.map((product) => (
            <div
              key={product.id}
              className="rounded-xl bg-[#141414] border border-[#292929] p-5 space-y-2.5"
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-display text-sm font-semibold text-[#F5F5F5]">{product.name}</h3>
                <span className="text-[11px] font-mono text-[#A3A3A3]">{product.status}</span>
              </div>
              <p className="text-xs text-[#A3A3A3] leading-relaxed">{product.purpose}</p>
              <a
                href={product.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#FF0033] hover:underline"
              >
                {product.domainLabel}
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Technology Stack & 7. Engineering Approach */}
      <section aria-labelledby="tech-stack" className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 id="tech-stack" className="font-display text-base font-semibold text-[#F5F5F5]">
            6. Technology &amp; Infrastructure
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            Built with React 19, TypeScript, Vite, Tailwind CSS, and Lucide icons, using native browser capabilities including HTML5 Canvas 2D, Web Crypto API, Web Audio, and Service Workers. Routes are statically pre-rendered and served via Cloudflare Pages.
          </p>
        </div>

        <div className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-3">
          <h2 className="font-display text-base font-semibold text-[#F5F5F5]">
            7. How ARNZO Builds Products
          </h2>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            Each release runs automated TypeScript checks, inventory uniqueness validation, unit tests, static pre-rendering across all routes, SEO metadata parity checks, and multi-viewport responsive verification.
          </p>
        </div>
      </section>

      {/* 8. Data Processing Transparency & 9. Privacy & User Control */}
      <section aria-labelledby="processing-transparency" className="rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
        <h2 id="processing-transparency" className="font-display text-base font-semibold text-[#F5F5F5]">
          8. Data Processing Transparency &amp; User Control
        </h2>
        <p className="text-sm leading-relaxed text-[#A3A3A3]">
          {BRAND_INFO.privacyStatement} Favorites and Recent Tools are stored strictly in your browser&apos;s <code className="font-mono text-xs text-[#F5F5F5]">localStorage</code> and can be cleared anytime. No account registration or login is required.
        </p>
        <div className="flex flex-wrap gap-3 pt-1">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white transition-colors"
          >
            Browse All {totalTools.toLocaleString()} Tools
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('privacy')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#292929] bg-[#1B1B20] px-4 py-2 text-xs font-semibold text-[#F5F5F5] hover:border-[#FF0033]/50 transition-colors"
          >
            Read Privacy Policy
          </button>
          <button
            type="button"
            onClick={() => onNavigatePage('contact')}
            className="inline-flex items-center gap-2 rounded-lg border border-[#292929] bg-[#1B1B20] px-4 py-2 text-xs font-semibold text-[#F5F5F5] hover:border-[#FF0033]/50 transition-colors"
          >
            Contact &amp; Grievance
          </button>
        </div>
      </section>
    </article>
  );
}
