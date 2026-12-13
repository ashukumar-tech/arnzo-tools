import React from 'react';
import {
  Activity,
  Archive,
  ArrowLeftRight,
  BarChart3,
  Bot,
  Briefcase,
  Building2,
  Calculator,
  CalendarClock,
  CheckSquare,
  Cloud,
  Code2,
  Cpu,
  FileText,
  Film,
  FolderKanban,
  GraduationCap,
  HeartPulse,
  Image as ImageIcon,
  Layers,
  Megaphone,
  Music,
  Package,
  Palette,
  Percent,
  QrCode,
  Receipt,
  Scale,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  TrendingUp,
  Truck,
  Type,
  Users,
  Video,
} from 'lucide-react';
import type { PurposeGroupId } from '@/src/data/purposeGroups';
import type { ToolCategory } from '@/src/types/tool';

export const GroupIcon: React.FC<{ groupId: PurposeGroupId; className?: string }> = ({
  groupId,
  className = 'h-4 w-4',
}) => {
  switch (groupId) {
    case 'business-money':
      return <Briefcase className={className} />;
    case 'build-technology':
      return <Cpu className={className} />;
    case 'create-communicate':
      return <Sparkles className={className} />;
    case 'everyday-learning':
      return <CalendarClock className={className} />;
  }
};

export const PurposeCategoryIcon: React.FC<{ categoryId: string; className?: string }> = ({
  categoryId,
  className = 'h-4 w-4',
}) => {
  switch (categoryId) {
    case 'accounting-tax':
      return <Receipt className={className} />;
    case 'finance-investment':
      return <TrendingUp className={className} />;
    case 'billing-pricing':
      return <Percent className={className} />;
    case 'sales-crm':
      return <Briefcase className={className} />;
    case 'marketing-growth':
      return <Megaphone className={className} />;
    case 'hr-payroll':
      return <Users className={className} />;
    case 'ecommerce-retail':
      return <ShoppingBag className={className} />;
    case 'inventory-supply-chain':
      return <Package className={className} />;
    case 'real-estate':
      return <Building2 className={className} />;
    case 'logistics-trade':
      return <Truck className={className} />;
    case 'legal-compliance':
      return <Scale className={className} />;
    case 'business-essentials':
      return <Layers className={className} />;
    case 'developer-code':
      return <Code2 className={className} />;
    case 'it-cloud':
      return <Cloud className={className} />;
    case 'cybersecurity':
      return <ShieldCheck className={className} />;
    case 'ai-automation':
      return <Bot className={className} />;
    case 'data-analytics':
      return <BarChart3 className={className} />;
    case 'image-graphics':
      return <ImageIcon className={className} />;
    case 'audio-tools':
      return <Music className={className} />;
    case 'video-tools':
      return <Video className={className} />;
    case 'design-color':
      return <Palette className={className} />;
    case 'text-writing':
      return <Type className={className} />;
    case 'social-creator':
      return <Sparkles className={className} />;
    case 'productivity-work':
      return <CheckSquare className={className} />;
    case 'education-academic':
      return <GraduationCap className={className} />;
    case 'math-statistics':
      return <Activity className={className} />;
    case 'financial-calculators':
      return <Calculator className={className} />;
    case 'unit-measurement':
      return <ArrowLeftRight className={className} />;
    case 'date-time':
      return <CalendarClock className={className} />;
    case 'pdf-documents':
      return <FileText className={className} />;
    case 'files-archives':
      return <Archive className={className} />;
    case 'qr-sharing':
      return <QrCode className={className} />;
    case 'project-operations':
      return <FolderKanban className={className} />;
    case 'health-fitness':
      return <HeartPulse className={className} />;
    default:
      return <Layers className={className} />;
  }
};

export const ToolFamilyIcon: React.FC<{ category: ToolCategory; className?: string }> = ({
  category,
  className = 'h-4 w-4',
}) => {
  switch (category) {
    case 'Business & Operations':
      return <Briefcase className={className} />;
    case 'Calculators':
      return <Calculator className={className} />;
    case 'Developer & Code':
      return <Code2 className={className} />;
    case 'Security':
      return <ShieldCheck className={className} />;
    case 'Image':
      return <ImageIcon className={className} />;
    case 'Audio & Video':
      return <Film className={className} />;
    case 'Color & CSS':
      return <Palette className={className} />;
    case 'Converters':
      return <ArrowLeftRight className={className} />;
    case 'Text & Writing':
      return <Type className={className} />;
  }
};
