/**
 * Entry point for the photographer portfolio application.
 * Imports the App component and renders it to the DOM or to a string
 * for server-side / build-time rendering.
 */
import { renderToString } from './framework/react';
import { App } from './App';

// Build-time rendering: export a function that returns the full HTML string
export function render(): string {
  const appHtml: string = renderToString(App({}));
  return appHtml;
}

// If running in a browser context, mount to the DOM
declare const document: {
  getElementById(id: string): { innerHTML: string } | null;
  addEventListener(event: string, handler: () => void): void;
};

declare const window: {
  __SSR__?: boolean;
};

function mount(): void {
  if (typeof document !== 'undefined' && typeof window !== 'undefined' && !window.__SSR__) {
    const root = document.getElementById('root');
    if (root) {
      root.innerHTML = render();
    }
  }
}

// Auto-mount when DOM is ready
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', mount);
}

export default render;
