import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initCloudflareAnalytics } from '@/src/utils/analytics';
import App from './App';
import './index.css';

initCloudflareAnalytics();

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
}

createRoot(rootEl).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if (prerenderEl) {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      prerenderEl.remove();
      rootEl.removeAttribute('style');
    });
  });
}
