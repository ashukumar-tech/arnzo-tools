import type { ToolDefinition } from '@/src/types/tool';

const pdf = (id: string, name: string, category: ToolDefinition['category'], shortDescription: string): ToolDefinition => ({
  id, slug: id, name, category, subcategory: 'PDF Studio', shortDescription,
  tags: ['pdf', 'client-side', id.replace(/-/g, ' ')], icon: 'layers', engine: 'core-batch5', presetKey: id, processingMode: 'client-side', status: 'PUBLISHED',
});

const health = (id: string, name: string, shortDescription: string): ToolDefinition => ({
  id, slug: id, name, category: 'Calculators', subcategory: 'Health & Fitness', shortDescription,
  tags: ['health', 'fitness', 'calculator'], icon: 'calculator', engine: 'core-batch5', presetKey: id, processingMode: 'client-side', status: 'PUBLISHED',
});

export const CORE_BATCH5_TOOLS: ToolDefinition[] = [
  pdf('pdf-merge-combiner', 'PDF Merge & Combiner', 'Business & Operations', 'Merge multiple local PDF files into a single PDF in browser memory.'),
  pdf('pdf-split-page-extractor', 'PDF Split & Page Extractor', 'Business & Operations', 'Extract specific page ranges or split PDF pages locally.'),
  pdf('pdf-page-rotator-organizer', 'PDF Page Rotator & Organizer', 'Business & Operations', 'Rotate, delete, or reorder PDF pages locally without uploads.'),
  pdf('images-to-pdf-converter', 'Images to PDF Converter', 'Image', 'Combine JPG, PNG, and WebP images into a downloadable PDF.'),
  pdf('pdf-to-images-exporter', 'PDF to Images Exporter', 'Image', 'Render PDF pages into downloadable PNG or JPEG images locally.'),
  pdf('pdf-text-watermark-stamper', 'PDF Text Watermark Stamper', 'Business & Operations', 'Stamp custom text watermarks onto PDF pages in your browser.'),
  pdf('pdf-page-number-adder', 'PDF Page Number Adder', 'Business & Operations', 'Add formatted Page X of Y numbers across PDF pages locally.'),
  pdf('pdf-metadata-inspector-editor', 'PDF Metadata Inspector & Editor', 'Developer & Code', 'View and edit PDF Title, Author, Subject, and Keywords locally.'),
  pdf('pdf-page-count-size-analyzer', 'PDF Page Count & Size Analyzer', 'Business & Operations', 'Inspect page counts, dimensions, and file sizes of local PDFs.'),
  pdf('pdf-text-extractor-reader', 'PDF Text Extractor & Reader', 'Text & Writing', 'Extract selectable plain text from local PDF files.'),
  pdf('pdf-grayscale-converter', 'PDF Grayscale Converter', 'Image', 'Convert color PDF pages into black-and-white/grayscale locally.'),
  pdf('pdf-header-footer-stamper', 'PDF Header & Footer Stamper', 'Business & Operations', 'Stamp custom headers, confidentiality notices, and dates onto PDFs.'),
  pdf('pdf-blank-page-remover', 'PDF Blank Page Remover', 'Business & Operations', 'Detect and strip blank pages from scanned PDFs locally.'),
  pdf('pdf-two-up-nup-booklet-maker', 'PDF 2-Up / N-Up Booklet Maker', 'Business & Operations', 'Impose multiple PDF pages onto single landscape sheets locally.'),
  pdf('pdf-password-protect-encrypt', 'PDF Password Protect & Encrypt', 'Security', 'Encrypt local PDF documents with password restrictions in-browser.'),
  health('body-fat-percentage-navy-calc', 'Body Fat Percentage (U.S. Navy)', 'Estimate body fat percentage using the U.S. Navy circumference method.'),
  health('ideal-body-weight-calculator', 'Ideal Body Weight (IBW) Calculator', 'Compare Ideal Body Weight across Devine, Robinson, Miller, and Hamwi.'),
  health('macro-nutrient-split-calculator', 'Macro Nutrient Split Calculator', 'Calculate daily protein, carbs, and fat targets for your goal.'),
  health('sleep-cycle-bedtime-calculator', 'Sleep Cycle & Bedtime Calculator', 'Calculate optimal bedtime windows based on 90-minute sleep cycles.'),
  health('pregnancy-due-date-trimester-calc', 'Pregnancy Due Date & Trimester', 'Estimate delivery date (EDD) and trimester milestones locally.'),
  health('ovulation-fertile-window-calculator', 'Ovulation & Fertile Window', 'Project estimated ovulation day and peak fertility window locally.'),
  health('target-heart-rate-zones-calc', 'Target Heart Rate Zones (Karvonen)', 'Compute Zone 1-5 training heart rate ranges using Karvonen formula.'),
  health('lean-body-mass-boer-james-calc', 'Lean Body Mass (Boer/James/Hume)', 'Calculate Lean Body Mass using Boer, James, and Hume equations.'),
  health('vo2-max-fitness-estimator', 'VO2 Max Fitness Estimator', 'Estimate cardiovascular VO2 Max score from Cooper or Rockport tests.'),
  health('one-rep-max-1rm-strength-calc', 'One-Rep Max (1RM) Strength Calc', 'Estimate 1-Rep Max lifting strength using Epley, Brzycki, and Lombardi.'),
  health('intermittent-fasting-window-planner', 'Intermittent Fasting Planner', 'Plan 16:8, 18:6, 20:4, and OMAD fasting/eating schedules locally.'),
  health('mean-arterial-pressure-map-calc', 'Mean Arterial Pressure (MAP)', 'Compute Mean Arterial Pressure and pulse pressure from BP readings.'),
  health('creatinine-clearance-egfr-calc', 'Creatinine Clearance & eGFR', 'Estimate renal function via Cockcroft-Gault (educational estimate).'),
  health('calorie-burn-activity-estimator', 'Calorie Burn Activity Estimator', 'Estimate calories burned across activities using MET values.'),
  health('waist-to-hip-height-ratio-calc', 'Waist-to-Hip & Height Ratio', 'Evaluate WHR and WHtR cardiometabolic risk ratios locally.'),
];
