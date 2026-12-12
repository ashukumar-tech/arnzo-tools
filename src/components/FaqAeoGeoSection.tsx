import { useMemo } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PROCESSING_MODE_LABELS } from '@/src/data/brand';
import type { ToolDefinition } from '@/src/types/tool';
import { hydrateToolDetails } from '@/src/utils/toolContent';

interface ToolSeoSectionsProps {
  tool: ToolDefinition;
  relatedTools: ToolDefinition[];
  onSelectTool: (tool: ToolDefinition) => void;
  onNavigatePrivacy?: () => void;
}

export function ToolSeoSections({
  tool,
  relatedTools,
  onSelectTool,
  onNavigatePrivacy,
}: ToolSeoSectionsProps) {
  const details = useMemo(() => hydrateToolDetails(tool), [tool]);

  return (
    <div className="space-y-8 pt-8 border-t border-white/[0.08]">
      {/* AEO Quick Answer & GEO Summary */}
      <section aria-labelledby="aeo-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-2.5">
          <h2 id="aeo-heading" className="font-display text-sm font-semibold text-[#F8FAFC]">
            Quick Answer: What does {tool.name} do?
          </h2>
          <p className="text-sm leading-relaxed text-[#CBD5E1]">
            {details.aeoQuickAnswer}
          </p>
        </div>

        <div className="lg:col-span-6 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-2.5">
          <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
            Browser Execution &amp; Privacy Architecture
          </h2>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            {details.geoSummary}
          </p>
          <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs text-[#7B8598]">
            <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
              <span>{tool.category}</span>
              <span aria-hidden="true">·</span>
              <span>{PROCESSING_MODE_LABELS[tool.processingMode]}</span>
            </div>
            <a
              href="/privacy/"
              onClick={(e) => {
                if (onNavigatePrivacy && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onNavigatePrivacy();
                }
              }}
              className="text-[#94A3B8] hover:text-[#38BDF8] transition-colors"
            >
              Privacy audit
            </a>
          </div>
          {details.siblingProduct && (
            <div className="pt-2 border-t border-white/[0.06] flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="text-[#8A94A6]">{details.siblingProduct.description}</span>
              <a
                href={details.siblingProduct.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-medium text-[#38BDF8] hover:underline whitespace-nowrap"
              >
                <span>{details.siblingProduct.name}</span>
                <ArrowUpRight className="h-3 w-3" />
              </a>
            </div>
          )}
        </div>
      </section>

      {/* How-To Steps & Technical Guide */}
      <section aria-labelledby="howto-heading" className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-3.5">
          <h2 id="howto-heading" className="font-display text-sm font-semibold text-[#F8FAFC]">
            How to use {tool.name}
          </h2>
          <ol className="space-y-3 text-sm text-[#CBD5E1]">
            {details.howToSteps.map((step, idx) => (
              <li key={step} className="flex items-start gap-3">
                <span className="font-mono text-xs font-semibold tabular-nums text-[#38BDF8] pt-0.5 shrink-0">
                  0{idx + 1}.
                </span>
                <span className="leading-relaxed text-[#CBD5E1]">{step}</span>
              </li>
            ))}
          </ol>
        </div>

        <div className="lg:col-span-7 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-3.5">
          <h2 className="font-display text-sm font-semibold text-[#F8FAFC]">
            Technical Guide &amp; Limitations
          </h2>
          <p className="text-sm leading-relaxed text-[#94A3B8]">
            {details.technicalDetails}
          </p>
          <div className="pt-3 border-t border-white/[0.06] space-y-1.5">
            <h3 className="text-xs font-semibold text-[#CBD5E1]">Scope &amp; Accuracy Notes</h3>
            <ul className="space-y-1 text-xs text-[#8A94A6] list-disc pl-4">
              {details.limitations.map((lim) => (
                <li key={lim} className="leading-relaxed">
                  {lim}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Examples / Reference Table */}
      <section aria-labelledby="examples-heading" className="space-y-3">
        <h2 id="examples-heading" className="font-display text-sm font-semibold text-[#F8FAFC]">
          {tool.name} Examples &amp; Reference Values
        </h2>
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-white/[0.08] text-xs text-[#8A94A6]">
                <th className="px-4 py-3 font-medium">Input / Scenario</th>
                <th className="px-4 py-3 font-medium">Output</th>
                <th className="px-4 py-3 font-medium hidden sm:table-cell">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06] text-xs sm:text-sm">
              {details.examples.map((ex) => (
                <tr key={`${ex.input}-${ex.output}`} className="hover:bg-[#171C24] transition-colors">
                  <td className="px-4 py-3 font-mono tabular-nums text-[#CBD5E1]">{ex.input}</td>
                  <td className="px-4 py-3 font-mono tabular-nums text-[#38BDF8]">{ex.output}</td>
                  <td className="px-4 py-3 text-[#94A3B8] hidden sm:table-cell">{ex.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Per-Page FAQ Accordion (semantic HTML5 <details> so all 5 answers remain in DOM for indexing) */}
      <section aria-labelledby="faq-heading" className="space-y-3">
        <h2 id="faq-heading" className="font-display text-base font-semibold text-[#F8FAFC]">
          Frequently Asked Questions about {tool.name}
        </h2>
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] divide-y divide-white/[0.06]">
          {details.faqs.map((faq, idx) => (
            <details key={faq.question} open={idx < 2} className="group">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-left hover:bg-[#171C24] transition-colors">
                <span className="text-sm font-medium text-[#E6E9EF]">{faq.question}</span>
                <ChevronDown className="h-4 w-4 shrink-0 text-[#8A94A6] transition-transform duration-150 group-open:rotate-180 group-open:text-[#38BDF8]" />
              </summary>
              <div className="px-5 pb-4 text-sm leading-relaxed text-[#94A3B8]">
                {faq.answer}
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Natural Related Topics (Unboxed clean typography, zero pill spam) */}
      <section aria-labelledby="topics-heading" className="space-y-2">
        <h2 id="topics-heading" className="font-display text-xs font-semibold text-[#CBD5E1]">
          Common Searches &amp; Related Topics
        </h2>
        <p className="text-xs leading-relaxed text-[#7B8598]">
          {details.relatedKeywords.join(' · ')}
        </p>
      </section>

      {/* Internal Links to Related Dedicated Tool Pages */}
      {relatedTools.length > 0 && (
        <section aria-labelledby="related-heading" className="space-y-3">
          <h2 id="related-heading" className="font-display text-sm font-semibold text-[#CBD5E1]">
            Related {tool.category} utilities
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {relatedTools.map((rel) => (
              <a
                key={rel.id}
                href={`/tools/${rel.slug}`}
                onClick={(e) => {
                  if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                    e.preventDefault();
                    onSelectTool(rel);
                  }
                }}
                className="rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3.5 hover:border-white/20 hover:bg-[#171C24] transition-colors block"
              >
                <div className="text-sm font-medium text-[#F8FAFC] truncate">{rel.name}</div>
                <div className="mt-1 text-xs text-[#8A94A6] truncate">{rel.shortDescription}</div>
              </a>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

export default ToolSeoSections;
