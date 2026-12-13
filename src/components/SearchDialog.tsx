import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { ToolIcon } from '@/src/components/ToolIcon';
import type { ToolDefinition } from '@/src/types/tool';
import { resolveToolIcon } from '@/src/utils/resolveToolIcon';
import { searchPublishedTools } from '@/src/utils/searchEngine';

interface SearchDialogProps {
  open: boolean;
  onClose: () => void;
  allPublishedTools: ToolDefinition[];
  onSelectTool: (tool: ToolDefinition) => void;
  onViewAllResults?: (query: string) => void;
}

export const SearchDialog: React.FC<SearchDialogProps> = ({
  open,
  onClose,
  allPublishedTools,
  onSelectTool,
  onViewAllResults,
}) => {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  const results = useMemo(() => {
    const trimmed = query.trim();
    if (!trimmed) return [];
    return searchPublishedTools(allPublishedTools, trimmed).slice(0, 12);
  }, [allPublishedTools, query]);

  useEffect(() => {
    if (open) {
      previousFocusRef.current = document.activeElement as HTMLElement | null;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
      return () => {
        window.clearTimeout(timer);
        document.body.style.overflow = prevOverflow;
        previousFocusRef.current?.focus?.();
      };
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  if (!open) return null;

  const handleSelect = (tool: ToolDefinition) => {
    onSelectTool(tool);
    setQuery('');
    onClose();
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length > 0 ? (prev + 1) % results.length : 0));
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) =>
        results.length > 0 ? (prev - 1 + results.length) % results.length : 0,
      );
      return;
    }
    if (e.key === 'Enter') {
      e.preventDefault();
      if (results.length > 0 && results[activeIndex]) {
        handleSelect(results[activeIndex]);
      } else if (query.trim() && onViewAllResults) {
        onViewAllResults(query.trim());
        onClose();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 backdrop-blur-sm p-4 sm:pt-20 pt-[max(1rem,env(safe-area-inset-top))]"
      role="dialog"
      aria-modal="true"
      aria-label="Search tools"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-2xl rounded-2xl border border-[#292929] bg-[#141414] shadow-2xl overflow-hidden">
        {/* Search Input Row */}
        <div className="flex items-center gap-3 border-b border-[#292929] px-4 py-3.5">
          <Search className="h-4 w-4 text-[#FF0033] shrink-0" aria-hidden="true" />
          <input
            ref={inputRef}
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={`Search ${allPublishedTools.length.toLocaleString()} tools by name, category, or task…`}
            aria-label="Search tools"
            aria-autocomplete="list"
            aria-controls="search-dialog-results"
            className="flex-1 bg-transparent text-sm text-[#F5F5F5] placeholder-[#64748B] focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => {
                setQuery('');
                inputRef.current?.focus();
              }}
              aria-label="Clear search"
              className="rounded-md p-1 text-[#A3A3A3] hover:text-[#F5F5F5] hover:bg-[#1E1E1E] transition-colors"
            >
              <X className="h-4 w-4" />
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded-md border border-[#292929] bg-[#090B0E] px-2 py-1 text-[11px] font-mono text-[#A3A3A3] hover:text-[#F5F5F5] transition-colors"
          >
            ESC
          </button>
        </div>

        {/* Results */}
        <div
          id="search-dialog-results"
          role="listbox"
          aria-label="Search suggestions"
          className="max-h-[60vh] overflow-y-auto divide-y divide-[#1E1E1E]"
        >
          {!query.trim() ? (
            <div className="px-4 py-8 text-center text-xs text-[#A3A3A3]">
              Type to search {allPublishedTools.length.toLocaleString()} client-side utilities. Use{' '}
              <span className="font-mono text-[#F5F5F5]">↑</span>{' '}
              <span className="font-mono text-[#F5F5F5]">↓</span> to navigate and{' '}
              <span className="font-mono text-[#F5F5F5]">Enter</span> to open.
            </div>
          ) : results.length === 0 ? (
            <div className="px-4 py-8 text-center text-xs text-[#A3A3A3]">
              No tools matched <span className="text-[#F5F5F5] font-medium">“{query}”</span>. Try a
              different keyword or browse categories.
            </div>
          ) : (
            results.map((tool, index) => {
              const isActive = index === activeIndex;
              return (
                <button
                  key={tool.id}
                  type="button"
                  role="option"
                  aria-selected={isActive}
                  onMouseEnter={() => setActiveIndex(index)}
                  onClick={() => handleSelect(tool)}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-left transition-colors ${
                    isActive ? 'bg-[#FF0033]/10 text-[#F5F5F5]' : 'hover:bg-[#1A1A1A] text-[#F5F5F5]'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-[#1A1E28] text-[#CBD5E1]">
                      <ToolIcon icon={resolveToolIcon(tool)} className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-medium truncate">{tool.name}</div>
                      <div className="text-[11px] text-[#A3A3A3] truncate">
                        {tool.category} · {tool.subcategory}
                      </div>
                    </div>
                  </div>
                  <ArrowRight
                    className={`h-4 w-4 shrink-0 ${
                      isActive ? 'text-[#FF0033]' : 'text-[#64748B]'
                    }`}
                  />
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
