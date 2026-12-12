import { useMemo, useState, type KeyboardEvent, type RefObject } from 'react';
import { Clock, Layers, Search, X } from 'lucide-react';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { ToolIcon } from '@/src/components/ToolIcon';
import { BRAND_INFO } from '@/src/data/brand';
import { categoryToSlug } from '@/src/data/categories';
import type { ToolCategory, ToolDefinition } from '@/src/types/tool';
import { searchCategories, searchPublishedTools } from '@/src/utils/searchEngine';

interface SidebarProps {
  categories: ToolCategory[];
  categoryCounts: Record<ToolCategory, number>;
  allPublishedTools: ToolDefinition[];
  totalCount: number;
  selectedCategory: ToolCategory | 'All';
  onSelectCategory: (category: ToolCategory | 'All') => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  searchInputRef: RefObject<HTMLInputElement | null>;
  recentTools: ToolDefinition[];
  activeToolId: string | null;
  activePage: 'hub' | 'category' | 'tool' | 'about' | 'ecosystem' | 'privacy' | 'contact';
  onSelectTool: (tool: ToolDefinition) => void;
  onClearRecent: () => void;
  onNavigateHome: () => void;
  onNavigatePage: (page: 'about' | 'ecosystem' | 'privacy' | 'contact') => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  categories,
  categoryCounts,
  allPublishedTools,
  totalCount,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  searchInputRef,
  recentTools,
  activeToolId,
  activePage,
  onSelectTool,
  onClearRecent,
  onNavigateHome,
  onNavigatePage,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const [searchFocused, setSearchFocused] = useState(false);
  const [highlightedIdx, setHighlightedIdx] = useState(0);

  const isMac =
    typeof navigator !== 'undefined' && /mac/i.test(navigator.platform || navigator.userAgent);

  const isInDirectory = activePage === 'hub' || activePage === 'category';

