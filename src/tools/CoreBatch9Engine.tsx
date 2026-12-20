import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  calc555Astable,
  calcAdvanceTaxIndia,
  calcDbmToWatts,
  calcReverseGst,
  calcSeriesParallelResistors,
  decimalToDms,
} from '@/src/utils/coreBatch9Logic';

export function CoreBatch9Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [a, setA] = useState('1000');
  const [b, setB] = useState('2000');
  const [c, setC] = useState('0.000001');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'series-parallel-resistor-network-calc') setOutput(JSON.stringify(calcSeriesParallelResistors(nA, nB), null, 2));
      else if (key === '555-timer-astable-monostable-calc') setOutput(JSON.stringify(calc555Astable(nA, nB, nC), null, 2));
      else if (key === 'decibel-db-dbm-watt-voltage-conv') setOutput(JSON.stringify(calcDbmToWatts(nA), null, 2));
      else if (key === 'invoice-gst-reverse-calculator-india') setOutput(JSON.stringify(calcReverseGst(nA, nB || 18), null, 2));
      else if (key === 'advance-tax-installment-planner-india') setOutput(JSON.stringify(calcAdvanceTaxIndia(nA), null, 2));
      else if (key === 'decimal-degrees-to-dms-gps-converter') setOutput(`Lat DMS: ${decimalToDms(nA)}\nLon DMS: ${decimalToDms(nB)}`);
      else setOutput('This calculator is not available yet. No verified formula has been added for this tool, so no result is shown instead of a made-up number.');
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Input 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Input 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Input 3" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
      </div>
      <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
        <Play className="h-3.5 w-3.5" /> Run {tool.name}
      </button>
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {output && (
        <div className="space-y-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(output)} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
            <Copy className="h-3 w-3" /> Copy
          </button>
          <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>
        </div>
      )}
    </div>
  );
}
