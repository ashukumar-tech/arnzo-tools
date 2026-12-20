import { lazy, Suspense, type ReactNode } from 'react';
import { useRouteReady } from '@/src/utils/routeReady';
import { ArrowLeft } from 'lucide-react';
import { ErrorBoundary } from '@/src/components/ErrorBoundary';
import { ToolIcon } from '@/src/components/ToolIcon';
import { resolveToolIcon } from '@/src/utils/resolveToolIcon';
import { BRAND_INFO, PROCESSING_MODE_LABELS } from '@/src/data/brand';
import { categoryToSlug, ENGINE_COMPONENTS } from '@/src/data/tools.config';
import { FORMULA_SPECS } from '@/src/data/formulaSpecs';
import { FormulaCalculator } from '@/src/tools/FormulaCalculator';
import type { ToolCategory, ToolDefinition } from '@/src/types/tool';
import { getToolUsageNote } from '@/src/utils/toolHead';

const LazyToolSeoSections = lazy(() => import('@/src/components/FaqAeoGeoSection'));

interface ToolWorkspaceProps {
  tool: ToolDefinition;
  relatedTools: ToolDefinition[];
  onSelectTool: (tool: ToolDefinition) => void;
  onSelectCategory: (category: ToolCategory) => void;
  onNavigatePrivacy: () => void;
  onBackToHub: () => void;
}

function WorkspaceSkeleton() {
  return (
    <div className="min-h-[340px] rounded-xl bg-[#141414] border border-[#292929] p-6 space-y-4">
      <div className="h-5 w-48 rounded bg-[#1E2530]" />
      <div className="h-44 w-full rounded-lg bg-[#0E1116]" />
      <div className="h-10 w-36 rounded-lg bg-[#1E2530]" />
    </div>
  );
}

function BelowFoldSkeleton() {
  return (
    <div className="min-h-[680px] pt-8 border-t border-[#292929] space-y-4">
      <div className="h-4 w-56 rounded bg-[#1E2530]" />
      <div className="h-24 w-full rounded-xl bg-[#141414]" />
    </div>
  );
}

function EngineReadyGate({ children }: { children: ReactNode }) {
  useRouteReady();
  return <>{children}</>;
}

export function ToolWorkspace({
  tool,
  relatedTools,
  onSelectTool,
  onSelectCategory,
  onNavigatePrivacy,
  onBackToHub,
}: ToolWorkspaceProps) {
  const hasFormulaSpec = Boolean(FORMULA_SPECS[tool.presetKey || tool.id]);
  const LazyToolComponent = ENGINE_COMPONENTS[tool.engine];
  const usageNote = getToolUsageNote(tool);

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-3.5 pb-5 border-b border-[#292929]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-[#A3A3A3] truncate">
            <a
              href="/"
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onBackToHub();
                }
              }}
              className="hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
            >
              {BRAND_INFO.platformName}
            </a>
            <span aria-hidden="true">/</span>
            <a
              href={`/category/${categoryToSlug(tool.category)}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onSelectCategory(tool.category);
                }
              }}
              className="hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
            >
              {tool.category}
            </a>
            <span aria-hidden="true">/</span>
            <span className="text-[#F5F5F5] truncate">{tool.name}</span>
          </nav>

          <a
            href="/"
            onClick={(e) => {
              if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                e.preventDefault();
                onBackToHub();
              }
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#A3A3A3] hover:text-[#FF0033] transition-colors whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            All tools
          </a>
        </div>

        <div className="flex items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#141414] border border-white/[0.09] text-[#FF0033]">
            <ToolIcon icon={resolveToolIcon(tool)} className="h-5 w-5" />
          </div>
          <div className="space-y-1 min-w-0">
            <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
              <h1 className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#F5F5F5]">
                {tool.name}
              </h1>
              <span className="text-xs text-[#A3A3A3]">
                {tool.category} · {tool.subcategory} · {PROCESSING_MODE_LABELS[tool.processingMode]}
              </span>
            </div>
            <p className="text-sm text-[#A3A3A3] max-w-2xl leading-relaxed">
              {usageNote}
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Tool Above the Fold */}
      <ErrorBoundary onReset={onBackToHub}>
        <Suspense fallback={<WorkspaceSkeleton />}>
          <EngineReadyGate>
            {hasFormulaSpec ? <FormulaCalculator tool={tool} /> : <LazyToolComponent tool={tool} />}
          </EngineReadyGate>
        </Suspense>
      </ErrorBoundary>

      {/* Non-critical Below-the-Fold SEO, AEO, Limitations & FAQs lazy-loaded */}
      <Suspense fallback={<BelowFoldSkeleton />}>
        <LazyToolSeoSections
          tool={tool}
          relatedTools={relatedTools}
          onSelectTool={onSelectTool}
          onNavigatePrivacy={onNavigatePrivacy}
        />
      </Suspense>
    </div>
  );
}
