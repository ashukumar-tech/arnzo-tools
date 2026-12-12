import {
  ArrowLeftRight,
  Braces,
  Briefcase,
  Calculator,
  Code2,
  KeyRound,
  Maximize2,
  Minimize2,
  Palette,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Type,
} from 'lucide-react';
import type { ToolIconKey } from '@/src/types/tool';

interface ToolIconProps {
  icon: ToolIconKey;
  className?: string;
}

export function ToolIcon({ icon, className = 'w-4 h-4' }: ToolIconProps) {
  switch (icon) {
    case 'minimize':
      return <Minimize2 className={className} strokeWidth={1.75} />;
    case 'maximize':
      return <Maximize2 className={className} strokeWidth={1.75} />;
    case 'refresh':
      return <RefreshCw className={className} strokeWidth={1.75} />;
    case 'sliders':
      return <SlidersHorizontal className={className} strokeWidth={1.75} />;
    case 'braces':
      return <Braces className={className} strokeWidth={1.75} />;
    case 'type':
      return <Type className={className} strokeWidth={1.75} />;
    case 'key':
      return <KeyRound className={className} strokeWidth={1.75} />;
    case 'arrowLeftRight':
      return <ArrowLeftRight className={className} strokeWidth={1.75} />;
    case 'calculator':
      return <Calculator className={className} strokeWidth={1.75} />;
    case 'code':
      return <Code2 className={className} strokeWidth={1.75} />;
    case 'palette':
      return <Palette className={className} strokeWidth={1.75} />;
    case 'shield':
      return <ShieldCheck className={className} strokeWidth={1.75} />;
    case 'briefcase':
      return <Briefcase className={className} strokeWidth={1.75} />;
  }
}
