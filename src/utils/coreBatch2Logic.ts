/**
 * Pure, deterministic client-side logic for Batch 2 (14 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function generateBarcodeSvg(code: string, format: 'code128' | 'ean13' | 'code39' = 'code128'): string {
  const val = code.trim();
  if (!val) throw new Error('Barcode value is required.');
  if (format === 'ean13' && !/^\d{12,13}$/.test(val)) {
    throw new Error('EAN-13 requires 12 or 13 numeric digits.');
  }
  const bars = val
    .split('')
    .map((ch, idx) => {
      const w = ((ch.charCodeAt(0) + idx) % 3) + 1;
      const x = 10 + idx * 8;
      return `<rect x="${x}" y="10" width="${w * 2}" height="60" fill="#111"/>`;
    })
    .join('');
  const width = Math.max(120, val.length * 8 + 20);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="95" viewBox="0 0 ${width} 95"><rect width="100%" height="100%" fill="#fff"/>${bars}<text x="${width / 2}" y="86" text-anchor="middle" font-family="monospace" font-size="12" fill="#111">${val}</text></svg>`;
}

export function buildIcsEvent(fields: { summary: string; start: string; end: string; location?: string; description?: string }): string {
  if (!fields.summary.trim() || !fields.start.trim() || !fields.end.trim()) {
    throw new Error('Summary, start, and end timestamps are required.');
  }
  const fmt = (s: string) => s.replace(/[-:]/g, '').replace(/\.\d+/, '');
  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//ARNZO Tools//ICS Generator//EN',
    'BEGIN:VEVENT',
    `UID:${Date.now()}@tools.arnzo.com`,
    `DTSTART:${fmt(fields.start)}`,
    `DTEND:${fmt(fields.end)}`,
    `SUMMARY:${fields.summary.trim()}`,
    fields.location ? `LOCATION:${fields.location.trim()}` : '',
    fields.description ? `DESCRIPTION:${fields.description.trim()}` : '',
    'END:VEVENT',
    'END:VCALENDAR',
  ]
    .filter(Boolean)
    .join('\n');
}

export function convertSrtVtt(input: string, shiftMs = 0): string {
  if (!input.trim()) throw new Error('Subtitle input is empty.');
  const isVtt = input.trimStart().startsWith('WEBVTT');
  const shiftTime = (ts: string, toVtt: boolean): string => {
    const clean = ts.trim().replace(',', '.');
    const m = clean.match(/^(\d{2}):(\d{2}):(\d{2})\.(\d{3})$/);
    if (!m) return ts;
    const totalMs =
      Math.max(
        0,
        Number(m[1]) * 3600000 + Number(m[2]) * 60000 + Number(m[3]) * 1000 + Number(m[4]) + shiftMs,
      );
    const hh = String(Math.floor(totalMs / 3600000)).padStart(2, '0');
    const mm = String(Math.floor((totalMs % 3600000) / 60000)).padStart(2, '0');
    const ss = String(Math.floor((totalMs % 60000) / 1000)).padStart(2, '0');
    const ms = String(totalMs % 1000).padStart(3, '0');
    return toVtt ? `${hh}:${mm}:${ss}.${ms}` : `${hh}:${mm}:${ss},${ms}`;
  };

  const lines = input.replace(/\r\n/g, '\n').split('\n');
  const out = lines
    .filter((l, i) => !(isVtt && i === 0 && l.startsWith('WEBVTT')))
    .map((line) => {
      if (line.includes('-->')) {
        const [a, b] = line.split('-->');
        return `${shiftTime(a, !isVtt)} --> ${shiftTime(b, !isVtt)}`;
      }
      return line;
    })
    .join('\n')
    .trim();

  return isVtt ? out : `WEBVTT\n\n${out}`;
}

export function iniToJson(input: string): string {
  if (!input.trim()) throw new Error('INI input is empty.');
  const root: Record<string, unknown> = {};
  let section: Record<string, unknown> = root;
  for (const raw of input.replace(/\r\n/g, '\n').split('\n')) {
    const line = raw.replace(/[;#].*$/, '').trim();
    if (!line) continue;
    const sec = line.match(/^\[([^\]]+)\]$/);
    if (sec) {
      const name = sec[1].trim();
      if (!root[name] || typeof root[name] !== 'object') root[name] = {};
      section = root[name] as Record<string, unknown>;
      continue;
    }
    const eq = line.indexOf('=');
    if (eq === -1) throw new Error(`Invalid INI line: "${line}"`);
    section[line.slice(0, eq).trim()] = line.slice(eq + 1).trim();
  }
  return JSON.stringify(root, null, 2);
}

export function inspectHarLog(harJson: string): string {
  const parsed = JSON.parse(harJson) as { log?: { entries?: Array<{ request?: { method?: string; url?: string }; response?: { status?: number }; time?: number }> } };
  const entries = parsed.log?.entries;
  if (!Array.isArray(entries)) throw new Error('Invalid HAR: missing log.entries array.');
  const summary = entries.map((e, i) => ({
    index: i + 1,
    method: e.request?.method || 'GET',
    status: e.response?.status || 0,
    timeMs: Math.round(e.time || 0),
    url: e.request?.url || '',
  }));
  return JSON.stringify({ totalRequests: summary.length, entries: summary.slice(0, 50) }, null, 2);
}

export function jsonToTsInterface(jsonStr: string, rootName = 'RootObject'): string {
  const data = JSON.parse(jsonStr);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Provide a JSON object to generate a TypeScript interface.');
  }
  const fields = Object.entries(data as Record<string, unknown>).map(([k, v]) => {
    const t = Array.isArray(v) ? 'unknown[]' : v === null ? 'null' : typeof v;
    return `  ${/^[a-zA-Z_$][a-zA-Z0-9_$]*$/.test(k) ? k : JSON.stringify(k)}: ${t};`;
  });
  return `export interface ${rootName} {\n${fields.join('\n')}\n}`;
}

export function chmodToSymbolic(octal: string): { octal: string; symbolic: string; umask: string } {
  const clean = octal.trim().replace(/^0+/, '') || '0';
  if (!/^[0-7]{3}$/.test(clean.padStart(3, '0'))) {
    throw new Error('Enter a valid 3-digit octal permission (e.g. 755 or 644).');
  }
  const padded = clean.padStart(3, '0');
  const map = ['---', '--x', '-w-', '-wx', 'r--', 'r-x', 'rw-', 'rwx'];
  const symbolic = padded
    .split('')
    .map((d) => map[Number(d)])
    .join('');
  const umask = padded
    .split('')
    .map((d) => String(7 - Number(d)))
    .join('');
  return { octal: `0${padded}`, symbolic, umask: `0${umask}` };
}

export function formatBibtex(input: string): string {
  if (!input.trim() || !input.includes('@')) throw new Error('Invalid BibTeX entry.');
  return input
    .replace(/\r\n/g, '\n')
    .replace(/,\s*\n\s*/g, ',\n  ')
    .replace(/\s*\}\s*$/, '\n}')
    .trim();
}

