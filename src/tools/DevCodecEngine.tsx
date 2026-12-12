import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, RefreshCw, Trash2 } from 'lucide-react';
import type { ToolEngineProps } from '@/src/types/tool';
import { copyToClipboard, downloadTextFile } from '@/src/utils/format';

const MORSE_MAP: Record<string, string> = {
  A: '.-', B: '-...', C: '-.-.', D: '-..', E: '.', F: '..-.', G: '--.', H: '....',
  I: '..', J: '.---', K: '-.-', L: '.-..', M: '--', N: '-.', O: '---', P: '.--.',
  Q: '--.-', R: '.-.', S: '...', T: '-', U: '..-', V: '...-', W: '.--', X: '-..-',
  Y: '-.--', Z: '--..', '0': '-----', '1': '.----', '2': '..---', '3': '...--',
  '4': '....-', '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
};
const MORSE_REV = Object.fromEntries(Object.entries(MORSE_MAP).map(([k, v]) => [v, k]));

const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let j = 0; j < 8; j++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(str: string): string {
  const bytes = new TextEncoder().encode(str);
  let crc = 0xffffffff;
  for (let i = 0; i < bytes.length; i++) {
    crc = CRC32_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8);
  }
  const hex = ((crc ^ 0xffffffff) >>> 0).toString(16).padStart(8, '0');
  return `Hex: ${hex}\nDecimal: ${(crc ^ 0xffffffff) >>> 0}`;
}

async function digestHex(algo: 'SHA-1' | 'SHA-256' | 'SHA-384' | 'SHA-512', text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = await window.crypto.subtle.digest(algo, bytes);
  return Array.from(new Uint8Array(hash))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

async function digestBase64(algo: 'SHA-256' | 'SHA-384' | 'SHA-512', text: string): Promise<string> {
  const bytes = new TextEncoder().encode(text);
  const hash = await window.crypto.subtle.digest(algo, bytes);
  let bin = '';
  new Uint8Array(hash).forEach((b) => {
    bin += String.fromCharCode(b);
  });
  return btoa(bin);
}

function luhnCheck(numRaw: string): string {
  const digits = numRaw.replace(/\D/g, '');
  if (digits.length < 2) return 'Enter at least 2 numeric digits.';
  let sum = 0;
  let alt = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits[i], 10);
    if (alt) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alt = !alt;
  }
  return sum % 10 === 0
    ? `Valid Luhn checksum (${digits.length} digits, mod 10 = 0)`
    : `Invalid Luhn checksum (mod 10 = ${sum % 10})`;
}

function ibanCheck(raw: string): string {
  const clean = raw.replace(/\s+/g, '').toUpperCase();
  if (!/^[A-Z]{2}\d{2}[A-Z0-9]{11,30}$/.test(clean)) {
    return 'Invalid IBAN structure. Expected 2-letter country code + 2 check digits + BBAN.';
  }
  const rearranged = clean.slice(4) + clean.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (ch) => String(ch.charCodeAt(0) - 55));
  let rem = 0;
  for (let i = 0; i < numeric.length; i++) {
    rem = (rem * 10 + parseInt(numeric[i], 10)) % 97;
  }
  return rem === 1
    ? `Valid IBAN checksum (${clean.slice(0, 2)}, ${clean.length} chars, mod 97 = 1)`
    : `Invalid IBAN checksum (mod 97 = ${rem}, expected 1)`;
}

function parseCsvLines(csv: string): string[][] {
  return csv
    .trim()
    .split(/\r?\n/)
    .filter(Boolean)
    .map((line) => line.split(',').map((cell) => cell.trim().replace(/^"|"$/g, '')));
}

function parseKvLines(raw: string): Record<string, string> {
  const map: Record<string, string> = {};
  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    const col = trimmed.indexOf(':');
    const sep = eq > 0 && (col === -1 || eq < col) ? eq : col;
    if (sep > 0) {
      const key = trimmed.slice(0, sep).trim().toLowerCase();
      const val = trimmed.slice(sep + 1).trim();
      if (key) map[key] = val;
    }
  }
  return map;
}

