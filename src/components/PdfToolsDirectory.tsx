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
    <section aria-labelledby="pdf-tools-heading" className="space-y-3.5">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-[#38BDF8]">
            <FileText className="h-4 w-4" />
            <span className="text-[11px] font-semibold uppercase tracking-[0.12em]">ARNZO PDF Suite</span>
          </div>
          <h2 id="pdf-tools-heading" className="font-display text-sm font-semibold text-[#CBD5E1]">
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
          className="inline-flex items-center gap-1 text-xs font-medium text-[#38BDF8] hover:text-[#7DD3FC] transition-colors"
        >
          Open PDF Suite <ArrowUpRight className="h-3.5 w-3.5" />
        </a>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {PDF_TOOLS.map((tool) => (
          <a
            key={tool.href}
            href={tool.href}
            target="_blank"
            rel="noopener noreferrer"
            className="group rounded-xl bg-[#14181F] border border-white/[0.08] p-3.5 hover:border-[#38BDF8]/40 hover:bg-[#171C24] transition-colors"
          >
            <span className="flex items-center justify-between gap-2 text-sm font-semibold text-[#F8FAFC]">
              {tool.name}
              <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-[#64748B] group-hover:text-[#38BDF8]" />
            </span>
            <span className="mt-1 block text-xs leading-relaxed text-[#94A3B8]">{tool.description}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
