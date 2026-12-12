import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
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
  onSearchChange: (value: string) => void;
  sortMode: SortFilterMode;
  onSortModeChange: (mode: SortFilterMode) => void;
  onSelectTool: (tool: ToolDefinition) => void;
  onResetFilters: () => void;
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
  onSearchChange,
  sortMode,
  onSortModeChange,
  onSelectTool,
  onResetFilters,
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
    <div className="space-y-12">
      {/* Reference-led ARNZO desktop and mobile hero */}
      <section className="relative isolate overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101014] shadow-[0_18px_70px_rgba(0,0,0,0.35)]">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_82%_52%,rgba(255,0,51,0.18),transparent_34%),linear-gradient(115deg,transparent_55%,rgba(255,0,51,0.06))]" />
        <div className="grid items-center gap-6 px-5 py-6 sm:px-8 sm:py-8 lg:grid-cols-[minmax(0,1fr)_250px] lg:gap-8 lg:px-10 lg:py-9">
          <div className="space-y-5 text-center lg:text-left">
            <div className="flex flex-wrap items-center justify-center gap-2 lg:justify-start">
              <span className="rounded-full border border-amber-400/20 bg-amber-400/[0.08] px-3 py-1.5 text-[10px] font-semibold text-amber-300">⚡ 100% Browser Utilities</span>
              <span className="rounded-full border border-emerald-400/20 bg-emerald-400/[0.08] px-3 py-1.5 text-[10px] font-semibold text-emerald-300">♢ Privacy First</span>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[10px] font-semibold text-white/70">No Login</span>
            </div>
            <div className="space-y-3">
              <p className="text-[11px] font-semibold tracking-[0.2em] text-[#A3A3A3]">ARNZO TOOLS <span className="text-[#FF335C]">/ BY ARNZO</span></p>
              <h1 className="mx-auto max-w-3xl font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-4xl lg:mx-0 lg:text-[44px]">
                {activeCategoryMeta ? `${activeCategoryMeta.name} Utilities` : <> {totalCount.toLocaleString('en-IN')}+ Browser Utilities for Work, Business &amp; <span className="text-[#FF335C]">Development</span></>}
              </h1>
              <p className="mx-auto max-w-2xl text-sm leading-relaxed text-[#B3B3B8] lg:mx-0">
                {activeCategoryMeta ? activeCategoryMeta.description : 'A complete suite of free, fast and privacy-friendly tools for everyday engineering, conversion, tax, finance, media and productivity — by ARNZO.'}
              </p>
            </div>
            {!activeCategoryMeta && <label className="mx-auto flex max-w-3xl items-center gap-3 rounded-xl border border-[#FF334F] bg-[#08090C]/95 px-4 py-3 shadow-[0_0_24px_rgba(255,0,51,0.15)] focus-within:ring-2 focus-within:ring-[#FF0033]/30 lg:mx-0">
              <span className="text-xl text-white/70" aria-hidden="true">⌕</span>
              <input value={searchQuery} onChange={(event) => onSearchChange(event.target.value)} placeholder='Search tools, e.g. "image compressor", "GST calculator"...' aria-label="Search all utilities" className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-[#777]" />
              {searchQuery && <button type="button" onClick={() => onSearchChange('')} className="text-xs text-[#FF647F]">Clear</button>}
              <kbd className="hidden rounded-md bg-white/[0.08] px-2 py-1 font-mono text-[10px] text-[#A3A3A3] sm:block">Ctrl K</kbd>
            </label>}
          </div>
          <div className="relative mx-auto flex h-40 w-40 items-center justify-center lg:h-56 lg:w-56">
            <div className="absolute inset-3 rounded-[2rem] bg-[#FF0033]/20 blur-2xl" />
            <div className="relative flex h-36 w-36 items-center justify-center rounded-[2rem] border border-[#FF334F]/60 bg-gradient-to-br from-[#2B1118] via-[#14090D] to-[#08090C] shadow-[0_0_45px_rgba(255,0,51,0.25)] lg:h-48 lg:w-48">
              <div className="absolute inset-0 rounded-[2rem] bg-[linear-gradient(135deg,rgba(255,255,255,0.12),transparent_40%)]" />
              <span className="relative font-display text-8xl font-black italic leading-none text-[#FF173D] drop-shadow-[0_0_22px_rgba(255,0,51,0.7)] lg:text-[112px]">A</span>
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 gap-2 border-t border-white/[0.08] bg-black/20 p-3 sm:grid-cols-4 sm:p-4">
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3 text-center"><div className="text-xl font-bold text-white">{totalCount.toLocaleString('en-IN')}+</div><div className="text-[11px] text-[#A3A3A3]">Total Tools</div></div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3 text-center"><div className="text-xl font-bold text-white">{CATEGORY_DIRECTORY.length}</div><div className="text-[11px] text-[#A3A3A3]">Categories</div></div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3 text-center"><div className="text-xl font-bold text-white">{popularTools.length}+</div><div className="text-[11px] text-[#A3A3A3]">Popular Tools</div></div>
          <div className="rounded-xl border border-white/[0.08] bg-white/[0.035] p-3 text-center"><div className="text-xl font-bold text-[#FF335C]">PWA</div><div className="text-[11px] text-[#A3A3A3]">Install &amp; Use</div></div>
        </div>
      </section>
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
                className="text-[#CBD5E1] hover:text-[#FF0033] transition-colors"
              >
                {relCat}
              </a>
            ))}
          </div>
        )}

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
                  className="rounded-xl bg-[#111114] border border-white/[0.08] p-4 hover:border-[#FF0033]/40 hover:bg-[#1B1B20] transition-colors flex flex-col justify-between gap-2"
                >
                  <div className="space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-semibold text-[#F8FAFC] truncate">
                        {cat.name}
                      </span>
                      <span className="font-mono text-xs tabular-nums text-[#FF0033]">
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
                  className="group inline-flex items-center gap-2 rounded-lg bg-[#111114] border border-white/[0.08] px-3 py-2 text-xs font-medium text-[#E6E9EF] hover:border-[#FF0033]/50 hover:bg-[#181E28] transition-colors whitespace-nowrap shrink-0"
                >
                  <ToolIcon
                    icon={tool.icon}
                    className="h-3.5 w-3.5 text-[#8A94A6] group-hover:text-[#FF0033] transition-colors"
                  />
                  <span>{tool.name}</span>
                  <ArrowRight className="h-3 w-3 text-[#64748B] group-hover:text-[#CBD5E1] group-hover:translate-x-0.5 transition-transform" />
                </a>
              ))}
            </div>
          <section className="grid gap-4 xl:grid-cols-2">
            <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101014]">
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4"><span className="text-2xl text-[#FF2348]">◇</span><h2 className="font-display text-lg font-bold text-white">Core Rules</h2></div>
              <ul className="space-y-3 p-5 text-sm text-[#E5E5E8]">
                <li className="flex gap-3"><span className="text-[#FF2348]">✓</span>No Login / No Signup</li>
                <li className="flex gap-3"><span className="text-[#FF2348]">✓</span>Browser-first processing wherever supported</li>
                <li className="flex gap-3"><span className="text-[#FF2348]">✓</span>Tool inputs stay local for client-side utilities</li>
                <li className="flex gap-3"><span className="text-[#FF2348]">✓</span>Installable PWA experience</li>
                <li className="flex gap-3"><span className="text-[#FF2348]">✓</span>One consistent design across devices</li>
              </ul>
            </div>
            <div className="overflow-hidden rounded-2xl border border-white/[0.12] bg-[#101014]">
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4"><span className="text-2xl text-[#FF2348]">✉</span><h2 className="font-display text-lg font-bold text-white">Contact &amp; Business</h2></div>
              <div className="space-y-4 p-5">
                <p className="text-sm leading-relaxed text-[#B8B8BE]">Suggestions, feedback, tool requests, partnerships or promotions:</p>
                <a href="mailto:contact@arnzo.com" className="flex items-center justify-between gap-3 rounded-xl border border-[#FF334F] bg-[#FF0033]/[0.08] px-4 py-3 text-sm font-semibold text-white shadow-[0_0_22px_rgba(255,0,51,0.10)] hover:bg-[#FF0033]/[0.14]"><span className="truncate">✉ contact@arnzo.com</span><span aria-hidden="true">↗</span></a>
              </div>
            </div>
          </section>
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
                ? 'border-[#FF0033]/50 bg-[#FF0033]/10 text-[#F8FAFC]'
                : 'border-white/[0.08] bg-[#111114] text-[#94A3B8] hover:text-white'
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
                  ? 'border-[#FF0033]/50 bg-[#FF0033]/10 text-[#F8FAFC]'
                  : 'border-white/[0.08] bg-[#111114] text-[#94A3B8] hover:text-white'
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
            className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#111114] border border-white/[0.08] self-start sm:self-auto"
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
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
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
                    className="inline-flex items-center gap-1 rounded-lg border border-white/[0.1] bg-[#111114] px-3 py-1.5 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
                  >
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-xl bg-[#111114] border border-white/[0.08] px-6 py-12 text-center space-y-3">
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
