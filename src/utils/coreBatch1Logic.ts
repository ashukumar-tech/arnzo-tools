/**
 * Pure, deterministic client-side logic for Batch 1 (14 Core Tools).
 * Zero external APIs, zero server dependencies.
 */

export function yamlToJson(input: string): string {
  if (!input.trim()) throw new Error('Input YAML is empty.');
  const lines = input.replace(/\r\n/g, '\n').split('\n');
  const root: Record<string, unknown> = {};
  const stack: { indent: number; obj: Record<string, unknown> }[] = [{ indent: -1, obj: root }];

  for (let i = 0; i < lines.length; i++) {
    const raw = lines[i];
    const trimmed = raw.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const indent = raw.search(/\S/);
    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) {
      stack.pop();
    }
    const parent = stack[stack.length - 1].obj;
    const colonIdx = trimmed.indexOf(':');
    if (colonIdx === -1) throw new Error(`Invalid YAML syntax at line ${i + 1}: "${trimmed}"`);
    const key = trimmed.slice(0, colonIdx).trim();
    const valRaw = trimmed.slice(colonIdx + 1).trim();
    if (!valRaw) {
      const child: Record<string, unknown> = {};
      parent[key] = child;
      stack.push({ indent, obj: child });
    } else {
      parent[key] = parseScalar(valRaw);
    }
  }
  return JSON.stringify(root, null, 2);
}

function parseScalar(v: string): unknown {
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (v === 'null' || v === '~') return null;
  if (/^-?\d+(\.\d+)?$/.test(v)) return Number(v);
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) {
    return v.slice(1, -1);
  }
  if (v.startsWith('[') && v.endsWith(']')) {
    return v
      .slice(1, -1)
      .split(',')
      .map((s) => parseScalar(s.trim()))
      .filter((x) => x !== '');
  }
  return v;
}

