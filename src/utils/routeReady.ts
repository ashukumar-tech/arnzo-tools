import { useLayoutEffect } from 'react';

declare global {
  interface Window {
    __arnzoAppReadyDispatched?: boolean;
  }
}

export function signalRouteReady(): void {
  if (typeof window === 'undefined' || window.__arnzoAppReadyDispatched) return;
  window.__arnzoAppReadyDispatched = true;
  window.dispatchEvent(new CustomEvent('arnzo-app-ready'));
}

export function useRouteReady(): void {
  useLayoutEffect(() => {
    signalRouteReady();
  }, []);
}
