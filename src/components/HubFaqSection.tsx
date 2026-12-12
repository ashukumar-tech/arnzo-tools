import { ChevronDown } from 'lucide-react';
import { getHubFaqs } from '@/src/data/hubFaqs';

interface HubFaqSectionProps {
  totalTools: number;
}

export function HubFaqSection({ totalTools }: HubFaqSectionProps) {
  const faqs = getHubFaqs(totalTools);

  return (
    <section aria-labelledby="hub-faq-heading" className="pt-8 border-t border-white/[0.08] space-y-4">
      <div className="space-y-1">
        <h2 id="hub-faq-heading" className="font-display text-base font-semibold text-[#F8FAFC]">
          About ARNZO Utilities Hub
        </h2>
        <p className="text-xs text-[#94A3B8] max-w-2xl">
          Built as a static, edge-cacheable client-side toolkit with zero backend dependencies.
        </p>
      </div>

      <div className="rounded-xl bg-[#14181F] border border-white/[0.08] divide-y divide-white/[0.06]">
        {faqs.map((faq, idx) => (
          <details key={faq.question} open={idx === 0} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-5 py-3.5 text-left hover:bg-[#171C24] transition-colors">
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
  );
}
