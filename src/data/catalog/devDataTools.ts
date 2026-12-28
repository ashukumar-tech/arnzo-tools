import { buildTool } from '@/src/data/catalog/helpers';
import type { ToolDefinition } from '@/src/types/tool';

const DEV_ITEMS: Array<{
  id: string;
  name: string;
  sub: string;
  desc: string;
  engine: 'json-formatter' | 'dev-codec';
  tags: string[];
  popular?: boolean;
  featured?: boolean;
}> = [
  // JSON Suite (10)
  { id: 'json-formatter', name: 'JSON Formatter & Validator', sub: 'JSON & Data', desc: 'Pretty-print, minify, sort keys, and validate JSON payloads with syntax line/column error reporting.', engine: 'json-formatter', tags: ['json', 'format', 'validate', 'minify'], popular: true, featured: true },
  { id: 'json-minifier', name: 'JSON Minifier', sub: 'JSON & Data', desc: 'Strip whitespace and newlines from JSON payloads for compact network transport.', engine: 'json-formatter', tags: ['json', 'minify', 'compact'] },
  { id: 'json-validator', name: 'JSON Syntax Validator', sub: 'JSON & Data', desc: 'Check JSON syntax accuracy and pinpoint exact character, line, and column errors.', engine: 'json-formatter', tags: ['json', 'lint', 'validate'] },
  { id: 'json-key-sorter', name: 'JSON Alphabetical Key Sorter', sub: 'JSON & Data', desc: 'Recursively sort all JSON object keys alphabetically for clean diffs and snapshots.', engine: 'json-formatter', tags: ['json', 'sort', 'diff'] },
  { id: 'json-pretty-printer', name: 'JSON 4-Space Pretty Printer', sub: 'JSON & Data', desc: 'Format dense JSON strings with clean 2-space, 4-space, or tab indentation.', engine: 'json-formatter', tags: ['json', 'pretty', 'indent'] },
  { id: 'json-to-csv', name: 'JSON Array to CSV Converter', sub: 'JSON & Data', desc: 'Convert an array of JSON objects into RFC-4180 escaped CSV rows.', engine: 'dev-codec', tags: ['json', 'csv', 'export'] },
  { id: 'csv-to-json', name: 'CSV to JSON Converter', sub: 'JSON & Data', desc: 'Parse CSV headers and rows into structured JSON arrays directly in your browser.', engine: 'dev-codec', tags: ['csv', 'json', 'parse'] },
  { id: 'json-escape', name: 'JSON String Escaper', sub: 'JSON & Data', desc: 'Escape quotes, newlines, and control characters into a valid JSON string literal.', engine: 'dev-codec', tags: ['json', 'escape', 'string'] },
  { id: 'json-unescape', name: 'JSON String Unescaper', sub: 'JSON & Data', desc: 'Unescape serialized JSON string literals back into readable raw text.', engine: 'dev-codec', tags: ['json', 'unescape', 'decode'] },
  { id: 'json-to-query', name: 'JSON to URL Query String', sub: 'JSON & Data', desc: 'Serialize flat JSON key-value objects into URL-encoded query parameters.', engine: 'dev-codec', tags: ['json', 'url', 'query'] },

  // Encoding / Decoding (16)
  { id: 'base64-encode', name: 'Base64 Encoder', sub: 'Encoding', desc: 'Encode UTF-8 text safely into standard Base64 strings in your browser.', engine: 'dev-codec', tags: ['base64', 'encode', 'utf8'], popular: true },
  { id: 'base64-decode', name: 'Base64 Decoder', sub: 'Encoding', desc: 'Decode Base64 strings back into readable UTF-8 text with error checking.', engine: 'dev-codec', tags: ['base64', 'decode', 'utf8'], popular: true },
  { id: 'base64url-encode', name: 'Base64URL Encoder', sub: 'Encoding', desc: 'Encode text into URL-safe Base64URL format (omitting padding and +/).', engine: 'dev-codec', tags: ['base64url', 'jwt', 'encode'] },
  { id: 'base64url-decode', name: 'Base64URL Decoder', sub: 'Encoding', desc: 'Decode URL-safe Base64URL tokens back to plain UTF-8 text.', engine: 'dev-codec', tags: ['base64url', 'jwt', 'decode'] },
  { id: 'url-encode', name: 'URL Encoder (Percent-Encode)', sub: 'Encoding', desc: 'Encode special characters and spaces for safe URL query parameters.', engine: 'dev-codec', tags: ['url', 'encode', 'uri'], popular: true },
  { id: 'url-decode', name: 'URL Decoder', sub: 'Encoding', desc: 'Decode percent-encoded URLs and query values back to readable text.', engine: 'dev-codec', tags: ['url', 'decode', 'uri'] },
  { id: 'html-encode', name: 'HTML Entities Encoder', sub: 'Encoding', desc: 'Escape <, >, &, quotes, and symbols into safe HTML character entities.', engine: 'dev-codec', tags: ['html', 'entities', 'escape'] },
  { id: 'html-decode', name: 'HTML Entities Decoder', sub: 'Encoding', desc: 'Decode HTML character entities back into plain Unicode text.', engine: 'dev-codec', tags: ['html', 'entities', 'decode'] },
  { id: 'strip-html-tags', name: 'Strip HTML Tags', sub: 'Encoding', desc: 'Remove all HTML markup tags and extract clean plain text content.', engine: 'dev-codec', tags: ['html', 'strip', 'clean'] },
  { id: 'unicode-escape', name: 'Unicode \\u Escape Encoder', sub: 'Encoding', desc: 'Convert non-ASCII characters into JavaScript \\uXXXX escape sequences.', engine: 'dev-codec', tags: ['unicode', 'escape', 'js'] },
  { id: 'unicode-unescape', name: 'Unicode \\u Unescaper', sub: 'Encoding', desc: 'Decode \\uXXXX and \\u{X} sequences into readable Unicode glyphs.', engine: 'dev-codec', tags: ['unicode', 'decode', 'utf16'] },
  { id: 'morse-encode', name: 'Text to Morse Code', sub: 'Encoding', desc: 'Translate alphanumeric text into standard International Morse Code dots and dashes.', engine: 'dev-codec', tags: ['morse', 'encode', 'signal'] },
  { id: 'morse-decode', name: 'Morse Code to Text', sub: 'Encoding', desc: 'Decode dot-dash Morse Code sequences back into readable English text.', engine: 'dev-codec', tags: ['morse', 'decode', 'text'] },
  { id: 'rot13-cipher', name: 'ROT13 Cipher Converter', sub: 'Encoding', desc: 'Apply symmetric ROT13 letter substitution encoding and decoding.', engine: 'dev-codec', tags: ['rot13', 'cipher', 'caesar'] },
  { id: 'caesar-cipher', name: 'Caesar Shift Cipher (+3)', sub: 'Encoding', desc: 'Shift alphabetic characters with classic Caesar cipher rotation.', engine: 'dev-codec', tags: ['caesar', 'cipher', 'shift'] },
  { id: 'atbash-cipher', name: 'Atbash Mirror Cipher', sub: 'Encoding', desc: 'Mirror A–Z letters using the classic symmetric Atbash substitution cipher.', engine: 'dev-codec', tags: ['atbash', 'cipher', 'mirror'] },

  // Number Bases & Binary (20)
  { id: 'text-to-binary', name: 'Text to Binary Converter', sub: 'Number Bases', desc: 'Convert UTF-8 text strings into space-separated 8-bit binary bytes.', engine: 'dev-codec', tags: ['binary', 'utf8', 'encode'] },
  { id: 'binary-to-text', name: 'Binary to Text Converter', sub: 'Number Bases', desc: 'Decode 8-bit binary byte strings back into readable UTF-8 text.', engine: 'dev-codec', tags: ['binary', 'text', 'decode'] },
  { id: 'text-to-hex', name: 'Text to Hexadecimal', sub: 'Number Bases', desc: 'Convert UTF-8 text into lowercase hexadecimal byte pairs.', engine: 'dev-codec', tags: ['hex', 'utf8', 'bytes'] },
  { id: 'hex-to-text', name: 'Hexadecimal to Text', sub: 'Number Bases', desc: 'Decode hexadecimal byte sequences back into readable text.', engine: 'dev-codec', tags: ['hex', 'text', 'decode'] },
  { id: 'text-to-ascii', name: 'Text to Decimal ASCII / Codepoints', sub: 'Number Bases', desc: 'Inspect numeric Unicode and ASCII codepoints for every character.', engine: 'dev-codec', tags: ['ascii', 'decimal', 'codepoint'] },
  { id: 'ascii-to-text', name: 'Decimal Codes to Text', sub: 'Number Bases', desc: 'Convert space-separated ASCII or Unicode decimal numbers back into characters.', engine: 'dev-codec', tags: ['ascii', 'decode', 'text'] },
  { id: 'dec-to-bin', name: 'Decimal to Binary', sub: 'Number Bases', desc: 'Convert base-10 integers (including BigInt) into base-2 binary.', engine: 'dev-codec', tags: ['decimal', 'binary', 'base2'] },
  { id: 'bin-to-dec', name: 'Binary to Decimal', sub: 'Number Bases', desc: 'Convert base-2 binary numbers into exact base-10 integers.', engine: 'dev-codec', tags: ['binary', 'decimal', 'base10'] },
  { id: 'dec-to-hex', name: 'Decimal to Hexadecimal', sub: 'Number Bases', desc: 'Convert base-10 numbers into base-16 hexadecimal representation.', engine: 'dev-codec', tags: ['decimal', 'hex', 'base16'] },
  { id: 'hex-to-dec', name: 'Hexadecimal to Decimal', sub: 'Number Bases', desc: 'Convert base-16 hexadecimal numbers into base-10 integers.', engine: 'dev-codec', tags: ['hex', 'decimal', 'base10'] },
  { id: 'dec-to-oct', name: 'Decimal to Octal', sub: 'Number Bases', desc: 'Convert base-10 integers into base-8 octal notation (chmod friendly).', engine: 'dev-codec', tags: ['decimal', 'octal', 'base8'] },
  { id: 'oct-to-dec', name: 'Octal to Decimal', sub: 'Number Bases', desc: 'Convert base-8 octal numbers into base-10 decimal integers.', engine: 'dev-codec', tags: ['octal', 'decimal', 'base10'] },
  { id: 'bin-to-hex', name: 'Binary to Hexadecimal', sub: 'Number Bases', desc: 'Convert base-2 binary strings cleanly into base-16 hexadecimal.', engine: 'dev-codec', tags: ['binary', 'hex', 'radix'] },
  { id: 'hex-to-bin', name: 'Hexadecimal to Binary', sub: 'Number Bases', desc: 'Expand hexadecimal integers into padded binary bit representations.', engine: 'dev-codec', tags: ['hex', 'binary', 'bits'] },
  { id: 'bin-to-oct', name: 'Binary to Octal', sub: 'Number Bases', desc: 'Convert base-2 binary integers directly into base-8 octal.', engine: 'dev-codec', tags: ['binary', 'octal', 'radix'] },
  { id: 'oct-to-bin', name: 'Octal to Binary', sub: 'Number Bases', desc: 'Convert base-8 octal values into base-2 binary bits.', engine: 'dev-codec', tags: ['octal', 'binary', 'bits'] },
  { id: 'hex-to-oct', name: 'Hexadecimal to Octal', sub: 'Number Bases', desc: 'Convert base-16 hexadecimal values into base-8 octal numbers.', engine: 'dev-codec', tags: ['hex', 'octal', 'radix'] },
  { id: 'oct-to-hex', name: 'Octal to Hexadecimal', sub: 'Number Bases', desc: 'Convert base-8 octal numbers into base-16 hexadecimal.', engine: 'dev-codec', tags: ['octal', 'hex', 'radix'] },
  { id: 'ipv4-to-binary', name: 'IPv4 Address to Binary', sub: 'Number Bases', desc: 'Convert dotted IPv4 addresses into 32-bit binary octets.', engine: 'dev-codec', tags: ['ipv4', 'binary', 'network'] },
  { id: 'ipv4-to-int', name: 'IPv4 Address to 32-bit Integer', sub: 'Number Bases', desc: 'Convert dotted IPv4 addresses into unsigned 32-bit decimal integers.', engine: 'dev-codec', tags: ['ipv4', 'integer', 'network'] },

  // Hashes & Crypto Digests (8)
  { id: 'sha1-hash', name: 'SHA-1 Hash Generator', sub: 'Hashing', desc: 'Compute 160-bit SHA-1 hexadecimal digests locally using Web Crypto API.', engine: 'dev-codec', tags: ['sha1', 'hash', 'digest'] },
  { id: 'sha256-hash', name: 'SHA-256 Hash Generator', sub: 'Hashing', desc: 'Generate cryptographic SHA-256 digests directly in browser memory.', engine: 'dev-codec', tags: ['sha256', 'hash', 'crypto'], popular: true },
  { id: 'sha384-hash', name: 'SHA-384 Hash Generator', sub: 'Hashing', desc: 'Compute 384-bit SHA-2 digests via native browser SubtleCrypto.', engine: 'dev-codec', tags: ['sha384', 'hash', 'crypto'] },
  { id: 'sha512-hash', name: 'SHA-512 Hash Generator', sub: 'Hashing', desc: 'Compute 512-bit SHA-2 hashes locally with zero server transmission.', engine: 'dev-codec', tags: ['sha512', 'hash', 'crypto'] },
  { id: 'crc32-checksum', name: 'CRC32 Checksum Calculator', sub: 'Hashing', desc: 'Calculate standard IEEE 802.3 CRC32 hexadecimal and decimal checksums.', engine: 'dev-codec', tags: ['crc32', 'checksum', 'hash'] },
  { id: 'sri-hash-generator', name: 'Subresource Integrity (SRI) Hash', sub: 'Hashing', desc: 'Compute Base64 SHA-256/384/512 integrity attributes for script and link tags.', engine: 'dev-codec', tags: ['sri', 'integrity', 'cdn'] },
  { id: 'utf8-byte-inspector', name: 'UTF-8 Byte Length Inspector', sub: 'Hashing', desc: 'Inspect exact UTF-8 byte counts, character lengths, and hex byte arrays.', engine: 'dev-codec', tags: ['utf8', 'bytes', 'encoding'] },
  { id: 'hmac-sha256-demo', name: 'HMAC-SHA256 Digest Helper', sub: 'Hashing', desc: 'Sign messages locally with a secret key using Web Crypto HMAC-SHA256.', engine: 'dev-codec', tags: ['hmac', 'sha256', 'signature'] },

  // Web, Regex, Cron, Timestamps, Formatters (35)
  { id: 'jwt-decoder', name: 'Free JWT Decoder & Claims Inspector', sub: 'Web & APIs', desc: 'Decode JWT header, payload claims, and exp timestamps offline in your browser—zero token uploads.', engine: 'dev-codec', tags: ['jwt', 'token', 'decode'], popular: true },
  { id: 'unix-timestamp-to-date', name: 'Unix Timestamp to Date', sub: 'Timestamps', desc: 'Convert Unix epoch seconds or milliseconds into ISO 8601, UTC, and local dates.', engine: 'dev-codec', tags: ['unix', 'timestamp', 'epoch'], popular: true },
  { id: 'date-to-unix-timestamp', name: 'Date String to Unix Epoch', sub: 'Timestamps', desc: 'Convert ISO or human date strings into Unix seconds and milliseconds.', engine: 'dev-codec', tags: ['date', 'unix', 'epoch'] },
  { id: 'regex-tester', name: 'JavaScript Regex Tester', sub: 'Web & APIs', desc: 'Test regular expressions with flags and inspect every match and index.', engine: 'dev-codec', tags: ['regex', 'regexp', 'pattern'], popular: true },
  { id: 'query-string-parser', name: 'URL Query String Parser', sub: 'Web & APIs', desc: 'Parse full URLs or query strings into structured JSON key-value pairs.', engine: 'dev-codec', tags: ['url', 'query', 'parse'] },
  { id: 'url-utm-stripper', name: 'URL Tracking & UTM Cleaner', sub: 'Web & APIs', desc: 'Strip utm_*, fbclid, gclid, and tracking parameters from any URL.', engine: 'dev-codec', tags: ['url', 'utm', 'privacy'] },
  { id: 'email-extractor', name: 'Email Address Extractor', sub: 'Extractors', desc: 'Scan raw text or logs and extract unique, deduplicated email addresses.', engine: 'dev-codec', tags: ['email', 'extract', 'regex'] },
  { id: 'url-extractor', name: 'URL & Link Extractor', sub: 'Extractors', desc: 'Extract all unique HTTP and HTTPS links from pasted text or HTML.', engine: 'dev-codec', tags: ['url', 'links', 'extract'] },
  { id: 'ipv4-extractor', name: 'IPv4 Address Extractor', sub: 'Extractors', desc: 'Extract unique IPv4 addresses from server logs or configuration dumps.', engine: 'dev-codec', tags: ['ip', 'logs', 'extract'] },
  { id: 'css-minifier', name: 'CSS Minifier', sub: 'Formatters', desc: 'Strip comments and redundant whitespace from CSS stylesheets locally.', engine: 'dev-codec', tags: ['css', 'minify', 'compress'] },
  { id: 'css-beautifier', name: 'CSS Beautifier', sub: 'Formatters', desc: 'Format compressed single-line CSS rules into readable multi-line blocks.', engine: 'dev-codec', tags: ['css', 'format', 'beautify'] },
  { id: 'sql-formatter', name: 'SQL Query Formatter', sub: 'Formatters', desc: 'Format uppercase SQL keywords and break clauses onto readable lines.', engine: 'dev-codec', tags: ['sql', 'format', 'query'] },
  { id: 'xml-formatter', name: 'XML / SVG Pretty Formatter', sub: 'Formatters', desc: 'Indent nested XML, RSS, or SVG markup cleanly in your browser.', engine: 'dev-codec', tags: ['xml', 'svg', 'format'] },
  { id: 'xml-minifier', name: 'XML / SVG Minifier', sub: 'Formatters', desc: 'Compact XML and SVG markup by stripping inter-tag whitespace and comments.', engine: 'dev-codec', tags: ['xml', 'svg', 'minify'] },
  { id: 'slugify-url', name: 'URL Slug Generator', sub: 'Web & APIs', desc: 'Convert headings or titles into clean lowercase hyphenated URL slugs.', engine: 'dev-codec', tags: ['slug', 'seo', 'url'] },
  { id: 'cron-explainer', name: 'Cron Expression Inspector', sub: 'Web & APIs', desc: 'Break down 5-field cron schedules into clear human-readable field meanings.', engine: 'dev-codec', tags: ['cron', 'schedule', 'devops'] },
  { id: 'markdown-table-gen', name: 'CSV to Markdown Table', sub: 'Formatters', desc: 'Convert comma-separated data directly into aligned GitHub Markdown tables.', engine: 'dev-codec', tags: ['markdown', 'table', 'csv'] },
  { id: 'tsv-to-csv', name: 'TSV to CSV Converter', sub: 'JSON & Data', desc: 'Convert tab-separated spreadsheet pastes into clean CSV output.', engine: 'dev-codec', tags: ['tsv', 'csv', 'spreadsheet'] },
  { id: 'csv-to-tsv', name: 'CSV to TSV Converter', sub: 'JSON & Data', desc: 'Convert CSV files into tab-separated values for Excel or Google Sheets.', engine: 'dev-codec', tags: ['csv', 'tsv', 'spreadsheet'] },
  { id: 'cookie-string-parser', name: 'HTTP Cookie Header Parser', sub: 'Web & APIs', desc: 'Parse raw HTTP Cookie header strings into a clean JSON object.', engine: 'dev-codec', tags: ['http', 'cookie', 'parse'] },
  { id: 'cidr-subnet-info', name: 'IPv4 CIDR Subnet Calculator', sub: 'Web & APIs', desc: 'Calculate network address, broadcast, netmask, and usable hosts from CIDR notation.', engine: 'dev-codec', tags: ['cidr', 'subnet', 'ipv4'] },
  { id: 'semver-compare', name: 'SemVer Version Comparator', sub: 'Web & APIs', desc: 'Compare two semantic version strings (e.g. 2.1.0 vs 2.0.9) cleanly.', engine: 'dev-codec', tags: ['semver', 'version', 'compare'] },
  { id: 'uuid-batch-gen', name: 'Batch UUID v4 Generator', sub: 'Generators', desc: 'Generate lists of cryptographically random RFC-4122 v4 UUIDs.', engine: 'dev-codec', tags: ['uuid', 'guid', 'random'] },
  { id: 'mock-json-users', name: 'Mock JSON Dataset Generator', sub: 'Generators', desc: 'Generate deterministic sample JSON record arrays for prototyping UI tables.', engine: 'dev-codec', tags: ['json', 'mock', 'seed'] },
  { id: 'mock-csv-rows', name: 'Mock CSV Dataset Generator', sub: 'Generators', desc: 'Generate sample CSV datasets for testing spreadsheet parsers and imports.', engine: 'dev-codec', tags: ['csv', 'mock', 'data'] },
  { id: 'user-agent-parser', name: 'Browser User-Agent Inspector', sub: 'Web & APIs', desc: 'Inspect your browser user-agent string, platform, and engine tokens.', engine: 'dev-codec', tags: ['user-agent', 'browser', 'debug'] },
  { id: 'http-status-lookup', name: 'HTTP Status Code Reference', sub: 'Web & APIs', desc: 'Look up any HTTP status code (200, 301, 404, 429, 503) with meaning.', engine: 'dev-codec', tags: ['http', 'status', 'api'] },
  { id: 'mime-type-lookup', name: 'File Extension to MIME Type', sub: 'Web & APIs', desc: 'Look up standard MIME Content-Type headers for web file extensions.', engine: 'dev-codec', tags: ['mime', 'content-type', 'http'] },
  { id: 'port-number-lookup', name: 'Common TCP/UDP Port Lookup', sub: 'Web & APIs', desc: 'Search well-known network ports (22, 80, 443, 5432, 6379) and protocols.', engine: 'dev-codec', tags: ['port', 'tcp', 'network'] },
  { id: 'git-commit-builder', name: 'Conventional Commit Formatter', sub: 'Web & APIs', desc: 'Format clean Conventional Commit messages (feat, fix, chore, docs).', engine: 'dev-codec', tags: ['git', 'commit', 'conventional'] },
  { id: 'svg-data-uri', name: 'SVG to CSS Data URI', sub: 'Formatters', desc: 'Encode inline SVG markup into an optimized CSS url("data:image/svg+xml,...") string.', engine: 'dev-codec', tags: ['svg', 'css', 'data-uri'] },
  { id: 'json-path-keys', name: 'JSON Key & Path Extractor', sub: 'JSON & Data', desc: 'Extract every flattened dot-notation key path from nested JSON objects.', engine: 'dev-codec', tags: ['json', 'keys', 'paths'] },
  { id: 'robots-txt-gen', name: 'Robots.txt Policy Generator', sub: 'Web & APIs', desc: 'Generate clean Cloudflare-friendly robots.txt rules with Sitemap directives.', engine: 'dev-codec', tags: ['robots', 'seo', 'crawler'] },
  { id: 'sitemap-url-check', name: 'Sitemap XML Entry Formatter', sub: 'Web & APIs', desc: 'Convert a list of page URLs into valid <url><loc>...</loc></url> XML blocks.', engine: 'dev-codec', tags: ['sitemap', 'xml', 'seo'] },
  { id: 'cloudflare-redirect-gen', name: 'Cloudflare _redirects Rule Builder', sub: 'Web & APIs', desc: 'Generate Cloudflare Pages _redirects lines for 301, 302, and SPA routes.', engine: 'dev-codec', tags: ['cloudflare', 'redirects', 'pages'] },
];

export const DEV_DATA_TOOLS: ToolDefinition[] = DEV_ITEMS.map((item) =>
  buildTool({
    id: item.id,
    name: item.name,
    category: 'Developer & Code',
    subcategory: item.sub,
    shortDescription: item.desc,
    popular: item.popular,
    featured: item.featured,
    tags: item.tags,
    icon: item.engine === 'json-formatter' ? 'braces' : 'code',
    engine: item.engine,
    presetKey: item.id,
  }),
);
