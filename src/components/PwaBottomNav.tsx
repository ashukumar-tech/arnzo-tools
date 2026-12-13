import { useState } from 'react';
import { Bookmark, Clock, Compass, Grid3X3, Home, Info, Mail, MoreHorizontal, Search, Star, X } from 'lucide-react';
import type { AppSection } from '@/src/components/Header';

interface PwaBottomNavProps {
  activeSection: AppSection;
  onNavigateHome: () => void;
  onNavigateAllTools: () => void;
  onTriggerSearch: () => void;
  onNavigateCategories: () => void;
  onNavigateRecent: () => void;
  onNavigatePopular: () => void;
  onNavigateSaved: () => void;
  onNavigatePage: (page: 'about' | 'contact') => void;
}

export function PwaBottomNav({
  activeSection,
  onNavigateHome,
  onNavigateAllTools,
  onTriggerSearch,
  onNavigateCategories,
  onNavigateRecent,
  onNavigatePopular,
  onNavigateSaved,
  onNavigatePage,
}: PwaBottomNavProps) {
  const [moreOpen, setMoreOpen] = useState(false);

  const itemClass = (isActive: boolean) =>
    `flex flex-col items-center justify-center gap-1 py-2 px-2 text-[11px] font-medium transition-colors ${
      isActive ? 'text-[#FF0033]' : 'text-[#A3A3A3] hover:text-[#F5F5F5]'
    }`;

  return (
    <>
      {moreOpen && (
        <div className="fixed inset-0 z-40 bg-black/70 backdrop-blur-sm" onClick={() => setMoreOpen(false)}>
          <div
            className="fixed bottom-16 left-3 right-3 rounded-2xl border border-[#292929] bg-[#141414] p-3 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-2 pb-2 mb-2 border-b border-[#292929]">
              <span className="text-xs font-semibold uppercase tracking-wider text-[#A3A3A3]">More</span>
              <button
                type="button"
                onClick={() => setMoreOpen(false)}
                aria-label="Close menu"
                className="rounded-lg p-1 text-[#A3A3A3] hover:text-[#F5F5F5]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onNavigateRecent();
                }}
                className="flex items-center gap-2.5 rounded-xl border border-[#292929] bg-[#1B1B20] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/50"
              >
                <Clock className="h-4 w-4 text-[#FF0033]" />
                <span>Recently Used</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onNavigatePopular();
                }}
                className="flex items-center gap-2.5 rounded-xl border border-[#292929] bg-[#1B1B20] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/50"
              >
                <Star className="h-4 w-4 text-[#FF0033]" />
                <span>Popular Tools</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onNavigateSaved();
                }}
                className="flex items-center gap-2.5 rounded-xl border border-[#292929] bg-[#1B1B20] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/50"
              >
                <Bookmark className="h-4 w-4 text-[#FF0033]" />
                <span>Saved</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onNavigatePage('about');
                }}
                className="flex items-center gap-2.5 rounded-xl border border-[#292929] bg-[#1B1B20] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/50"
              >
                <Info className="h-4 w-4 text-[#A3A3A3]" />
                <span>About ARNZO</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setMoreOpen(false);
                  onNavigatePage('contact');
                }}
                className="flex items-center gap-2.5 rounded-xl border border-[#292929] bg-[#1B1B20] px-3 py-2.5 text-xs font-medium text-[#F5F5F5] hover:border-[#FF0033]/50"
              >
                <Mail className="h-4 w-4 text-[#FF0033]" />
                <span>Contact</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <nav
        aria-label="PWA bottom navigation"
        className="fixed bottom-0 left-0 right-0 z-30 border-t border-[#292929] bg-[#090B0E]/95 backdrop-blur-md pb-[env(safe-area-inset-bottom)]"
      >
        <div className="grid grid-cols-5">
          <button type="button" onClick={onNavigateHome} aria-current={activeSection === 'hub' ? 'page' : undefined} className={itemClass(activeSection === 'hub')}>
            <Home className="h-4 w-4" />
            <span>Home</span>
          </button>
          <button type="button" onClick={onNavigateAllTools} aria-current={activeSection === 'tool' ? 'page' : undefined} className={itemClass(activeSection === 'tool')}>
            <Grid3X3 className="h-4 w-4" />
            <span>All Tools</span>
          </button>
          <button type="button" onClick={onTriggerSearch} className={itemClass(false)}>
            <Search className="h-4 w-4" />
            <span>Search</span>
          </button>
          <button type="button" onClick={onNavigateCategories} aria-current={activeSection === 'category' ? 'page' : undefined} className={itemClass(activeSection === 'category')}>
            <Compass className="h-4 w-4" />
            <span>Categories</span>
          </button>
          <button type="button" onClick={() => setMoreOpen((v) => !v)} className={itemClass(moreOpen)}>
            <MoreHorizontal className="h-4 w-4" />
            <span>More</span>
          </button>
        </div>
      </nav>
    </>
  );
}
