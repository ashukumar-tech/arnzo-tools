import { useEffect, useMemo, useState, type RefObject } from 'react';
import { ChevronDown, Clock, Layers, X } from 'lucide-react';
import { ArnzoLogo } from '@/src/components/ArnzoLogo';
import { GroupIcon, PurposeCategoryIcon, ToolFamilyIcon } from '@/src/components/DiscoveryIcons';
import { ToolIcon } from '@/src/components/ToolIcon';
import { resolveToolIcon } from '@/src/utils/resolveToolIcon';
import { BRAND_INFO } from '@/src/data/brand';
import { categoryToSlug } from '@/src/data/categories';
import type { DiscoveryCategory } from '@/src/data/discoveryCategories';
import { PURPOSE_GROUPS, type PurposeGroupId } from '@/src/data/purposeGroups';
import type { ToolCategory, ToolDefinition } from '@/src/types/tool';
import { searchCategories } from '@/src/utils/searchEngine';

interface SidebarProps {
  categories: ToolCategory[];
  categoryCounts: Record<ToolCategory, number>;
  browseCategories: DiscoveryCategory[];
  browseCategoryCounts: Record<string, number>;
  selectedBrowseCategory: string | null;
  onSelectBrowseCategory: (categoryId: string) => void;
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
  browseCategories,
  browseCategoryCounts,
  selectedBrowseCategory,
  onSelectBrowseCategory,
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
  const [expandedGroup, setExpandedGroup] = useState<PurposeGroupId | null>(() => {
    if (selectedBrowseCategory) {
      const found = PURPOSE_GROUPS.find((g) => g.categoryIds.includes(selectedBrowseCategory));
      if (found) return found.id;
    }
    return 'business-money';
  });
  const [familiesOpen, setFamiliesOpen] = useState<boolean>(true);

  useEffect(() => {
    if (selectedBrowseCategory) {
      const found = PURPOSE_GROUPS.find((g) => g.categoryIds.includes(selectedBrowseCategory));
      if (found) setExpandedGroup(found.id);
    }
  }, [selectedBrowseCategory]);

  const isInDirectory = activePage === 'hub' || activePage === 'category';

  const browseById = useMemo(
    () => new Map(browseCategories.map((item) => [item.id, item])),
    [browseCategories],
  );

