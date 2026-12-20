import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { BALLERINA_ANIMATION_MS } from '../assets/BallerinaArt';
import { BALLERINA_SPOT } from '../assets/CircusArt';
import { tokens } from '../tokens';
import { Ballerina, type BallerinaState } from './Ballerina';
import { SkyBackground } from './SkyBackground';
import { UiProvider } from './UiProvider';

const STATES: BallerinaState[] = ['idle', 'greet', 'pirouette', 'encourage', 'rest', 'celebrate'];

const html = (state: BallerinaState) => {
  const { container, unmount } = render(
    <UiProvider>
      <Ballerina state={state} />
    </UiProvider>,
  );
  const markup = container.innerHTML;
  unmount();
  return markup;
};

describe('Ballerina (D3)', () => {
  it('draws a distinct pose for each of the six states', () => {
    expect(new Set(STATES.map(html)).size).toBe(6);
  });

  it('is decorative: hidden from screen readers, ignored by the pointer, marked as a decoration', () => {
    const { container } = render(<Ballerina state="idle" />);
    const svg = container.querySelector('svg')!;
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.getAttribute('pointer-events')).toBe('none');
    expect(svg.getAttribute('data-decoration')).toBe('ballerina');
    expect(svg.getAttribute('data-ballerina')).toBe('idle');
    expect(container.querySelector('a, button, [tabindex]')).toBeNull();
  });

  it('reports its state, so the screen and the tests can read it', () => {
    for (const state of STATES) {
      const { container, unmount } = render(<Ballerina state={state} />);
      expect(container.querySelector('svg')!.getAttribute('data-ballerina')).toBe(state);
      expect(container.querySelector(`[data-state-art="${state}"]`)).not.toBeNull();
      unmount();
    }
  });

  it('the pirouette and the curtsy end before the 1500 ms limit of feedback animations', () => {
    expect(BALLERINA_ANIMATION_MS.pirouette).toBeLessThan(1500);
    expect(BALLERINA_ANIMATION_MS.encourage).toBeLessThan(1500);
    expect(BALLERINA_ANIMATION_MS.pirouette).toBeGreaterThanOrEqual(800);
  });

  it('only moves with transforms and opacity (no layout properties are animated)', () => {
    for (const state of STATES) {
      const markup = html(state);
      expect(markup).not.toMatch(/\b(width|height|top|left|margin)\s*:/);
    }
  });

  it('is drawn with design tokens only', () => {
    const names = new Set(Object.keys(tokens).filter((k) => k.startsWith('color-')).map((k) => k.slice(6)));
    for (const state of STATES) {
      for (const [, token] of html(state).matchAll(/var\(--color-([a-z0-9-]+)\)/g)) {
        expect(names.has(token!), token).toBe(true);
      }
      expect(html(state)).not.toMatch(/#[0-9a-fA-F]{3,8}\b|rgb\(/);
    }
  });

  it('her spot stays inside the 1200×280 horizon band', () => {
    expect(BALLERINA_SPOT.x).toBeGreaterThanOrEqual(0);
    expect(BALLERINA_SPOT.x + BALLERINA_SPOT.width).toBeLessThanOrEqual(1200);
    expect(BALLERINA_SPOT.y + BALLERINA_SPOT.height).toBeLessThanOrEqual(280);
  });

  it('SkyBackground puts her on the circus ring of the horizon band, and only when asked', () => {
    const { container, rerender } = render(<SkyBackground />);
    expect(container.querySelector('[data-decoration="ballerina"]')).toBeNull();
    expect(container.querySelector('[data-decoration="ring"]')).not.toBeNull();
    // a circus big top, not floating islands (the sky of earlier versions)
    expect(container.querySelector('[data-part="canvas"]')).not.toBeNull();
    expect(container.querySelector('[data-part="garland"]')).not.toBeNull();
    expect(container.querySelector('[data-part="lights"]')).not.toBeNull();
    expect(container.querySelector('[data-decoration="island"]')).toBeNull();
    rerender(<SkyBackground ballerina="rest" />);
    const horizon = container.querySelector('[data-testid="horizon"]')!;
    expect(horizon.querySelector('[data-ballerina="rest"]')).not.toBeNull();
  });
});
