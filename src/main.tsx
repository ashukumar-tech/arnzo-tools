import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initCloudflareAnalytics, initGoogleTagManager } from '@/src/utils/analytics';
import App from './App';
import './index.css';

initCloudflareAnalytics();
initGoogleTagManager();

if ('serviceWorker' in navigator && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      // Service worker registration failed silently
    });
  });
}

const rootEl = document.getElementById('root')!;
const prerenderEl = document.getElementById('arnzo-prerender');

if (prerenderEl && prerenderEl.childElementCount > 0) {
  rootEl.style.position = 'fixed';
  rootEl.style.inset = '0';
  rootEl.style.opacity = '0';
  rootEl.style.pointerEvents = 'none';
  rootEl.style.overflow = 'hidden';
  rootEl.setAttribute('aria-hidden', 'true');

  window.addEventListener(
    'arnzo-app-ready',
    () => {
      prerenderEl.remove();
      rootEl.removeAttribute('style');
      rootEl.removeAttribute('aria-hidden');
    },
    { once: true },
  );
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
