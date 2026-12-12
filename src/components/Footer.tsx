import { ArrowUpRight } from 'lucide-react';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { BRAND_INFO } from '@/src/data/brand';

interface FooterProps {
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onNavigateCategories: () => void;
  onNavigatePage: (page: 'about' | 'ecosystem' | 'privacy' | 'contact') => void;
}

export function Footer({
  onNavigateHome,
  onNavigateAllTools,
  onNavigateCategories,
  onNavigatePage,
}: FooterProps) {
  return (
    <footer className="border-t border-white/[0.08] bg-[#0B0D10] px-4 sm:px-6 lg:px-8 py-10 mt-12">
      <div className="max-w-[1200px] grid grid-cols-1 md:grid-cols-12 gap-8">
        {/* Column 1: ARNZO Tools Identity & Privacy Statement */}
        <div className="md:col-span-6 space-y-3">
          <div className="flex items-center gap-2.5">
            <ArnzoLogo className="h-7 w-7 shrink-0" />
            <span className="font-display text-sm font-semibold text-[#F8FAFC]">
              {BRAND_INFO.platformName}
            </span>
            <span className="text-xs text-[#7B8598]">{BRAND_INFO.attributionLabel}</span>
          </div>
          <p className="text-xs leading-relaxed text-[#94A3B8] max-w-md">
            {BRAND_INFO.tagline}
          </p>
          <p className="text-xs leading-relaxed text-[#7B8598] max-w-md">
            {BRAND_INFO.privacyStatement}
          </p>
          <p className="text-xs text-[#64748B] pt-1">{BRAND_INFO.copyright}</p>
        </div>

        {/* Column 2: Explore */}
        <div className="md:col-span-3 space-y-3">
          <div className="text-xs font-semibold text-[#CBD5E1]">Explore</div>
          <ul className="space-y-2 text-xs text-[#94A3B8]">
            <li>
              <a
                href="/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigateHome();
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                Home
              </a>
            </li>
            <li>
              <a
                href="/#directory"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigateAllTools();
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                All Tools
              </a>
            </li>
            <li>
              <a
                href="/#categories"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigateCategories();
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                Categories
              </a>
            </li>
            <li>
              <a
                href="/ecosystem/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('ecosystem');
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                Ecosystem
              </a>
            </li>
          </ul>
        </div>

        {/* Column 3: ARNZO & Trust */}
        <div className="md:col-span-3 space-y-3">
          <div className="text-xs font-semibold text-[#CBD5E1]">ARNZO &amp; Trust</div>
          <ul className="space-y-2 text-xs text-[#94A3B8]">
            <li>
              <a
                href="/about/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('about');
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                About ARNZO
              </a>
            </li>
            <li>
              <a
                href="/privacy/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('privacy');
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                Privacy Policy
              </a>
            </li>
            <li>
              <a
                href="/contact/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onNavigatePage('contact');
                  }
                }}
                className="hover:text-[#F8FAFC] transition-colors"
              >
                Contact
              </a>
            </li>
            <li>
              <a
                href={BRAND_INFO.parentUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 hover:text-[#38BDF8] transition-colors"
              >
                <span>arnzo.com</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
