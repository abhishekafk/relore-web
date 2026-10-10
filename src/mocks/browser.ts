import { setupWorker } from 'msw/browser';
import { handlers } from './handlers';

export const worker = setupWorker(...handlers);

/**
 * Initializes Mock Service Worker in browser dev environment if enabled.
 * Strictly checks import.meta.env.VITE_USE_MOCKS to ensure zero mock code executes in production.
 */
export async function enableMocking(): Promise<void> {
  if (import.meta.env.VITE_USE_MOCKS !== 'true') {
    return;
  }

  await worker.start({
    onUnhandledRequest: 'bypass',
    serviceWorker: {
      url: '/mockServiceWorker.js',
    },
  });
  console.log('[MSW] Mock Service Worker running with local Relore fixtures.');
}
