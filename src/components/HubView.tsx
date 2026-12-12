import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  Grid3X3,
  Layers,
  Lock,
  Search,
  ShieldCheck,
  Star,
  Zap,
} from 'lucide-react';
import { HubFaqSection } from '@/src/components/HubFaqSection';
import { ToolCard } from '@/src/components/ToolCard';
import { ToolIcon } from '@/src/components/ToolIcon';
import { CATEGORY_DIRECTORY, CATEGORY_MAP, categoryToSlug } from '@/src/data/categories';
import { PdfToolsDirectory } from '@/src/components/PdfToolsDirectory';
import type { SortFilterMode, ToolCategory, ToolDefinition } from '@/src/types/tool';

interface HubViewProps {
  totalCount: number;
  categoryCounts: Record<ToolCategory, number>;
  featuredTools: ToolDefinition[];
  popularTools: ToolDefinition[];
  filteredTools: ToolDefinition[];
  selectedCategory: ToolCategory | 'All';
  onSelectCategory: (category: ToolCategory) => void;
  selectedSubcategory: string;
  onSelectSubcategory: (sub: string) => void;
  subcategories: string[];
  searchQuery: string;
  sortMode: SortFilterMode;
  onSortModeChange: (mode: SortFilterMode) => void;
  onSelectTool: (tool: ToolDefinition) => void;
  onResetFilters: () => void;
  onTriggerSearch?: () => void;
  isStandalone?: boolean;
  canInstallPwa?: boolean;
  onInstallPwa?: () => void;
  recentCount?: number;
}

const SORT_TABS: { id: SortFilterMode; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'popular', label: 'Popular' },
  { id: 'recent', label: 'Recently Used' },
  { id: 'az', label: 'A-Z' },
];

const PAGE_SIZE = 36;

