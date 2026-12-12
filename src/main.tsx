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

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