export function getSampleForPreset(preset: string): string {
  switch (preset) {
    case 'base64-decode':
      return 'QVJOWk8gQnJvd3NlciBVdGlsaXRpZXM=';
    case 'base64url-decode':
      return 'QVJOWk8tQnJvd3Nlcg';
    case 'url-encode':
      return 'https://tools.arnzo.com/search?q=image compressor & json';
    case 'url-decode':
      return 'https%3A%2F%2Ftools.arnzo.com%2Fsearch%3Fq%3Dimage%20compressor';
    case 'html-encode':
      return '<div class="card">ARNZO & "Fast" Tools</div>';
    case 'html-decode':
      return '&lt;div class=&quot;card&quot;&gt;ARNZO &amp; Tools&lt;/div&gt;';
    case 'strip-html-tags':
      return '<article><h2>ARNZO</h2><p>Fast <strong>client-side</strong> utilities.</p></article>';
    case 'unicode-escape':
      return 'ARNZO — Client-Side €100 🚀';
    case 'unicode-unescape':
      return 'ARNZO \\u2014 Client-Side \\u{1F680}';
    case 'morse-decode':
      return '.- .-. -. --.. ---';
    case 'binary-to-text':
      return '01000001 01010010 01001110 01011010 01001111';
    case 'hex-to-text':
      return '41 52 4e 5a 4f';
    case 'ascii-to-text':
      return '65 82 78 90 79';
    case 'dec-to-bin':
    case 'dec-to-hex':
    case 'dec-to-oct':
      return '255';
    case 'bin-to-dec':
    case 'bin-to-hex':
    case 'bin-to-oct':
      return '11111111';
    case 'hex-to-dec':
    case 'hex-to-bin':
    case 'hex-to-oct':
      return 'FF';
    case 'oct-to-dec':
    case 'oct-to-bin':
    case 'oct-to-hex':
      return '755';
    case 'ipv4-to-binary':
    case 'ipv4-to-int':
      return '192.168.1.1';
    case 'cidr-subnet-info':
      return '192.168.1.0/24';
    case 'jwt-decoder':
    case 'jwt-expiry-checker':
      return 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiJ1c2VyXzEyMyIsIm5hbWUiOiJBUk5aTyBVc2VyIiwiaWF0IjoxNzE2MjM5MDIyLCJleHAiOjE5OTk5OTk5OTl9.signature';
    case 'unix-timestamp-to-date':
      return String(Math.floor(Date.now() / 1000));
    case 'date-to-unix-timestamp':
      return new Date().toISOString();
    case 'csv-to-json':
    case 'markdown-table-gen':
    case 'csv-to-tsv':
      return 'name,category,status\nImage Compressor,Image,active\nJSON Formatter,Developer,active';
    case 'tsv-to-csv':
      return 'name\tcategory\tstatus\nImage Compressor\tImage\tactive';
    case 'json-to-csv':
    case 'json-path-keys':
      return '[{"name":"Image Compressor","category":"Image"},{"name":"JSON Formatter","category":"Code"}]';
    case 'json-escape':
      return 'Line 1 "quoted"\nLine 2';
    case 'json-unescape':
      return '"Line 1 \\"quoted\\"\\nLine 2"';
    case 'json-to-query':
      return '{"hub":"arnzo","mode":"client","page":1}';
    case 'query-string-parser':
    case 'url-utm-stripper':
      return 'https://tools.arnzo.com/tools/json-formatter?utm_source=x&utm_medium=social&ref=home';
    case 'email-extractor':
    case 'email-redactor':
      return 'Contact support@arnzo.com or billing@example.org for invoices.';
    case 'url-extractor':
      return 'Docs at https://tools.arnzo.com and info at https://arnzo.com/about';
    case 'ipv4-extractor':
      return 'Allowed hosts: 10.0.0.1, 172.16.4.22, and 192.168.10.5';
    case 'css-minifier':
      return '.card {\n  background: #14181F;\n  /* comment */\n  padding: 16px;\n}';
    case 'css-beautifier':
      return '.card{background:#14181F;padding:16px;border:1px solid #222}';
    case 'sql-formatter':
      return 'select id, name, category from tools where popular = 1 order by name asc';
    case 'xml-formatter':
    case 'xml-minifier':
      return '<urlset><url><loc>https://tools.arnzo.com/</loc><priority>1.0</priority></url></urlset>';
    case 'slugify-url':
      return 'GST Invoice Split Calculator (CGST & SGST) — 2026';
    case 'cron-explainer':
      return '*/15 9-17 * * 1-5';
    case 'cookie-string-parser':
      return 'session_id=abc123; theme=obsidian; lang=en';
    case 'semver-compare':
      return '2.4.1\n2.10.0';
    case 'http-status-lookup':
      return '429';
    case 'mime-type-lookup':
      return '.webp';
    case 'port-number-lookup':
      return '443';
    case 'luhn-card-validator':
      return '4532015112830366';
    case 'iban-format-checker':
      return 'DE89370400440532013000';
    case 'phone-masker':
      return 'Customer phone: +1 (415) 555-0192, alt: 9876543210';
    case 'env-secret-masker':
      return 'APP_URL=https://tools.arnzo.com\nAPI_SECRET=sk_live_9948120abc\nDB_PASS=supersecret';
    case 'hmac-verify-helper':
      return 'a3f1b2c4\na3f1b2c4';
    case 'regex-tester':
      return '[a-z0-9._%+-]+@[a-z0-9.-]+\\.[a-z]{2,}';
    case 'password-entropy-analyzer':
      return 'ArNz0!9#Cloud2026';
    case 'basic-auth-header':
      return 'arnzo-api-user';
    case 'sri-hash-generator':
      return 'console.log("ARNZO static script integrity sample");';
    case 'svg-data-uri':
      return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" fill="#38BDF8"/></svg>';
    case 'git-commit-builder':
      return 'type=feat\nscope=seo\nmessage=align canonical URLs across pre-rendered routes';
    case 'mock-json-users':
      return 'count=4\nroles=admin,editor,viewer';
    case 'mock-csv-rows':
      return 'count=4\nplans=starter,pro,enterprise';
    case 'robots-txt-gen':
      return 'user-agent=*\nallow=/\ndisallow=/admin, /private\nsitemap=https://tools.arnzo.com/sitemap.xml';
    case 'sitemap-url-check':
      return 'https://tools.arnzo.com/\nhttps://tools.arnzo.com/about/\nhttps://tools.arnzo.com/tools/json-formatter';
    case 'cloudflare-redirect-gen':
      return '/legacy-tools /tools/json-formatter 301\n/docs https://arnzo.com/about 302';
    case 'csp-header-builder':
      return "default-src='self'\nscript-src='self' https://static.cloudflareinsights.com\nstyle-src='self' 'unsafe-inline' https://fonts.googleapis.com\nfont-src='self' https://fonts.gstatic.com\nimg-src='self' data: blob:\nconnect-src='self' https://cloudflareinsights.com";
    case 'cloudflare-headers-gen':
      return 'path=/*\nx-frame-options=SAMEORIGIN\nreferrer-policy=strict-origin-when-cross-origin\npermissions=camera=(), microphone=(), geolocation=()';
    case 'security-txt-gen':
      return 'contact=mailto:security@arnzo.com\nexpires=2027-12-31T23:59:59.000Z\nlang=en\ncanonical=https://tools.arnzo.com/.well-known/security.txt';
    case 'cors-header-helper':
      return 'origin=https://tools.arnzo.com\nmethods=GET, POST, OPTIONS\nheaders=Content-Type, Authorization\nmax-age=86400';
    case 'dns-spf-builder':
      return 'include=_spf.google.com, spf.protection.outlook.com\nip4=192.0.2.10\npolicy=~all';
    case 'dmarc-record-builder':
      return 'policy=quarantine\nrua=mailto:dmarc@arnzo.com\npct=100\nadkim=s\naspf=s';
    default:
      return 'ARNZO Browser Utilities';
  }
}

