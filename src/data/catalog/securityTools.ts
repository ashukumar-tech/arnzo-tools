import { buildTool } from '@/src/data/catalog/helpers';
import type { ToolDefinition } from '@/src/types/tool';

const SECURITY_ITEMS: Array<{
  id: string;
  name: string;
  sub: string;
  desc: string;
  engine: 'password-generator' | 'dev-codec';
  tags: string[];
  popular?: boolean;
  featured?: boolean;
}> = [
  // Passwords & Secrets (15)
  { id: 'secure-password-generator', name: 'Secure Password Generator', sub: 'Passwords & Keys', desc: 'Generate high-entropy passwords locally using Web Crypto API random generation.', engine: 'password-generator', tags: ['password', 'crypto', 'entropy'], popular: true, featured: true },
  { id: 'strong-16-char-password', name: '16-Character Strong Password', sub: 'Passwords & Keys', desc: 'Generate 16-character mixed-case passwords with numbers and symbols.', engine: 'password-generator', tags: ['password', '16-char', 'strong'] },
  { id: 'enterprise-32-char-password', name: '32-Character Enterprise Password', sub: 'Passwords & Keys', desc: 'Generate 32-character high-entropy passwords for cloud and admin vaults.', engine: 'password-generator', tags: ['password', '32-char', 'vault'] },
  { id: 'master-64-char-key', name: '64-Character Master Secret', sub: 'Passwords & Keys', desc: 'Generate maximum-length 64-character secrets locally via SubtleCrypto/PRNG.', engine: 'password-generator', tags: ['secret', '64-char', 'master'] },
  { id: 'passphrase-generator', name: 'Readable Passphrase Generator', sub: 'Passwords & Keys', desc: 'Generate memorable multi-word hyphenated passphrases with Web Crypto randomness.', engine: 'password-generator', tags: ['passphrase', 'words', 'diceware'], popular: true },
  { id: 'pin-code-generator', name: 'Random Numeric PIN Generator', sub: 'Passwords & Keys', desc: 'Generate unbiased numeric PIN codes (4, 6, or 8 digits) in browser memory.', engine: 'password-generator', tags: ['pin', 'numeric', 'otp'] },
  { id: 'pin-4-digit', name: '4-Digit PIN Code Generator', sub: 'Passwords & Keys', desc: 'Quickly generate random 4-digit PIN codes with zero server tracking.', engine: 'password-generator', tags: ['pin', '4-digit'] },
  { id: 'pin-6-digit', name: '6-Digit Security Code Generator', sub: 'Passwords & Keys', desc: 'Generate random 6-digit verification or lock codes locally.', engine: 'password-generator', tags: ['pin', '6-digit'] },
  { id: 'wifi-wpa2-key', name: 'Wi-Fi WPA2 / WPA3 Key Generator', sub: 'Passwords & Keys', desc: 'Generate 24-character unambiguous Wi-Fi router passkeys locally.', engine: 'password-generator', tags: ['wifi', 'wpa2', 'router'] },
  { id: 'api-bearer-token', name: 'API Key & Bearer Token Generator', sub: 'Passwords & Keys', desc: 'Generate URL-safe cryptographic API tokens and secret keys locally.', engine: 'password-generator', tags: ['api-key', 'token', 'bearer'] },
  { id: 'hex-256-secret', name: '256-Bit Hex Encryption Key', sub: 'Passwords & Keys', desc: 'Generate 64-character (256-bit) hexadecimal keys for AES or HMAC signing.', engine: 'password-generator', tags: ['aes', '256-bit', 'hex'] },
  { id: 'base64-secret-key', name: 'Base64 Secret Key Generator', sub: 'Passwords & Keys', desc: 'Generate random 32-byte Base64 secrets for session cookies and JWT signing.', engine: 'password-generator', tags: ['base64', 'secret', 'session'] },
  { id: 'jwt-signing-secret', name: 'JWT HS256 Secret Generator', sub: 'Passwords & Keys', desc: 'Create strong local HS256/HS512 signing secrets for development environments.', engine: 'password-generator', tags: ['jwt', 'hs256', 'secret'] },
  { id: 'db-password-gen', name: 'Database Password Generator', sub: 'Passwords & Keys', desc: 'Generate SQL-safe passwords excluding quotes and ambiguous glyphs.', engine: 'password-generator', tags: ['database', 'postgres', 'password'] },
  { id: 'bulk-password-gen', name: 'Batch Password List Generator', sub: 'Passwords & Keys', desc: 'Generate 5 high-entropy passwords simultaneously with one-click copy.', engine: 'password-generator', tags: ['batch', 'password', 'team'] },

  // Identifiers & Randomness (9)
  { id: 'uuid-v4-generator', name: 'UUID v4 Generator', sub: 'Identifiers', desc: 'Generate cryptographically random RFC 4122 version 4 UUIDs via crypto.randomUUID.', engine: 'dev-codec', tags: ['uuid', 'guid', 'crypto'], popular: true },
  { id: 'ulid-generator', name: 'ULID Sortable ID Generator', sub: 'Identifiers', desc: 'Generate timestamp-ordered 26-character Crockford Base32 ULIDs locally.', engine: 'dev-codec', tags: ['ulid', 'id', 'sortable'] },
  { id: 'nanoid-generator', name: 'NanoID URL-Safe ID Generator', sub: 'Identifiers', desc: 'Generate compact 21-character URL-safe NanoID strings using Web Crypto.', engine: 'dev-codec', tags: ['nanoid', 'token', 'id'] },
  { id: 'short-token-gen', name: 'Short Invite Code Generator', sub: 'Identifiers', desc: 'Generate unambiguous 8-character invite and referral codes locally.', engine: 'dev-codec', tags: ['invite', 'code', 'random'] },
  { id: 'crypto-salt-gen', name: 'Cryptographic Salt Generator', sub: 'Identifiers', desc: 'Generate random 16-byte / 32-byte hexadecimal salts for hashing.', engine: 'dev-codec', tags: ['salt', 'hex', 'crypto'] },
  { id: 'crypto-nonce-gen', name: 'CSP & Request Nonce Generator', sub: 'Identifiers', desc: 'Generate random Base64 nonces for Content-Security-Policy headers.', engine: 'dev-codec', tags: ['nonce', 'csp', 'base64'] },
  { id: 'mac-address-gen', name: 'Random MAC Address Generator', sub: 'Identifiers', desc: 'Generate locally administered unicast MAC addresses for virtual lab NICs.', engine: 'dev-codec', tags: ['mac', 'network', 'hardware'] },
  { id: 'random-hex-bytes', name: 'Random Entropy Bytes (Hex)', sub: 'Identifiers', desc: 'Dump raw Web Crypto random bytes in clean hex formatting.', engine: 'dev-codec', tags: ['entropy', 'bytes', 'hex'] },
  { id: 'session-id-gen', name: 'Random Session ID Generator', sub: 'Identifiers', desc: 'Generate 128-bit URL-safe session identifiers locally.', engine: 'dev-codec', tags: ['session', 'id', 'token'] },

  // Auditing & Privacy Helpers (16)
  { id: 'password-entropy-analyzer', name: 'Password Strength & Entropy Analyzer', sub: 'Auditing & Privacy', desc: 'Check character diversity, bit entropy, and brute-force resistance locally.', engine: 'dev-codec', tags: ['entropy', 'password', 'audit'], popular: true },
  { id: 'luhn-card-validator', name: 'Luhn Checksum Validator', sub: 'Auditing & Privacy', desc: 'Validate credit card or IMEI numbers mathematically using the Luhn mod-10 algorithm.', engine: 'dev-codec', tags: ['luhn', 'checksum', 'validate'] },
  { id: 'email-redactor', name: 'Email & PII Masker / Redactor', sub: 'Auditing & Privacy', desc: 'Mask email addresses and phone numbers inside logs before sharing.', engine: 'dev-codec', tags: ['redact', 'pii', 'privacy'] },
  { id: 'phone-masker', name: 'Phone Number Privacy Masker', sub: 'Auditing & Privacy', desc: 'Partially mask phone numbers in pasted support transcripts.', engine: 'dev-codec', tags: ['phone', 'mask', 'privacy'] },
  { id: 'iban-format-checker', name: 'IBAN Checksum Validator', sub: 'Auditing & Privacy', desc: 'Validate International Bank Account Number (IBAN) length and mod-97 checksum.', engine: 'dev-codec', tags: ['iban', 'banking', 'validate'] },
  { id: 'csp-header-builder', name: 'Content-Security-Policy Builder', sub: 'Auditing & Privacy', desc: 'Assemble clean CSP HTTP response headers for static Cloudflare sites.', engine: 'dev-codec', tags: ['csp', 'security', 'headers'] },
  { id: 'cloudflare-headers-gen', name: 'Cloudflare _headers Security Builder', sub: 'Auditing & Privacy', desc: 'Generate HSTS, X-Frame-Options, and Referrer-Policy blocks for _headers.', engine: 'dev-codec', tags: ['cloudflare', 'headers', 'hsts'] },
  { id: 'security-txt-gen', name: 'RFC 9116 security.txt Generator', sub: 'Auditing & Privacy', desc: 'Create a standard /.well-known/security.txt disclosure policy file.', engine: 'dev-codec', tags: ['security.txt', 'rfc9116'] },
  { id: 'cors-header-helper', name: 'CORS Policy Header Generator', sub: 'Auditing & Privacy', desc: 'Generate safe Access-Control-Allow-* header snippets for APIs.', engine: 'dev-codec', tags: ['cors', 'http', 'headers'] },
  { id: 'web-crypto-test', name: 'Browser Web Crypto Capability Check', sub: 'Auditing & Privacy', desc: 'Verify browser CSPRNG (getRandomValues) and SubtleCrypto availability.', engine: 'dev-codec', tags: ['webcrypto', 'browser', 'audit'] },
  { id: 'env-secret-masker', name: '.env File Secret Redactor', sub: 'Auditing & Privacy', desc: 'Mask secret values in .env configs while keeping variable names intact.', engine: 'dev-codec', tags: ['env', 'secrets', 'redact'] },
  { id: 'jwt-expiry-checker', name: 'JWT Expiration (exp) Checker', sub: 'Auditing & Privacy', desc: 'Decode JWT exp/iat timestamps locally to check whether a token is expired.', engine: 'dev-codec', tags: ['jwt', 'expiry', 'audit'] },
  { id: 'basic-auth-header', name: 'HTTP Basic Auth Header Encoder', sub: 'Auditing & Privacy', desc: 'Encode username:password into a Base64 Authorization: Basic header locally.', engine: 'dev-codec', tags: ['basic-auth', 'http', 'base64'] },
  { id: 'hmac-verify-helper', name: 'Constant-Time String Comparator', sub: 'Auditing & Privacy', desc: 'Compare two hashes or signatures cleanly to check exact equality.', engine: 'dev-codec', tags: ['hash', 'compare', 'verify'] },
  { id: 'dns-spf-builder', name: 'SPF Email TXT Record Builder', sub: 'Auditing & Privacy', desc: 'Construct clean v=spf1 DNS TXT records for custom domain mail safety.', engine: 'dev-codec', tags: ['spf', 'dns', 'email'] },
  { id: 'dmarc-record-builder', name: 'DMARC DNS Record Generator', sub: 'Auditing & Privacy', desc: 'Generate _dmarc TXT policy records (none, quarantine, reject).', engine: 'dev-codec', tags: ['dmarc', 'dns', 'email'] },
];

export const SECURITY_TOOLS: ToolDefinition[] = SECURITY_ITEMS.map((item) =>
  buildTool({
    id: item.id,
    name: item.name,
    category: 'Security',
    subcategory: item.sub,
    shortDescription: item.desc,
    popular: item.popular,
    featured: item.featured,
    tags: item.tags,
    icon: item.engine === 'password-generator' ? 'key' : 'shield',
    engine: item.engine,
    presetKey: item.id,
  }),
);