export function jsonToYaml(input: string): string {
  if (!input.trim()) throw new Error('Input JSON is empty.');
  const parsed = JSON.parse(input);
  const serialize = (val: unknown, indent = 0): string => {
    const pad = '  '.repeat(indent);
    if (val === null) return 'null';
    if (typeof val !== 'object') return typeof val === 'string' && /[:#\n]/.test(val) ? JSON.stringify(val) : String(val);
    if (Array.isArray(val)) {
      if (val.length === 0) return '[]';
      return val.map((item) => `${pad}- ${typeof item === 'object' && item !== null ? '\n' + serialize(item, indent + 1) : serialize(item, 0)}`).join('\n');
    }
    const entries = Object.entries(val as Record<string, unknown>);
    if (entries.length === 0) return '{}';
    return entries
      .map(([k, v]) => {
        if (v !== null && typeof v === 'object' && !Array.isArray(v)) {
          return `${pad}${k}:\n${serialize(v, indent + 1)}`;
        }
        return `${pad}${k}: ${serialize(v, indent + 1)}`;
      })
      .join('\n');
  };
  return serialize(parsed, 0);
}

export function tomlToJson(input: string): string {
  if (!input.trim()) throw new Error('Input TOML is empty.');
  const root: Record<string, unknown> = {};
  let current: Record<string, unknown> = root;
  const lines = input.replace(/\r\n/g, '\n').split('\n');

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/#.*$/, '').trim();
    if (!line) continue;
    const sec = line.match(/^\[([a-zA-Z0-9_.-]+)\]$/);
    if (sec) {
      const parts = sec[1].split('.');
      let ptr = root;
      for (const p of parts) {
        if (!ptr[p] || typeof ptr[p] !== 'object') ptr[p] = {};
        ptr = ptr[p] as Record<string, unknown>;
      }
      current = ptr;
      continue;
    }
    const eq = line.indexOf('=');
    if (eq === -1) throw new Error(`Invalid TOML at line ${i + 1}`);
    const k = line.slice(0, eq).trim().replace(/^["']|["']$/g, '');
    const v = line.slice(eq + 1).trim();
    current[k] = parseScalar(v);
  }
  return JSON.stringify(root, null, 2);
}

export function xmlToJson(input: string): string {
  if (!input.trim()) throw new Error('Input XML is empty.');
  if (typeof DOMParser === 'undefined') {
    throw new Error('DOMParser is only available in browser environments.');
  }
  const doc = new DOMParser().parseFromString(input, 'application/xml');
  const err = doc.querySelector('parsererror');
  if (err) throw new Error(`Invalid XML: ${err.textContent?.trim() || 'Parse error'}`);

  const nodeToObj = (node: Element): unknown => {
    const obj: Record<string, unknown> = {};
    for (const attr of Array.from(node.attributes)) {
      obj[`@${attr.name}`] = attr.value;
    }
    const children = Array.from(node.children);
    if (children.length === 0) {
      const text = node.textContent?.trim() ?? '';
      return Object.keys(obj).length > 0 ? { ...obj, '#text': text } : text;
    }
    for (const child of children) {
      const val = nodeToObj(child);
      if (child.tagName in obj) {
        const prev = obj[child.tagName];
        obj[child.tagName] = Array.isArray(prev) ? [...prev, val] : [prev, val];
      } else {
        obj[child.tagName] = val;
      }
    }
    return obj;
  };
  return JSON.stringify({ [doc.documentElement.tagName]: nodeToObj(doc.documentElement) }, null, 2);
}

export function validateJsonSchema(dataStr: string, schemaStr: string): { valid: boolean; errors: string[] } {
  const data = JSON.parse(dataStr);
  const schema = JSON.parse(schemaStr);
  const errors: string[] = [];

  const check = (val: unknown, sch: Record<string, unknown>, path: string) => {
    if (sch.type) {
      const actualType = Array.isArray(val) ? 'array' : val === null ? 'null' : typeof val;
      const expected = sch.type;
      const ok = expected === 'integer' ? typeof val === 'number' && Number.isInteger(val) : actualType === expected;
      if (!ok) errors.push(`${path}: expected type "${String(expected)}", got "${actualType}"`);
    }
    if (Array.isArray(sch.required) && val && typeof val === 'object' && !Array.isArray(val)) {
      for (const req of sch.required as string[]) {
        if (!(req in (val as Record<string, unknown>))) {
          errors.push(`${path}: missing required property "${req}"`);
        }
      }
    }
    if (sch.properties && val && typeof val === 'object' && !Array.isArray(val)) {
      const props = sch.properties as Record<string, Record<string, unknown>>;
      for (const [k, sub] of Object.entries(props)) {
        if (k in (val as Record<string, unknown>)) {
          check((val as Record<string, unknown>)[k], sub, `${path}.${k}`);
        }
      }
    }
  };
  check(data, schema, '$');
  return { valid: errors.length === 0, errors };
}

export function diffJsonStructural(leftStr: string, rightStr: string): { added: string[]; removed: string[]; modified: string[] } {
  const left = JSON.parse(leftStr) as Record<string, unknown>;
  const right = JSON.parse(rightStr) as Record<string, unknown>;
  const added: string[] = [];
  const removed: string[] = [];
  const modified: string[] = [];

  const walk = (a: unknown, b: unknown, path: string) => {
    if (a === b) return;
    if (a && b && typeof a === 'object' && typeof b === 'object' && !Array.isArray(a) && !Array.isArray(b)) {
      const ao = a as Record<string, unknown>;
      const bo = b as Record<string, unknown>;
      for (const k of Object.keys(ao)) {
        const p = path ? `${path}.${k}` : k;
        if (!(k in bo)) removed.push(p);
        else walk(ao[k], bo[k], p);
      }
      for (const k of Object.keys(bo)) {
        if (!(k in ao)) added.push(path ? `${path}.${k}` : k);
      }
    } else if (JSON.stringify(a) !== JSON.stringify(b)) {
      modified.push(`${path}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
    }
  };
  walk(left, right, '');
  return { added, removed, modified };
}

export function validateEnvFile(envText: string, exampleText = ''): { issues: string[]; missingFromExample: string[] } {
  const issues: string[] = [];
  const keys = new Set<string>();
  const lines = envText.replace(/\r\n/g, '\n').split('\n');
  lines.forEach((raw, idx) => {
    const line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const eq = line.indexOf('=');
    if (eq === -1) {
      issues.push(`Line ${idx + 1}: missing "=" separator`);
      return;
    }
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim();
    if (!/^[A-Z_][A-Z0-9_]*$/i.test(key)) issues.push(`Line ${idx + 1}: invalid key "${key}"`);
    if (keys.has(key)) issues.push(`Line ${idx + 1}: duplicate key "${key}"`);
    keys.add(key);
    if (val && /\s/.test(val) && !/^["'].*["']$/.test(val)) {
      issues.push(`Line ${idx + 1}: unquoted whitespace in "${key}"`);
    }
  });
  const missingFromExample: string[] = [];
  if (exampleText.trim()) {
    for (const raw of exampleText.replace(/\r\n/g, '\n').split('\n')) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eq = line.indexOf('=');
      if (eq > 0) {
        const k = line.slice(0, eq).trim();
        if (!keys.has(k)) missingFromExample.push(k);
      }
    }
  }
  return { issues, missingFromExample };
}

export function maskEnvSecrets(envText: string): string {
  return envText
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) return line;
      const eq = line.indexOf('=');
      if (eq === -1) return line;
      const key = line.slice(0, eq);
      const val = line.slice(eq + 1).trim();
      if (!val) return line;
      const masked = val.length <= 4 ? '****' : `${val.slice(0, 2)}***${val.slice(-2)}`;
      return `${key}=${masked}`;
    })
    .join('\n');
}

export function formatGraphql(input: string): string {
  if (!input.trim()) throw new Error('GraphQL query is empty.');
  let depth = 0;
  let out = '';
  const tokens = input.replace(/\s+/g, ' ').trim().split(/([{}()])/).map((t) => t.trim()).filter(Boolean);
  for (const tok of tokens) {
    if (tok === '{') {
      out += ' {\n' + '  '.repeat(++depth);
    } else if (tok === '}') {
      depth = Math.max(0, depth - 1);
      out += '\n' + '  '.repeat(depth) + '}\n' + '  '.repeat(depth);
    } else {
      out += tok + ' ';
    }
  }
  if (depth !== 0) throw new Error('Unbalanced braces in GraphQL query.');
  return out.replace(/\n\s*\n/g, '\n').trim();
}

export function curlToFetch(curlCmd: string): string {
  if (!curlCmd.trim()) throw new Error('cURL command is empty.');
  const urlMatch = curlCmd.match(/https?:\/\/[^\s'"]+/);
  if (!urlMatch) throw new Error('No valid HTTP/HTTPS URL found in cURL command.');
  const methodMatch = curlCmd.match(/(?:-X|--request)\s+([A-Z]+)/i);
  const dataMatch = curlCmd.match(/(?:-d|--data|--data-raw)\s+['"]([^'"]+)['"]/);
  const headers: Record<string, string> = {};
  const headerRe = /(?:-H|--header)\s+['"]([^'"]+)['"]/g;
  let m: RegExpExecArray | null;
  while ((m = headerRe.exec(curlCmd)) !== null) {
    const idx = m[1].indexOf(':');
    if (idx > 0) headers[m[1].slice(0, idx).trim()] = m[1].slice(idx + 1).trim();
  }
  const method = methodMatch?.[1]?.toUpperCase() || (dataMatch ? 'POST' : 'GET');
  const opts: Record<string, unknown> = { method };
  if (Object.keys(headers).length > 0) opts.headers = headers;
  if (dataMatch) opts.body = dataMatch[1];
  return `fetch("${urlMatch[0]}", ${JSON.stringify(opts, null, 2)});`;
}

export function buildVCard(fields: { name: string; org?: string; phone?: string; email?: string; url?: string }): string {
  if (!fields.name.trim()) throw new Error('Full name is required for vCard.');
  return [
    'BEGIN:VCARD',
    'VERSION:4.0',
    `FN:${fields.name.trim()}`,
    fields.org ? `ORG:${fields.org.trim()}` : '',
    fields.phone ? `TEL;TYPE=CELL:${fields.phone.trim()}` : '',
    fields.email ? `EMAIL:${fields.email.trim()}` : '',
    fields.url ? `URL:${fields.url.trim()}` : '',
    'END:VCARD',
  ]
    .filter(Boolean)
    .join('\n');
}

export function markdownToSanitizedHtml(md: string): string {
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  return md
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => {
      const safe = esc(line);
      if (safe.startsWith('### ')) return `<h3>${safe.slice(4)}</h3>`;
      if (safe.startsWith('## ')) return `<h2>${safe.slice(3)}</h2>`;
      if (safe.startsWith('# ')) return `<h1>${safe.slice(2)}</h1>`;
      if (safe.startsWith('- ')) return `<li>${safe.slice(2)}</li>`;
      return safe
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/`([^`]+)`/g, '<code>$1</code>');
    })
    .join('\n');
}

export function optimizeSvgMarkup(svg: string): { optimized: string; savedBytes: number } {
  if (!svg.trim().includes('<svg')) throw new Error('Input must contain an <svg> element.');
  const optimized = svg
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<metadata[\s\S]*?<\/metadata>/gi, '')
    .replace(/\s+(xmlns:(?:inkscape|sodipodi|sketch)="[^"]*")/gi, '')
    .replace(/\s{2,}/g, ' ')
    .replace(/>\s+</g, '><')
    .trim();
  return { optimized, savedBytes: Math.max(0, svg.length - optimized.length) };
}

export async function signHs256Jwt(payloadJson: string, secret: string): Promise<string> {
  if (!secret) throw new Error('Signing secret is required.');
  const payloadObj = JSON.parse(payloadJson);
  const b64u = (str: string) =>
    btoa(unescape(encodeURIComponent(str))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const headerB64 = b64u(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payloadB64 = b64u(JSON.stringify(payloadObj));
  const data = new TextEncoder().encode(`${headerB64}.${payloadB64}`);
  const key = await crypto.subtle.importKey(
    'raw',
    new TextEncoder().encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const sig = await crypto.subtle.sign('HMAC', key, data);
  const sigB64 = btoa(String.fromCharCode(...new Uint8Array(sig)))
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${headerB64}.${payloadB64}.${sigB64}`;
}
