import { ArrowUpRight } from 'lucide-react';
import { ToolIcon } from '@/src/components/ToolIcon';
import type { ToolDefinition } from '@/src/types/tool';

interface ToolCardProps {
  tool: ToolDefinition;
  onSelect: (tool: ToolDefinition) => void;
  variant?: 'default' | 'featured';
}

export function ToolCard({ tool, onSelect, variant = 'default' }: ToolCardProps) {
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
          ? 'bg-[#151A22] border-white/[0.11] hover:border-[#38BDF8]/50 hover:bg-[#181E28]'
          : 'bg-[#14181F] border-white/[0.08] hover:border-white/[0.2] hover:bg-[#171C24]'
      }`}
    >
      <div className="w-full space-y-3.5">
        <div className="flex items-start justify-between gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-[#1A2029] border border-white/[0.08] text-[#CBD5E1] group-hover:text-[#38BDF8] group-hover:border-[#38BDF8]/30 transition-colors">
            <ToolIcon icon={tool.icon} className="h-4 w-4" />
          </div>
          <ArrowUpRight className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#E6E9EF] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
        </div>

        <div className="space-y-1.5">
          <h3 className="font-display text-[15px] font-semibold tracking-tight text-[#F8FAFC] group-hover:text-white">
            {tool.name}
          </h3>
          <p className="text-[13px] leading-relaxed text-[#94A3B8] line-clamp-2">
            {tool.shortDescription}
          </p>
        </div>
      </div>

      <div className="mt-4 pt-3 border-t border-white/[0.06] w-full flex items-center gap-2 text-xs text-[#7B8598] truncate">
        <span className="text-[#AEB8C8] font-medium">{tool.category}</span>
        <span aria-hidden="true">·</span>
        <span className="truncate">{tool.subcategory}</span>
      </div>
    </a>
  );
}
