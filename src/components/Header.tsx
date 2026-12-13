import { Mail, Menu, Search } from 'lucide-react';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { BRAND_INFO } from '@/src/data/brand';

export type AppSection = 'hub' | 'category' | 'tool' | 'about' | 'ecosystem' | 'privacy' | 'contact';

interface HeaderProps {
  activeSection: AppSection;
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onNavigateCategories: () => void;
  onNavigatePage: (page: 'about' | 'ecosystem' | 'privacy' | 'contact') => void;
  onOpenMobileMenu: () => void;
  onTriggerSearch: () => void;
}

export function Header({
  activeSection,
  onNavigateHome,
  onNavigateAllTools,
  onNavigateCategories,
  onNavigatePage,
  onOpenMobileMenu,
  onTriggerSearch,
}: HeaderProps) {
  const isMac =
    typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent);

  const navLinkClass = (isActive: boolean) =>
    `text-xs font-medium py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
      isActive
        ? 'text-[#F5F5F5] border-[#FF0033]'
        : 'text-[#A3A3A3] border-transparent hover:text-[#F5F5F5] hover:border-[#292929]'
    }`;

  return (
    <header className="sticky top-0 z-30 h-14 bg-[#090B0E]/95 backdrop-blur-md border-b border-[#292929] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3 sm:gap-4 xl:gap-8 pt-[env(safe-area-inset-top)]">
      {/* Zone 1: Brand Lockup (ARNZO Logo + ARNZO Tools + subtle by ARNZO parent attribution) */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-[#292929] bg-[#141414] h-9 w-9 text-[#F5F5F5] hover:border-[#FF0033]/50 transition-colors shrink-0"
        >
          <Menu className="h-4 w-4" />
        </button>

        <div className="flex items-baseline gap-2 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateHome();
              }
            }}
            className="inline-flex items-center gap-2.5 text-sm font-display font-semibold tracking-tight text-[#F5F5F5] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            <ArnzoLogo className="h-7 w-7 shrink-0" />
            <span>{BRAND_INFO.platformName}</span>
          </a>
          <a
            href={BRAND_INFO.parentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline text-xs text-[#A3A3A3] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            {BRAND_INFO.attributionLabel}
          </a>
        </div>
      </div>

      {/* Zone 2: Clean Single-Line Navigation Links */}
      <nav aria-label="Primary navigation" className="hidden lg:flex items-center gap-4 xl:gap-6">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigateHome();
            }
          }}
          aria-current={activeSection === 'hub' ? 'page' : undefined}
          className={navLinkClass(activeSection === 'hub')}
        >
          Home
        </a>
        <a
          href="/#directory"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigateAllTools();
            }
          }}
          aria-current={activeSection === 'tool' ? 'page' : undefined}
          className={navLinkClass(activeSection === 'tool')}
        >
          All Tools
        </a>
        <a
          href="/#categories"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigateCategories();
            }
          }}
          aria-current={activeSection === 'category' ? 'page' : undefined}
          className={navLinkClass(activeSection === 'category')}
        >
          Categories
        </a>
        <a
          href="/about/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigatePage('about');
            }
          }}
          aria-current={activeSection === 'about' ? 'page' : undefined}
          className={navLinkClass(activeSection === 'about')}
        >
          About
        </a>
      </nav>

      {/* Zone 3: Search & Contact CTA */}
      <div className="flex items-center gap-2.5 shrink-0">
        {activeSection !== 'hub' && (
          <button
            type="button"
            onClick={onTriggerSearch}
            aria-label="Search tools"
            className="inline-flex items-center gap-2 rounded-lg border border-[#292929] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/60 transition-colors whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-[#A3A3A3]" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden md:inline rounded bg-[#1B1B20] px-1.5 py-0.5 font-mono text-[10px] text-[#A3A3A3]">
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          </button>
        )}

        <a
          href="/contact/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigatePage('contact');
            }
          }}
          className="hidden sm:inline-flex items-center gap-1.5 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-3 py-1.5 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
        >
          <Mail className="h-3.5 w-3.5" />
          <span>Contact</span>
        </a>
      </div>
    </header>
  );
}
