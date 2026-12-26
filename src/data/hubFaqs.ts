import { BRAND_INFO } from '@/src/data/brand';
import { CATEGORY_DIRECTORY } from '@/src/data/categories';
import type { ToolFAQ } from '@/src/types/tool';

export function getHubFaqs(totalTools: number): ToolFAQ[] {
  return [
    {
      question: 'Are ARNZO Tools utilities completely client-side?',
      answer: `Yes. Every published utility on ${BRAND_INFO.platformName} executes locally inside your browser using HTML5 Canvas, Web Crypto, and deterministic JavaScript with zero server uploads.`,
    },
    {
      question: 'How many utilities are available on ARNZO Tools?',
      answer: `${BRAND_INFO.platformName} hosts ${totalTools} dedicated tool pages spanning ${CATEGORY_DIRECTORY.length} categories, including Business & Operations, Image processing, Developer & Code, Unit Converters, Calculators, Text & Writing, Color & CSS, and Security utilities.`,
    },
    {
      question: 'Does every utility have its own URL, technical guide, and examples?',
      answer:
        'Yes. Every utility lives at a dedicated /tools/<slug> route with tailored metadata, Schema.org markup, step-by-step usage notes, scope limitations, worked examples, and tool-specific FAQs.',
    },
    {
      question: 'Who builds and maintains ARNZO Tools?',
      answer: `${BRAND_INFO.platformName} is built and operated by ${BRAND_INFO.parentName} (arnzo.com), a ${BRAND_INFO.location}-based technology and software studio founded by Ashu Kumar, delivering static edge-cached browser utilities.`,
    },
  ];
}
