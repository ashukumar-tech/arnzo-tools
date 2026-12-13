/**
 * Pure, deterministic client-side logic for Batch 6 (24 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function csvToSqlInsert(csv: string, tableName = 'my_table'): string {
  const lines = csv.replace(/\r\n/g, '\n').split('\n').filter((l) => l.trim());
  if (lines.length < 2) throw new Error('Provide CSV with header row and at least one data row.');
  const headers = lines[0].split(',').map((h) => h.trim().replace(/[^a-zA-Z0-9_]/g, '_'));
  const ddl = `CREATE TABLE ${tableName} (\n  ${headers.map((h) => `${h} TEXT`).join(',\n  ')}\n);`;
  const values = lines.slice(1).map((row) => {
    const cols = row.split(',').map((c) => {
      const v = c.trim();
      return /^-?\d+(\.\d+)?$/.test(v) ? v : `'${v.replace(/'/g, "''")}'`;
    });
    return `(${cols.join(', ')})`;
  });
  return `${ddl}\n\nINSERT INTO ${tableName} (${headers.join(', ')}) VALUES\n  ${values.join(',\n  ')};`;
}

export function flattenJsonToCsv(jsonStr: string): string {
  const raw = JSON.parse(jsonStr);
  const arr = Array.isArray(raw) ? raw : [raw];
  const flatten = (obj: unknown, prefix = ''): Record<string, string> => {
    const out: Record<string, string> = {};
    if (obj && typeof obj === 'object' && !Array.isArray(obj)) {
      for (const [k, v] of Object.entries(obj as Record<string, unknown>)) {
        const key = prefix ? `${prefix}.${k}` : k;
        if (v && typeof v === 'object' && !Array.isArray(v)) Object.assign(out, flatten(v, key));
        else out[key] = v === null || v === undefined ? '' : String(v);
      }
    }
    return out;
  };
  const rows = arr.map((item) => flatten(item));
  const headers = Array.from(new Set(rows.flatMap((r) => Object.keys(r))));
  const esc = (s: string) => (s.includes(',') || s.includes('"') ? `"${s.replace(/"/g, '""')}"` : s);
  return [headers.join(','), ...rows.map((r) => headers.map((h) => esc(r[h] ?? '')).join(','))].join('\n');
}

export function splitTweetThread(text: string, maxLen = 280): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) throw new Error('Enter text to split.');
  const chunks: string[] = [];
  let current = '';
  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length > maxLen - 8) {
      chunks.push(current);
      current = w;
    } else {
      current = candidate;
    }
  }
  if (current) chunks.push(current);
  return chunks.map((c, i) => `${i + 1}/${chunks.length} ${c}`);
}

export function formatYoutubeChapters(raw: string): string {
  const lines = raw.replace(/\r\n/g, '\n').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lines.length === 0) throw new Error('Enter timestamp lines (e.g. 00:00 Intro).');
  if (!lines[0].startsWith('00:00')) lines[0] = `00:00 ${lines[0].replace(/^\d+:\d+\s*/, '')}`;
  return lines.join('\n');
}

export function mixDeduplicateHashtags(raw: string): string {
  const tags = raw
    .split(/[\s,]+/)
    .map((t) => t.trim().replace(/[^a-zA-Z0-9_#]/g, ''))
    .filter(Boolean)
    .map((t) => (t.startsWith('#') ? t : `#${t}`));
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const t of tags) {
    const low = t.toLowerCase();
    if (!seen.has(low)) {
      seen.add(low);
      unique.push(t);
    }
  }
  return unique.slice(0, 30).join(' ');
}

export function analyzeKeywordDensity(text: string) {
  const words = text.toLowerCase().match(/[a-z0-9]+/g) || [];
  if (words.length === 0) throw new Error('Enter text to analyze.');
  const freq = new Map<string, number>();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
  const top = [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word, count]) => ({ word, count, densityPct: Number(((count / words.length) * 100).toFixed(2)) }));
  return { totalWords: words.length, uniqueWords: freq.size, topKeywords: top };
}

export function compareIndianTaxRegimes(income: number, deductions80c = 150000) {
  if (income < 0) throw new Error('Income must be non-negative.');
  const newTaxable = Math.max(0, income - 75000);
  const oldTaxable = Math.max(0, income - 50000 - Math.min(150000, deductions80c));
  const calcSlab = (amt: number, slabs: Array<[number, number]>) => {
    let tax = 0;
    let prev = 0;
    for (const [limit, rate] of slabs) {
      if (amt > prev) {
        tax += (Math.min(amt, limit) - prev) * rate;
        prev = limit;
      }
    }
    return Math.round(tax * 1.04);
  };
  const newTax = calcSlab(newTaxable, [[300000, 0], [700000, 0.05], [1000000, 0.1], [1200000, 0.15], [1500000, 0.2], [Infinity, 0.3]]);
  const oldTax = calcSlab(oldTaxable, [[250000, 0], [500000, 0.05], [1000000, 0.2], [Infinity, 0.3]]);
  return { newRegimeTax: newTax, oldRegimeTax: oldTax, recommended: newTax <= oldTax ? 'New Regime' : 'Old Regime' };
}

export function calcSection44Ada(grossReceipts: number) {
  if (grossReceipts < 0) throw new Error('Gross receipts must be non-negative.');
  const presumptiveProfit = Math.round(grossReceipts * 0.5);
  return { grossReceipts, presumptiveProfit, exemptExpensesAssumed: grossReceipts - presumptiveProfit };
}

export function generateDockerfile(stack: 'node' | 'python' | 'go' = 'node'): string {
  if (stack === 'python') {
    return `FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`;
  }
  if (stack === 'go') {
    return `FROM golang:1.23-alpine AS builder\nWORKDIR /app\nCOPY go.* ./\nRUN go mod download\nCOPY . .\nRUN CGO_ENABLED=0 go build -o server .\nFROM alpine:3.20\nCOPY --from=builder /app/server /server\nCMD ["/server"]`;
  }
  return `FROM node:22-alpine AS builder\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\nFROM node:22-alpine\nWORKDIR /app\nCOPY --from=builder /app/dist ./dist\nCMD ["node", "dist/index.js"]`;
}