  const matchingCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const found = new Set(searchCategories(searchQuery).map((c) => c.id));
    const filtered = categories.filter((c) => found.has(c));
    return filtered.length > 0 ? filtered : categories;
  }, [categories, searchQuery]);

  const sidebarBody = (
    <div className="flex h-full flex-col bg-[#0E1116] border-r border-[#292929]">
      {/* Brand Lockup */}
      <div className="flex h-14 items-center justify-between px-4 border-b border-[#292929] shrink-0">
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
            className="inline-flex items-center gap-2 font-display text-sm font-bold tracking-tight text-[#F5F5F5] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            <ArnzoLogo className="h-7 w-7 shrink-0" />
            <span>{BRAND_INFO.platformName}</span>
          </a>
        </div>
        <button
          type="button"
          onClick={onCloseMobile}
          aria-label="Close navigation menu"
          className="lg:hidden rounded-md p-1.5 text-[#A3A3A3] hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      {/* Categories & Recents */}
      <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
        <nav aria-label="Browse by purpose" className="space-y-2">
          <div className="flex items-center justify-between px-2">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Browse by Purpose
            </span>
            <a
              href="/#categories"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigateHome();
                  onCloseMobile();
                  window.setTimeout(() => {
                    document.getElementById('categories')?.scrollIntoView({ behavior: 'smooth' });
                  }, 60);
                }
              }}
              className="text-[11px] font-medium text-[#FF0033] hover:underline"
            >
              View all ({browseCategories.length})
            </a>
          </div>

          <div className="space-y-1.5">
            {PURPOSE_GROUPS.map((group) => {
              const items = group.categoryIds
                .map((id) => browseById.get(id))
                .filter((x): x is DiscoveryCategory => Boolean(x));
              if (items.length === 0) return null;
              const isOpen = expandedGroup === group.id;
              const hasActiveChild = items.some(
                (item) => isInDirectory && selectedBrowseCategory === item.id && !activeToolId,
              );

              return (
                <div
                  key={group.id}
                  className={`rounded-xl border transition-colors ${
                    isOpen || hasActiveChild
                      ? 'border-white/[0.09] bg-[#12151C]'
                      : 'border-white/[0.04] bg-[#101319]'
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setExpandedGroup((prev) => (prev === group.id ? null : group.id))}
                    className="w-full flex items-center justify-between gap-2 px-2.5 py-2.5 text-left rounded-xl hover:bg-white/[0.03] transition-colors"
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      <span
                        className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border ${
                          hasActiveChild || isOpen
                            ? 'border-[#FF0033]/35 bg-[#FF0033]/10 text-[#FF0033]'
                            : 'border-[#292929] bg-[#171A21] text-[#A3A3A3]'
                        }`}
                      >
                        <GroupIcon groupId={group.id} className="h-3.5 w-3.5" />
                      </span>
                      <span className="text-xs font-semibold text-[#E6E9EF] truncate">
                        {group.name}
                      </span>
                    </span>
                    <span className="flex items-center gap-1.5 shrink-0">
                      <span className="rounded-md bg-[#191D26] px-1.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                        {items.length}
                      </span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                          isOpen ? 'rotate-180 text-[#F5F5F5]' : ''
                        }`}
                      />
                    </span>
                  </button>

                  {isOpen && (
                    <div className="px-1.5 pb-2 pt-0.5 space-y-0.5">
                      {items.map((item) => {
                        const isActive =
                          isInDirectory && selectedBrowseCategory === item.id && !activeToolId;
                        return (
                          <a
                            key={item.id}
                            href={'/browse/' + item.slug}
                            onClick={(e) => {
                              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                                e.preventDefault();
                                onSelectBrowseCategory(item.id);
                                onCloseMobile();
                              }
                            }}
                            aria-current={isActive ? 'page' : undefined}
                            className={`w-full flex items-center justify-between gap-2 rounded-lg px-2 py-1.5 text-xs transition-colors ${
                              isActive
                                ? 'bg-[#FF0033]/12 text-[#F8FAFC] border border-[#FF0033]/35 font-semibold'
                                : 'text-[#A3A3A3] hover:bg-[#171B24] hover:text-[#F5F5F5] border border-transparent'
                            }`}
                          >
                            <span className="flex items-center gap-2 min-w-0">
                              <PurposeCategoryIcon
                                categoryId={item.id}
                                className={`h-3.5 w-3.5 shrink-0 ${
                                  isActive ? 'text-[#FF0033]' : 'text-[#64748B]'
                                }`}
                              />
                              <span className="truncate">{item.name}</span>
                            </span>
                            <span
                              className={`font-mono text-[10px] tabular-nums shrink-0 ${
                                isActive ? 'text-[#FF0033]' : 'text-[#64748B]'
                              }`}
                            >
                              {browseCategoryCounts[item.id] ?? 0}
                            </span>
                          </a>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </nav>

        <nav aria-label="Tool families" className="space-y-2">
          <button
            type="button"
            aria-expanded={familiesOpen}
            onClick={() => setFamiliesOpen((prev) => !prev)}
            className="w-full flex items-center justify-between px-2 text-left"
          >
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#64748B]">
              Tool Families ({categories.length})
            </span>
            <ChevronDown
              className={`h-3.5 w-3.5 text-[#64748B] transition-transform duration-150 ${
                familiesOpen ? 'rotate-180' : ''
              }`}
            />
          </button>

          {familiesOpen && (
            <div className="grid grid-cols-2 gap-1.5">
              <a
                href="/"
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectCategory('All');
                    onCloseMobile();
                  }
                }}
                className={`col-span-2 flex items-center justify-between rounded-lg border px-2.5 py-2 text-xs font-medium transition-colors ${
                  isInDirectory && selectedCategory === 'All' && !selectedBrowseCategory && !activeToolId
                    ? 'border-[#FF0033]/40 bg-[#FF0033]/10 text-[#F8FAFC]'
                    : 'border-white/[0.06] bg-[#12151C] text-[#A3A3A3] hover:border-white/[0.14] hover:text-[#F5F5F5]'
                }`}
              >
                <span className="flex items-center gap-2 truncate">
                  <Layers className="h-3.5 w-3.5 shrink-0 text-[#FF0033]" />
                  <span className="truncate">All Tools</span>
                </span>
                <span className="font-mono text-[10px] tabular-nums text-[#CBD5E1]">
                  {totalCount.toLocaleString()}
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
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex flex-col justify-between gap-1 rounded-lg border px-2.5 py-2 transition-colors ${
                      isActive
                        ? 'border-[#FF0033]/40 bg-[#FF0033]/12 text-[#F8FAFC]'
                        : 'border-white/[0.06] bg-[#12151C] text-[#A3A3A3] hover:border-white/[0.15] hover:text-[#F5F5F5]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <ToolFamilyIcon
                        category={category}
                        className={`h-3.5 w-3.5 shrink-0 ${
                          isActive ? 'text-[#FF0033]' : 'text-[#64748B]'
                        }`}
                      />
                      <span className="font-mono text-[10px] tabular-nums text-[#64748B]">
                        {categoryCounts[category] ?? 0}
                      </span>
                    </div>
                    <span className="text-[11px] font-medium truncate leading-tight">
                      {category}
                    </span>
                  </a>
                );
              })}
            </div>
          )}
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
                className="text-[11px] text-[#64748B] hover:text-[#F5F5F5] transition-colors"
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
                      ? 'bg-[#1B1B20] text-[#FF0033] font-medium'
                      : 'text-[#A3A3A3] hover:bg-[#141414] hover:text-[#E6E9EF]'
                  }`}
                >
                  <ToolIcon icon={resolveToolIcon(tool)} className="h-3.5 w-3.5 shrink-0 opacity-80" />
                  <span className="truncate">{tool.name}</span>
                </a>
              );
            })}
          </div>
        )}

        {/* Platform & ARNZO Pages (Accessible on Mobile & Desktop Sidebar) */}
        <nav aria-label="ARNZO information" className="space-y-1 pt-2 border-t border-[#292929]">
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
                  ? 'bg-[#1B1B20] text-[#F5F5F5] font-medium'
                  : 'text-[#A3A3A3] hover:bg-[#141414] hover:text-[#E6E9EF]'
              }`}
            >
              {item.label}
            </a>
          ))}
        </nav>
      </div>

      {/* Footer Note */}
      <div className="px-5 py-3.5 border-t border-[#292929] flex items-center justify-between text-[11px] text-[#64748B]">
        <a
          href={BRAND_INFO.parentUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="hover:text-[#F5F5F5] transition-colors"
        >
          arnzo.com
        </a>
        <a href="/sitemap.xml" className="hover:text-[#F5F5F5] transition-colors">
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
