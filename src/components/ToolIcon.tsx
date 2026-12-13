import {
  ArrowLeftRight,
  AudioWaveform,
  Banknote,
  BookOpen,
  Bot,
  Braces,
  Briefcase,
  Building2,
  Calculator,
  CalendarDays,
  ChartNoAxesCombined,
  CheckSquare,
  Clock,
  Cloud,
  Code2,
  Coins,
  Contact,
  Crop,
  Database,
  DollarSign,
  FileCheck,
  FileText,
  Film,
  Fingerprint,
  Gauge,
  GraduationCap,
  HeartPulse,
  Image as ImageIcon,
  KeyRound,
  Landmark,
  Layers,
  Lock,
  Maximize2,
  Megaphone,
  Minimize2,
  Music,
  Network,
  Package,
  Palette,
  Percent,
  QrCode,
  Receipt,
  RefreshCw,
  Repeat,
  Ruler,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sigma,
  SlidersHorizontal,
  Sparkles,
  Terminal,
  Thermometer,
  Timer,
  Triangle,
  Truck,
  Type,
  Users,
  Video,
  Wallet,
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
    case 'timer':
      return <Timer className={className} strokeWidth={1.75} />;
    case 'repeat':
      return <Repeat className={className} strokeWidth={1.75} />;
    case 'layers':
      return <Layers className={className} strokeWidth={1.75} />;
    case 'image':
      return <ImageIcon className={className} strokeWidth={1.75} />;
    case 'dollar':
      return <DollarSign className={className} strokeWidth={1.75} />;
    case 'wallet':
      return <Wallet className={className} strokeWidth={1.75} />;
    case 'banknote':
      return <Banknote className={className} strokeWidth={1.75} />;
    case 'coins':
      return <Coins className={className} strokeWidth={1.75} />;
    case 'landmark':
      return <Landmark className={className} strokeWidth={1.75} />;
    case 'receipt':
      return <Receipt className={className} strokeWidth={1.75} />;
    case 'percent':
      return <Percent className={className} strokeWidth={1.75} />;
    case 'fileText':
      return <FileText className={className} strokeWidth={1.75} />;
    case 'fileCheck':
      return <FileCheck className={className} strokeWidth={1.75} />;
    case 'triangle':
      return <Triangle className={className} strokeWidth={1.75} />;
    case 'ruler':
      return <Ruler className={className} strokeWidth={1.75} />;
    case 'sigma':
      return <Sigma className={className} strokeWidth={1.75} />;
    case 'chart':
      return <ChartNoAxesCombined className={className} strokeWidth={1.75} />;
    case 'database':
      return <Database className={className} strokeWidth={1.75} />;
    case 'terminal':
      return <Terminal className={className} strokeWidth={1.75} />;
    case 'network':
      return <Network className={className} strokeWidth={1.75} />;
    case 'cloud':
      return <Cloud className={className} strokeWidth={1.75} />;
    case 'bot':
      return <Bot className={className} strokeWidth={1.75} />;
    case 'crop':
      return <Crop className={className} strokeWidth={1.75} />;
    case 'music':
      return <Music className={className} strokeWidth={1.75} />;
    case 'audioWaveform':
      return <AudioWaveform className={className} strokeWidth={1.75} />;
    case 'video':
      return <Video className={className} strokeWidth={1.75} />;
    case 'film':
      return <Film className={className} strokeWidth={1.75} />;
    case 'lock':
      return <Lock className={className} strokeWidth={1.75} />;
    case 'fingerprint':
      return <Fingerprint className={className} strokeWidth={1.75} />;
    case 'calendar':
      return <CalendarDays className={className} strokeWidth={1.75} />;
    case 'clock':
      return <Clock className={className} strokeWidth={1.75} />;
    case 'checklist':
      return <CheckSquare className={className} strokeWidth={1.75} />;
    case 'users':
      return <Users className={className} strokeWidth={1.75} />;
    case 'contact':
      return <Contact className={className} strokeWidth={1.75} />;
    case 'shopping':
      return <ShoppingBag className={className} strokeWidth={1.75} />;
    case 'package':
      return <Package className={className} strokeWidth={1.75} />;
    case 'truck':
      return <Truck className={className} strokeWidth={1.75} />;
    case 'building':
      return <Building2 className={className} strokeWidth={1.75} />;
    case 'heart':
      return <HeartPulse className={className} strokeWidth={1.75} />;
    case 'graduation':
      return <GraduationCap className={className} strokeWidth={1.75} />;
    case 'book':
      return <BookOpen className={className} strokeWidth={1.75} />;
    case 'scale':
      return <Scale className={className} strokeWidth={1.75} />;
    case 'qr':
      return <QrCode className={className} strokeWidth={1.75} />;
    case 'thermometer':
      return <Thermometer className={className} strokeWidth={1.75} />;
    case 'gauge':
      return <Gauge className={className} strokeWidth={1.75} />;
    case 'megaphone':
      return <Megaphone className={className} strokeWidth={1.75} />;
    case 'sparkles':
      return <Sparkles className={className} strokeWidth={1.75} />;
  }
}
