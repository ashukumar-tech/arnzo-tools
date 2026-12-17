/**
 * Privacy-first Cloudflare Web Analytics + GTM + optional GA4 initializer.
 *
 * Security & privacy design:
 * - Uses Cloudflare Web Analytics cookieless beacon (defaults to arnzo.com zone token or VITE_CF_ANALYTICS_TOKEN).
 * - Connects Google Tag Manager (GTM-T7P9GJ44 or VITE_GTM_ID) without unsafe-inline scripts.
 * - Optional GA4 activates strictly when `VITE_GA_MEASUREMENT_ID` is set to a valid `G-...` ID.
 * - Never collects tool inputs, filenames, or PII.
 */
const CF_TOKEN_PATTERN = /^[a-f0-9]{16,64}$/i;
const GA_ID_PATTERN = /^G-[A-Z0-9]+$/i;
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const DEFAULT_CF_BEACON_TOKEN = 'a4a5df9c0d52412a8e75a65a7957cf82';
const DEFAULT_GTM_ID = 'GTM-T7P9GJ44';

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

export function getConfiguredGtmId(
  rawId: string | undefined = import.meta.env?.VITE_GTM_ID,
): string | null {
  const trimmed = rawId?.trim() || DEFAULT_GTM_ID;
  return GTM_ID_PATTERN.test(trimmed) ? trimmed : null;
}

export function getConfiguredGaMeasurementId(
  rawId: string | undefined = import.meta.env?.VITE_GA_MEASUREMENT_ID,
): string | null {
  const trimmed = rawId?.trim() || '';
  if (!trimmed || /^G-X+$/i.test(trimmed)) return null;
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

  const gtmId = getConfiguredGtmId();
  if (gtmId && !document.getElementById('arnzo-gtm-script')) {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ 'gtm.start': new Date().getTime(), event: 'gtm.js' });

    const gtmScript = document.createElement('script');
    gtmScript.id = 'arnzo-gtm-script';
    gtmScript.async = true;
    gtmScript.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(gtmScript);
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
