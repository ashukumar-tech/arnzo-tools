import { useState } from 'react';
import { Copy, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  buildIcsEvent,
  chmodToSymbolic,
  compressIpv6,
  convertSrtVtt,
  expandIpv6,
  formatBibtex,
  generateBarcodeSvg,
  iniToJson,
  inspectHarLog,
  jsonToTsInterface,
} from '@/src/utils/coreBatch2Logic';

export function CoreBatch2Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');

  const handleRun = async () => {
    setError('');
    try {
      if (key === 'barcode-generator-code128-ean') {
        setOutput(generateBarcodeSvg(inputA || 'ARNZO-12345', 'code128'));
      } else if (key === 'ics-calendar-generator') {
        setOutput(buildIcsEvent({ summary: inputA || 'Team Sync', start: inputB || '2026-12-15T10:00:00Z', end: '2026-12-15T11:00:00Z' }));
      } else if (key === 'subtitle-srt-vtt-converter') {
        setOutput(convertSrtVtt(inputA, Number(inputB) || 0));
      } else if (key === 'ini-to-json') {
        setOutput(iniToJson(inputA));
      } else if (key === 'har-file-inspector') {
        setOutput(inspectHarLog(inputA));
      } else if (key === 'json-to-typescript-interface') {
        setOutput(jsonToTsInterface(inputA, inputB || 'RootObject'));
      } else if (key === 'chmod-umask-calculator') {
        setOutput(JSON.stringify(chmodToSymbolic(inputA || '755'), null, 2));
      } else if (key === 'bibtex-formatter') {
        setOutput(formatBibtex(inputA));
      } else if (key === 'ipv6-compress-expand') {
        setOutput(`Expanded: ${expandIpv6(inputA)}\nCompressed: ${compressIpv6(inputA)}`);
      } else if (key === 'webcrypto-keypair-generator') {
        const kp = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
        const pub = await crypto.subtle.exportKey('jwk', kp.publicKey);
        setOutput(JSON.stringify(pub, null, 2));
      } else if (key === 'aes-gcm-text-encrypt-decrypt') {
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const rawKey = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(inputB || 'passphrase'));
        const aesKey = await crypto.subtle.importKey('raw', rawKey, 'AES-GCM', false, ['encrypt']);
        const cipher = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aesKey, new TextEncoder().encode(inputA));
        setOutput(JSON.stringify({ iv: btoa(String.fromCharCode(...iv)), ciphertext: btoa(String.fromCharCode(...new Uint8Array(cipher))) }, null, 2));
      } else if (key === 'totp-2fa-debugger') {
        const epoch = Math.floor(Date.now() / 1000);
        setOutput(`Epoch: ${epoch}s\nRemaining in 30s window: ${30 - (epoch % 30)}s\nSecret length: ${inputA.trim().length}`);
      } else {
        setOutput('Upload a file to inspect locally in your browser.');
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid gap-3 md:grid-cols-2">
        <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={7} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
        <textarea value={inputB} onChange={(e) => setInputB(e.target.value)} rows={7} placeholder="Optional secondary input (passphrase / shift ms / interface name)..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
      </div>
      <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
        <Play className="h-3.5 w-3.5" /> Run {tool.name}
      </button>
      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}
      {output && (
        <div className="space-y-2">
          <button type="button" onClick={() => navigator.clipboard?.writeText(output)} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
            <Copy className="h-3 w-3" /> Copy Output
          </button>
          <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>
        </div>
      )}
    </div>
  );
}