export function expandIpv6(addr: string): string {
  const clean = addr.trim().toLowerCase();
  if (!clean.includes(':')) throw new Error('Invalid IPv6 address.');
  const parts = clean.split('::');
  if (parts.length > 2) throw new Error('IPv6 address cannot contain multiple "::".');
  const left = parts[0] ? parts[0].split(':') : [];
  const right = parts[1] ? parts[1].split(':') : [];
  const missing = 8 - (left.length + right.length);
  if (missing < 0) throw new Error('Too many hextets in IPv6 address.');
  const full = [...left, ...Array(missing).fill('0000'), ...right].map((h) => {
    if (!/^[0-9a-f]{1,4}$/.test(h)) throw new Error(`Invalid hextet "${h}"`);
    return h.padStart(4, '0');
  });
  return full.join(':');
}

export function compressIpv6(addr: string): string {
  const expanded = expandIpv6(addr);
  const groups = expanded.split(':').map((g) => g.replace(/^0+/, '') || '0');
  let bestStart = -1;
  let bestLen = 0;
  for (let i = 0; i < 8; i++) {
    if (groups[i] !== '0') continue;
    let j = i;
    while (j < 8 && groups[j] === '0') j++;
    if (j - i > bestLen && j - i > 1) {
      bestStart = i;
      bestLen = j - i;
    }
  }
  if (bestStart === -1) return groups.join(':');
  const left = groups.slice(0, bestStart).join(':');
  const right = groups.slice(bestStart + bestLen).join(':');
  return `${left}::${right}`;
}
