import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { Footer } from '@/src/components/Footer';
import { Header, type AppSection } from '@/src/components/Header';
import { HubView } from '@/src/components/HubView';
import { PwaBottomNav } from '@/src/components/PwaBottomNav';
import { SearchDialog } from '@/src/components/SearchDialog';
import { Sidebar } from '@/src/components/Sidebar';
import { ToolWorkspace } from '@/src/components/ToolWorkspace';
import {
  categoryToSlug,
  getToolByIdOrSlug,
  PUBLISHED_TOOLS,
  slugToCategory,
  TOOL_CATEGORIES,
} from '@/src/data/tools.config';
import {
  DISCOVERY_CATEGORY_DIRECTORY,
  getAvailableDiscoveryCategories,
  getDiscoveryCategoryBySlug,
  getDiscoveryCategoryCounts,
  getDiscoveryCategoryId,
} from '@/src/data/discoveryCategories';
import type {
  SortFilterMode,
  ToolCategory,
  ToolDefinition,
  ToolProcessingMode,
} from '@/src/types/tool';
import { searchPublishedTools } from '@/src/utils/searchEngine';
import {
  applyDocumentSeo,
  buildEditorialPageSeo,
  buildHubSeo,
  buildBrowseCategorySeo,
  buildToolSeo,
  type EditorialPageType,
} from '@/src/utils/seo';
import { clearRecentTools, getRecentToolIds, recordRecentToolId } from '@/src/utils/storage';
import { usePwa } from '@/src/utils/usePwa';

const LazyAboutPage = lazy(() =>
  import('@/src/components/AboutPage').then((m) => ({ default: m.AboutPage })),
);
const LazyEcosystemPage = lazy(() =>
  import('@/src/components/EcosystemPage').then((m) => ({ default: m.EcosystemPage })),
);
const LazyPrivacyPage = lazy(() =>
  import('@/src/components/PrivacyPage').then((m) => ({ default: m.PrivacyPage })),
);
const LazyContactPage = lazy(() =>
  import('@/src/components/ContactPage').then((m) => ({ default: m.ContactPage })),
);

interface ParsedLocation {
  page: 'hub' | EditorialPageType;
  toolId: string | null;
  category: ToolCategory | 'All';
  browseCategory: string | null;
}

function parseBrowserLocation(): ParsedLocation {
  try {
    const { pathname, hash } = window.location;
    const cleanPath = pathname.replace(/\/+$/, '') || '/';

    if (cleanPath === '/about') return { page: 'about', toolId: null, category: 'All', browseCategory: null };
    if (cleanPath === '/ecosystem') return { page: 'ecosystem', toolId: null, category: 'All', browseCategory: null };
    if (cleanPath === '/privacy') return { page: 'privacy', toolId: null, category: 'All', browseCategory: null };
    if (cleanPath === '/contact') return { page: 'contact', toolId: null, category: 'All', browseCategory: null };

    if (pathname.startsWith('/browse/')) {
      const slug = decodeURIComponent(pathname.slice('/browse/'.length).replace(/\/+$/, ''));
      const browseCategory = getDiscoveryCategoryBySlug(slug);
      if (browseCategory) {
        return { page: 'hub', toolId: null, category: 'All', browseCategory: browseCategory.id };
      }
    }

    if (pathname.startsWith('/tools/')) {
      const slug = decodeURIComponent(pathname.slice('/tools/'.length).replace(/\/+$/, ''));
      const found = getToolByIdOrSlug(slug);
      if (found) return { page: 'hub', toolId: found.id, category: found.category, browseCategory: null };
    }

    if (pathname.startsWith('/category/')) {
      const slug = decodeURIComponent(pathname.slice('/category/'.length).replace(/\/+$/, ''));
      const cat = slugToCategory(slug);
      if (cat) return { page: 'hub', toolId: null, category: cat, browseCategory: null };
    }

    if (hash.startsWith('#tool=')) {
      const slug = decodeURIComponent(hash.slice('#tool='.length));
      const found = getToolByIdOrSlug(slug);
      if (found) return { page: 'hub', toolId: found.id, category: found.category, browseCategory: null };
    }
  } catch {
    // Ignore malformed URI paths
  }
  return { page: 'hub', toolId: null, category: 'All', browseCategory: null };
}

