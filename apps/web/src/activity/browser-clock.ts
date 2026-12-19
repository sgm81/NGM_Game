import type { EngineClock } from '@nubo/exercise-engine';

/** Monotonic clock for the browser: performance.now() ignores wall-clock changes. */
export const browserClock: EngineClock = {
  now: () => performance.now(),
  setTimeout: (fn, delayMs) => window.setTimeout(fn, delayMs),
  clearTimeout: (handle) => window.clearTimeout(handle as number),
};
