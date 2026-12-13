import { ArrowUpRight, FileText } from 'lucide-react';

const PDF_TOOLS = [
  { name: 'Merge PDF', description: 'Combine multiple PDF files.', href: 'https://pdf.arnzo.com/merge-pdf/' },
  { name: 'Split PDF', description: 'Split a PDF into separate files.', href: 'https://pdf.arnzo.com/split-pdf/' },
  { name: 'Compress PDF', description: 'Reduce PDF file size.', href: 'https://pdf.arnzo.com/compress-pdf/' },
  { name: 'Rotate PDF', description: 'Rotate PDF pages.', href: 'https://pdf.arnzo.com/rotate-pdf/' },
  { name: 'Delete PDF Pages', description: 'Remove unwanted pages.', href: 'https://pdf.arnzo.com/delete-pdf-pages/' },
  { name: 'Extract PDF Pages', description: 'Save selected pages separately.', href: 'https://pdf.arnzo.com/extract-pdf-pages/' },
  { name: 'JPG to PDF', description: 'Convert images into a PDF.', href: 'https://pdf.arnzo.com/jpg-to-pdf/' },
  { name: 'PDF to PNG', description: 'Convert PDF pages into PNG images.', href: 'https://pdf.arnzo.com/pdf-to-png/' },
];

export function PdfToolsDirectory() {
  return (
    <section
      id="pdf-suite"
      aria-labelledby="pdf-tools-heading"
      className="rounded-2xl border border-white/[0.08] bg-gradient-to-b from-[#13161F]/90 to-[#0B0D12] p-4 sm:p-6 space-y-4 shadow-[0_14px_32px_-16px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.05)]"
    >
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3 pb-3 border-b border-white/[0.06]">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#FF0033]">
            <FileText className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">ARNZO PDF Suite</span>
          </div>
          <h2 id="pdf-tools-heading" className="font-display text-base font-semibold text-[#F8FAFC]">
            Free PDF tools
          </h2>
          <p className="text-xs leading-relaxed text-[#94A3B8]">
            Merge, split, compress, convert, and manage PDF files on our dedicated PDF tools website.
          </p>
        </div>
        <a
          href="https://pdf.arnzo.com/"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[#FF0033]/40 bg-[#FF0033]/10 hover:bg-[#FF0033] px-3.5 py-2 text-xs font-semibold text-[#F8FAFC] transition-colors shrink-0"
        >
          <span>Open PDF Suite</span>
          <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {PDF_TOOLS.map((tool) => (
          <a
            key={tool.href}
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl bg-gradient-to-b from-[#171A23] via-[#12151C] to-[#0C0E13] border border-white/[0.1] hover:border-[#FF0033]/45 p-4 shadow-[0_10px_24px_-14px_rgba(0,0,0,0.88),inset_0_1px_0_rgba(255,255,255,0.06)] hover:shadow-[0_14px_28px_-14px_rgba(225,29,72,0.22),inset_0_1px_0_rgba(255,255,255,0.08)] hover:-translate-y-0.5 active:translate-y-0 transition-all duration-150 flex flex-col justify-between gap-3"
          >
            <div className="flex items-start justify-between gap-2">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF0033]/30 bg-gradient-to-b from-[#23161B] to-[#141418] text-[#FF0033] shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
                <FileText className="h-[18px] w-[18px]" />
              </span>
              <ArrowUpRight className="h-4 w-4 shrink-0 text-[#64748B] group-hover:text-[#FF0033] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-150" />
            </div>
            <div className="space-y-1">
              <span className="block font-display text-sm font-semibold text-[#F8FAFC] group-hover:text-white">
                {tool.name}
              </span>
              <span className="block text-xs leading-relaxed text-[#94A3B8]">
                {tool.description}
              </span>
            </div>
          </a>
        ))}
      </div>
    </section>
  );
}