export default function App() {
  const initialLoc = useMemo(() => parseBrowserLocation(), []);

  const [activeEditorialPage, setActiveEditorialPage] = useState<'hub' | EditorialPageType>(
    initialLoc.page,
  );
  const [selectedCategory, setSelectedCategory] = useState<ToolCategory | 'All'>(initialLoc.category);
  const [selectedBrowseCategory, setSelectedBrowseCategory] = useState<string | null>(initialLoc.browseCategory);
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortMode, setSortMode] = useState<SortFilterMode>('all');
  const [activeToolId, setActiveToolId] = useState<string | null>(initialLoc.toolId);
  const [recentIds, setRecentIds] = useState<string[]>(() => getRecentToolIds());
  const [mobileMenuOpen, setMobileMenuOpen] = useState<boolean>(false);
  const { isStandalone, canInstall, promptInstall } = usePwa();

  const searchInputRef = useRef<HTMLInputElement>(null);

  useLayoutEffect(() => {
    window.dispatchEvent(new CustomEvent('arnzo-app-ready'));
  }, []);

  useEffect(() => {
    const syncFromUrl = () => {
      const next = parseBrowserLocation();
      setActiveEditorialPage(next.page);
      setActiveToolId(next.toolId);
      setSelectedBrowseCategory(next.browseCategory);
      if (next.page === 'hub' && !next.toolId) {
        setSelectedCategory(next.category);
        setSelectedSubcategory('All');
      }
    };
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  const browseCategoryCounts = useMemo(() => getDiscoveryCategoryCounts(PUBLISHED_TOOLS), []);
  const availableBrowseCategories = useMemo(
    () => getAvailableDiscoveryCategories(PUBLISHED_TOOLS),
    [],
  );

  const [searchDialogOpen, setSearchDialogOpen] = useState(false);

  const handleTriggerSearch = useCallback(() => {
    setSearchDialogOpen(true);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        handleTriggerSearch();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleTriggerSearch]);

  const activeTool = useMemo(
    () => (activeToolId ? PUBLISHED_TOOLS.find((t) => t.id === activeToolId) ?? null : null),
    [activeToolId],
  );

  // Dynamic SEO / AEO / GEO / JSON-LD updates on every route change (with lazy tool FAQ hydration)
  useEffect(() => {
    let cancelled = false;
    if (activeEditorialPage !== 'hub') {
      applyDocumentSeo(buildEditorialPageSeo(activeEditorialPage, PUBLISHED_TOOLS.length));
    } else if (activeTool) {
      applyDocumentSeo(buildToolSeo(activeTool));
      void import('@/src/utils/toolContent').then(({ hydrateToolDetails }) => {
        if (!cancelled) {
          applyDocumentSeo(buildToolSeo(activeTool, hydrateToolDetails(activeTool)));
        }
      });
    } else if (selectedBrowseCategory) {
      const browseMeta = DISCOVERY_CATEGORY_DIRECTORY.find((item) => item.id === selectedBrowseCategory);
      if (browseMeta) {
        applyDocumentSeo(buildBrowseCategorySeo(browseMeta, browseCategoryCounts[selectedBrowseCategory] ?? 0));
      }
    } else {
      applyDocumentSeo(
        buildHubSeo(
          PUBLISHED_TOOLS.length,
          selectedCategory === 'All' ? null : selectedCategory,
        ),
      );
    }
    return () => {
      cancelled = true;
    };
  }, [activeEditorialPage, activeTool, selectedCategory, selectedBrowseCategory, browseCategoryCounts]);

  const categoryCounts = useMemo(() => {
    const counts: Record<ToolCategory, number> = {
      'Business & Operations': 0,
      Image: 0,
      'Developer & Code': 0,
      Converters: 0,
      Calculators: 0,
      'Text & Writing': 0,
      'Color & CSS': 0,
      Security: 0,
      'Audio & Video': 0,
    };
    for (const tool of PUBLISHED_TOOLS) {
      counts[tool.category] = (counts[tool.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const processingCounts = useMemo(() => {
    const counts: Record<ToolProcessingMode, number> = {
      'client-side': 0,
      'client-side-network': 0,
      'server-side': 0,
      'third-party-api': 0,
      mixed: 0,
    };
    for (const tool of PUBLISHED_TOOLS) {
      counts[tool.processingMode] = (counts[tool.processingMode] ?? 0) + 1;
    }
    return counts;
  }, []);

  const subcategories = useMemo(() => {
    if (selectedCategory === 'All') return [];
    const set = new Set<string>();
    for (const tool of PUBLISHED_TOOLS) {
      if (tool.category === selectedCategory) {
        set.add(tool.subcategory);
      }
    }
    return [...set];
  }, [selectedCategory]);

  const featuredTools = useMemo(() => PUBLISHED_TOOLS.filter((t) => t.featured), []);
  const popularTools = useMemo(() => PUBLISHED_TOOLS.filter((t) => t.popular), []);

  const recentTools = useMemo(() => {
    const map = new Map(PUBLISHED_TOOLS.map((t) => [t.id, t]));
    return recentIds
      .map((id) => map.get(id))
      .filter((t): t is ToolDefinition => Boolean(t));
  }, [recentIds]);

  const relatedTools = useMemo(() => {
    if (!activeTool) return [];
    const sameSub = PUBLISHED_TOOLS.filter(
      (t) => t.id !== activeTool.id && t.subcategory === activeTool.subcategory,
    );
    const sameCat = PUBLISHED_TOOLS.filter(
      (t) =>
        t.id !== activeTool.id &&
        t.category === activeTool.category &&
        t.subcategory !== activeTool.subcategory,
    );
    return [...sameSub, ...sameCat].slice(0, 6);
  }, [activeTool]);

  const filteredTools = useMemo(() => {
    let base = PUBLISHED_TOOLS.filter((tool) => {
      if (selectedBrowseCategory && getDiscoveryCategoryId(tool) !== selectedBrowseCategory) return false;
      if (!selectedBrowseCategory && selectedCategory !== 'All' && tool.category !== selectedCategory) {
        return false;
      }
      if (
        selectedCategory !== 'All' &&
        selectedSubcategory !== 'All' &&
        tool.subcategory !== selectedSubcategory
      ) {
        return false;
      }
      return true;
    });

    if (searchQuery.trim()) {
      base = searchPublishedTools(base, searchQuery);
    }

    if (sortMode === 'popular') {
      base = base.filter((t) => t.popular);
    } else if (sortMode === 'recent') {
      const rank = new Map(recentIds.map((id, idx) => [id, idx]));
      base = base
        .filter((t) => rank.has(t.id))
        .sort((a, b) => (rank.get(a.id) ?? 999) - (rank.get(b.id) ?? 999));
    } else if (sortMode === 'az') {
      base = [...base].sort((a, b) => a.name.localeCompare(b.name));
    }

    return base;
  }, [selectedCategory, selectedBrowseCategory, selectedSubcategory, searchQuery, sortMode, recentIds]);

  const handleSelectTool = useCallback((tool: ToolDefinition) => {
    setActiveEditorialPage('hub');
    setActiveToolId(tool.id);
    setRecentIds(recordRecentToolId(tool.id));
    const targetPath = `/tools/${tool.slug}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ toolSlug: tool.slug }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateHome = useCallback(() => {
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    if (window.location.pathname !== '/' || window.location.hash) {
      window.history.pushState({}, '', '/');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNavigateAllTools = useCallback(() => {
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setSearchQuery('');
    setSortMode('all');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('directory-heading');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 50);
  }, []);

  const handleNavigateCategories = useCallback(() => {
    if (window.innerWidth < 1024) {
      setMobileMenuOpen(true);
      return;
    }
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('categories');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  }, []);

  const handlePwaNavigateCategories = useCallback(() => {
    setMobileMenuOpen(false);
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('categories');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      else window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 50);
  }, []);

  const handleNavigateRecent = useCallback(() => {
    setMobileMenuOpen(false);
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setSearchQuery('');
    setSortMode('recent');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('directory-heading');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  const handleNavigatePopular = useCallback(() => {
    setMobileMenuOpen(false);
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setSearchQuery('');
    setSortMode('popular');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('directory-heading');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  const handleNavigateSaved = useCallback(() => {
    setMobileMenuOpen(false);
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setSearchQuery('');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
    window.setTimeout(() => {
      const el = document.getElementById('starred-tools') ?? document.getElementById('directory-heading');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 50);
  }, []);

  const handleNavigatePage = useCallback((page: EditorialPageType) => {
    setActiveEditorialPage(page);
    setActiveToolId(null);
    const targetPath = `/${page}/`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ page }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectBrowseCategory = useCallback((categoryId: string) => {
    const category = DISCOVERY_CATEGORY_DIRECTORY.find((item) => item.id === categoryId);
    if (!category) return;
    setActiveEditorialPage('hub');
    setActiveToolId(null);
    setSelectedCategory('All');
    setSelectedBrowseCategory(category.id);
    setSelectedSubcategory('All');
    setSearchQuery('');
    setSortMode('all');
    const targetPath = '/browse/' + category.slug;
    if (window.location.pathname !== targetPath) window.history.pushState({ browseCategory: category.id }, '', targetPath);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSelectCategory = useCallback((category: ToolCategory | 'All') => {
    setActiveEditorialPage('hub');
    setSelectedCategory(category);
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setActiveToolId(null);
    const targetPath = category === 'All' ? '/' : `/category/${categoryToSlug(category)}`;
    if (window.location.pathname !== targetPath) {
      window.history.pushState({ category }, '', targetPath);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleSearchChange = useCallback(
    (value: string) => {
      setSearchQuery(value);
      if ((activeToolId || activeEditorialPage !== 'hub' || selectedBrowseCategory) && value.trim()) {
        setActiveEditorialPage('hub');
        setActiveToolId(null);
        setSelectedBrowseCategory(null);
        setSelectedCategory('All');
        window.history.pushState({}, '', '/');
      }
    },
    [activeToolId, activeEditorialPage, selectedBrowseCategory],
  );

  const handleResetFilters = useCallback(() => {
    setActiveEditorialPage('hub');
    setSelectedCategory('All');
    setSelectedBrowseCategory(null);
    setSelectedSubcategory('All');
    setSearchQuery('');
    setSortMode('all');
    if (window.location.pathname !== '/') {
      window.history.pushState({}, '', '/');
    }
  }, []);

  const handleClearRecent = useCallback(() => {
    setRecentIds(clearRecentTools());
  }, []);

  const activeSection: AppSection =
    activeEditorialPage !== 'hub'
      ? activeEditorialPage
      : activeTool
      ? 'tool'
      : selectedCategory !== 'All' || selectedBrowseCategory
      ? 'category'
      : 'hub';

  return (
    <div className="min-h-screen bg-[#090B0E] text-[#E6E9EF] flex">
      <Sidebar
        categories={TOOL_CATEGORIES}
        categoryCounts={categoryCounts}
        browseCategories={availableBrowseCategories}
        browseCategoryCounts={browseCategoryCounts}
        selectedBrowseCategory={selectedBrowseCategory}
        onSelectBrowseCategory={handleSelectBrowseCategory}
        allPublishedTools={PUBLISHED_TOOLS}
        totalCount={PUBLISHED_TOOLS.length}
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        searchInputRef={searchInputRef}
        recentTools={recentTools}
        activeToolId={activeToolId}
        activePage={activeSection}
        onSelectTool={handleSelectTool}
        onClearRecent={handleClearRecent}
        onNavigateHome={handleNavigateHome}
        onNavigatePage={handleNavigatePage}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          activeSection={activeSection}
          onNavigateHome={handleNavigateHome}
          onNavigateAllTools={handleNavigateAllTools}
          onNavigateCategories={handleNavigateCategories}
          onNavigatePage={handleNavigatePage}
          onOpenMobileMenu={() => setMobileMenuOpen(true)}
          onTriggerSearch={handleTriggerSearch}
        />

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-8 w-full max-w-[1200px]">
          {activeEditorialPage !== 'hub' ? (
            <Suspense
              fallback={
                <div className="min-h-[560px] rounded-xl bg-[#141414] border border-[#292929]" />
              }
            >
              {activeEditorialPage === 'about' ? (
                <LazyAboutPage
                  totalTools={PUBLISHED_TOOLS.length}
                  onNavigateHome={handleNavigateHome}
                  onNavigatePage={handleNavigatePage}
                />
              ) : activeEditorialPage === 'ecosystem' ? (
                <LazyEcosystemPage
                  onNavigateHome={handleNavigateHome}
                  onNavigatePage={handleNavigatePage}
                />
              ) : activeEditorialPage === 'privacy' ? (
                <LazyPrivacyPage
                  processingCounts={processingCounts}
                  totalTools={PUBLISHED_TOOLS.length}
                  onNavigatePage={handleNavigatePage}
                />
              ) : (
                <LazyContactPage onNavigatePage={handleNavigatePage} />
              )}
            </Suspense>
          ) : activeTool ? (
            <ToolWorkspace
              tool={activeTool}
              relatedTools={relatedTools}
              onSelectTool={handleSelectTool}
              onSelectCategory={handleSelectCategory}
              onNavigatePrivacy={() => handleNavigatePage('privacy')}
              onBackToHub={handleNavigateHome}
            />
          ) : (
            <HubView
              totalCount={PUBLISHED_TOOLS.length}
              categoryCounts={categoryCounts}
              browseCategories={availableBrowseCategories}
              browseCategoryCounts={browseCategoryCounts}
              selectedBrowseCategory={selectedBrowseCategory}
              onSelectBrowseCategory={handleSelectBrowseCategory}
              recentTools={recentTools}
              featuredTools={featuredTools}
              popularTools={popularTools}
              filteredTools={filteredTools}
              selectedCategory={selectedCategory}
              onSelectCategory={handleSelectCategory}
              selectedSubcategory={selectedSubcategory}
              onSelectSubcategory={setSelectedSubcategory}
              subcategories={subcategories}
              searchQuery={searchQuery}
              sortMode={sortMode}
              onSortModeChange={setSortMode}
              onSelectTool={handleSelectTool}
              onResetFilters={handleResetFilters}
              onTriggerSearch={handleTriggerSearch}
              isStandalone={isStandalone}
              canInstallPwa={canInstall}
              onInstallPwa={promptInstall}
              recentCount={recentIds.length}
            />
          )}
        </main>

        <Footer
          onNavigateHome={handleNavigateHome}
          onNavigateAllTools={handleNavigateAllTools}
          onNavigateCategories={handleNavigateCategories}
          onNavigatePage={handleNavigatePage}
        />

        {isStandalone && (
          <PwaBottomNav
            activeSection={activeSection}
            onNavigateHome={handleNavigateHome}
            onNavigateAllTools={handleNavigateAllTools}
            onTriggerSearch={handleTriggerSearch}
            onNavigateCategories={handlePwaNavigateCategories}
            onNavigateRecent={handleNavigateRecent}
            onNavigatePopular={handleNavigatePopular}
            onNavigateSaved={handleNavigateSaved}
            onNavigatePage={(page) => handleNavigatePage(page)}
          />
        )}
      </div>

      <SearchDialog
        open={searchDialogOpen}
        onClose={() => setSearchDialogOpen(false)}
        allPublishedTools={PUBLISHED_TOOLS}
        onSelectTool={handleSelectTool}
        onViewAllResults={(q) => {
          setActiveEditorialPage('hub');
          setActiveToolId(null);
          setSelectedCategory('All');
          setSelectedBrowseCategory(null);
          setSearchQuery(q);
        }}
      />
    </div>
  );
}
