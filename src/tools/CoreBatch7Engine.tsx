import { useState } from 'react';
import { Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  calcEvCharging,
  calcHalfLife,
  calcHeronTriangle,
  calcIdealGasP,
  calcJewelleryBill,
  calcKineticPotential,
  calcNprNcr,
  calcPhPoh,
  calcProjectileMotion,
  calcPxToRemClamp,
} from '@/src/utils/coreBatch7Logic';

export function CoreBatch7Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [a, setA] = useState('20');
  const [b, setB] = useState('45');
  const [c, setC] = useState('10');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = () => {
    setError('');
    try {
      const nA = Number(a);
      const nB = Number(b);
      const nC = Number(c);
      if (key === 'px-to-rem-fluid-clamp-calculator') setOutput(JSON.stringify(calcPxToRemClamp(nA), null, 2));
      else if (key === 'projectile-motion-trajectory-calc') setOutput(JSON.stringify(calcProjectileMotion(nA, nB, nC), null, 2));
      else if (key === 'kinetic-potential-energy-calc') setOutput(JSON.stringify(calcKineticPotential(nA, nB, nC), null, 2));
      else if (key === 'ideal-gas-law-pv-nrt-solver') setOutput(JSON.stringify(calcIdealGasP(nA || 1, nB || 298, nC || 24), null, 2));
      else if (key === 'ph-poh-hydrogen-ion-calculator') setOutput(JSON.stringify(calcPhPoh(Math.min(14, Math.max(0, nA))), null, 2));
      else if (key === 'radioactive-half-life-decay-calc') setOutput(JSON.stringify(calcHalfLife(nA || 100, nB || 10, nC || 5), null, 2));
      else if (key === 'herons-triangle-solver-sss-sas') setOutput(JSON.stringify(calcHeronTriangle(nA || 3, nB || 4, nC || 5), null, 2));
      else if (key === 'permutation-combination-npr-ncr-calc') setOutput(JSON.stringify(calcNprNcr(nA || 10, nB || 3), null, 2));
      else if (key === 'gold-silver-jewellery-gst-bill-calc') setOutput(JSON.stringify(calcJewelleryBill(nA || 10, nB || 7500, nC || 12), null, 2));
      else if (key === 'ev-charging-cost-time-calculator') setOutput(JSON.stringify(calcEvCharging(nA || 40, nB || 7.2, nC || 8), null, 2));
      else if (key === 'base-n-arbitrary-radix-converter') setOutput(`Base-10: ${Math.floor(nA)}\nBase-16: ${Math.floor(nA).toString(16)}\nBase-36: ${Math.floor(nA).toString(36)}`);
      else if (key === 'git-command-builder-reference') setOutput('git rebase -i HEAD~3\ngit reset --soft HEAD~1\ngit worktree add ../hotfix main');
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
      {output && <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>}
    </div>
  );
}
