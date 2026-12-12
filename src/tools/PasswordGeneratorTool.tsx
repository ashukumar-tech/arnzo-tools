import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard } from '@/src/utils/format';

const CHARSETS = {
  uppercase: 'ABCDEFGHIJKLMNOPQRSTUVWXYZ',
  lowercase: 'abcdefghijklmnopqrstuvwxyz',
  numbers: '0123456789',
  symbols: '!@#$%^&*()-_=+[]{};:,.<>?',
};

const PASSPHRASE_WORDS = [
  'amber', 'anchor', 'atlas', 'beacon', 'breeze', 'canyon', 'cedar', 'cipher',
  'cobalt', 'comet', 'coral', 'crest', 'delta', 'drift', 'ember', 'falcon',
  'fjord', 'flint', 'frost', 'garnet', 'glacier', 'harbor', 'hazel', 'horizon',
  'indigo', 'ivory', 'jasper', 'juniper', 'kestrel', 'lagoon', 'lantern', 'larch',
  'linen', 'lunar', 'maple', 'marble', 'meadow', 'mercury', 'nebula', 'nimbus',
  'oak', 'obsidian', 'onyx', 'orbit', 'osprey', 'pebble', 'photon', 'pine',
  'prism', 'quartz', 'raven', 'ridge', 'ripple', 'river', 'saffron', 'sequoia',
  'shadow', 'sierra', 'silver', 'slate', 'solar', 'spruce', 'summit', 'timber',
  'topaz', 'trident', 'tundra', 'umber', 'valley', 'vector', 'velvet', 'verge',
  'vertex', 'violet', 'voyage', 'walnut', 'willow', 'winter', 'zenith', 'zephyr',
];

const AMBIGUOUS_REGEX = /[0O1lI]/g;

function getSecureRandomInt(maxExclusive: number): number {
  if (maxExclusive <= 0) return 0;
  const maxUint32 = 0xffffffff;
  const limit = maxUint32 - (maxUint32 % maxExclusive);
  const buffer = new Uint32Array(1);
  let value = 0;
  do {
    window.crypto.getRandomValues(buffer);
    value = buffer[0];
  } while (value >= limit);
  return value % maxExclusive;
}

