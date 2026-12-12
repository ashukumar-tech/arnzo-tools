import { Menu, Search } from 'lucide-react';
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
    `text-xs font-medium py-1 transition-colors whitespace-nowrap shrink-0 border-b ${
      isActive
        ? 'text-[#F8FAFC] border-[#FF0033]'
        : 'text-[#94A3B8] border-transparent hover:text-[#F8FAFC] hover:border-white/25'
    }`;

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#090B0E]/95 backdrop-blur-md border-b border-white/[0.08] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4 sm:gap-8">
      {/* Zone 1: Brand Lockup (ARNZO Logo + ARNZO Tools + subtle by ARNZO parent attribution) */}
      <div className="flex items-center gap-3 min-w-0 shrink-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden inline-flex items-center justify-center rounded-lg border border-white/[0.08] bg-[#14181F] h-9 w-9 text-[#CBD5E1] hover:text-white transition-colors shrink-0"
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
            className="inline-flex items-center gap-2.5 text-sm font-display font-semibold tracking-tight text-[#F8FAFC] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            <ArnzoLogo className="h-7 w-7 shrink-0" />
            <span>{BRAND_INFO.platformName}</span>
          </a>
          <a
            href={BRAND_INFO.parentUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden sm:inline text-xs text-[#7B8598] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            {BRAND_INFO.attributionLabel}
          </a>
        </div>
      </div>

      {/* Zone 2: Clean Single-Line Navigation Links */}
      <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-8">
        <a
          href="/"
          onClick={(e) => {
            if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
              e.preventDefault();
              onNavigateHome();
            }
          }}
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
          className={navLinkClass(activeSection === 'about')}
        >
          About
        </a>
      </nav>

      {/* Zone 3: Primary Search / Quick Find Action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onTriggerSearch}
          className="inline-flex items-center gap-2 rounded-lg border border-white/[0.1] bg-[#14181F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
        >
          <Search className="h-3.5 w-3.5 text-[#8A94A6]" />
          <span>Search</span>
          <kbd className="hidden sm:inline rounded bg-[#1A2029] px-1.5 py-0.5 font-mono text-[10px] text-[#7B8598]">
            {isMac ? '⌘K' : 'Ctrl K'}
          </kbd>
        </button>
      </div>
    </header>
  );
}
