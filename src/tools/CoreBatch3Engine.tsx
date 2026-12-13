import { useState } from 'react';
import { Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  binomialPmf,
  calcFdRd,
  calcHraExemption,
  calcPpf,
  calcSipStepUp,
  calcSwp,
  decodeResistor4Band,
  generateTruthTable,
  haversineKm,
  matrix2x2DetInverse,
  numberToIndianWords,
  solveLinear2x2,
  solveOhmsLaw,
  validatePanIfsc,
} from '@/src/utils/coreBatch3Logic';

export function CoreBatch3Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [a, setA] = useState('10000');
  const [b, setB] = useState('12');
  const [c, setC] = useState('10');
  const [d, setD] = useState('10');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      const nD = Number(d);
      if (key === 'sip-stepup-calculator') setOutput(JSON.stringify(calcSipStepUp(nA, nB, nC, nD), null, 2));
      else if (key === 'swp-calculator') setOutput(JSON.stringify(calcSwp(nA, nB, nC, nD), null, 2));
      else if (key === 'ppf-maturity-calculator') setOutput(JSON.stringify(calcPpf(nA, nB || 15, nC || 7.1), null, 2));
      else if (key === 'fd-rd-maturity-calculator') setOutput(JSON.stringify(calcFdRd(nA, nB, nC, 'fd'), null, 2));
      else if (key === 'hra-exemption-calculator') setOutput(JSON.stringify(calcHraExemption(nA, nB, nC, true), null, 2));
      else if (key === 'number-to-words-indian') setOutput(numberToIndianWords(nA));
      else if (key === 'pan-ifsc-format-validator') setOutput(JSON.stringify(validatePanIfsc(a, b), null, 2));
      else if (key === 'matrix-calculator') setOutput(JSON.stringify(matrix2x2DetInverse(nA, nB, nC, nD), null, 2));
      else if (key === 'linear-equation-solver') setOutput(JSON.stringify(solveLinear2x2(nA, nB, nC, nD, 1, 5), null, 2));
      else if (key === 'boolean-truth-table-generator') setOutput(JSON.stringify(generateTruthTable(['A', 'B'], 'XOR'), null, 2));
      else if (key === 'probability-distribution-calc') setOutput(`Binomial P(X=${nB}) = ${binomialPmf(nA || 10, nB || 3, nC || 0.5)}`);
      else if (key === 'resistor-color-code-decoder') setOutput(JSON.stringify(decodeResistor4Band(nA || 1, nB || 0, nC || 2, 5), null, 2));
      else if (key === 'ohms-law-power-calc') setOutput(JSON.stringify(solveOhmsLaw(nA, nB), null, 2));
      else if (key === 'world-timezone-meeting-planner') {
        const now = new Date();
        setOutput(['UTC', 'Asia/Kolkata', 'America/New_York', 'Europe/London'].map((tz) => `${tz}: ${now.toLocaleString('en-US', { timeZone: tz })}`).join('\n'));
      } else if (key === 'gps-haversine-distance-calc') setOutput(`Distance: ${haversineKm(nA || 28.6139, nB || 77.209, nC || 19.076, nD || 72.8777)} km`);
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <input value={a} onChange={(e) => setA(e.target.value)} placeholder="Input 1" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={b} onChange={(e) => setB(e.target.value)} placeholder="Input 2" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={c} onChange={(e) => setC(e.target.value)} placeholder="Input 3" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
        <input value={d} onChange={(e) => setD(e.target.value)} placeholder="Input 4" className="rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
      </div>
      <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
        <Play className="h-3.5 w-3.5" /> Calculate {tool.name}
      </button>
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {output && <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>}
    </div>
  );
}
