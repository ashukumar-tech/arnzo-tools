/**
 * Privacy-first Cloudflare Web Analytics + optional GA4 initializer.
 *
 * Security & privacy design:
 * - Uses Cloudflare Web Analytics cookieless beacon (defaults to arnzo.com zone token or VITE_CF_ANALYTICS_TOKEN).
 * - Optional GA4 activates strictly when `VITE_GA_MEASUREMENT_ID` is set to a valid `G-...` ID.
 * - Never collects tool inputs, filenames, or PII.
 */
const CF_TOKEN_PATTERN = /^[a-f0-9]{16,64}$/i;
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const DEFAULT_CF_BEACON_TOKEN = 'a4a5df9c0d52412a8e75a65a7957cf82';

declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function getConfiguredCfAnalyticsToken(
  rawToken: string | undefined = import.meta.env?.VITE_CF_ANALYTICS_TOKEN,
): string {
  const trimmed = rawToken?.trim() || '';
  return CF_TOKEN_PATTERN.test(trimmed) ? trimmed : DEFAULT_CF_BEACON_TOKEN;
}

export function getConfiguredGaMeasurementId(
  rawId: string | undefined = import.meta.env?.VITE_GA_MEASUREMENT_ID,
): string | null {
  const trimmed = rawId?.trim() || '';
  return GA_ID_PATTERN.test(trimmed) ? trimmed : null;
}

export function initCloudflareAnalytics(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;

  const navWithGpc = navigator as Navigator & { globalPrivacyControl?: boolean };
  if (navWithGpc.globalPrivacyControl === true) return false;

  const token = getConfiguredCfAnalyticsToken();
  if (!document.querySelector('script[data-cf-beacon]')) {
    const script = document.createElement('script');
    script.defer = true;
    script.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    script.setAttribute('data-cf-beacon', JSON.stringify({ token }));
    document.head.appendChild(script);
  }

  const gaId = getConfiguredGaMeasurementId();
  if (gaId && !document.getElementById('arnzo-ga4-script')) {
    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag(...args: unknown[]) {
      window.dataLayer?.push(args);
    };
    window.gtag('js', new Date());
    window.gtag('config', gaId);

    const gaScript = document.createElement('script');
    gaScript.id = 'arnzo-ga4-script';
    gaScript.async = true;
    gaScript.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(gaId)}`;
    document.head.appendChild(gaScript);
  }

  return true;
}
