import { useState } from 'react';
import { Copy, Download, Play } from 'lucide-react';
import type { ToolDefinition } from '@/src/types/tool';
import {
  buildVCard,
  curlToFetch,
  diffJsonStructural,
  formatGraphql,
  jsonToYaml,
  markdownToSanitizedHtml,
  optimizeSvgMarkup,
  signHs256Jwt,
  tomlToJson,
  maskEnvSecrets,
  validateEnvFile,
  validateJsonSchema,
  xmlToJson,
  yamlToJson,
} from '@/src/utils/coreBatch1Logic';

export function CoreBatch1Engine({ tool }: { tool: ToolDefinition }) {
  const key = tool.presetKey || tool.id;
  const [inputA, setInputA] = useState('');
  const [inputB, setInputB] = useState('');
  const [mode, setMode] = useState<'yaml-to-json' | 'json-to-yaml'>('yaml-to-json');
  const [qrTab, setQrTab] = useState<'url' | 'wifi' | 'upi'>('url');
  const [output, setOutput] = useState('');
  const [error, setError] = useState('');
  const [fileHash, setFileHash] = useState('');

  const handleRun = async () => {
    setError('');
    try {
      if (key === 'yaml-json-converter') {
        setOutput(mode === 'yaml-to-json' ? yamlToJson(inputA) : jsonToYaml(inputA));
      } else if (key === 'toml-to-json') {
        setOutput(tomlToJson(inputA));
      } else if (key === 'xml-to-json') {
        setOutput(xmlToJson(inputA));
      } else if (key === 'json-schema-validator') {
        setOutput(JSON.stringify(validateJsonSchema(inputA, inputB || '{}'), null, 2));
      } else if (key === 'json-structural-diff') {
        setOutput(JSON.stringify(diffJsonStructural(inputA, inputB || '{}'), null, 2));
      } else if (key === 'env-file-validator') {
        const validation = validateEnvFile(inputA, inputB);
        const masked = maskEnvSecrets(inputA);
        setOutput(`${JSON.stringify(validation, null, 2)}\n\n# Masked .env preview\n${masked}`);
      } else if (key === 'graphql-formatter') {
        setOutput(formatGraphql(inputA));
      } else if (key === 'curl-to-fetch-converter') {
        setOutput(curlToFetch(inputA));
      } else if (key === 'qr-code-generator') {
        const payload =
          qrTab === 'wifi'
            ? `WIFI:T:WPA;S:${inputA};P:${inputB};;`
            : qrTab === 'upi'
              ? `upi://pay?pa=${encodeURIComponent(inputA)}&pn=${encodeURIComponent(inputB || 'ARNZO')}`
              : inputA;
        if (!payload.trim()) throw new Error('Enter QR content.');
        setOutput(`QR Payload Ready:\n${payload}`);
      } else if (key === 'vcard-generator') {
        setOutput(buildVCard({ name: inputA, email: inputB }));
      } else if (key === 'markdown-to-html-preview') {
        setOutput(markdownToSanitizedHtml(inputA));
      } else if (key === 'jwt-generator-hs256') {
        setOutput(await signHs256Jwt(inputA || '{"sub":"123"}', inputB || 'secret'));
      } else if (key === 'svg-optimizer') {
        const res = optimizeSvgMarkup(inputA);
        setOutput(`${res.optimized}\n\n/* Saved ${res.savedBytes} bytes */`);
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const handleFileHash = async (file: File | undefined) => {
    if (!file) return;
    setError('');
    const buf = await file.arrayBuffer();
    const digest = await crypto.subtle.digest('SHA-256', buf);
    const hex = Array.from(new Uint8Array(digest))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
    setFileHash(hex);
    const matchNote = inputB.trim() ? `\nMatch: ${hex.toLowerCase() === inputB.trim().toLowerCase()}` : '';
    setOutput(`File: ${file.name} (${file.size} bytes)\nSHA-256: ${hex}${matchNote}`);
  };

  return (
    <div className="space-y-4">
      {key === 'yaml-json-converter' && (
        <div className="flex gap-2">
          <button type="button" onClick={() => setMode('yaml-to-json')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${mode === 'yaml-to-json' ? 'border-[#FF0033] bg-[#FF0033]/15 text-[#F5F5F5]' : 'border-[#292929] bg-[#141414] text-[#A3A3A3]'}`}>
            YAML → JSON
          </button>
          <button type="button" onClick={() => setMode('json-to-yaml')} className={`px-3 py-1.5 rounded-lg text-xs font-medium border ${mode === 'json-to-yaml' ? 'border-[#FF0033] bg-[#FF0033]/15 text-[#F5F5F5]' : 'border-[#292929] bg-[#141414] text-[#A3A3A3]'}`}>
            JSON → YAML
          </button>
        </div>
      )}

      {key === 'qr-code-generator' && (
        <div className="flex gap-2">
          {(['url', 'wifi', 'upi'] as const).map((t) => (
            <button key={t} type="button" onClick={() => setQrTab(t)} className={`px-3 py-1.5 rounded-lg text-xs font-medium uppercase border ${qrTab === t ? 'border-[#FF0033] bg-[#FF0033]/15 text-[#F5F5F5]' : 'border-[#292929] bg-[#141414] text-[#A3A3A3]'}`}>
              {t}
            </button>
          ))}
        </div>
      )}

      {key === 'file-hash-checksum-verifier' ? (
        <div className="space-y-3">
          <input type="file" onChange={(e) => handleFileHash(e.target.files?.[0])} className="block w-full text-xs text-[#A3A3A3] file:mr-3 file:rounded-lg file:border file:border-[#292929] file:bg-[#141414] file:px-3 file:py-2 file:text-xs file:text-[#F5F5F5]" />
          <input type="text" value={inputB} onChange={(e) => setInputB(e.target.value)} placeholder="Optional expected SHA-256 hex to verify..." className="w-full rounded-lg border border-[#292929] bg-[#090B0E] px-3 py-2 text-xs font-mono text-[#F5F5F5]" />
          {fileHash && <div className="text-xs font-mono text-[#22C55E]">SHA-256 computed locally.</div>}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <textarea value={inputA} onChange={(e) => setInputA(e.target.value)} rows={8} placeholder="Primary input..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
          {(key === 'json-schema-validator' || key === 'json-structural-diff' || key === 'env-file-validator' || key === 'jwt-generator-hs256' || key === 'qr-code-generator' || key === 'vcard-generator') && (
            <textarea value={inputB} onChange={(e) => setInputB(e.target.value)} rows={8} placeholder="Secondary input (schema / diff / secret / email / password)..." className="w-full rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]" />
          )}
        </div>
      )}

      {key !== 'file-hash-checksum-verifier' && (
        <button type="button" onClick={handleRun} className="inline-flex items-center gap-2 rounded-lg bg-[#FF0033] hover:bg-[#B80024] px-4 py-2 text-xs font-semibold text-white">
          <Play className="h-3.5 w-3.5" />
          Run {tool.name}
        </button>
      )}

      {error && <div className="rounded-lg border border-[#FF0033]/50 bg-[#FF0033]/10 p-3 text-xs text-[#FF0033]">{error}</div>}

      {output && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#A3A3A3]">Output</span>
            <div className="flex gap-2">
              <button type="button" onClick={() => navigator.clipboard?.writeText(output)} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
                <Copy className="h-3 w-3" /> Copy
              </button>
              <a href={`data:text/plain;charset=utf-8,${encodeURIComponent(output)}`} download={`${tool.slug}.txt`} className="inline-flex items-center gap-1 rounded border border-[#292929] bg-[#141414] px-2.5 py-1 text-xs text-[#F5F5F5]">
                <Download className="h-3 w-3" /> Download
              </a>
            </div>
          </div>
          <pre className="overflow-x-auto rounded-xl border border-[#292929] bg-[#090B0E] p-3 font-mono text-xs text-[#F5F5F5]">{output}</pre>
        </div>
      )}
    </div>
  );
}
