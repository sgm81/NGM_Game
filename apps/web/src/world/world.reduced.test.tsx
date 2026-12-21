// @vitest-environment jsdom
import { cleanup, fireEvent, screen } from '@testing-library/react';
import { afterEach, beforeAll, describe, expect, it } from 'vitest';
import { device, openWorld, rig } from './test-helpers';

beforeAll(() => {
  window.matchMedia = ((query: string) => ({
    matches: query.includes('prefers-reduced-motion'),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as typeof window.matchMedia;
});
afterEach(() => {
  cleanup();
  window.location.hash = '';
});

describe('the circus corner with reduced motion (RF17)', () => {
  it('Movimiento reducido: no particles, still poses, and the touch answers with the halo and the sound', async () => {
    const { handle } = await device();
    const r = rig();
    await openWorld(r, handle);
    fireEvent.click(screen.getByTestId('world-nubo'));
    fireEvent.click(screen.getByTestId('world-prop-bell'));
    fireEvent.click(screen.getByTestId('world-ballerina'));
    expect(document.querySelectorAll('[data-testid="sparkles"], [data-sparkle]')).toHaveLength(0);
    expect(document.querySelectorAll('.world-halo').length).toBeGreaterThanOrEqual(3);
    // the poses are static drawings, not moving groups
    expect(document.querySelector('[data-testid="world-ballerina"] [data-part="figure"]')).not.toBeNull();
    expect(r.effects.played).toContain('bell');
    expect(screen.getByTestId('world-ballerina').getAttribute('data-pose')).toBe('pirouette');
  });
});
