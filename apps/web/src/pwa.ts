import { registerSW } from 'virtual:pwa-register';
import { shouldApplyUpdate } from './update-policy';

/**
 * Registers the service worker. A new version installs in the background and waits; it only takes over
 * when it is found right after launch (see update-policy.ts) or at the next launch. No UI, ever.
 */
export function registerServiceWorker(): void {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      if (shouldApplyUpdate(performance.now())) void updateSW(true);
    },
  });
}
