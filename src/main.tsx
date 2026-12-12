import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { initCloudflareAnalytics } from '@/src/utils/analytics';
import App from './App';
import './index.css';

initCloudflareAnalytics();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