  const quickMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchPublishedTools(allPublishedTools, searchQuery).slice(0, 6);
  }, [allPublishedTools, searchQuery]);

  const matchingCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const found = new Set(searchCategories(searchQuery).map((c) => c.id));
    const filtered = categories.filter((c) => found.has(c));
    return filtered.length > 0 ? filtered : categories;
  }, [categories, searchQuery]);

  const handleSearchKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      onSearchChange('');
      setSearchFocused(false);
      searchInputRef.current?.blur();
      return;
    }
    if (quickMatches.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev + 1) % quickMatches.length);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setHighlightedIdx((prev) => (prev - 1 + quickMatches.length) % quickMatches.length);
    } else if (e.key === 'Enter') {
      const target = quickMatches[highlightedIdx] ?? quickMatches[0];
      if (target) {
        e.preventDefault();
        onSelectTool(target);
        setSearchFocused(false);
        onCloseMobile();
      }
    }
  };

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0E1116] border-r border-white/[0.08]">
      {/* Brand Lockup */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-white/[0.08] shrink-0">
        <div className="flex items-baseline gap-2 min-w-0">
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onNavigateHome();
                onCloseMobile();
              }
            }}
            className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-tight text-[#F8FAFC] hover:text-[#38BDF8] transition-colors whitespace-nowrap shrink-0"
          >
            <ArnzoLogo className="h-7 w-7 shrink-0" />
            <span>{BRAND_INFO.platformName}</span>
          </a>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-[#8A94A6] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Search Input with Instant Keyboard Quick Jump */}
      <div className="p-4 border-b border-white/[0.06] relative">
        <div className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-[#64748B]" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onFocus={() => setSearchFocused(true)}
            onBlur={() => window.setTimeout(() => setSearchFocused(false), 160)}
            onKeyDown={handleSearchKeyDown}
            onChange={(e) => {
              onSearchChange(e.target.value);
              setHighlightedIdx(0);
            }}
            placeholder={`Search ${totalCount} tools…`}
            aria-label="Search utilities"
            role="combobox"
            aria-expanded={searchFocused && quickMatches.length > 0}
            aria-controls="sidebar-quick-matches"
            className="w-full rounded-lg bg-[#14181F] border border-white/[0.09] pl-8 pr-14 py-2 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#38BDF8] focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              aria-label="Clear search"
              className="absolute right-2 rounded p-1 text-[#8A94A6] hover:text-white"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          ) : (
            <kbd className="pointer-events-none absolute right-2.5 rounded bg-[#1A2029] border border-white/[0.08] px-1.5 py-0.5 font-mono text-[10px] text-[#8A94A6]">
              {isMac ? '⌘K' : 'Ctrl K'}
            </kbd>
          )}
        </div>

        {searchFocused && searchQuery.trim().length > 0 && (
          <div
            id="sidebar-quick-matches"
            role="listbox"
            className="mt-2 rounded-lg bg-[#14181F] border border-white/[0.1] divide-y divide-white/[0.06] overflow-hidden"
          >
            {quickMatches.length > 0 ? (
              quickMatches.map((tool, idx) => (
                <a
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  role="option"
                  aria-selected={idx === highlightedIdx}
                  onMouseEnter={() => setHighlightedIdx(idx)}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    onSelectTool(tool);
                    setSearchFocused(false);
                    onCloseMobile();
                  }}
                  className={`block px-3 py-2 text-left transition-colors ${
                    idx === highlightedIdx
                      ? 'bg-[#1D2532] text-[#F8FAFC]'
                      : 'text-[#CBD5E1] hover:bg-[#171C24]'
                  }`}
                >
                  <div className="text-xs font-medium truncate">{tool.name}</div>
                  <div className="text-[11px] text-[#7B8598] truncate">
                    {tool.category} · {tool.subcategory}
                  </div>
                </a>
              ))
            ) : (
              <div className="px-3 py-2.5 text-xs text-[#8A94A6]">
                No matching tools found.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Categories & Recents */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
        <nav aria-label="Tool categories" className="space-y-1">
          <div className="px-2.5 pb-1.5 text-[11px] font-medium text-[#64748B]">
            Categories ({categories.length})
          </div>
          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onSelectCategory('All');
                onCloseMobile();
              }
            }}
            className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
              isInDirectory && selectedCategory === 'All' && !activeToolId
                ? 'bg-[#1A2029] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:bg-[#14181F] hover:text-[#E6E9EF]'
            }`}
          >
            <span className="flex items-center gap-2.5 truncate">
              <Layers className="h-3.5 w-3.5 shrink-0 text-[#64748B]" />
              <span className="truncate">All Tools</span>
            </span>
            <span className="font-mono text-[11px] tabular-nums text-[#7B8598]">
              {totalCount}
            </span>
          </a>

          {matchingCategories.map((category) => {
            const isActive = isInDirectory && selectedCategory === category && !activeToolId;
            return (
              <a
                key={category}
                href={`/category/${categoryToSlug(category)}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectCategory(category);
                    onCloseMobile();
                  }
                }}
                className={`w-full flex items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition-colors ${
                  isActive
                    ? 'bg-[#1A2029] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:bg-[#14181F] hover:text-[#E6E9EF]'
                }`}
              >
                <span className="truncate">{category}</span>
                <span className="font-mono text-[11px] tabular-nums text-[#7B8598]">
                  {categoryCounts[category] ?? 0}
                </span>
              </a>
            );
          })}
        </nav>

        {recentTools.length > 0 && (
          <div className="space-y-1">
            <div className="flex items-center justify-between px-2.5 pb-1.5">
              <span className="flex items-center gap-1.5 text-[11px] font-medium text-[#64748B]">
                <Clock className="h-3 w-3" />
                Recently Used
              </span>
              <button
                type="button"
                onClick={onClearRecent}
                className="text-[11px] text-[#64748B] hover:text-[#CBD5E1] transition-colors"
              >
                Clear
              </button>
            </div>
            {recentTools.map((tool) => {
              const isCurrent = activeToolId === tool.id;
              return (
                <a
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectTool(tool);
                      onCloseMobile();
                    }
                  }}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-xs transition-colors ${
                    isCurrent
                      ? 'bg-[#1A2029] text-[#38BDF8] font-medium'
                      : 'text-[#94A3B8] hover:bg-[#14181F] hover:text-[#E6E9EF]'
                  }`}
                >
                  <ToolIcon icon={tool.icon} className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  <span className="truncate">{tool.name}</span>
                </a>
              );
            })}
          </div>
        )}

        {/* Platform & ARNZO Pages (Accessible on Mobile & Desktop Sidebar) */}
        <nav aria-label="ARNZO information" className="space-y-1 pt-2 border-t border-white/[0.06]">
          <div className="px-2.5 pb-1 text-[11px] font-medium text-[#64748B]">
            ARNZO
          </div>
          {(
            [
              { id: 'about', label: 'About ARNZO', href: '/about/' },
              { id: 'ecosystem', label: 'Ecosystem', href: '/ecosystem/' },
              { id: 'privacy', label: 'Privacy Policy', href: '/privacy/' },
              { id: 'contact', label: 'Contact', href: '/contact/' },
            ] as const
          ).map((item) => (
            <a
              key={item.id}
              href={item.href}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigatePage(item.id);
                  onCloseMobile();
                }
              }}
              className={`block rounded-lg px-2.5 py-1.5 text-xs transition-colors ${
                activePage === item.id
                  ? 'bg-[#1A2029] text-[#F8FAFC] font-medium'
                  : 'text-[#8A94A6] hover:bg-[#14181F] hover:text-[#E6E9EF]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Footer Note */}
      <div className="px-5 py-3.5 border-t border-white/[0.06] flex items-center justify-between text-[11px] text-[#64748B]">
        <a
          href={BRAND_INFO.parentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#CBD5E1] transition-colors"
        >
          arnzo.com
        </a>
        <a href="/sitemap.xml" className="hover:text-[#CBD5E1] transition-colors">
          sitemap.xml
        </a>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[260px] shrink-0 h-screen sticky top-0">
        {sidebarBody}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-[280px] max-w-[82vw] h-full">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
