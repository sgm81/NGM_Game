import { describe, expect, it } from 'vitest';
import { LAUNCH_WINDOW_MS, shouldApplyUpdate } from './update-policy';

describe('update policy (offline-app, D2)', () => {
  it('applies a waiting version found at launch, before any activity can run', () => {
    expect(shouldApplyUpdate(0)).toBe(true);
    expect(shouldApplyUpdate(1200)).toBe(true);
    expect(shouldApplyUpdate(LAUNCH_WINDOW_MS)).toBe(true);
  });

  it('leaves a version found later waiting for the next launch', () => {
    expect(shouldApplyUpdate(LAUNCH_WINDOW_MS + 1)).toBe(false);
    expect(shouldApplyUpdate(4 * 60_000)).toBe(false);
  });
});
