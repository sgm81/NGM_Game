import { render } from '@testing-library/react';
import { beforeAll, describe, expect, it } from 'vitest';
import { stubReducedMotion } from '../test-setup';
import { Ballerina, type BallerinaState } from './Ballerina';
import { UiProvider } from './UiProvider';

beforeAll(() => stubReducedMotion(true));

const STATES: BallerinaState[] = ['idle', 'greet', 'pirouette', 'encourage', 'rest', 'celebrate'];

describe('Ballerina with reduced motion (Movimiento reducido)', () => {
  it('shows the still pose of every state: no moving element at all', () => {
    for (const state of STATES) {
      const { container, unmount } = render(
        <UiProvider>
          <Ballerina state={state} />
        </UiProvider>,
      );
      // Motion writes a style (transform, opacity, origin) on every element it animates.
      const animated = container.querySelectorAll('[style*="transform"], [style*="opacity"], [data-part="wave"]');
      expect(animated.length, state).toBe(0);
      expect(container.querySelector(`[data-state-art="${state}"]`), state).not.toBeNull();
      unmount();
    }
  });

  it('the pirouette is held in its pose (arms overhead), not played', () => {
    const { container } = render(
      <UiProvider>
        <Ballerina state="pirouette" />
      </UiProvider>,
    );
    expect(container.querySelector('[data-state-art="pirouette"] [data-part="figure"]')).not.toBeNull();
    expect(container.querySelector('[data-state-art="pirouette"] [style*="transform"]')).toBeNull();
  });
});
