/**
 * Pure, deterministic client-side logic for Batch 13 (70 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function calcNpkUreaDapMop(nKg: number, pKg: number, kKg: number) {
  const dapKg = pKg / 0.46;
  const nFromDap = dapKg * 0.18;
  const ureaKg = Math.max(0, nKg - nFromDap) / 0.46;
  const mopKg = kKg / 0.6;
  return { ureaKg: Number(ureaKg.toFixed(2)), dapKg: Number(dapKg.toFixed(2)), mopKg: Number(mopKg.toFixed(2)) };
}

export function calcCncRpmFeed(sfmOrVcMetric: number, toolDiaMm: number, flutes = 4, chipLoadMm = 0.05) {
  if (toolDiaMm <= 0) throw new Error('Tool diameter must be positive.');
  const rpm = (sfmOrVcMetric * 1000) / (Math.PI * toolDiaMm);
  const feedMmMin = rpm * flutes * chipLoadMm;
  return { rpm: Math.round(rpm), feedMmMin: Math.round(feedMmMin) };
}

export function ethToWeiGwei(ethStr: string) {
  const eth = Number(ethStr);
  if (Number.isNaN(eth) || eth < 0) throw new Error('Enter non-negative ETH amount.');
  const gwei = eth * 1e9;
  const wei = BigInt(Math.round(eth * 1e9)) * 1000000000n;
  return { eth, gwei, wei: wei.toString() };
}

export function calcPetRerMer(weightKg: number, factor = 1.6) {
  if (weightKg <= 0) throw new Error('Weight must be positive.');
  const rer = 70 * Math.pow(weightKg, 0.75);
  return { rerKcal: Math.round(rer), merKcal: Math.round(rer * factor) };
}

export function stripAnsiCodes(text: string): string {
  return text.replace(/\x1b\[[0-9;]*[mGKHF]/g, '');
}