function generateSecurePassword(options: {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
  excludeAmbiguous: boolean;
  hexOnly?: boolean;
  base64Mode?: boolean;
  passphraseMode?: boolean;
}): { password: string; poolSize: number } {
  if (options.passphraseMode) {
    const wordsCount = Math.max(3, Math.min(10, Math.round(options.length / 4)));
    const words: string[] = [];
    for (let i = 0; i < wordsCount; i++) {
      words.push(PASSPHRASE_WORDS[getSecureRandomInt(PASSPHRASE_WORDS.length)]);
    }
    return { password: words.join('-'), poolSize: PASSPHRASE_WORDS.length };
  }

  if (options.base64Mode) {
    const bytes = new Uint8Array(32);
    window.crypto.getRandomValues(bytes);
    let binary = '';
    bytes.forEach((b) => {
      binary += String.fromCharCode(b);
    });
    return { password: btoa(binary), poolSize: 64 };
  }

  if (options.hexOnly) {
    const hexChars = '0123456789abcdef';
    let out = '';
    for (let i = 0; i < options.length; i++) {
      out += hexChars[getSecureRandomInt(16)];
    }
    return { password: out, poolSize: 16 };
  }

  const activePools: string[] = [];
  const filterAmbiguous = (chars: string) =>
    options.excludeAmbiguous ? chars.replace(AMBIGUOUS_REGEX, '') : chars;

  if (options.uppercase) activePools.push(filterAmbiguous(CHARSETS.uppercase));
  if (options.lowercase) activePools.push(filterAmbiguous(CHARSETS.lowercase));
  if (options.numbers) activePools.push(filterAmbiguous(CHARSETS.numbers));
  if (options.symbols) activePools.push(filterAmbiguous(CHARSETS.symbols));

  const validPools = activePools.filter((p) => p.length > 0);
  if (validPools.length === 0) return { password: '', poolSize: 0 };

  const combinedPool = validPools.join('');
  const chars: string[] = [];
  for (let i = 0; i < validPools.length && chars.length < options.length; i++) {
    const pool = validPools[i];
    chars.push(pool[getSecureRandomInt(pool.length)]);
  }
  while (chars.length < options.length) {
    chars.push(combinedPool[getSecureRandomInt(combinedPool.length)]);
  }
  for (let i = chars.length - 1; i > 0; i--) {
    const j = getSecureRandomInt(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return { password: chars.join(''), poolSize: combinedPool.length };
}

function getPresetConfig(preset?: string) {
  switch (preset) {
    case 'strong-16-char-password':
      return { length: 16, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 1 as const, mode: 'standard' as const };
    case 'enterprise-32-char-password':
      return { length: 32, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 1 as const, mode: 'standard' as const };
    case 'master-64-char-key':
      return { length: 64, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 1 as const, mode: 'standard' as const };
    case 'passphrase-generator':
      return { length: 20, upper: false, lower: true, num: false, sym: false, ambig: false, batch: 1 as const, mode: 'passphrase' as const };
    case 'pin-code-generator':
    case 'pin-6-digit':
      return { length: 6, upper: false, lower: false, num: true, sym: false, ambig: false, batch: 5 as const, mode: 'standard' as const };
    case 'pin-4-digit':
      return { length: 4, upper: false, lower: false, num: true, sym: false, ambig: false, batch: 5 as const, mode: 'standard' as const };
    case 'wifi-wpa2-key':
      return { length: 24, upper: true, lower: true, num: true, sym: false, ambig: true, batch: 1 as const, mode: 'standard' as const };
    case 'api-bearer-token':
    case 'jwt-signing-secret':
      return { length: 48, upper: true, lower: true, num: true, sym: false, ambig: false, batch: 1 as const, mode: 'standard' as const };
    case 'hex-256-secret':
      return { length: 64, upper: false, lower: true, num: true, sym: false, ambig: false, batch: 1 as const, mode: 'hex' as const };
    case 'base64-secret-key':
      return { length: 44, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 1 as const, mode: 'base64' as const };
    case 'db-password-gen':
      return { length: 24, upper: true, lower: true, num: true, sym: false, ambig: true, batch: 1 as const, mode: 'standard' as const };
    case 'bulk-password-gen':
      return { length: 20, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 5 as const, mode: 'standard' as const };
    default:
      return { length: 20, upper: true, lower: true, num: true, sym: true, ambig: false, batch: 1 as const, mode: 'standard' as const };
  }
}

export default function PasswordGeneratorTool({ tool }: Partial<ToolEngineProps>) {
  const cfg = useMemo(() => getPresetConfig(tool?.presetKey), [tool?.presetKey]);

  const [length, setLength] = useState<number>(cfg.length);
  const [uppercase, setUppercase] = useState<boolean>(cfg.upper);
  const [lowercase, setLowercase] = useState<boolean>(cfg.lower);
  const [numbers, setNumbers] = useState<boolean>(cfg.num);
  const [symbols, setSymbols] = useState<boolean>(cfg.sym);
  const [excludeAmbiguous, setExcludeAmbiguous] = useState<boolean>(cfg.ambig);
  const [batchCount, setBatchCount] = useState<1 | 5>(cfg.batch);
  const [genMode, setGenMode] = useState<'standard' | 'passphrase' | 'hex' | 'base64'>(cfg.mode);

  const [passwords, setPasswords] = useState<string[]>([]);
  const [poolSize, setPoolSize] = useState<number>(0);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  useEffect(() => {
    setLength(cfg.length);
    setUppercase(cfg.upper);
    setLowercase(cfg.lower);
    setNumbers(cfg.num);
    setSymbols(cfg.sym);
    setExcludeAmbiguous(cfg.ambig);
    setBatchCount(cfg.batch);
    setGenMode(cfg.mode);
  }, [cfg]);

  const activeSetCount =
    Number(uppercase) + Number(lowercase) + Number(numbers) + Number(symbols);

  const regenerate = useCallback(() => {
    const list: string[] = [];
    let currentPool = 0;
    for (let i = 0; i < batchCount; i++) {
      const res = generateSecurePassword({
        length,
        uppercase,
        lowercase,
        numbers,
        symbols,
        excludeAmbiguous,
        hexOnly: genMode === 'hex',
        base64Mode: genMode === 'base64',
        passphraseMode: genMode === 'passphrase',
      });
      list.push(res.password);
      currentPool = res.poolSize;
    }
    setPasswords(list);
    setPoolSize(currentPool);
    setCopiedIndex(null);
  }, [length, uppercase, lowercase, numbers, symbols, excludeAmbiguous, batchCount, genMode]);

  useEffect(() => {
    regenerate();
  }, [regenerate]);

  const entropyBits = useMemo(() => {
    if (genMode === 'passphrase') {
      const words = Math.max(3, Math.min(10, Math.round(length / 4)));
      return Math.round(words * Math.log2(PASSPHRASE_WORDS.length));
    }
    if (genMode === 'base64') return 256;
    if (poolSize <= 1 || length <= 0) return 0;
    return Math.round(length * Math.log2(poolSize));
  }, [length, poolSize, genMode]);

  const strength = useMemo(() => {
    if (entropyBits < 45) return { label: 'Weak', barClass: 'bg-rose-500', width: '25%', textClass: 'text-rose-400' };
    if (entropyBits < 70) return { label: 'Fair', barClass: 'bg-amber-400', width: '50%', textClass: 'text-amber-300' };
    if (entropyBits < 100) return { label: 'Strong', barClass: 'bg-emerald-400', width: '78%', textClass: 'text-emerald-400' };
    return { label: 'Very strong', barClass: 'bg-[#38BDF8]', width: '100%', textClass: 'text-[#38BDF8]' };
  }, [entropyBits]);

  const handleToggleCharset = (current: boolean, setter: (val: boolean) => void) => {
    if (current && activeSetCount <= 1) return;
    setter(!current);
  };

  const handleCopy = async (value: string, idx: number) => {
    const ok = await copyToClipboard(value);
    if (ok) {
      setCopiedIndex(idx);
      window.setTimeout(() => setCopiedIndex(null), 1800);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <div className="lg:col-span-7 space-y-4">
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs text-[#94A3B8]">
              <ShieldCheck className="h-4 w-4 text-[#38BDF8]" />
              <span>Generated via Web Crypto API</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="inline-flex items-center p-0.5 rounded-lg bg-[#0E1116] border border-white/[0.06]">
                <button
                  type="button"
                  onClick={() => setBatchCount(1)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    batchCount === 1 ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                  }`}
                >
                  Single
                </button>
                <button
                  type="button"
                  onClick={() => setBatchCount(5)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    batchCount === 5 ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6] hover:text-[#E6E9EF]'
                  }`}
                >
                  Batch (5)
                </button>
              </div>
              <button
                type="button"
                onClick={regenerate}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] transition-colors whitespace-nowrap shrink-0"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Regenerate
              </button>
            </div>
          </div>

          <div className="space-y-2.5">
            {passwords.map((pwd, idx) => (
              <div
                key={`${idx}-${pwd.slice(0, 6)}`}
                className="flex items-center justify-between gap-3 rounded-lg bg-[#0B0D10] border border-white/[0.08] px-4 py-3.5"
              >
                <code className="font-mono text-sm sm:text-base text-[#F8FAFC] break-all select-all">
                  {pwd}
                </code>
                <button
                  type="button"
                  onClick={() => handleCopy(pwd, idx)}
                  className="inline-flex items-center gap-1.5 rounded-md border border-white/[0.1] bg-[#1A2029] px-3 py-1.5 text-xs font-medium text-[#E6E9EF] hover:border-white/25 transition-colors whitespace-nowrap shrink-0"
                >
                  {copiedIndex === idx ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-400" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="pt-2 space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-[#8A94A6]">Estimated strength</span>
              <span className={`font-medium tabular-nums ${strength.textClass}`}>
                {strength.label} · {entropyBits} bits of entropy
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#0B0D10] overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-200 ${strength.barClass}`}
                style={{ width: strength.width }}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="lg:col-span-5 rounded-xl bg-[#14181F] border border-white/[0.08] p-5 space-y-5">
        <div>
          <span className="block text-xs font-medium text-[#94A3B8] mb-2">Generator mode</span>
          <div className="grid grid-cols-4 gap-1 p-1 rounded-lg bg-[#0E1116] border border-white/[0.06]">
            {(['standard', 'passphrase', 'hex', 'base64'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setGenMode(mode)}
                className={`py-1.5 text-xs font-medium rounded-md capitalize ${
                  genMode === mode ? 'bg-[#1E2530] text-[#F8FAFC]' : 'text-[#8A94A6]'
                }`}
              >
                {mode}
              </button>
            ))}
          </div>
        </div>

        {genMode !== 'base64' && (
          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="pwd-length" className="text-xs font-medium text-[#94A3B8]">
                {genMode === 'passphrase' ? 'Word count target' : 'Length'}
              </label>
              <span className="font-mono text-sm font-semibold tabular-nums text-[#F8FAFC]">
                {genMode === 'passphrase'
                  ? `${Math.max(3, Math.min(10, Math.round(length / 4)))} words`
                  : `${length} chars`}
              </span>
            </div>
            <input
              id="pwd-length"
              type="range"
              min={4}
              max={64}
              step={1}
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value, 10))}
              className="w-full accent-[#38BDF8] cursor-pointer"
            />
          </div>
        )}

        {genMode === 'standard' && (
          <>
            <div className="space-y-2">
              <span className="block text-xs font-medium text-[#94A3B8]">Character sets</span>
              {[
                { label: 'Uppercase (A–Z)', checked: uppercase, onChange: () => handleToggleCharset(uppercase, setUppercase) },
                { label: 'Lowercase (a–z)', checked: lowercase, onChange: () => handleToggleCharset(lowercase, setLowercase) },
                { label: 'Numbers (0–9)', checked: numbers, onChange: () => handleToggleCharset(numbers, setNumbers) },
                { label: 'Symbols (!@#$%^&*)', checked: symbols, onChange: () => handleToggleCharset(symbols, setSymbols) },
              ].map((item) => (
                <label
                  key={item.label}
                  className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#0E1116] px-3.5 py-2.5 cursor-pointer hover:border-white/20 transition-colors"
                >
                  <span className="text-xs font-medium text-[#E6E9EF]">{item.label}</span>
                  <input
                    type="checkbox"
                    checked={item.checked}
                    onChange={item.onChange}
                    className="h-4 w-4 accent-[#38BDF8] rounded cursor-pointer"
                  />
                </label>
              ))}
            </div>

            <div className="pt-2 border-t border-white/[0.08]">
              <label className="flex items-center justify-between rounded-lg border border-white/[0.08] bg-[#0E1116] px-3.5 py-2.5 cursor-pointer hover:border-white/20 transition-colors">
                <div>
                  <span className="block text-xs font-medium text-[#E6E9EF]">
                    Exclude ambiguous characters
                  </span>
                  <span className="block text-[11px] text-[#8A94A6]">
                    Omits 0, O, 1, l, and I
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={excludeAmbiguous}
                  onChange={(e) => setExcludeAmbiguous(e.target.checked)}
                  className="h-4 w-4 accent-[#38BDF8] rounded cursor-pointer"
                />
              </label>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
