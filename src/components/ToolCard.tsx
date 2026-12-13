import React, { useEffect, useState } from 'react';
import { ArrowUpRight, Star } from 'lucide-react';
import { ToolIcon } from '@/src/components/ToolIcon';
import { resolveToolIcon } from '@/src/utils/resolveToolIcon';
import { isFavoriteToolId, toggleFavoriteToolId } from '@/src/utils/favorites';
import type { ToolDefinition } from '@/src/types/tool';

export type ToolCardVariant = 'default' | 'featured' | 'favorite' | 'quick-action';

interface ToolCardProps {
  tool: ToolDefinition;
  onSelect: (tool: ToolDefinition) => void;
  variant?: ToolCardVariant;
}

const VARIANT_CLASSES: Record<ToolCardVariant, string> = {
  default:
    'bg-gradient-to-b from-[#151821] via-[#11141B] to-[#0B0D12] border-white/[0.1] hover:border-[#FF0033]/45 shadow-[0_10px_26px_-14px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_30px_-14px_rgba(225,29,72,0.2),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-0.5 active:translate-y-0 p-5',
  featured:
    'bg-gradient-to-br from-[#171A23] via-[#11131A] to-[#0B0D12] border-white/[0.14] hover:border-[#E11D48]/55 shadow-[0_14px_32px_-14px_rgba(0,0,0,0.9),0_0_0_1px_rgba(255,255,255,0.03),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-0.5 active:translate-y-0 p-5',
  favorite:
    'bg-gradient-to-b from-[#171922] to-[#0E1015] border-amber-400/25 hover:border-[#FF0033]/50 shadow-[0_12px_28px_-12px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.07)] hover:-translate-y-0.5 active:translate-y-0 p-4',
  'quick-action':
    'bg-gradient-to-b from-[#161922] via-[#111319] to-[#0C0E13] border-white/[0.11] hover:border-[#FF0033]/45 shadow-[0_12px_28px_-14px_rgba(0,0,0,0.9),0_8px_20px_-14px_rgba(225,29,72,0.22),inset_0_1px_0_rgba(255,255,255,0.07)] hover:-translate-y-0.5 active:translate-y-0 p-4',
};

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

  const isQuickAction = variant === 'quick-action';

  return (
    <div
      className={`group relative flex flex-col justify-between text-left rounded-xl border transition-all duration-150 w-full ${VARIANT_CLASSES[variant]}`}
    >
      <div className="w-full space-y-3">
        <div className="flex items-start justify-between gap-3">
          <div
            className={`flex shrink-0 items-center justify-center rounded-xl border transition-colors ${
              isQuickAction || variant === 'featured'
                ? 'h-11 w-11 bg-gradient-to-b from-[#23161B] to-[#141418] border-[#FF0033]/30 text-[#FF0033] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_4px_12px_-4px_rgba(225,29,72,0.35)]'
                : 'h-10 w-10 bg-gradient-to-b from-[#1E222D] to-[#13161E] border-white/[0.1] text-[#E2E8F0] group-hover:text-[#FF0033] group-hover:border-[#FF0033]/35 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]'
            }`}
          >
            <ToolIcon icon={resolveToolIcon(tool)} className={isQuickAction || variant === 'featured' ? 'h-5 w-5' : 'h-[18px] w-[18px]'} />
          </div>

          <div className="relative z-10 flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleToggleStar}
              aria-pressed={starred}
              aria-label={starred ? `Remove ${tool.name} from favorites` : `Add ${tool.name} to favorites`}
              title={starred ? 'Remove from Favorites' : 'Star for Daily Use'}
              className={`rounded-lg p-1.5 transition-colors ${
                starred
                  ? 'text-amber-400 bg-amber-400/10 hover:text-amber-300 hover:bg-amber-400/15'
                  : 'text-[#64748B] hover:text-[#F8FAFC] hover:bg-white/[0.06]'
              }`}
            >
              <Star className={`h-3.5 w-3.5 ${starred ? 'fill-amber-400' : ''}`} />
            </button>
            <ArrowUpRight
              aria-hidden="true"
              className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#FF0033] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#F5F5F5] group-hover:text-white leading-snug">
            <a
              href={`/tools/${tool.slug}`}
              onClick={(e) => {
                if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
                  e.preventDefault();
                  onSelect(tool);
                }
              }}
              className="after:absolute after:inset-0 after:rounded-xl focus:outline-none"
            >
              {tool.name}
            </a>
          </h3>
          <p className="text-[13px] leading-relaxed text-[#A3A3A3] line-clamp-2">
            {tool.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-3.5 pt-2.5 border-t border-white/[0.07] w-full flex items-center gap-2 text-xs text-[#A3A3A3] truncate">
        <span className="text-[#CBD5E1] font-medium truncate">{tool.category}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate text-[#64748B]">{tool.subcategory}</span>
      </div>
    </div>
  );
}