export default function DevCodecEngine({ tool }: ToolEngineProps) {
  const preset = tool.presetKey ?? tool.id;

  const [input, setInput] = useState<string>(() => getSampleForPreset(preset));
  const [secondary, setSecondary] = useState<string>('arnzo-secret-key');
  const [regexTarget, setRegexTarget] = useState<string>('Email: dev@arnzo.com and ops@example.org');
  const [asyncOutput, setAsyncOutput] = useState<string>('');
  const [nonceSeed, setNonceSeed] = useState<number>(0);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setInput(getSampleForPreset(preset));
    setAsyncOutput('');
    if (preset === 'hmac-sha256-demo') {
      setSecondary('my-secret-key');
    } else if (preset === 'basic-auth-header') {
      setSecondary('password123');
    }
  }, [tool.id, preset]);

  // Async Web Crypto handlers (SHA-1/256/384/512, SRI, HMAC)
  useEffect(() => {
    let cancelled = false;
    const isCryptoAsync = [
      'sha1-hash',
      'sha256-hash',
      'sha384-hash',
      'sha512-hash',
      'sri-hash-generator',
      'hmac-sha256-demo',
    ].includes(preset);

    if (!isCryptoAsync) return;

    (async () => {
      try {
        if (preset === 'sha1-hash') {
          const h = await digestHex('SHA-1', input);
          if (!cancelled) setAsyncOutput(h);
        } else if (preset === 'sha256-hash') {
          const h = await digestHex('SHA-256', input);
          if (!cancelled) setAsyncOutput(h);
        } else if (preset === 'sha384-hash') {
          const h = await digestHex('SHA-384', input);
          if (!cancelled) setAsyncOutput(h);
        } else if (preset === 'sha512-hash') {
          const h = await digestHex('SHA-512', input);
          if (!cancelled) setAsyncOutput(h);
        } else if (preset === 'sri-hash-generator') {
          const b64 = await digestBase64('SHA-384', input);
          if (!cancelled) setAsyncOutput(`integrity="sha384-${b64}" crossorigin="anonymous"`);
        } else if (preset === 'hmac-sha256-demo') {
          const enc = new TextEncoder();
          const key = await window.crypto.subtle.importKey(
            'raw',
            enc.encode(secondary || 'secret'),
            { name: 'HMAC', hash: 'SHA-256' },
            false,
            ['sign'],
          );
          const sig = await window.crypto.subtle.sign('HMAC', key, enc.encode(input));
          const hex = Array.from(new Uint8Array(sig))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join('');
          if (!cancelled) setAsyncOutput(hex);
        }
      } catch (err) {
        if (!cancelled) {
          setAsyncOutput(`Error: ${err instanceof Error ? err.message : 'Web Crypto unavailable'}`);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [preset, input, secondary]);

  const syncOutput = useMemo(() => {
    void nonceSeed;
    try {
      switch (preset) {
        case 'base64-encode': {
          const bytes = new TextEncoder().encode(input);
          let bin = '';
          bytes.forEach((b) => (bin += String.fromCharCode(b)));
          return btoa(bin);
        }
        case 'base64-decode': {
          const bin = atob(input.trim());
          const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
          return new TextDecoder().decode(bytes);
        }
        case 'base64url-encode': {
          const bytes = new TextEncoder().encode(input);
          let bin = '';
          bytes.forEach((b) => (bin += String.fromCharCode(b)));
          return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
        }
        case 'base64url-decode': {
          const b64 = input.trim().replace(/-/g, '+').replace(/_/g, '/');
          const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
          const bin = atob(padded);
          return new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0)));
        }
        case 'url-encode':
          return encodeURIComponent(input);
        case 'url-decode':
          return decodeURIComponent(input);
        case 'html-encode':
          return input
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;')
            .replace(/'/g, '&#39;');
        case 'html-decode': {
          const doc = new DOMParser().parseFromString(input, 'text/html');
          return doc.documentElement.textContent ?? '';
        }
        case 'strip-html-tags': {
          const doc = new DOMParser().parseFromString(input, 'text/html');
          return doc.body.textContent?.trim() ?? '';
        }
        case 'unicode-escape':
          return Array.from(input)
            .map((ch) => {
              const code = ch.codePointAt(0) ?? 0;
              return code > 127 ? `\\u{${code.toString(16)}}` : ch;
            })
            .join('');
        case 'unicode-unescape':
          return input
            .replace(/\\u\{([0-9a-fA-F]+)\}/g, (_, hex) => String.fromCodePoint(parseInt(hex, 16)))
            .replace(/\\u([0-9a-fA-F]{4})/g, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
        case 'morse-encode':
          return input
            .toUpperCase()
            .split('')
            .map((ch) => (ch === ' ' ? '/' : MORSE_MAP[ch] ?? ''))
            .filter(Boolean)
            .join(' ');
        case 'morse-decode':
          return input
            .trim()
            .split(/\s+/)
            .map((code) => (code === '/' ? ' ' : MORSE_REV[code] ?? '?'))
            .join('');
        case 'rot13-cipher':
          return input.replace(/[a-zA-Z]/g, (c) => {
            const base = c <= 'Z' ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + 13) % 26) + base);
          });
        case 'caesar-cipher':
          return input.replace(/[a-zA-Z]/g, (c) => {
            const base = c <= 'Z' ? 65 : 97;
            return String.fromCharCode(((c.charCodeAt(0) - base + 3) % 26) + base);
          });
        case 'atbash-cipher':
          return input.replace(/[a-zA-Z]/g, (c) => {
            const base = c <= 'Z' ? 65 : 97;
            return String.fromCharCode(base + (25 - (c.charCodeAt(0) - base)));
          });
        case 'text-to-binary':
          return Array.from(new TextEncoder().encode(input))
            .map((b) => b.toString(2).padStart(8, '0'))
            .join(' ');
        case 'binary-to-text': {
          const bytes = input
            .trim()
            .split(/\s+/)
            .filter(Boolean)
            .map((b) => parseInt(b, 2));
          return new TextDecoder().decode(new Uint8Array(bytes));
        }
        case 'text-to-hex':
          return Array.from(new TextEncoder().encode(input))
            .map((b) => b.toString(16).padStart(2, '0'))
            .join(' ');
        case 'hex-to-text': {
          const clean = input.replace(/[^0-9a-fA-F]/g, '');
          const bytes: number[] = [];
          for (let i = 0; i < clean.length; i += 2) {
            bytes.push(parseInt(clean.slice(i, i + 2), 16));
          }
          return new TextDecoder().decode(new Uint8Array(bytes));
        }
        case 'text-to-ascii':
          return Array.from(input)
            .map((c) => c.codePointAt(0))
            .join(' ');
        case 'ascii-to-text':
          return input
            .trim()
            .split(/[\s,]+/)
            .filter(Boolean)
            .map((n) => String.fromCodePoint(parseInt(n, 10)))
            .join('');
        case 'dec-to-bin':
          return BigInt(input.trim()).toString(2);
        case 'bin-to-dec':
          return BigInt(`0b${input.trim().replace(/\s+/g, '')}`).toString(10);
        case 'dec-to-hex':
          return BigInt(input.trim()).toString(16).toUpperCase();
        case 'hex-to-dec':
          return BigInt(`0x${input.trim().replace(/^0x/i, '')}`).toString(10);
        case 'dec-to-oct':
          return BigInt(input.trim()).toString(8);
        case 'oct-to-dec':
          return BigInt(`0o${input.trim()}`).toString(10);
        case 'bin-to-hex':
          return BigInt(`0b${input.trim().replace(/\s+/g, '')}`).toString(16).toUpperCase();
        case 'hex-to-bin':
          return BigInt(`0x${input.trim().replace(/^0x/i, '')}`).toString(2);
        case 'bin-to-oct':
          return BigInt(`0b${input.trim().replace(/\s+/g, '')}`).toString(8);
        case 'oct-to-bin':
          return BigInt(`0o${input.trim()}`).toString(2);
        case 'hex-to-oct':
          return BigInt(`0x${input.trim().replace(/^0x/i, '')}`).toString(8);
        case 'oct-to-hex':
          return BigInt(`0o${input.trim()}`).toString(16).toUpperCase();
        case 'ipv4-to-binary':
        case 'ipv4-to-int': {
          const parts = input.trim().split('.').map(Number);
          if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
            return 'Enter a valid IPv4 address (e.g. 192.168.1.1).';
          }
          if (preset === 'ipv4-to-binary') {
            return parts.map((p) => p.toString(2).padStart(8, '0')).join('.');
          }
          return String(((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0);
        }
        case 'cidr-subnet-info': {
          const [ipStr, prefixStr] = input.trim().split('/');
          const parts = (ipStr ?? '').split('.').map(Number);
          const prefix = Number(prefixStr);
          if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255) || !Number.isInteger(prefix) || prefix < 0 || prefix > 32) {
            return 'Enter valid IPv4 CIDR (e.g. 192.168.1.0/24).';
          }
          const ipInt = ((parts[0] << 24) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0;
          const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
          const network = (ipInt & mask) >>> 0;
          const broadcast = (network | (~mask >>> 0)) >>> 0;
          const toIp = (n: number) => [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255].join('.');
          const total = Math.pow(2, 32 - prefix);
          const usable = prefix >= 31 ? total : Math.max(0, total - 2);
          return `Network:   ${toIp(network)}\nBroadcast: ${toIp(broadcast)}\nNetmask:   ${toIp(mask)}\nTotal IPs: ${total}\nUsable:    ${usable}`;
        }
        case 'crc32-checksum':
          return crc32(input);
        case 'utf8-byte-inspector': {
          const bytes = new TextEncoder().encode(input);
          return `Characters: ${Array.from(input).length}\nUTF-16 length: ${input.length}\nUTF-8 bytes: ${bytes.length}\nHex: ${Array.from(bytes).map((b) => b.toString(16).padStart(2, '0')).join(' ')}`;
        }
        case 'jwt-decoder':
        case 'jwt-expiry-checker': {
          const parts = input.trim().split('.');
          if (parts.length < 2) return 'Invalid JWT: expected header.payload.signature format.';
          const dec = (seg: string) => {
            const b64 = seg.replace(/-/g, '+').replace(/_/g, '/');
            const padded = b64 + '='.repeat((4 - (b64.length % 4)) % 4);
            return JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(padded), (c) => c.charCodeAt(0))));
          };
          const header = dec(parts[0]);
          const payload = dec(parts[1]) as Record<string, unknown>;
          const expNote =
            typeof payload.exp === 'number'
              ? `\n\nExpiry (exp): ${new Date(payload.exp * 1000).toISOString()} (${
                  payload.exp * 1000 > Date.now() ? 'Not expired' : 'Expired'
                })`
              : '';
          return `Header:\n${JSON.stringify(header, null, 2)}\n\nPayload:\n${JSON.stringify(payload, null, 2)}${expNote}`;
        }
        case 'unix-timestamp-to-date': {
          const raw = Number(input.trim());
          if (!Number.isFinite(raw)) return 'Enter a numeric Unix timestamp.';
          const ms = Math.abs(raw) < 1e11 ? raw * 1000 : raw;
          const d = new Date(ms);
          return `ISO 8601: ${d.toISOString()}\nUTC:      ${d.toUTCString()}\nLocal:    ${d.toLocaleString()}\nSeconds:  ${Math.floor(ms / 1000)}`;
        }
        case 'date-to-unix-timestamp': {
          const d = new Date(input.trim());
          if (Number.isNaN(d.getTime())) return 'Unable to parse date string. Try YYYY-MM-DD or ISO 8601.';
          return `Unix Seconds:      ${Math.floor(d.getTime() / 1000)}\nUnix Milliseconds: ${d.getTime()}\nISO 8601:          ${d.toISOString()}`;
        }
        case 'regex-tester': {
          const re = new RegExp(input, 'g');
          const matches = Array.from(regexTarget.matchAll(re));
          if (matches.length === 0) return 'No matches found.';
          return `Found ${matches.length} match(es):\n` + matches.map((m, i) => `${i + 1}. "${m[0]}" at index ${m.index}`).join('\n');
        }
        case 'json-to-csv': {
          const arr = JSON.parse(input);
          if (!Array.isArray(arr) || arr.length === 0) return 'Provide a non-empty JSON array of objects.';
          const headers = Array.from(new Set(arr.flatMap((o) => Object.keys(o))));
          const esc = (v: unknown) => {
            const s = v == null ? '' : String(v);
            return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
          };
          return [headers.join(','), ...arr.map((row) => headers.map((h) => esc((row as Record<string, unknown>)[h])).join(','))].join('\n');
        }
        case 'csv-to-json': {
          const rows = parseCsvLines(input);
          if (rows.length < 2) return 'Enter header row + at least one data row.';
          const [headers, ...data] = rows;
          return JSON.stringify(
            data.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i] ?? '']))),
            null,
            2,
          );
        }
        case 'json-escape':
          return JSON.stringify(input);
        case 'json-unescape':
          return String(JSON.parse(input));
        case 'json-to-query': {
          const obj = JSON.parse(input) as Record<string, unknown>;
          const params = new URLSearchParams();
          Object.entries(obj).forEach(([k, v]) => params.set(k, String(v)));
          return params.toString();
        }
        case 'query-string-parser': {
          const qs = input.includes('?') ? input.split('?')[1] : input;
          const params = new URLSearchParams(qs);
          return JSON.stringify(Object.fromEntries(params.entries()), null, 2);
        }
        case 'url-utm-stripper': {
          const u = new URL(input.trim());
          ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'fbclid', 'gclid'].forEach((p) =>
            u.searchParams.delete(p),
          );
          return u.toString();
        }
        case 'email-extractor':
          return [...new Set(input.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) ?? [])].join('\n') || 'No emails found.';
        case 'url-extractor':
          return [...new Set(input.match(/https?:\/\/[^\s"'<>]+/g) ?? [])].join('\n') || 'No URLs found.';
        case 'ipv4-extractor':
          return [...new Set(input.match(/\b(?:\d{1,3}\.){3}\d{1,3}\b/g) ?? [])].join('\n') || 'No IPv4 addresses found.';
        case 'css-minifier':
          return input.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/\s*([{}:;,])\s*/g, '$1').replace(/;}/g, '}').trim();
        case 'css-beautifier':
          return input
            .replace(/\s*{\s*/g, ' {\n  ')
            .replace(/;\s*/g, ';\n  ')
            .replace(/\s*}\s*/g, '\n}\n')
            .replace(/\n\s+\n}/g, '\n}');
        case 'sql-formatter':
          return input
            .replace(/\b(SELECT|FROM|WHERE|JOIN|LEFT JOIN|INNER JOIN|GROUP BY|ORDER BY|HAVING|LIMIT|INSERT INTO|VALUES|UPDATE|SET|DELETE FROM)\b/gi, (m) => `\n${m.toUpperCase()}`)
            .trim();
        case 'xml-formatter': {
          const formatted = input.replace(/>\s*</g, '>\n<');
          let indent = 0;
          return formatted
            .split('\n')
            .map((line) => {
              if (/^<\//.test(line)) indent = Math.max(0, indent - 1);
              const out = `${'  '.repeat(indent)}${line}`;
              if (/^<[^!?/][^>]*[^/]>$/.test(line) && !/<\/[^>]+>$/.test(line)) indent++;
              return out;
            })
            .join('\n');
        }
        case 'xml-minifier':
          return input.replace(/<!--[\s\S]*?-->/g, '').replace(/>\s+</g, '><').trim();
        case 'slugify-url':
          return input
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9\s-]/g, '')
            .replace(/\s+/g, '-')
            .replace(/-+/g, '-');
        case 'cron-explainer': {
          const parts = input.trim().split(/\s+/);
          if (parts.length !== 5) return 'Enter 5 space-separated cron fields: min hour day month weekday';
          const [min, hour, dom, mon, dow] = parts;
          return `Minute:       ${min}\nHour:         ${hour}\nDay of Month: ${dom}\nMonth:        ${mon}\nDay of Week:  ${dow}`;
        }
        case 'markdown-table-gen': {
          const rows = parseCsvLines(input);
          if (rows.length === 0) return '';
          const header = `| ${rows[0].join(' | ')} |`;
          const sep = `| ${rows[0].map(() => '---').join(' | ')} |`;
          const body = rows.slice(1).map((r) => `| ${r.join(' | ')} |`);
          return [header, sep, ...body].join('\n');
        }
        case 'tsv-to-csv':
          return input
            .split('\n')
            .map((l) => l.split('\t').join(','))
            .join('\n');
        case 'csv-to-tsv':
          return input
            .split('\n')
            .map((l) => l.split(',').join('\t'))
            .join('\n');
        case 'cookie-string-parser': {
          const obj: Record<string, string> = {};
          input.split(';').forEach((part) => {
            const [k, ...v] = part.trim().split('=');
            if (k) obj[k] = v.join('=');
          });
          return JSON.stringify(obj, null, 2);
        }
        case 'semver-compare': {
          const [a = '1.0.0', b = '1.0.0'] = input.trim().split(/\r?\n/);
          const pa = a.replace(/^v/, '').split('.').map(Number);
          const pb = b.replace(/^v/, '').split('.').map(Number);
          for (let i = 0; i < 3; i++) {
            if ((pa[i] || 0) > (pb[i] || 0)) return `${a} is greater than ${b}`;
            if ((pa[i] || 0) < (pb[i] || 0)) return `${a} is less than ${b}`;
          }
          return `${a} equals ${b}`;
        }
        case 'uuid-batch-gen':
        case 'uuid-v4-generator':
          return Array.from({ length: 10 }, () => window.crypto.randomUUID()).join('\n');
        case 'ulid-generator': {
          const CROCK = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
          const makeUlid = () => {
            let t = Date.now();
            let timePart = '';
            for (let i = 0; i < 10; i++) {
              timePart = CROCK[t % 32] + timePart;
              t = Math.floor(t / 32);
            }
            const bytes = new Uint8Array(16);
            window.crypto.getRandomValues(bytes);
            let randPart = '';
            bytes.forEach((b) => (randPart += CROCK[b % 32]));
            return timePart + randPart;
          };
          return Array.from({ length: 5 }, makeUlid).join('\n');
        }
        case 'nanoid-generator':
        case 'short-token-gen':
        case 'session-id-gen': {
          const alpha =
            preset === 'short-token-gen'
              ? 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'
              : 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789_-';
          const len = preset === 'short-token-gen' ? 8 : preset === 'session-id-gen' ? 24 : 21;
          return Array.from({ length: 5 }, () => {
            const bytes = new Uint8Array(len);
            window.crypto.getRandomValues(bytes);
            return Array.from(bytes, (b) => alpha[b % alpha.length]).join('');
          }).join('\n');
        }
        case 'crypto-salt-gen':
        case 'random-hex-bytes': {
          const bytes = new Uint8Array(32);
          window.crypto.getRandomValues(bytes);
          return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
        }
        case 'crypto-nonce-gen': {
          const bytes = new Uint8Array(16);
          window.crypto.getRandomValues(bytes);
          return btoa(String.fromCharCode(...bytes));
        }
        case 'mac-address-gen': {
          const bytes = new Uint8Array(6);
          window.crypto.getRandomValues(bytes);
          bytes[0] = (bytes[0] | 0x02) & 0xfe;
          return Array.from(bytes, (b) => b.toString(16).padStart(2, '0').toUpperCase()).join(':');
        }
        case 'mock-json-users': {
          const kv = parseKvLines(input);
          const countRaw = kv.count ? Number(kv.count) : Number(input.trim());
          const count = Math.max(1, Math.min(25, Number.isFinite(countRaw) && countRaw > 0 ? Math.floor(countRaw) : 4));
          const roles = (kv.roles || 'admin,editor,viewer').split(',').map((s) => s.trim()).filter(Boolean);
          const rows = Array.from({ length: count }, (_, idx) => ({
            id: idx + 1,
            username: `user_${idx + 1}`,
            email: `user${idx + 1}@example.com`,
            role: roles[idx % Math.max(1, roles.length)] ?? 'member',
            active: true,
          }));
          return JSON.stringify(rows, null, 2);
        }
        case 'mock-csv-rows': {
          const kv = parseKvLines(input);
          const countRaw = kv.count ? Number(kv.count) : Number(input.trim());
          const count = Math.max(1, Math.min(25, Number.isFinite(countRaw) && countRaw > 0 ? Math.floor(countRaw) : 4));
          const plans = (kv.plans || 'starter,pro,enterprise').split(',').map((s) => s.trim()).filter(Boolean);
          const names = ['Aarav', 'Maya', 'Liam', 'Nora', 'Rohan', 'Elena', 'Dev', 'Zara'];
          const rows = Array.from({ length: count }, (_, idx) => {
            const name = names[idx % names.length];
            const plan = plans[idx % Math.max(1, plans.length)] ?? 'pro';
            return `${idx + 1},${name},${name.toLowerCase()}${idx + 1}@example.com,${plan}`;
          });
          return ['id,name,email,plan', ...rows].join('\n');
        }
        case 'user-agent-parser':
          return typeof navigator !== 'undefined'
            ? `User-Agent: ${navigator.userAgent}\nPlatform: ${navigator.platform}\nLanguage: ${navigator.language}`
            : 'Navigator unavailable outside browser.';
        case 'http-status-lookup': {
          const codes: Record<string, string> = {
            '200': '200 OK — Request succeeded.',
            '201': '201 Created — Resource created.',
            '204': '204 No Content — Succeeded with empty body.',
            '301': '301 Moved Permanently — Permanent redirect.',
            '302': '302 Found — Temporary redirect.',
            '304': '304 Not Modified — Cached version is valid.',
            '400': '400 Bad Request — Malformed syntax or input.',
            '401': '401 Unauthorized — Authentication required.',
            '403': '403 Forbidden — Authenticated but not permitted.',
            '404': '404 Not Found — Resource does not exist.',
            '429': '429 Too Many Requests — Rate limit exceeded.',
            '500': '500 Internal Server Error — Unexpected server failure.',
            '502': '502 Bad Gateway — Invalid upstream response.',
            '503': '503 Service Unavailable — Temporary overload or maintenance.',
          };
          return codes[input.trim()] ?? `HTTP ${input.trim()} — Check IANA HTTP status registry for custom/extended status.`;
        }
        case 'mime-type-lookup': {
          const mimes: Record<string, string> = {
            '.html': 'text/html; charset=utf-8',
            '.css': 'text/css; charset=utf-8',
            '.js': 'application/javascript',
            '.json': 'application/json',
            '.xml': 'application/xml',
            '.svg': 'image/svg+xml',
            '.png': 'image/png',
            '.jpg': 'image/jpeg',
            '.webp': 'image/webp',
            '.pdf': 'application/pdf',
            '.woff2': 'font/woff2',
          };
          const ext = input.trim().startsWith('.') ? input.trim().toLowerCase() : `.${input.trim().toLowerCase()}`;
          return mimes[ext] ?? 'application/octet-stream';
        }
        case 'port-number-lookup': {
          const ports: Record<string, string> = {
            '22': '22/TCP — SSH (Secure Shell)',
            '53': '53/UDP+TCP — DNS',
            '80': '80/TCP — HTTP',
            '443': '443/TCP+UDP — HTTPS / HTTP3',
            '3000': '3000/TCP — Common Node/Vite Dev Port',
            '5432': '5432/TCP — PostgreSQL',
            '6379': '6379/TCP — Redis',
            '8080': '8080/TCP — Alternate HTTP / Proxy',
          };
          return ports[input.trim()] ?? `Port ${input.trim()} — Registered or ephemeral port.`;
        }
        case 'git-commit-builder': {
          const kv = parseKvLines(input);
          const type = (kv.type || 'feat').toLowerCase();
          const scope = kv.scope ? `(${kv.scope.toLowerCase()})` : '';
          const msg = (kv.message || kv.msg || (!kv.type ? input.trim() : '') || 'add browser utility tool').trim();
          return `${type}${scope}: ${msg}`;
        }
        case 'svg-data-uri':
          return `background-image: url("data:image/svg+xml,${encodeURIComponent(input.trim())}");`;
        case 'json-path-keys': {
          const obj = JSON.parse(input);
          const keys: string[] = [];
          const walk = (val: unknown, prefix: string) => {
            if (Array.isArray(val)) val.forEach((v, i) => walk(v, `${prefix}[${i}]`));
            else if (val && typeof val === 'object') {
              Object.entries(val as Record<string, unknown>).forEach(([k, v]) =>
                walk(v, prefix ? `${prefix}.${k}` : k),
              );
            } else keys.push(prefix);
          };
          walk(obj, '');
          return keys.join('\n');
        }
        case 'robots-txt-gen': {
          const kv = parseKvLines(input);
          const agent = kv['user-agent'] || '*';
          const allowList = (kv.allow || '/').split(',').map((s) => s.trim()).filter(Boolean);
          const disallowList = (kv.disallow || '').split(',').map((s) => s.trim()).filter(Boolean);
          const sitemap = kv.sitemap || (!kv['user-agent'] && input.trim().startsWith('http') ? input.trim() : 'https://tools.arnzo.com/sitemap.xml');
          const lines = [`User-agent: ${agent}`];
          allowList.forEach((p) => lines.push(`Allow: ${p}`));
          disallowList.forEach((p) => lines.push(`Disallow: ${p}`));
          if (sitemap) lines.push('', `Sitemap: ${sitemap}`);
          return lines.join('\n');
        }
        case 'sitemap-url-check':
          return input
            .split('\n')
            .map((l) => l.trim())
            .filter(Boolean)
            .map((u) => `<url>\n  <loc>${u}</loc>\n</url>`)
            .join('\n');
        case 'cloudflare-redirect-gen': {
          const lines = input
            .split(/\r?\n/)
            .map((l) => l.trim())
            .filter((l) => l && !l.startsWith('#'))
            .map((line) => {
              const parts = line.split(/\s+/);
              if (parts.length === 1) return `${parts[0]} / 301`;
              if (parts.length === 2) return `${parts[0]} ${parts[1]} 301`;
              return `${parts[0]} ${parts[1]} ${parts[2]}`;
            });
          return lines.length > 0 ? lines.join('\n') : '/* /index.html 200';
        }
        case 'password-entropy-analyzer': {
          let pool = 0;
          if (/[a-z]/.test(input)) pool += 26;
          if (/[A-Z]/.test(input)) pool += 26;
          if (/\d/.test(input)) pool += 10;
          if (/[^a-zA-Z0-9]/.test(input)) pool += 32;
          const bits = pool > 0 ? Math.round(input.length * Math.log2(pool)) : 0;
          const label = bits < 45 ? 'Weak' : bits < 70 ? 'Fair' : bits < 100 ? 'Strong' : 'Very strong';
          return `Length: ${input.length}\nCharacter pool: ${pool}\nEntropy: ${bits} bits (${label})`;
        }
        case 'luhn-card-validator':
          return luhnCheck(input);
        case 'iban-format-checker':
          return ibanCheck(input);
        case 'email-redactor':
          return input.replace(/([a-zA-Z0-9._%+-]{2})[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})/g, '$1***@$2');
        case 'phone-masker':
          return input.replace(/(\+?\d[\d\s()-]{5,})(\d{4})/g, '***-***-$2');
        case 'env-secret-masker':
          return input
            .split('\n')
            .map((line) => {
              const idx = line.indexOf('=');
              if (idx === -1) return line;
              const k = line.slice(0, idx);
              return /secret|key|pass|token/i.test(k) ? `${k}=********` : line;
            })
            .join('\n');
        case 'basic-auth-header':
          return `Authorization: Basic ${btoa(`${input}:${secondary}`)}`;
        case 'hmac-verify-helper': {
          const [a = '', b = ''] = input.split('\n');
          return a.trim() === b.trim() ? 'Match: Strings are identical.' : 'Mismatch: Strings differ.';
        }
        case 'csp-header-builder': {
          const kv = parseKvLines(input);
          const directives = Object.entries(kv);
          if (directives.length === 0) {
            return `Content-Security-Policy: default-src 'self'; object-src 'none'; base-uri 'self';`;
          }
          const policy = directives.map(([k, v]) => `${k} ${v}`).join('; ');
          const warnings: string[] = [];
          if (/unsafe-eval/i.test(policy)) warnings.push('Warning: unsafe-eval weakens XSS protection.');
          if (/script-src[^;]*\*/i.test(policy)) warnings.push('Warning: wildcard * in script-src is unsafe.');
          return `Content-Security-Policy: ${policy};${warnings.length ? `\n\n/* Audit Notes */\n${warnings.join('\n')}` : ''}`;
        }
        case 'cloudflare-headers-gen': {
          const kv = parseKvLines(input);
          const routePath = kv.path || '/*';
          const frame = kv['x-frame-options'] || 'SAMEORIGIN';
          const referrer = kv['referrer-policy'] || 'strict-origin-when-cross-origin';
          const perms = kv.permissions || 'camera=(), microphone=(), geolocation=()';
          return [
            routePath,
            '  X-Content-Type-Options: nosniff',
            `  X-Frame-Options: ${frame}`,
            `  Referrer-Policy: ${referrer}`,
            `  Permissions-Policy: ${perms}`,
            '  Cross-Origin-Opener-Policy: same-origin',
          ].join('\n');
        }
        case 'security-txt-gen': {
          const kv = parseKvLines(input);
          const contact = kv.contact || (input.includes('@') ? `mailto:${input.trim()}` : 'mailto:security@arnzo.com');
          const expires = kv.expires || '2027-12-31T23:59:59.000Z';
          const lang = kv.lang || 'en';
          const canonical = kv.canonical || 'https://tools.arnzo.com/.well-known/security.txt';
          return [
            `Contact: ${contact}`,
            `Expires: ${expires}`,
            `Preferred-Languages: ${lang}`,
            `Canonical: ${canonical}`,
          ].join('\n');
        }
        case 'cors-header-helper': {
          const kv = parseKvLines(input);
          const origin = kv.origin || (input.trim().startsWith('http') ? input.trim() : 'https://tools.arnzo.com');
          const methods = kv.methods || 'GET, POST, OPTIONS';
          const headers = kv.headers || 'Content-Type, Authorization';
          const maxAge = kv['max-age'] || '86400';
          return [
            `Access-Control-Allow-Origin: ${origin}`,
            `Access-Control-Allow-Methods: ${methods}`,
            `Access-Control-Allow-Headers: ${headers}`,
            `Access-Control-Max-Age: ${maxAge}`,
            ...(origin === '*' ? ['# Note: Wildcard origin (*) cannot be paired with Access-Control-Allow-Credentials: true'] : []),
          ].join('\n');
        }
        case 'web-crypto-test':
          return `window.crypto.getRandomValues: ${typeof window.crypto?.getRandomValues === 'function' ? 'Available' : 'Unavailable'}\nwindow.crypto.subtle: ${typeof window.crypto?.subtle !== 'undefined' ? 'Available' : 'Unavailable'}\nSecure context: ${window.isSecureContext ? 'Yes' : 'No'}`;
        case 'dns-spf-builder': {
          const kv = parseKvLines(input);
          const includes = (kv.include || '_spf.google.com')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((d) => `include:${d}`);
          const ip4s = (kv.ip4 || '')
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean)
            .map((ip) => `ip4:${ip}`);
          const policy = kv.policy || '~all';
          return ['v=spf1', ...includes, ...ip4s, policy].join(' ');
        }
        case 'dmarc-record-builder': {
          const kv = parseKvLines(input);
          const policy = kv.policy || 'quarantine';
          const rua = kv.rua || 'mailto:dmarc@arnzo.com';
          const pct = kv.pct || '100';
          const adkim = kv.adkim || 's';
          const aspf = kv.aspf || 's';
          return `v=DMARC1; p=${policy}; rua=${rua}; pct=${pct}; adkim=${adkim}; aspf=${aspf}`;
        }
        default:
          return input;
      }
    } catch (err) {
      return `Error: ${err instanceof Error ? err.message : 'Unable to process input.'}`;
    }
  }, [preset, input, secondary, regexTarget, nonceSeed]);

  const isAsyncCrypto = [
    'sha1-hash',
    'sha256-hash',
    'sha384-hash',
    'sha512-hash',
    'sri-hash-generator',
    'hmac-sha256-demo',
  ].includes(preset);

  const finalOutput = isAsyncCrypto ? asyncOutput : syncOutput;

  const isGeneratorOnly = [
    'uuid-batch-gen',
    'uuid-v4-generator',
    'ulid-generator',
    'nanoid-generator',
    'short-token-gen',
    'crypto-salt-gen',
    'crypto-nonce-gen',
    'mac-address-gen',
    'random-hex-bytes',
    'session-id-gen',
    'web-crypto-test',
  ].includes(preset);

  const handleCopy = async () => {
    if (!finalOutput) return;
    const ok = await copyToClipboard(finalOutput);
    if (ok) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3">
        <div className="flex items-center gap-2">
          {isGeneratorOnly ? (
            <button
              type="button"
              onClick={() => setNonceSeed((n) => n + 1)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC]"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Generate new
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setInput(getSampleForPreset(preset))}
              className="rounded-lg border border-white/[0.08] bg-[#0E1116] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white"
            >
              Load sample
            </button>
          )}
          {!isGeneratorOnly && (
            <button
              type="button"
              onClick={() => setInput('')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-[#0E1116] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!finalOutput}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#38BDF8] px-3.5 py-2 text-xs font-semibold text-[#081018] hover:bg-[#7DD3FC] disabled:opacity-40"
          >
            {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            {copied ? 'Copied' : 'Copy output'}
          </button>
          <button
            type="button"
            onClick={() => downloadTextFile(finalOutput, `${tool.slug}.txt`)}
            disabled={!finalOutput}
            className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.1] bg-[#1A2029] px-3 py-2 text-xs font-medium text-[#CBD5E1] hover:text-white disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download
          </button>
        </div>
      </div>

      {(preset === 'hmac-sha256-demo' || preset === 'basic-auth-header') && (
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-3">
          <label htmlFor="codec-secondary" className="text-xs font-medium text-[#94A3B8] shrink-0">
            {preset === 'hmac-sha256-demo' ? 'Secret key:' : 'Password:'}
          </label>
          <input
            id="codec-secondary"
            type="text"
            value={secondary}
            onChange={(e) => setSecondary(e.target.value)}
            className="flex-1 rounded-lg bg-[#0E1116] border border-white/[0.1] px-3 py-2 font-mono text-xs text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
          />
        </div>
      )}

      {preset === 'regex-tester' && (
        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] px-4 py-3 space-y-2">
          <label htmlFor="regex-target" className="block text-xs font-medium text-[#94A3B8]">
            Test string
          </label>
          <textarea
            id="regex-target"
            value={regexTarget}
            onChange={(e) => setRegexTarget(e.target.value)}
            className="w-full h-24 rounded-lg bg-[#0E1116] border border-white/[0.1] p-3 font-mono text-xs text-[#F8FAFC] focus:border-[#38BDF8] focus:outline-none"
          />
        </div>
      )}

      <div className={`grid grid-cols-1 ${isGeneratorOnly ? '' : 'lg:grid-cols-2'} gap-4`}>
        {!isGeneratorOnly && (
          <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
              <label htmlFor="codec-input" className="text-xs font-medium text-[#94A3B8]">
                {preset === 'regex-tester' ? 'Regular expression pattern' : 'Input'}
              </label>
              <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
                {input.length} chars
              </span>
            </div>
            <textarea
              id="codec-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              spellCheck={false}
              className="w-full h-[300px] resize-y bg-[#0E1116] p-4 font-mono text-[13px] leading-relaxed text-[#E6E9EF] focus:outline-none"
            />
          </div>
        )}

        <div className="rounded-xl bg-[#14181F] border border-white/[0.08] overflow-hidden">
          <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/[0.06]">
            <label htmlFor="codec-output" className="text-xs font-medium text-[#94A3B8]">
              Output
            </label>
            <span className="font-mono text-xs tabular-nums text-[#8A94A6]">
              {finalOutput.length} chars
            </span>
          </div>
          <textarea
            id="codec-output"
            readOnly
            value={finalOutput}
            spellCheck={false}
            className="w-full h-[300px] resize-y bg-[#0B0D10] p-4 font-mono text-[13px] leading-relaxed text-[#E6E9EF] focus:outline-none"
          />
        </div>
      </div>
    </div>
  );
}
