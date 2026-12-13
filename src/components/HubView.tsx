import { useEffect, useMemo, useState } from 'react';
import { useRouteReady } from '@/src/utils/routeReady';
import { getFavoriteToolIds } from '@/src/utils/favorites';
import { PUBLISHED_TOOLS } from '@/src/data/tools.config';
import {
  ArrowRight,
  ArrowUpRight,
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
import { GroupIcon, PurposeCategoryIcon, ToolFamilyIcon } from '@/src/components/DiscoveryIcons';
import { HubFaqSection } from '@/src/components/HubFaqSection';
import { ToolCard } from '@/src/components/ToolCard';
import { ToolIcon } from '@/src/components/ToolIcon';
import { resolveToolIcon } from '@/src/utils/resolveToolIcon';
import { CATEGORY_DIRECTORY, CATEGORY_MAP, categoryToSlug } from '@/src/data/categories';
import type { DiscoveryCategory } from '@/src/data/discoveryCategories';
import {
  PURPOSE_GROUPS,
  TOOL_FAMILY_DESCRIPTIONS,
  type PurposeGroupId,
} from '@/src/data/purposeGroups';
import { PdfToolsDirectory } from '@/src/components/PdfToolsDirectory';
import type { SortFilterMode, ToolCategory, ToolDefinition } from '@/src/types/tool';

interface HubViewProps {
  totalCount: number;
  categoryCounts: Record<ToolCategory, number>;
  browseCategories: DiscoveryCategory[];
  browseCategoryCounts: Record<string, number>;
  selectedBrowseCategory: string | null;
  onSelectBrowseCategory: (categoryId: string) => void;
  recentTools: ToolDefinition[];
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
  browseCategories,
  browseCategoryCounts,
  selectedBrowseCategory,
  onSelectBrowseCategory,
  recentTools,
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
  useRouteReady();
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => getFavoriteToolIds());
  const [showAllFavorites, setShowAllFavorites] = useState(false);
  const [activePurposeGroup, setActivePurposeGroup] = useState<PurposeGroupId | 'all'>('all');

  const browseById = useMemo(
    () => new Map(browseCategories.map((item) => [item.id, item])),
    [browseCategories],
  );

  useEffect(() => {
    const sync = () => setFavoriteIds(getFavoriteToolIds());
    window.addEventListener('arnzo-favorites-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('arnzo-favorites-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const starredTools = useMemo(
    () =>
      favoriteIds
        .map((id) => PUBLISHED_TOOLS.find((t) => t.id === id))
        .filter((t): t is NonNullable<typeof t> => Boolean(t)),
    [favoriteIds]
  );

  useEffect(() => {
    setPage(1);
  }, [selectedCategory, selectedBrowseCategory, selectedSubcategory, searchQuery, sortMode]);

  const totalPages = Math.max(1, Math.ceil(filteredTools.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const visibleTools = useMemo(() => {
    const start = (safePage - 1) * PAGE_SIZE;
    return filteredTools.slice(start, start + PAGE_SIZE);
  }, [filteredTools, safePage]);

  const showOverviewSections =
    selectedCategory === 'All' &&
    !selectedBrowseCategory &&
    !searchQuery.trim() &&
    sortMode === 'all' &&
    safePage === 1;

  const activeCategoryMeta = selectedCategory !== 'All' ? CATEGORY_MAP[selectedCategory] : null;
  const activeBrowseMeta = selectedBrowseCategory
    ? browseCategories.find((item) => item.id === selectedBrowseCategory) ?? null
    : null;

  return (
    <div className="space-y-10">
      {/* Enterprise Hero Header (full-bleed, no box) */}
      <section className="relative overflow-hidden -mx-4 sm:-mx-6 lg:-mx-8 -mt-6 sm:-mt-8 px-4 sm:px-6 lg:px-8 pt-8 pb-7 border-b border-[#292929] bg-[#090B0E] space-y-5">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-cover bg-center bg-no-repeat opacity-50"
          style={{ backgroundImage: "url('/hero-bg.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#090B0E]/60 via-[#090B0E]/75 to-[#090B0E]"
        />
        <div className="relative z-10 space-y-5">
        <div className="space-y-2 max-w-3xl">
          <div className="text-[11px] font-mono uppercase tracking-wider text-[#A3A3A3]">
            ARNZO Tools <span className="text-[#FF0033]">/</span> {totalCount.toLocaleString()}+ Client-Side Utilities
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-[#F5F5F5] text-balance">
            {activeBrowseMeta
              ? activeBrowseMeta.name + ' tools'
              : activeCategoryMeta
              ? `${activeCategoryMeta.name} — ${activeCategoryMeta.headline}`
              : `${totalCount.toLocaleString()}+ browser utilities for work, business & development.`}
          </h1>
          <p className="text-sm leading-relaxed text-[#A3A3A3]">
            {activeBrowseMeta
              ? activeBrowseMeta.description
              : activeCategoryMeta
              ? activeCategoryMeta.description
              : 'Fast, privacy-first utilities for engineering, conversion, finance, media, and productivity — running locally in your browser.'}
          </p>
        </div>

        {/* Global Search Trigger */}
        {!activeCategoryMeta && !activeBrowseMeta && onTriggerSearch && !isStandalone && (
          <div className="max-w-2xl space-y-2.5">
            <button
              type="button"
              onClick={onTriggerSearch}
              className="w-full flex items-center justify-between gap-3 rounded-lg border border-[#292929] bg-[#141414] px-3.5 py-2.5 text-left text-sm text-[#A3A3A3] hover:border-[#FF0033]/60 transition-colors"
            >
              <span className="flex items-center gap-2.5 truncate">
                <Search className="h-4 w-4 text-[#A3A3A3] shrink-0" />
                <span className="truncate">
                  Search {totalCount.toLocaleString()}+ tools (e.g. image compressor, GST calculator, JSON)...
                </span>
              </span>
              <kbd className="hidden sm:inline rounded bg-[#1B1B20] border border-[#292929] px-1.5 py-0.5 font-mono text-[11px] text-[#A3A3A3] shrink-0">
                {typeof navigator !== 'undefined' && /Mac|iPhone|iPad/i.test(navigator.userAgent)
                  ? '⌘K'
                  : 'Ctrl K'}
              </kbd>
            </button>

            {!isStandalone && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#A3A3A3]">
                <span>{totalCount.toLocaleString()}+ tools</span>
                <span aria-hidden="true">·</span>
                <span>{browseCategories.length} browse categories</span>
                <span aria-hidden="true">·</span>
                <span>100% client-side</span>
                <span aria-hidden="true">·</span>
                <span>No login required</span>
                {canInstallPwa && onInstallPwa && (
                  <>
                    <span aria-hidden="true">·</span>
                    <button
                      type="button"
                      onClick={onInstallPwa}
                      className="inline-flex items-center gap-1 font-medium text-[#FF0033] hover:underline"
                    >
                      <Download className="h-3 w-3" />
                      Install App
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {/* Standalone PWA Quick-Access 4-Card Grid */}
        {!activeCategoryMeta && !activeBrowseMeta && isStandalone && (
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
              <div className="text-[11px] text-[#A3A3A3]">{browseCategories.length}</div>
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

        {activeBrowseMeta && (
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A3A3A3]">
            <span>Browse / {activeBrowseMeta.name}</span>
            <span aria-hidden="true">·</span>
            <span>{browseCategoryCounts[activeBrowseMeta.id] ?? 0} matching tools</span>
          </div>
        )}

        {activeCategoryMeta && (
          <div className="pt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#A3A3A3]">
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
                className="text-[#F5F5F5] hover:text-[#FF0033] transition-colors"
              >
                {relCat}
              </a>
            ))}
          </div>
        )}
        </div>
      </section>

      {showOverviewSections && (
        <>
          {/* Your Favorite Tools — always visible immediately below Hero */}
          <section id="starred-tools" aria-labelledby="starred-tools-heading" className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <h2 id="starred-tools-heading" className="font-display text-sm font-semibold text-[#F8FAFC]">
                  Your Favorite Tools
                </h2>
                <span className="rounded-full border border-white/[0.1] bg-[#141414] px-2.5 py-0.5 font-mono text-[11px] tabular-nums text-[#CBD5E1]">
                  {starredTools.length} saved
                </span>
              </div>
              {starredTools.length > 6 && (
                <button
                  type="button"
                  onClick={() => setShowAllFavorites((prev) => !prev)}
                  className="text-xs font-medium text-[#FF0033] hover:underline"
                >
                  {showAllFavorites ? 'Show less' : `View all saved tools (${starredTools.length})`}
                </button>
              )}
            </div>

            {starredTools.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
                {(showAllFavorites ? starredTools : starredTools.slice(0, 6)).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} variant="favorite" />
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-dashed border-white/[0.12] bg-gradient-to-b from-[#13161F] to-[#0D0F14] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]">
                <div className="flex items-start sm:items-center gap-4">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-amber-400/25 bg-amber-400/10 text-amber-400">
                    <Star className="h-5 w-5" />
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
                      Your favorite tools, one click away.
                    </h3>
                    <p className="text-xs text-[#94A3B8]">
                      Tap the star on any tool card to save it here for quick access.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const el = document.getElementById('directory-heading');
                    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-lg border border-[#FF0033]/40 bg-[#FF0033]/10 hover:bg-[#FF0033] px-4 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors shrink-0"
                >
                  <span>Browse tools</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </section>

          {/* Quick Actions — Premium Action Cards */}
          <section aria-labelledby="quick-actions-heading" className="space-y-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="quick-actions-heading" className="font-display text-sm font-semibold text-[#F5F5F5]">
                Quick actions
              </h2>
              <span className="text-xs text-[#64748B]">Instant-launch daily utilities</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {popularTools.slice(0, 8).map((tool) => (
                <ToolCard
                  key={tool.id}
                  tool={tool}
                  onSelect={onSelectTool}
                  variant="quick-action"
                />
              ))}
            </div>
          </section>

          <section aria-labelledby="recent-tools-heading" className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h2 id="recent-tools-heading" className="font-display text-sm font-semibold text-[#F5F5F5]">Recent tools</h2>
              <span className="text-xs text-[#64748B]">{recentTools.length} on this device</span>
            </div>
            {recentTools.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {recentTools.slice(0, 8).map((tool) => (
                  <ToolCard key={tool.id} tool={tool} onSelect={onSelectTool} />
                ))}
              </div>
            ) : (
              <p className="rounded-xl border border-dashed border-[#292929] bg-[#111114] px-4 py-5 text-sm text-[#7B8598]">
                Tools you open will appear here. This list stays in this browser.
              </p>
            )}
          </section>

          {/* Featured Tools */}
          <section aria-labelledby="featured-heading" className="space-y-3.5">
            <h2 id="featured-heading" className="font-display text-sm font-semibold text-[#F5F5F5]">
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

          {/* Purpose-led Grouped Bento Explorer */}
          <section id="categories" aria-labelledby="category-dir-heading" className="space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
              <div className="space-y-1">
                <h2 id="category-dir-heading" className="font-display text-base font-semibold text-[#F8FAFC]">
                  Find the right tool for the work
                </h2>
                <p className="text-xs text-[#94A3B8]">
                  Explore {browseCategories.length} purpose-led categories across{' '}
                  {totalCount.toLocaleString()}+ published utilities.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter purpose groups">
                <button
                  type="button"
                  onClick={() => setActivePurposeGroup('all')}
                  aria-pressed={activePurposeGroup === 'all'}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                    activePurposeGroup === 'all'
                      ? 'border-[#FF0033]/50 bg-[#FF0033]/12 text-[#F8FAFC]'
                      : 'border-white/[0.08] bg-[#12151C] text-[#94A3B8] hover:text-[#F5F5F5]'
                  }`}
                >
                  All ({browseCategories.length})
                </button>
                {PURPOSE_GROUPS.map((group) => (
                  <button
                    key={group.id}
                    type="button"
                    onClick={() => setActivePurposeGroup(group.id)}
                    aria-pressed={activePurposeGroup === group.id}
                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      activePurposeGroup === group.id
                        ? 'border-[#FF0033]/50 bg-[#FF0033]/12 text-[#F8FAFC]'
                        : 'border-white/[0.08] bg-[#12151C] text-[#94A3B8] hover:text-[#F5F5F5]'
                    }`}
                  >
                    {group.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              {PURPOSE_GROUPS.filter(
                (group) => activePurposeGroup === 'all' || activePurposeGroup === group.id,
              ).map((group) => {
                const items = group.categoryIds
                  .map((id) => browseById.get(id))
                  .filter((x): x is DiscoveryCategory => Boolean(x));
                if (items.length === 0) return null;
                const groupTotal = items.reduce(
                  (sum, item) => sum + (browseCategoryCounts[item.id] ?? 0),
                  0,
                );
                const sortedTopIds = new Set(
                  [...items]
                    .sort((a, b) => (browseCategoryCounts[b.id] ?? 0) - (browseCategoryCounts[a.id] ?? 0))
                    .slice(0, items.length >= 6 ? 2 : 1)
                    .map((i) => i.id),
                );

                return (
                  <div
                    key={group.id}
                    className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#13161F]/90 to-[#0C0E13] p-4 sm:p-5 space-y-4 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.85),inset_0_1px_0_rgba(255,255,255,0.05)]"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-white/[0.06]">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[#FF0033]/30 bg-gradient-to-b from-[#23161B] to-[#141418] text-[#FF0033]">
                          <GroupIcon groupId={group.id} className="h-4 w-4" />
                        </div>
                        <div className="min-w-0">
                          <h3 className="font-display text-sm font-semibold text-[#F8FAFC] truncate">
                            {group.name}
                          </h3>
                          <p className="text-xs text-[#94A3B8] truncate">{group.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0 text-xs font-mono text-[#94A3B8]">
                        <span>{items.length} categories</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#FF0033]">{groupTotal.toLocaleString()} tools</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                      {items.map((cat) => {
                        const isSpotlight = sortedTopIds.has(cat.id);
                        return (
                          <a
                            key={cat.id}
                            href={`/browse/${cat.slug}`}
                            onClick={(e) => {
                              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                                e.preventDefault();
                                onSelectBrowseCategory(cat.id);
                              }
                            }}
                            className={`group rounded-xl border p-4 transition-all duration-150 flex flex-col justify-between gap-3 hover:-translate-y-0.5 ${
                              isSpotlight
                                ? 'sm:col-span-2 bg-gradient-to-br from-[#191D28] via-[#13161F] to-[#0E1016] border-white/[0.12] hover:border-[#FF0033]/50 shadow-[0_10px_24px_-14px_rgba(225,29,72,0.22),inset_0_1px_0_rgba(255,255,255,0.07)]'
                                : 'bg-gradient-to-b from-[#151821] to-[#101218] border-white/[0.08] hover:border-[#FF0033]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)]'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-center gap-2.5 min-w-0">
                                <span
                                  className={`flex shrink-0 items-center justify-center rounded-lg border ${
                                    isSpotlight
                                      ? 'h-9 w-9 border-[#FF0033]/30 bg-[#FF0033]/10 text-[#FF0033]'
                                      : 'h-8 w-8 border-white/[0.08] bg-[#1A1E29] text-[#CBD5E1] group-hover:text-[#FF0033] group-hover:border-[#FF0033]/30'
                                  } transition-colors`}
                                >
                                  <PurposeCategoryIcon categoryId={cat.id} className="h-4 w-4" />
                                </span>
                                <span className="font-display text-sm font-semibold text-[#F8FAFC] truncate">
                                  {cat.name}
                                </span>
                              </div>
                              <span className="rounded-md border border-white/[0.08] bg-[#0B0D12] px-2 py-0.5 font-mono text-[11px] tabular-nums text-[#FF0033] shrink-0">
                                {browseCategoryCounts[cat.id] ?? 0}
                              </span>
                            </div>
                            <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                              {cat.description}
                            </p>
                          </a>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          <PdfToolsDirectory />

          {/* Popular Tools */}
          <section aria-labelledby="popular-heading" className="space-y-3.5">
            <div className="flex items-baseline justify-between gap-2">
              <h2 id="popular-heading" className="font-display text-sm font-semibold text-[#F5F5F5]">Popular tools</h2>
              <span className="text-xs text-[#64748B]">Curated in the tool registry</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
              {popularTools.slice(12, 24).map((tool) => (
                <a
                  key={tool.id}
                  href={`/tools/${tool.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectTool(tool);
                    }
                  }}
                  className="group flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-gradient-to-b from-[#151821] to-[#0F1117] px-3.5 py-3 hover:border-[#FF0033]/45 hover:-translate-y-0.5 transition-all duration-150 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] min-w-0"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1A1E28] text-[#CBD5E1] group-hover:text-[#FF0033] group-hover:border-[#FF0033]/30 transition-colors">
                      <ToolIcon icon={resolveToolIcon(tool)} className="h-3.5 w-3.5" />
                    </span>
                    <div className="min-w-0">
                      <span className="block text-xs font-semibold text-[#F5F5F5] group-hover:text-white truncate">
                        {tool.name}
                      </span>
                      <span className="block text-[11px] text-[#64748B] truncate">
                        {tool.category}
                      </span>
                    </div>
                  </div>
                  <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#64748B] group-hover:text-[#FF0033] transition-colors" />
                </a>
              ))}
            </div>
          </section>
        </>
      )}

      {showOverviewSections && (
        <section aria-labelledby="common-tasks-heading" className="space-y-3">
          <h2 id="common-tasks-heading" className="font-display text-sm font-semibold text-[#F5F5F5]">Common tasks</h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {[
              { label: 'Format JSON', match: /json formatter/i },
              { label: 'Compress an image', match: /image compressor|compress image/i },
              { label: 'Generate a password', match: /password generator/i },
              { label: 'Convert units', match: /unit converter/i },
              { label: 'Calculate GST', match: /gst.*calculator|tax split calculator/i },
              { label: 'Count words', match: /word counter/i },
              { label: 'Create a QR code', match: /qr code generator/i },
              { label: 'Calculate percentage', match: /percentage calculator/i },
            ].map((task) => {
              const tool = PUBLISHED_TOOLS.find((item) => task.match.test(item.name));
              if (!tool) return null;
              return (
                <a
                  key={task.label}
                  href={`/tools/${tool.slug}`}
                  onClick={(e) => {
                    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                      e.preventDefault();
                      onSelectTool(tool);
                    }
                  }}
                  className="flex items-center justify-between gap-2 rounded-lg border border-[#292929] bg-[#141414] px-3 py-3 text-xs font-medium text-[#E6E9EF] transition-colors hover:border-[#FF0033]/50"
                >
                  <span>{task.label}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-[#FF0033]" />
                </a>
              );
            })}
          </div>
        </section>
      )}

      {showOverviewSections && (
        <section aria-labelledby="tool-families-heading" className="space-y-3.5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
            <div className="space-y-1">
              <h2 id="tool-families-heading" className="font-display text-sm font-semibold text-[#F8FAFC]">
                Browse by Tool Family
              </h2>
              <p className="text-xs text-[#94A3B8]">
                Grouped by utility type and underlying engine — distinct from purpose-based browsing.
              </p>
            </div>
            <span className="font-mono text-xs text-[#64748B]">{CATEGORY_DIRECTORY.length} families</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
                className="group rounded-xl border border-white/[0.08] bg-[#0D0F14] hover:bg-[#131720] hover:border-[#FF0033]/40 p-4 transition-all duration-150 flex items-start justify-between gap-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.03)]"
              >
                <div className="flex items-start gap-3 min-w-0">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#161A23] text-[#CBD5E1] group-hover:text-[#FF0033] group-hover:border-[#FF0033]/35 transition-colors">
                    <ToolFamilyIcon category={cat.id} className="h-4 w-4" />
                  </span>
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-display text-sm font-semibold text-[#F8FAFC] truncate">
                        {cat.name}
                      </span>
                      <span className="rounded bg-[#191D26] px-1.5 py-0.5 font-mono text-[11px] tabular-nums text-[#FF0033] shrink-0">
                        {categoryCounts[cat.id] ?? 0}
                      </span>
                    </div>
                    <p className="text-xs text-[#94A3B8] line-clamp-2 leading-relaxed">
                      {TOOL_FAMILY_DESCRIPTIONS[cat.id]}
                    </p>
                  </div>
                </div>
                <ArrowUpRight className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#FF0033] transition-colors mt-0.5" />
              </a>
            ))}
          </div>
        </section>
      )}

      {/* Subcategory / Sector Filter Bar when a category is selected */}
      {subcategories.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => onSelectSubcategory('All')}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                selectedSubcategory === 'All'
                  ? 'border-[#E11D48]/50 bg-[#E11D48]/10 text-[#F8FAFC]'
                  : 'border-white/[0.08] bg-[#0F1117] text-[#94A3B8] hover:text-white'
              }`}
            >
              All {selectedCategory}
            </button>
            {subcategories.slice(0, 6).map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => onSelectSubcategory(sub)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 ${
                  selectedSubcategory === sub
                    ? 'border-[#E11D48]/50 bg-[#E11D48]/10 text-[#F8FAFC]'
                    : 'border-white/[0.08] bg-[#0F1117] text-[#94A3B8] hover:text-white'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
          {subcategories.length > 6 && (
            <select
              aria-label="Filter by topic"
              value={selectedSubcategory}
              onChange={(e) => onSelectSubcategory(e.target.value)}
              className="shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium border border-white/[0.12] bg-[#141821] text-[#F8FAFC] focus:border-[#E11D48] focus:outline-none"
            >
              <option value="All">All Topics ({subcategories.length})</option>
              {subcategories.map((sub) => (
                <option key={sub} value={sub}>
                  {sub}
                </option>
              ))}
            </select>
          )}
        </div>
      )}

      {/* Filterable & Sortable Directory Grid */}
      <section aria-labelledby="directory-heading" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#292929]">
          <div className="flex items-baseline gap-2.5">
            <h2 id="directory-heading" className="font-display text-base font-semibold text-[#F5F5F5]">
              {searchQuery.trim()
                ? `Search results for "${searchQuery.trim()}"`
                : selectedCategory === 'All'
                ? 'All utilities'
                : selectedSubcategory === 'All'
                ? selectedCategory
                : selectedSubcategory}
            </h2>
            <span className="font-mono text-xs tabular-nums text-[#A3A3A3]">
              {filteredTools.length} {filteredTools.length === 1 ? 'tool' : 'tools'}
            </span>
          </div>

          <div
            role="tablist"
            aria-label="Filter and sort tools"
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#141414] border border-[#292929] self-start sm:self-auto"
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
                    active ? 'bg-[#222936] text-[#F5F5F5]' : 'text-[#A3A3A3] hover:text-[#E6E9EF]'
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
              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-[#292929]">
                <span className="font-mono text-xs tabular-nums text-[#A3A3A3]">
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
                    className="inline-flex items-center gap-1 rounded-lg border border-[#292929] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:text-white disabled:opacity-40"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <span className="font-mono text-xs tabular-nums text-[#A3A3A3] px-2">
                    Page {safePage} / {totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={safePage >= totalPages}
                    onClick={() => {
                      setPage((p) => Math.min(totalPages, p + 1));
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-[#292929] bg-[#141414] px-3 py-1.5 text-xs font-medium text-[#F5F5F5] hover:text-white disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-[#141414] border border-[#292929] px-6 py-12 text-center space-y-3">
            <p className="text-sm font-medium text-[#E6E9EF]">
              {sortMode === 'recent'
                ? 'No recently used tools yet.'
                : 'No utilities matched your current filter.'}
            </p>
            <p className="text-xs text-[#A3A3A3]">
              {sortMode === 'recent'
                ? 'Open any utility and it will appear here for quick access.'
                : 'Try clearing your search query or switching back to All tools.'}
            </p>
            <button
              type="button"
              onClick={onResetFilters}
              className="mt-1 inline-flex items-center justify-center rounded-lg bg-[#1B1B20] border border-[#292929] px-4 py-2 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors"
            >
              Show all utilities
            </button>
          </div>
        )}
      </section>

      {selectedCategory === 'All' && !selectedBrowseCategory && (
        <HubFaqSection totalTools={totalCount} />
      )}
    </div>
  );
}
