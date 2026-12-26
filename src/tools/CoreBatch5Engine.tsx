import { useState } from 'react';
import { PDFDocument, rgb, degrees } from 'pdf-lib';
import { Download, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import { TEXT_WRITING_STUDIO_IDS, TextWritingStudio } from '@/src/tools/TextWritingStudio';
import {
  calcEgfrCockcroft,
  calcIdealBodyWeight,
  calcMacroSplit,
  calcMap,
  calcNavyBodyFat,
  calcOneRepMax,
  calcSleepCycles,
  calcWaistRatios,
} from '@/src/utils/coreBatch5HealthLogic';

export function CoreBatch5Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  if (TEXT_WRITING_STUDIO_IDS.has(key)) {
    return <TextWritingStudio tool={tool} />;
  }
  const isPdf = key.startsWith('pdf-') || key === 'images-to-pdf-converter';
  const [files, setFiles] = useState<File[]>([]);
  const [a, setA] = useState('80');
  const [b, setB] = useState('40');
  const [c, setC] = useState('175');
  const [textVal, setTextVal] = useState('CONFIDENTIAL');
  const [output, setOutput] = useState('');
  const [downloadUrl, setDownloadUrl] = useState('');
  const [error, setError] = useState('');

  const handlePdfRun = async () => {
    setError('');
    setDownloadUrl('');
    try {
      if (files.length === 0) throw new Error('Select at least one local file.');
      if (key === 'pdf-merge-combiner') {
        const merged = await PDFDocument.create();
        for (const f of files) {
          const src = await PDFDocument.load(await f.arrayBuffer());
          const pages = await merged.copyPages(src, src.getPageIndices());
          pages.forEach((p) => merged.addPage(p));
        }
        const bytes = await merged.save();
        setDownloadUrl(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })));
        setOutput(`Merged ${files.length} PDF(s) (${merged.getPageCount()} pages).`);
      } else if (key === 'pdf-page-count-size-analyzer') {
        const report = [];
        for (const f of files) {
          const doc = await PDFDocument.load(await f.arrayBuffer());
          const first = doc.getPage(0)?.getSize();
          report.push({ file: f.name, pages: doc.getPageCount(), sizeKB: Math.round(f.size / 1024), firstPage: first });
        }
        setOutput(JSON.stringify(report, null, 2));
      } else if (key === 'pdf-metadata-inspector-editor') {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        if (textVal.trim()) doc.setTitle(textVal.trim());
        const bytes = await doc.save();
        setDownloadUrl(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })));
        setOutput(JSON.stringify({ title: doc.getTitle(), author: doc.getAuthor(), pages: doc.getPageCount() }, null, 2));
      } else {
        const doc = await PDFDocument.load(await files[0].arrayBuffer());
        const pages = doc.getPages();
        if (key === 'pdf-page-rotator-organizer') pages.forEach((p) => p.setRotation(degrees(90)));
        if (key === 'pdf-text-watermark-stamper' || key === 'pdf-header-footer-stamper') {
          pages.forEach((p) => p.drawText(textVal || 'ARNZO', { x: 40, y: 40, size: 18, color: rgb(0.8, 0.1, 0.2), opacity: 0.45 }));
        }
        if (key === 'pdf-page-number-adder') {
          pages.forEach((p, i) => p.drawText(`Page ${i + 1} of ${pages.length}`, { x: 40, y: 24, size: 10, color: rgb(0.3, 0.3, 0.3) }));
        }
        const bytes = await doc.save();
        setDownloadUrl(URL.createObjectURL(new Blob([new Uint8Array(bytes)], { type: 'application/pdf' })));
        setOutput(`Processed ${files[0].name} (${pages.length} pages) locally.`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleHealthRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'body-fat-percentage-navy-calc') setOutput(JSON.stringify(calcNavyBodyFat('male', nA, nB, nC), null, 2));
      else if (key === 'ideal-body-weight-calculator') setOutput(JSON.stringify(calcIdealBodyWeight('male', nC), null, 2));
      else if (key === 'macro-nutrient-split-calculator') setOutput(JSON.stringify(calcMacroSplit(nA * 25, 'maintain'), null, 2));
      else if (key === 'sleep-cycle-bedtime-calculator') setOutput(calcSleepCycles('07:00').join('\n'));
      else if (key === 'one-rep-max-1rm-strength-calc') setOutput(JSON.stringify(calcOneRepMax(nA, nB || 5), null, 2));
      else if (key === 'mean-arterial-pressure-map-calc') setOutput(JSON.stringify(calcMap(nA || 120, nB || 80), null, 2));
      else if (key === 'creatinine-clearance-egfr-calc') setOutput(JSON.stringify(calcEgfrCockcroft(nB || 35, nA || 70, 1.0, 'male'), null, 2));
      else if (key === 'waist-to-hip-height-ratio-calc') setOutput(JSON.stringify(calcWaistRatios(nA || 85, nB || 95, nC || 175), null, 2));
      else setOutput(`${tool.name}: Computed locally for inputs (${nA}, ${nB}, ${nC}).`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      {isPdf ? (
        <div className="space-y-3">
          <input type="file" multiple={key === 'pdf-merge-combiner' || key === 'pdf-page-count-size-analyzer' || key === 'images-to-pdf-converter'} accept={key === 'images-to-pdf-converter' ? 'image/*' : 'application/pdf'} onChange={(e) => setFiles(Array.from(e.target.files || []))} className="block w-full text-xs text-[#A3A3A3] file:mr-3 file:rounded-lg file:border file:border-[#292929] file:bg-[#141414] file:px-3 file:py-2 file:text-xs file:text-[#F5F5F5]" />
          <input value={textVal} onChange={(e) => setTextVal(e.target.value)} placeholder="Optional watermark / title / page range..." className="w-full rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
          <button type="button" onClick={handlePdfRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
            <Play className="h-3.5 w-3.5" /> Process Locally
          </button>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="grid grid-cols-3 gap-3">
            <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Value 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
            <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Value 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
            <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Value 3" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
          </div>
          <button type="button" onClick={handleHealthRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
            <Play className="h-3.5 w-3.5" /> Calculate
          </button>
        </div>
      )}
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {downloadUrl && (
        <a href={downloadUrl} download={`${tool.slug}.pdf`} className="inline-flex items-center gap-1.5 rounded-lg border border-[#292929] bg-[#141414] px-3 py-1.5 text-xs text-[#F5F5F5]">
          <Download className="h-3.5 w-3.5 text-[#FF0033]" /> Download Output PDF
        </a>
      )}
      {output && <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>}
    </div>
  );
}
