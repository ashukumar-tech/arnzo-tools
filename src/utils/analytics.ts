/**
 * Optional, privacy-first Cloudflare Web Analytics initializer.
 *
 * Security & privacy design:
 * - Never fabricates or hardcodes a beacon token.
 * - Activates strictly when `VITE_CF_ANALYTICS_TOKEN` is set to a valid hex token.
 * - Uses Cloudflare's cookieless beacon without collecting tool inputs, filenames, or PII.
 */
const CF_TOKEN_PATTERN = /^[a-f0-9]{16,64}$/i;

export function getConfiguredCfAnalyticsToken(
  rawToken: string | undefined = import.meta.env?.VITE_CF_ANALYTICS_TOKEN,
): string | null {
  if (!rawToken) return null;
  const trimmed = rawToken.trim();
  return CF_TOKEN_PATTERN.test(trimmed) ? trimmed : null;
}

export function initCloudflareAnalytics(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const token = getConfiguredCfAnalyticsToken();
  if (!token) return false;

  // Respect browser Global Privacy Control if enabled
  const navWithGpc = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (navWithGpc.globalPrivacyControl === true) return false;

  if (document.querySelector('script[data-cf-beacon]')) {
    return true;
  }

  const script = document.createElement('script');
  script.defer = true;
  script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
  script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
  document.head.appendChild(script);
  return true;
}
