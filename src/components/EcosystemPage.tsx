import { ArrowUpRight } from 'lucide-react';
import { useRouteReady } from '@/src/utils/routeReady';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { BRAND_INFO, ECOSYSTEM_PRODUCTS } from '@/src/data/brand';

interface EcosystemPageProps {
  onNavigateHome: () => void;
  onNavigatePage: (page: 'about' | 'contact') => void;
}

export function EcosystemPage({ onNavigateHome, onNavigatePage }: EcosystemPageProps) {
  useRouteReady();
  return (
    <div className="space-y-8 max-w-5xl">
      <header className="space-y-3 pb-6 border-b border-[#292929]">
        <div className="flex items-center gap-2.5 text-xs text-[#A3A3A3]">
          <ArnzoLogo className="h-8 w-8 shrink-0" />
          <span>{BRAND_INFO.parentName}</span>
          <span aria-hidden="true">·</span>
          <span>Verified Product Directory</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5] text-balance">
          ARNZO Product Ecosystem
        </h1>
        <p className="text-sm sm:text-base leading-relaxed text-[#A3A3A3] max-w-3xl">
          Live software platforms and dedicated web utilities developed and operated by ARNZO. Every product below links only to its verified active destination.
        </p>
      </header>

      <section aria-label="Verified ARNZO products" className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {ECOSYSTEM_PRODUCTS.map((product) => (
          <article
            key={product.id}
            className="rounded-xl bg-[#141414] border border-[#292929] p-6 flex flex-col justify-between gap-5"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <ArnzoLogo className="h-7 w-7 shrink-0" />
                  <h2 className="font-display text-base font-semibold text-[#F5F5F5] truncate">
                    {product.name}
                  </h2>
                </div>
                <span className="text-xs font-mono text-[#A3A3A3] whitespace-nowrap shrink-0">
                  {product.status}
                </span>
              </div>

              <div className="text-xs text-[#A3A3A3]">{product.tagline}</div>

              <p className="text-sm leading-relaxed text-[#F5F5F5]">{product.purpose}</p>

              <ul className="space-y-1.5 text-xs text-[#A3A3A3] list-disc pl-4">
                {product.capabilities.map((cap) => (
                  <li key={cap} className="leading-relaxed">
                    {cap}
                  </li>
                ))}
              </ul>
            </div>

            <div className="pt-4 border-t border-[#292929] flex flex-wrap items-center justify-between gap-3">
              <span className="text-xs text-[#A3A3A3]">For: {product.audience}</span>
              {product.isCurrentPlatform ? (
                <a
                  href="/"
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onNavigateHome();
                    }
                  }}
                  className="text-xs font-medium text-[#FF0033] hover:underline whitespace-nowrap"
                >
                  Open {product.domainLabel}
                </a>
              ) : (
                <a
                  href={product.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#FF0033] hover:underline whitespace-nowrap"
                >
                  <span>{product.domainLabel}</span>
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              )}
            </div>
          </article>
        ))}
      </section>

      <section className="rounded-xl bg-[#141414] border border-[#292929] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="font-display text-sm font-semibold text-[#F5F5F5]">
            Looking for custom software or a specific product inquiry?
          </h2>
          <p className="text-xs text-[#A3A3A3]">
            Read more about ARNZO or reach out directly regarding custom web platforms and ecosystem products.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="/about/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('about');
              }
            }}
            className="rounded-lg border border-[#292929] bg-[#0E1116] px-3.5 py-2 text-xs font-medium text-[#F5F5F5] hover:text-white transition-colors whitespace-nowrap"
          >
            About ARNZO
          </a>
          <a
            href="/contact/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigatePage('contact');
              }
            }}
            className="rounded-lg border border-[#292929] bg-[#0E1116] px-3.5 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors whitespace-nowrap"
          >
            Contact
          </a>
        </div>
      </section>
    </div>
  );
}
