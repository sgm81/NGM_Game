/** A waiting version found within this time of the page launch is applied; later ones wait (design D2). */
export const LAUNCH_WINDOW_MS = 5000;

/**
 * Decides whether a version that is waiting to take over may be applied now.
 * At launch no activity can be running yet, so reloading is safe; later it could cut an activity short,
 * so the version waits for the next launch.
 */
export function shouldApplyUpdate(msSinceLaunch: number): boolean {
  return msSinceLaunch >= 0 && msSinceLaunch <= LAUNCH_WINDOW_MS;
}
