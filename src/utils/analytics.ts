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

/* ---------------------------------------------------------------------------
 * Google Tag Manager (same container as arnzo.com / GamesInfo).
 * Tools pages navigate with history.pushState, so page_view is sent on initial
 * load and on every history change. Override with VITE_GTM_ID if needed.
 * ------------------------------------------------------------------------- */
const GTM_ID_PATTERN = /^GTM-[A-Z0-9]+$/i;
const DEFAULT_GTM_ID = 'GTM-TK4CFCKW';

declare global {
  interface Window {
    dataLayer?: unknown[];
  }
}

let gtmStarted = false;
let lastTrackedPath: string | null = null;

function getGtmId(): string | null {
  const raw = (import.meta.env?.VITE_GTM_ID as string | undefined)?.trim() || DEFAULT_GTM_ID;
  return GTM_ID_PATTERN.test(raw) ? raw : null;
}

function trackGtmPageView(): void {
  const fullPath = `${window.location.pathname}${window.location.search}`;
  if (fullPath === lastTrackedPath) return;
  lastTrackedPath = fullPath;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({
    event: 'page_view',
    page_path: fullPath,
    page_location: window.location.href,
    page_title: document.title,
  });
}

export function initGoogleTagManager(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') return false;
  const gtmId = getGtmId();
  if (!gtmId || gtmStarted) return Boolean(gtmId);
  gtmStarted = true;

  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
  if (!document.getElementById('arnzo-gtm-script')) {
    const script = document.createElement('script');
    script.id = 'arnzo-gtm-script';
    script.async = true;
    script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(gtmId)}`;
    document.head.appendChild(script);
  }

  const notify = () => window.setTimeout(trackGtmPageView, 0); // let document.title update first
  for (const method of ['pushState', 'replaceState'] as const) {
    const original = window.history[method];
    window.history[method] = function patched(this: History, ...args: Parameters<History['pushState']>) {
      const result = original.apply(this, args);
      notify();
      return result;
    } as History[typeof method];
  }
  window.addEventListener('popstate', notify);
  window.setTimeout(trackGtmPageView, 0);
  return true;
}