export function HubView({
  totalCount,
  categoryCounts,
  featuredTools,
  popularTools,
  filteredTools,
  selectedCategory,
  onSelectCategory,
  selectedSubcategory,
  onSelectSubcategory,
  subcategories,
  searchQuery,
  sortMode,
  onSortModeChange,
  onSelectTool,
  onResetFilters,
  onTriggerSearch,
  isStandalone = false,
  canInstallPwa = false,
  onInstallPwa,
  recentCount = 0,
}: HubViewProps) {
  const [page, setPage] = useState(1);

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedSubcategory, searchQuery, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleTools = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTools.slice(start, start + PAGE_SIZE);
  }, [filteredTools, safePage]);

  const showOverviewSections =
    selectedCategory === 'All' && !searchQuery.trim() && sortMode === 'all' && safePage === 1;

  const activeCategoryMeta = selectedCategory !== 'All' ? CATEGORY_MAP[selectedCategory] : null;

  return (
    <div className="space-y-10">
      {/* Enterprise Hero Header */}
      <section className="rounded-2xl border border-[#292929] bg-[#111114] p-5 sm:p-7 space-y-5">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#141414] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F5]">
            <Zap className="h-3 w-3 text-[#F59E0B]" />
            100% Client-Side
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#141414] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F5]">
            <ShieldCheck className="h-3 w-3 text-[#22C55E]" />
            Privacy First
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#292929] bg-[#141414] px-2.5 py-1 text-[11px] font-medium text-[#F5F5F5]">
            <Lock className="h-3 w-3 text-[#FF0033]" />
            No Login
          </span>
          {canInstallPwa && onInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#FF0033]/40 bg-[#FF0033]/10 px-2.5 py-1 text-[11px] font-medium text-[#FF0033] hover:bg-[#FF0033]/20 transition-colors"
            >
              <Download className="h-3 w-3" />
              Install as App (PWA)
            </button>
          )}
        </div>

        <div className="space-y-2.5 max-w-3xl">
          <h1 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-[#F5F5F5] text-balance">
            {activeCategoryMeta ? (
              `${activeCategoryMeta.name} Utilities — ${activeCategoryMeta.headline}`
            ) : (
              <>
                {totalCount}+ Browser Utilities for Work, Business &amp;{' '}
                <span className="text-[#FF0033]">Development</span>
              </>
            )}
          </h1>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            {activeCategoryMeta
              ? activeCategoryMeta.description
              : 'Free, fast and privacy-friendly browser utilities for engineering, conversion, finance, media, productivity and more — by ARNZO.'}
          </p>
        </div>

        {/* Global Search Trigger */}
        {!activeCategoryMeta && onTriggerSearch && (
          <button
            type="button"
            onClick={onTriggerSearch}
            className="w-full flex items-center justify-between gap-3 rounded-xl border border-[#292929] bg-[#090B0E] px-4 py-3 text-left text-sm text-[#A3A3A3] hover:border-[#FF0033]/60 transition-colors"
          >
            <span className="flex items-center gap-2.5 truncate">
              <Search className="h-4 w-4 text-[#FF0033] shrink-0" />
              <span className="truncate">
                Search tools, e.g., &quot;image compressor&quot;, &quot;GST calculator&quot;, &quot;JSON formatter&quot;...
              </span>
            </span>
            <kbd className="hidden sm:inline rounded bg-[#1B1B20] border border-[#292929] px-2 py-0.5 font-mono text-[11px] text-[#A3A3A3] shrink-0">
              Ctrl K
            </kbd>
          </button>
        )}

        {/* Stats Row (Desktop & Mobile Browser) */}
        {!activeCategoryMeta && !isStandalone && (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2.5">
            <div className="rounded-xl border border-[#292929] bg-[#141414] p-3">
              <div className="text-lg font-display font-bold text-[#F5F5F5]">{totalCount.toLocaleString()}+</div>
              <div className="text-[11px] text-[#A3A3A3]">Total Tools</div>
            </div>
            <div className="rounded-xl border border-[#292929] bg-[#141414] p-3">
              <div className="text-lg font-display font-bold text-[#F5F5F5]">{CATEGORY_DIRECTORY.length}</div>
              <div className="text-[11px] text-[#A3A3A3]">Categories</div>
            </div>
            <div className="rounded-xl border border-[#292929] bg-[#141414] p-3">
              <div className="text-lg font-display font-bold text-[#F5F5F5]">{popularTools.length}+</div>
              <div className="text-[11px] text-[#A3A3A3]">Popular Tools</div>
            </div>
            <div className="hidden sm:block rounded-xl border border-[#292929] bg-[#141414] p-3">
              <div className="text-lg font-display font-bold text-[#22C55E]">100%</div>
              <div className="text-[11px] text-[#A3A3A3]">Client-Side</div>
            </div>
            <div className="hidden lg:block rounded-xl border border-[#292929] bg-[#141414] p-3">
              <div className="text-lg font-display font-bold text-[#FF0033]">PWA</div>
              <div className="text-[11px] text-[#A3A3A3]">Install &amp; Use</div>
            </div>
          </div>
        )}

        {/* Standalone PWA Quick-Access 4-Card Grid */}
        {!activeCategoryMeta && isStandalone && (
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onSortModeChange('all')}
              className="rounded-xl border border-[#292929] bg-[#141414] p-3.5 text-left hover:border-[#FF0033]/60 transition-colors"
            >
              <Grid3X3 className="h-5 w-5 text-[#FF0033] mb-2" />
              <div className="text-xs font-semibold text-[#F5F5F5]">All Tools</div>
              <div className="text-[11px] text-[#A3A3A3]">{totalCount.toLocaleString()}+</div>
            </button>
            <a
              href="#categories"
              className="rounded-xl border border-[#292929] bg-[#141414] p-3.5 text-left hover:border-[#FF0033]/60 transition-colors"
            >
              <Layers className="h-5 w-5 text-[#FF0033] mb-2" />
              <div className="text-xs font-semibold text-[#F5F5F5]">Categories</div>
              <div className="text-[11px] text-[#A3A3A3]">{CATEGORY_DIRECTORY.length}</div>
            </a>
            <button
              type="button"
              onClick={() => onSortModeChange('popular')}
              className="rounded-xl border border-[#292929] bg-[#141414] p-3.5 text-left hover:border-[#FF0033]/60 transition-colors"
            >
              <Star className="h-5 w-5 text-[#F59E0B] mb-2" />
              <div className="text-xs font-semibold text-[#F5F5F5]">Popular</div>
              <div className="text-[11px] text-[#A3A3A3]">{popularTools.length}+</div>
            </button>
            <button
              type="button"
              onClick={() => onSortModeChange('recent')}
              className="rounded-xl border border-[#292929] bg-[#141414] p-3.5 text-left hover:border-[#FF0033]/60 transition-colors"
            >
              <Clock className="h-5 w-5 text-[#A3A3A3] mb-2" />
              <div className="text-xs font-semibold text-[#F5F5F5]">Recently Used</div>
              <div className="text-[11px] text-[#A3A3A3]">{recentCount > 0 ? `${recentCount} local` : 'Local'}</div>
            </button>
          </div>
        )}

        {activeCategoryMeta && (
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#7B8598]">
            <span>Related categories:</span>
            {activeCategoryMeta.relatedCategories.map((relCat) => (
              <a
                key={relCat}
                href={`/category/${categoryToSlug(relCat)}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectCategory(relCat);
                  }
                }}
                className="text-[#CBD5E1] hover:text-[#38BDF8] transition-colors"
              >
                {relCat}
              </a>
            ))}
          </div>
        )}
      </section>

      {showOverviewSections && (
        <>
          {/* Featured Tools */}
          <section aria-labelledby="featured-heading" className="space-y-3.5">
            <h2 id="featured-heading" className="font-display text-sm font-semibold text-[#CBD5E1]">
              Featured utilities
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {featuredTools.map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onSelect={onSelectTool}
                  variant="featured"
                />
              ))}
            </div>
          </section>

          {/* Category Directory */}
          <section id="categories" aria-labelledby="category-dir-heading" className="space-y-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="category-dir-heading" className="font-display text-sm font-semibold text-[#CBD5E1]">
                Browse by category
              </h2>
              <span className="font-mono text-xs tabular-nums text-[#7B8598]">
                {CATEGORY_DIRECTORY.length} categories
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CATEGORY_DIRECTORY.map((cat) => (
                <a
                  key={cat.id}
                  href={`/category/${cat.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectCategory(cat.id);
                    }
                  }}
                  className="rounded-xl bg-[#14181F] border border-white/[0.08] p-4 hover:border-[#38BDF8]/40 hover:bg-[#171C24] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                        {cat.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#38BDF8]">
                        {categoryCounts[cat.id] ?? 0}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {cat.headline}
                    </p>
                  </div>
                  <div className="text-[11px] text-[#64748B] truncate">
                    {cat.featuredSectors.slice(0, 3).join(' · ')}
                  </div>
                </a>
              ))}
            </div>
          </section>

          <PdfToolsDirectory />

          {/* Popular Quick Tools */}
          <section aria-labelledby="popular-heading" className="space-y-3">
            <h2 id="popular-heading" className="font-display text-sm font-semibold text-[#CBD5E1]">
              Popular quick tools
            </h2>
            <div className="flex flex-wrap gap-2">
              {popularTools.slice(0, 14).map((tool) => (
                <a
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectTool(tool);
                    }
                  }}
                  className="group inline-flex items-center gap-2 rounded-lg bg-[#14181F] border border-white/[0.08] px-3 py-2 text-xs font-medium text-[#E6E9EF] hover:border-[#38BDF8]/50 hover:bg-[#181E28] transition-colors whitespace-nowrap shrink-0"
                >
                  <ToolIcon
                    icon={tool.icon}
                    className="h-3.5 w-3.5 text-[#8A94A6] group-hover:text-[#38BDF8] transition-colors"
                  />
                  <span>{tool.name}</span>
                  <ArrowRight className="h-3 w-3 text-[#64748B] group-hover:text-[#CBD5E1] group-hover:translate-x-0.5 transition-transform" />
                </a>
              ))}
            </div>
          </section>
        </>
      )}

      {/* Subcategory / Sector Filter Bar when a category is selected */}
      {subcategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => onSelectSubcategory('All')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
              selectedSubcategory === 'All'
                ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#14181F] text-[#94A3B8] hover:text-white'
            }`}
          >
            All {selectedCategory}
          </button>
          {subcategories.map((sub) => (
            <button
              key={sub}
              type="button"
              onClick={() => onSelectSubcategory(sub)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                selectedSubcategory === sub
                  ? 'border-[#38BDF8]/50 bg-[#38BDF8]/10 text-[#F8FAFC]'
                  : 'border-white/[0.08] bg-[#14181F] text-[#94A3B8] hover:text-white'
              }`}
            >
              {sub}
            </button>
          ))}
        </div>
      )}

      {/* Filterable & Sortable Directory Grid */}
      <section aria-labelledby="directory-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
          <div className="flex items-baseline gap-2.5">
            <h2 id="directory-heading" className="font-display text-base font-semibold text-[#F8FAFC]">
              {searchQuery.trim()
                ? `Search results for "${searchQuery.trim()}"`
                : selectedCategory === 'All'
                ? 'All utilities'
                : selectedSubcategory === 'All'
                ? selectedCategory
                : selectedSubcategory}
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#7B8598]">
              {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter and sort tools"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#14181F] border border-white/[0.08] self-start sm:self-auto"
          >
            {SORT_TABS.map((tab) => {
              const active = sortMode === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => onSortModeChange(tab.id)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    active ? 'bg-[#222936] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {visibleTools.length > 0 ? (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
              {visibleTools.map((tool) => (
                <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} />
              ))}
            </div>

            {totalPages > 1 && (
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/[0.08]">
                <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                  Showing {(safePage - 1) * PAGE_SIZE + 1}–{Math.min(safePage * PAGE_SIZE, filteredTools.length)} of {filteredTools.length}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safePage <= 1}
                    onClick={() => {
                      setPage((p) => Math.max(1, p - 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#14181F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <span className="font-mono text-xs tabular-nums text-[#94A3B8] px-2">
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#14181F] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] px-6 py-12 text-center space-y-3">
            <p className="text-sm font-medium text-[#E6E9EF]">
              {sortMode === 'recent'
                ? 'No recently used tools yet.'
                : 'No utilities matched your current filter.'}
            </p>
            <p className="text-xs text-[#8A94A6]">
              {sortMode === 'recent'
                ? 'Open any utility and it will appear here for quick access.'
                : 'Try clearing your search query or switching back to All tools.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-[#1A2029] border border-white/[0.1] px-4 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors"
            >
              Show all utilities
            </button>
          </div>
        )}
      </section>

      {selectedCategory === 'All' && <HubFaqSection totalTools={totalCount} />}
    </div>
  );
}
