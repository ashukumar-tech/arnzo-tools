import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { ToolIcon } from '@/src/components/ToolIcon';
import { isFavoriteToolId, toggleFavoriteToolId } from '@/src/utils/favorites';
import type { ToolDefinition } from '@/src/types/tool';

interface ToolCardProps {
  tool: ToolDefinition;
  onSelect: (tool: ToolDefinition) => void;
  variant?: 'default' | 'featured';
}

export function ToolCard({ tool, onSelect, variant = 'default' }: ToolCardProps) {
  const [starred, setStarred] = useState<boolean>(() => isFavoriteToolId(tool.id));

  useEffect(() => {
    const sync = () => setStarred(isFavoriteToolId(tool.id));
    sync();
    window.addEventListener('arnzo-favorites-changed', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener('arnzo-favorites-changed', sync);
      window.removeEventListener('storage', sync);
    };
  }, [tool.id]);

  const handleToggleStar = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    const updated = toggleFavoriteToolId(tool.id);
    setStarred(updated.includes(tool.id));
  };

  return (
    <a
      href={`/tools/${tool.slug}`}
      onClick={(e) => {
        if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
          e.preventDefault();
          onSelect(tool);
        }
      }}
      className={`group flex flex-col justify-between text-left rounded-xl border transition-colors duration-150 p-5 w-full ${
        variant === 'featured'
          ? 'bg-[#0F1117] border-white/[0.12] hover:border-[#E11D48]/50 hover:bg-[#141821]'
          : 'bg-[#0F1117] border-white/[0.08] hover:border-white/[0.18] hover:bg-[#141821]'
      }`}
    >
      <div className="w-full space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1B1B20] border border-[#292929] text-[#F5F5F5] group-hover:text-[#FF0033] group-hover:border-[#FF0033]/30 transition-colors">
            <ToolIcon icon={tool.icon} className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleStar}
              aria-label={starred ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
              title={starred ? 'Remove from Favorites' : 'Star for Daily Use'}
              className={`rounded-md p-1 transition-colors ${
                starred ? 'text-amber-400 hover:text-amber-300' : 'text-[#64748B] hover:text-[#F8FAFC]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${starred ? 'fill-amber-400' : ''}`} />
            </button>
            <ArrowUpRight className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#E6E9EF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#F5F5F5] group-hover:text-white">
            {tool.name}
          </h3>
          <p className="text-[13px] leading-relaxed text-[#A3A3A3] line-clamp-2">
            {tool.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-[#292929] w-full flex items-center gap-2 text-xs text-[#A3A3A3] truncate">
        <span className="text-[#AEB8C8] font-medium">{tool.category}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{tool.subcategory}</span>
      </div>
    </a>
  );
}
